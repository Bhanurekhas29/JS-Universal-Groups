<?php
// All SEO values, keyed by page key, plus the list of pages that have SEO tabs.
require_once __DIR__ . '/../../includes/bootstrap.php';
require_page_access('seo');

$pages = [];
foreach (page_config() as $key => $cfg) {
    if (!empty($cfg['seo'])) {
        $pages[$key] = ['meta_title' => '', 'meta_description' => '', 'primary_keywords' => '', 'secondary_keywords' => ''];
    }
}
foreach (db()->query('SELECT page_key, meta_title, meta_description, primary_keywords, secondary_keywords FROM seo_settings')->fetchAll() as $r) {
    if (isset($pages[$r['page_key']])) {
        $pages[$r['page_key']] = [
            'meta_title'         => $r['meta_title'] ?? '',
            'meta_description'   => $r['meta_description'] ?? '',
            'primary_keywords'   => $r['primary_keywords'] ?? '',
            'secondary_keywords' => $r['secondary_keywords'] ?? '',
        ];
    }
}
json_response(['success' => true, 'pages' => $pages]);
