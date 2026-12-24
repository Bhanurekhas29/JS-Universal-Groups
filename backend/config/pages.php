<?php
// Stable page keys used for permissions. Keep in sync with frontend/src/admin/config/menu.js.
// group:   main | access (Super Admin only, never in the Page access table) | pages
// actions: which of view/add/edit/delete apply to the page (others are not offered or accepted)
// seo:     true when the page gets its own tab in SEO Settings
// The PAGES-group actions are provisional (all four) until they are decided per page.

$all = ['view', 'add', 'edit', 'delete'];

return [
    'dashboard'      => ['group' => 'main', 'actions' => ['view']],
    'enquiries'      => ['group' => 'main', 'actions' => ['view', 'edit', 'delete']], // delete = archive (soft delete)

    'users'          => ['group' => 'access', 'actions' => ['view']],
    'brand'          => ['group' => 'access', 'actions' => ['view']],
    'seo'            => ['group' => 'access', 'actions' => ['view']],
    'email'          => ['group' => 'access', 'actions' => ['view']],

    'home'           => ['group' => 'pages', 'actions' => ['view', 'edit'], 'seo' => true], // sections are edited inside the Home page: no Add or Delete
    'overseas_jobs'  => ['group' => 'pages', 'actions' => ['view', 'edit'], 'seo' => true], // sections are edited inside the page: no Add or Delete
    'real_estate'    => ['group' => 'pages', 'actions' => ['view', 'edit'], 'seo' => true], // sections are edited inside the page: no Add or Delete
    'about'          => ['group' => 'pages', 'actions' => ['view', 'edit'], 'seo' => true], // sections are edited inside the page: no Add or Delete
    'contact'        => ['group' => 'pages', 'actions' => ['view', 'edit'], 'seo' => true], // sections are edited inside the page: no Add or Delete
    'charitable_popup' => ['group' => 'pages', 'actions' => ['view', 'edit']], // Charitable Trust popup, edited in tabs
    'header'         => ['group' => 'pages', 'actions' => ['view', 'edit']], // one settings form: no Add or Delete
    'footer'         => ['group' => 'pages', 'actions' => ['view', 'edit']], // lists are managed inside one form: no Add or Delete
    'floating_icons' => ['group' => 'pages', 'actions' => $all],
    'legal_pages'    => ['group' => 'pages', 'actions' => $all],
    'faqs'           => ['group' => 'pages', 'actions' => $all],
    'testimonials'   => ['group' => 'pages', 'actions' => $all],
];
