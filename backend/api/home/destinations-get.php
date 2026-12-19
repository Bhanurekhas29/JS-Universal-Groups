<?php
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/target_destinations.php';
require_page_access('home');
json_response(['success' => true, 'section' => load_target_settings(), 'cards' => load_target_cards(), 'pages' => footer_page_options(), 'max_cards' => TARGET_DEST_MAX]);
