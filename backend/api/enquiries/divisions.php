<?php
// Public: options for the Division dropdown on the contact form.
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/enquiries.php';
json_response(['success' => true, 'divisions' => enquiry_divisions(true)]);
