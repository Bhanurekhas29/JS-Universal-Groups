<?php
// Adds (no id) or edits one testimonial. multipart/form-data: "data" (JSON) and an optional "photo" file.
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/testimonials.php';
require_once __DIR__ . '/../../includes/upload.php';
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_error('Method not allowed', 405);
}
$in = json_decode((string)($_POST['data'] ?? ''), true);
$in = is_array($in) ? $in : [];
$id = (int)($in['id'] ?? 0);
require_page_access('testimonials', $id ? 'edit' : 'add');

$current = null;
if ($id) {
    $st = db()->prepare('SELECT * FROM testimonials WHERE id = ?');
    $st->execute([$id]);
    $current = $st->fetch() ?: json_error('This testimonial no longer exists.', 404);
} elseif ((int)db()->query('SELECT COUNT(*) FROM testimonials')->fetchColumn() >= TESTIMONIAL_LIMIT) {
    json_error('You can add up to ' . TESTIMONIAL_LIMIT . ' testimonials.', 422);
}

$errors = [];
$name = trim(preg_replace('/\p{C}+/u', '', (string)($in['name'] ?? '')) ?? '');
$body = trim(preg_replace('/[^\P{C}\n]+/u', '', str_replace(["\r\n", "\r"], "\n", (string)($in['body'] ?? ''))) ?? '');
$rating = (int)($in['rating'] ?? 0);
$showAs = (string)($in['show_as'] ?? '');
if ($name === '' || mb_strlen($name) > 80) {
    $errors['name'] = $name === '' ? 'Name is required.' : 'Must be 80 characters or fewer.';
}
if ($body === '' || mb_strlen($body) > TESTIMONIAL_TEXT_MAX) {
    $errors['body'] = $body === '' ? 'Review text is required.' : 'Must be ' . TESTIMONIAL_TEXT_MAX . ' characters or fewer.';
}
if ($rating < 1 || $rating > 5) {
    $errors['rating'] = 'Choose 1 to 5 stars.';
}
if (!in_array($showAs, TESTIMONIAL_SHOW_AS, true)) {
    $errors['show_as'] = 'Choose how the profile is shown.';
}

$old = $current['photo'] ?? null;
$photo = $old;
$new = null;
if (!empty($in['remove_photo'])) {
    $photo = null;
}
if (!empty($_FILES['photo']['name'])) {
    try {
        $photo = $new = save_uploaded_image($_FILES['photo'], 'testimonials', 'Photo');
    } catch (InvalidArgumentException $e) {
        $errors['photo'] = $e->getMessage();
    }
}
if ($errors) {
    delete_media_file($new);
    json_error('Please fix the highlighted fields.', 422, ['errors' => $errors]);
}
$values = [$name, $rating, $body, $showAs, $photo, !empty($in['visible']) ? 1 : 0];
try {
    if ($id) {
        db()->prepare('UPDATE testimonials SET name=?, rating=?, body=?, show_as=?, photo=?, visible=? WHERE id=?')->execute([...$values, $id]);
    } else {
        $next = (int)db()->query('SELECT COALESCE(MAX(sort_order), 0) + 1 FROM testimonials')->fetchColumn();
        db()->prepare('INSERT INTO testimonials (name, rating, body, show_as, photo, visible, sort_order) VALUES (?,?,?,?,?,?,?)')->execute([...$values, $next]);
    }
} catch (Throwable $e) {
    delete_media_file($new);
    throw $e;
}
if ($old && $old !== $photo) {
    delete_media_file($old);
}
json_response(['success' => true, 'message' => $id ? 'Testimonial saved' : 'Testimonial added', 'items' => load_testimonials()]);
