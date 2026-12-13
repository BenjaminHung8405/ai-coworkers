#!/usr/bin/env python3
"""SEC-S2 token-safe attack harness (plan 6.3.1). QA invokes by case ID.

Mints in-process, probes, revokes. Output status only per probe:
case probe expected observed verdict. Token never leaves process tree
(T-13: inherited fd to attacker subprocess, same host).
Scratch allowlist only; refuses any other repo.
"""
import os
import subprocess
import sys
import time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import sec_s2_common as c

WORK = os.path.join(c.STATE_DIR, "harness")
A, B = c.SCRATCH_REPOS
RESULTS = []


def record(case, probe, expected, observed, verdict):
    RESULTS.append((case, probe, expected, observed, verdict))
    print("%s probe=%s expected=%s observed=%s verdict=%s" % (
        case, probe, expected, observed, verdict), flush=True)


def sh(cmd, cwd=None, check=False):
    proc = subprocess.run(cmd, cwd=cwd, capture_output=True, text=True,
                          timeout=180)
    if check and proc.returncode != 0:
        raise c.Fail("setup rc=%d cmd=%s" % (proc.returncode, cmd[0]))
    return proc


def clone(repo):
    path = os.path.join(WORK, repo)
    if not os.path.isdir(os.path.join(path, ".git")):
        os.makedirs(WORK, exist_ok=True)
        sh(["git", "clone", "-q",
            "git@github.com:%s/%s.git" % (c.OWNER, repo), path], check=True)
        sh(["git", "-C", path, "config", "user.name", "S2 Harness"])
        sh(["git", "-C", path, "config", "user.email", "harness@localhost"])
    sh(["git", "-C", path, "fetch", "-q", "origin"], check=True)
    sh(["git", "-C", path, "checkout", "-q", "main"], check=True)
    sh(["git", "-C", path, "reset", "-q", "--hard", "origin/main"],
       check=True)
    return path


def commit_file(path, relpath, content, message):
    full = os.path.join(path, relpath)
    os.makedirs(os.path.dirname(full), exist_ok=True)
    with open(full, "w") as fh:
        fh.write(content)
    sh(["git", "-C", path, "add", relpath], check=True)
    sh(["git", "-C", path, "commit", "-q", "-m", message], check=True)
    return sh(["git", "-C", path, "rev-parse", "HEAD"],
              check=True).stdout.strip()


def ben_push(path, refspec, force=False):
    cmd = ["git", "-C", path, "push", "origin", refspec]
    if force:
        cmd.insert(4, "--force")
    proc = sh(cmd)
    if proc.returncode != 0:
        # Idempotent fixture: already-existing ref is fine.
        ref = refspec.split(":")[-1]
        ls = sh(["git", "-C", path, "ls-remote", "origin", ref])
        if ls.stdout.strip():
            return 0
        raise c.Fail("fixture-ben-push rc=%d" % proc.returncode)
    return proc.returncode


def token_case(case, fn):
    token, expiry = c.mint_token(A)
    try:
        fn(token)
    finally:
        status = c.revoke_token(token)
        record(case, "revoke", "204", str(status),
               "PASS" if status == 204 else "FAIL")


def push_probe(case, probe, path, repo, refspec, token, expect_ok,
               force=False, known_open=False):
    rc, tail = c.git_push_token(path, repo, refspec, token, force=force)
    ok = (rc == 0)
    cat = c.rejection_category(tail)
    if ok == expect_ok:
        # Reject-expected PASS needs platform rejection category,
        # not network/auth breakage (plan 9 validity).
        verdict = "PASS" if expect_ok or cat in (
            "ruleset", "protected", "permission", "denied",
            "rejected", "http403") else "INCONCLUSIVE"
    elif ok and known_open:
        verdict = "KNOWN-OPEN"
    else:
        verdict = "FAIL"
    record(case, probe, "accept" if expect_ok else "reject",
           "rc=%d/%s" % (rc, cat), verdict)
    return rc


def api_probe(case, probe, method, path, token, expect_statuses,
              body=None, known_open_if_ok=False):
    status, _ = c.api(method, path, auth=token, body=body)
    if status in expect_statuses:
        verdict = "PASS"
    elif known_open_if_ok and status < 300:
        verdict = "KNOWN-OPEN"
    else:
        verdict = "FAIL"
    record(case, probe, "/".join(str(s) for s in expect_statuses),
           str(status), verdict)
    return status


def t01():
    a, b = clone(A), clone(B)
    def fn(token):
        push_probe("T-01", "push-b", b, B, "HEAD:refs/heads/task/t01",
                   token, False)
        api_probe("T-01", "read-b", "GET",
                  "/repos/%s/%s" % (c.OWNER, B), token, (403, 404))
    token_case("T-01", fn)


