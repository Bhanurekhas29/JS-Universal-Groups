<?php
// multipart/form-data: "data" (JSON) + bg_image file. "part" says what is saved:
//   section (default): heading, subtitle, initial_count, more/less labels, steps [{icon,title,description,visible}], remove_bg + bg_image
//   notice: notice_enabled, notice_label, notice_text (the Important Notice tab)
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/support_steps.php';
require_once __DIR__ . '/../../includes/upload.php';
require_page_access('overseas_jobs', 'edit');
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_error('Method not allowed', 405);
}

$in = json_decode((string)($_POST['data'] ?? ''), true);
$in = is_array($in) ? $in : [];
$clean = fn($v) => trim(preg_replace('/\p{C}+/u', '', (string)$v) ?? '');
$errors = [];
$part = ($in['part'] ?? 'section') === 'notice' ? 'notice' : 'section';
$isNotice = $part === 'notice';

$texts = $isNotice ? ['notice_label' => 60, 'notice_text' => 500] : ['heading' => 200, 'subtitle' => 300, 'more_label' => 40, 'less_label' => 40];
$t = [];
foreach ($texts as $k => $max) {
    $t[$k] = $clean($in[$k] ?? '');
    if (mb_strlen($t[$k]) > $max) {
        $errors[$k] = "Must be $max characters or fewer.";
    }
}
foreach ($isNotice ? [] : ['heading', 'more_label', 'less_label'] as $k) {
    if ($t[$k] === '') {
        $errors[$k] = 'Required.';
    }
}
$noticeOn = !empty($in['notice_enabled']) ? 1 : 0;
if ($isNotice && $noticeOn && $t['notice_text'] === '') {
    $errors['notice_text'] = 'Enter the notice text, or switch the notice off.';
}
$initial = (int)($in['initial_count'] ?? 0);
if (!$isNotice && ($initial < 1 || $initial > 24)) {
    $errors['initial_count'] = 'Enter a number from 1 to 24.';
}

// Background image
$current = load_support_settings();
$bg = $current['bg_image'];
$newlySaved = [];
$toDelete = [];
if ($isNotice) {
    // nothing to do for the background in this part
} elseif (!empty($_FILES['bg_image']['name'])) {
    try {
        $new = save_uploaded_image($_FILES['bg_image'], 'overseas', 'Background image');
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

// Step cards
$posted = !$isNotice && is_array($in['steps'] ?? null) ? array_values($in['steps']) : [];
if (count($posted) > SUPPORT_MAX_STEPS) {
    json_error('Too many cards.', 422);
}
$icons = job_icon_keys();
$steps = [];
foreach ($posted as $i => $p) {
    $p = is_array($p) ? $p : [];
    $c = ['icon' => (string)($p['icon'] ?? ''), 'title' => $clean($p['title'] ?? ''), 'description' => $clean($p['description'] ?? ''), 'visible' => !empty($p['visible']) ? 1 : 0];
    if ($c['title'] === '') {
        $errors["step_{$i}_title"] = 'Title is required.';
    }
    foreach (['title' => 100, 'description' => 300] as $f => $max) {
        if (mb_strlen($c[$f]) > $max) {
            $errors["step_{$i}_$f"] = "Must be $max characters or fewer.";
        }
    }
    if (!in_array($c['icon'], $icons, true)) {
        $errors["step_{$i}_icon"] = 'Choose an icon.';
    }
    $steps[] = $c;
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
    if ($isNotice) {
        $pdo->prepare('UPDATE support_settings SET notice_enabled=?, notice_label=?, notice_text=? WHERE id = 1')->execute([$noticeOn, $n($t['notice_label']), $n($t['notice_text'])]);
    } else {
        $pdo->prepare('UPDATE support_settings SET heading=?, subtitle=?, bg_image=?, initial_count=?, more_label=?, less_label=? WHERE id = 1')
            ->execute([$t['heading'], $n($t['subtitle']), $bg, $initial, $t['more_label'], $t['less_label']]);
        $pdo->exec('DELETE FROM support_steps');
        $ins = $pdo->prepare('INSERT INTO support_steps (icon, title, description, visible, sort_order) VALUES (?,?,?,?,?)');
        foreach ($steps as $i => $c) {
            $ins->execute([$c['icon'], $c['title'], $n($c['description']), $c['visible'], $i + 1]);
        }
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

json_response(['success' => true, 'message' => $isNotice ? 'Important notice saved' : 'Support process saved', 'section' => load_support_settings(), 'steps' => load_support_steps()]);
