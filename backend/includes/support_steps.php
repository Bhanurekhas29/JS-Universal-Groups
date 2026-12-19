<?php
// Overseas Jobs page "How We Support You": loaders shared by the admin and public endpoints.
require_once __DIR__ . '/job_categories.php'; // job_icon_keys()

const SUPPORT_MAX_STEPS = 60;

function load_support_settings(): array
{
    $row = db()->query('SELECT * FROM support_settings WHERE id = 1')->fetch();
    if (!$row) {
        db()->exec('INSERT INTO support_settings (id) VALUES (1)');
        $row = db()->query('SELECT * FROM support_settings WHERE id = 1')->fetch();
    }
    return [
        'heading' => (string)$row['heading'], 'subtitle' => (string)$row['subtitle'], 'bg_image' => $row['bg_image'],
        'initial_count' => max(1, (int)$row['initial_count']), 'more_label' => (string)$row['more_label'], 'less_label' => (string)$row['less_label'],
        'notice_enabled' => (bool)$row['notice_enabled'], 'notice_label' => (string)$row['notice_label'], 'notice_text' => (string)$row['notice_text'],
    ];
}

function load_support_steps(): array
{
    $rows = db()->query('SELECT * FROM support_steps ORDER BY sort_order, id')->fetchAll();
    return array_map(fn($r) => ['icon' => $r['icon'], 'title' => $r['title'], 'description' => (string)$r['description'], 'visible' => (bool)$r['visible']], $rows);
}
