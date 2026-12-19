<?php
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/about_desks.php';
require_page_access('about');
$d = banner_desks();
json_response(['success' => true, 'section' => load_about_desks_settings(), 'cards' => load_about_desks(),
    'numbers' => ['dubai' => $d['dubai']['number'], 'india' => $d['india']['number']], 'max_cards' => ABOUT_DESKS_MAX]);
