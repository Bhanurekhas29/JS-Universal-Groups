<?php
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/about_sections.php';
require_page_access('about');
json_response(['success' => true, 'sections' => load_about_sections(), 'icons' => job_icon_keys(), 'pages' => about_page_options()]);
