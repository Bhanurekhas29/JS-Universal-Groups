<?php
// Public: everything the Overseas Jobs "Available Job Opportunities" section needs (no login).
// Hidden countries and hidden cards are left out; a hidden country also disappears from each card's list.
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/job_opps.php';

$s = load_opps_settings();
$countries = array_values(array_filter(load_opps_countries(), fn($c) => $c['visible']));
$names = [];
foreach ($countries as $c) {
    $names[$c['id']] = $c['name'];
}
$cards = [];
foreach (load_opps_cards() as $c) {
    if (!$c['visible']) {
        continue;
    }
    $ids = array_values(array_filter($c['countries'], fn($id) => isset($names[$id])));
    $cards[] = ['icon' => $c['icon'], 'tag' => $c['tag'], 'title' => $c['title'], 'description' => $c['description'], 'btn_label' => $c['btn_label'], 'countries' => $ids];
}
json_response(['success' => true] + $s + ['countries' => array_map(fn($c) => ['id' => $c['id'], 'name' => $c['name']], $countries), 'cards' => $cards]);
