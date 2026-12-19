<?php
// Public: texts, desk numbers, email and Division choices for the Contact "Send an Enquiry" area (no login).
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/contact_inquiry.php';
$s = load_contact_inquiry();
$info = contact_header_info();
$desk = fn($k) => ['title' => $s[$k . '_title'], 'icon' => $s[$k . '_icon'], 'text' => $s[$k . '_text'], 'btn' => $s[$k . '_btn'], 'number' => $info[$k]['number'], 'href' => $info[$k]['href']];
$texts = array_diff_key($s, array_flip(['bg_image', 'dubai_title', 'dubai_icon', 'dubai_text', 'dubai_btn', 'india_title', 'india_icon', 'india_text', 'india_btn', 'email_label']));
json_response(['success' => true, 'bg_image' => $s['bg_image'], 'dubai' => $desk('dubai'), 'india' => $desk('india'),
    'email' => ['label' => $s['email_label'], 'address' => $info['email']], 'form' => $texts, 'divisions' => enquiry_divisions(true)]);
