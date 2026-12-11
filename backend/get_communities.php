<?php
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Origin: *");
require "db.php";

$roll_no = trim($_POST['roll_no'] ?? '');

$sql = "SELECT c.id, c.name, c.description,
               COALESCE(c.member_count, (SELECT COUNT(*) FROM community_members cm WHERE cm.community_id = c.id)) AS member_count,
               EXISTS(SELECT 1 FROM community_members cm2 WHERE cm2.community_id = c.id AND cm2.roll_no = ?) AS is_member
        FROM communities c
        ORDER BY c.id ASC";

$stmt = $conn->prepare($sql);
$stmt->bind_param("s", $roll_no);
$stmt->execute();
$res = $stmt->get_result();

$communities = [];
while ($row = $res->fetch_assoc()) {
    $communities[] = [
        "id" => (int)$row["id"],
        "name" => $row["name"] ?? "",
        "description" => $row["description"] ?? "",
        "member_count" => (int)$row["member_count"],
        "is_member" => ((int)$row["is_member"]) > 0
    ];
}

echo json_encode([
    "status" => true,
    "communities" => $communities,
    "message" => "Communities loaded"
]);

$stmt->close();
$conn->close();
?>
