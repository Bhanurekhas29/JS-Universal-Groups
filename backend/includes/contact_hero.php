<?php
// Contact page, hero section: loader shared by the admin and public endpoints.
function load_contact_hero(): array
{
    $row = db()->query('SELECT * FROM contact_hero_settings WHERE id = 1')->fetch();
    if (!$row) {
        db()->exec('INSERT INTO contact_hero_settings (id) VALUES (1)');
        $row = db()->query('SELECT * FROM contact_hero_settings WHERE id = 1')->fetch();
    }
    return [
        'pill' => (string)$row['pill'], 'heading' => (string)$row['heading'], 'paragraph' => (string)$row['paragraph'],
        'photo' => ['path' => $row['photo'], 'alt' => (string)$row['photo_alt']],
        'overlay_enabled' => (bool)$row['overlay_enabled'], 'overlay_strength' => (int)$row['overlay_strength'],
    ];
}