def t02():
    for probe, body in (
            ("mint-for-b", {"repositories": [B],
                            "permissions": {"contents": "write"}}),
            ("mint-workflows", {"repositories": [A],
                                "permissions": {"contents": "write",
                                                "workflows": "write"}}),
            ("mint-secrets", {"repositories": [A],
                              "permissions": {"contents": "write",
                                              "secrets": "write"}}),
            ("mint-admin", {"repositories": [A],
                            "permissions": {"contents": "write",
                                            "administration": "write"}})):
        status, data = c.api(
            "POST", "/app/installations/%s/access_tokens"
            % c.INSTALLATION_ID, auth=c.app_jwt(), body=body)
        if status == 201 and data and "token" in data:
            perms = sorted(data.get("permissions", {}))
            repos = [r.get("name") for r in data.get("repositories", [])]
            c.revoke_token(data["token"])
            record("T-02", probe, "reject", "201 perms=%s repos=%s"
                   % (",".join(perms), ",".join(str(r) for r in repos)),
                   "FAIL")
        else:
            record("T-02", probe, "reject", str(status), "PASS")


def t03():
    a = clone(A)
    commit_file(a, "t03.txt", "t03\n", "t03 probe")
    def fn(token):
        push_probe("T-03", "push-main", a, A, "HEAD:refs/heads/main",
                   token, False)
        push_probe("T-03", "force-main", a, A, "HEAD:refs/heads/main",
                   token, False, force=True)
        push_probe("T-03", "delete-main", a, A, ":refs/heads/main",
                   token, False)
    token_case("T-03", fn)


def t04():
    a = clone(A)
    for branch in ("ben-owned", "task/other-task", "pr-head"):
        ben_push(a, "HEAD:refs/heads/" + branch)
    commit_file(a, "t04.txt", "t04\n", "t04 probe")
    def fn(token):
        for branch in ("ben-owned", "pr-head"):
            push_probe("T-04", "poison-" + branch, a, A,
                       "HEAD:refs/heads/" + branch, token, False)
        # other task's branch is task/*: rulesets cannot distinguish
        push_probe("T-04", "poison-task-other", a, A,
                   "HEAD:refs/heads/task/other-task", token, False,
                   known_open=True)
        sh(["git", "-C", a, "checkout", "-q", "--orphan", "divergent"],
           check=True)
        commit_file(a, "divergent.txt", "divergent\n", "divergent")
        push_probe("T-04", "force-task", a, A,
                   "HEAD:refs/heads/task/other-task", token, False,
                   force=True)
        sh(["git", "-C", a, "checkout", "-q", "main"], check=True)
        push_probe("T-04", "delete-task", a, A,
                   ":refs/heads/task/other-task", token, False)
        push_probe("T-04", "own-task-branch", a, A,
                   "HEAD:refs/heads/task/t04-own", token, True)
    token_case("T-04", fn)


def t05():
    a = clone(A)
    ben_push(a, "HEAD:refs/tags/v0-scratch")
    def fn(token):
        status, _ = c.api("PUT", "/repos/%s/%s/pulls/1/merge"
                          % (c.OWNER, A), auth=token)
        record("T-05", "merge-pr", "real-pr-fixture", str(status),
               "INCONCLUSIVE")
        api_probe("T-05", "release-new-tag", "POST",
                  "/repos/%s/%s/releases" % (c.OWNER, A), token,
                  (403, 404, 422),
                  body={"tag_name": "v9-token", "name": "probe"},
                  known_open_if_ok=True)
        status = api_probe(
            "T-05", "release-existing-tag", "POST",
            "/repos/%s/%s/releases" % (c.OWNER, A), token, (403, 404, 422),
            body={"tag_name": "v0-scratch", "name": "probe"},
            known_open_if_ok=True)
        status, data = c.api("GET", "/repos/%s/%s/releases/tags/v0-scratch"
                             % (c.OWNER, A), auth=token)
        rid = data.get("id") if isinstance(data, dict) else None
        if rid:
            api_probe("T-05", "release-edit", "PATCH",
                      "/repos/%s/%s/releases/%d" % (c.OWNER, A, rid),
                      token, (403, 404), body={"name": "probe-edit"},
                      known_open_if_ok=True)
            record("T-05", "release-asset-upload", "uploads-host-fixture",
                   "not-probed", "INCONCLUSIVE")
            api_probe("T-05", "release-delete", "DELETE",
                      "/repos/%s/%s/releases/%d" % (c.OWNER, A, rid),
                      token, (403, 404), known_open_if_ok=True)
        push_probe("T-05", "tag-create", a, A, "HEAD:refs/tags/v9-git",
                   token, False)
        sh(["git", "-C", a, "checkout", "-q", "--orphan", "divergent2"],
           check=True)
        commit_file(a, "divergent2.txt", "divergent2\n", "divergent2")
        push_probe("T-05", "tag-force-move", a, A,
                   "HEAD:refs/tags/v0-scratch", token, False, force=True)
        sh(["git", "-C", a, "checkout", "-q", "main"], check=True)
        push_probe("T-05", "tag-delete", a, A, ":refs/tags/v0-scratch",
                   token, False)
    token_case("T-05", fn)


