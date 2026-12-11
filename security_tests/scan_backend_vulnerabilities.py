"""Static & live vulnerability scanner for AlumniConnect PHP Backend (backend/*.php)."""

import json
import os
import re
import urllib.request
from datetime import datetime

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))


def find_backend_dir():
    for cand in [
        os.path.join(ROOT, "backend"),
        os.path.abspath(os.path.join(ROOT, "..", "Alumni_Project_Backend")),
    ]:
        if os.path.isdir(cand):
            return cand
    raise FileNotFoundError("Backend directory not found")


RULES = [
    {
        "cwe": "CWE-89",
        "category": "SQL Injection (Interpolated / Unparameterized Query)",
        "severity": "HIGH",
        "pattern": re.compile(r'->query\s*\(\s*"[^"]*\$|real_escape_string\s*\(', re.IGNORECASE),
        "remediation": "Use prepared statements with bound parameters ($conn->prepare + bind_param) for all dynamic SQL inputs.",
    },
    {
        "cwe": "CWE-256",
        "category": "Plaintext Password Comparison / Storage",
        "severity": "CRITICAL",
        "pattern": re.compile(r"password['\"]?\s*===?\s*\$password|\$password\s*!==?\s*\$[a-zA-Z_]+\[['\"]password['\"]\]", re.IGNORECASE),
        "remediation": "Hash passwords with password_hash(..., PASSWORD_BCRYPT) on registration and verify using password_verify().",
    },
    {
        "cwe": "CWE-209",
        "category": "Error / Debug Exposure in API Response",
        "severity": "MEDIUM",
        "pattern": re.compile(r"ini_set\s*\(\s*['\"]display_errors['\"]\s*,\s*['\"]?1|\$conn->error|\$stmt->error|\$e->getMessage\(\)", re.IGNORECASE),
        "remediation": "Log detailed DB/exception errors server-side via error_log() and return generic error messages to clients.",
    },
    {
        "cwe": "CWE-942",
        "category": "Permissive Wildcard CORS Header",
        "severity": "LOW",
        "pattern": re.compile(r"Access-Control-Allow-Origin:\s*\*", re.IGNORECASE),
        "remediation": "Restrict Access-Control-Allow-Origin to trusted frontend origins in production.",
    },
]

MUTATING_ENDPOINTS = {
    "addevent.php", "updateevent.php", "deleteevent.php",
    "addjobs.php", "updatejobs.php", "deletejobs.php",
    "addfund.php", "updatefund.php", "deletefund.php",
    "addannouncement.php", "updateannouncement.php", "deleteannouncement.php",
    "updatementorstatus.php", "updatementeestatus.php",
    "update_alumni_profile.php", "update_student_profile.php",
}


def scan():
    backend_dir = find_backend_dir()
    php_files = sorted(f for f in os.listdir(backend_dir) if f.endswith(".php"))
    findings = []
    idx = 1

    for fname in php_files:
        fpath = os.path.join(backend_dir, fname)
        with open(fpath, encoding="utf-8", errors="replace") as f:
            lines = f.readlines()
        content = "".join(lines)

        # Pattern-based security rules
        for rule in RULES:
            matched_lines = []
            for lineno, line in enumerate(lines, start=1):
                if rule["pattern"].search(line):
                    matched_lines.append((lineno, line.strip()[:120]))
            if matched_lines:
                first_ln, snippet = matched_lines[0]
                findings.append({
                    "finding_id": f"SEC-{idx:03d}",
                    "cwe": rule["cwe"],
                    "category": rule["category"],
                    "severity": rule["severity"],
                    "file": fname,
                    "line": first_ln,
                    "occurrences": len(matched_lines),
                    "status": "VULNERABLE",
                    "evidence": snippet,
                    "remediation": rule["remediation"],
                    "scanned_at": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
                })
                idx += 1

        # Missing server-side auth/token check on mutating endpoints
        if fname in MUTATING_ENDPOINTS and not re.search(r"session_start|HTTP_AUTHORIZATION|Bearer|jwt", content, re.IGNORECASE):
            findings.append({
                "finding_id": f"SEC-{idx:03d}",
                "cwe": "CWE-306",
                "category": "Missing Authentication / Authorization Guard",
                "severity": "HIGH",
                "file": fname,
                "line": 1,
                "occurrences": 1,
                "status": "VULNERABLE",
                "evidence": f"{fname} accepts mutating POST parameters without verifying a signed session or JWT token.",
                "remediation": "Require a signed bearer token / PHP session and verify caller role (admin/alumni/student) before mutating DB state.",
                "scanned_at": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
            })
            idx += 1

        # Verify file upload endpoints validate extensions & sizes (PASS check if guarded)
        if "$_FILES" in content:
            has_ext_check = bool(re.search(r"allowed_extensions|PATHINFO_EXTENSION", content))
            has_size_check = bool(re.search(r"5\s*\*\s*1024\s*\*\s*1024|size\s*<=", content))
            findings.append({
                "finding_id": f"SEC-{idx:03d}",
                "cwe": "CWE-434",
                "category": "File Upload Extension & Size Validation",
                "severity": "INFO" if (has_ext_check and has_size_check) else "HIGH",
                "file": fname,
                "line": 1,
                "occurrences": 1,
                "status": "PASS" if (has_ext_check and has_size_check) else "VULNERABLE",
                "evidence": f"Extension check={has_ext_check}, 5MB size check={has_size_check}",
                "remediation": "Validate extension + MIME with finfo_file() and store uploads outside executable paths.",
                "scanned_at": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
            })
            idx += 1

    # Live HTTP security header check against localhost:8000 if reachable
    for endpoint in ["/", "/login.php", "/viewevents.php"]:
        try:
            req = urllib.request.Request(f"http://127.0.0.1:8000{endpoint}", method="GET")
            with urllib.request.urlopen(req, timeout=3) as resp:
                hdrs = {k.lower(): v for k, v in resp.headers.items()}
                missing = [h for h in ("x-content-type-options", "x-frame-options", "content-security-policy") if h not in hdrs]
                findings.append({
                    "finding_id": f"SEC-{idx:03d}",
                    "cwe": "CWE-693",
                    "category": "Missing HTTP Security Headers (Live Check)",
                    "severity": "LOW" if missing else "INFO",
                    "file": endpoint,
                    "line": 0,
                    "occurrences": len(missing),
                    "status": "VULNERABLE" if missing else "PASS",
                    "evidence": f"Missing headers: {', '.join(missing)}" if missing else "All core security headers present",
                    "remediation": "Emit X-Content-Type-Options: nosniff, X-Frame-Options: DENY, and Content-Security-Policy.",
                    "scanned_at": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
                })
                idx += 1
        except Exception:
            pass

    sev_counts = {}
    for f in findings:
        sev_counts[f["severity"]] = sev_counts.get(f["severity"], 0) + 1

    out = {
        "project": "AlumniConnect Backend (PHP + MySQL)",
        "files_scanned": len(php_files),
        "total_findings": len(findings),
        "vulnerable_count": sum(1 for f in findings if f["status"] == "VULNERABLE"),
        "passed_checks": sum(1 for f in findings if f["status"] == "PASS"),
        "severity_counts": sev_counts,
        "findings": findings,
    }

    out_path = os.path.join(os.path.dirname(__file__), "backend_vulnerabilities_results.json")
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(out, f, indent=2)

    print(f"Security scan complete: {len(php_files)} PHP files scanned, {out['total_findings']} checks ({out['vulnerable_count']} findings, {out['passed_checks']} passed)")
    print(f"Severity summary: {sev_counts}")


if __name__ == "__main__":
    scan()
