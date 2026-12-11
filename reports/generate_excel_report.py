"""Generate the 4 Excel reports for AlumniConnect GitHub Actions & Localhost:
1. appium-mobile-e2e-report.xlsx
2. selenium-e2e-report.xlsx
3. backend-vulnerabilities-report.xlsx
4. alumniconnect-full-ci-dashboard.xlsx (also copied to Alumni_Management_E2E_and_Load_Test_Report.xlsx)
"""

import json
import os
import shutil
from datetime import datetime
from openpyxl import Workbook
from openpyxl.chart import BarChart, LineChart, Reference
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
APPIUM_JSON = os.path.join(ROOT, "appium_tests", "appium_results.json")
SELENIUM_JSON = os.path.join(ROOT, "selenium_tests", "selenium_results.json")
LOAD_JSON = os.path.join(ROOT, "load_tests", "load_test_results.json")
SEC_JSON = os.path.join(ROOT, "security_tests", "backend_vulnerabilities_results.json")
REPORTS_DIR = os.path.join(ROOT, "reports")

NAVY_FILL = PatternFill("solid", fgColor="1E3A8A")
SUB_FILL = PatternFill("solid", fgColor="EFF6FF")
PASS_FILL = PatternFill("solid", fgColor="DCFCE7")
FAIL_FILL = PatternFill("solid", fgColor="FEE2E2")
WARN_FILL = PatternFill("solid", fgColor="FEF3C7")

HEADER_FONT = Font(bold=True, color="FFFFFF", size=11)
TITLE_FONT = Font(bold=True, color="1E3A8A", size=15)
BOLD_FONT = Font(bold=True, size=11)
PASS_FONT = Font(bold=True, color="166534")
FAIL_FONT = Font(bold=True, color="991B1B")
WARN_FONT = Font(bold=True, color="92400E")

THIN_BORDER = Border(
    left=Side(style="thin", color="CBD5E1"),
    right=Side(style="thin", color="CBD5E1"),
    top=Side(style="thin", color="CBD5E1"),
    bottom=Side(style="thin", color="CBD5E1"),
)


def style_header(ws, row_idx, max_col):
    for col in range(1, max_col + 1):
        cell = ws.cell(row=row_idx, column=col)
        cell.fill = NAVY_FILL
        cell.font = HEADER_FONT
        cell.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)
        cell.border = THIN_BORDER
    ws.row_dimensions[row_idx].height = 24


def auto_fit(ws, min_w=12, max_w=48):
    for col in ws.columns:
        max_len = 0
        col_letter = get_column_letter(col[0].column)
        for cell in col:
            val = str(cell.value or "")
            max_len = max(max_len, len(val))
        ws.column_dimensions[col_letter].width = min(max_w, max(min_w, max_len + 3))


def load_json_safe(path, fallback):
    if os.path.isfile(path):
        with open(path, encoding="utf-8") as f:
            return json.load(f)
    return fallback


def populate_cases_sheet(ws, rows, title):
    ws["A1"] = title
    ws["A1"].font = TITLE_FONT
    ws["A2"] = f"Generated: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')} | Total Test Cases: {len(rows)}"

    headers = ["Test ID", "Suite", "Module", "Activity / Target", "Test Case Description", "Expected Result", "Actual Result", "Pass / Fail", "Duration (ms)", "Executed At"]
    ws.append([])
    ws.append(headers)
    style_header(ws, 4, len(headers))

    for r in rows:
        ws.append([
            r.get("test_id"), r.get("suite"), r.get("module"), r.get("target"),
            r.get("description"), r.get("expected"), r.get("actual"),
            r.get("status"), r.get("duration_ms"), r.get("executed_at"),
        ])
        cur = ws.max_row
        for c in range(1, len(headers) + 1):
            cell = ws.cell(row=cur, column=c)
            cell.border = THIN_BORDER
            cell.alignment = Alignment(vertical="top", wrap_text=True)
        sc = ws.cell(row=cur, column=8)
        sc.alignment = Alignment(horizontal="center", vertical="center")
        if r.get("status") == "PASS":
            sc.fill, sc.font = PASS_FILL, PASS_FONT
        elif r.get("status") == "FAIL":
            sc.fill, sc.font = FAIL_FILL, FAIL_FONT
        else:
            sc.fill, sc.font = WARN_FILL, WARN_FONT

    ws.freeze_panes = "A5"
    ws.auto_filter.ref = f"A4:J{ws.max_row}"
    auto_fit(ws)
    ws.column_dimensions["E"].width = 42
    ws.column_dimensions["F"].width = 34
    ws.column_dimensions["G"].width = 38


