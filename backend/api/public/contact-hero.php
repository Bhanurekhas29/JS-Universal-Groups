<?php
// Public: everything the Contact hero needs (no login).
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/contact_hero.php';
$h = load_contact_hero();
json_response(['success' => true, 'pill' => $h['pill'], 'heading' => $h['heading'], 'paragraph' => $h['paragraph'],
    'photo' => $h['photo']['path'] ? ['path' => $h['photo']['path'], 'alt' => $h['photo']['alt']] : null,
    'overlay' => $h['overlay_enabled'] ? $h['overlay_strength'] : 0]);
