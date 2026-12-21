<?php
// About page extra sections (Company Overview, What We Stand For, Charitable Trust band, Connect banner, Desks heading).
// Each section is one row (section_key, JSON data). Images are files in backend/media/about; only the path is kept.
require_once __DIR__ . '/footer_settings.php';   // site_pages()
require_once __DIR__ . '/job_categories.php';    // job_icon_keys()
require_once __DIR__ . '/header_settings.php';

const ABOUT_SECTION_KEYS = ['overview', 'stand', 'trust', 'connect', 'desks'];

function about_section_defaults(): array
{
    return [
        'overview' => ['visible' => true, 'heading' => '', 'paragraphs' => [], 'profile_title' => '', 'rows' => []],
        'stand'    => ['visible' => true, 'heading' => '', 'tiles' => []],
        'trust'    => ['visible' => true, 'heading' => '', 'paragraph' => '', 'activities_heading' => '', 'activities' => [], 'btn_label' => '', 'btn_page' => 'charitable_trust', 'btn_url' => '', 'image' => '', 'image_alt' => ''],
        'connect'  => ['visible' => true, 'heading' => '', 'paragraph' => '', 'dubai_enabled' => true, 'dubai_label' => '', 'india_enabled' => true, 'india_label' => '', 'contact_enabled' => true, 'contact_label' => ''],
        'desks'    => ['heading' => ''],
    ];
}

function load_about_section(string $key): array
{
    $def = about_section_defaults()[$key];
    $st = db()->prepare('SELECT data FROM about_sections WHERE section_key = ?');
    $st->execute([$key]);
    $raw = $st->fetchColumn();
    $data = $raw ? json_decode((string)$raw, true) : null;
    return is_array($data) ? array_merge($def, $data) : $def;
}

function load_about_sections(): array
{
    $o = [];
    foreach (ABOUT_SECTION_KEYS as $k) {
        $o[$k] = load_about_section($k);
    }
    return $o;
}

function about_page_options(): array
{
    return footer_page_options();
}
