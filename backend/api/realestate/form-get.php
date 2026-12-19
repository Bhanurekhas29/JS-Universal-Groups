<?php
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/realestate_form.php';
require_page_access('real_estate');
json_response(['success' => true, 'section' => load_re_form_settings(), 'types' => load_re_form_types(), 'max_types' => RE_FORM_MAX_TYPES]);
