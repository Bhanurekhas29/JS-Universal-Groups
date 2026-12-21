<?php
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/legal_pages.php';
require_page_access('legal_pages');
json_response(['success' => true, 'items' => load_legal_pages(), 'body_max' => LEGAL_BODY_MAX]);
