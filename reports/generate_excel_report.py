"""Generate consolidated Excel Test Analysis Report for Appium, Selenium, and Baseline Load Testing."""

import json
import os
from datetime import datetime
from openpyxl import Workbook
from openpyxl.chart import BarChart, LineChart, Reference
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
APPIUM_JSON = os.path.join(ROOT, "appium_tests", "appium_results.json")
SELENIUM_JSON = os.path.join(ROOT, "selenium_tests", "selenium_results.json")
LOAD_JSON = os.path.join(ROOT, "load_tests", "load_test_results.json")
OUT_XLSX = os.path.join(ROOT, "reports", "Alumni_Management_E2E_and_Load_Test_Report.xlsx")

NAVY_FILL = PatternFill("solid", fgColor="1E3A8A")
SUB_FILL = PatternFill("solid", fgColor="EFF6FF")
PASS_FILL = PatternFill("solid", fgColor="DCFCE7")
FAIL_FILL = PatternFill("solid", fgColor="FEE2E2")
BLOCKED_FILL = PatternFill("solid", fgColor="FEF3C7")

HEADER_FONT = Font(bold=True, color="FFFFFF", size=11)
TITLE_FONT = Font(bold=True, color="1E3A8A", size=15)
BOLD_FONT = Font(bold=True, size=11)
PASS_FONT = Font(bold=True, color="166534")
FAIL_FONT = Font(bold=True, color="991B1B")
BLOCKED_FONT = Font(bold=True, color="92400E")

THIN_BORDER = Border(
    left=Side(style="thin", color="CBD5E1"),
    right=Side(style="thin", color="CBD5E1"),
    top=Side(style="thin", color="CBD5E1"),
    bottom=Side(style="thin", color="CBD5E1"),
)


def style_table_header(ws, row_idx, max_col):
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


def populate_cases_sheet(ws, rows, title):
    ws["A1"] = title
    ws["A1"].font = TITLE_FONT
    ws["A2"] = f"Generated: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')} | Total Test Cases: {len(rows)}"

    headers = ["Test ID", "Suite", "Module", "Activity / Target", "Test Case Description", "Expected Result", "Actual Result", "Pass / Fail", "Duration (ms)", "Executed At"]
    ws.append([])
    ws.append(headers)
    header_row = 4
    style_table_header(ws, header_row, len(headers))

    for r in rows:
        ws.append([
            r["test_id"], r["suite"], r["module"], r["target"],
            r["description"], r["expected"], r["actual"],
            r["status"], r["duration_ms"], r["executed_at"]
        ])
        cur = ws.max_row
        for c in range(1, len(headers) + 1):
            cell = ws.cell(row=cur, column=c)
            cell.border = THIN_BORDER
            cell.alignment = Alignment(vertical="top", wrap_text=True)
        status_cell = ws.cell(row=cur, column=8)
        status_cell.alignment = Alignment(horizontal="center", vertical="center")
        if r["status"] == "PASS":
            status_cell.fill = PASS_FILL
            status_cell.font = PASS_FONT
        elif r["status"] == "FAIL":
            status_cell.fill = FAIL_FILL
            status_cell.font = FAIL_FONT
        else:
            status_cell.fill = BLOCKED_FILL
            status_cell.font = BLOCKED_FONT

    ws.freeze_panes = "A5"
    ws.auto_filter.ref = f"A4:J{ws.max_row}"
    auto_fit(ws)
    ws.column_dimensions["E"].width = 42
    ws.column_dimensions["F"].width = 34
    ws.column_dimensions["G"].width = 38


