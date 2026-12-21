<?php
// Saves the whole Floating Icons list. Needs Edit; more icons than before needs Add, fewer needs Delete.
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/floating_icons.php';
$me = require_page_access('floating_icons', 'edit');
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_error('Method not allowed', 405);
}
$in = json_input();
$rows = is_array($in['items'] ?? null) ? array_values($in['items']) : [];
if (count($rows) > FLOATING_LIMIT) {
    json_error('You can have up to ' . FLOATING_LIMIT . ' floating icons.', 422);
}

$before = (int)db()->query('SELECT COUNT(*) FROM floating_icons')->fetchColumn();
if (count($rows) > $before && !has_page_permission($me, 'floating_icons', 'add')) {
    json_error('You do not have permission to add floating icons.', 403);
}
if (count($rows) < $before && !has_page_permission($me, 'floating_icons', 'delete')) {
    json_error('You do not have permission to delete floating icons.', 403);
}

$clean = fn($v) => trim(preg_replace('/\p{C}+/u', '', (string)$v) ?? '');
$errors = [];
$items = [];
foreach ($rows as $i => $r) {
    $r = is_array($r) ? $r : [];
    $type = (string)($r['type'] ?? '');
    $label = $clean($r['label'] ?? '');
    $desk = ($r['desk'] ?? '') === 'india' ? 'india' : 'dubai';
    $msg = $clean($r['message'] ?? '');
    if (!isset(FLOATING_TYPES[$type])) {
        $errors["icon_{$i}_type"] = 'Choose an icon type.';
    }
    if ($label === '') {
        $errors["icon_$i"] = 'Name is required.';
    } elseif (mb_strlen($label) > 40) {
        $errors["icon_$i"] = 'Must be 40 characters or fewer.';
    }
    if (mb_strlen($msg) > 300) {
        $errors["icon_{$i}_message"] = 'Must be 300 characters or fewer.';
    }
    $items[] = [$type, $label, $desk, $type === 'whatsapp' && $msg !== '' ? $msg : null, !empty($r['visible']) ? 1 : 0];
}
if ($errors) {
    json_error('Please fix the highlighted fields.', 422, ['errors' => $errors]);
}

$pdo = db();
$pdo->beginTransaction();
try {
    $pdo->exec('DELETE FROM floating_icons');
    $ins = $pdo->prepare('INSERT INTO floating_icons (icon_type, label, desk, message, visible, sort_order) VALUES (?,?,?,?,?,?)');
    foreach ($items as $n => $it) {
        $ins->execute([...$it, $n + 1]);
    }
    $pdo->commit();
} catch (Throwable $e) {
    $pdo->rollBack();
    throw $e;
}
json_response(['success' => true, 'message' => 'Floating icons saved', 'items' => load_floating_icons()]);
