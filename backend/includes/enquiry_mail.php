<?php
// Notification email for a new enquiry: table-based HTML with inline CSS (max ~600px), plus a plain-text version.
// Colours/fonts come from config/brand_colors.php; the website name and logo from Brand & Credit.
require_once __DIR__ . '/mailer.php';

function enquiry_logo_url(array $brand): string
{
    $colors = require __DIR__ . '/../config/brand_colors.php';
    $path = $brand['header_logo'] ?: ($brand['admin_logo'] ?: $colors['logo_fallback']);
    return SITE_URL . '/' . ltrim($path, '/'); // absolute URL, as mail apps require
}

function build_enquiry_email(array $enq, array $brand): array
{
    $c = require __DIR__ . '/../config/brand_colors.php';
    $h = fn($s) => htmlspecialchars((string)$s, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
    $site = $brand['website_name'];
    $when = fmt_dt($enq['created_at']);
    $slogan = $brand['slogan'] ?? '';

    $fields = [
        'Full Name'        => $enq['name'],
        'Phone / WhatsApp' => $enq['phone'],
        'Email Address'    => $enq['email'],
        'Division'         => $enq['division'],
        'Form'             => ($enq['source'] ?? 'contact') === 'real_estate' ? 'Real Estate page' : 'Contact page',
        'Received'         => $when,
    ];

    $rows = '';
    foreach ($fields as $label => $value) {
        $rows .= '<tr>'
            . '<td width="38%" style="padding:10px 12px;border-bottom:1px solid ' . $c['border'] . ';background:' . $c['background'] . ';color:' . $c['muted'] . ';font-size:11px;font-weight:bold;letter-spacing:0.05em;text-transform:uppercase;font-family:' . $c['font_body'] . ';">' . $h($label) . '</td>'
            . '<td style="padding:10px 12px;border-bottom:1px solid ' . $c['border'] . ';color:' . $c['text'] . ';font-size:14px;font-weight:bold;font-family:' . $c['font_body'] . ';word-break:break-word;">' . $h($value) . '</td>'
            . '</tr>';
    }

    $logo = '<img src="' . $h(enquiry_logo_url($brand)) . '" alt="' . $h($site) . '" height="50" style="display:inline-block;height:50px;border:0;border-radius:8px;background:#ffffff;padding:3px;">';
    $sloganHtml = $slogan !== '' ? '<div style="color:' . $c['accent'] . ';font-size:12px;margin-top:2px;font-family:' . $c['font_body'] . ';">' . $h($slogan) . '</div>' : '';

    $html = '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>New enquiry received</title></head>'
        . '<body style="margin:0;padding:0;background:' . $c['background'] . ';">'
        . '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:' . $c['background'] . ';"><tr><td align="center" style="padding:20px 10px;">'
        . '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;background:#ffffff;border-radius:8px;overflow:hidden;">'
        // header
        . '<tr><td align="center" style="background:' . $c['primary'] . ';padding:22px 24px;">' . $logo
        . '<div style="color:#ffffff;font-family:' . $c['font_heading'] . ';font-size:21px;margin-top:8px;">' . $h($site) . '</div>' . $sloganHtml . '</td></tr>'
        // title
        . '<tr><td style="padding:24px 24px 4px;"><h1 style="margin:0;font-family:' . $c['font_heading'] . ';font-size:22px;color:' . $c['primary'] . ';">New enquiry received</h1>'
        . '<p style="margin:4px 0 0;color:' . $c['muted'] . ';font-size:13px;font-family:' . $c['font_body'] . ';">Received on ' . $h($when) . '</p></td></tr>'
        // fields
        . '<tr><td style="padding:16px 24px 0;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;border:1px solid ' . $c['border'] . ';">' . $rows . '</table></td></tr>'
        // message
        . '<tr><td style="padding:18px 24px 24px;"><div style="font-size:11px;font-weight:bold;color:' . $c['muted'] . ';letter-spacing:0.05em;text-transform:uppercase;margin-bottom:6px;font-family:' . $c['font_body'] . ';">Message / Requirements</div>'
        . '<div style="background:#FAF3DF;border-left:4px solid ' . $c['accent'] . ';border-radius:6px;padding:14px;color:' . $c['text'] . ';font-size:14px;line-height:1.6;font-family:' . $c['font_body'] . ';white-space:pre-wrap;word-break:break-word;">' . $h($enq['message']) . '</div></td></tr>'
        // footer
        . '<tr><td align="center" style="background:' . $c['background'] . ';padding:16px 24px;color:' . $c['muted'] . ';font-size:12px;line-height:1.6;font-family:' . $c['font_body'] . ';">'
        . 'This message was sent from the contact form of ' . $h($site) . '.<br>Reply to this email to answer the customer directly.</td></tr>'
        . '</table></td></tr></table></body></html>';

    $text = "New enquiry received\n$site\n\n";
    foreach ($fields as $label => $value) {
        $text .= "$label: $value\n";
    }
    $text .= "\nMessage / Requirements:\n" . $enq['message'] . "\n\n--\nSent from the contact form of $site. Reply to this email to answer the customer directly.\n";

    return [
        'subject' => 'New enquiry from ' . preg_replace('/[\r\n]+/', ' ', $enq['name']),
        'html'    => $html,
        'text'    => $text,
    ];
}

// Sends the notification to the client. The customer never receives anything.
// Returns [bool sent, ?string error]. Never throws: the enquiry is already saved.
function send_enquiry_notification(array $enq): array
{
    try {
        $settings = load_email_settings();
        $to = trim((string)($settings['notify_to'] ?: $settings['from_email']));
        if ($to === '') {
            return [false, 'No "Send new enquiries to" or From email address is saved in Email Settings.'];
        }
        $mail = build_enquiry_email($enq, brand_to_array(load_brand()));
        return send_mail($to, $mail['subject'], $mail['html'], $mail['text']);
    } catch (Throwable $e) {
        return [false, $e->getMessage()];
    }
}
