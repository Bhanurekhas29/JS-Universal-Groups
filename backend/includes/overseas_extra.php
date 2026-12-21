<?php
// Overseas Jobs page: "Who Can Apply" and "European Work Permit Support" sections.
const ELIGIBILITY_MAX = 12;
const PERMIT_MAX = 12;

function oe_clean($v): string
{
    return trim(preg_replace('/[^\P{C}]+/u', '', (string)$v) ?? '');
}

function load_eligibility(bool $onlyVisible = false): array
{
    $s = db()->query('SELECT visible, heading, subtitle FROM eligibility_settings WHERE id = 1')->fetch() ?: ['visible' => 1, 'heading' => '', 'subtitle' => ''];
    $rows = db()->query('SELECT icon, title, description, visible FROM eligibility_cards ORDER BY sort_order, id')->fetchAll();
    $cards = [];
    foreach ($rows as $r) {
        if ($onlyVisible && !$r['visible']) {
            continue;
        }
        $cards[] = ['icon' => $r['icon'], 'title' => $r['title'], 'description' => $r['description'], 'visible' => (bool)$r['visible']];
    }
    return [['visible' => (bool)$s['visible'], 'heading' => $s['heading'], 'subtitle' => $s['subtitle']], $cards];
}

function load_permit(bool $onlyVisible = false): array
{
    $s = db()->query('SELECT visible, heading, intro, help_title, decide_title, footnote FROM permit_settings WHERE id = 1')->fetch()
        ?: ['visible' => 1, 'heading' => '', 'intro' => '', 'help_title' => '', 'decide_title' => '', 'footnote' => ''];
    $pts = ['help' => [], 'decide' => []];
    foreach (db()->query('SELECT side, text, visible FROM permit_points ORDER BY sort_order, id')->fetchAll() as $r) {
        if ($onlyVisible && !$r['visible']) {
            continue;
        }
        $pts[$r['side']][] = ['text' => $r['text'], 'visible' => (bool)$r['visible']];
    }
    $s['visible'] = (bool)$s['visible'];
    return [$s, $pts];
}
