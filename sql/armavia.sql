-- ============================================
--  ArmAvia Database Schema
--  Import this in phpMyAdmin or via MySQL CLI:
--  mysql -u root -p < armavia.sql
-- ============================================

CREATE DATABASE IF NOT EXISTS armavia CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE armavia;

-- ── USERS ────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
  id           INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  first_name   VARCHAR(80)  NOT NULL,
  last_name    VARCHAR(80)  NOT NULL,
  email        VARCHAR(180) NOT NULL UNIQUE,
  password     VARCHAR(255) NOT NULL,          -- bcrypt hash
  created_at   DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ── BOOKINGS ─────────────────────────────────
CREATE TABLE IF NOT EXISTS bookings (
  id           INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id      INT UNSIGNED NOT NULL,
  flight_num   VARCHAR(20)  NOT NULL,
  from_city    VARCHAR(10)  NOT NULL,
  to_city      VARCHAR(10)  NOT NULL,
  dep_time     VARCHAR(10)  NOT NULL,
  arr_time     VARCHAR(10)  DEFAULT NULL,
  dep_date     DATE         NOT NULL,
  seat         VARCHAR(6)   DEFAULT NULL,
  price        VARCHAR(30)  NOT NULL,
  passenger_name    VARCHAR(160) NOT NULL,
  passenger_email   VARCHAR(180) NOT NULL,
  passport_number   VARCHAR(40)  NOT NULL,
  status       ENUM('confirmed','cancelled','checked_in') DEFAULT 'confirmed',
  checked_in_seat VARCHAR(6) DEFAULT NULL,        -- seat chosen at check-in
  checked_in_at   DATETIME DEFAULT NULL,
  booked_at    DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ── DEMO USER (password: demo123) ────────────
INSERT IGNORE INTO users (first_name, last_name, email, password)
VALUES ('Demo', 'User', 'demo@armavia.am',
        '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi');

-- ── ADMIN CREDENTIALS ─────────────────────────
-- Username: admin
-- Password: armavia2026
-- Set in api/admin.php → ADMIN_USER / ADMIN_PASS constants
-- Admin panel: /pages/admin.html

-- ── IF UPGRADING from a previous version, run this: ──
-- ALTER TABLE bookings
--   ADD COLUMN checked_in_seat VARCHAR(6) DEFAULT NULL AFTER status,
--   ADD COLUMN checked_in_at DATETIME DEFAULT NULL AFTER checked_in_seat,
--   MODIFY COLUMN status ENUM('confirmed','cancelled','checked_in') DEFAULT 'confirmed',
--   MODIFY COLUMN seat VARCHAR(6) DEFAULT NULL,
--   MODIFY COLUMN arr_time VARCHAR(10) DEFAULT NULL;
