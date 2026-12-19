<?php
// POST {"id": 5} marks one enquiry read; POST {"all": true} marks all read.
require_once __DIR__ . '/../../includes/bootstrap.php';
require_page_access('enquiries', 'edit');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_error('Method not allowed', 405);
}

$in = json_input();
if (!empty($in['all'])) {
    db()->exec("UPDATE enquiries SET status = 'read', read_at = NOW() WHERE status = 'unread'");
} elseif (isset($in['id'])) {
    db()->prepare("UPDATE enquiries SET status = 'read', read_at = COALESCE(read_at, NOW()) WHERE id = ? AND status = 'unread'")->execute([(int)$in['id']]);
} else {
    json_error('Nothing to mark.', 422);
}

require_once __DIR__ . '/../../includes/enquiries.php';
$count = unread_enquiry_count();
json_response(['success' => true, 'count' => $count]);
