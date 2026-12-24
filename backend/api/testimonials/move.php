<?php
// Moves one testimonial up (dir -1) or down (dir 1) and renumbers the list.
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/testimonials.php';
require_page_access('testimonials', 'edit');
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_error('Method not allowed', 405);
}
$in = json_input();
$ids = array_column(load_testimonials(), 'id');
$i = array_search((int)($in['id'] ?? 0), $ids, true);
$j = $i === false ? -1 : $i + ((int)($in['dir'] ?? 0) < 0 ? -1 : 1);
if ($i === false || $j < 0 || $j >= count($ids)) {
    json_error('Cannot move this testimonial.', 422);
}
[$ids[$i], $ids[$j]] = [$ids[$j], $ids[$i]];
$up = db()->prepare('UPDATE testimonials SET sort_order = ? WHERE id = ?');
foreach ($ids as $n => $id) {
    $up->execute([$n + 1, $id]);
}
json_response(['success' => true, 'message' => 'Order saved', 'items' => load_testimonials()]);
