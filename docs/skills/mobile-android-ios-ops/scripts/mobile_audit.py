#!/usr/bin/env python3
"""Thin MASVS-aligned static audit. Not an L2 certification."""
import argparse, json, os, re, shlex, subprocess, sys

SIGNING = (".keystore", ".jks", ".p12", ".pfx")
SECRETS = [
    (r"-----BEGIN (RSA |EC )?PRIVATE KEY-----", "critical", "private key"),
    (r"sk-[A-Za-z0-9]{20,}", "high", "possible API secret key"),
    (r"AKIA[0-9A-Z]{16}", "high", "possible AWS access key"),
    (r"AIza[0-9A-Za-z_-]{35}", "info", "Google/Firebase API key (restrict, not secret)"),
]
TEXT_EXT = {".kt", ".java", ".swift", ".dart", ".xml", ".plist", ".json",
            ".gradle", ".properties", ".yaml", ".yml", ".env", ".ts", ".js"}
FLAGS = [
    (r"usesCleartextTraffic\s*=\s*\"true\"", "high", "cleartext traffic allowed"),
    (r"android:debuggable\s*=\s*\"true\"", "high", "debuggable=true"),
    (r"android:allowBackup\s*=\s*\"true\"", "medium", "allowBackup=true (check backup rules)"),
    (r"NSAllowsArbitraryLoads</key>\s*<true/>", "high", "ATS arbitrary loads"),
]

def audit(root):
    findings = []
    for dirpath, dirs, files in os.walk(root):
        dirs[:] = [d for d in dirs if d not in {".git", "build", "node_modules", ".dart_tool", "Pods", ".gradle", "DerivedData", "vendor"}]
        for name in files:
            path = os.path.join(dirpath, name)
            rel = os.path.relpath(path, root)
            if os.path.islink(path) or os.path.getsize(path) > 2_000_000:
                continue
            if name.lower().endswith(SIGNING):
                findings.append({"severity": "critical", "check": "signing file in repo", "file": rel})
                continue
            if name.lower().endswith(".mobileprovision"):
                findings.append({"severity": "info", "check": "provisioning profile (no private key)", "file": rel})
                continue
            if os.path.splitext(name)[1].lower() not in TEXT_EXT and name != ".env":
                continue
            try:
                text = open(path, encoding="utf-8", errors="ignore").read()
            except OSError:
                continue
            for pattern, sev, label in SECRETS + FLAGS:
                if re.search(pattern, text):
                    findings.append({"severity": sev, "check": label, "file": rel})
    return findings

def spki(host, port):
    if not re.fullmatch(r"[A-Za-z0-9.-]+", host) or not str(port).isdigit():
        raise SystemExit("invalid host/port")
    cmd = ("echo | openssl s_client -connect %s:%s -servername %s 2>/dev/null "
           "| openssl x509 -pubkey -noout | openssl pkey -pubin -outform der "
           "| openssl dgst -sha256 -binary | openssl enc -base64" % (shlex.quote(host), port, shlex.quote(host)))
    pin = subprocess.check_output(cmd, shell=True, text=True).strip()
    if not pin or pin == "47DEQpj8HBSa+/TImW+5JCeuQeRkm5NMpJWZG3hSuFU=":
        raise SystemExit("SPKI failed: no certificate retrieved (network/host?)")
    print("SPKI pin (SHA-256/base64): " + pin)
    print('Android: <pin digest="SHA-256">%s</pin>' % pin)
    print('TrustKit: "kTSKPublicKeyHashes": ["%s", "<BACKUP_PIN>"]' % pin)
    print("Always ship a backup pin + rotation + kill-switch plan.")

def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("target", nargs="?", help="project dir, or 'spki'")
    p.add_argument("host", nargs="?")
    p.add_argument("port", nargs="?", default="443")
    p.add_argument("--json", action="store_true")
    p.add_argument("--dry-run", action="store_true", help="print checks, scan nothing")
    a = p.parse_args()
    if a.dry_run:
        print("dry-run: would check signing files, cleartext, debuggable,")
        print("allowBackup, ATS arbitrary loads, secret patterns.")
        print("Not a MASVS L2 certification.")
        return 0
    if a.target == "spki":
        if not a.host:
            p.error("spki needs host")
        spki(a.host, a.port)
        return 0
    if not a.target or not os.path.isdir(a.target):
        p.error("target project dir required")
    findings = audit(a.target)
    if a.json:
        print(json.dumps({"findings": findings, "count": len(findings)}, indent=2))
    else:
        for f in findings:
            print("%s: %s (%s)" % (f["severity"].upper(), f["check"], f["file"]))
        print("%d finding(s). Thin audit only; not MASVS L2." % len(findings))
    return 1 if any(f["severity"] in ("critical", "high") for f in findings) else 0

if __name__ == "__main__":
    sys.exit(main())
