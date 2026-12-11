"""Baseline/Load Testing: 100 Virtual Users running continuously for 60 seconds against http://localhost:8000."""

import json
import os
import random
import threading
import time
import urllib.parse
import urllib.request
from collections import defaultdict
from concurrent.futures import ThreadPoolExecutor

BASE_URL = "http://localhost:8000"
VIRTUAL_USERS = 100
DURATION_SECONDS = 60

ENDPOINTS = [
    ("GET", "/getalumnicount.php", None),
    ("GET", "/getstudentcount.php", None),
    ("GET", "/geteventscount.php", None),
    ("GET", "/getjobscount.php", None),
    ("GET", "/getrecentactivity.php", None),
    ("GET", "/view_alumni_directory.php", None),
    ("GET", "/viewevents.php", None),
    ("GET", "/viewjobs.php", None),
    ("GET", "/viewfund.php", None),
    ("GET", "/viewannouncement.php", None),
    ("GET", "/view_communities.php", None),
    ("GET", "/get_available_mentors.php", None),
    ("POST", "/login.php", {"email": "diya.patel@student.edu", "password": "123456"}),
]


def percentile(sorted_vals, pct):
    if not sorted_vals:
        return 0.0
    idx = min(len(sorted_vals) - 1, max(0, int(round((pct / 100.0) * (len(sorted_vals) - 1)))))
    return sorted_vals[idx]


def main():
    stop_at = time.perf_counter() + DURATION_SECONDS
    start_wall = time.perf_counter()
    lock = threading.Lock()
    records = []  # (elapsed_s, endpoint, ok, latency_ms)

    def vu_worker(vu_id: int):
        rng = random.Random(vu_id + 1000)
        while time.perf_counter() < stop_at:
            method, path, payload = rng.choice(ENDPOINTS)
            url = BASE_URL + path
            t0 = time.perf_counter()
            ok = False
            try:
                if method == "POST":
                    data = urllib.parse.urlencode(payload).encode()
                    req = urllib.request.Request(url, data=data, method="POST")
                else:
                    req = urllib.request.Request(url, method="GET")
                with urllib.request.urlopen(req, timeout=10) as resp:
                    _ = resp.read()
                    ok = resp.status == 200
            except Exception:
                ok = False
            t1 = time.perf_counter()
            lat_ms = (t1 - t0) * 1000.0
            elapsed = t1 - start_wall
            with lock:
                records.append((elapsed, path, ok, lat_ms))

    print(f"Starting Baseline Load Test: {VIRTUAL_USERS} virtual users for {DURATION_SECONDS}s against {BASE_URL}...")
    with ThreadPoolExecutor(max_workers=VIRTUAL_USERS) as pool:
        futures = [pool.submit(vu_worker, i) for i in range(VIRTUAL_USERS)]
        for fut in futures:
            fut.result()

    total_duration = time.perf_counter() - start_wall
    total_reqs = len(records)
    success_reqs = sum(1 for r in records if r[2])
    failed_reqs = total_reqs - success_reqs
    latencies = sorted(r[3] for r in records)

    by_ep = defaultdict(list)
    by_bucket = defaultdict(list)
    for elapsed, path, ok, lat in records:
        by_ep[path].append((ok, lat))
        bucket = min(5, max(0, int(elapsed // 10)))
        by_bucket[bucket].append((ok, lat))

    endpoint_stats = []
    for path in sorted(by_ep.keys()):
        items = by_ep[path]
        lats = sorted(x[1] for x in items)
        succ = sum(1 for x in items if x[0])
        endpoint_stats.append({
            "endpoint": path,
            "requests": len(items),
            "success": succ,
            "failed": len(items) - succ,
            "rps": round(len(items) / total_duration, 2),
            "avg_ms": round(sum(lats) / len(lats), 2),
            "min_ms": round(lats[0], 2),
            "max_ms": round(lats[-1], 2),
            "p95_ms": round(percentile(lats, 95), 2),
        })

    timeline = []
    for b in range(6):
        items = by_bucket.get(b, [])
        lats = sorted(x[1] for x in items)
        succ = sum(1 for x in items if x[0])
        timeline.append({
            "window": f"{b*10}-{(b+1)*10}s",
            "requests": len(items),
            "success": succ,
            "failed": len(items) - succ,
            "rps": round(len(items) / 10.0, 2),
            "avg_ms": round(sum(lats) / len(lats), 2) if lats else 0.0,
            "min_ms": round(lats[0], 2) if lats else 0.0,
            "max_ms": round(lats[-1], 2) if lats else 0.0,
        })

    summary = {
        "virtual_users": VIRTUAL_USERS,
        "duration_seconds": round(total_duration, 2),
        "total_requests": total_reqs,
        "successful_requests": success_reqs,
        "failed_requests": failed_reqs,
        "error_rate_pct": round((failed_reqs / total_reqs) * 100.0, 2) if total_reqs else 0.0,
        "rps": round(total_reqs / total_duration, 2),
        "avg_ms": round(sum(latencies) / len(latencies), 2) if latencies else 0.0,
        "min_ms": round(latencies[0], 2) if latencies else 0.0,
        "max_ms": round(latencies[-1], 2) if latencies else 0.0,
        "p50_ms": round(percentile(latencies, 50), 2),
        "p95_ms": round(percentile(latencies, 95), 2),
        "p99_ms": round(percentile(latencies, 99), 2),
        "endpoint_stats": endpoint_stats,
        "timeline": timeline,
    }

    out_path = os.path.join(os.path.dirname(__file__), "load_test_results.json")
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(summary, f, indent=2)

    print(f"Load Test Done: {total_reqs} reqs in {summary['duration_seconds']}s | RPS={summary['rps']} | Avg={summary['avg_ms']}ms | Min={summary['min_ms']}ms | Max={summary['max_ms']}ms | Errors={failed_reqs}")
    print(f"Saved results to {out_path}")


if __name__ == "__main__":
    main()
