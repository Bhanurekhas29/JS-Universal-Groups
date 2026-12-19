<?php
// Public: everything the website footer needs (no login). Offices (numbers, email) come from the Header settings.
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/header_settings.php';
require_once __DIR__ . '/../../includes/footer_settings.php';

$f = load_footer();
$items = load_footer_items();
$h = header_to_array(load_header());

$links = function (array $list) {
    $out = [];
    foreach ($list as $it) {
        if (!$it['visible']) {
            continue;
        }
        $href = footer_href($it);
        if ($href) {
            $out[] = ['label' => $it['label'], 'href' => $href, 'external' => $it['target_type'] === 'custom' && preg_match('#^https?://#i', $href) === 1];
        }
    }
    return $out;
};

$offices = [];
foreach ([['dubai', 'first_office_text'], ['india', 'second_office_text']] as [$d, $textKey]) {
    $digits = phone_digits($h[$d . '_number']);
    if ($digits !== '') {
        $offices[] = ['text' => $f[$textKey] ?: $h[$d . '_label'], 'number' => $h[$d . '_number'], 'digits' => $digits];
    }
}

// Only icons whose link has been entered
$social = [];
foreach (FOOTER_SOCIAL as $k => $name) {
    if ($f['social_' . $k] !== '') {
        $social[] = ['key' => $k, 'label' => $name, 'href' => $f['social_' . $k]];
    }
}

json_response([
    'success'      => true,
    'social'       => $social,
    'description'  => $f['description'],
    'badges'       => array_values(array_map(fn($b) => ['label' => $b['label'], 'tone' => $b['tone']], array_filter($items['badge'], fn($b) => $b['visible']))),
    'quick'        => ['title' => $f['quick_links_title'], 'links' => $links($items['quick'])],
    'destinations' => ['title' => $f['destinations_title'], 'names' => array_map(fn($d) => $d['label'], $items['destination'])],
    'offices'      => ['title' => $f['offices_title'], 'items' => $offices, 'email' => $h['strip_email'], 'hours' => $f['hours_text'], 'message' => $h['whatsapp_message']],
    'copyright'    => $f['copyright_text'],
    'legal'        => $links($items['legal']),
]);
