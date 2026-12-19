<?php
// Home page "Contact Banner": loaders shared by the admin and public endpoints.
require_once __DIR__ . '/footer_settings.php';  // site_pages(), valid_footer_url(), footer_href()
require_once __DIR__ . '/header_settings.php';  // WhatsApp desk numbers + message are read from the Header settings

function load_banner(): array
{
    $row = db()->query('SELECT * FROM contact_banner_settings WHERE id = 1')->fetch();
    if (!$row) {
        db()->exec('INSERT INTO contact_banner_settings (id) VALUES (1)');
        $row = db()->query('SELECT * FROM contact_banner_settings WHERE id = 1')->fetch();
    }
    return [
        'heading' => (string)$row['heading'], 'highlight' => (string)$row['highlight'], 'paragraph' => (string)$row['paragraph'],
        'dubai' => ['enabled' => (bool)$row['dubai_enabled'], 'label' => (string)$row['dubai_label']],
        'india' => ['enabled' => (bool)$row['india_enabled'], 'label' => (string)$row['india_label']],
        'form'  => [
            'enabled' => (bool)$row['form_enabled'], 'label' => (string)$row['form_label'],
            'target_type' => $row['form_type'] === 'custom' ? 'custom' : 'page', 'page_key' => (string)$row['form_page_key'], 'url' => (string)$row['form_url'],
        ],
    ];
}

// Dubai / India numbers currently set on the Header page (for the admin hint and the public links).
function banner_desks(): array
{
    $h = header_to_array(load_header());
    $out = [];
    foreach (['dubai', 'india'] as $d) {
        $out[$d] = ['number' => (string)$h[$d . '_number'], 'digits' => phone_digits($h[$d . '_number'])];
    }
    $out['message'] = (string)$h['whatsapp_message'];
    return $out;
}
