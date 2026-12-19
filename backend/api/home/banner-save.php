<?php
// JSON: heading, highlight, paragraph, dubai {enabled,label}, india {enabled,label}, form {enabled,label,target_type,page_key,url}.
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/contact_banner.php';
require_page_access('home', 'edit');
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_error('Method not allowed', 405);
}

$in = json_input();
$clean = fn($v) => trim(preg_replace('/\p{C}+/u', '', (string)$v) ?? '');
$errors = [];

$heading = $clean($in['heading'] ?? '');
$highlight = $clean($in['highlight'] ?? '');
$paragraph = $clean($in['paragraph'] ?? '');
if ($heading === '') {
    $errors['heading'] = 'Heading is required.';
} elseif (mb_strlen($heading) > 200) {
    $errors['heading'] = 'Must be 200 characters or fewer.';
}
if ($highlight !== '' && mb_strpos($heading, $highlight) === false) {
    $errors['highlight'] = 'Must be words that appear in the heading.';
}
if (mb_strlen($paragraph) > 400) {
    $errors['paragraph'] = 'Must be 400 characters or fewer.';
}

$btn = function (string $key) use ($in, $clean, &$errors) {
    $b = is_array($in[$key] ?? null) ? $in[$key] : [];
    $on = !empty($b['enabled']);
    $label = $clean($b['label'] ?? '');
    if (mb_strlen($label) > 40) {
        $errors["{$key}_label"] = 'Must be 40 characters or fewer.';
    } elseif ($on && $label === '') {
        $errors["{$key}_label"] = 'Button text is required while the button is on.';
    }
    return [$on, $label, $b];
};
[$dOn, $dLabel] = $btn('dubai');
[$iOn, $iLabel] = $btn('india');
[$fOn, $fLabel, $f] = $btn('form');

$pages = site_pages();
$type = ($f['target_type'] ?? '') === 'custom' ? 'custom' : 'page';
$pageKey = (string)($f['page_key'] ?? '');
$url = trim((string)($f['url'] ?? ''));
if ($fOn) {
    if ($type === 'page' && !isset($pages[$pageKey])) {
        $errors['form_target'] = 'Choose a page.';
    }
    if ($type === 'custom' && ($url === '' || mb_strlen($url) > 300 || !valid_footer_url($url))) {
        $errors['form_target'] = 'Enter a full web address starting with https:// (or a path like /about).';
    }
}

if ($errors) {
    json_error('Please fix the highlighted fields.', 422, ['errors' => $errors]);
}

$n = fn($x) => $x !== '' ? $x : null;
db()->prepare('UPDATE contact_banner_settings SET heading=?, highlight=?, paragraph=?, dubai_enabled=?, dubai_label=?, india_enabled=?, india_label=?, form_enabled=?, form_label=?, form_type=?, form_page_key=?, form_url=? WHERE id = 1')
    ->execute([$heading, $n($highlight), $n($paragraph), (int)$dOn, $n($dLabel), (int)$iOn, $n($iLabel), (int)$fOn, $n($fLabel), $type, $type === 'page' && isset($pages[$pageKey]) ? $pageKey : null, $type === 'custom' ? $url : null]);

json_response(['success' => true, 'message' => 'Contact banner saved', 'banner' => load_banner()]);
