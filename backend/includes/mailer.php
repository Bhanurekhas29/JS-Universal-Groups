<?php
// SMTP mail sending with PHPMailer, using the saved Email Settings.
require_once __DIR__ . '/crypto.php';
require_once __DIR__ . '/settings.php';

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception as MailException;

// Throws RuntimeException (with a readable reason) when the settings are incomplete.
function build_mailer(): PHPMailer
{
    $autoload = __DIR__ . '/../vendor/autoload.php';
    if (!is_file($autoload)) {
        throw new RuntimeException('PHPMailer is not installed. Run "composer install" in the backend folder.');
    }
    require_once $autoload;

    $s = load_email_settings();
    $password = decrypt_secret($s['password_enc']);
    if (!$s['smtp_host'] || !$s['smtp_port'] || !$s['email_id'] || $password === '') {
        throw new RuntimeException('Email settings are incomplete. Save the SMTP host, port, email ID and password first.');
    }

    $mail = new PHPMailer(true);
    $mail->isSMTP();
    $mail->Host       = $s['smtp_host'];
    $mail->Port       = (int)$s['smtp_port'];
    $mail->SMTPAuth   = true;
    $mail->Username   = $s['email_id'];
    $mail->Password   = $password;
    $mail->SMTPSecure = $s['encryption'] === 'ssl' ? PHPMailer::ENCRYPTION_SMTPS : PHPMailer::ENCRYPTION_STARTTLS;
    $mail->Timeout    = 15;
    $mail->CharSet    = 'UTF-8';
    $mail->isHTML(true);
    $mail->setFrom($s['from_email'] ?: $s['email_id'], $s['from_name'] ?: SITE_NAME);
    if (!empty($s['reply_to'])) {
        $mail->addReplyTo($s['reply_to']);
    }
    return $mail;
}

// Sends one message. Returns [true, null] or [false, "reason from the server"].
function send_mail(string $to, string $subject, string $html, ?string $text = null, ?array $replyTo = null): array
{
    try {
        $mail = build_mailer();
        $mail->addAddress($to);
        if ($replyTo && !empty($replyTo['email'])) {
            $mail->clearReplyTos(); // the customer's address replaces the saved reply-to
            $mail->addReplyTo($replyTo['email'], $replyTo['name'] ?? '');
        }
        $mail->Subject = $subject;
        $mail->Body    = $html;
        $mail->AltBody = $text ?? trim(strip_tags($html));
        $mail->send();
        return [true, null];
    } catch (MailException $e) {
        return [false, $e->getMessage()];
    } catch (RuntimeException $e) {
        return [false, $e->getMessage()];
    }
}
