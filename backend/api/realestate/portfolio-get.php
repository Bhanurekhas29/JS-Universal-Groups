<?php
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/realestate_portfolio.php';
require_page_access('real_estate');
json_response(['success' => true, 'section' => load_re_portfolio_settings(), 'cards' => load_re_portfolio_cards(), 'max_cards' => RE_PORTFOLIO_MAX]);
