<?php
// Public: the Home page testimonials (no login). Hidden reviews are left out; a photo is sent only when it should show.
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/testimonials.php';

$s = load_testimonial_settings();
$items = [];
foreach (load_testimonials() as $t) {
    if (!$t['visible']) {
        continue;
    }
    $photo = $t['show_as'] === 'photo' ? $t['photo'] : '';
    $items[] = ['id' => $t['id'], 'name' => $t['name'], 'rating' => $t['rating'], 'body' => $t['body'],
        'show_as' => $t['show_as'] === 'photo' && $photo === '' ? 'initials' : $t['show_as'], 'photo' => $photo ?: null];
}
if (!$s['visible'] || !$items) {
    json_response(['success' => true, 'section' => null]);
}
unset($s['visible']);
json_response(['success' => true, 'section' => $s + ['items' => $items]]);
