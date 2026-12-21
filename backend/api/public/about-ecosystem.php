<?php
// Public: the About "JS Universal Ecosystem" section (no login). Hidden cards are left out.
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/about_eco.php';
require_once __DIR__ . '/../../includes/footer_settings.php';
$cards = array_values(array_map(fn($c) => ['icon' => $c['icon'], 'title' => $c['title'], 'description' => $c['description'],
    'button' => ($c['btn_label'] !== '' && ($c['btn_url'] !== '' || isset(site_pages()[$c['btn_page_key']]))) ? ['label' => $c['btn_label'], 'href' => $c['btn_url'] !== '' ? $c['btn_url'] : site_pages()[$c['btn_page_key']]['route']] : null],
    array_filter(load_about_eco_cards(), fn($c) => $c['visible'])));
json_response(['success' => true] + load_about_eco_settings() + ['cards' => $cards]);
