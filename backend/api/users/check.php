<?php
// GET ?field=username|email&value=...&id=<user being edited, 0 for new>
// Live check used by the Add/Edit user form: is the username / email valid and not used by another user?
require_once __DIR__ . '/../../includes/bootstrap.php';
require_page_access('users');

$field = (string)($_GET['field'] ?? '');
$value = trim((string)($_GET['value'] ?? ''));
$id    = (int)($_GET['id'] ?? 0);
if (!in_array($field, ['username', 'email'], true)) {
    json_error('Unknown field.', 422);
}

$reply = fn(bool $ok, string $msg) => json_response(['success' => true, 'available' => $ok, 'message' => $msg]);

if ($field === 'username') {
    if ($value === '') { $reply(false, 'Username is required.'); }
    if (!preg_match('/^[A-Za-z0-9._-]{3,50}$/', $value)) { $reply(false, 'Use 3 to 50 letters, numbers, dots, dashes or underscores.'); }
    $s = db()->prepare('SELECT COUNT(*) FROM admins WHERE username = ? AND id <> ?');
    $s->execute([$value, $id]);
    $s->fetchColumn() > 0 ? $reply(false, 'This username is already taken.') : $reply(true, 'Username is available.');
}

if ($value === '') { $reply(false, 'Email is required.'); }
if (!filter_var($value, FILTER_VALIDATE_EMAIL) || mb_strlen($value) > 150) { $reply(false, 'Enter a valid email address.'); }
$s = db()->prepare('SELECT COUNT(*) FROM admins WHERE email = ? AND id <> ?');
$s->execute([$value, $id]);
$s->fetchColumn() > 0 ? $reply(false, 'This email is already used by another user.') : $reply(true, 'Email is available.');
