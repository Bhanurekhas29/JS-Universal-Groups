<?php
// Floating icons: loaders shared by the admin and public endpoints.
require_once __DIR__ . '/header_settings.php';

const FLOATING_LIMIT = 6;
const FLOATING_TYPES = ['whatsapp' => 'WhatsApp', 'call' => 'Call', 'email' => 'Email'];

function load_floating_icons(): array
{
    $rows = db()->query('SELECT icon_type, label, desk, message, visible FROM floating_icons ORDER BY sort_order, id')->fetchAll();
    return array_map(fn($r) => [
        'type'    => $r['icon_type'],
        'label'   => $r['label'],
        'desk'    => $r['desk'],
        'message' => (string)$r['message'],
        'visible' => (bool)$r['visible'],
    ], $rows);
}
