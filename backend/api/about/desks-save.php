<?php
// JSON: initial_count, more_label, less_label, cards [{label,title,description,desk,visible}] (rewritten as a whole).
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/about_desks.php';
require_page_access('about', 'edit');
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_error('Method not allowed', 405);
}

$in = json_input();
$clean = fn($v) => trim(preg_replace('/\p{C}+/u', '', (string)$v) ?? '');
$errors = [];
$more = $clean($in['more_label'] ?? '');
$less = $clean($in['less_label'] ?? '');
foreach (['more_label' => $more, 'less_label' => $less] as $k => $v) {
    if ($v === '') {
        $errors[$k] = 'Required.';
    } elseif (mb_strlen($v) > 40) {
        $errors[$k] = 'Must be 40 characters or fewer.';
    }
}
$initial = (int)($in['initial_count'] ?? 0);
if ($initial < 1 || $initial > 24) {
    $errors['initial_count'] = 'Enter a number from 1 to 24.';
}

$posted = is_array($in['cards'] ?? null) ? array_values($in['cards']) : [];
if (count($posted) > ABOUT_DESKS_MAX) {
    json_error('Too many cards.', 422);
}
$cards = [];
foreach ($posted as $i => $p) {
    $p = is_array($p) ? $p : [];
    $c = ['label' => $clean($p['label'] ?? ''), 'title' => $clean($p['title'] ?? ''), 'description' => $clean($p['description'] ?? ''),
        'desk' => ($p['desk'] ?? '') === 'india' ? 'india' : 'dubai', 'visible' => !empty($p['visible']) ? 1 : 0];
    if ($c['title'] === '') {
        $errors["card_{$i}_title"] = 'Title is required.';
    }
    foreach (['label' => 80, 'title' => 120, 'description' => 300] as $f => $max) {
        if (mb_strlen($c[$f]) > $max) {
            $errors["card_{$i}_$f"] = "Must be $max characters or fewer.";
        }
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
    $pdo->prepare('UPDATE about_desks_settings SET initial_count=?, more_label=?, less_label=? WHERE id = 1')->execute([$initial, $more, $less]);
    $pdo->exec('DELETE FROM about_desks');
    $ins = $pdo->prepare('INSERT INTO about_desks (label, title, description, desk, visible, sort_order) VALUES (?,?,?,?,?,?)');
    foreach ($cards as $i => $c) {
        $ins->execute([$n($c['label']), $c['title'], $n($c['description']), $c['desk'], $c['visible'], $i + 1]);
    }
    $pdo->commit();
} catch (Throwable $e) {
    $pdo->rollBack();
    throw $e;
}
json_response(['success' => true, 'message' => 'Desk cards saved', 'section' => load_about_desks_settings(), 'cards' => load_about_desks()]);
