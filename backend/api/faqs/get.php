<?php
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/faqs.php';
require_page_access('faqs');
[$settings, $items] = load_faqs();
json_response([
    'success'  => true,
    'pages'    => array_map(fn($k, $l) => ['key' => $k, 'label' => $l], array_keys(FAQ_PAGES), FAQ_PAGES),
    'settings' => $settings,
    'items'    => $items,
    'limit'    => FAQ_LIMIT,
    'answer_max' => FAQ_ANSWER_MAX,
]);
