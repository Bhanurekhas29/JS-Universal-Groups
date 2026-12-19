<?php
// Contact page "Send an Inquiry" area: loaders shared by the admin and public endpoints. Desk numbers and the email come from the Header page.
require_once __DIR__ . '/contact_banner.php'; // banner_desks()
require_once __DIR__ . '/enquiries.php';

const CONTACT_MAX_DIVISIONS = 30;
const CONTACT_ICONS = ['phone', 'chat', 'mail'];
const CONTACT_TEXTS = [
    'dubai_title' => 100, 'dubai_text' => 300, 'dubai_btn' => 60, 'india_title' => 100, 'india_text' => 300, 'india_btn' => 60,
    'email_label' => 80, 'heading' => 200, 'subtitle' => 400, 'name_label' => 60, 'name_hint' => 80, 'phone_label' => 60, 'phone_hint' => 80,
    'email_field_label' => 60, 'email_hint' => 80, 'division_label' => 60, 'message_label' => 80, 'message_hint' => 200, 'btn_label' => 60,
    'success_title' => 100, 'success_text' => 300, 'again_label' => 60,
];

function load_contact_inquiry(): array
{
    $row = db()->query('SELECT * FROM contact_inquiry_settings WHERE id = 1')->fetch();
    if (!$row) {
        db()->exec('INSERT INTO contact_inquiry_settings (id) VALUES (1)');
        $row = db()->query('SELECT * FROM contact_inquiry_settings WHERE id = 1')->fetch();
    }
    $out = ['bg_image' => $row['bg_image'], 'dubai_icon' => in_array($row['dubai_icon'], CONTACT_ICONS, true) ? $row['dubai_icon'] : 'phone',
        'india_icon' => in_array($row['india_icon'], CONTACT_ICONS, true) ? $row['india_icon'] : 'chat'];
    foreach (array_keys(CONTACT_TEXTS) as $k) {
        $out[$k] = (string)$row[$k];
    }
    return $out;
}

function load_contact_divisions(): array
{
    $rows = db()->query('SELECT label, visible FROM contact_divisions ORDER BY sort_order, id')->fetchAll();
    return array_map(fn($r) => ['label' => $r['label'], 'visible' => (bool)$r['visible']], $rows);
}

function contact_header_info(): array
{
    $d = banner_desks();
    $h = header_to_array(load_header());
    $q = $d['message'] !== '' ? '?text=' . rawurlencode($d['message']) : '';
    $desk = fn($k) => ['number' => $d[$k]['number'], 'href' => $d[$k]['digits'] !== '' ? 'https://wa.me/' . $d[$k]['digits'] . $q : ''];
    return ['dubai' => $desk('dubai'), 'india' => $desk('india'), 'email' => $h['strip_email']];
}
