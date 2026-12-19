<?php
// multipart/form-data: "data" (JSON: texts, countries [{key,name,visible}], cards [{icon,tag,title,description,btn_label,visible,countries:[key]}], remove_bg) + bg_image file.
// Countries and cards are rewritten as a whole; cards point at countries through the keys sent in the same request.
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/job_opps.php';
require_once __DIR__ . '/../../includes/upload.php';
require_page_access('overseas_jobs', 'edit');
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_error('Method not allowed', 405);
}

$in = json_decode((string)($_POST['data'] ?? ''), true);
$in = is_array($in) ? $in : [];
$clean = fn($v) => trim(preg_replace('/\p{C}+/u', '', (string)$v) ?? '');
$errors = [];

$texts = ['heading' => 200, 'subtitle' => 300, 'count_label' => 80, 'all_label' => 40, 'empty_text' => 150, 'more_label' => 40, 'less_label' => 40];
$t = [];
foreach ($texts as $k => $max) {
    $t[$k] = $clean($in[$k] ?? '');
    if (mb_strlen($t[$k]) > $max) {
        $errors[$k] = "Must be $max characters or fewer.";
    }
}
foreach (['heading', 'all_label', 'more_label', 'less_label'] as $k) {
    if ($t[$k] === '') {
        $errors[$k] = 'Required.';
    }
}
$initial = (int)($in['initial_count'] ?? 0);
if ($initial < 1 || $initial > 24) {
    $errors['initial_count'] = 'Enter a number from 1 to 24.';
}

// Background image
$current = load_opps_settings();
$bg = $current['bg_image'];
$newlySaved = [];
$toDelete = [];
if (!empty($_FILES['bg_image']['name'])) {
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

// Countries
$postedC = is_array($in['countries'] ?? null) ? array_values($in['countries']) : [];
if (count($postedC) > JOB_OPPS_MAX_COUNTRIES) {
    json_error('Too many countries.', 422);
}
$countries = [];
$keys = [];
foreach ($postedC as $i => $p) {
    $p = is_array($p) ? $p : [];
    $name = $clean($p['name'] ?? '');
    $key = (string)($p['key'] ?? '');
    if ($name === '') {
        $errors["country_{$i}_name"] = 'Country name is required.';
    } elseif (mb_strlen($name) > 80) {
        $errors["country_{$i}_name"] = 'Must be 80 characters or fewer.';
    }
    $keys[$key] = true;
    $countries[] = ['key' => $key, 'name' => $name, 'visible' => !empty($p['visible']) ? 1 : 0];
}

// Cards
$postedK = is_array($in['cards'] ?? null) ? array_values($in['cards']) : [];
if (count($postedK) > JOB_OPPS_MAX_CARDS) {
    json_error('Too many cards.', 422);
}
$icons = job_icon_keys();
$cards = [];
foreach ($postedK as $i => $p) {
    $p = is_array($p) ? $p : [];
    $c = [
        'icon' => (string)($p['icon'] ?? ''), 'tag' => $clean($p['tag'] ?? ''), 'title' => $clean($p['title'] ?? ''),
        'description' => $clean($p['description'] ?? ''), 'btn_label' => $clean($p['btn_label'] ?? ''), 'visible' => !empty($p['visible']) ? 1 : 0,
        'countries' => array_values(array_unique(array_filter(array_map('strval', is_array($p['countries'] ?? null) ? $p['countries'] : []), fn($k) => isset($keys[$k])))),
    ];
    if ($c['title'] === '') {
        $errors["card_{$i}_title"] = 'Title is required.';
    }
    foreach (['tag' => 40, 'title' => 100, 'description' => 300, 'btn_label' => 60] as $f => $max) {
        if (mb_strlen($c[$f]) > $max) {
            $errors["card_{$i}_$f"] = "Must be $max characters or fewer.";
        }
    }
    if (!in_array($c['icon'], $icons, true)) {
        $errors["card_{$i}_icon"] = 'Choose an icon.';
    }
    $cards[] = $c;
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
    $pdo->prepare('UPDATE job_opps_settings SET heading=?, subtitle=?, count_label=?, all_label=?, empty_text=?, bg_image=?, initial_count=?, more_label=?, less_label=? WHERE id = 1')
        ->execute([$t['heading'], $n($t['subtitle']), $n($t['count_label']), $t['all_label'], $n($t['empty_text']), $bg, $initial, $t['more_label'], $t['less_label']]);
    $pdo->exec('DELETE FROM job_opps_card_countries');
    $pdo->exec('DELETE FROM job_opps_cards');
    $pdo->exec('DELETE FROM job_opps_countries');
    $insC = $pdo->prepare('INSERT INTO job_opps_countries (name, visible, sort_order) VALUES (?,?,?)');
    $idOf = [];
    foreach ($countries as $i => $c) {
        $insC->execute([$c['name'], $c['visible'], $i + 1]);
        $idOf[$c['key']] = (int)$pdo->lastInsertId();
    }
    $insK = $pdo->prepare('INSERT INTO job_opps_cards (icon, tag, title, description, btn_label, visible, sort_order) VALUES (?,?,?,?,?,?,?)');
    $insP = $pdo->prepare('INSERT INTO job_opps_card_countries (card_id, country_id, position) VALUES (?,?,?)');
    foreach ($cards as $i => $c) {
        $insK->execute([$c['icon'], $n($c['tag']), $c['title'], $n($c['description']), $n($c['btn_label']), $c['visible'], $i + 1]);
        $cid = (int)$pdo->lastInsertId();
        foreach ($c['countries'] as $pos => $key) {
            $insP->execute([$cid, $idOf[$key], $pos + 1]);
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

json_response(['success' => true, 'message' => 'Job opportunities saved', 'section' => load_opps_settings(), 'countries' => load_opps_countries(), 'cards' => load_opps_cards()]);
