# ArmAvia — XAMPP Setup Guide

## 📁 Folder Structure

Place everything inside your XAMPP `htdocs` folder like this:

```
C:\xampp\htdocs\armavia\
├── index.html          ← the main website file
├── api/
│   ├── auth.php        ← login & register
│   └── bookings.php    ← create & list bookings
├── config/
│   ├── db.php          ← database credentials
│   └── bootstrap.php   ← shared helpers
└── sql/
    └── armavia.sql     ← database schema
```

---

## ⚙️ Step-by-Step Setup

### 1. Start XAMPP
- Open XAMPP Control Panel
- Start **Apache** and **MySQL**

### 2. Import the Database
**Option A — phpMyAdmin (easiest):**
1. Go to `http://localhost/phpmyadmin`
2. Click **Import** tab
3. Choose `sql/armavia.sql`
4. Click **Go**

**Option B — MySQL CLI:**
```bash
mysql -u root -p < sql/armavia.sql
```

### 3. Check Database Credentials
Open `config/db.php` and confirm:
```php
define('DB_HOST', 'localhost');
define('DB_NAME', 'armavia');
define('DB_USER', 'root');
define('DB_PASS', '');   // empty by default in XAMPP
```
If you set a MySQL root password, update `DB_PASS`.

### 4. Open the Website
Go to: `http://localhost/armavia/index.html`

---

## 🔐 Demo Account
| Email | Password |
|-------|----------|
| demo@armavia.am | demo123 |

---

## 🗄️ Database Tables

### `users`
| Column | Type | Notes |
|--------|------|-------|
| id | INT | Auto increment |
| first_name | VARCHAR(80) | |
| last_name | VARCHAR(80) | |
| email | VARCHAR(180) | Unique |
| password | VARCHAR(255) | bcrypt hashed |
| created_at | DATETIME | |

### `bookings`
| Column | Type | Notes |
|--------|------|-------|
| id | INT | Auto increment |
| user_id | INT | Foreign key → users |
| flight_num | VARCHAR(20) | e.g. A9-101 |
| from_city | VARCHAR(10) | e.g. EVN |
| to_city | VARCHAR(10) | e.g. LWN |
| dep_time | VARCHAR(10) | e.g. 07:30 |
| arr_time | VARCHAR(10) | e.g. 08:15 |
| dep_date | DATE | |
| seat | VARCHAR(6) | e.g. 5A |
| price | VARCHAR(30) | e.g. AMD 8,500 |
| passenger_name | VARCHAR(160) | |
| passenger_email | VARCHAR(180) | |
| passport_number | VARCHAR(40) | |
| status | ENUM | confirmed / cancelled |
| booked_at | DATETIME | |

---

## 🔌 API Endpoints

| Method | URL | Action | Auth |
|--------|-----|--------|------|
| POST | /api/auth.php?action=register | Register new user | No |
| POST | /api/auth.php?action=login | Login | No |
| POST | /api/bookings.php?action=create | Create booking | ✅ Yes |
| GET | /api/bookings.php?action=list | List my bookings | ✅ Yes |
| POST | /api/bookings.php?action=cancel | Cancel booking | ✅ Yes |

Auth uses **JWT Bearer tokens** stored in `localStorage`.

---

## 🛠️ Troubleshooting

**"Database connection failed"** → Make sure MySQL is running in XAMPP and credentials in `config/db.php` are correct.

**CORS errors** → Make sure you're accessing via `http://localhost/armavia/` not opening the file directly.

**Blank page / 500 error** → Check Apache error log at `C:\xampp\logs\error.log`

**PHP not found** → Make sure Apache is started in XAMPP Control Panel.
