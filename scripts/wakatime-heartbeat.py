#!/usr/bin/env python3
"""WakaTime heartbeat for ai-coworkers agents (ADR-0016).

Counts agent wall-clock once, per project, category "ai coding",
only while a lease is active. A single global daemon is the only
sender, so parallel agents never multiply heartbeat streams.

Usage:
  wakatime-heartbeat.py start --project NAME [--ttl SECONDS]
  wakatime-heartbeat.py renew LEASE_ID [--ttl SECONDS]
  wakatime-heartbeat.py stop LEASE_ID
  wakatime-heartbeat.py status
  wakatime-heartbeat.py run --project NAME -- COMMAND...

Leases expire after --ttl (default 240s) unless renewed: renew at
real activity milestones, or use `run` which renews while the child
process runs and stops on exit/failure/signal.

Heartbeats are sent by the existing official wakatime-cli, which
reads the API key from ~/.wakatime.cfg itself. This script never
reads the key or config contents (existence check only), never
downloads binaries, and sends only: generic entity, category,
sanitized project name, generic hostname. No file paths, branch,
task text, prompts, session ids, tokens, or code content.
"""
import argparse
import fcntl
import json
import os
import pathlib
import re
import shutil
import signal
import subprocess
import sys
import time
import uuid

DEFAULT_TTL = 240
DEFAULT_INTERVAL = 120  # official WakaTime plugin cadence
PROJECT_RE = re.compile(r"^[A-Za-z0-9._-]{1,64}$")


def sanitize_project(name):
    if not PROJECT_RE.match(name or ""):
        raise ValueError(
            "project must match [A-Za-z0-9._-]{1,64}: %r" % (name,))
    return name


def build_argv(cli_path, project):
    """Exact heartbeat argv allowlist. Privacy contract: ADR-0016."""
    return [
        cli_path,
        "--entity", "ai-coworkers-agent",
        "--entity-type", "app",
        "--category", "ai coding",
        "--project", sanitize_project(project),
        "--plugin", "ai-coworkers/1.0",
        "--hostname", "ai-coworkers",
        "--hide-branch-names", "true",
        # Mandatory: CLI otherwise parses AI transcript logs on every
        # heartbeat and sends extra file-entity heartbeats. Excluding
        # absolute paths blocks those while keeping our app entity.
        # (--sync-ai-disabled cannot be used: verified 2026-12-28 it
        # makes the CLI skip this ai-coding heartbeat itself.)
        "--exclude-ai", "^/",
        "--heartbeat-rate-limit-seconds", "0",
    ]


def home_dir():
    return pathlib.Path(os.environ.get("AI_WAKA_HOME") or pathlib.Path.home())


def state_dir():
    override = os.environ.get("AI_WAKA_STATE_DIR")
    if override:
        return pathlib.Path(override)
    return home_dir() / ".wakatime" / "ai-coworkers-heartbeat"


def find_cli():
    override = os.environ.get("AI_WAKA_CLI")
    if override:
        return override if os.access(override, os.X_OK) else None
    candidate = home_dir() / ".wakatime" / "wakatime-cli"
    if os.access(str(candidate), os.X_OK):
        return str(candidate)
    return shutil.which("wakatime-cli")


def check_prereqs():
    """Fail loudly; never fake success, never install binaries."""
    cli = find_cli()
    if not cli:
        raise SystemExit(
            "error: wakatime-cli not found (~/.wakatime/wakatime-cli or "
            "PATH). Install a WakaTime editor plugin first; this script "
            "does not download binaries.")
    if not (home_dir() / ".wakatime.cfg").is_file():
        raise SystemExit(
            "error: ~/.wakatime.cfg not found. Ben must set up the "
            "WakaTime plugin API key himself (secure setup); this "
            "script never reads or writes the key.")
    return cli


