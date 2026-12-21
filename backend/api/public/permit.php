<?php
// Public: "European Work Permit Support" section. Empty when hidden.
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/overseas_extra.php';
[$s, $pts] = load_permit(true);
if (!$s['visible']) {
    json_response(['success' => true, 'heading' => '', 'intro' => '', 'help_title' => '', 'decide_title' => '', 'footnote' => '', 'help' => [], 'decide' => []]);
}
json_response(['success' => true, 'heading' => $s['heading'], 'intro' => $s['intro'], 'help_title' => $s['help_title'], 'decide_title' => $s['decide_title'], 'footnote' => $s['footnote'],
    'help' => array_column($pts['help'], 'text'), 'decide' => array_column($pts['decide'], 'text')]);
