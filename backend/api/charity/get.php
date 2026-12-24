<?php
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/charity_popup.php';
require_page_access('charitable_popup');
json_response(['success' => true, 'sections' => load_charity_sections(), 'max_cards' => CHARITY_MAX_CARDS]);
