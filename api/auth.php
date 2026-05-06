<?php
// =============================================
//  api/auth.php
//  POST /api/auth.php?action=register
//  POST /api/auth.php?action=login
// =============================================

require_once __DIR__ . '/../config/bootstrap.php';

$action = $_GET['action'] ?? '';
$body   = jsonBody();

// ── REGISTER ──────────────────────────────────
if ($action === 'register') {
    $firstName = trim($body['first_name'] ?? '');
    $lastName  = trim($body['last_name']  ?? '');
    $email     = strtolower(trim($body['email']    ?? ''));
    $password  = $body['password'] ?? '';

    if (!$firstName || !$lastName || !$email || !$password)
        fail('All fields are required.');

    if (!filter_var($email, FILTER_VALIDATE_EMAIL))
        fail('Invalid email address.');

    if (strlen($password) < 6)
        fail('Password must be at least 6 characters.');

    $db = getDB();

    // Check duplicate
    $stmt = $db->prepare('SELECT id FROM users WHERE email = ?');
    $stmt->execute([$email]);
    if ($stmt->fetch()) fail('An account with this email already exists.');

    $hash = password_hash($password, PASSWORD_BCRYPT);
    $stmt = $db->prepare(
        'INSERT INTO users (first_name, last_name, email, password) VALUES (?, ?, ?, ?)'
    );
    $stmt->execute([$firstName, $lastName, $email, $hash]);
    $userId = (int)$db->lastInsertId();

    $token = jwtEncode([
        'sub'        => $userId,
        'email'      => $email,
        'first_name' => $firstName,
        'last_name'  => $lastName,
        'exp'        => time() + 60 * 60 * 24 * 7, // 7 days
    ]);

    ok([
        'token'      => $token,
        'user' => [
            'id'         => $userId,
            'first_name' => $firstName,
            'last_name'  => $lastName,
            'email'      => $email,
        ]
    ], 201);
}

// ── LOGIN ─────────────────────────────────────
if ($action === 'login') {
    $email    = strtolower(trim($body['email']    ?? ''));
    $password = $body['password'] ?? '';

    if (!$email || !$password)
        fail('Email and password are required.');

    $db   = getDB();
    $stmt = $db->prepare('SELECT * FROM users WHERE email = ?');
    $stmt->execute([$email]);
    $user = $stmt->fetch();

    if (!$user || !password_verify($password, $user['password']))
        fail('Invalid email or password.', 401);

    if ($user['blocked'])
        fail('This account has been blocked. Contact support for more information.', 403);

    $token = jwtEncode([
        'sub'        => $user['id'],
        'email'      => $user['email'],
        'first_name' => $user['first_name'],
        'last_name'  => $user['last_name'],
        'exp'        => time() + 60 * 60 * 24 * 7,
    ]);

    ok([
        'token' => $token,
        'user'  => [
            'id'         => (int)$user['id'],
            'first_name' => $user['first_name'],
            'last_name'  => $user['last_name'],
            'email'      => $user['email'],
        ]
    ]);
}

fail('Unknown action.', 404);
