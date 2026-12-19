<?php
// Real Estate page "Featured Coimbatore Portfolio": loaders shared by the admin and public endpoints.
const RE_PORTFOLIO_MAX = 60;

function load_re_portfolio_settings(): array
{
    $row = db()->query('SELECT * FROM realestate_portfolio_settings WHERE id = 1')->fetch();
    if (!$row) {
        db()->exec('INSERT INTO realestate_portfolio_settings (id) VALUES (1)');
        $row = db()->query('SELECT * FROM realestate_portfolio_settings WHERE id = 1')->fetch();
    }
    return ['heading' => (string)$row['heading'], 'subtitle' => (string)$row['subtitle'], 'all_label' => (string)$row['all_label'],
        'initial_count' => max(1, (int)$row['initial_count']), 'more_label' => (string)$row['more_label'], 'less_label' => (string)$row['less_label']];
}

function load_re_portfolio_cards(): array
{
    $rows = db()->query('SELECT * FROM realestate_portfolio_cards ORDER BY sort_order, id')->fetchAll();
    return array_map(fn($r) => [
        'id' => (int)$r['id'], 'image' => $r['image'], 'alt' => (string)$r['alt'], 'area' => (string)$r['area'], 'type' => (string)$r['type'],
        'title' => (string)$r['title'], 'description' => (string)$r['description'], 'price' => (string)$r['price'], 'btn_label' => (string)$r['btn_label'],
        'visible' => (bool)$r['visible'],
    ], $rows);
}
