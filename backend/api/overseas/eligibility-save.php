<?php
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/overseas_extra.php';
require_page_access('overseas_jobs', 'edit');
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_error('Method not allowed', 405);
}
$in = json_input();
$sec = is_array($in['section'] ?? null) ? $in['section'] : [];
$list = is_array($in['cards'] ?? null) ? array_values($in['cards']) : [];
$icons = require __DIR__ . '/../../config/job_icons.php';
$errors = [];
$heading = oe_clean($sec['heading'] ?? '');
$sub = oe_clean($sec['subtitle'] ?? '');
if ($heading === '' || mb_strlen($heading) > 200) {
    $errors['heading'] = 'Heading is required (up to 200 characters).';
}
if (mb_strlen($sub) > 400) {
    $errors['subtitle'] = 'Must be 400 characters or fewer.';
}
if (count($list) > ELIGIBILITY_MAX) {
    json_error('You can add up to ' . ELIGIBILITY_MAX . ' cards.', 422);
}
$rows = [];
foreach ($list as $i => $c) {
    $c = is_array($c) ? $c : [];
    $t = oe_clean($c['title'] ?? '');
    $d = oe_clean($c['description'] ?? '');
    $ic = (string)($c['icon'] ?? '');
    if ($t === '' || mb_strlen($t) > 100) {
        $errors["card_{$i}_title"] = 'Title is required (up to 100 characters).';
    }
    if (mb_strlen($d) > 300) {
        $errors["card_{$i}_description"] = 'Must be 300 characters or fewer.';
    }
    if (!in_array($ic, $icons, true)) {
        $errors["card_{$i}_icon"] = 'Choose an icon.';
    }
    $rows[] = [$ic, $t, $d, !empty($c['visible']) ? 1 : 0, $i + 1];
}
if ($errors) {
    json_error('Please fix the highlighted fields.', 422, ['errors' => $errors]);
}
$pdo = db();
$pdo->beginTransaction();
try {
    $pdo->prepare('INSERT INTO eligibility_settings (id, visible, heading, subtitle) VALUES (1,?,?,?) ON DUPLICATE KEY UPDATE visible = VALUES(visible), heading = VALUES(heading), subtitle = VALUES(subtitle)')
        ->execute([!empty($sec['visible']) ? 1 : 0, $heading, $sub]);
    $pdo->exec('DELETE FROM eligibility_cards');
    $ins = $pdo->prepare('INSERT INTO eligibility_cards (icon, title, description, visible, sort_order) VALUES (?,?,?,?,?)');
    foreach ($rows as $r) {
        $ins->execute($r);
    }
    $pdo->commit();
} catch (Throwable $e) {
    $pdo->rollBack();
    throw $e;
}
[$s, $cards] = load_eligibility();
json_response(['success' => true, 'message' => 'Who Can Apply saved', 'section' => $s, 'cards' => $cards, 'max' => ELIGIBILITY_MAX]);
