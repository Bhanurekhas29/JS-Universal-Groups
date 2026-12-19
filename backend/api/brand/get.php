<?php
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/settings.php';
require_page_access('brand');
json_response(['success' => true, 'brand' => brand_to_array(load_brand())]);
