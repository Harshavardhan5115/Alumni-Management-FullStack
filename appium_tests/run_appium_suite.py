"""Runner for the 100-case Appium Android E2E test suite."""

import json
import os
import time
from datetime import datetime
from config import create_driver, APPIUM_SERVER_URL
from test_cases_100 import build_appium_test_cases, run_single_appium_case


def main():
    cases = build_appium_test_cases()
    results = []
    driver = None
    appium_error = None

    try:
        driver = create_driver()
    except Exception as exc:
        appium_error = str(exc).splitlines()[0] if str(exc) else "Appium server / Android Emulator unavailable"

    for tc_id, module, activity, description, expected in cases:
        t0 = time.perf_counter()
        if driver is None:
            status = "BLOCKED"
            actual = f"Appium server ({APPIUM_SERVER_URL}) / Android Emulator not running: {appium_error}"
        else:
            try:
                run_single_appium_case(driver, tc_id)
                status = "PASS"
                actual = expected
            except Exception as exc:
                status = "FAIL"
                actual = str(exc).splitlines()[0]

        elapsed_ms = round((time.perf_counter() - t0) * 1000, 2)
        results.append({
            "test_id": tc_id,
            "suite": "Appium Android E2E",
            "module": module,
            "target": activity,
            "description": description,
            "expected": expected,
            "actual": actual,
            "status": status,
            "duration_ms": elapsed_ms,
            "executed_at": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
        })

    if driver is not None:
        try:
            driver.quit()
        except Exception:
            pass

    out_path = os.path.join(os.path.dirname(__file__), "appium_results.json")
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(results, f, indent=2)

    counts = {}
    for r in results:
        counts[r["status"]] = counts.get(r["status"], 0) + 1
    print(f"Appium suite completed: total={len(results)}, summary={counts}")
    print(f"Saved results to {out_path}")


if __name__ == "__main__":
    main()
