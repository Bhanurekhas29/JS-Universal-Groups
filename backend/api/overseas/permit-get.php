<?php
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/overseas_extra.php';
require_page_access('overseas_jobs');
[$s, $pts] = load_permit();
json_response(['success' => true, 'section' => $s, 'points' => $pts, 'max' => PERMIT_MAX]);
