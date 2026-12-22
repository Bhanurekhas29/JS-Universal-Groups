<?php
// Footer: loaders and validation shared by the admin and public endpoints.

const FOOTER_LIMITS = ['badge' => 6, 'quick' => 30, 'destination' => 60, 'legal' => 6];
const FOOTER_TEXT_MAX = [
    'description' => 500, 'quick_links_title' => 60, 'destinations_title' => 60, 'offices_title' => 60,
    'first_office_text' => 80, 'second_office_text' => 80, 'hours_text' => 120, 'copyright_text' => 200,
];

const FOOTER_SOCIAL = ['youtube' => 'YouTube', 'facebook' => 'Facebook', 'instagram' => 'Instagram', 'twitter' => 'X (Twitter)', 'linkedin' => 'LinkedIn', 'google' => 'Google'];

function site_pages(): array
{
    static $pages = null;
    return $pages ??= require __DIR__ . '/../config/site_pages.php';
}

function load_footer(): array
{
    $row = db()->query('SELECT * FROM footer_settings WHERE id = 1')->fetch();
    if (!$row) {
        db()->exec('INSERT INTO footer_settings (id) VALUES (1)');
        $row = db()->query('SELECT * FROM footer_settings WHERE id = 1')->fetch();
    }
    $out = [];
    foreach (array_keys(FOOTER_TEXT_MAX) as $k) {
        $out[$k] = (string)($row[$k] ?? '');
    }
    foreach (array_keys(FOOTER_SOCIAL) as $k) {
        $out['social_' . $k] = (string)($row['social_' . $k] ?? '');
    }
    return $out;
}

// All list items grouped by kind, in order (admin view, includes hidden ones)
function load_footer_items(): array
{
    $rows = db()->query('SELECT kind, label, tone, target_type, page_key, url, visible FROM footer_items ORDER BY kind, sort_order, id')->fetchAll();
    $out = ['badge' => [], 'quick' => [], 'destination' => [], 'legal' => []];
    foreach ($rows as $r) {
        $item = ['label' => $r['label']];
        if ($r['kind'] === 'badge') {
            $item['tone'] = $r['tone'] === 'blue' ? 'blue' : 'gold';
        } elseif ($r['kind'] === 'quick' || $r['kind'] === 'legal') {
            $item['target_type'] = $r['target_type'] === 'custom' ? 'custom' : 'page';
            $item['page_key'] = (string)$r['page_key'];
            $item['url'] = (string)$r['url'];
        }
        if ($r['kind'] !== 'destination') {
            $item['visible'] = (bool)$r['visible'];
        }
        $out[$r['kind']][] = $item;
    }
    return $out;
}

function footer_page_options(): array
{
    $o = [];
    foreach (site_pages() as $key => $p) {
        $o[] = ['key' => $key, 'label' => $p['label']];
    }
    return $o;
}

// A custom link must be an https/http address or a path on this website
function valid_footer_url(string $u): bool
{
    if (preg_match('#^/[A-Za-z0-9/_\-.?=&\#%]*$#', $u)) {
        return true;
    }
    return (bool)filter_var($u, FILTER_VALIDATE_URL) && preg_match('#^https?://#i', $u);
}

function footer_href(array $item): ?string
{
    if (($item['target_type'] ?? 'page') === 'custom') {
        return $item['url'] !== '' ? $item['url'] : null;
    }
    return site_pages()[$item['page_key']]['route'] ?? null;
}
