<?php
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/support_steps.php';
require_page_access('overseas_jobs');
json_response(['success' => true, 'section' => load_support_settings(), 'steps' => load_support_steps(), 'icons' => job_icon_keys(), 'max_steps' => SUPPORT_MAX_STEPS]);
