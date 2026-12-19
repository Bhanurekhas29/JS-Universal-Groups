<?php
// About page, hero section: loader shared by the admin and public endpoints.
function load_about_hero(): array
{
    $row = db()->query('SELECT * FROM about_hero_settings WHERE id = 1')->fetch();
    if (!$row) {
        db()->exec('INSERT INTO about_hero_settings (id) VALUES (1)');
        $row = db()->query('SELECT * FROM about_hero_settings WHERE id = 1')->fetch();
    }
    return [
        'pill' => (string)$row['pill'], 'heading' => (string)$row['heading'], 'paragraph' => (string)$row['paragraph'],
        'photo' => ['path' => $row['photo'], 'alt' => (string)$row['photo_alt']],
    ];
}
