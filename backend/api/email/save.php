<?php
// Saves the single-row email_settings. The SMTP password is encrypted; a blank password keeps the saved one.
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/settings.php';
require_once __DIR__ . '/../../includes/crypto.php';
require_page_access('email');
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_error('Method not allowed', 405);
}

$in = json_input();
$s = fn($k) => trim((string)($in[$k] ?? ''));

$enabled    = true; // sending is always on once the settings are saved
$provider   = $s('provider');
$host       = $s('smtp_host');
$port       = $s('smtp_port');
$encryption = $s('encryption');
$emailId    = $s('email_id');
$password   = (string)($in['password'] ?? '');
$fromName   = $s('from_name');
$fromEmail  = $s('from_email');
$replyTo    = $s('reply_to');
$notifyTo   = $s('notify_to');

$current = load_email_settings();
$hasPassword = !empty($current['password_enc']) || $password !== '';

$errors = [];
$emailOk = fn($v) => $v === '' || (filter_var($v, FILTER_VALIDATE_EMAIL) && mb_strlen($v) <= 150);

if (!in_array($provider, ['gmail', 'hostinger'], true)) {
    $errors['provider'] = 'Choose Gmail or Hostinger.';
}
if (!in_array($encryption, ['tls', 'ssl'], true)) {
    $errors['encryption'] = 'Choose TLS/STARTTLS or SSL.';
}
if ($port !== '' && (!ctype_digit($port) || (int)$port < 1 || (int)$port > 65535)) {
    $errors['smtp_port'] = 'Enter a valid port number (1 to 65535).';
}
if ($host !== '' && (mb_strlen($host) > 150 || !preg_match('/^[A-Za-z0-9.-]+$/', $host))) {
    $errors['smtp_host'] = 'Enter a valid SMTP host.';
}
foreach (['email_id' => $emailId, 'from_email' => $fromEmail, 'reply_to' => $replyTo, 'notify_to' => $notifyTo] as $field => $val) {
    if (!$emailOk($val)) {
        $errors[$field] = 'Enter a valid email address.';
    }
}
if (mb_strlen($fromName) > 120) {
    $errors['from_name'] = 'From name must be 120 characters or fewer.';
}
if (mb_strlen($password) > 200) {
    $errors['password'] = 'Password is too long.';
}
// The connection details are required
if ($enabled) {
    foreach (['smtp_host' => $host, 'smtp_port' => $port, 'email_id' => $emailId, 'from_email' => $fromEmail] as $field => $val) {
        if ($val === '' && !isset($errors[$field])) {
            $errors[$field] = 'This field is required.';
        }
    }
    if (!$hasPassword) {
        $errors['password'] = 'Password is required.';
    }
}
if ($errors) {
    json_error('Please fix the highlighted fields.', 422, ['errors' => $errors]);
}

$n = fn($v) => $v !== '' ? $v : null;
$sql = 'UPDATE email_settings SET enabled=?, provider=?, smtp_host=?, smtp_port=?, encryption=?, email_id=?, from_name=?, from_email=?, reply_to=?, notify_to=?';
$args = [(int)$enabled, $provider, $n($host), $port !== '' ? (int)$port : null, $encryption, $n($emailId), $n($fromName), $n($fromEmail), $n($replyTo), $n($notifyTo)];
if ($password !== '') {
    $sql .= ', password_enc=?';
    $args[] = encrypt_secret($password);
}
db()->prepare($sql . ' WHERE id = 1')->execute($args);

json_response(['success' => true, 'message' => 'Email settings saved', 'email' => email_to_array(load_email_settings())]);
