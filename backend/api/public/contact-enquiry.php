<?php
// PUBLIC endpoint: the Contact page form posts here (JSON: name, phone, email, division, message, website = honeypot).
// Saved in the Enquiries table. The message is optional on this form.
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/enquiries.php';
require_once __DIR__ . '/../../includes/enquiry_mail.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_error('Method not allowed', 405);
}
$in = json_input();
$ok = ['success' => true];
if (trim((string)($in['website'] ?? '')) !== '') {
    json_response($ok); // honeypot
}

$ip = substr((string)($_SERVER['REMOTE_ADDR'] ?? ''), 0, 45);
$stmt = db()->prepare('SELECT COUNT(*) FROM enquiry_attempts WHERE ip_address = ? AND created_at > NOW() - INTERVAL ' . ENQUIRY_RATE_MINUTES . ' MINUTE');
$stmt->execute([$ip]);
if ((int)$stmt->fetchColumn() >= ENQUIRY_RATE_MAX) {
    json_error('You have sent several enquiries recently. Please try again in a few minutes.', 429);
}

$msg = clean_text((string)($in['message'] ?? ''), true);
[$v, $errors] = validate_enquiry([
    'name' => $in['name'] ?? '', 'phone' => $in['phone'] ?? '', 'email' => $in['email'] ?? '',
    'division' => $in['division'] ?? '', 'message' => $msg === '' ? 'x-optional' : $msg,
]);
if ($v['division'] !== '' && !in_array($v['division'], enquiry_divisions(true), true)) {
    $errors['division'] = 'Please select a valid division.';
}
if ($msg === '') {
    unset($errors['message']);
    $v['message'] = '';
} elseif (mb_strlen($msg) > 1000) {
    $errors['message'] = 'Message must be 1000 characters or fewer.';
}
if ($errors) {
    json_error('Please check the highlighted fields.', 422, ['errors' => $errors]);
}

db()->prepare('INSERT INTO enquiry_attempts (ip_address) VALUES (?)')->execute([$ip]);
$pdo = db();
$pdo->prepare('INSERT INTO enquiries (name, phone, email, division, message, ip_address) VALUES (?,?,?,?,?,?)')
    ->execute([$v['name'], $v['phone'], $v['email'], $v['division'], $v['message'], $ip]);
$id = (int)$pdo->lastInsertId();

$row = $pdo->prepare('SELECT * FROM enquiries WHERE id = ?');
$row->execute([$id]);
[$sent, $error] = send_enquiry_notification($row->fetch());
$pdo->prepare('UPDATE enquiries SET email_status = ?, email_error = ? WHERE id = ?')
    ->execute([$sent ? 'sent' : 'failed', $sent ? null : mb_substr((string)$error, 0, 500), $id]);
if (!$sent) {
    error_log("Enquiry #$id saved, but the notification email failed: $error");
}
json_response($ok);
