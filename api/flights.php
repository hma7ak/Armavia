<?php
// =============================================
//  api/flights.php
// =============================================

require_once __DIR__ . '/../config/bootstrap.php';

try {
    $action = $_GET['action'] ?? '';
    $db     = getDB();

    if ($action === 'search') {
        $from = $_GET['from'] ?? '';
        $to = $_GET['to'] ?? '';

        if (!$from || !$to) {
            echo json_encode(['error' => 'Missing from or to city']);
            exit;
        }

        $stmt = $db->prepare('
            SELECT flight_num, from_city, to_city, dep_time, arr_time, duration, price
            FROM flights
            WHERE from_city = ? AND to_city = ?
            ORDER BY dep_time ASC
        ');
        $stmt->execute([$from, $to]);
        $flights = $stmt->fetchAll(PDO::FETCH_ASSOC);

        echo json_encode($flights);
    }
    elseif ($action === 'all') {
        // Get all flights
        $stmt = $db->query('
            SELECT flight_num, from_city, to_city, dep_time, arr_time, duration, price
            FROM flights
            ORDER BY from_city, to_city, dep_time ASC
        ');
        $flights = $stmt->fetchAll(PDO::FETCH_ASSOC);

        echo json_encode($flights);
    }
    else {
        echo json_encode(['error' => 'Invalid action']);
    }
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => $e->getMessage()]);
}
?>
