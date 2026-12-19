<?php
// Public: everything the website header needs (no login). Desks without a number are left out.
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/header_settings.php';

$h = header_to_array(load_header());

$desks = [];
foreach (['dubai', 'india'] as $d) {
    $digits = phone_digits($h[$d . '_number']);
    if ($digits !== '' && $h[$d . '_label'] !== '') {
        $desks[] = ['key' => $d, 'label' => $h[$d . '_label'], 'name' => $h[$d . '_desk_name'] ?: $h[$d . '_label'], 'number' => $h[$d . '_number'], 'digits' => $digits];
    }
}

json_response([
    'success' => true,
    'strip'   => ['show' => $h['show_strip'], 'text' => $h['strip_text'], 'email' => $h['strip_email']],
    'desks'   => $desks,
    'button'  => ['enabled' => $h['button_enabled'] && count($desks) > 0, 'label' => $h['button_label'], 'menu_title' => $h['desk_menu_title'], 'message' => $h['whatsapp_message']],
    'links'   => array_values(array_filter(load_header_links(), fn($l) => $l['visible'])),
]);
