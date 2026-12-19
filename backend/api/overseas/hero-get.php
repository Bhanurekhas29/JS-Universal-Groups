<?php
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/overseas_hero.php';
require_page_access('overseas_jobs');
$d = banner_desks();
json_response(['success' => true, 'hero' => load_overseas_hero(), 'desks' => ['dubai' => $d['dubai']['number'], 'india' => $d['india']['number']]]);
