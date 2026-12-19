<?php
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/enquiries.php';
require_page_access('enquiries');

[$where, $args] = enquiry_filters($_GET);
$page = max(1, (int)($_GET['page'] ?? 1));
$perPage = min(50, max(5, (int)($_GET['per_page'] ?? 10)));

$stmt = db()->prepare("SELECT COUNT(*) FROM enquiries $where");
$stmt->execute($args);
$total = (int)$stmt->fetchColumn();

$stmt = db()->prepare("SELECT * FROM enquiries $where ORDER BY created_at DESC, id DESC LIMIT ? OFFSET ?");
foreach ($args as $i => $a) {
    $stmt->bindValue($i + 1, $a);
}
$stmt->bindValue(count($args) + 1, $perPage, PDO::PARAM_INT);
$stmt->bindValue(count($args) + 2, ($page - 1) * $perPage, PDO::PARAM_INT);
$stmt->execute();

json_response([
    'success'  => true,
    'items'    => array_map('enquiry_to_array', $stmt->fetchAll()),
    'total'    => $total,
    'page'     => $page,
    'per_page' => $perPage,
]);
