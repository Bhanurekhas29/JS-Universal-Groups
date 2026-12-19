<?php
// Create (no id) or update (with id) a user.
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/users.php';
$me = require_page_access('users', 'view');
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_error('Method not allowed', 405);
}

$in = json_input();
$id = (int)($in['id'] ?? 0);

$existing = null;
if ($id > 0) {
    $s = db()->prepare('SELECT id, role, status FROM admins WHERE id = ?');
    $s->execute([$id]);
    $existing = $s->fetch();
    if (!$existing) {
        json_error('User not found.', 404);
    }
}

[$v, $errors] = validate_user_input($in, $id);

if ($existing) {
    // A user cannot deactivate themselves
    if ($id === (int)$me['id'] && $v['status'] === 'inactive') {
        $errors['status'] = 'You cannot deactivate your own account.';
    }
    // The last active Super Admin cannot be deactivated or lowered
    $wasActiveSuper = $existing['role'] === ROLE_SUPER && $existing['status'] === 'active';
    $staysActiveSuper = $v['role'] === ROLE_SUPER && $v['status'] === 'active';
    if ($wasActiveSuper && !$staysActiveSuper && active_super_admin_count($id) === 0) {
        $errors['role'] = 'The last active Super Admin cannot be deactivated or changed to a lower access.';
    }
}

if ($errors) {
    json_error('Please fix the highlighted fields.', 422, ['errors' => $errors]);
}

$pdo = db();
$pdo->beginTransaction();
try {
    if ($existing) {
        $sql  = 'UPDATE admins SET full_name=?, username=?, email=?, mobile=?, role=?, status=?';
        $args = [$v['full_name'], $v['username'], $v['email'], $v['mobile'] !== '' ? $v['mobile'] : null, $v['role'], $v['status']];
        if ($v['password'] !== '') {
            $sql .= ', password_hash=?';
            $args[] = password_hash($v['password'], PASSWORD_BCRYPT);
        }
        $pdo->prepare($sql . ' WHERE id=?')->execute(array_merge($args, [$id]));
    } else {
        $pdo->prepare('INSERT INTO admins (full_name, username, email, mobile, password_hash, role, status) VALUES (?,?,?,?,?,?,?)')
            ->execute([$v['full_name'], $v['username'], $v['email'], $v['mobile'] !== '' ? $v['mobile'] : null, password_hash($v['password'], PASSWORD_BCRYPT), $v['role'], $v['status']]);
        $id = (int)$pdo->lastInsertId();
    }
    // Super Admin has full access and needs no rows
    save_user_permissions($id, $v['role'] === ROLE_CUSTOM && is_array($in['permissions'] ?? null) ? $in['permissions'] : []);
    $pdo->commit();
} catch (Throwable $e) {
    $pdo->rollBack();
    throw $e;
}

json_response(['success' => true, 'message' => $existing ? 'User updated' : 'User added', 'id' => $id]);
