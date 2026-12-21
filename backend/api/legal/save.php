<?php
// Saves the three legal pages (title, text, visible; the date is automatic). Needs Edit on Legal Pages.
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/legal_pages.php';
require_page_access('legal_pages', 'edit');
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_error('Method not allowed', 405);
}
$in = json_input();
$rows = is_array($in['items'] ?? null) ? $in['items'] : [];
$errors = [];
$clean = [];
foreach ($rows as $r) {
    $slug = (string)($r['slug'] ?? '');
    if (!in_array($slug, LEGAL_SLUGS, true)) {
        continue;
    }
    $title = trim(preg_replace('/\p{C}+/u', '', (string)($r['title'] ?? '')) ?? '');
    $body = str_replace(["\r\n", "\r"], "\n", (string)($r['body'] ?? ''));
    $body = preg_replace('/[^\P{C}\n\t]+/u', '', $body) ?? '';
    if ($title === '') {
        $errors["{$slug}_title"] = 'Title is required.';
    } elseif (mb_strlen($title) > 100) {
        $errors["{$slug}_title"] = 'Must be 100 characters or fewer.';
    }
    if (mb_strlen($body) > LEGAL_BODY_MAX) {
        $errors["{$slug}_body"] = 'Text is too long (limit ' . LEGAL_BODY_MAX . ' characters).';
    }
    $clean[$slug] = [$title, trim($body), !empty($r['visible']) ? 1 : 0, !empty($r['show_date']) ? 1 : 0];
}
if ($errors) {
    json_error('Please fix the highlighted fields.', 422, ['errors' => $errors]);
}
// "Last updated" is set automatically, only when the title or text actually changed
$old = [];
foreach (load_legal_pages() as $p) {
    $old[$p['slug']] = $p;
}
$up = db()->prepare('UPDATE legal_pages SET title = ?, body = ?, visible = ?, show_date = ?, updated_on = ? WHERE slug = ?');
foreach ($clean as $slug => $v) {
    $changed = !isset($old[$slug]) || $old[$slug]['title'] !== $v[0] || $old[$slug]['body'] !== $v[1];
    $up->execute([$v[0], $v[1], $v[2], $v[3], $changed ? date('Y-m-d') : ($old[$slug]['updated_on'] ?: null), $slug]);
}
json_response(['success' => true, 'message' => 'Legal pages saved', 'items' => load_legal_pages()]);
