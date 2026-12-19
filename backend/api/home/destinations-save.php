<?php
// JSON: heading, paragraph, link {enabled,label,target_type,page_key,url}, cards [{country,roles,visible}].
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/target_destinations.php';
require_page_access('home', 'edit');
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_error('Method not allowed', 405);
}

$in = json_input();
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
        $errors['link_label'] = 'Link label is required while the link is on.';
    }
    if ($type === 'page' && !isset($pages[$pageKey])) {
        $errors['link_target'] = 'Choose a page.';
    }
    if ($type === 'custom' && ($url === '' || mb_strlen($url) > 300 || !valid_footer_url($url))) {
        $errors['link_target'] = 'Enter a full web address starting with https:// (or a path like /about).';
    }
}

$posted = is_array($in['cards'] ?? null) ? array_values($in['cards']) : [];
if (count($posted) > TARGET_DEST_MAX) {
    json_error('Too many cards.', 422);
}
$cards = [];
foreach ($posted as $i => $p) {
    $p = is_array($p) ? $p : [];
    $country = $clean($p['country'] ?? '');
    $roles = $clean($p['roles'] ?? '');
    if ($country === '') {
        $errors["card_{$i}_country"] = 'Country name is required.';
    } elseif (mb_strlen($country) > 80) {
        $errors["card_{$i}_country"] = 'Must be 80 characters or fewer.';
    }
    if (mb_strlen($roles) > 150) {
        $errors["card_{$i}_roles"] = 'Must be 150 characters or fewer.';
    }
    $cards[] = ['country' => $country, 'roles' => $roles, 'visible' => !empty($p['visible']) ? 1 : 0];
}

if ($errors) {
    json_error('Please fix the highlighted fields.', 422, ['errors' => $errors]);
}

$n = fn($x) => $x !== '' ? $x : null;
$pdo = db();
$pdo->beginTransaction();
try {
    $pdo->prepare('UPDATE target_destinations_settings SET heading=?, paragraph=?, link_enabled=?, link_label=?, link_type=?, link_page_key=?, link_url=?, initial_count=?, more_label=?, less_label=? WHERE id = 1')
        ->execute([$heading, $n($paragraph), (int)$linkOn, $n($linkLabel), $type, $type === 'page' && isset($pages[$pageKey]) ? $pageKey : null, $type === 'custom' ? $url : null, $initial, $moreLabel, $lessLabel]);
    $pdo->exec('DELETE FROM target_destinations');
    $ins = $pdo->prepare('INSERT INTO target_destinations (country, roles, visible, sort_order) VALUES (?,?,?,?)');
    foreach ($cards as $i => $c) {
        $ins->execute([$c['country'], $n($c['roles']), $c['visible'], $i + 1]);
    }
    $pdo->commit();
} catch (Throwable $e) {
    $pdo->rollBack();
    throw $e;
}

json_response(['success' => true, 'message' => 'Destinations saved', 'section' => load_target_settings(), 'cards' => load_target_cards()]);
