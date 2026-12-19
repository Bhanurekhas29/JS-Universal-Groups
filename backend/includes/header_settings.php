<?php
// Header (top strip, WhatsApp desks, menu links): loaders and validation shared by the admin and public endpoints.

// Fixed website pages the header links can point to (the page itself is not editable, its label/order/visibility are)
const HEADER_LINK_KEYS = ['home', 'overseas_jobs', 'real_estate', 'about', 'contact'];

function load_header(): array
{
    $row = db()->query('SELECT * FROM header_settings WHERE id = 1')->fetch();
    if (!$row) {
        db()->exec('INSERT INTO header_settings (id) VALUES (1)');
        $row = db()->query('SELECT * FROM header_settings WHERE id = 1')->fetch();
    }
    return $row;
}

function load_header_links(): array
{
    $rows = db()->query('SELECT page_key, label, visible, sort_order FROM header_links ORDER BY sort_order, page_key')->fetchAll();
    return array_map(fn($r) => ['page_key' => $r['page_key'], 'label' => $r['label'], 'visible' => (bool)$r['visible']], $rows);
}

function header_to_array(array $r): array
{
    $s = fn($k) => (string)($r[$k] ?? '');
    return [
        'show_strip'       => (bool)$r['show_strip'],
        'strip_text'       => $s('strip_text'),
        'strip_email'      => $s('strip_email'),
        'dubai_label'      => $s('dubai_label'),
        'dubai_desk_name'  => $s('dubai_desk_name'),
        'dubai_number'     => $s('dubai_number'),
        'india_label'      => $s('india_label'),
        'india_desk_name'  => $s('india_desk_name'),
        'india_number'     => $s('india_number'),
        'button_enabled'   => (bool)$r['button_enabled'],
        'button_label'     => $s('button_label'),
        'desk_menu_title'  => $s('desk_menu_title'),
        'whatsapp_message' => $s('whatsapp_message'),
    ];
}

// Digits only, for wa.me and tel: links
function phone_digits(string $n): string
{
    return preg_replace('/\D+/', '', $n);
}
