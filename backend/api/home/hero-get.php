<?php
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/hero.php';
require_page_access('home');
json_response(['success' => true, 'hero' => load_hero(), 'slides' => load_hero_slides(), 'pages' => footer_page_options(), 'max_slides' => HERO_MAX_SLIDES]);
