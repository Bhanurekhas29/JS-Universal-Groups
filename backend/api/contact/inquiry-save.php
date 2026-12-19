<?php
// multipart/form-data: "data" (JSON: texts, icons, divisions [{label,visible}], remove_bg) + bg_image file. The image is saved in backend/media/contact/; only its path is stored.
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/contact_inquiry.php';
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
foreach (CONTACT_TEXTS as $k => $max) {
    $t[$k] = $clean($in[$k] ?? '');
    if (mb_strlen($t[$k]) > $max) {
        $errors[$k] = "Must be $max characters or fewer.";
    }
}
foreach (['heading', 'name_label', 'phone_label', 'email_field_label', 'division_label', 'btn_label', 'success_title', 'again_label', 'email_label', 'dubai_title', 'india_title'] as $k) {
    if ($t[$k] === '') {
        $errors[$k] = 'Required.';
    }
}
$icons = [];
foreach (['dubai_icon', 'india_icon'] as $k) {
    $icons[$k] = in_array($in[$k] ?? '', CONTACT_ICONS, true) ? $in[$k] : 'phone';
}

$posted = is_array($in['divisions'] ?? null) ? array_values($in['divisions']) : [];
if (count($posted) > CONTACT_MAX_DIVISIONS) {
    json_error('Too many choices.', 422);
}
$divs = [];
$seen = [];
$anyVisible = false;
foreach ($posted as $i => $p) {
    $p = is_array($p) ? $p : [];
    $label = $clean($p['label'] ?? '');
    if ($label === '') {
        $errors["division_{$i}_label"] = 'Name is required.';
    } elseif (mb_strlen($label) > 150) {
        $errors["division_{$i}_label"] = 'Must be 150 characters or fewer.';
    } elseif (isset($seen[mb_strtolower($label)])) {
        $errors["division_{$i}_label"] = 'This name is already in the list.';
    }
    $seen[mb_strtolower($label)] = true;
    $vis = !empty($p['visible']) ? 1 : 0;
    $anyVisible = $anyVisible || $vis;
    $divs[] = ['label' => $label, 'visible' => $vis];
}
if (!$anyVisible) {
    $errors['divisions'] = 'Keep at least one Division choice visible, so the form can be sent.';
}

$cur = load_contact_inquiry();
$bg = $cur['bg_image'];
$new = null;
$old = null;
if (!empty($_FILES['bg_image']['name'])) {
    try {
        $new = save_uploaded_image($_FILES['bg_image'], 'contact', 'Background image');
        $old = $bg;
        $bg = $new;
    } catch (InvalidArgumentException $e) {
        $errors['bg_image'] = $e->getMessage();
    }
} elseif (!empty($in['remove_bg']) && $bg) {
    $old = $bg;
    $bg = null;
}
if ($errors) {
    if ($new) {
        delete_media_file($new);
    }
    json_error('Please fix the highlighted fields.', 422, ['errors' => $errors]);
}

$n = fn($x) => $x !== '' ? $x : null;
$cols = array_keys(CONTACT_TEXTS);
$pdo = db();
$pdo->beginTransaction();
try {
    $set = implode(', ', array_map(fn($c) => "$c=?", $cols));
    $args = array_map(fn($c) => $n($t[$c]), $cols);
    $pdo->prepare("UPDATE contact_inquiry_settings SET $set, bg_image=?, dubai_icon=?, india_icon=? WHERE id = 1")
        ->execute(array_merge($args, [$bg, $icons['dubai_icon'], $icons['india_icon']]));
    $pdo->exec('DELETE FROM contact_divisions');
    $ins = $pdo->prepare('INSERT INTO contact_divisions (label, visible, sort_order) VALUES (?,?,?)');
    foreach ($divs as $i => $d) {
        $ins->execute([$d['label'], $d['visible'], $i + 1]);
    }
    $pdo->commit();
} catch (Throwable $e) {
    $pdo->rollBack();
    if ($new) {
        delete_media_file($new);
    }
    throw $e;
}
if ($old) {
    delete_media_file($old);
}
json_response(['success' => true, 'message' => 'Enquiry area saved', 'section' => load_contact_inquiry(), 'divisions' => load_contact_divisions()]);
