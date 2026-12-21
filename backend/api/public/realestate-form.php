<?php
// Public: texts and visible property types of the Real Estate consultation form (no login).
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/realestate_form.php';
$types = array_values(array_map(fn($t) => $t['label'], array_filter(load_re_form_types(), fn($t) => $t['visible'])));
$vis = fn($k) => array_values(array_map(fn($o) => $o['label'], array_filter(load_re_form_options($k), fn($o) => $o['visible'])));
json_response(['success' => true] + load_re_form_settings() + ['types' => $types, 'localities' => $vis('locality'), 'budgets' => $vis('budget')]);
