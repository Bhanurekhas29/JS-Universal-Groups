<?php
// Saves the section heading and the Google rating line.
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/testimonials.php';
require_page_access('testimonials', 'edit');
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_error('Method not allowed', 405);
}
$in = json_input();
$clean = fn($v) => trim(preg_replace('/\p{C}+/u', '', (string)$v) ?? '');
$s = [];
foreach (['eyebrow' => 40, 'heading' => 150, 'rating' => 3, 'review_count' => 7, 'count_label' => 40] as $k => $max) {
    $s[$k] = $clean($in[$k] ?? '');
    if (mb_strlen($s[$k]) > $max) {
        $errors[$k] = "Must be $max characters or fewer.";
    }
}
if ($s['heading'] === '') {
    $errors['heading'] = 'Heading is required.';
}
if ($s['rating'] !== '' && !preg_match('/^([0-4](\.\d)?|5(\.0)?)$/', $s['rating'])) {
    $errors['rating'] = 'Enter a number from 0 to 5, for example 4.9.';
}
if ($s['review_count'] !== '' && !preg_match('/^\d{1,7}$/', $s['review_count'])) {
    $errors['review_count'] = 'Use digits only.';
}
if (!empty($errors)) {
    json_error('Please fix the highlighted fields.', 422, ['errors' => $errors]);
}
load_testimonial_settings(); // makes sure the row exists
db()->prepare('UPDATE testimonial_settings SET visible=?, eyebrow=?, heading=?, rating=?, review_count=?, count_label=? WHERE id = 1')
    ->execute([!empty($in['visible']) ? 1 : 0, $s['eyebrow'], $s['heading'], $s['rating'], $s['review_count'], $s['count_label']]);
json_response(['success' => true, 'message' => 'Section saved', 'settings' => load_testimonial_settings()]);
