<?php
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/users.php';
$me = require_page_access('users');

$stmt = db()->prepare('SELECT id, full_name, username, email, mobile, role, status, created_at FROM admins WHERE id = ?');
$stmt->execute([(int)($_GET['id'] ?? 0)]);
$row = $stmt->fetch();
if (!$row) {
    json_error('User not found.', 404);
}
json_response([
    'success'     => true,
    'user'        => user_to_array($row, (int)$me['id']),
    'permissions' => load_user_permissions((int)$row['id']),
]);
