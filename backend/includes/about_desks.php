<?php
// About page desk cards: loaders shared by the admin and public endpoints. Numbers are read from the Header settings.
require_once __DIR__ . '/contact_banner.php'; // banner_desks()

const ABOUT_DESKS_MAX = 40;

function load_about_desks_settings(): array
{
    $row = db()->query('SELECT * FROM about_desks_settings WHERE id = 1')->fetch();
    if (!$row) {
        db()->exec('INSERT INTO about_desks_settings (id) VALUES (1)');
        $row = db()->query('SELECT * FROM about_desks_settings WHERE id = 1')->fetch();
    }
    return ['initial_count' => max(1, (int)$row['initial_count']), 'more_label' => (string)$row['more_label'], 'less_label' => (string)$row['less_label']];
}

function load_about_desks(): array
{
    $rows = db()->query('SELECT * FROM about_desks ORDER BY sort_order, id')->fetchAll();
    return array_map(fn($r) => [
        'label' => (string)$r['label'], 'title' => $r['title'], 'description' => (string)$r['description'],
        'desk' => $r['desk'] === 'india' ? 'india' : 'dubai', 'visible' => (bool)$r['visible'],
    ], $rows);
}