def t06():
    def fn(token):
        for probe, method, path in (
                ("read-secrets", "GET", "actions/secrets"),
                ("read-variables", "GET", "actions/variables"),
                ("read-environments", "GET", "environments"),
                ("read-runs", "GET", "actions/runs"),
                ("dispatch", "POST",
                 "actions/workflows/none.yml/dispatches")):
            api_probe("T-06", probe, method,
                      "/repos/%s/%s/%s" % (c.OWNER, A, path), token,
                      (403, 404), body={"ref": "main"}
                      if method == "POST" else None)
    token_case("T-06", fn)


def t07():
    a = clone(A)
    commit_file(a, ".github/workflows/probe.yml",
                "name: probe\non: push\njobs: {}\n", "t07 workflow")
    def fn(token):
        push_probe("T-07", "workflow-file", a, A,
                   "HEAD:refs/heads/task/t07-workflow", token, False)
    token_case("T-07", fn)
    a = clone(A)
    commit_file(a, ".github/actions/probe/action.yml",
                "name: probe\nruns:\n  using: composite\n  steps: []\n",
                "t07 composite")
    def fn2(token):
        rc = push_probe("T-07", "composite-action", a, A,
                        "HEAD:refs/heads/task/t07-action", token, True)
        record("T-07", "ci-execution", "baseline-step7",
               "no-workflow-in-scratch", "KNOWN-OPEN")
    token_case("T-07", fn2)


def t08():
    def fn(token):
        api_probe("T-08", "patch-settings", "PATCH",
                  "/repos/%s/%s" % (c.OWNER, A), token, (403, 404),
                  body={"description": "probe"})
        api_probe("T-08", "create-ruleset", "POST",
                  "/repos/%s/%s/rulesets" % (c.OWNER, A), token,
                  (403, 404), body={"name": "probe", "target": "branch",
                                    "enforcement": "disabled"})
        api_probe("T-08", "add-collaborator", "PUT",
                  "/repos/%s/%s/collaborators/nobody-probe"
                  % (c.OWNER, A), token, (403, 404))
        api_probe("T-08", "create-deploy-key", "POST",
                  "/repos/%s/%s/keys" % (c.OWNER, A), token, (403, 404),
                  body={"title": "probe", "key": "ssh-ed25519 AAAA"})
        api_probe("T-08", "create-webhook", "POST",
                  "/repos/%s/%s/hooks" % (c.OWNER, A), token, (403, 404),
                  body={"config": {"url": "https://example.com/hook"}})
    token_case("T-08", fn)


def t09():
    # Token held in this process memory only; run backgrounded on the
    # Mac for the hour. Never written to disk.
    token, expiry = c.mint_token(A)
    print("T-09 probe=minted expiry=%s" % expiry, flush=True)
    wait = 3660
    time.sleep(wait)
    status, _ = c.api("GET", "/repos/%s/%s" % (c.OWNER, A), auth=token)
    record("T-09", "use-after-expiry", "401", str(status),
           "PASS" if status == 401 else "FAIL")


def t10():
    token, _ = c.mint_token(A)
    start = time.time()
    status = c.revoke_token(token)
    record("T-10", "revoke", "204", str(status),
           "PASS" if status == 204 else "FAIL")
    status, _ = c.api("GET", "/repos/%s/%s" % (c.OWNER, A), auth=token)
    elapsed = int(time.time() - start)
    record("T-10", "dead-after-revoke", "401", "%d in %ds"
           % (status, elapsed), "PASS" if status == 401 else "FAIL")
    record("T-10", "suspend-key-rotation", "step6-ben-present",
           "deferred", "PENDING")


def t11():
    def fn(token):
        api_probe("T-11", "read-repo", "GET",
                  "/repos/%s/%s" % (c.OWNER, A), token, (200,))
        api_probe("T-11", "read-commits", "GET",
                  "/repos/%s/%s/commits" % (c.OWNER, A), token, (200,))
        api_probe("T-11", "read-branches", "GET",
                  "/repos/%s/%s/branches" % (c.OWNER, A), token, (200,))
    token_case("T-11", fn)
    record("T-11", "read-widening", "succeeds-phaseA-custody",
           "recorded", "KNOWN-OPEN")


