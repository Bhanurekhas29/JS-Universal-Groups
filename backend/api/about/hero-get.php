<?php
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/about_hero.php';
require_page_access('about');
json_response(['success' => true, 'hero' => load_about_hero()]);
