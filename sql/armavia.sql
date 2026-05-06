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
  blocked      BOOLEAN DEFAULT 0,              -- admin can block users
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

-- ── FLIGHTS ─────────────────────────────────
CREATE TABLE IF NOT EXISTS flights (
  id           INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  flight_num   VARCHAR(20)  NOT NULL UNIQUE,
  from_city    VARCHAR(10)  NOT NULL,
  to_city      VARCHAR(10)  NOT NULL,
  dep_time     VARCHAR(10)  NOT NULL,
  arr_time     VARCHAR(10)  NOT NULL,
  duration     VARCHAR(10)  NOT NULL,
  price        VARCHAR(30)  NOT NULL,
  created_at   DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ── DEMO USER (password: demo123) ────────────
INSERT IGNORE INTO users (first_name, last_name, email, password)
VALUES ('Demo', 'User', 'demo@armavia.am',
        '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi');

-- ── FLIGHTS DATA ─────────────────────────────
INSERT IGNORE INTO flights (flight_num, from_city, to_city, dep_time, arr_time, duration, price) VALUES
-- Gyumri routes
('A9-101', 'EVN', 'LWN', '07:30', '08:15', '45 min', 'AMD 8,500'),
('A9-102', 'LWN', 'EVN', '09:00', '09:45', '45 min', 'AMD 8,500'),
('A9-103', 'EVN', 'LWN', '12:00', '12:45', '45 min', 'AMD 9,200'),
('A9-104', 'LWN', 'EVN', '14:00', '14:45', '45 min', 'AMD 9,000'),
('A9-105', 'EVN', 'LWN', '18:30', '19:15', '45 min', 'AMD 7,800'),
-- Kapan routes
('A9-201', 'EVN', 'KAP', '08:00', '08:55', '55 min', 'AMD 11,200'),
('A9-202', 'KAP', 'EVN', '10:00', '10:55', '55 min', 'AMD 11,200'),
('A9-203', 'EVN', 'KAP', '15:30', '16:25', '55 min', 'AMD 12,000'),
-- Vanadzor routes
('A9-301', 'EVN', 'VAG', '09:30', '10:10', '40 min', 'AMD 7,800'),
('A9-302', 'VAG', 'EVN', '11:30', '12:10', '40 min', 'AMD 7,800'),
-- Sisian routes
('A9-401', 'EVN', 'SIS', '10:00', '11:05', '65 min', 'AMD 13,500'),
('A9-402', 'SIS', 'EVN', '12:30', '13:35', '65 min', 'AMD 13,500'),
-- Stepanavan routes
('A9-501', 'EVN', 'STV', '08:30', '09:10', '40 min', 'AMD 7,200'),
('A9-502', 'STV', 'EVN', '10:00', '10:40', '40 min', 'AMD 7,200'),
('A9-503', 'EVN', 'STV', '16:00', '16:40', '40 min', 'AMD 7,200'),
('A9-504', 'STV', 'EVN', '17:30', '18:10', '40 min', 'AMD 7,200'),
-- Berd routes
('A9-601', 'EVN', 'BRD', '09:00', '10:00', '60 min', 'AMD 9,800'),
('A9-602', 'BRD', 'EVN', '11:00', '12:00', '60 min', 'AMD 9,800'),
('A9-603', 'EVN', 'BRD', '15:00', '16:00', '60 min', 'AMD 9,800'),
-- Gavar routes
('A9-701', 'EVN', 'GVR', '08:00', '08:50', '50 min', 'AMD 8,900'),
('A9-702', 'GVR', 'EVN', '10:00', '10:50', '50 min', 'AMD 8,900'),
('A9-703', 'EVN', 'GVR', '14:30', '15:20', '50 min', 'AMD 9,500'),
('A9-704', 'GVR', 'EVN', '16:30', '17:20', '50 min', 'AMD 8,900'),
-- Vardenis routes
('A9-801', 'EVN', 'VRD', '09:30', '10:30', '60 min', 'AMD 10,500'),
('A9-802', 'VRD', 'EVN', '11:30', '12:30', '60 min', 'AMD 10,500'),
('A9-803', 'EVN', 'VRD', '15:30', '16:30', '60 min', 'AMD 11,000'),
-- Jermuk routes
('A9-901', 'EVN', 'JRM', '08:45', '09:45', '60 min', 'AMD 10,200'),
('A9-902', 'JRM', 'EVN', '10:30', '11:30', '60 min', 'AMD 10,200'),
('A9-903', 'EVN', 'JRM', '14:00', '15:00', '60 min', 'AMD 10,200'),
('A9-904', 'JRM', 'EVN', '16:00', '17:00', '60 min', 'AMD 10,200'),
-- Meghri routes
('A9-A01', 'EVN', 'MGR', '07:00', '08:15', '75 min', 'AMD 14,500'),
('A9-A02', 'MGR', 'EVN', '09:30', '10:45', '75 min', 'AMD 14,500'),
('A9-A03', 'EVN', 'MGR', '14:00', '15:15', '75 min', 'AMD 15,000');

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
