<?php
// Public: the legal pages shown in the footer popups.
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/legal_pages.php';
// Hidden pages are not sent, so the website hides their footer links and popups
$items = array_values(array_filter(load_legal_pages(), fn($p) => $p['visible']));
json_response(['success' => true, 'items' => array_map(fn($p) => array_diff_key($p, ['visible' => 1]), $items)]);
