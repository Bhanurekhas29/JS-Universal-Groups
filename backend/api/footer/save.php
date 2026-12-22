<?php
// Saves the whole Footer form: texts and the four lists (badges, quick links, destinations, legal links).
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/header_settings.php';
require_once __DIR__ . '/../../includes/footer_settings.php';
require_page_access('footer', 'edit');
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_error('Method not allowed', 405);
}

$in = json_input();
$clean = fn($v) => trim(preg_replace('/\p{C}+/u', '', (string)$v) ?? '');
$errors = [];

$text = [];
foreach (FOOTER_TEXT_MAX as $k => $max) {
    $text[$k] = $clean($in[$k] ?? '');
    if (mb_strlen($text[$k]) > $max) {
        $errors[$k] = "Must be $max characters or fewer.";
    }
}

$social = [];
foreach (FOOTER_SOCIAL as $k => $name) {
    $u = trim((string)($in['social_' . $k] ?? ''));
    if ($u !== '' && (mb_strlen($u) > 300 || !preg_match('#^https?://#i', $u) || !filter_var($u, FILTER_VALIDATE_URL))) {
        $errors['social_' . $k] = "Enter the full $name link starting with https://";
    }
    $social[$k] = $u;
}

$pages = site_pages();
$items = [];
$lists = is_array($in['items'] ?? null) ? $in['items'] : [];

foreach (['badge' => 'badge', 'quick' => 'quick', 'destination' => 'destination', 'legal' => 'legal'] as $kind => $_) {
    $rows = is_array($lists[$kind] ?? null) ? array_values($lists[$kind]) : [];
    if (count($rows) > FOOTER_LIMITS[$kind]) {
        json_error('Too many items in one list.', 422);
    }
    foreach ($rows as $i => $r) {
        $r = is_array($r) ? $r : [];
        $ek = "{$kind}_$i";
        $label = $clean($r['label'] ?? '');
        if ($label === '') {
            $errors[$ek] = $kind === 'destination' ? 'Country name is required.' : 'Name is required.';
        } elseif (mb_strlen($label) > 80) {
            $errors[$ek] = 'Must be 80 characters or fewer.';
        }
        $row = ['kind' => $kind, 'label' => $label, 'tone' => null, 'target_type' => null, 'page_key' => null, 'url' => null, 'visible' => 1];
        if ($kind === 'badge') {
            $row['tone'] = ($r['tone'] ?? '') === 'blue' ? 'blue' : 'gold';
        }
        if ($kind === 'quick' || $kind === 'legal') {
            $type = ($r['target_type'] ?? '') === 'custom' ? 'custom' : 'page';
            $row['target_type'] = $type;
            if ($type === 'page') {
                $pk = (string)($r['page_key'] ?? '');
                if (!isset($pages[$pk])) {
                    $errors[$ek . '_target'] = 'Choose a page.';
                }
                $row['page_key'] = $pk;
            } else {
                $u = trim((string)($r['url'] ?? ''));
                if ($u === '' || mb_strlen($u) > 300 || !valid_footer_url($u)) {
                    $errors[$ek . '_target'] = 'Enter a full web address starting with https:// (or a path like /about).';
                }
                $row['url'] = $u;
            }
            $row['visible'] = !empty($r['visible']) ? 1 : 0;
        }
        if ($kind === 'badge') {
            $row['visible'] = !empty($r['visible']) ? 1 : 0;
        }
        $items[] = $row;
    }
}

if ($errors) {
    json_error('Please fix the highlighted fields.', 422, ['errors' => $errors]);
}

$n = fn($x) => $x !== '' ? $x : null;
$pdo = db();
$pdo->beginTransaction();
try {
    $pdo->prepare(
        'UPDATE footer_settings SET description=?, quick_links_title=?, destinations_title=?, offices_title=?, first_office_text=?, second_office_text=?, hours_text=?, copyright_text=?, social_youtube=?, social_facebook=?, social_instagram=?, social_twitter=?, social_linkedin=?, social_google=? WHERE id = 1'
    )->execute([$n($text['description']), $n($text['quick_links_title']), $n($text['destinations_title']), $n($text['offices_title']),
                $n($text['first_office_text']), $n($text['second_office_text']), $n($text['hours_text']), $n($text['copyright_text']),
                $n($social['youtube']), $n($social['facebook']), $n($social['instagram']), $n($social['twitter']), $n($social['linkedin']), $n($social['google'])]);
    $pdo->exec('DELETE FROM footer_items');
    $ins = $pdo->prepare('INSERT INTO footer_items (kind, label, tone, target_type, page_key, url, visible, sort_order) VALUES (?,?,?,?,?,?,?,?)');
    $order = [];
    foreach ($items as $r) {
        $order[$r['kind']] = ($order[$r['kind']] ?? 0) + 1;
        $ins->execute([$r['kind'], $r['label'], $r['tone'], $r['target_type'], $r['page_key'], $r['url'], $r['visible'], $order[$r['kind']]]);
    }
    $pdo->commit();
} catch (Throwable $e) {
    $pdo->rollBack();
    throw $e;
}

json_response(['success' => true, 'message' => 'Footer saved', 'footer' => load_footer(), 'items' => load_footer_items()]);
