<?php
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/testimonials.php';
require_page_access('testimonials');
json_response(['success' => true, 'settings' => load_testimonial_settings(), 'items' => load_testimonials(), 'limit' => TESTIMONIAL_LIMIT]);
