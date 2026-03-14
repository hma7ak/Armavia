<?php
// =============================================
//  config/db.php  –  Database connection
//  Edit the credentials below to match yours
// =============================================

define('DB_HOST', 'localhost');
define('DB_NAME', 'armavia');
define('DB_USER', 'root');      // XAMPP default
define('DB_PASS', '');          // XAMPP default is empty

define('JWT_SECRET', 'armavia_secret_change_me_2026'); // change in production!

function getDB(): PDO {
    static $pdo = null;
    if ($pdo === null) {
        try {
            $dsn = 'mysql:host=' . DB_HOST . ';dbname=' . DB_NAME . ';charset=utf8mb4';
            $pdo = new PDO($dsn, DB_USER, DB_PASS, [
                PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES   => false,
            ]);
        } catch (PDOException $e) {
            http_response_code(500);
            die(json_encode(['error' => 'Database connection failed: ' . $e->getMessage()]));
        }
    }
    return $pdo;
}