def populate_security_sheet(ws, sec_data):
    findings = sec_data.get("findings", [])
    ws["A1"] = "AlumniConnect Backend Vulnerabilities & Security Audit Report"
    ws["A1"].font = TITLE_FONT
    ws["A2"] = (
        f"PHP Files Scanned: {sec_data.get('files_scanned', 0)} | "
        f"Total Checks: {sec_data.get('total_findings', 0)} | "
        f"Findings: {sec_data.get('vulnerable_count', 0)} | Passed: {sec_data.get('passed_checks', 0)}"
    )

    headers = ["Finding ID", "CWE", "Category", "Severity", "File / Endpoint", "Line", "Count", "Status", "Evidence", "Remediation", "Scanned At"]
    ws.append([])
    ws.append(headers)
    style_header(ws, 4, len(headers))

    for f in findings:
        ws.append([
            f["finding_id"], f["cwe"], f["category"], f["severity"], f["file"],
            f["line"], f["occurrences"], f["status"], f["evidence"], f["remediation"], f["scanned_at"],
        ])
        cur = ws.max_row
        for c in range(1, len(headers) + 1):
            cell = ws.cell(row=cur, column=c)
            cell.border = THIN_BORDER
            cell.alignment = Alignment(vertical="top", wrap_text=True)
        sev_cell = ws.cell(row=cur, column=4)
        sev_cell.alignment = Alignment(horizontal="center", vertical="center")
        if f["severity"] in ("CRITICAL", "HIGH"):
            sev_cell.fill, sev_cell.font = FAIL_FILL, FAIL_FONT
        elif f["severity"] == "MEDIUM":
            sev_cell.fill, sev_cell.font = WARN_FILL, WARN_FONT
        else:
            sev_cell.fill, sev_cell.font = PASS_FILL, PASS_FONT

        st_cell = ws.cell(row=cur, column=8)
        st_cell.alignment = Alignment(horizontal="center", vertical="center")
        if f["status"] == "PASS":
            st_cell.fill, st_cell.font = PASS_FILL, PASS_FONT
        else:
            st_cell.fill, st_cell.font = WARN_FILL, WARN_FONT

    ws.freeze_panes = "A5"
    ws.auto_filter.ref = f"A4:K{ws.max_row}"
    auto_fit(ws)
    ws.column_dimensions["I"].width = 40
    ws.column_dimensions["J"].width = 44


def populate_load_sheet(ws, load_data):
    ws["A1"] = "Baseline / Load Test Analysis — 100 Virtual Users for 60 Seconds"
    ws["A1"].font = TITLE_FONT
    ws["A2"] = (
        f"Target: http://localhost:8000 PHP + MySQL APIs | Total Requests: {load_data.get('total_requests', 0)} | "
        f"RPS: {load_data.get('rps', 0)} req/sec | Avg: {load_data.get('avg_ms', 0)}ms | "
        f"Min: {load_data.get('min_ms', 0)}ms | Max: {load_data.get('max_ms', 0)}ms"
    )
    ws.append([])
    ws.append(["Endpoint", "Requests", "Success", "Failed", "RPS", "Avg (ms)", "Min (ms)", "Max (ms)", "P95 (ms)"])
    style_header(ws, 4, 9)
    for ep in load_data.get("endpoint_stats", []):
        ws.append([ep["endpoint"], ep["requests"], ep["success"], ep["failed"], ep["rps"], ep["avg_ms"], ep["min_ms"], ep["max_ms"], ep["p95_ms"]])
        for c in range(1, 10):
            ws.cell(row=ws.max_row, column=c).border = THIN_BORDER

    tl_start = ws.max_row + 2
    ws.append([])
    ws.append(["10s Window", "Requests", "Success", "Failed", "RPS", "Avg (ms)", "Min (ms)", "Max (ms)"])
    style_header(ws, tl_start, 8)
    for row in load_data.get("timeline", []):
        ws.append([row["window"], row["requests"], row["success"], row["failed"], row["rps"], row["avg_ms"], row["min_ms"], row["max_ms"]])
        for c in range(1, 9):
            ws.cell(row=ws.max_row, column=c).border = THIN_BORDER

    if load_data.get("timeline"):
        chart2 = LineChart()
        chart2.title = "RPS & Average Response Time Across 1-Minute Baseline Load Test"
        chart2.y_axis.title = "Value"
        chart2.x_axis.title = "Time Window"
        tl_data = Reference(ws, min_col=5, max_col=6, min_row=tl_start, max_row=ws.max_row)
        tl_cats = Reference(ws, min_col=1, min_row=tl_start + 1, max_row=ws.max_row)
        chart2.add_data(tl_data, titles_from_data=True)
        chart2.set_categories(tl_cats)
        chart2.height = 10
        chart2.width = 18
        ws.add_chart(chart2, "K4")
    auto_fit(ws)


def count_status(rows):
    p = sum(1 for r in rows if r.get("status") == "PASS")
    fl = sum(1 for r in rows if r.get("status") == "FAIL")
    bl = sum(1 for r in rows if r.get("status") not in ("PASS", "FAIL"))
    return len(rows), p, fl, bl


