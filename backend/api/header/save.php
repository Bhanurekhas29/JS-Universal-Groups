<?php
// Saves the whole Header form: strip, WhatsApp desks, button and the menu links (label, visibility, order).
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/header_settings.php';
require_page_access('header', 'edit');
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_error('Method not allowed', 405);
}

$in = json_input();
$s = fn($k) => trim(preg_replace('/\p{C}+/u', '', (string)($in[$k] ?? '')) ?? '');
$v = [
    'strip_text'       => $s('strip_text'),
    'strip_email'      => $s('strip_email'),
    'dubai_label'      => $s('dubai_label'),
    'dubai_desk_name'  => $s('dubai_desk_name'),
    'dubai_number'     => $s('dubai_number'),
    'india_label'      => $s('india_label'),
    'india_desk_name'  => $s('india_desk_name'),
    'india_number'     => $s('india_number'),
    'button_label'     => $s('button_label'),
    'desk_menu_title'  => $s('desk_menu_title'),
    'whatsapp_message' => $s('whatsapp_message'),
];
$showStrip = !empty($in['show_strip']);
$buttonOn  = !empty($in['button_enabled']);

$max = ['strip_text' => 150, 'strip_email' => 150, 'dubai_label' => 40, 'dubai_desk_name' => 80, 'dubai_number' => 30,
        'india_label' => 40, 'india_desk_name' => 80, 'india_number' => 30, 'button_label' => 40, 'desk_menu_title' => 60, 'whatsapp_message' => 300];
$errors = [];
foreach ($max as $k => $limit) {
    if (mb_strlen($v[$k]) > $limit) {
        $errors[$k] = "Must be $limit characters or fewer.";
    }
}
if ($v['strip_email'] !== '' && !filter_var($v['strip_email'], FILTER_VALIDATE_EMAIL)) {
    $errors['strip_email'] = 'Enter a valid email address.';
}
foreach (['dubai_number', 'india_number'] as $k) {
    if ($v[$k] !== '') {
        $d = phone_digits($v[$k]);
        if (!preg_match('/^[+\d\s().-]+$/', $v[$k]) || strlen($d) < 10 || strlen($d) > 15) {
            $errors[$k] = 'Enter a number with 10 to 15 digits, for example +971 54 206 8668.';
        }
    }
}
// A desk shown in the menu needs a number
foreach (['dubai', 'india'] as $desk) {
    if ($v[$desk . '_label'] !== '' && $v[$desk . '_number'] === '' && !isset($errors[$desk . '_number'])) {
        $errors[$desk . '_number'] = 'Add a number, or clear the name to remove this desk.';
    }
}
if ($buttonOn) {
    if ($v['button_label'] === '') {
        $errors['button_label'] = 'Button label is required while the button is on.';
    }
    if ($v['dubai_number'] === '' && $v['india_number'] === '') {
        $errors['dubai_number'] = 'Add at least one desk number for the button.';
    }
}

// Menu links
$links = is_array($in['links'] ?? null) ? $in['links'] : [];
$clean = [];
$seen = [];
foreach ($links as $i => $l) {
    $key = (string)($l['page_key'] ?? '');
    if (!in_array($key, HEADER_LINK_KEYS, true) || isset($seen[$key])) {
        continue;
    }
    $seen[$key] = true;
    $label = trim(preg_replace('/\p{C}+/u', '', (string)($l['label'] ?? '')) ?? '');
    $visible = !empty($l['visible']);
    if ($label === '') {
        $errors["link_$key"] = 'Link name is required.';
    } elseif (mb_strlen($label) > 40) {
        $errors["link_$key"] = 'Link name must be 40 characters or fewer.';
    }
    $clean[] = ['page_key' => $key, 'label' => $label, 'visible' => $visible];
}
if (count($clean) !== count(HEADER_LINK_KEYS)) {
    json_error('The menu links are incomplete. Reload the page and try again.', 422);
}

if ($errors) {
    json_error('Please fix the highlighted fields.', 422, ['errors' => $errors]);
}

$n = fn($x) => $x !== '' ? $x : null;
$pdo = db();
$pdo->beginTransaction();
try {
    $pdo->prepare(
        'UPDATE header_settings SET show_strip=?, strip_text=?, strip_email=?, dubai_label=?, dubai_desk_name=?, dubai_number=?,
         india_label=?, india_desk_name=?, india_number=?, button_enabled=?, button_label=?, desk_menu_title=?, whatsapp_message=? WHERE id = 1'
    )->execute([
        (int)$showStrip, $n($v['strip_text']), $n($v['strip_email']), $n($v['dubai_label']), $n($v['dubai_desk_name']), $n($v['dubai_number']),
        $n($v['india_label']), $n($v['india_desk_name']), $n($v['india_number']), (int)$buttonOn, $n($v['button_label']), $n($v['desk_menu_title']), $n($v['whatsapp_message']),
    ]);
    $up = $pdo->prepare('INSERT INTO header_links (page_key, label, visible, sort_order) VALUES (?,?,?,?)
                         ON DUPLICATE KEY UPDATE label = VALUES(label), visible = VALUES(visible), sort_order = VALUES(sort_order)');
    foreach ($clean as $i => $l) {
        $up->execute([$l['page_key'], $l['label'], (int)$l['visible'], $i + 1]);
    }
    $pdo->commit();
} catch (Throwable $e) {
    $pdo->rollBack();
    throw $e;
}

json_response(['success' => true, 'message' => 'Header saved', 'header' => header_to_array(load_header()), 'links' => load_header_links()]);
