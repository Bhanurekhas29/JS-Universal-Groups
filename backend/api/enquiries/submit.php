<?php
// PUBLIC endpoint: the website contact form posts here (JSON).
// Fields: name, phone, email, division, message. Hidden honeypot field: "website" (must stay empty).
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/enquiries.php';
require_once __DIR__ . '/../../includes/enquiry_mail.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_error('Method not allowed', 405);
}

$in = json_input();
$ok = ['success' => true, 'message' => 'Thank you! Your enquiry has been sent. Our team will reply within one business day.'];

// Honeypot: real visitors never see this field. Pretend success so bots learn nothing.
if (trim((string)($in['website'] ?? '')) !== '') {
    json_response($ok);
}

$ip = substr((string)($_SERVER['REMOTE_ADDR'] ?? ''), 0, 45);

// Rate limit per IP
$stmt = db()->prepare('SELECT COUNT(*) FROM enquiry_attempts WHERE ip_address = ? AND created_at > NOW() - INTERVAL ' . ENQUIRY_RATE_MINUTES . ' MINUTE');
$stmt->execute([$ip]);
if ((int)$stmt->fetchColumn() >= ENQUIRY_RATE_MAX) {
    json_error('You have sent several enquiries recently. Please try again in a few minutes.', 429);
}

[$v, $errors] = validate_enquiry($in);
if ($errors) {
    json_error('Please check the highlighted fields.', 422, ['errors' => $errors]);
}

db()->prepare('INSERT INTO enquiry_attempts (ip_address) VALUES (?)')->execute([$ip]);
db()->exec('DELETE FROM enquiry_attempts WHERE created_at < NOW() - INTERVAL 1 DAY'); // keep the table small

// 1) Save first. The enquiry is never lost, even if the email fails.
$pdo = db();
$pdo->prepare('INSERT INTO enquiries (name, phone, email, division, message, ip_address) VALUES (?,?,?,?,?,?)')
    ->execute([$v['name'], $v['phone'], $v['email'], $v['division'], $v['message'], $ip]);
$id = (int)$pdo->lastInsertId();

// 2) Email the client (never the customer)
$row = $pdo->prepare('SELECT * FROM enquiries WHERE id = ?');
$row->execute([$id]);
[$sent, $error] = send_enquiry_notification($row->fetch());

$pdo->prepare('UPDATE enquiries SET email_status = ?, email_error = ? WHERE id = ?')
    ->execute([$sent ? 'sent' : 'failed', $sent ? null : mb_substr((string)$error, 0, 500), $id]);
if (!$sent) {
    error_log("Enquiry #$id saved, but the notification email failed: $error");
}

json_response($ok); // the visitor sees success because the enquiry is saved
