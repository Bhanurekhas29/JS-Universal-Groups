<?php
require_once __DIR__ . '/../../includes/bootstrap.php';
$admin = require_admin();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_error('Method not allowed', 405);
}

$in      = json_input();
$current = (string)($in['current_password'] ?? '');
$new     = (string)($in['new_password'] ?? '');
$confirm = (string)($in['confirm_password'] ?? '');

if ($current === '' || $new === '' || $confirm === '') {
    json_error('All fields are required.', 422);
}
if ($new !== $confirm) {
    json_error('New password and confirm password do not match.', 422);
}
if (($err = password_rule_error($new)) !== null) {
    json_error($err, 422);
}

$stmt = db()->prepare('SELECT password_hash FROM admins WHERE id = ?');
$stmt->execute([$admin['id']]);
$hash = $stmt->fetchColumn();

if (!$hash || !password_verify($current, $hash)) {
    json_error('Current password is incorrect.', 422);
}
if (password_verify($new, $hash)) {
    json_error('New password must be different from the current password.', 422);
}

db()->prepare('UPDATE admins SET password_hash = ? WHERE id = ?')
    ->execute([password_hash($new, PASSWORD_BCRYPT), $admin['id']]);

json_response(['success' => true, 'message' => 'Password changed successfully.']);
