<?php
// Real Estate page "Request a Coimbatore Property Consultation" form: loaders shared by the admin and public endpoints.
const RE_FORM_MAX_TYPES = 50;
const RE_FORM_TEXTS = [
    'heading' => 200, 'subtitle' => 400, 'name_label' => 60, 'name_hint' => 80, 'phone_label' => 60, 'phone_hint' => 80, 'type_label' => 80, 'locality_label' => 80, 'locality_hint' => 80, 'budget_label' => 80, 'budget_hint' => 80, 'consent_text' => 300, 'consent_link_label' => 60,
    'email_label' => 60, 'email_hint' => 80, 'btn_label' => 60, 'success_title' => 100, 'success_text' => 300, 'again_label' => 60,
];
// Division the enquiry is filed under in the Enquiries page (one of config/divisions.php).
const RE_FORM_DIVISION = 'Property, land and international real estate consultants';

function load_re_form_settings(): array
{
    $row = db()->query('SELECT * FROM realestate_form_settings WHERE id = 1')->fetch();
    if (!$row) {
        db()->exec('INSERT INTO realestate_form_settings (id) VALUES (1)');
        $row = db()->query('SELECT * FROM realestate_form_settings WHERE id = 1')->fetch();
    }
    $out = [];
    foreach (array_keys(RE_FORM_TEXTS) as $k) {
        $out[$k] = (string)$row[$k];
    }
    $out['consent_enabled'] = (bool)$row['consent_enabled'];
    return $out;
}

function load_re_form_types(): array
{
    $rows = db()->query('SELECT id, label, visible FROM realestate_form_types ORDER BY sort_order, id')->fetchAll();
    return array_map(fn($r) => ['label' => $r['label'], 'visible' => (bool)$r['visible']], $rows);
}

const RE_FORM_MAX_OPTIONS = 50;

// Locality / budget choices: kind is 'locality' or 'budget'.
function load_re_form_options(string $kind): array
{
    $st = db()->prepare('SELECT label, visible FROM realestate_form_options WHERE kind = ? ORDER BY sort_order, id');
    $st->execute([$kind]);
    return array_map(fn($r) => ['label' => $r['label'], 'visible' => (bool)$r['visible']], $st->fetchAll());
}
