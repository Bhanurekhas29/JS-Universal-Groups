<?php
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/header_settings.php';
require_page_access('header');
json_response(['success' => true, 'header' => header_to_array(load_header()), 'links' => load_header_links()]);
