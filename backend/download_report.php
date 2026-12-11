<?php
header("Access-Control-Allow-Origin: *");

$reportPath = realpath(__DIR__ . "/../Alumni_Project_Frontend/reports/Alumni_Management_E2E_and_Load_Test_Report.xlsx")
    ?: realpath(__DIR__ . "/../reports/Alumni_Management_E2E_and_Load_Test_Report.xlsx");
if ($reportPath && is_file($reportPath)) {
    header("Content-Type: application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    header('Content-Disposition: attachment; filename="Alumni_Management_E2E_and_Load_Test_Report.xlsx"');
    header("Content-Length: " . filesize($reportPath));
    readfile($reportPath);
    exit;
}

http_response_code(404);
header("Content-Type: application/json; charset=UTF-8");
echo json_encode(["status" => false, "message" => "Excel report not found."]);
