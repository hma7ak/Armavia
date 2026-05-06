<?php
// =============================================
//  config/bootstrap.php  –  Shared helpers
// =============================================

require_once __DIR__ . '/db.php';

// CORS – allow the HTML file served from XAMPP
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

// ── Simple JWT (header.payload.signature) ────
function jwtEncode(array $payload): string {
    $header  = base64url(json_encode(['alg'=>'HS256','typ'=>'JWT']));
    $payload = base64url(json_encode($payload));
    $sig     = base64url(hash_hmac('sha256', "$header.$payload", JWT_SECRET, true));
    return "$header.$payload.$sig";
}

function jwtDecode(string $token): ?array {
    if (!$token) return null;
    
    $parts = explode('.', $token);
    if (count($parts) !== 3) {
        error_log("JWT: Wrong part count: " . count($parts));
        return null;
    }
    
    [$header, $payload, $sig] = $parts;
    $expected = base64url(hash_hmac('sha256', "$header.$payload", JWT_SECRET, true));
    
    if (!hash_equals($expected, $sig)) {
        error_log("JWT: Signature mismatch!");
        error_log("Expected sig: " . substr($expected, 0, 20));
        error_log("Got sig: " . substr($sig, 0, 20));
        return null;
    }
    
    $data = json_decode(base64_decode(strtr($payload, '-_', '+/')), true);
    if (!$data) {
        error_log("JWT: Failed to decode payload");
        return null;
    }
    
    if (isset($data['exp']) && $data['exp'] < time()) {
        error_log("JWT: Token expired! exp=" . $data['exp'] . " now=" . time());
        return null;
    }
    
    return $data;
}

function base64url(string $data): string {
    return rtrim(strtr(base64_encode($data), '+/', '-_'), '=');
}

// ── Auth guard ────────────────────────────────
function requireAuth(): array {
    // Try multiple sources for Authorization header
    $header = $_SERVER['HTTP_AUTHORIZATION'] ?? 
              $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? 
              $_ENV['HTTP_AUTHORIZATION'] ?? '';
    
    $token  = str_replace('Bearer ', '', $header);
    
    // Debug log
    error_log("\n=== AUTH DEBUG ===");
    error_log("Authorization header: " . ($header ? substr($header, 0, 30) . '...' : 'MISSING'));
    error_log("HTTP_AUTHORIZATION env: " . (isset($_SERVER['HTTP_AUTHORIZATION']) ? 'YES' : 'NO'));
    error_log("REDIRECT_HTTP_AUTHORIZATION env: " . (isset($_SERVER['REDIRECT_HTTP_AUTHORIZATION']) ? 'YES' : 'NO'));
    error_log("Token after strip: " . ($token ? substr($token, 0, 30) . '...' : 'EMPTY'));
    error_log("JWT_SECRET: " . JWT_SECRET);
    
    $data   = jwtDecode($token);
    
    error_log("jwtDecode result: " . ($data ? 'SUCCESS' : 'FAILED'));
    if ($data) error_log("Token data sub: " . ($data['sub'] ?? 'MISSING'));
    error_log("=== END DEBUG ===\n");
    
    if (!$data) {
        http_response_code(401);
        die(json_encode(['error' => 'Unauthorized. Please log in.', 'debug' => 'Token validation failed']));
    }
    return $data;
}

// ── JSON input helper ─────────────────────────
function jsonBody(): array {
    $raw = file_get_contents('php://input');
    return json_decode($raw, true) ?? [];
}

// ── Response helpers ──────────────────────────
function ok(array $data, int $code = 200): never {
    http_response_code($code);
    echo json_encode($data);
    exit;
}

function fail(string $msg, int $code = 400): never {
    http_response_code($code);
    echo json_encode(['error' => $msg]);
    exit;
}
