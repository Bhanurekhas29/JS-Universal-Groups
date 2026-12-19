<?php
// One enquiry. With ?mark_read=1 an unread enquiry becomes read, but only for users who may Edit.
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/enquiries.php';
$admin = require_page_access('enquiries');

$id = (int)($_GET['id'] ?? 0);
$stmt = db()->prepare('SELECT * FROM enquiries WHERE id = ?');
$stmt->execute([$id]);
$row = $stmt->fetch();
if (!$row) {
    json_error('Enquiry not found.', 404);
}

if (($_GET['mark_read'] ?? '') === '1' && $row['status'] === 'unread' && has_page_permission($admin, 'enquiries', 'edit')) {
    db()->prepare("UPDATE enquiries SET status = 'read', read_at = COALESCE(read_at, NOW()) WHERE id = ?")->execute([$id]);
    $stmt->execute([$id]);
    $row = $stmt->fetch();
}

json_response(['success' => true, 'enquiry' => enquiry_to_array($row), 'unread_count' => unread_enquiry_count()]);
