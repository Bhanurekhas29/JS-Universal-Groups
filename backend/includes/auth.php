<?php
// Session-based admin authentication + password rule helper.

function start_admin_session(): void
{
    if (session_status() === PHP_SESSION_ACTIVE) {
        return;
    }
    session_name(SESSION_NAME);
    session_set_cookie_params([
        'lifetime' => 0,
        'path'     => '/',
        'httponly' => true,
        'samesite' => 'Lax',
        'secure'   => !empty($_SERVER['HTTPS']) || ($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https', // behind Render's HTTPS proxy
    ]);
    session_start();
}

function current_admin(): ?array
{
    start_admin_session();
    if (empty($_SESSION['admin_id'])) {
        return null;
    }
    $stmt = db()->prepare('SELECT id, full_name, username, email, mobile, role, status FROM admins WHERE id = ? LIMIT 1');
    $stmt->execute([$_SESSION['admin_id']]);
    $row = $stmt->fetch();
    if (!$row || $row['status'] !== 'active') {
        return null; // deactivated users are logged out
    }
    return $row;
}

// Auth middleware: call at the top of any protected endpoint.
function require_admin(): array
{
    $admin = current_admin();
    if (!$admin) {
        json_error('Unauthorized', 401);
    }
    return $admin;
}

// At least one capital letter, one number and one special character.
// Returns an error message, or null when the password is valid.
function password_rule_error(string $password): ?string
{
    if (strlen($password) < PASSWORD_MIN_LENGTH) {
        return 'Password must be at least ' . PASSWORD_MIN_LENGTH . ' characters.';
    }
    if (!preg_match('/[A-Z]/', $password)) {
        return 'Password must contain at least one capital letter.';
    }
    if (!preg_match('/[0-9]/', $password)) {
        return 'Password must contain at least one number.';
    }
    if (!preg_match('/[^A-Za-z0-9]/', $password)) {
        return 'Password must contain at least one special character.';
    }
    return null;
}

// ---------------------------------------------------------------------------
// Page permissions
// ---------------------------------------------------------------------------

const SUPER_ADMIN_ROLE = 'Super Admin';

function page_config(): array
{
    static $pages = null;
    return $pages ??= require __DIR__ . '/../config/pages.php';
}

function is_super_admin(array $admin): bool
{
    return ($admin['role'] ?? '') === SUPER_ADMIN_ROLE;
}

// Map of page_key => ['view'=>bool,'add'=>bool,'edit'=>bool,'delete'=>bool]
function permissions_for(array $admin): array
{
    $none = ['view' => false, 'add' => false, 'edit' => false, 'delete' => false];
    $all  = ['view' => true, 'add' => true, 'edit' => true, 'delete' => true];
    $map  = [];

    $rows = [];
    if (!is_super_admin($admin)) {
        $stmt = db()->prepare('SELECT page_key, can_view, can_add, can_edit, can_delete FROM user_permissions WHERE user_id = ?');
        $stmt->execute([$admin['id']]);
        foreach ($stmt->fetchAll() as $r) {
            $rows[$r['page_key']] = [
                'view' => (bool)$r['can_view'], 'add' => (bool)$r['can_add'],
                'edit' => (bool)$r['can_edit'], 'delete' => (bool)$r['can_delete'],
            ];
        }
    }

    foreach (page_config() as $key => $cfg) {
        if (is_super_admin($admin)) {
            $map[$key] = $all;
        } elseif ($key === 'dashboard') {
            $map[$key] = ['view' => true, 'add' => false, 'edit' => false, 'delete' => false]; // view only, always
        } elseif ($cfg['group'] === 'access') {
            $map[$key] = $none; // Super Admin only
        } else {
            $map[$key] = $rows[$key] ?? $none;
        }
    }
    return $map;
}

// What the frontend receives about the logged-in admin
function admin_payload(array $admin): array
{
    return [
        'id'          => (int)$admin['id'],
        'full_name'   => $admin['full_name'] ?? '',
        'username'    => $admin['username'],
        'email'       => $admin['email'],
        'role'        => $admin['role'],
        'permissions' => permissions_for($admin),
    ];
}

// Backend enforcement: call at the top of any endpoint that belongs to a page.
// $action: view | add | edit | delete
function require_page_access(string $pageKey, string $action = 'view'): array
{
    $admin = require_admin();
    $perms = permissions_for($admin);
    if (empty($perms[$pageKey][$action])) {
        json_error('You do not have permission to access this.', 403);
    }
    return $admin;
}

// True when the admin may do $action on a page (no error is sent)
function has_page_permission(array $admin, string $pageKey, string $action): bool
{
    return !empty(permissions_for($admin)[$pageKey][$action]);
}
