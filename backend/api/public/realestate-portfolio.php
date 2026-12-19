<?php
// Public: the Real Estate featured portfolio (no login). Hidden cards are left out; filter chips come from the types of the visible cards.
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/realestate_portfolio.php';

$cards = array_values(array_filter(load_re_portfolio_cards(), fn($c) => $c['visible']));
$types = [];
foreach ($cards as $c) {
    if (!in_array($c['type'], $types, true)) {
        $types[] = $c['type'];
    }
}
$cards = array_map(fn($c) => array_diff_key($c, ['id' => 1, 'visible' => 1]), $cards);
json_response(['success' => true] + load_re_portfolio_settings() + ['types' => $types, 'cards' => $cards]);
