<?php
// =============================================
//  api/admin.php
//  POST /api/admin.php?action=login
//  GET  /api/admin.php?action=stats
//  GET  /api/admin.php?action=bookings
//  GET  /api/admin.php?action=users
//  GET  /api/admin.php?action=flights
//  POST /api/admin.php?action=cancel_booking
//  POST /api/admin.php?action=toggle_block_user
//  POST /api/admin.php?action=update_flight
// =============================================

require_once __DIR__ . '/../config/bootstrap.php';

define('ADMIN_USER', 'admin');
define('ADMIN_PASS', 'armavia2026'); // change this!
define('ADMIN_JWT_SECRET', 'admin_secret_change_me');

$action = $_GET['action'] ?? '';

// ── ADMIN LOGIN ───────────────────────────────
if ($action === 'login') {
    $body = jsonBody();
    $user = $body['username'] ?? '';
    $pass = $body['password'] ?? '';

    if ($user !== ADMIN_USER || $pass !== ADMIN_PASS) {
        fail('Invalid admin credentials.', 401);
    }

    $token = jwtEncode([
        'admin' => true,
        'sub'   => 'admin',
        'exp'   => time() + 60 * 60 * 8, // 8 hours
    ]);

    ok(['token' => $token]);
}

// All other routes require admin JWT
$header = $_SERVER['HTTP_AUTHORIZATION'] ?? '';
$token  = str_replace('Bearer ', '', $header);
$data   = jwtDecode($token);
if (!$data || empty($data['admin'])) {
    fail('Admin access required.', 401);
}

$db = getDB();

// ── STATS ─────────────────────────────────────
if ($action === 'stats') {
    $totalBookings   = $db->query("SELECT COUNT(*) FROM bookings")->fetchColumn();
    $confirmed       = $db->query("SELECT COUNT(*) FROM bookings WHERE status='confirmed'")->fetchColumn();
    $cancelled       = $db->query("SELECT COUNT(*) FROM bookings WHERE status='cancelled'")->fetchColumn();
    $totalUsers      = $db->query("SELECT COUNT(*) FROM users")->fetchColumn();
    $todayBookings   = $db->query("SELECT COUNT(*) FROM bookings WHERE DATE(booked_at) = CURDATE()")->fetchColumn();
    $topRoute        = $db->query(
        "SELECT CONCAT(from_city,' → ',to_city) as route, COUNT(*) as cnt
         FROM bookings GROUP BY from_city, to_city ORDER BY cnt DESC LIMIT 1"
    )->fetch();

    ok([
        'total_bookings'  => (int)$totalBookings,
        'confirmed'       => (int)$confirmed,
        'cancelled'       => (int)$cancelled,
        'total_users'     => (int)$totalUsers,
        'today_bookings'  => (int)$todayBookings,
        'top_route'       => $topRoute ? $topRoute['route'] : '—',
    ]);
}

// ── ALL BOOKINGS ──────────────────────────────
if ($action === 'bookings') {
    $stmt = $db->query(
        "SELECT b.*, u.first_name, u.last_name, u.email as user_email
         FROM bookings b
         JOIN users u ON b.user_id = u.id
         ORDER BY b.booked_at DESC
         LIMIT 200"
    );
    ok(['bookings' => $stmt->fetchAll()]);
}

// ── ALL USERS ─────────────────────────────────
if ($action === 'users') {
    $stmt = $db->query(
        "SELECT u.id, u.first_name, u.last_name, u.email, u.blocked, u.created_at,
                COUNT(b.id) as booking_count
         FROM users u
         LEFT JOIN bookings b ON b.user_id = u.id
         GROUP BY u.id
         ORDER BY u.created_at DESC"
    );
    ok(['users' => $stmt->fetchAll()]);
}

// ── ALL FLIGHTS ───────────────────────────────
if ($action === 'flights') {
    $stmt = $db->query(
        "SELECT * FROM flights ORDER BY flight_num ASC"
    );
    ok(['flights' => $stmt->fetchAll()]);
}

// ── BLOCK/UNBLOCK USER ────────────────────────
if ($action === 'toggle_block_user') {
    $body = jsonBody();
    $id   = (int)($body['user_id'] ?? 0);
    if (!$id) fail('user_id required.');
    
    $user = $db->prepare("SELECT blocked FROM users WHERE id=?")->execute([$id])->fetch();
    if (!$user) fail('User not found.');
    
    $newBlocked = $user['blocked'] ? 0 : 1;
    $db->prepare("UPDATE users SET blocked=? WHERE id=?")->execute([$newBlocked, $id]);
    ok(['message' => $newBlocked ? 'User blocked.' : 'User unblocked.', 'blocked' => $newBlocked]);
}

// ── UPDATE FLIGHT ──────────────────────────────
if ($action === 'update_flight') {
    $body = jsonBody();
    $id      = (int)($body['flight_id'] ?? 0);
    $depTime = $body['dep_time'] ?? '';
    $arrTime = $body['arr_time'] ?? '';
    $duration= $body['duration'] ?? '';
    $price   = $body['price'] ?? '';
    
    if (!$id) fail('flight_id required.');
    if (!$depTime || !$arrTime || !$duration || !$price) fail('All fields required.');
    
    $db->prepare("UPDATE flights SET dep_time=?, arr_time=?, duration=?, price=? WHERE id=?")
       ->execute([$depTime, $arrTime, $duration, $price, $id]);
    ok(['message' => 'Flight updated.']);
}

// ── CANCEL BOOKING (admin) ────────────────────
if ($action === 'cancel_booking') {
    $body = jsonBody();
    $id   = (int)($body['booking_id'] ?? 0);
    if (!$id) fail('booking_id required.');
    $db->prepare("UPDATE bookings SET status='cancelled' WHERE id=?")->execute([$id]);
    ok(['message' => 'Booking cancelled.']);
}

fail('Unknown action.', 404);
