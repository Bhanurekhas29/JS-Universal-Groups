<?php
// Save SEO values for one page. Every field is optional; empty values never cause an error.
require_once __DIR__ . '/../../includes/bootstrap.php';
require_page_access('seo');
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_error('Method not allowed', 405);
}

const SEO_TITLE_MAX = 70;
const SEO_DESC_MAX = 200;
const SEO_KEYWORDS_MAX = 500;

$in = json_input();
$key = (string)($in['page_key'] ?? '');
if (empty(page_config()[$key]['seo'])) {
    json_error('Unknown page.', 422);
}

$title = trim((string)($in['meta_title'] ?? ''));
$desc  = trim((string)($in['meta_description'] ?? ''));
$pri   = trim((string)($in['primary_keywords'] ?? ''));
$sec   = trim((string)($in['secondary_keywords'] ?? ''));

$errors = [];
if (mb_strlen($title) > SEO_TITLE_MAX) {
    $errors['meta_title'] = 'Meta title must be ' . SEO_TITLE_MAX . ' characters or fewer.';
}
if (mb_strlen($desc) > SEO_DESC_MAX) {
    $errors['meta_description'] = 'Meta description must be ' . SEO_DESC_MAX . ' characters or fewer.';
}
if (mb_strlen($pri) > SEO_KEYWORDS_MAX) {
    $errors['primary_keywords'] = 'Keywords must be ' . SEO_KEYWORDS_MAX . ' characters or fewer.';
}
if (mb_strlen($sec) > SEO_KEYWORDS_MAX) {
    $errors['secondary_keywords'] = 'Keywords must be ' . SEO_KEYWORDS_MAX . ' characters or fewer.';
}
if ($errors) {
    json_error('Please fix the highlighted fields.', 422, ['errors' => $errors]);
}

$n = fn($v) => $v !== '' ? $v : null;
db()->prepare(
    'INSERT INTO seo_settings (page_key, meta_title, meta_description, primary_keywords, secondary_keywords) VALUES (?,?,?,?,?)
     ON DUPLICATE KEY UPDATE meta_title = VALUES(meta_title), meta_description = VALUES(meta_description),
       primary_keywords = VALUES(primary_keywords), secondary_keywords = VALUES(secondary_keywords)'
)->execute([$key, $n($title), $n($desc), $n($pri), $n($sec)]);

json_response(['success' => true, 'message' => 'SEO settings saved']);
