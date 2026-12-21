<?php
// Public: About page extra sections (no login). Hidden sections and hidden items are left out. WhatsApp buttons use the Header desk numbers.
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/about_sections.php';
require_once __DIR__ . '/../../includes/contact_banner.php';

$s = load_about_sections();
$vis = fn(array $l) => array_values(array_filter($l, fn($x) => !empty($x['visible'])));
$strip = fn(array $l, array $keys) => array_map(fn($x) => array_intersect_key($x, array_flip($keys)), $l);

$o = $s['overview'];
$overview = ($o['visible'] && $o['heading'] !== '') ? ['heading' => $o['heading'], 'paragraphs' => $o['paragraphs'], 'profile_title' => $o['profile_title'], 'rows' => $strip($vis($o['rows']), ['label', 'value'])] : null;

$st = $s['stand'];
$tiles = $strip($vis($st['tiles']), ['icon', 'title', 'description']);
$stand = ($st['visible'] && $st['heading'] !== '' && $tiles) ? ['heading' => $st['heading'], 'tiles' => $tiles] : null;

$t = $s['trust'];
$trust = null;
if ($t['visible'] && $t['heading'] !== '') {
    $href = (($t['btn_url'] ?? '') !== '') ? $t['btn_url'] : (site_pages()[$t['btn_page']]['route'] ?? null);
    $trust = ['heading' => $t['heading'], 'paragraph' => $t['paragraph'], 'image' => $t['image'] ?: null, 'image_alt' => $t['image_alt'],
        'activities_heading' => $t['activities_heading'], 'activities' => $strip($vis($t['activities']), ['title', 'place', 'date', 'description']),
        'button' => ($t['btn_label'] !== '' && $href) ? ['label' => $t['btn_label'], 'href' => $href, 'external' => preg_match('#^https?://#i', $href) === 1] : null];
}

$c = $s['connect'];
$connect = null;
if ($c['visible'] && $c['heading'] !== '') {
    $d = banner_desks();
    $q = $d['message'] !== '' ? '?text=' . rawurlencode($d['message']) : '';
    $buttons = [];
    foreach (['dubai' => 'teal', 'india' => 'gold'] as $k => $tone) {
        if ($c[$k . '_enabled'] && $c[$k . '_label'] !== '' && $d[$k]['digits'] !== '') {
            $buttons[] = ['kind' => 'whatsapp', 'tone' => $tone, 'label' => $c[$k . '_label'], 'href' => 'https://wa.me/' . $d[$k]['digits'] . $q, 'external' => true];
        }
    }
    if ($c['contact_enabled'] && $c['contact_label'] !== '') {
        $buttons[] = ['kind' => 'link', 'tone' => 'outline', 'label' => $c['contact_label'], 'href' => '/contact', 'external' => false];
    }
    $connect = ['heading' => $c['heading'], 'paragraph' => $c['paragraph'], 'buttons' => $buttons];
}

json_response(['success' => true, 'overview' => $overview, 'stand' => $stand, 'trust' => $trust, 'connect' => $connect, 'desks_heading' => $s['desks']['heading']]);
