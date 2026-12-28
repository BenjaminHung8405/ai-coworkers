#!/usr/bin/env python3
"""Tests for scripts/wakatime-heartbeat.py (stdlib unittest)."""
import importlib.util
import json
import os
import pathlib
import subprocess
import sys
import tempfile
import time
import unittest

HERE = pathlib.Path(__file__).resolve().parent
SCRIPT = HERE / "wakatime-heartbeat.py"
spec = importlib.util.spec_from_file_location("waka", SCRIPT)
waka = importlib.util.module_from_spec(spec)
spec.loader.exec_module(waka)


class TestPrivacyPayload(unittest.TestCase):
    def test_argv_allowlist_exact(self):
        argv = waka.build_argv("/fake/wakatime-cli", "ai-coworkers")
        self.assertEqual(argv, [
            "/fake/wakatime-cli",
            "--entity", "ai-coworkers-agent",
            "--entity-type", "app",
            "--category", "ai coding",
            "--project", "ai-coworkers",
            "--plugin", "ai-coworkers/1.0",
            "--hostname", "ai-coworkers",
            "--hide-branch-names", "true",
            "--sync-ai-disabled",
            "--heartbeat-rate-limit-seconds", "0",
        ])

    def test_no_path_branch_task_or_secret_fields(self):
        argv = " ".join(waka.build_argv("/fake/wakatime-cli", "proj"))
        for banned in ("--key", "branch", "task", "/Users/", "ai-session",
                       "token", "prompt", "line-changes"):
            if banned == "branch":
                continue  # only in --hide-branch-names, asserted above
            self.assertNotIn(banned, argv)

    def test_sanitize_project(self):
        self.assertEqual(waka.sanitize_project("ai-coworkers"), "ai-coworkers")
        self.assertEqual(waka.sanitize_project("fuel_mobile.app2"),
                         "fuel_mobile.app2")
        for bad in ("", "a/b", "a b", "a;rm", "../x", "x" * 65, "projeté"):
            with self.assertRaises(ValueError):
                waka.sanitize_project(bad)


class TestLeaseStore(unittest.TestCase):
    def setUp(self):
        self.dir = tempfile.mkdtemp()
        self.store = waka.Store(pathlib.Path(self.dir))

    def test_refcount_parallel_leases(self):
        a = self.store.add("p1", ttl=240, now=1000)
        b = self.store.add("p2", ttl=240, now=1000)
        self.assertNotEqual(a, b)
        self.assertEqual(len(self.store.active(now=1001)), 2)
        self.store.remove(a)
        self.assertEqual(len(self.store.active(now=1001)), 1)

    def test_idle_expiry_and_renew(self):
        a = self.store.add("p1", ttl=10, now=1000)
        self.assertEqual(len(self.store.active(now=1009)), 1)
        self.assertEqual(len(self.store.active(now=1011)), 0)
        b = self.store.add("p1", ttl=10, now=2000)
        self.store.renew(b, ttl=10, now=2009)
        self.assertEqual(len(self.store.active(now=2018)), 1)
        self.assertEqual(len(self.store.active(now=2020)), 0)

    def test_stop_unknown_lease_errors(self):
        with self.assertRaises(KeyError):
            self.store.remove("nope")
        with self.assertRaises(KeyError):
            self.store.renew("nope", ttl=10, now=0)


class TestSenderCore(unittest.TestCase):
    def leases(self, *projects):
        return [{"id": str(i), "project": p, "expires_at": 9999}
                for i, p in enumerate(projects)]

    def test_parallel_single_stream_and_rotation(self):
        core = waka.SenderCore(interval=120)
        sent = []
        # 3 parallel leases, 2 projects: one heartbeat per interval.
        self.assertEqual(core.tick(0, self.leases("b", "a", "a"),
                                   sent.append), "a")
        self.assertIsNone(core.tick(60, self.leases("b", "a", "a"),
                                    sent.append))
        self.assertEqual(core.tick(120, self.leases("b", "a", "a"),
                                   sent.append), "b")
        self.assertEqual(core.tick(240, self.leases("b", "a", "a"),
                                   sent.append), "a")
        self.assertEqual(sent, ["a", "b", "a"])

    def test_no_lease_no_heartbeat_and_reset(self):
        core = waka.SenderCore(interval=120)
        sent = []
        self.assertIsNone(core.tick(0, [], sent.append))
        self.assertEqual(core.tick(10, self.leases("a"), sent.append), "a")
        # After idle gap, next lease beats immediately again.
        self.assertIsNone(core.tick(20, [], sent.append))
        self.assertEqual(core.tick(30, self.leases("a"), sent.append), "a")


