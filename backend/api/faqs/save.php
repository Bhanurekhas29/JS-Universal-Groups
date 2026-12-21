<?php
// Saves the FAQ sections of every page. Needs Edit; adding questions needs Add, removing needs Delete.
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/faqs.php';
$me = require_page_access('faqs', 'edit');
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_error('Method not allowed', 405);
}
$in = json_input();
$settingsIn = is_array($in['settings'] ?? null) ? $in['settings'] : [];
$itemsIn = is_array($in['items'] ?? null) ? $in['items'] : [];

[, $oldItems] = load_faqs();
$before = array_sum(array_map('count', $oldItems));
$after = 0;
foreach (FAQ_PAGES as $k => $_) {
    $after += count(is_array($itemsIn[$k] ?? null) ? $itemsIn[$k] : []);
}
if ($after > $before && !has_page_permission($me, 'faqs', 'add')) {
    json_error('You do not have permission to add questions.', 403);
}
if ($after < $before && !has_page_permission($me, 'faqs', 'delete')) {
    json_error('You do not have permission to delete questions.', 403);
}

$clean = fn($v) => trim(preg_replace('/[^\P{C}\n\t]+/u', '', str_replace(["\r\n", "\r"], "\n", (string)$v)) ?? '');
$errors = [];
$cfg = [];
$rows = [];
foreach (FAQ_PAGES as $k => $_) {
    $s = is_array($settingsIn[$k] ?? null) ? $settingsIn[$k] : [];
    $heading = $clean($s['heading'] ?? '');
    $more = $clean($s['more_label'] ?? '') ?: 'Show more';
    $less = $clean($s['less_label'] ?? '') ?: 'Show less';
    if ($heading === '' || mb_strlen($heading) > 150) {
        $errors["{$k}_heading"] = $heading === '' ? 'Heading is required.' : 'Must be 150 characters or fewer.';
    }
    $cfg[$k] = [$heading, !empty($s['visible']) ? 1 : 0, $more, $less];
    $list = is_array($itemsIn[$k] ?? null) ? array_values($itemsIn[$k]) : [];
    if (count($list) > FAQ_LIMIT) {
        json_error('You can add up to ' . FAQ_LIMIT . ' questions per page.', 422);
    }
    foreach ($list as $i => $r) {
        $r = is_array($r) ? $r : [];
        $q = $clean($r['question'] ?? '');
        $a = $clean($r['answer'] ?? '');
        if ($q === '') {
            $errors["{$k}_q{$i}"] = 'Question is required.';
        } elseif (mb_strlen($q) > 300) {
            $errors["{$k}_q{$i}"] = 'Must be 300 characters or fewer.';
        }
        if ($a === '') {
            $errors["{$k}_a{$i}"] = 'Answer is required.';
        } elseif (mb_strlen($a) > FAQ_ANSWER_MAX) {
            $errors["{$k}_a{$i}"] = 'Must be ' . FAQ_ANSWER_MAX . ' characters or fewer.';
        }
        $rows[] = [$k, $q, $a, !empty($r['visible']) ? 1 : 0, $i + 1];
    }
}
if ($errors) {
    json_error('Please fix the highlighted fields.', 422, ['errors' => $errors]);
}

$pdo = db();
$pdo->beginTransaction();
try {
    $up = $pdo->prepare('INSERT INTO faq_settings (page_key, heading, visible, more_label, less_label) VALUES (?,?,?,?,?)
        ON DUPLICATE KEY UPDATE heading = VALUES(heading), visible = VALUES(visible), more_label = VALUES(more_label), less_label = VALUES(less_label)');
    foreach ($cfg as $k => $c) {
        $up->execute([$k, $c[0], $c[1], $c[2], $c[3]]);
    }
    $pdo->exec('DELETE FROM faq_items');
    $ins = $pdo->prepare('INSERT INTO faq_items (page_key, question, answer, visible, sort_order) VALUES (?,?,?,?,?)');
    foreach ($rows as $r) {
        $ins->execute($r);
    }
    $pdo->commit();
} catch (Throwable $e) {
    $pdo->rollBack();
    throw $e;
}
[$settings, $items] = load_faqs();
json_response(['success' => true, 'message' => 'FAQs saved', 'settings' => $settings, 'items' => $items]);
