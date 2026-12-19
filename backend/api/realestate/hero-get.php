<?php
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/realestate_hero.php';
require_page_access('real_estate');
$d = banner_desks();
json_response(['success' => true, 'hero' => load_realestate_hero(), 'india_number' => $d['india']['number']]);
