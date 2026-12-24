<?php
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/testimonials.php';
require_once __DIR__ . '/../../includes/upload.php';
require_page_access('testimonials', 'delete');
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_error('Method not allowed', 405);
}
$id = (int)(json_input()['id'] ?? 0);
$st = db()->prepare('SELECT photo FROM testimonials WHERE id = ?');
$st->execute([$id]);
$row = $st->fetch() ?: json_error('This testimonial no longer exists.', 404);
db()->prepare('DELETE FROM testimonials WHERE id = ?')->execute([$id]);
delete_media_file($row['photo']);
json_response(['success' => true, 'message' => 'Testimonial deleted', 'items' => load_testimonials()]);
