<?php
// Public: "Who Can Apply" section. Empty when hidden.
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/overseas_extra.php';
[$s, $cards] = load_eligibility(true);
json_response(['success' => true, 'heading' => $s['visible'] ? $s['heading'] : '', 'subtitle' => $s['subtitle'], 'cards' => $s['visible'] ? $cards : []]);
