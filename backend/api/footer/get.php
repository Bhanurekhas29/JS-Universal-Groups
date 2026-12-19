<?php
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/header_settings.php';
require_once __DIR__ . '/../../includes/footer_settings.php';
require_page_access('footer');
$h = header_to_array(load_header());
json_response([
    'success'  => true,
    'footer'   => load_footer(),
    'items'    => load_footer_items(),
    'pages'    => footer_page_options(),
    'limits'   => FOOTER_LIMITS,
    // Read-only: these come from the Header page
    'contacts' => ['email' => $h['strip_email'], 'first' => trim($h['dubai_label'] . ' ' . $h['dubai_number']), 'second' => trim($h['india_label'] . ' ' . $h['india_number'])],
]);
