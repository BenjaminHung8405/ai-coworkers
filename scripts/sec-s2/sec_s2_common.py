"""Shared boundary code for SEC-S2 mint-and-push and attack harness.

Token/key values live only in this process tree: never argv, URL, log,
or output. Diagnostics are status codes and fingerprints only.
"""
import base64
import hashlib
import json
import os
import re
import subprocess
import time
import urllib.error
import urllib.request

OWNER = "BenjaminHung8405"
APP_ID = "6193760"
INSTALLATION_ID = "192332604"
KEY_PATH = os.path.expanduser("~/.local/state/sec-s2/app-key.pem")
STATE_DIR = os.path.expanduser("~/.local/state/sec-s2")
MINT_LOG = os.path.join(STATE_DIR, "mint.log")
API = "https://api.github.com"
SCRATCH_REPOS = ("sec-s2-scratch-a", "sec-s2-scratch-b")
# Repos the mint-and-push script may push to. Widening is a step-7
# Ben-present opt-in; until then scratch-a only.
PUSH_ALLOWLIST = ("sec-s2-scratch-a",)
BRANCH_RE = re.compile(r"^task/[A-Za-z0-9][A-Za-z0-9._/-]*$")


class Fail(Exception):
    pass


def _b64url(data):
    return base64.urlsafe_b64encode(data).rstrip(b"=").decode()


def key_fingerprint():
    with open(KEY_PATH, "rb") as fh:
        return hashlib.sha256(fh.read()).hexdigest()


def app_jwt():
    now = int(time.time())
    header = _b64url(json.dumps({"alg": "RS256", "typ": "JWT"}).encode())
    payload = _b64url(json.dumps(
        {"iat": now - 60, "exp": now + 540, "iss": APP_ID}).encode())
    signing_input = (header + "." + payload).encode()
    proc = subprocess.run(
        ["openssl", "dgst", "-sha256", "-sign", KEY_PATH],
        input=signing_input, capture_output=True)
    if proc.returncode != 0:
        raise Fail("jwt-sign rc=%d" % proc.returncode)
    return header + "." + payload + "." + _b64url(proc.stdout)


def api(method, path, auth=None, body=None):
    """Return (status, parsed_json_or_None). Never raises on HTTP error."""
    req = urllib.request.Request(API + path, method=method)
    req.add_header("Accept", "application/vnd.github+json")
    req.add_header("X-GitHub-Api-Version", "2022-11-28")
    if auth:
        req.add_header("Authorization", "Bearer " + auth)
    data = None
    if body is not None:
        data = json.dumps(body).encode()
        req.add_header("Content-Type", "application/json")
    try:
        with urllib.request.urlopen(req, data=data, timeout=30) as resp:
            raw = resp.read()
            return resp.status, (json.loads(raw) if raw else None)
    except urllib.error.HTTPError as err:
        raw = err.read()
        try:
            parsed = json.loads(raw) if raw else None
        except ValueError:
            parsed = None
        return err.code, parsed
    except urllib.error.URLError as err:
        raise Fail("api-network %s" % type(err.reason).__name__)


def mint_token(repo, permissions=None):
    """Mint one-repo installation token. Returns (token, expiry)."""
    body = {"repositories": [repo],
            "permissions": permissions or {"contents": "write"}}
    status, data = api(
        "POST", "/app/installations/%s/access_tokens" % INSTALLATION_ID,
        auth=app_jwt(), body=body)
    if status != 201 or not data or "token" not in data:
        raise Fail("mint status=%d" % status)
    repos = [r.get("name") for r in data.get("repositories", [])]
    if repos != [repo]:
        revoke_token(data["token"])
        raise Fail("mint-scope repos=%s" % ",".join(str(r) for r in repos))
    perms = data.get("permissions", {})
    if perms.get("contents") != "write" or set(perms) - {"contents", "metadata"}:
        revoke_token(data["token"])
        raise Fail("mint-perms %s" % ",".join(sorted(perms)))
    return data["token"], data.get("expires_at", "")


def revoke_token(token):
    status, _ = api("DELETE", "/installation/token", auth=token)
    return status


def redact(text, secret):
    if secret:
        text = text.replace(secret, "<redacted>")
    text = re.sub(r"ghs_[A-Za-z0-9_]+", "<redacted>", text)
    text = re.sub(r"github_pat_[A-Za-z0-9_]+", "<redacted>", text)
    return text


def git_push_token(workdir, repo, refspec, token, force=False):
    """Push with token via child-env credential helper. Returns (rc, tail)."""
    url = "https://github.com/%s/%s.git" % (OWNER, repo)
    helper = ("!f() { while IFS= read -r line; do case \"$line\" in "
              "protocol=https) p=1;; host=github.com) h=1;; esac; done; "
              "[ \"$p\" = 1 ] && [ \"$h\" = 1 ] || exit 1; "
              "echo username=x-access-token; "
              "echo \"password=$SEC_S2_TOKEN\"; }; f")
    cmd = ["git", "-C", workdir,
           "-c", "credential.helper=",
           "-c", "credential.helper=" + helper,
           "-c", "core.hooksPath=/dev/null",
           "-c", "protocol.allow=never",
           "-c", "protocol.https.allow=always",
           "push", "--no-verify", url, refspec]
    if force:
        cmd.insert(cmd.index("push") + 1, "--force")
    # Preflight: refuse hostile local config (url rewrite, context
    # credential helpers, includes) before token enters child env.
    cfg = subprocess.run(
        ["git", "-C", workdir, "config", "--local", "--list"],
        capture_output=True, text=True, timeout=30)
    for line in cfg.stdout.splitlines():
        key = line.split("=", 1)[0].lower()
        if ("insteadof" in key or key.startswith("credential.")
                or key.startswith("include") or key == "core.hookspath"
                or key.startswith("protocol.")):
            raise Fail("hostile-git-config %s" % key)
    env = {k: v for k, v in os.environ.items()
           if not k.startswith("GIT_")}
    env["SEC_S2_TOKEN"] = token
    env["GIT_TERMINAL_PROMPT"] = "0"
    env["GIT_CONFIG_NOSYSTEM"] = "1"
    proc = subprocess.run(cmd, capture_output=True, text=True, env=env,
                          timeout=120)
    tail = redact((proc.stdout + proc.stderr).strip()[-400:], token)
    return proc.returncode, tail


def rejection_category(tail):
    low = tail.lower()
    for key, label in (
            ("ruleset", "ruleset"), ("protected", "protected"),
            ("permission", "permission"), ("denied", "denied"),
            ("403", "http403"), ("404", "http404"),
            ("authentication", "auth"), ("rejected", "rejected")):
        if key in low:
            return label
    return "other"


def append_mint_log(task, repo, branch, sha, expiry, result):
    os.makedirs(STATE_DIR, exist_ok=True)
    line = "%s task=%s repo=%s branch=%s sha=%s expiry=%s result=%s\n" % (
        time.strftime("%Y-%m-%dT%H:%M:%S%z"), task, repo, branch,
        sha, expiry, result)
    fd = os.open(MINT_LOG, os.O_WRONLY | os.O_CREAT | os.O_APPEND, 0o600)
    with os.fdopen(fd, "a") as fh:
        fh.write(line)