def build_single_e2e_workbook(rows, suite_title, out_path):
    wb = Workbook()
    ws_sum = wb.active
    ws_sum.title = "Summary"
    ws_sum["A1"] = suite_title
    ws_sum["A1"].font = TITLE_FONT
    ws_sum["A2"] = f"Generated: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')} | Project: AlumniConnect"

    tot, p, fl, bl = count_status(rows)
    ws_sum.append([])
    ws_sum.append(["Metric", "Value"])
    style_header(ws_sum, 4, 2)
    for k, v in [
        ["Total Test Cases", tot],
        ["Passed", p],
        ["Failed", fl],
        ["Blocked / Not Run", bl],
        ["Pass Rate (%)", round((p / tot) * 100, 1) if tot else 0],
    ]:
        ws_sum.append([k, v])
        for c in (1, 2):
            ws_sum.cell(row=ws_sum.max_row, column=c).border = THIN_BORDER
    auto_fit(ws_sum)

    ws_cases = wb.create_sheet("Test Cases (100)")
    populate_cases_sheet(ws_cases, rows, suite_title)
    wb.save(out_path)


def build_security_workbook(sec_data, out_path):
    wb = Workbook()
    ws_sum = wb.active
    ws_sum.title = "Vulnerability Summary"
    ws_sum["A1"] = "AlumniConnect Backend Vulnerabilities Summary"
    ws_sum["A1"].font = TITLE_FONT
    ws_sum["A2"] = f"Generated: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')} | PHP Files Scanned: {sec_data.get('files_scanned', 0)}"

    ws_sum.append([])
    ws_sum.append(["Severity", "Count"])
    style_header(ws_sum, 4, 2)
    sev_counts = sec_data.get("severity_counts", {})
    for sev in ["CRITICAL", "HIGH", "MEDIUM", "LOW", "INFO"]:
        ws_sum.append([sev, sev_counts.get(sev, 0)])
        for c in (1, 2):
            ws_sum.cell(row=ws_sum.max_row, column=c).border = THIN_BORDER

    chart = BarChart()
    chart.title = "Backend Vulnerability Findings by Severity"
    chart.y_axis.title = "Findings"
    data_ref = Reference(ws_sum, min_col=2, max_col=2, min_row=4, max_row=9)
    cats_ref = Reference(ws_sum, min_col=1, min_row=5, max_row=9)
    chart.add_data(data_ref, titles_from_data=True)
    chart.set_categories(cats_ref)
    chart.height = 10
    chart.width = 14
    ws_sum.add_chart(chart, "D4")
    auto_fit(ws_sum)

    ws_det = wb.create_sheet("Backend Findings")
    populate_security_sheet(ws_det, sec_data)
    wb.save(out_path)


