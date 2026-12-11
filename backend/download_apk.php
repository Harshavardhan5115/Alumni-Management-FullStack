<?php
header("Access-Control-Allow-Origin: *");

$frontendRoot = realpath(__DIR__ . "/../Alumni_Project_Frontend") ?: realpath(__DIR__ . "/..");
$apkCandidates = [
    $frontendRoot . "/app/build/outputs/apk/debug/app-debug.apk",
    $frontendRoot . "/app/build/outputs/apk/release/app-release.apk",
    __DIR__ . "/downloads/AlumniConnect.apk",
];

$foundApk = null;
foreach ($apkCandidates as $cand) {
    if ($cand && is_file($cand)) {
        $foundApk = $cand;
        break;
    }
}

if (isset($_GET['check'])) {
    header("Content-Type: application/json; charset=UTF-8");
    echo json_encode([
        "status" => true,
        "available" => $foundApk !== null,
        "filename" => $foundApk ? basename($foundApk) : "AlumniConnect.apk",
        "size_bytes" => $foundApk ? filesize($foundApk) : 0,
        "expected_path" => $apkCandidates[0],
        "build_command" => "cd /Users/harshavardhan/Downloads/Alumni_Project_Frontend && ./gradlew assembleDebug",
    ], JSON_UNESCAPED_SLASHES);
    exit;
}

if ($foundApk !== null) {
    header("Content-Type: application/vnd.android.package-archive");
    header('Content-Disposition: attachment; filename="AlumniConnect.apk"');
    header("Content-Length: " . filesize($foundApk));
    readfile($foundApk);
    exit;
}

if (isset($_GET['bundle']) && $_GET['bundle'] === 'source' && $frontendRoot) {
    $tmpZip = tempnam(sys_get_temp_dir(), "alumni_android_") . ".zip";
    $cmd = sprintf(
        'cd %s && zip -rq %s app build.gradle.kts settings.gradle.kts gradle.properties gradlew gradlew.bat gradle',
        escapeshellarg($frontendRoot),
        escapeshellarg($tmpZip)
    );
    exec($cmd, $out, $code);
    if ($code === 0 && is_file($tmpZip)) {
        header("Content-Type: application/zip");
        header('Content-Disposition: attachment; filename="AlumniConnect_Android_Localhost_Source.zip"');
        header("Content-Length: " . filesize($tmpZip));
        readfile($tmpZip);
        @unlink($tmpZip);
        exit;
    }
}

http_response_code(404);
header("Content-Type: application/json; charset=UTF-8");
echo json_encode([
    "status" => false,
    "message" => "Compiled APK not found yet. Build app-debug.apk with Android Studio or ./gradlew assembleDebug.",
    "expected_path" => $apkCandidates[0],
], JSON_UNESCAPED_SLASHES);
