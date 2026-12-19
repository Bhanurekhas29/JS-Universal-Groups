# JS Universal Groups

React (Vite) frontend + Core PHP backend + MySQL.

## Structure
```
frontend/   React + Vite (public site + admin panel in src/admin)
backend/    Core PHP API (api/, config/, includes/, media/, database/)
```

## Requirements
Node.js, PHP 8+, MySQL 8.

## Setup

### 1. Database
Open MySQL Workbench and run, in order:
1. `backend/database/schema.sql`
2. `backend/database/seed.sql`

(Or from a terminal: `mysql -u root -p --default-character-set=utf8mb4 < backend/database/schema.sql`, then `seed.sql`.)

### 2. Backend config
Copy `backend/.env.example` to `backend/.env` and set the DB values
(name `js_groups_db`, user `root`, your MySQL password).

Also set `APP_KEY` (used to encrypt the email password). Generate one with:
`php -r "echo base64_encode(random_bytes(32));"` and never change it after saving an email password.

Also set `TIMEZONE` (for example Asia/Kolkata) and `SITE_URL` (the public website address; used for the logo link in emails).

Install PHP dependencies (PHPMailer for emails, PhpSpreadsheet for the Excel export) once:
```
cd backend
composer install
```

### 3. Run the backend
```
cd backend
php -S localhost:8000 router.php
```

### 4. Run the frontend
```
cd frontend
npm install
npm run dev
```
Open http://localhost:5173. Vite proxies `/api` and `/media` to the PHP server.

## Admin login
- URL: http://localhost:5173/admin/login
- Username: `admin`
- Password: the starting password is shared privately; change it after the first login (Profile menu)
- The seeded email `admin@placeholder.local` is temporary. Change it with:
  `UPDATE admins SET email = 'real@email.com' WHERE username = 'admin';`

## Rules
- Brand name, fonts and colors come only from `frontend/src/styles/theme.css` and `frontend/src/config/brand.js`.
- Frontend images: `frontend/public/images/`. Uploaded/backend images: `backend/media/`.
  Images are never stored in the database, only a relative path (VARCHAR).
- Passwords need a capital letter, a number and a special character (frontend and backend).
- Never commit `backend/.env`.

## Contact form endpoint (for the public website)
`POST /api/enquiries/submit.php` with JSON `{name, phone, email, division, message}`. Keep a hidden field named `website` empty
(spam trap). Division options come from `GET /api/enquiries/divisions.php` (edit the list in `backend/config/divisions.php`).
Sample enquiries in the database use `@example.com` and can be deleted: `DELETE FROM enquiries WHERE email LIKE '%@example.com';`
