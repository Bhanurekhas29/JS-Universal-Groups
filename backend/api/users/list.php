<?php
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/users.php';
$me = require_page_access('users');

$q       = trim((string)($_GET['q'] ?? ''));
$status  = (string)($_GET['status'] ?? 'all');
$page    = max(1, (int)($_GET['page'] ?? 1));
$perPage = min(50, max(5, (int)($_GET['per_page'] ?? 10)));

$where = [];
$args  = [];
if ($q !== '') {
    $like = like_pattern(mb_substr($q, 0, 100));
    $where[] = '(full_name LIKE ? OR username LIKE ? OR email LIKE ? OR mobile LIKE ?)';
    array_push($args, $like, $like, $like, $like);
}
if (in_array($status, ['active', 'inactive'], true)) {
    $where[] = 'status = ?';
    $args[]  = $status;
}
$sqlWhere = $where ? 'WHERE ' . implode(' AND ', $where) : '';

$stmt = db()->prepare("SELECT COUNT(*) FROM admins $sqlWhere");
$stmt->execute($args);
$total = (int)$stmt->fetchColumn();

$stmt = db()->prepare("SELECT id, full_name, username, email, mobile, role, status, created_at, (SELECT COUNT(*) FROM user_permissions p WHERE p.user_id = admins.id AND p.can_view = 1) AS page_count FROM admins $sqlWhere ORDER BY id ASC LIMIT ? OFFSET ?");
foreach ($args as $i => $a) {
    $stmt->bindValue($i + 1, $a);
}
$stmt->bindValue(count($args) + 1, $perPage, PDO::PARAM_INT);
$stmt->bindValue(count($args) + 2, ($page - 1) * $perPage, PDO::PARAM_INT);
$stmt->execute();

json_response([
    'success'  => true,
    'users'    => array_map(fn($r) => user_to_array($r, (int)$me['id']), $stmt->fetchAll()),
    'total'    => $total,
    'page'     => $page,
    'per_page' => $perPage,
]);
