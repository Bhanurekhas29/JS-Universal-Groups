<?php
// Public: everything the Home "Contact Banner" needs (no login). WhatsApp buttons use the Header desk numbers and message;
// a WhatsApp button is left out when its desk has no number.
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/contact_banner.php';

$b = load_banner();
$d = banner_desks();
$buttons = [];
foreach (['dubai' => 'teal', 'india' => 'gold'] as $key => $tone) {
    if ($b[$key]['enabled'] && $b[$key]['label'] !== '' && $d[$key]['digits'] !== '') {
        $q = $d['message'] !== '' ? '?text=' . rawurlencode($d['message']) : '';
        $buttons[] = ['kind' => 'whatsapp', 'tone' => $tone, 'label' => $b[$key]['label'], 'href' => 'https://wa.me/' . $d[$key]['digits'] . $q, 'external' => true];
    }
}
if ($b['form']['enabled'] && $b['form']['label'] !== '') {
    $href = footer_href($b['form']);
    if ($href) {
        $buttons[] = ['kind' => 'link', 'tone' => 'outline', 'label' => $b['form']['label'], 'href' => $href, 'external' => $b['form']['target_type'] === 'custom' && preg_match('#^https?://#i', $href) === 1];
    }
}
json_response(['success' => true, 'heading' => $b['heading'], 'highlight' => $b['highlight'], 'paragraph' => $b['paragraph'], 'buttons' => $buttons]);