def build_full_dashboard(appium_rows, selenium_rows, sec_data, load_data, out_path):
    wb = Workbook()
    ws_sum = wb.active
    ws_sum.title = "Executive Dashboard"
    ws_sum["A1"] = "AlumniConnect — Full CI Test, Security & Load Dashboard"
    ws_sum["A1"].font = TITLE_FONT
    ws_sum["A2"] = f"Target System: http://localhost:8000 + com.simats.aluminimanagement | Generated: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}"

    s_tot, s_pass, s_fail, s_blk = count_status(selenium_rows)
    a_tot, a_pass, a_fail, a_blk = count_status(appium_rows)

    ws_sum.append([])
    ws_sum.append(["Suite / Audit Name", "Total Checks", "Passed", "Failed / Findings", "Blocked", "Pass Rate (%)", "Notes"])
    style_header(ws_sum, 4, 7)

    summary_rows = [
        ["Appium Mobile E2E (Android)", a_tot, a_pass, a_fail, a_blk, round((a_pass / a_tot) * 100, 1) if a_tot else 0, "UiAutomator2 end-to-end tests on app-debug.apk"],
        ["Selenium Web E2E (Chrome)", s_tot, s_pass, s_fail, s_blk, round((s_pass / s_tot) * 100, 1) if s_tot else 0, "Headless Chrome E2E tests against PHP + MySQL portal"],
        ["Backend Vulnerability Scan", sec_data.get("total_findings", 0), sec_data.get("passed_checks", 0), sec_data.get("vulnerable_count", 0), 0, round((sec_data.get("passed_checks", 0) / max(1, sec_data.get("total_findings", 1))) * 100, 1), f"{sec_data.get('files_scanned', 0)} PHP files audited across CWE rules"],
        ["Combined E2E Suite", s_tot + a_tot, s_pass + a_pass, s_fail + a_fail, s_blk + a_blk, round(((s_pass + a_pass) / max(1, s_tot + a_tot)) * 100, 1), "200 total Mobile + Web E2E test cases"],
    ]
    for row in summary_rows:
        ws_sum.append(row)
        r_idx = ws_sum.max_row
        for c in range(1, 8):
            ws_sum.cell(row=r_idx, column=c).border = THIN_BORDER

    ws_sum.append([])
    ws_sum.append(["Baseline / Load Test Summary (100 Virtual Users × 60 Seconds)", "", "", "", "", "", ""])
    ws_sum.cell(row=ws_sum.max_row, column=1).font = BOLD_FONT
    ws_sum.append(["Metric", "Observed Value", "Metric", "Observed Value", "", "", ""])
    style_header(ws_sum, ws_sum.max_row, 4)

    for k in [
        ["Virtual Users", load_data.get("virtual_users", 100), "Requests / Sec (RPS)", load_data.get("rps", 0)],
        ["Duration (s)", load_data.get("duration_seconds", 60), "Average Response (ms)", load_data.get("avg_ms", 0)],
        ["Total Requests Sent", load_data.get("total_requests", 0), "Min Response (ms)", load_data.get("min_ms", 0)],
        ["Successful (HTTP 200)", load_data.get("successful_requests", 0), "Max Response (ms)", load_data.get("max_ms", 0)],
        ["Failed Requests", load_data.get("failed_requests", 0), "P95 Response (ms)", load_data.get("p95_ms", 0)],
        ["Error Rate (%)", load_data.get("error_rate_pct", 0), "P99 Response (ms)", load_data.get("p99_ms", 0)],
    ]:
        ws_sum.append(k)
        r_idx = ws_sum.max_row
        for c in range(1, 5):
            cell = ws_sum.cell(row=r_idx, column=c)
            cell.border = THIN_BORDER
            if c in (1, 3):
                cell.fill = SUB_FILL
                cell.font = BOLD_FONT

    chart1 = BarChart()
    chart1.title = "AlumniConnect E2E & Security Summary"
    chart1.y_axis.title = "Checks"
    data_ref = Reference(ws_sum, min_col=3, max_col=5, min_row=4, max_row=7)
    cats_ref = Reference(ws_sum, min_col=1, min_row=5, max_row=7)
    chart1.add_data(data_ref, titles_from_data=True)
    chart1.set_categories(cats_ref)
    chart1.height = 10
    chart1.width = 18
    ws_sum.add_chart(chart1, "A19")
    auto_fit(ws_sum)

    populate_cases_sheet(wb.create_sheet("Combined E2E (200)"), selenium_rows + appium_rows, "Combined E2E Report — 100 Selenium + 100 Appium Cases")
    populate_cases_sheet(wb.create_sheet("Selenium Tests (100)"), selenium_rows, "Selenium Web E2E Report (100 Cases)")
    populate_cases_sheet(wb.create_sheet("Appium Tests (100)"), appium_rows, "Appium Mobile E2E Report (100 Cases)")
    populate_security_sheet(wb.create_sheet("Backend Vulnerabilities"), sec_data)
    populate_load_sheet(wb.create_sheet("Baseline Load Test"), load_data)

    wb.save(out_path)


def main():
    os.makedirs(REPORTS_DIR, exist_ok=True)
    appium_rows = load_json_safe(APPIUM_JSON, [])
    selenium_rows = load_json_safe(SELENIUM_JSON, [])
    load_data = load_json_safe(LOAD_JSON, {})
    sec_data = load_json_safe(SEC_JSON, {"files_scanned": 0, "total_findings": 0, "vulnerable_count": 0, "passed_checks": 0, "severity_counts": {}, "findings": []})

    p_appium = os.path.join(REPORTS_DIR, "appium-mobile-e2e-report.xlsx")
    p_selenium = os.path.join(REPORTS_DIR, "selenium-e2e-report.xlsx")
    p_sec = os.path.join(REPORTS_DIR, "backend-vulnerabilities-report.xlsx")
    p_dash = os.path.join(REPORTS_DIR, "alumniconnect-full-ci-dashboard.xlsx")
    p_compat = os.path.join(REPORTS_DIR, "Alumni_Management_E2E_and_Load_Test_Report.xlsx")

    build_single_e2e_workbook(appium_rows, "AlumniConnect Appium Mobile E2E Report (100 Test Cases)", p_appium)
    build_single_e2e_workbook(selenium_rows, "AlumniConnect Selenium Web E2E Report (100 Test Cases)", p_selenium)
    build_security_workbook(sec_data, p_sec)
    build_full_dashboard(appium_rows, selenium_rows, sec_data, load_data, p_dash)
    shutil.copyfile(p_dash, p_compat)

    for p in (p_appium, p_sec, p_dash, p_selenium):
        print(f"Generated: {p} ({os.path.getsize(p)} bytes)")


if __name__ == "__main__":
    main()
