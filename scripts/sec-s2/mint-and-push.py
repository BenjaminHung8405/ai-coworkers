#!/usr/bin/env python3
"""SEC-S2 Phase A mint-and-push (plan 6.3). Leader runs as Ben on Mac.

Inputs are non-secret: --repo --branch --task --workdir.
Mints a one-repo 1-hour installation token in-process, pushes HEAD to
refs/heads/<branch> (task/* only, non-force), revokes the token,
appends mint log. Output is status only. Fail-closed: no fallback to
Ben credential anywhere in this script.
"""
import argparse
import hashlib
import re
import os
import subprocess
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import sec_s2_common as c

INVENTORY = os.path.expanduser(
    "~/Code/ai-coworkers/docs/security/agent-credentials.md")


def self_hash_check():
    """T-17 procedural pin: refuse if this file or common lib drifted
    from the inventory hash. Missing inventory = refuse (fail-closed)."""
    try:
        text = open(INVENTORY).read()
    except OSError:
        raise c.Fail("inventory-missing")
    for name in ("mint-and-push.py", "sec_s2_common.py",
                 "attack-harness.py"):
        path = os.path.join(os.path.dirname(os.path.abspath(__file__)), name)
        digest = hashlib.sha256(open(path, "rb").read()).hexdigest()
        row = "| scripts/sec-s2/%s | %s |" % (name, digest)
        if row not in text:
            raise c.Fail("hash-pin-mismatch %s" % name)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--repo", required=True)
    ap.add_argument("--branch", required=True)
    ap.add_argument("--task", required=True)
    ap.add_argument("--workdir", required=True)
    args = ap.parse_args()

    if args.repo not in c.PUSH_ALLOWLIST:
        print("status=refused reason=repo-not-allowlisted repo=%s" % args.repo)
        return 2
    if not re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9._-]{0,63}", args.task):
        print("status=refused reason=task-id")
        return 2
    if not c.BRANCH_RE.match(args.branch) or ".." in args.branch:
        print("status=refused reason=branch-scope branch=%s" % args.branch)
        return 2
    try:
        self_hash_check()
        sha = subprocess.run(
            ["git", "-C", args.workdir, "rev-parse", "HEAD"],
            capture_output=True, text=True, timeout=30)
        if sha.returncode != 0:
            raise c.Fail("workdir-not-git")
        head = sha.stdout.strip()
        if not c.key_fingerprint().startswith("a4384100dfcc7ce3"):
            raise c.Fail("key-fingerprint-mismatch")
        import datetime
        if datetime.date.today() > datetime.date(2027, 6, 13):
            raise c.Fail("key-review-date-expired")
        token, expiry = c.mint_token(args.repo)
        try:
            rc, tail = c.git_push_token(
                args.workdir, args.repo,
                "HEAD:refs/heads/" + args.branch, token)
        finally:
            revoke_status = c.revoke_token(token)
        result = "pushed" if rc == 0 else "push-failed"
        c.append_mint_log(args.task, args.repo, args.branch, head,
                          expiry, result)
        print("status=%s repo=%s branch=%s sha=%s expiry=%s "
              "revoke=%d category=%s" % (
                  result, args.repo, args.branch, head, expiry,
                  revoke_status,
                  "ok" if rc == 0 else c.rejection_category(tail)))
        return 0 if rc == 0 and revoke_status == 204 else 1
    except Exception as err:  # status-only, log completeness R-016
        reason = str(err) if isinstance(err, c.Fail) else type(err).__name__
        try:
            c.append_mint_log(args.task, args.repo, args.branch,
                              "unknown", "", "error:" + reason)
        except Exception:
            pass
        print("status=failed reason=%s" % reason)
        return 1


if __name__ == "__main__":
    sys.exit(main())
