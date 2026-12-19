<?php
// Public: everything the Home hero needs (no login).
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/hero.php';

$h = load_hero();
$buttons = [];
foreach (['btn1', 'btn2'] as $b) {
    $btn = $h[$b];
    if (!$btn['enabled'] || $btn['label'] === '') {
        continue;
    }
    $href = footer_href($btn);
    if ($href) {
        $buttons[] = ['label' => $btn['label'], 'href' => $href, 'external' => $btn['target_type'] === 'custom' && preg_match('#^https?://#i', $href) === 1, 'style' => $b === 'btn1' ? 'primary' : 'outline'];
    }
}

json_response([
    'success'   => true,
    'pill'      => $h['pill_text'],
    'side_text' => $h['side_text'],
    'headline'  => $h['headline'],
    'paragraph' => $h['paragraph'],
    'buttons'   => $buttons,
    'slides'    => array_map(fn($s) => ['image' => $s['image'], 'alt' => $s['alt'], 'number' => $s['number'], 'title' => $s['title'], 'text' => $s['text']], load_hero_slides()),
]);
