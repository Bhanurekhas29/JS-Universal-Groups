<?php
// Charitable Trust popup: one row per part (section_key, JSON data), shared by the admin and public endpoints.
// Images are files in backend/media/charity; only the path is kept.

const CHARITY_KEYS = ['banner', 'about', 'initiatives', 'donation', 'contact'];
const CHARITY_MAX_CARDS = 12;

function charity_defaults(): array
{
    return [
        'banner'      => ['heading' => '', 'text' => '', 'button_label' => '', 'image' => '', 'image_alt' => ''],
        'about'       => ['visible' => true, 'heading' => '', 'paragraph' => '', 'vision_title' => '', 'vision_text' => '', 'mission_title' => '', 'mission_text' => ''],
        'initiatives' => ['visible' => true, 'heading' => '', 'subheading' => '', 'initial_count' => 4, 'more_label' => 'Show more', 'less_label' => 'Show less', 'cards' => []],
        'donation'    => ['visible' => true, 'heading' => '', 'paragraph' => '', 'account_holder' => '', 'bank_name' => '', 'account_number' => '', 'ifsc' => '', 'upi_id' => '', 'qr_image' => '', 'qr_title' => '', 'qr_text' => ''],
        'contact'     => ['visible' => true, 'heading' => '', 'phone' => '', 'email' => '', 'address' => ''],
    ];
}

function load_charity_section(string $key): array
{
    $def = charity_defaults()[$key];
    $st = db()->prepare('SELECT data FROM charity_popup WHERE section_key = ?');
    $st->execute([$key]);
    $raw = $st->fetchColumn();
    $data = $raw ? json_decode((string)$raw, true) : null;
    return is_array($data) ? array_merge($def, $data) : $def;
}

function load_charity_sections(): array
{
    $o = [];
    foreach (CHARITY_KEYS as $k) {
        $o[$k] = load_charity_section($k);
    }
    return $o;
}
