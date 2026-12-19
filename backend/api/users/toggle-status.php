<?php
// Activate / deactivate a user (users are never deleted).
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/users.php';
$me = require_page_access('users');
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_error('Method not allowed', 405);
}

$id = (int)(json_input()['id'] ?? 0);
$s = db()->prepare('SELECT id, role, status FROM admins WHERE id = ?');
$s->execute([$id]);
$u = $s->fetch();
if (!$u) {
    json_error('User not found.', 404);
}

$newStatus = $u['status'] === 'active' ? 'inactive' : 'active';
if ($newStatus === 'inactive') {
    if ($id === (int)$me['id']) {
        json_error('You cannot deactivate your own account.', 422);
    }
    if ($u['role'] === ROLE_SUPER && active_super_admin_count($id) === 0) {
        json_error('The last active Super Admin cannot be deactivated.', 422);
    }
}

db()->prepare('UPDATE admins SET status = ? WHERE id = ?')->execute([$newStatus, $id]);
json_response(['success' => true, 'status' => $newStatus, 'message' => $newStatus === 'active' ? 'User activated' : 'User deactivated']);
