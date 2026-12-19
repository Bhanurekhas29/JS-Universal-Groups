<?php
// Sends ONE sample message using the SAVED settings. Nothing else is sent.
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/mailer.php';
require_page_access('email');
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_error('Method not allowed', 405);
}

$to = trim((string)(json_input()['to'] ?? ''));
if (!filter_var($to, FILTER_VALIDATE_EMAIL)) {
    json_error('Enter a valid email address to send the test to.', 422);
}

$site = load_brand()['website_name'];
[$ok, $reason] = send_mail(
    $to,
    "Test email from $site",
    "<p>This is a test email from <strong>" . htmlspecialchars($site) . "</strong>.</p><p>If you can read this, your email settings work.</p>"
);

if (!$ok) {
    json_error('The test email could not be sent. ' . $reason, 502);
}
json_response(['success' => true, 'message' => "Test email sent to $to. Please also check the spam folder."]);
