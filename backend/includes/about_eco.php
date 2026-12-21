<?php
// About page "The JS Universal Ecosystem": loaders shared by the admin and public endpoints.
require_once __DIR__ . '/job_categories.php'; // job_icon_keys()

const ABOUT_ECO_MAX = 40;

function load_about_eco_settings(): array
{
    $row = db()->query('SELECT * FROM about_eco_settings WHERE id = 1')->fetch();
    if (!$row) {
        db()->exec('INSERT INTO about_eco_settings (id) VALUES (1)');
        $row = db()->query('SELECT * FROM about_eco_settings WHERE id = 1')->fetch();
    }
    return ['heading' => (string)$row['heading'], 'initial_count' => max(1, (int)$row['initial_count']), 'more_label' => (string)$row['more_label'], 'less_label' => (string)$row['less_label']];
}

function load_about_eco_cards(): array
{
    $rows = db()->query('SELECT * FROM about_eco_cards ORDER BY sort_order, id')->fetchAll();
    return array_map(fn($r) => ['icon' => $r['icon'], 'title' => $r['title'], 'description' => (string)$r['description'], 'btn_label' => (string)$r['btn_label'], 'btn_page_key' => (string)($r['btn_page_key'] ?: 'overseas_jobs'), 'btn_url' => (string)($r['btn_url'] ?? ''), 'visible' => (bool)$r['visible']], $rows);
}
