<?php
// Public: everything the Home "In-Demand Job Categories" section needs (no login). Hidden cards are left out.
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/job_categories.php';

$s = load_job_settings();
$btn = null;
if ($s['link']['enabled'] && $s['link']['label'] !== '') {
    $href = footer_href($s['link']);
    if ($href) {
        $btn = ['label' => $s['link']['label'], 'href' => $href, 'external' => $s['link']['target_type'] === 'custom' && preg_match('#^https?://#i', $href) === 1];
    }
}
json_response([
    'success' => true, 'heading' => $s['heading'], 'paragraph' => $s['paragraph'], 'bg_image' => $s['bg_image'], 'button' => $btn,
    'initial_count' => $s['initial_count'], 'more_label' => $s['more_label'], 'less_label' => $s['less_label'],
    'cards' => array_values(array_map(fn($c) => ['icon' => $c['icon'], 'title' => $c['title'], 'description' => $c['description']], array_filter(load_job_cards(), fn($c) => $c['visible']))),
]);