class Store:
    """Lease set in leases.json, all mutations under an flock."""

    def __init__(self, directory):
        self.dir = pathlib.Path(directory)
        self.dir.mkdir(parents=True, exist_ok=True)
        self.file = self.dir / "leases.json"
        self.lock_file = self.dir / "lock"

    def _locked(self, fn):
        with open(self.lock_file, "a+") as lock:
            fcntl.flock(lock, fcntl.LOCK_EX)
            try:
                return fn()
            finally:
                fcntl.flock(lock, fcntl.LOCK_UN)

    def _load(self):
        try:
            return json.loads(self.file.read_text())
        except (OSError, ValueError):
            return {}

    def _save(self, leases):
        tmp = self.file.with_suffix(".tmp")
        tmp.write_text(json.dumps(leases))
        tmp.replace(self.file)

    def add(self, project, ttl, now):
        sanitize_project(project)
        lease_id = uuid.uuid4().hex[:16]

        def op():
            leases = self._load()
            leases[lease_id] = {"project": project,
                                "started_at": now,
                                "expires_at": now + ttl}
            self._save(leases)
            return lease_id
        return self._locked(op)

    def renew(self, lease_id, ttl, now):
        def op():
            leases = self._load()
            if lease_id not in leases:
                raise KeyError(lease_id)
            leases[lease_id]["expires_at"] = now + ttl
            self._save(leases)
        self._locked(op)

    def remove(self, lease_id):
        def op():
            leases = self._load()
            if lease_id not in leases:
                raise KeyError(lease_id)
            del leases[lease_id]
            self._save(leases)
        self._locked(op)

    def active(self, now):
        """Prune expired leases; return active list sorted by start."""
        def op():
            leases = self._load()
            alive = {k: v for k, v in leases.items()
                     if v["expires_at"] > now}
            if len(alive) != len(leases):
                self._save(alive)
            return [dict(id=k, **v) for k, v in sorted(
                alive.items(), key=lambda kv: kv[1]["started_at"])]
        return self._locked(op)


class SenderCore:
    """One heartbeat per interval total; rotate project attribution."""

    def __init__(self, interval=DEFAULT_INTERVAL):
        self.interval = interval
        self.last_sent = None
        self.last_project = None

    def tick(self, now, leases, send):
        if not leases:
            self.last_sent = None
            self.last_project = None
            return None
        if self.last_sent is not None and now - self.last_sent < self.interval:
            return None
        projects = sorted({lease["project"] for lease in leases})
        if self.last_project in projects and len(projects) > 1:
            idx = (projects.index(self.last_project) + 1) % len(projects)
            project = projects[idx]
        else:
            project = projects[0]
        send(project)
        self.last_sent = now
        self.last_project = project
        return project


def daemon_alive(directory):
    pid_file = pathlib.Path(directory) / "daemon.pid"
    try:
        pid = int(pid_file.read_text())
        os.kill(pid, 0)
        return pid
    except (OSError, ValueError):
        return None


def ensure_daemon(directory):
    if daemon_alive(directory):
        return
    log = open(pathlib.Path(directory) / "daemon.log", "a")
    subprocess.Popen(
        [sys.executable, str(pathlib.Path(__file__).resolve()), "_daemon"],
        stdout=log, stderr=log, stdin=subprocess.DEVNULL,
        start_new_session=True, env=dict(os.environ))
    for _ in range(50):
        if daemon_alive(directory):
            return
        time.sleep(0.1)
    raise SystemExit("error: heartbeat daemon failed to start; see "
                     + str(pathlib.Path(directory) / "daemon.log"))


