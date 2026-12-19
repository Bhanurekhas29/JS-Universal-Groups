<?php
// Public: everything the Overseas Jobs hero needs (no login). WhatsApp buttons use the Header desk numbers and message;
// a button is left out when its desk has no number.
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/overseas_hero.php';

$h = load_overseas_hero();
$d = banner_desks();
$buttons = [];
foreach (['dubai' => 'teal', 'india' => 'gold'] as $key => $tone) {
    if ($h[$key]['enabled'] && $h[$key]['label'] !== '' && $d[$key]['digits'] !== '') {
        $q = $d['message'] !== '' ? '?text=' . rawurlencode($d['message']) : '';
        $buttons[] = ['tone' => $tone, 'label' => $h[$key]['label'], 'href' => 'https://wa.me/' . $d[$key]['digits'] . $q];
    }
}
json_response([
    'success' => true, 'pill' => $h['pill'], 'heading' => $h['heading'], 'paragraph' => $h['paragraph'], 'buttons' => $buttons,
    'images' => array_values(array_filter($h['images'], fn($i) => $i['path'])),
]);
