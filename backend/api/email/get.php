<?php
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/settings.php';
$admin = require_page_access('email');
$data = email_to_array(load_email_settings());
$data['admin_email'] = $admin['email']; // fallback for the "Send test to" field
json_response(['success' => true, 'email' => $data]);
