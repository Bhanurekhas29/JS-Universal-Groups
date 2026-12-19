<?php
require_once __DIR__ . '/../../includes/bootstrap.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_error('Method not allowed', 405);
}

const MAX_FAILED_ATTEMPTS = 5;   // per IP
const LOCK_MINUTES        = 15;

$input    = json_input();
$username = trim((string)($input['username'] ?? ''));
$password = (string)($input['password'] ?? '');
$ip       = substr($_SERVER['REMOTE_ADDR'] ?? 'unknown', 0, 45);

if ($username === '' || $password === '') {
    json_error('Username and password are required.', 422);
}

// Basic limit on failed attempts
$stmt = db()->prepare('SELECT COUNT(*) FROM login_attempts WHERE ip_address = ? AND attempted_at > (NOW() - INTERVAL ' . LOCK_MINUTES . ' MINUTE)');
$stmt->execute([$ip]);
if ((int)$stmt->fetchColumn() >= MAX_FAILED_ATTEMPTS) {
    json_error('Too many failed attempts. Please try again in ' . LOCK_MINUTES . ' minutes.', 429);
}

function fail_login(string $ip): void
{
    db()->prepare('INSERT INTO login_attempts (ip_address) VALUES (?)')->execute([$ip]);
    // Tidy old rows
    db()->exec('DELETE FROM login_attempts WHERE attempted_at < (NOW() - INTERVAL 1 DAY)');
    json_error('Invalid username or password', 401);
}

// Generic message for every failure so we never reveal which part was wrong
if (password_rule_error($password) !== null) {
    fail_login($ip);
}

$stmt = db()->prepare('SELECT id, full_name, username, email, mobile, role, status, password_hash FROM admins WHERE username = ? OR email = ? LIMIT 1');
$stmt->execute([$username, $username]);
$admin = $stmt->fetch();

if (!$admin || !password_verify($password, $admin['password_hash']) || $admin['status'] !== 'active') {
    fail_login($ip);
}

db()->prepare('DELETE FROM login_attempts WHERE ip_address = ?')->execute([$ip]);

start_admin_session();
session_regenerate_id(true);
$_SESSION['admin_id'] = (int)$admin['id'];

json_response(['success' => true, 'admin' => admin_payload($admin)]);
