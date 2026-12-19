<?php
// Public: everything the Home "Divisions" section needs (no login). Hidden cards are left out.
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/divisions.php';

$s = load_divisions();
$cards = [];
foreach (load_division_cards() as $c) {
    if (!$c['visible']) {
        continue;
    }
    $button = null;
    if ($c['btn_label'] !== '') {
        $href = footer_href($c);
        if ($href) {
            $button = ['label' => $c['btn_label'], 'href' => $href, 'external' => $c['target_type'] === 'custom' && preg_match('#^https?://#i', $href) === 1];
        }
    }
    $cards[] = ['image' => $c['image'], 'alt' => $c['alt'], 'label' => $c['label'], 'title' => $c['title'], 'description' => $c['description'], 'button' => $button, 'side_text' => $c['side_text']];
}
json_response(['success' => true, 'heading' => $s['heading'], 'paragraph' => $s['paragraph'], 'bg_image' => $s['bg_image'], 'cards' => $cards]);