class TestIntegration(unittest.TestCase):
    def setUp(self):
        self.dir = tempfile.mkdtemp()
        self.state = os.path.join(self.dir, "state")
        self.log = os.path.join(self.dir, "cli.log")
        fake = os.path.join(self.dir, "wakatime-cli")
        pathlib.Path(fake).write_text(
            "#!/bin/sh\nprintf '%s\\n' \"$*\" >> \"$FAKE_LOG\"\n")
        os.chmod(fake, 0o755)
        home = os.path.join(self.dir, "home")
        os.makedirs(home)
        pathlib.Path(home, ".wakatime.cfg").write_text("[settings]\n")
        self.env = dict(os.environ, AI_WAKA_STATE_DIR=self.state,
                        AI_WAKA_CLI=fake, AI_WAKA_HOME=home,
                        AI_WAKA_INTERVAL="1", FAKE_LOG=self.log)

    def run_cli(self, *args, **kw):
        return subprocess.run([sys.executable, str(SCRIPT), *args],
                              env=self.env, capture_output=True, text=True,
                              timeout=30, **kw)

    def sent_lines(self):
        if not os.path.exists(self.log):
            return []
        return pathlib.Path(self.log).read_text().strip().splitlines()

    def daemon_alive(self):
        pid_file = pathlib.Path(self.state, "daemon.pid")
        if not pid_file.exists():
            return False
        try:
            os.kill(int(pid_file.read_text()), 0)
            return True
        except (ProcessLookupError, ValueError):
            return False

    def wait_daemon_dead(self, timeout=10):
        end = time.time() + timeout
        while time.time() < end:
            if not self.daemon_alive():
                return True
            time.sleep(0.2)
        return False

    def test_start_parallel_stop_auto_exit(self):
        a = self.run_cli("start", "--project", "p1").stdout.strip()
        b = self.run_cli("start", "--project", "p2").stdout.strip()
        self.assertTrue(a and b and a != b)
        time.sleep(2.5)
        lines = self.sent_lines()
        # Single stream: ~1/sec max, not 2/sec for two leases.
        self.assertGreaterEqual(len(lines), 2)
        self.assertLessEqual(len(lines), 4)
        for line in lines:
            self.assertIn("--category ai coding", line)
            self.assertIn("--sync-ai-disabled", line)
        self.run_cli("stop", a)
        self.run_cli("stop", b)
        self.assertTrue(self.wait_daemon_dead(), "daemon must auto-exit")
        n = len(self.sent_lines())
        time.sleep(1.5)
        self.assertEqual(len(self.sent_lines()), n, "no beats after stop")

    def test_idle_lease_expires_and_daemon_exits(self):
        self.run_cli("start", "--project", "p1", "--ttl", "2")
        self.assertTrue(self.wait_daemon_dead(timeout=12))
        self.assertLessEqual(len(self.sent_lines()), 3)

    def test_run_wrapper_success_and_failure_stop(self):
        r = self.run_cli("run", "--project", "p1", "--",
                         sys.executable, "-c", "import time; time.sleep(2)")
        self.assertEqual(r.returncode, 0)
        self.assertTrue(self.wait_daemon_dead())
        self.assertGreaterEqual(len(self.sent_lines()), 1)
        r = self.run_cli("run", "--project", "p1", "--",
                         sys.executable, "-c", "raise SystemExit(7)")
        self.assertEqual(r.returncode, 7, "exit code passthrough")
        self.assertTrue(self.wait_daemon_dead())

    def test_missing_cli_or_config_fails_loudly(self):
        env = dict(self.env, AI_WAKA_CLI="/nonexistent/wakatime-cli")
        r = subprocess.run([sys.executable, str(SCRIPT), "start",
                            "--project", "p1"], env=env,
                           capture_output=True, text=True, timeout=30)
        self.assertNotEqual(r.returncode, 0)
        self.assertIn("wakatime-cli", r.stderr)
        env = dict(self.env, AI_WAKA_HOME=self.dir)  # no .wakatime.cfg here
        r = subprocess.run([sys.executable, str(SCRIPT), "start",
                            "--project", "p1"], env=env,
                           capture_output=True, text=True, timeout=30)
        self.assertNotEqual(r.returncode, 0)
        self.assertIn(".wakatime.cfg", r.stderr)


if __name__ == "__main__":
    unittest.main()
