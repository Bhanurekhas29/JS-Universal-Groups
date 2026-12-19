<?php
// Overseas Jobs page "Available Job Opportunities": loaders shared by the admin and public endpoints.
require_once __DIR__ . '/job_categories.php'; // job_icon_keys()

const JOB_OPPS_MAX_CARDS = 60;
const JOB_OPPS_MAX_COUNTRIES = 30;

function load_opps_settings(): array
{
    $row = db()->query('SELECT * FROM job_opps_settings WHERE id = 1')->fetch();
    if (!$row) {
        db()->exec('INSERT INTO job_opps_settings (id) VALUES (1)');
        $row = db()->query('SELECT * FROM job_opps_settings WHERE id = 1')->fetch();
    }
    return [
        'heading' => (string)$row['heading'], 'subtitle' => (string)$row['subtitle'], 'count_label' => (string)$row['count_label'],
        'all_label' => (string)$row['all_label'], 'empty_text' => (string)$row['empty_text'], 'bg_image' => $row['bg_image'],
        'initial_count' => max(1, (int)$row['initial_count']), 'more_label' => (string)$row['more_label'], 'less_label' => (string)$row['less_label'],
    ];
}

function load_opps_countries(): array
{
    $rows = db()->query('SELECT id, name, visible FROM job_opps_countries ORDER BY sort_order, id')->fetchAll();
    return array_map(fn($r) => ['id' => (int)$r['id'], 'name' => $r['name'], 'visible' => (bool)$r['visible']], $rows);
}

// Cards with the ids of their countries (in the order the admin picked them).
function load_opps_cards(): array
{
    $pairs = [];
    foreach (db()->query('SELECT card_id, country_id FROM job_opps_card_countries ORDER BY card_id, position')->fetchAll() as $p) {
        $pairs[(int)$p['card_id']][] = (int)$p['country_id'];
    }
    $rows = db()->query('SELECT * FROM job_opps_cards ORDER BY sort_order, id')->fetchAll();
    return array_map(fn($r) => [
        'icon' => $r['icon'], 'tag' => (string)$r['tag'], 'title' => $r['title'], 'description' => (string)$r['description'],
        'btn_label' => (string)$r['btn_label'], 'visible' => (bool)$r['visible'], 'countries' => $pairs[(int)$r['id']] ?? [],
    ], $rows);
}
