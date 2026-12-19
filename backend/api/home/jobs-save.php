<?php
// multipart/form-data: "data" (JSON: heading, paragraph, link, initial_count, more_label, less_label, cards) + bg_image file / remove_bg flag.
// The background image is saved in backend/media/jobs/ and only its path is stored in the database.
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/job_categories.php';
require_once __DIR__ . '/../../includes/upload.php';
require_page_access('home', 'edit');
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_error('Method not allowed', 405);
}

$in = json_decode((string)($_POST['data'] ?? ''), true);
$in = is_array($in) ? $in : [];
$clean = fn($v) => trim(preg_replace('/\p{C}+/u', '', (string)$v) ?? '');
$errors = [];

$heading = $clean($in['heading'] ?? '');
$paragraph = $clean($in['paragraph'] ?? '');
if ($heading === '') {
    $errors['heading'] = 'Heading is required.';
} elseif (mb_strlen($heading) > 200) {
    $errors['heading'] = 'Must be 200 characters or fewer.';
}
if (mb_strlen($paragraph) > 400) {
    $errors['paragraph'] = 'Must be 400 characters or fewer.';
}

$initial = (int)($in['initial_count'] ?? 0);
$moreLabel = $clean($in['more_label'] ?? '');
$lessLabel = $clean($in['less_label'] ?? '');
if ($initial < 1 || $initial > 24) {
    $errors['initial_count'] = 'Enter a number from 1 to 24.';
}
if ($moreLabel === '' || mb_strlen($moreLabel) > 40) {
    $errors['more_label'] = 'Required, up to 40 characters.';
}
if ($lessLabel === '' || mb_strlen($lessLabel) > 40) {
    $errors['less_label'] = 'Required, up to 40 characters.';
}

// Button
$pages = site_pages();
$l = is_array($in['link'] ?? null) ? $in['link'] : [];
$linkOn = !empty($l['enabled']);
$linkLabel = $clean($l['label'] ?? '');
$type = ($l['target_type'] ?? '') === 'custom' ? 'custom' : 'page';
$pageKey = (string)($l['page_key'] ?? '');
$url = trim((string)($l['url'] ?? ''));
if (mb_strlen($linkLabel) > 60) {
    $errors['link_label'] = 'Must be 60 characters or fewer.';
}
if ($linkOn) {
    if ($linkLabel === '') {
        $errors['link_label'] = 'Button text is required while the button is on.';
    }
    if ($type === 'page' && !isset($pages[$pageKey])) {
        $errors['link_target'] = 'Choose a page.';
    }
    if ($type === 'custom' && ($url === '' || mb_strlen($url) > 300 || !valid_footer_url($url))) {
        $errors['link_target'] = 'Enter a full web address starting with https:// (or a path like /about).';
    }
}

// Background image
$current = load_job_settings();
$bg = $current['bg_image'];
$newlySaved = [];
$toDelete = [];
if (!empty($_FILES['bg_image']['name'])) {
    try {
        $new = save_uploaded_image($_FILES['bg_image'], 'jobs', 'Background image');
        $newlySaved[] = $new;
        if ($bg) {
            $toDelete[] = $bg;
        }
        $bg = $new;
    } catch (InvalidArgumentException $e) {
        $errors['bg_image'] = $e->getMessage();
    }
} elseif (!empty($in['remove_bg']) && $bg) {
    $toDelete[] = $bg;
    $bg = null;
}

// Cards
$posted = is_array($in['cards'] ?? null) ? array_values($in['cards']) : [];
if (count($posted) > JOBS_MAX_CARDS) {
    json_error('Too many cards.', 422);
}
$icons = job_icon_keys();
$cards = [];
foreach ($posted as $i => $p) {
    $p = is_array($p) ? $p : [];
    $title = $clean($p['title'] ?? '');
    $desc = $clean($p['description'] ?? '');
    $icon = (string)($p['icon'] ?? '');
    if ($title === '') {
        $errors["card_{$i}_title"] = 'Title is required.';
    } elseif (mb_strlen($title) > 100) {
        $errors["card_{$i}_title"] = 'Must be 100 characters or fewer.';
    }
    if (mb_strlen($desc) > 250) {
        $errors["card_{$i}_description"] = 'Must be 250 characters or fewer.';
    }
    if (!in_array($icon, $icons, true)) {
        $errors["card_{$i}_icon"] = 'Choose an icon.';
    }
    $cards[] = ['icon' => $icon, 'title' => $title, 'description' => $desc, 'visible' => !empty($p['visible']) ? 1 : 0];
}

if ($errors) {
    foreach ($newlySaved as $p) {
        delete_media_file($p);
    }
    json_error('Please fix the highlighted fields.', 422, ['errors' => $errors]);
}

$n = fn($x) => $x !== '' ? $x : null;
$pdo = db();
$pdo->beginTransaction();
try {
    $pdo->prepare('UPDATE job_categories_settings SET heading=?, paragraph=?, btn_enabled=?, btn_label=?, btn_type=?, btn_page_key=?, btn_url=?, bg_image=?, initial_count=?, more_label=?, less_label=? WHERE id = 1')
        ->execute([$heading, $n($paragraph), (int)$linkOn, $n($linkLabel), $type, $type === 'page' && isset($pages[$pageKey]) ? $pageKey : null, $type === 'custom' ? $url : null, $bg, $initial, $moreLabel, $lessLabel]);
    $pdo->exec('DELETE FROM job_categories');
    $ins = $pdo->prepare('INSERT INTO job_categories (icon, title, description, visible, sort_order) VALUES (?,?,?,?,?)');
    foreach ($cards as $i => $c) {
        $ins->execute([$c['icon'], $c['title'], $n($c['description']), $c['visible'], $i + 1]);
    }
    $pdo->commit();
} catch (Throwable $e) {
    $pdo->rollBack();
    foreach ($newlySaved as $p) {
        delete_media_file($p);
    }
    throw $e;
}
foreach ($toDelete as $p) {
    delete_media_file($p);
}

json_response(['success' => true, 'message' => 'Job categories saved', 'section' => load_job_settings(), 'cards' => load_job_cards()]);
