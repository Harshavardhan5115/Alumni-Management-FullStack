<?php
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Origin: *");
require "db.php";

$specs = [
    ["name" => "events", "date_col" => "event_date", "endpoint" => "viewevents.php / addevent.php", "sql" => "SELECT id, title, event_date, event_time, venue, target_audience, created_at FROM events ORDER BY event_date DESC"],
    ["name" => "jobs", "date_col" => "last_date", "endpoint" => "viewjobs.php / addjobs.php", "sql" => "SELECT id, title, company, location, job_type, salary, last_date, posted_by, created_at FROM jobs ORDER BY created_at DESC"],
    ["name" => "alumni_directory", "date_col" => "created_at", "endpoint" => "view_alumni_directory.php", "sql" => "SELECT id, roll_no, name, department, batch_year, company, location, mentorship, created_at FROM alumni_directory ORDER BY created_at DESC"],
    ["name" => "students", "date_col" => "created_at", "endpoint" => "get_students.php / student_register.php", "sql" => "SELECT id, roll_no, name, email, department, year, graduation_year, created_at FROM students ORDER BY created_at DESC"],
    ["name" => "users", "date_col" => "created_at", "endpoint" => "login.php / get_user_profile.php", "sql" => "SELECT id, roll_no, name, email, usertype, department, batch_number, created_at FROM users ORDER BY created_at DESC"],
    ["name" => "funds", "date_col" => "last_date", "endpoint" => "viewfund.php / addfund.php / updatefund.php", "sql" => "SELECT id, fund_title, target_amount, collected_amount, last_date, created_at FROM funds ORDER BY created_at DESC"],
    ["name" => "announcements", "date_col" => "created_at", "endpoint" => "viewannouncement.php / addannouncement.php", "sql" => "SELECT id, title, message, target, created_at FROM announcements ORDER BY created_at DESC"],
    ["name" => "communities", "date_col" => "created_at", "endpoint" => "view_communities.php / create_community.php", "sql" => "SELECT id, name, description, created_by, member_count, created_at FROM communities ORDER BY created_at DESC"],
    ["name" => "community_posts", "date_col" => "created_at", "endpoint" => "get_community_posts.php / create_community_post.php", "sql" => "SELECT id, community_id, roll_no, content, likes_count, comments_count, created_at FROM community_posts ORDER BY created_at DESC"],
    ["name" => "mentor_requests", "date_col" => "created_at", "endpoint" => "viewmentor.php / updatementorstatus.php", "sql" => "SELECT id, roll_no, mentorship_field, working_hours, mentorship_style, status, created_at FROM mentor_requests ORDER BY created_at DESC"],
    ["name" => "mentee_requests", "date_col" => "created_at", "endpoint" => "get_mentees.php / request_mentorship.php", "sql" => "SELECT id, roll_no, mentor_roll_no, topic, status, created_at FROM mentee_requests ORDER BY created_at DESC"],
    ["name" => "job_applications", "date_col" => "created_at", "endpoint" => "submit_job_application.php / get_my_applications.php", "sql" => "SELECT id, roll_no, job_id, full_name, email, skills, experience, status, created_at FROM job_applications ORDER BY created_at DESC"]
];

$tables = [];
foreach ($specs as $spec) {
    $rows = [];
    $res = $conn->query($spec["sql"]);
    if ($res) {
        while ($r = $res->fetch_assoc()) {
            $rows[] = $r;
        }
    }

    $dateCol = $spec["date_col"];
    $dates = array_values(array_filter(array_map(function ($r) use ($dateCol) {
        return isset($r[$dateCol]) ? substr((string)$r[$dateCol], 0, 10) : null;
    }, $rows)));
    sort($dates);

    $tables[] = [
        "name" => $spec["name"],
        "count" => count($rows),
        "date_column" => $dateCol,
        "min_date" => count($dates) ? $dates[0] : null,
        "max_date" => count($dates) ? $dates[count($dates) - 1] : null,
        "endpoint" => $spec["endpoint"],
        "rows" => $rows
    ];
}

echo json_encode([
    "status" => true,
    "database" => "alumnidata",
    "date_window" => "Nov 2026 – Dec 2026",
    "stack" => [
        "frontend" => "Web Portal (http://localhost:8000) + Android Kotlin (ApiClient.kt -> 10.0.2.2:8000)",
        "backend" => "PHP " . PHP_VERSION . " REST Endpoints (Alumni_Project_Backend)",
        "dataset" => "MySQL alumnidata (Nov–Dec 2026 dataset)"
    ],
    "tables" => $tables
], JSON_UNESCAPED_SLASHES);

$conn->close();
?>
