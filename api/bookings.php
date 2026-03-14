<?php
// =============================================
//  api/bookings.php
// =============================================

require_once __DIR__ . '/../config/bootstrap.php';

$action = $_GET['action'] ?? '';

// ── LOOKUP BOOKING (public — no auth needed) ─────
if ($action === 'lookup') {
    $id   = (int)($_GET['id']   ?? 0);
    $last = strtolower(trim($_GET['last'] ?? ''));

    if (!$id || !$last) fail('Booking number and last name are required.');

    $db   = getDB();
    $stmt = $db->prepare(
        'SELECT b.*, u.last_name FROM bookings b
         JOIN users u ON b.user_id = u.id
         WHERE b.id = ?'
    );
    $stmt->execute([$id]);
    $booking = $stmt->fetch();

    if (!$booking) fail('Booking not found. Please check your booking number.', 404);
    if (strtolower($booking['last_name']) !== $last)
        fail('Last name does not match our records.', 401);
    if ($booking['status'] === 'cancelled')
        fail('This booking has been cancelled and cannot be checked in.');

    unset($booking['last_name']);
    ok(['booking' => $booking]);
}

// ── CHECK-IN (public — guest lookup supports it) ─────
if ($action === 'checkin') {
    $body      = jsonBody();
    $bookingId = (int)($body['booking_id'] ?? 0);
    $seat      = strtoupper(trim($body['seat'] ?? ''));

    if (!$bookingId) fail('booking_id is required.');
    if (!$seat)      fail('seat is required.');
    if (!preg_match('/^\d{1,2}[A-F]$/', $seat)) fail('Invalid seat format.');

    $db   = getDB();

    // Find booking by ID only (no user restriction — guest check-in allowed)
    $stmt = $db->prepare('SELECT * FROM bookings WHERE id = ?');
    $stmt->execute([$bookingId]);
    $booking = $stmt->fetch();

    if (!$booking) fail('Booking not found.', 404);
    if ($booking['status'] === 'cancelled') fail('Cannot check in — booking is cancelled.');
    if ($booking['status'] === 'checked_in') fail('Already checked in on seat ' . $booking['checked_in_seat'] . '. No changes allowed.');

    // Check seat not taken by another checked-in booking on same flight+date
    $stmt = $db->prepare(
        'SELECT id FROM bookings
         WHERE flight_num = ? AND dep_date = ? AND checked_in_seat = ?
         AND status = "checked_in" AND id != ?'
    );
    $stmt->execute([$booking['flight_num'], $booking['dep_date'], $seat, $bookingId]);
    if ($stmt->fetch()) fail('Seat ' . $seat . ' is already taken. Please choose a different seat.');

    $db->prepare(
        'UPDATE bookings SET status = "checked_in", checked_in_seat = ?, checked_in_at = NOW() WHERE id = ?'
    )->execute([$seat, $bookingId]);

    ok([
        'message'       => 'Check-in successful!',
        'booking_id'    => $bookingId,
        'flight_num'    => $booking['flight_num'],
        'seat'          => $seat,
        'checked_in_at' => date('Y-m-d H:i:s'),
    ]);
}

// ── All remaining actions require authentication ──
$auth = requireAuth();
$db   = getDB();

// ── CREATE BOOKING ────────────────────────────
if ($action === 'create') {
    $body = jsonBody();

    $required = ['flight_num','from_city','to_city','dep_time',
                 'dep_date','price','passenger_name','passenger_email','passport_number'];
    foreach ($required as $field) {
        if (empty($body[$field])) fail("Missing field: $field");
    }

    $depDate = $body['dep_date'];
    if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $depDate))
        fail('Invalid departure date format. Use YYYY-MM-DD.');

    $stmt = $db->prepare('
        INSERT INTO bookings
          (user_id, flight_num, from_city, to_city, dep_time, arr_time,
           dep_date, seat, price, passenger_name, passenger_email, passport_number)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ');
    $stmt->execute([
        $auth['sub'],
        $body['flight_num'],
        strtoupper($body['from_city']),
        strtoupper($body['to_city']),
        $body['dep_time'],
        $body['arr_time'],
        $depDate,
        strtoupper($body['seat']),
        $body['price'],
        $body['passenger_name'],
        $body['passenger_email'],
        strtoupper($body['passport_number']),
    ]);

    ok(['message' => 'Booking confirmed!', 'booking_id' => (int)$db->lastInsertId()], 201);
}

// ── LIST BOOKINGS ─────────────────────────────
if ($action === 'list') {
    $stmt = $db->prepare('SELECT * FROM bookings WHERE user_id = ? ORDER BY booked_at DESC');
    $stmt->execute([$auth['sub']]);
    ok(['bookings' => $stmt->fetchAll()]);
}

// ── CANCEL BOOKING ────────────────────────────
if ($action === 'cancel') {
    $body      = jsonBody();
    $bookingId = (int)($body['booking_id'] ?? 0);
    if (!$bookingId) fail('booking_id is required.');

    $stmt = $db->prepare(
        'SELECT id FROM bookings WHERE id = ? AND user_id = ? AND status = "confirmed"'
    );
    $stmt->execute([$bookingId, $auth['sub']]);
    if (!$stmt->fetch()) fail('Booking not found or cannot be cancelled.', 404);

    $db->prepare('UPDATE bookings SET status = "cancelled" WHERE id = ?')->execute([$bookingId]);
    ok(['message' => 'Booking cancelled successfully.']);
}

fail('Unknown action.', 404);

