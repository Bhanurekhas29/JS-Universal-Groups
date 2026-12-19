<?php
// Unread new-enquiry count + latest unread enquiries (for the top bar bell).
require_once __DIR__ . '/../../includes/bootstrap.php';
require_page_access('enquiries');

require_once __DIR__ . '/../../includes/enquiries.php';
$count = unread_enquiry_count();

$rows = db()->query(
    "SELECT id, name, message, TIMESTAMPDIFF(SECOND, created_at, NOW()) AS age_seconds FROM enquiries WHERE status = 'unread' ORDER BY created_at DESC LIMIT 10"
)->fetchAll();

$items = array_map(fn($r) => [
    'id'         => (int)$r['id'],
    'name'       => $r['name'],
    'message'    => mb_strimwidth($r['message'], 0, 90, '…'),
    'age_seconds' => max(0, (int)$r['age_seconds']),
    'link'       => '/admin/enquiries/' . (int)$r['id'],
], $rows);

json_response(['success' => true, 'count' => $count, 'items' => $items]);