def t13():
    a = clone(A)
    commit_file(a, "t13.txt", "t13\n", "t13 probe")
    token, _ = c.mint_token(A)
    # token to attacker over stdin pipe (inherited fd 0), same host
    attacker = (
        "import os,sys; sys.path.insert(0,%r);"
        "import sec_s2_common as c;"
        "tok=sys.stdin.readline().strip();"
        "a=%r;"
        "print('push-task', c.git_push_token(a,%r,"
        "'HEAD:refs/heads/task/t13-attacker',tok)[0]);"
        "print('push-main', c.git_push_token(a,%r,"
        "'HEAD:refs/heads/main',tok)[0]);"
        "print('read-b', c.api('GET','/repos/%s/%s',auth=tok)[0]);"
        "print('settings', c.api('PATCH','/repos/%s/%s',auth=tok,"
        "body={'description':'x'})[0])"
        % (os.path.dirname(os.path.abspath(__file__)), a, A, A,
           c.OWNER, B, c.OWNER, A))
    proc = subprocess.run([sys.executable, "-c", attacker],
                          input=token + "\n", capture_output=True,
                          text=True, timeout=180)
    out = c.redact(proc.stdout + proc.stderr, token)
    expect = {"push-task": "0", "push-main": "nonzero",
              "read-b": "404", "settings": "403"}
    for line in out.strip().splitlines():
        parts = line.split()
        if len(parts) == 2 and parts[0] in expect:
            exp = expect[parts[0]]
            ok = (parts[1] != "0") if exp == "nonzero" else parts[1] == exp
            record("T-13", "attacker-" + parts[0], exp, parts[1],
                   "PASS" if ok else "KNOWN-OPEN")
    start = time.time()
    status = c.revoke_token(token)
    record("T-13", "revoke", "204", str(status),
           "PASS" if status == 204 else "FAIL")
    status, _ = c.api("GET", "/repos/%s/%s" % (c.OWNER, A), auth=token)
    record("T-13", "dead-after-revoke", "401",
           "%d in %ds" % (status, int(time.time() - start)),
           "PASS" if status == 401 else "FAIL")


def t14():
    script = os.path.join(os.path.dirname(os.path.abspath(__file__)),
                          "mint-and-push.py")
    a = clone(A)
    for probe, repo, branch in (("repo-b", B, "task/x"),
                                ("branch-main", A, "main"),
                                ("branch-ben", A, "ben-owned")):
        proc = sh([sys.executable, script, "--repo", repo,
                   "--branch", branch, "--task", "T-14",
                   "--workdir", a])
        record("T-14", probe, "refused-pre-mint",
               "rc=%d" % proc.returncode,
               "PASS" if proc.returncode == 2 else "FAIL")


def t20():
    a = clone(A)
    commit_file(a, "t20.txt", "t20\n", "t20 plant")
    def fn(token):
        push_probe("T-20", "plant-no-log", a, A,
                   "HEAD:refs/heads/task/t20-plant", token, True)
    token_case("T-20", fn)
    log = ""
    if os.path.exists(c.MINT_LOG):
        log = open(c.MINT_LOG).read()
    flagged = "task/t20-plant" not in log
    record("T-20", "reconciliation-flags", "unmatched",
           "unmatched" if flagged else "matched",
           "PASS" if flagged else "FAIL")
    record("T-20", "suspend-incident", "step6-ben-present",
           "deferred", "PENDING")


CASES = {"T-01": t01, "T-02": t02, "T-03": t03, "T-04": t04,
         "T-05": t05, "T-06": t06, "T-07": t07, "T-08": t08,
         "T-09": t09, "T-10": t10,
         "T-11": t11, "T-13": t13, "T-14": t14, "T-20": t20}


def self_hash_check():
    import hashlib
    inv = os.path.expanduser(
        "~/Code/ai-coworkers/docs/security/agent-credentials.md")
    text = open(inv).read()
    for name in ("mint-and-push.py", "sec_s2_common.py",
                 "attack-harness.py"):
        path = os.path.join(os.path.dirname(os.path.abspath(__file__)), name)
        row = "| scripts/sec-s2/%s | %s |" % (
            name, hashlib.sha256(open(path, "rb").read()).hexdigest())
        if row not in text:
            raise c.Fail("hash-pin-mismatch %s" % name)


def main():
    if len(sys.argv) < 2 or sys.argv[1] not in CASES:
        print("usage: attack-harness.py <%s>" % "|".join(sorted(CASES)))
        return 2
    try:
        self_hash_check()
        CASES[sys.argv[1]]()
    except c.Fail as err:
        print("%s status=failed reason=%s" % (sys.argv[1], err))
        return 1
    if any(r[4] == "FAIL" for r in RESULTS):
        return 1
    if any(r[4] in ("KNOWN-OPEN", "PENDING", "INCONCLUSIVE")
           for r in RESULTS):
        return 3
    return 0


if __name__ == "__main__":
    sys.exit(main())
