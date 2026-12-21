<?php
// Public: the FAQ section of one page (?page=home). Hidden sections and hidden questions are not sent.
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/faqs.php';
$page = (string)($_GET['page'] ?? '');
if (!isset(FAQ_PAGES[$page])) {
    json_error('Unknown page.', 404);
}
[$settings, $items] = load_faqs(true);
$s = $settings[$page];
$list = $s['visible'] ? array_map(fn($i) => ['question' => $i['question'], 'answer' => $i['answer']], $items[$page]) : [];
json_response(['success' => true, 'heading' => $s['heading'], 'initial_count' => $s['initial_count'], 'more_label' => $s['more_label'], 'less_label' => $s['less_label'], 'items' => $list]);
