<?php
// Public: the saved SEO title and description for each website page (no login).
require_once __DIR__ . '/../../includes/bootstrap.php';
$out = [];
foreach (db()->query('SELECT page_key, meta_title, meta_description FROM seo_settings')->fetchAll() as $r) {
    if (!empty(page_config()[$r['page_key']]['seo'])) {
        $out[$r['page_key']] = ['title' => (string)$r['meta_title'], 'description' => (string)$r['meta_description']];
    }
}
json_response(['success' => true, 'pages' => $out]);
