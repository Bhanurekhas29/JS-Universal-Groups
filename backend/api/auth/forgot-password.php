<?php
// STUB: validates the email and returns a generic message.
// Sending the reset email is built in a later part.
require_once __DIR__ . '/../../includes/bootstrap.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_error('Method not allowed', 405);
}

$email = trim((string)(json_input()['email'] ?? ''));
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    json_error('Please enter a valid email address.', 422);
}

// Same answer whether or not the email exists (no account enumeration)
json_response([
    'success' => true,
    'message' => 'If this email is registered, password reset instructions will be sent.',
]);
