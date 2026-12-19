<?php
// multipart/form-data: "data" (JSON: pill, heading, paragraph, photo_alt, overlay_enabled, overlay_strength, remove_photo) + photo file.
// The photo is saved in backend/media/contact/; only its path is stored.
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/contact_hero.php';
require_once __DIR__ . '/../../includes/upload.php';
require_page_access('contact', 'edit');
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_error('Method not allowed', 405);
}

$in = json_decode((string)($_POST['data'] ?? ''), true);
$in = is_array($in) ? $in : [];
$clean = fn($v) => trim(preg_replace('/\p{C}+/u', '', (string)$v) ?? '');
$errors = [];
$t = [];
foreach (['pill' => 80, 'heading' => 200, 'paragraph' => 600, 'photo_alt' => 150] as $k => $max) {
    $t[$k] = $clean($in[$k] ?? '');
    if (mb_strlen($t[$k]) > $max) {
        $errors[$k] = "Must be $max characters or fewer.";
    }
}
if ($t['heading'] === '') {
    $errors['heading'] = 'Heading is required.';
}
$strength = (int)($in['overlay_strength'] ?? 45);
if ($strength < 0 || $strength > 80) {
    $errors['overlay_strength'] = 'Enter a number from 0 to 80.';
}
$overlay = !empty($in['overlay_enabled']);

$cur = load_contact_hero();
$photo = $cur['photo']['path'];
$new = null;
$old = null;
if (!empty($_FILES['photo']['name'])) {
    try {
        $new = save_uploaded_image($_FILES['photo'], 'contact', 'Background photo');
        $old = $photo;
        $photo = $new;
    } catch (InvalidArgumentException $e) {
        $errors['photo'] = $e->getMessage();
    }
} elseif (!empty($in['remove_photo']) && $photo) {
    $old = $photo;
    $photo = null;
}
if ($errors) {
    if ($new) {
        delete_media_file($new);
    }
    json_error('Please fix the highlighted fields.', 422, ['errors' => $errors]);
}

$n = fn($x) => $x !== '' ? $x : null;
try {
    db()->prepare('UPDATE contact_hero_settings SET pill=?, heading=?, paragraph=?, photo=?, photo_alt=?, overlay_enabled=?, overlay_strength=? WHERE id = 1')
        ->execute([$n($t['pill']), $t['heading'], $n($t['paragraph']), $photo, $n($t['photo_alt']), (int)$overlay, $strength]);
} catch (Throwable $e) {
    if ($new) {
        delete_media_file($new);
    }
    throw $e;
}
if ($old) {
    delete_media_file($old);
}
json_response(['success' => true, 'message' => 'Contact hero saved', 'hero' => load_contact_hero()]);
