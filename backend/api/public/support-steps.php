<?php
// Public: everything the Overseas Jobs "How We Support You" section needs (no login). Hidden cards are left out.
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/support_steps.php';

$s = load_support_settings();
$steps = array_values(array_map(fn($c) => ['icon' => $c['icon'], 'title' => $c['title'], 'description' => $c['description']], array_filter(load_support_steps(), fn($c) => $c['visible'])));
if (!$s['notice_enabled'] || trim($s['notice_text']) === '') {
    $s['notice_label'] = '';
    $s['notice_text'] = '';
}
unset($s['notice_enabled']);
json_response(['success' => true] + $s + ['steps' => $steps]);
