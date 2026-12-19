<?php
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/contact_hero.php';
require_page_access('contact');
json_response(['success' => true, 'hero' => load_contact_hero()]);
