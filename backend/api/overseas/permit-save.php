<?php
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/overseas_extra.php';
require_page_access('overseas_jobs', 'edit');
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_error('Method not allowed', 405);
}
$in = json_input();
$sec = is_array($in['section'] ?? null) ? $in['section'] : [];
$pin = is_array($in['points'] ?? null) ? $in['points'] : [];
$errors = [];
$f = [];
foreach (['heading' => 200, 'intro' => 800, 'help_title' => 100, 'decide_title' => 100, 'footnote' => 300] as $k => $max) {
    $f[$k] = oe_clean($sec[$k] ?? '');
    if (mb_strlen($f[$k]) > $max) {
        $errors[$k] = "Must be {$max} characters or fewer.";
    }
}
if ($f['heading'] === '') {
    $errors['heading'] = 'Heading is required.';
}
$rows = [];
foreach (['help', 'decide'] as $side) {
    $list = is_array($pin[$side] ?? null) ? array_values($pin[$side]) : [];
    if (count($list) > PERMIT_MAX) {
        json_error('You can add up to ' . PERMIT_MAX . ' points in each list.', 422);
    }
    foreach ($list as $i => $p) {
        $p = is_array($p) ? $p : [];
        $t = oe_clean($p['text'] ?? '');
        if ($t === '' || mb_strlen($t) > 200) {
            $errors["{$side}_{$i}"] = 'Text is required (up to 200 characters).';
        }
        $rows[] = [$side, $t, !empty($p['visible']) ? 1 : 0, $i + 1];
    }
}
if ($errors) {
    json_error('Please fix the highlighted fields.', 422, ['errors' => $errors]);
}
$pdo = db();
$pdo->beginTransaction();
try {
    $pdo->prepare('INSERT INTO permit_settings (id, visible, heading, intro, help_title, decide_title, footnote) VALUES (1,?,?,?,?,?,?)
        ON DUPLICATE KEY UPDATE visible = VALUES(visible), heading = VALUES(heading), intro = VALUES(intro), help_title = VALUES(help_title), decide_title = VALUES(decide_title), footnote = VALUES(footnote)')
        ->execute([!empty($sec['visible']) ? 1 : 0, $f['heading'], $f['intro'], $f['help_title'], $f['decide_title'], $f['footnote']]);
    $pdo->exec('DELETE FROM permit_points');
    $ins = $pdo->prepare('INSERT INTO permit_points (side, text, visible, sort_order) VALUES (?,?,?,?)');
    foreach ($rows as $r) {
        $ins->execute($r);
    }
    $pdo->commit();
} catch (Throwable $e) {
    $pdo->rollBack();
    throw $e;
}
[$s, $pts] = load_permit();
json_response(['success' => true, 'message' => 'Work Permit Support saved', 'section' => $s, 'points' => $pts, 'max' => PERMIT_MAX]);
