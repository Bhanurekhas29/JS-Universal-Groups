<?php
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/contact_banner.php';
require_page_access('home');
$d = banner_desks();
json_response(['success' => true, 'banner' => load_banner(), 'pages' => footer_page_options(), 'desks' => ['dubai' => $d['dubai']['number'], 'india' => $d['india']['number']]]);
