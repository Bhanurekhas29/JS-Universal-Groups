<?php
// Site-wide constants. Secrets come from backend/.env, never hard-coded here.

require_once __DIR__ . '/../includes/env.php';
load_env(__DIR__ . '/../.env');

define('SITE_NAME', 'JS Universal Groups'); // fallback only; the real name comes from Brand & Credit

// Time zone used for dates written by PHP (export date, email date). Set TIMEZONE in .env.
date_default_timezone_set(env('TIMEZONE', 'Asia/Kolkata'));

// Public address of the website. Used to build absolute links (for example the logo in emails).
define('SITE_URL', rtrim(env('SITE_URL', 'http://localhost:5173'), '/'));

// CORS: origins allowed to call the API (Vite dev server)
define('ALLOWED_ORIGINS', array_filter(array_map('trim', explode(',', env('ALLOWED_ORIGINS', 'http://localhost:5173')))));

// Uploaded / backend images live on disk in backend/media. Only relative paths
// (e.g. media/products/abc123.jpg) are ever stored in the database.
define('MEDIA_DIR', realpath(__DIR__ . '/../media'));

// Password rules (also enforced in the frontend)
define('PASSWORD_MIN_LENGTH', 8);

define('SESSION_NAME', 'jsg_admin');
