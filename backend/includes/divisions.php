<?php
// Home page "Divisions" section: loaders shared by the admin and public endpoints.
require_once __DIR__ . '/footer_settings.php'; // site_pages(), valid_footer_url(), footer_href()

const DIVISIONS_MAX_CARDS = 6;
const DIVISIONS_TEXT_MAX = ['heading' => 200, 'paragraph' => 400];

function load_divisions(): array
{
    $row = db()->query('SELECT * FROM divisions_settings WHERE id = 1')->fetch();
    if (!$row) {
        db()->exec('INSERT INTO divisions_settings (id) VALUES (1)');
        $row = db()->query('SELECT * FROM divisions_settings WHERE id = 1')->fetch();
    }
    return ['heading' => (string)($row['heading'] ?? ''), 'paragraph' => (string)($row['paragraph'] ?? ''), 'bg_image' => $row['bg_image']];
}

function load_division_cards(): array
{
    $rows = db()->query('SELECT * FROM division_cards ORDER BY sort_order, id')->fetchAll();
    return array_map(fn($r) => [
        'id' => (int)$r['id'], 'image' => $r['image'], 'alt' => (string)$r['alt'], 'label' => (string)$r['label'],
        'title' => (string)$r['title'], 'description' => (string)$r['description'], 'btn_label' => (string)$r['btn_label'],
        'target_type' => $r['btn_type'] === 'custom' ? 'custom' : 'page', 'page_key' => (string)$r['btn_page_key'], 'url' => (string)$r['btn_url'],
        'side_text' => (string)$r['side_text'], 'visible' => (bool)$r['visible'],
    ], $rows);
}
