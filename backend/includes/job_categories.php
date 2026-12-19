<?php
// Home page "In-Demand Job Categories" section: loaders shared by the admin and public endpoints.
require_once __DIR__ . '/footer_settings.php'; // site_pages(), valid_footer_url(), footer_href()

const JOBS_MAX_CARDS = 60;

function job_icon_keys(): array
{
    static $keys = null;
    return $keys ??= require __DIR__ . '/../config/job_icons.php';
}

function load_job_settings(): array
{
    $row = db()->query('SELECT * FROM job_categories_settings WHERE id = 1')->fetch();
    if (!$row) {
        db()->exec('INSERT INTO job_categories_settings (id) VALUES (1)');
        $row = db()->query('SELECT * FROM job_categories_settings WHERE id = 1')->fetch();
    }
    return [
        'heading' => (string)($row['heading'] ?? ''), 'paragraph' => (string)($row['paragraph'] ?? ''), 'bg_image' => $row['bg_image'],
        'initial_count' => max(1, (int)$row['initial_count']), 'more_label' => (string)($row['more_label'] ?? ''), 'less_label' => (string)($row['less_label'] ?? ''),
        'link' => [
            'enabled' => (bool)$row['btn_enabled'], 'label' => (string)($row['btn_label'] ?? ''),
            'target_type' => $row['btn_type'] === 'custom' ? 'custom' : 'page', 'page_key' => (string)($row['btn_page_key'] ?? ''), 'url' => (string)($row['btn_url'] ?? ''),
        ],
    ];
}

function load_job_cards(): array
{
    $rows = db()->query('SELECT icon, title, description, visible FROM job_categories ORDER BY sort_order, id')->fetchAll();
    return array_map(fn($r) => ['icon' => $r['icon'], 'title' => $r['title'], 'description' => (string)$r['description'], 'visible' => (bool)$r['visible']], $rows);
}
