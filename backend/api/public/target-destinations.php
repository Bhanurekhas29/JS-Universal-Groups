<?php
// Public: everything the Home "Target European Destinations" section needs (no login). Hidden cards are left out.
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/target_destinations.php';

$s = load_target_settings();
$link = null;
if ($s['link']['enabled'] && $s['link']['label'] !== '') {
    $href = footer_href($s['link']);
    if ($href) {
        $link = ['label' => $s['link']['label'], 'href' => $href, 'external' => $s['link']['target_type'] === 'custom' && preg_match('#^https?://#i', $href) === 1];
    }
}
json_response([
    'success'   => true,
    'heading'   => $s['heading'],
    'paragraph' => $s['paragraph'],
    'link'      => $link,
    'initial_count' => $s['initial_count'],
    'more_label' => $s['more_label'],
    'less_label' => $s['less_label'],
    'cards'     => array_values(array_map(fn($c) => ['country' => $c['country'], 'roles' => $c['roles']], array_filter(load_target_cards(), fn($c) => $c['visible']))),
]);
