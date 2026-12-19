<?php
// Public: everything the About hero needs (no login).
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/about_hero.php';
$h = load_about_hero();
json_response(['success' => true, 'pill' => $h['pill'], 'heading' => $h['heading'], 'paragraph' => $h['paragraph'],
    'photo' => $h['photo']['path'] ? ['path' => $h['photo']['path'], 'alt' => $h['photo']['alt']] : null]);
