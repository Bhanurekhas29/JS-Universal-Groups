<?php
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/floating_icons.php';
require_page_access('floating_icons');
$h = header_to_array(load_header());
json_response([
    'success'  => true,
    'items'    => load_floating_icons(),
    'limit'    => FLOATING_LIMIT,
    'types'    => FLOATING_TYPES,
    // Read-only: these come from the Header page
    'contacts' => [
        'dubai' => trim($h['dubai_label'] . ' ' . $h['dubai_number']),
        'india' => trim($h['india_label'] . ' ' . $h['india_number']),
        'email' => $h['strip_email'],
        'default_message' => $h['whatsapp_message'],
    ],
]);