def run_daemon():
    directory = state_dir()
    store = Store(directory)
    cli = check_prereqs()
    interval = float(os.environ.get("AI_WAKA_INTERVAL", DEFAULT_INTERVAL))
    pid_file = directory / "daemon.pid"
    # Single-sender guard: hold an flock for the daemon lifetime; a
    # second daemon (start race) fails the lock and exits quietly.
    lock_handle = open(directory / "daemon.lock", "a+")
    try:
        fcntl.flock(lock_handle, fcntl.LOCK_EX | fcntl.LOCK_NB)
    except OSError:
        return 0
    pid_file.write_text(str(os.getpid()))

    def send(project):
        result = subprocess.run(build_argv(cli, project),
                                capture_output=True, text=True, timeout=60)
        stamp = time.strftime("%Y-%m-%dT%H:%M:%S%z")
        if result.returncode != 0:
            print("%s heartbeat FAILED project=%s exit=%d %s" % (
                stamp, project, result.returncode,
                (result.stderr or result.stdout).strip()[:200]), flush=True)
        else:
            print("%s heartbeat sent project=%s" % (stamp, project),
                  flush=True)

    core = SenderCore(interval=interval)
    empty_since = None
    try:
        while True:
            now = time.time()
            leases = store.active(now)
            if leases:
                empty_since = None
                core.tick(now, leases, send)
            else:
                core.tick(now, [], send)
                if empty_since is None:
                    empty_since = now
                elif now - empty_since >= 2:
                    break  # anti-idle: no lease, no sender
            time.sleep(0.5)
    finally:
        try:
            if int(pid_file.read_text()) == os.getpid():
                pid_file.unlink()
        except (OSError, ValueError):
            pass
    return 0


def cmd_run(args):
    check_prereqs()
    store = Store(state_dir())
    lease_id = store.add(args.project, args.ttl, time.time())
    ensure_daemon(state_dir())
    child = subprocess.Popen(args.command)

    def forward(signum, _frame):
        child.send_signal(signum)
    signal.signal(signal.SIGTERM, forward)
    try:
        while True:
            try:
                return child.wait(timeout=max(5, args.ttl // 3))
            except subprocess.TimeoutExpired:
                store.renew(lease_id, args.ttl, time.time())
    except KeyboardInterrupt:
        child.send_signal(signal.SIGINT)
        return child.wait()
    finally:
        try:
            store.remove(lease_id)
        except KeyError:
            pass


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    sub = parser.add_subparsers(dest="cmd", required=True)
    p = sub.add_parser("start")
    p.add_argument("--project", required=True)
    p.add_argument("--ttl", type=int, default=DEFAULT_TTL)
    p = sub.add_parser("renew")
    p.add_argument("lease_id")
    p.add_argument("--ttl", type=int, default=DEFAULT_TTL)
    p = sub.add_parser("stop")
    p.add_argument("lease_id")
    sub.add_parser("status")
    p = sub.add_parser("run")
    p.add_argument("--project", required=True)
    p.add_argument("--ttl", type=int, default=DEFAULT_TTL)
    p.add_argument("command", nargs=argparse.REMAINDER)
    sub.add_parser("_daemon")
    args = parser.parse_args(argv)

    if args.cmd == "_daemon":
        return run_daemon()
    if args.cmd == "status":
        store = Store(state_dir())
        leases = store.active(time.time())
        print(json.dumps({"daemon_pid": daemon_alive(state_dir()),
                          "leases": leases}, indent=2))
        return 0
    if args.cmd == "run":
        if args.command[:1] == ["--"]:
            args.command = args.command[1:]
        if not args.command:
            parser.error("run needs a command after --")
        return cmd_run(args)

    check_prereqs()
    store = Store(state_dir())
    try:
        if args.cmd == "start":
            lease_id = store.add(args.project, args.ttl, time.time())
            ensure_daemon(state_dir())
            print(lease_id)
        elif args.cmd == "renew":
            store.renew(args.lease_id, args.ttl, time.time())
            ensure_daemon(state_dir())
            print("renewed " + args.lease_id)
        elif args.cmd == "stop":
            store.remove(args.lease_id)
            print("stopped " + args.lease_id)
    except (KeyError, ValueError) as exc:
        print("error: %s" % (exc,), file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
