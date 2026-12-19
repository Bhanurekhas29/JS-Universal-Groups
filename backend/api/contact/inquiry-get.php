<?php
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/contact_inquiry.php';
require_page_access('contact');
$info = contact_header_info();
json_response(['success' => true, 'section' => load_contact_inquiry(), 'divisions' => load_contact_divisions(), 'max_divisions' => CONTACT_MAX_DIVISIONS,
    'header' => ['dubai' => $info['dubai']['number'], 'india' => $info['india']['number'], 'email' => $info['email']]]);
