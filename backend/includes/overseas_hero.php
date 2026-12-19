<?php
// Overseas Jobs page, hero section: loader shared by the admin and public endpoints.
require_once __DIR__ . '/contact_banner.php'; // banner_desks(): WhatsApp numbers + message from the Header settings

function load_overseas_hero(): array
{
    $row = db()->query('SELECT * FROM overseas_hero_settings WHERE id = 1')->fetch();
    if (!$row) {
        db()->exec('INSERT INTO overseas_hero_settings (id) VALUES (1)');
        $row = db()->query('SELECT * FROM overseas_hero_settings WHERE id = 1')->fetch();
    }
    return [
        'pill' => (string)$row['pill'], 'heading' => (string)$row['heading'], 'paragraph' => (string)$row['paragraph'],
        'dubai' => ['enabled' => (bool)$row['dubai_enabled'], 'label' => (string)$row['dubai_label']],
        'india' => ['enabled' => (bool)$row['india_enabled'], 'label' => (string)$row['india_label']],
        'images' => [
            ['path' => $row['image_1'], 'alt' => (string)$row['alt_1']],
            ['path' => $row['image_2'], 'alt' => (string)$row['alt_2']],
        ],
    ];
}
