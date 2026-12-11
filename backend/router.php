<?php
// Localhost router for PHP built-in server:
// - Serves API *.php and /uploads/* from Alumni_Project_Backend
// - Serves the Web Portal from ../Alumni_Project_Frontend/web at / and /web/*

$uri = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
$backendDir = __DIR__;
$webDir = realpath(__DIR__ . '/../Alumni_Project_Frontend/web') ?: realpath(__DIR__ . '/../web');

// Allow CORS for local dev tools
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, User-Email");
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

// 1. Execute PHP API endpoints in Alumni_Project_Backend
$backendTarget = realpath($backendDir . $uri);
if ($uri !== '/' && $backendTarget && strpos($backendTarget, $backendDir) === 0 && is_file($backendTarget)) {
    if (pathinfo($backendTarget, PATHINFO_EXTENSION) === 'php') {
        chdir($backendDir);
        require $backendTarget;
        return true;
    }
    return false; // Let PHP built-in server serve static backend files (e.g. /uploads/*)
}

// 2. Serve Web Portal static assets from Alumni_Project_Frontend/web
if ($webDir) {
    $rel = $uri === '/' ? '/index.html' : preg_replace('#^/web/#', '/', $uri);
    $webTarget = realpath($webDir . $rel);
    if ($webTarget && strpos($webTarget, $webDir) === 0 && is_file($webTarget)) {
        $ext = strtolower(pathinfo($webTarget, PATHINFO_EXTENSION));
        $mime = [
            'html' => 'text/html; charset=UTF-8',
            'css'  => 'text/css; charset=UTF-8',
            'js'   => 'application/javascript; charset=UTF-8',
            'json' => 'application/json; charset=UTF-8',
            'svg'  => 'image/svg+xml',
            'png'  => 'image/png',
            'jpg'  => 'image/jpeg',
            'webp' => 'image/webp',
        ][$ext] ?? 'application/octet-stream';
        header("Content-Type: $mime");
        readfile($webTarget);
        return true;
    }
}

http_response_code(404);
header("Content-Type: application/json");
echo json_encode(["status" => false, "message" => "Not found: $uri"]);
return true;
