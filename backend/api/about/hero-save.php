<?php
// multipart/form-data: "data" (JSON: pill, heading, paragraph, photo_alt) + photo file. The photo is saved in backend/media/about/; only its path is stored.
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/about_hero.php';
require_once __DIR__ . '/../../includes/upload.php';
require_page_access('about', 'edit');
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

$cur = load_about_hero();
$photo = $cur['photo']['path'];
$new = null;
$old = null;
if (!empty($_FILES['photo']['name'])) {
    try {
        $new = save_uploaded_image($_FILES['photo'], 'about', 'Hero photo');
        $old = $photo;
        $photo = $new;
    } catch (InvalidArgumentException $e) {
        $errors['photo'] = $e->getMessage();
    }
}
if ($errors) {
    if ($new) {
        delete_media_file($new);
    }
    json_error('Please fix the highlighted fields.', 422, ['errors' => $errors]);
}

$n = fn($x) => $x !== '' ? $x : null;
try {
    db()->prepare('UPDATE about_hero_settings SET pill=?, heading=?, paragraph=?, photo=?, photo_alt=? WHERE id = 1')
        ->execute([$n($t['pill']), $t['heading'], $n($t['paragraph']), $photo, $n($t['photo_alt'])]);
} catch (Throwable $e) {
    if ($new) {
        delete_media_file($new);
    }
    throw $e;
}
if ($old) {
    delete_media_file($old);
}
json_response(['success' => true, 'message' => 'About hero saved', 'hero' => load_about_hero()]);
