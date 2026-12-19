<?php
// Home page "Target European Destinations" section: loaders shared by the admin and public endpoints.
require_once __DIR__ . '/footer_settings.php'; // site_pages(), valid_footer_url(), footer_href()

const TARGET_DEST_MAX = 60;

function load_target_settings(): array
{
    $row = db()->query('SELECT * FROM target_destinations_settings WHERE id = 1')->fetch();
    if (!$row) {
        db()->exec('INSERT INTO target_destinations_settings (id) VALUES (1)');
        $row = db()->query('SELECT * FROM target_destinations_settings WHERE id = 1')->fetch();
    }
    return [
        'heading' => (string)($row['heading'] ?? ''), 'paragraph' => (string)($row['paragraph'] ?? ''),
        'initial_count' => max(1, (int)$row['initial_count']), 'more_label' => (string)($row['more_label'] ?? ''), 'less_label' => (string)($row['less_label'] ?? ''),
        'link' => [
            'enabled' => (bool)$row['link_enabled'], 'label' => (string)($row['link_label'] ?? ''),
            'target_type' => $row['link_type'] === 'custom' ? 'custom' : 'page', 'page_key' => (string)($row['link_page_key'] ?? ''), 'url' => (string)($row['link_url'] ?? ''),
        ],
    ];
}

function load_target_cards(): array
{
    $rows = db()->query('SELECT country, roles, visible FROM target_destinations ORDER BY sort_order, id')->fetchAll();
    return array_map(fn($r) => ['country' => $r['country'], 'roles' => (string)$r['roles'], 'visible' => (bool)$r['visible']], $rows);
}
