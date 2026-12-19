<?php
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/divisions.php';
require_page_access('home');
json_response(['success' => true, 'section' => load_divisions(), 'cards' => load_division_cards(), 'pages' => footer_page_options(), 'max_cards' => DIVISIONS_MAX_CARDS]);
