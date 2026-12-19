<?php
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/job_opps.php';
require_page_access('overseas_jobs');
json_response(['success' => true, 'section' => load_opps_settings(), 'countries' => load_opps_countries(), 'cards' => load_opps_cards(),
    'icons' => job_icon_keys(), 'max_cards' => JOB_OPPS_MAX_CARDS, 'max_countries' => JOB_OPPS_MAX_COUNTRIES]);
