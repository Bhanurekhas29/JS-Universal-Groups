<?php
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/overseas_extra.php';
require_page_access('overseas_jobs');
[$s, $cards] = load_eligibility();
json_response(['success' => true, 'section' => $s, 'cards' => $cards, 'max' => ELIGIBILITY_MAX]);
