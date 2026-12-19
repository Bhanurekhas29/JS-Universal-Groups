<?php
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/job_categories.php';
require_page_access('home');
json_response(['success' => true, 'section' => load_job_settings(), 'cards' => load_job_cards(), 'pages' => footer_page_options(), 'icons' => job_icon_keys(), 'max_cards' => JOBS_MAX_CARDS]);
