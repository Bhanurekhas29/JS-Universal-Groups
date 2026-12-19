<?php
// Public: everything the Real Estate hero needs (no login). The WhatsApp button uses the India desk number and message from the Header settings
// and is left out when that desk has no number.
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/realestate_hero.php';

$h = load_realestate_hero();
$d = banner_desks();
$wa = null;
if ($h['wa']['enabled'] && $h['wa']['label'] !== '' && $d['india']['digits'] !== '') {
    $q = $d['message'] !== '' ? '?text=' . rawurlencode($d['message']) : '';
    $wa = ['label' => $h['wa']['label'], 'href' => 'https://wa.me/' . $d['india']['digits'] . $q];
}
json_response([
    'success' => true, 'eyebrow' => $h['eyebrow'], 'brand_name' => $h['brand_name'], 'tagline' => $h['tagline'],
    'badge' => $h['badge']['enabled'] && $h['badge']['path'] ? ['path' => $h['badge']['path'], 'alt' => $h['badge']['alt']] : null,
    'heading' => $h['heading'], 'paragraph' => $h['paragraph'],
    'consult' => $h['consult']['enabled'] && $h['consult']['label'] !== '' ? ['label' => $h['consult']['label']] : null,
    'wa' => $wa,
    'photo' => $h['photo']['path'] ? ['path' => $h['photo']['path'], 'alt' => $h['photo']['alt']] : null,
]);
