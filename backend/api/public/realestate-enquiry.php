<?php
// PUBLIC endpoint: the Real Estate consultation form posts here (JSON: name, phone, email, property_type, website = honeypot).
// Saved in the same Enquiries table as the Contact form (division "Property, land and international real estate consultants").
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/enquiries.php';
require_once __DIR__ . '/../../includes/enquiry_mail.php';
require_once __DIR__ . '/../../includes/realestate_form.php';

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

$visible = array_map(fn($t) => $t['label'], array_filter(load_re_form_types(), fn($t) => $t['visible']));
$type = clean_text((string)($in['property_type'] ?? ''));
$typeError = $type === '' ? 'Please choose a property type.' : (!in_array($type, $visible, true) ? 'Please choose a valid property type.' : '');

$settings = load_re_form_settings();
$pick = function (string $kind, string $field) use ($in, &$errors) {
    $labels = array_map(fn($o) => $o['label'], array_filter(load_re_form_options($kind), fn($o) => $o['visible']));
    $val = clean_text((string)($in[$field] ?? ''));
    if ($val !== '' && !in_array($val, $labels, true)) {
        $errors[$field] = 'Please choose a valid option.';
        return '';
    }
    return $val;
};
$errors = [];
$locality = $pick('locality', 'locality');
$budget = $pick('budget', 'budget');
$consentError = ($settings['consent_enabled'] && empty($in['consent'])) ? 'Please tick the box to continue.' : '';
$extra = $errors;

[$v, $errors] = validate_enquiry([
    'name' => $in['name'] ?? '', 'phone' => $in['phone'] ?? '', 'email' => $in['email'] ?? '',
    'division' => RE_FORM_DIVISION,
    'message' => 'Preferred Coimbatore property type: ' . $type . ($locality !== '' ? "\nPreferred locality: " . $locality : '') . ($budget !== '' ? "\nBudget range: " . $budget : '') . ($settings['consent_enabled'] ? "\nAgreed to be contacted on WhatsApp, phone or email: yes" : ''),
]);
unset($errors['division'], $errors['message']);
$errors += $extra;
if ($consentError) {
    $errors['consent'] = $consentError;
}
if ($typeError) {
    $errors['property_type'] = $typeError;
}
if ($errors) {
    json_error('Please check the highlighted fields.', 422, ['errors' => $errors]);
}

db()->prepare('INSERT INTO enquiry_attempts (ip_address) VALUES (?)')->execute([$ip]);
$pdo = db();
$pdo->prepare('INSERT INTO enquiries (name, phone, email, division, source, message, ip_address) VALUES (?,?,?,?,?,?,?)')
    ->execute([$v['name'], $v['phone'], $v['email'], $v['division'], 'real_estate', $v['message'], $ip]);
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
