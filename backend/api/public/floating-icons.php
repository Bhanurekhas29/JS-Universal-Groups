<?php
// Public: the floating icons with ready-to-use links. Icons whose number or email is missing are left out.
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/floating_icons.php';

$h = header_to_array(load_header());
$out = [];
foreach (load_floating_icons() as $ic) {
    if (!$ic['visible']) {
        continue;
    }
    $digits = phone_digits($h[$ic['desk'] . '_number']);
    if ($ic['type'] === 'whatsapp' && $digits !== '') {
        $text = $ic['message'] !== '' ? $ic['message'] : $h['whatsapp_message'];
        $href = 'https://wa.me/' . $digits . ($text !== '' ? '?text=' . rawurlencode($text) : '');
    } elseif ($ic['type'] === 'call' && $digits !== '') {
        $href = 'tel:+' . $digits;
    } elseif ($ic['type'] === 'email' && $h['strip_email'] !== '') {
        $href = 'mailto:' . $h['strip_email'];
    } else {
        continue;
    }
    $out[] = ['type' => $ic['type'], 'label' => $ic['label'], 'href' => $href];
}
json_response(['success' => true, 'items' => $out]);
