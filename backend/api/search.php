<?php
// Global search across modules. Currently: enquiries (name, email, phone, message).
// Add more modules by appending another group below.
require_once __DIR__ . '/../includes/bootstrap.php';
require_page_access('enquiries');

$q = trim((string)($_GET['q'] ?? ''));
if (mb_strlen($q) < 2) {
    json_response(['success' => true, 'groups' => []]);
}
$q = mb_substr($q, 0, 100);

// Escape LIKE wildcards so user input is matched literally
$like = '%' . str_replace(['\\', '%', '_'], ['\\\\', '\\%', '\\_'], $q) . '%';

$groups = [];

$stmt = db()->prepare(
    "SELECT id, name, email, phone, message FROM enquiries
     WHERE status <> 'archived' AND (name LIKE ? OR email LIKE ? OR phone LIKE ? OR message LIKE ? OR division LIKE ?)
     ORDER BY created_at DESC LIMIT 8"
);
$stmt->execute([$like, $like, $like, $like, $like]);
$items = [];
foreach ($stmt->fetchAll() as $r) {
    $items[] = [
        'id'       => (int)$r['id'],
        'title'    => $r['name'],
        'subtitle' => mb_strimwidth($r['message'], 0, 70, '…'),
        'link'     => '/admin/enquiries/' . (int)$r['id'],
    ];
}
if ($items) {
    $groups[] = ['module' => 'Enquiries', 'items' => $items];
}

json_response(['success' => true, 'groups' => $groups]);
