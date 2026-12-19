<?php
// Public: SEO values for one page (?page=home). Empty values fall back to the website name.
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/settings.php';

$key = (string)($_GET['page'] ?? '');
if (empty(page_config()[$key]['seo'])) {
    json_error('Unknown page.', 404);
}
$name = load_brand()['website_name'];

$stmt = db()->prepare('SELECT meta_title, meta_description, primary_keywords, secondary_keywords FROM seo_settings WHERE page_key = ?');
$stmt->execute([$key]);
$r = $stmt->fetch() ?: [];

$keywords = array_filter([trim((string)($r['primary_keywords'] ?? '')), trim((string)($r['secondary_keywords'] ?? ''))]);
json_response([
    'success'          => true,
    'meta_title'       => !empty($r['meta_title']) ? $r['meta_title'] : $name,
    'meta_description' => $r['meta_description'] ?? '',
    'keywords'         => implode(', ', $keywords),
]);
