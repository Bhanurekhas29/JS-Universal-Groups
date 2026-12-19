<?php
// Home page Hero: loaders and validation shared by the admin and public endpoints.
require_once __DIR__ . '/footer_settings.php'; // site_pages(), valid_footer_url()

const HERO_MAX_SLIDES = 6;
const HERO_TEXT_MAX = ['pill_text' => 80, 'side_text' => 120, 'headline' => 200, 'paragraph' => 500];

function load_hero(): array
{
    $row = db()->query('SELECT * FROM hero_settings WHERE id = 1')->fetch();
    if (!$row) {
        db()->exec('INSERT INTO hero_settings (id) VALUES (1)');
        $row = db()->query('SELECT * FROM hero_settings WHERE id = 1')->fetch();
    }
    $out = [];
    foreach (array_keys(HERO_TEXT_MAX) as $k) {
        $out[$k] = (string)($row[$k] ?? '');
    }
    foreach (['btn1', 'btn2'] as $b) {
        $out[$b] = [
            'enabled'     => (bool)$row[$b . '_enabled'],
            'label'       => (string)($row[$b . '_label'] ?? ''),
            'target_type' => $row[$b . '_type'] === 'custom' ? 'custom' : 'page',
            'page_key'    => (string)($row[$b . '_page_key'] ?? ''),
            'url'         => (string)($row[$b . '_url'] ?? ''),
        ];
    }
    return $out;
}

function load_hero_slides(): array
{
    $rows = db()->query('SELECT id, image, alt, number, title, text FROM hero_slides ORDER BY sort_order, id')->fetchAll();
    return array_map(fn($r) => [
        'id' => (int)$r['id'], 'image' => $r['image'], 'alt' => (string)$r['alt'],
        'number' => (string)$r['number'], 'title' => (string)$r['title'], 'text' => (string)$r['text'],
    ], $rows);
}
