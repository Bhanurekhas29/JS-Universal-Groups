<?php
// POST {id, action}: mark_read | mark_unread (Edit permission), archive | restore (Delete permission).
// Enquiries are never removed from the database; "archive" is a soft delete.
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/enquiries.php';
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_error('Method not allowed', 405);
}

$in = json_input();
$id = (int)($in['id'] ?? 0);
$action = (string)($in['action'] ?? '');
$needs = ['mark_read' => 'edit', 'mark_unread' => 'edit', 'archive' => 'delete', 'restore' => 'delete'];
if (!isset($needs[$action])) {
    json_error('Unknown action.', 422);
}
require_page_access('enquiries', $needs[$action]);

$stmt = db()->prepare('SELECT * FROM enquiries WHERE id = ?');
$stmt->execute([$id]);
$row = $stmt->fetch();
if (!$row) {
    json_error('Enquiry not found.', 404);
}

$archived = $row['status'] === 'archived';
if ($archived && $action !== 'restore') {
    json_error('Restore this enquiry first.', 422);
}
if (!$archived && $action === 'restore') {
    json_error('This enquiry is not archived.', 422);
}

switch ($action) {
    case 'mark_read':
        $sql = "UPDATE enquiries SET status = 'read', read_at = COALESCE(read_at, NOW()) WHERE id = ?";
        $msg = 'Marked as read';
        break;
    case 'mark_unread':
        $sql = "UPDATE enquiries SET status = 'unread', read_at = NULL WHERE id = ?";
        $msg = 'Marked as unread';
        break;
    case 'archive':
        $sql = "UPDATE enquiries SET status = 'archived', archived_at = NOW() WHERE id = ?";
        $msg = 'Enquiry archived';
        break;
    default: // restore: back to read if it was ever read, otherwise unread
        $sql = "UPDATE enquiries SET status = IF(read_at IS NULL, 'unread', 'read'), archived_at = NULL WHERE id = ?";
        $msg = 'Enquiry restored';
}
db()->prepare($sql)->execute([$id]);

$stmt->execute([$id]);
json_response(['success' => true, 'message' => $msg, 'enquiry' => enquiry_to_array($stmt->fetch()), 'unread_count' => unread_enquiry_count()]);
