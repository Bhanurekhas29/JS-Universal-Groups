<?php
// JSON: heading, initial_count, more_label, less_label, cards [{icon,title,description,visible}] (rewritten as a whole).
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/about_eco.php';
require_once __DIR__ . '/../../includes/footer_settings.php';
require_page_access('about', 'edit');
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_error('Method not allowed', 405);
}

$in = json_input();
$clean = fn($v) => trim(preg_replace('/\p{C}+/u', '', (string)$v) ?? '');
$errors = [];
$t = [];
foreach (['heading' => 200, 'more_label' => 40, 'less_label' => 40] as $k => $max) {
    $t[$k] = $clean($in[$k] ?? '');
    if ($t[$k] === '') {
        $errors[$k] = 'Required.';
    } elseif (mb_strlen($t[$k]) > $max) {
        $errors[$k] = "Must be $max characters or fewer.";
    }
}
$initial = (int)($in['initial_count'] ?? 0);
if ($initial < 1 || $initial > 24) {
    $errors['initial_count'] = 'Enter a number from 1 to 24.';
}

$posted = is_array($in['cards'] ?? null) ? array_values($in['cards']) : [];
if (count($posted) > ABOUT_ECO_MAX) {
    json_error('Too many cards.', 422);
}
$icons = job_icon_keys();
$cards = [];
foreach ($posted as $i => $p) {
    $p = is_array($p) ? $p : [];
    $c = ['icon' => (string)($p['icon'] ?? ''), 'title' => $clean($p['title'] ?? ''), 'description' => $clean($p['description'] ?? ''), 'btn_label' => $clean($p['btn_label'] ?? ''), 'btn_page_key' => (string)($p['btn_page_key'] ?? ''), 'btn_url' => trim((string)($p['btn_url'] ?? '')), 'visible' => !empty($p['visible']) ? 1 : 0];
    if ($c['title'] === '') {
        $errors["card_{$i}_title"] = 'Title is required.';
    }
    if (!isset(site_pages()[$c['btn_page_key']])) {
        $c['btn_page_key'] = 'overseas_jobs';
    }
    if ($c['btn_url'] !== '' && (strlen($c['btn_url']) > 200 || !preg_match('#^(/[^\s]*|https?://[^\s]+)$#i', $c['btn_url']))) {
        $errors["card_{$i}_btn_url"] = 'Enter a link that starts with / or https://.';
    }
    foreach (['title' => 100, 'description' => 400, 'btn_label' => 60] as $f => $max) {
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
    json_error('Please fix the highlighted fields.', 422, ['errors' => $errors]);
}

$n = fn($x) => $x !== '' ? $x : null;
$pdo = db();
$pdo->beginTransaction();
try {
    $pdo->prepare('UPDATE about_eco_settings SET heading=?, initial_count=?, more_label=?, less_label=? WHERE id = 1')->execute([$t['heading'], $initial, $t['more_label'], $t['less_label']]);
    $pdo->exec('DELETE FROM about_eco_cards');
    $ins = $pdo->prepare('INSERT INTO about_eco_cards (icon, title, description, btn_label, btn_page_key, btn_url, visible, sort_order) VALUES (?,?,?,?,?,?,?,?)');
    foreach ($cards as $i => $c) {
        $ins->execute([$c['icon'], $c['title'], $n($c['description']), $n($c['btn_label']), $c['btn_page_key'], $n($c['btn_url']), $c['visible'], $i + 1]);
    }
    $pdo->commit();
} catch (Throwable $e) {
    $pdo->rollBack();
    throw $e;
}
json_response(['success' => true, 'message' => 'Ecosystem saved', 'section' => load_about_eco_settings(), 'cards' => load_about_eco_cards(), 'pages' => footer_page_options()]);