def main():
    with open(APPIUM_JSON, encoding="utf-8") as f:
        appium_rows = json.load(f)
    with open(SELENIUM_JSON, encoding="utf-8") as f:
        selenium_rows = json.load(f)
    with open(LOAD_JSON, encoding="utf-8") as f:
        load_data = json.load(f)

    wb = Workbook()

    # --- Sheet 1: Executive Summary ---
    ws_sum = wb.active
    ws_sum.title = "Executive Summary"
    ws_sum["A1"] = "Alumni Management System — Consolidated Test & Load Analysis Report"
    ws_sum["A1"].font = TITLE_FONT
    ws_sum["A2"] = f"Target System: http://localhost:8000 + com.simats.aluminimanagement | Report Date: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}"

    def count_status(rows):
        p = sum(1 for r in rows if r["status"] == "PASS")
        fl = sum(1 for r in rows if r["status"] == "FAIL")
        bl = sum(1 for r in rows if r["status"] not in ("PASS", "FAIL"))
        return len(rows), p, fl, bl

    s_tot, s_pass, s_fail, s_blk = count_status(selenium_rows)
    a_tot, a_pass, a_fail, a_blk = count_status(appium_rows)

    ws_sum.append([])
    ws_sum.append(["Suite Name", "Total Cases", "Passed", "Failed", "Blocked / Not Run", "Pass Rate (%)", "Notes"])
    style_table_header(ws_sum, 4, 7)

    summary_rows = [
        ["Selenium Web E2E (Headless Chrome)", s_tot, s_pass, s_fail, s_blk, round((s_pass / s_tot) * 100, 1) if s_tot else 0, "Executed live against http://localhost:8000 & MySQL alumnidata"],
        ["Appium Android E2E (UiAutomator2)", a_tot, a_pass, a_fail, a_blk, round((a_pass / a_tot) * 100, 1) if a_tot else 0, "100 test cases generated in appium_tests/; requires Android Emulator & Appium Server"],
        ["Combined E2E Suite", s_tot + a_tot, s_pass + a_pass, s_fail + a_fail, s_blk + a_blk, round(((s_pass + a_pass) / (s_tot + a_tot)) * 100, 1), "200 total E2E test cases across Mobile & Web"],
    ]
    for row in summary_rows:
        ws_sum.append(row)
        r_idx = ws_sum.max_row
        for c in range(1, 8):
            cell = ws_sum.cell(row=r_idx, column=c)
            cell.border = THIN_BORDER

    # Load test KPI block
    ws_sum.append([])
    ws_sum.append(["Baseline / Load Test Summary (100 Virtual Users × 60 Seconds)", "", "", "", "", "", ""])
    ws_sum.cell(row=ws_sum.max_row, column=1).font = BOLD_FONT
    ws_sum.append(["Metric", "Observed Value", "Metric", "Observed Value", "", "", ""])
    style_table_header(ws_sum, ws_sum.max_row, 4)

    kpis = [
        ["Virtual Users", load_data["virtual_users"], "Requests / Sec (RPS)", load_data["rps"]],
        ["Duration (s)", load_data["duration_seconds"], "Average Response (ms)", load_data["avg_ms"]],
        ["Total Requests Sent", load_data["total_requests"], "Min Response (ms)", load_data["min_ms"]],
        ["Successful (HTTP 200)", load_data["successful_requests"], "Max Response (ms)", load_data["max_ms"]],
        ["Failed Requests", load_data["failed_requests"], "P95 Response (ms)", load_data["p95_ms"]],
        ["Error Rate (%)", load_data["error_rate_pct"], "P99 Response (ms)", load_data["p99_ms"]],
    ]
    for k in kpis:
        ws_sum.append(k)
        r_idx = ws_sum.max_row
        for c in range(1, 5):
            cell = ws_sum.cell(row=r_idx, column=c)
            cell.border = THIN_BORDER
            if c in (1, 3):
                cell.fill = SUB_FILL
                cell.font = BOLD_FONT

    # Bar chart for Test Execution Summary
    chart1 = BarChart()
    chart1.title = "E2E Test Execution Summary (100 Selenium + 100 Appium)"
    chart1.y_axis.title = "Test Cases"
    data_ref = Reference(ws_sum, min_col=3, max_col=5, min_row=4, max_row=6)
    cats_ref = Reference(ws_sum, min_col=1, min_row=5, max_row=6)
    chart1.add_data(data_ref, titles_from_data=True)
    chart1.set_categories(cats_ref)
    chart1.height = 10
    chart1.width = 18
    ws_sum.add_chart(chart1, "A18")
    auto_fit(ws_sum)

    # --- Sheet 2: Combined All 200 Test Cases ---
    ws_all = wb.create_sheet("Combined Report (200)")
    populate_cases_sheet(ws_all, selenium_rows + appium_rows, "Combined Test Report — 100 Selenium + 100 Appium Test Cases")

    # --- Sheet 3: Selenium 100 Test Cases ---
    ws_sel = wb.create_sheet("Selenium Tests (100)")
    populate_cases_sheet(ws_sel, selenium_rows, "Selenium Web E2E Test Report (100 Test Cases)")

    # --- Sheet 4: Appium 100 Test Cases ---
    ws_app = wb.create_sheet("Appium Tests (100)")
    populate_cases_sheet(ws_app, appium_rows, "Appium Android E2E Test Report (100 Test Cases)")

    # --- Sheet 5: Baseline Load Test (100 VU / 1 min) ---
    ws_load = wb.create_sheet("Baseline Load Test")
    ws_load["A1"] = "Baseline / Load Test Analysis — 100 Virtual Users for 60 Seconds"
    ws_load["A1"].font = TITLE_FONT
    ws_load["A2"] = f"Target: http://localhost:8000 PHP + MySQL APIs | Total Requests: {load_data['total_requests']} | RPS: {load_data['rps']} req/sec | Avg: {load_data['avg_ms']}ms | Min: {load_data['min_ms']}ms | Max: {load_data['max_ms']}ms"

    ws_load.append([])
    ws_load.append(["Endpoint", "Requests", "Success", "Failed", "RPS", "Avg (ms)", "Min (ms)", "Max (ms)", "P95 (ms)"])
    style_table_header(ws_load, 4, 9)
    for ep in load_data["endpoint_stats"]:
        ws_load.append([ep["endpoint"], ep["requests"], ep["success"], ep["failed"], ep["rps"], ep["avg_ms"], ep["min_ms"], ep["max_ms"], ep["p95_ms"]])
        for c in range(1, 10):
            ws_load.cell(row=ws_load.max_row, column=c).border = THIN_BORDER

    tl_start = ws_load.max_row + 2
    ws_load.append([])
    ws_load.append(["10s Window", "Requests", "Success", "Failed", "RPS", "Avg (ms)", "Min (ms)", "Max (ms)"])
    style_table_header(ws_load, tl_start, 8)
    for row in load_data["timeline"]:
        ws_load.append([row["window"], row["requests"], row["success"], row["failed"], row["rps"], row["avg_ms"], row["min_ms"], row["max_ms"]])
        for c in range(1, 9):
            ws_load.cell(row=ws_load.max_row, column=c).border = THIN_BORDER

    chart2 = LineChart()
    chart2.title = "RPS & Average Response Time Across 1-Minute Baseline Load Test"
    chart2.y_axis.title = "Value"
    chart2.x_axis.title = "Time Window"
    tl_data = Reference(ws_load, min_col=5, max_col=6, min_row=tl_start, max_row=ws_load.max_row)
    tl_cats = Reference(ws_load, min_col=1, min_row=tl_start + 1, max_row=ws_load.max_row)
    chart2.add_data(tl_data, titles_from_data=True)
    chart2.set_categories(tl_cats)
    chart2.height = 10
    chart2.width = 18
    ws_load.add_chart(chart2, "K4")
    auto_fit(ws_load)

    os.makedirs(os.path.dirname(OUT_XLSX), exist_ok=True)
    wb.save(OUT_XLSX)
    print(f"Excel report generated: {OUT_XLSX}")


if __name__ == "__main__":
    main()
