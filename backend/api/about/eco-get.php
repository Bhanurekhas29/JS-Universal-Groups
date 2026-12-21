<?php
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/about_eco.php';
require_once __DIR__ . '/../../includes/footer_settings.php';
require_page_access('about');
json_response(['success' => true, 'section' => load_about_eco_settings(), 'cards' => load_about_eco_cards(), 'icons' => job_icon_keys(), 'pages' => footer_page_options(), 'max_cards' => ABOUT_ECO_MAX]);
