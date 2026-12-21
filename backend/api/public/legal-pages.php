<?php
// Public: the legal pages shown in the footer popups.
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/legal_pages.php';
// Hidden pages are not sent, so the website hides their footer links and popups
$items = array_values(array_filter(load_legal_pages(), fn($p) => $p['visible']));
json_response(['success' => true, 'items' => array_map(fn($p) => array_diff_key(['updated_on' => $p['show_date'] ? $p['updated_on'] : ''] + $p, ['visible' => 1, 'show_date' => 1]), $items)]);
