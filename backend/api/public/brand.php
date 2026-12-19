<?php
// Public: brand info for the website (name, slogan, logo paths, credit line). No login needed.
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/settings.php';

$b = brand_to_array(load_brand());
json_response([
    'success' => true,
    'brand'   => [
        'website_name' => $b['website_name'],
        'slogan'       => $b['slogan'],
        'header_logo'  => $b['header_logo'],
        'footer_logo'  => $b['footer_logo'],
        'favicon'      => $b['favicon'],
        'admin_logo'   => $b['admin_logo'],
        'credit'       => ['enabled' => $b['credit_enabled'], 'company' => $b['credit_company'], 'link' => $b['credit_link']],
    ],
]);
