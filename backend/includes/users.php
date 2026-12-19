<?php
// Helpers for the Users section.

const ROLE_SUPER = 'Super Admin';
const ROLE_CUSTOM = 'Custom';

function like_pattern(string $q): string
{
    return '%' . str_replace(['\\', '%', '_'], ['\\\\', '\\%', '\\_'], $q) . '%';
}

function user_to_array(array $r, int $meId): array
{
    return [
        'id'         => (int)$r['id'],
        'full_name'  => $r['full_name'],
        'username'   => $r['username'],
        'email'      => $r['email'],
        'mobile'     => $r['mobile'],
        'role'       => $r['role'],
        'status'     => $r['status'],
        'is_you'     => (int)$r['id'] === $meId,
        'created_at' => $r['created_at'],
        'page_count' => isset($r['page_count']) ? (int)$r['page_count'] : null,
    ];
}

function active_super_admin_count(int $excludeId = 0): int
{
    $stmt = db()->prepare("SELECT COUNT(*) FROM admins WHERE role = ? AND status = 'active' AND id <> ?");
    $stmt->execute([ROLE_SUPER, $excludeId]);
    return (int)$stmt->fetchColumn();
}

// Saved permissions as page_key => [view, add, edit, delete]
function load_user_permissions(int $userId): array
{
    $stmt = db()->prepare('SELECT page_key, can_view, can_add, can_edit, can_delete FROM user_permissions WHERE user_id = ?');
    $stmt->execute([$userId]);
    $out = [];
    foreach ($stmt->fetchAll() as $r) {
        $out[$r['page_key']] = ['view' => (bool)$r['can_view'], 'add' => (bool)$r['can_add'], 'edit' => (bool)$r['can_edit'], 'delete' => (bool)$r['can_delete']];
    }
    return $out;
}

// Replace a user's permissions. Only real pages (not the Access Control group) and only the
// actions that apply to each page are accepted. Add/Edit/Delete always imply View.
function save_user_permissions(int $userId, array $submitted): void
{
    db()->prepare('DELETE FROM user_permissions WHERE user_id = ?')->execute([$userId]);
    $ins = db()->prepare('INSERT INTO user_permissions (user_id, page_key, can_view, can_add, can_edit, can_delete) VALUES (?,?,?,?,?,?)');
    foreach (page_config() as $key => $cfg) {
        if ($cfg['group'] === 'access' || $key === 'dashboard' || !isset($submitted[$key]) || !is_array($submitted[$key])) {
            continue;
        }
        $f = [];
        foreach (['view', 'add', 'edit', 'delete'] as $a) {
            $f[$a] = in_array($a, $cfg['actions'], true) && !empty($submitted[$key][$a]);
        }
        if ($f['add'] || $f['edit'] || $f['delete']) {
            $f['view'] = true;
        }
        if (!$f['view']) {
            continue;
        }
        $ins->execute([$userId, $key, (int)$f['view'], (int)$f['add'], (int)$f['edit'], (int)$f['delete']]);
    }
}

// Validate the add/edit form. Returns [cleanValues, errors].
function validate_user_input(array $in, int $editingId): array
{
    $errors = [];
    $v = [
        'full_name' => trim((string)($in['full_name'] ?? '')),
        'username'  => trim((string)($in['username'] ?? '')),
        'email'     => trim((string)($in['email'] ?? '')),
        'mobile'    => trim((string)($in['mobile'] ?? '')),
        'status'    => (string)($in['status'] ?? 'active'),
        'role'      => (string)($in['role'] ?? ROLE_CUSTOM),
    ];
    $password = (string)($in['password'] ?? '');
    $confirm  = (string)($in['confirm_password'] ?? '');

    if ($v['full_name'] === '') {
        $errors['full_name'] = 'Full name is required.';
    } elseif (mb_strlen($v['full_name']) > 120) {
        $errors['full_name'] = 'Full name must be 120 characters or fewer.';
    }

    if ($v['username'] === '') {
        $errors['username'] = 'Username is required.';
    } elseif (!preg_match('/^[A-Za-z0-9._-]{3,50}$/', $v['username'])) {
        $errors['username'] = 'Use 3 to 50 letters, numbers, dots, dashes or underscores.';
    } else {
        $s = db()->prepare('SELECT COUNT(*) FROM admins WHERE username = ? AND id <> ?');
        $s->execute([$v['username'], $editingId]);
        if ($s->fetchColumn() > 0) {
            $errors['username'] = 'This username is already taken.';
        }
    }

    if ($v['email'] === '') {
        $errors['email'] = 'Email is required.';
    } elseif (!filter_var($v['email'], FILTER_VALIDATE_EMAIL) || mb_strlen($v['email']) > 150) {
        $errors['email'] = 'Enter a valid email address.';
    } else {
        $s = db()->prepare('SELECT COUNT(*) FROM admins WHERE email = ? AND id <> ?');
        $s->execute([$v['email'], $editingId]);
        if ($s->fetchColumn() > 0) {
            $errors['email'] = 'This email is already used by another user.';
        }
    }

    if ($v['mobile'] !== '') {
        $clean = preg_replace('/[\s().-]/', '', $v['mobile']);
        $digits = ltrim($clean, '+');
        if (!preg_match('/^\+?\d+$/', $clean) || strlen($digits) < 10 || strlen($digits) > 15) {
            $errors['mobile'] = 'Mobile number must have 10 to 15 digits (for example +91 98765 43210).';
        } else {
            $v['mobile'] = $clean;
        }
    }

    if (!in_array($v['status'], ['active', 'inactive'], true)) {
        $errors['status'] = 'Choose Active or Inactive.';
    }
    if (!in_array($v['role'], [ROLE_SUPER, ROLE_CUSTOM], true)) {
        $errors['role'] = 'Choose a valid access type.';
    }

    if ($editingId === 0 || $password !== '' || $confirm !== '') {
        if ($password === '') {
            $errors['password'] = 'Password is required.';
        } elseif (strlen($password) > 72) {
            $errors['password'] = 'Password must be 72 characters or fewer.';
        } elseif (($e = password_rule_error($password)) !== null) {
            $errors['password'] = $e;
        }
        if ($confirm === '') {
            $errors['confirm_password'] = 'Please confirm the password.';
        } elseif ($password !== $confirm) {
            $errors['confirm_password'] = 'Passwords do not match.';
        }
    }
    $v['password'] = $password;

    return [$v, $errors];
}
