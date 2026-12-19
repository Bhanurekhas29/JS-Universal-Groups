<?php
// Public: the About desk cards (no login). Each card shows its Header desk number and links to a WhatsApp chat; hidden cards are left out.
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/about_desks.php';

$d = banner_desks();
$q = $d['message'] !== '' ? '?text=' . rawurlencode($d['message']) : '';
$cards = [];
foreach (load_about_desks() as $c) {
    if (!$c['visible']) {
        continue;
    }
    $desk = $d[$c['desk']];
    $cards[] = ['label' => $c['label'], 'title' => $c['title'], 'description' => $c['description'],
        'number' => $desk['number'], 'href' => $desk['digits'] !== '' ? 'https://wa.me/' . $desk['digits'] . $q : ''];
}
json_response(['success' => true] + load_about_desks_settings() + ['cards' => $cards]);
