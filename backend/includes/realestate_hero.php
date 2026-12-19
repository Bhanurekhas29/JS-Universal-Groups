<?php
// Real Estate page, hero section: loader shared by the admin and public endpoints.
require_once __DIR__ . '/contact_banner.php'; // banner_desks(): WhatsApp numbers + message from the Header settings

function load_realestate_hero(): array
{
    $row = db()->query('SELECT * FROM realestate_hero_settings WHERE id = 1')->fetch();
    if (!$row) {
        db()->exec('INSERT INTO realestate_hero_settings (id) VALUES (1)');
        $row = db()->query('SELECT * FROM realestate_hero_settings WHERE id = 1')->fetch();
    }
    return [
        'eyebrow' => (string)$row['eyebrow'], 'brand_name' => (string)$row['brand_name'], 'tagline' => (string)$row['tagline'],
        'badge' => ['enabled' => (bool)$row['badge_enabled'], 'path' => $row['badge_image'], 'alt' => (string)$row['badge_alt']],
        'heading' => (string)$row['heading'], 'paragraph' => (string)$row['paragraph'],
        'consult' => ['enabled' => (bool)$row['consult_enabled'], 'label' => (string)$row['consult_label']],
        'wa' => ['enabled' => (bool)$row['wa_enabled'], 'label' => (string)$row['wa_label']],
        'photo' => ['path' => $row['photo'], 'alt' => (string)$row['photo_alt']],
    ];
}
