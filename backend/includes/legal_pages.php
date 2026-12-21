<?php
// Legal pages: the three fixed pages shown as popups on the website.
const LEGAL_SLUGS = ['privacy-policy', 'terms-of-service', 'disclaimer'];
const LEGAL_BODY_MAX = 50000;

function load_legal_pages(): array
{
    $rows = db()->query('SELECT slug, title, updated_on, body, visible, show_date FROM legal_pages ORDER BY sort_order')->fetchAll();
    return array_map(fn($r) => [
        'slug'       => $r['slug'],
        'title'      => $r['title'],
        'updated_on' => $r['updated_on'] ?: '',
        'body'       => (string)$r['body'],
        'visible'    => (bool)$r['visible'],
        'show_date'  => (bool)$r['show_date'],
    ], $rows);
}
