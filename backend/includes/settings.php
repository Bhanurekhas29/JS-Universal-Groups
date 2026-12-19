<?php
// Loaders shared by the admin and public settings endpoints.

const BRAND_LOGO_FIELDS = [
    'header_logo' => 'Header logo',
    'footer_logo' => 'Footer logo',
    'favicon'     => 'Favicon',
    'admin_logo'  => 'Admin / loading logo',
];

function load_brand(): array
{
    $row = db()->query('SELECT * FROM brand_settings WHERE id = 1')->fetch();
    if (!$row) {
        db()->exec("INSERT INTO brand_settings (id, website_name) VALUES (1, '" . SITE_NAME . "')");
        $row = db()->query('SELECT * FROM brand_settings WHERE id = 1')->fetch();
    }
    return $row;
}

function brand_to_array(array $r): array
{
    return [
        'website_name'   => $r['website_name'],
        'slogan'         => $r['slogan'] ?? '',
        'header_logo'    => $r['header_logo'],
        'footer_logo'    => $r['footer_logo'],
        'favicon'        => $r['favicon'],
        'admin_logo'     => $r['admin_logo'],
        'credit_enabled' => (bool)$r['credit_enabled'],
        'credit_company' => $r['credit_company'] ?? '',
        'credit_link'    => $r['credit_link'] ?? '',
    ];
}

function load_email_settings(): array
{
    $row = db()->query('SELECT * FROM email_settings WHERE id = 1')->fetch();
    if (!$row) {
        db()->exec("INSERT INTO email_settings (id) VALUES (1)");
        $row = db()->query('SELECT * FROM email_settings WHERE id = 1')->fetch();
    }
    return $row;
}

// Never includes the password. The browser only learns whether one is saved.
function email_to_array(array $r): array
{
    return [
        'enabled'        => (bool)$r['enabled'],
        'provider'       => $r['provider'],
        'smtp_host'      => $r['smtp_host'] ?? '',
        'smtp_port'      => $r['smtp_port'] ? (int)$r['smtp_port'] : '',
        'encryption'     => $r['encryption'],
        'email_id'       => $r['email_id'] ?? '',
        'has_password'   => !empty($r['password_enc']),
        'from_name'      => $r['from_name'] ?? '',
        'from_email'     => $r['from_email'] ?? '',
        'reply_to'       => $r['reply_to'] ?? '',
        'notify_to'      => $r['notify_to'] ?? '',
        'test_recipient' => $r['test_recipient'] ?? '',
    ];
}
