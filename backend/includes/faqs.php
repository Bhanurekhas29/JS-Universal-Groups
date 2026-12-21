<?php
// FAQ sections: one per website page.
const FAQ_PAGES = ['home' => 'Home', 'overseas_jobs' => 'Overseas Jobs', 'real_estate' => 'Real Estate', 'about' => 'About', 'contact' => 'Contact'];
const FAQ_LIMIT = 30;       // questions per page
const FAQ_ANSWER_MAX = 2000;

function load_faqs(bool $onlyVisible = false): array
{
    $settings = [];
    foreach (db()->query('SELECT page_key, heading, visible, initial_count, more_label, less_label FROM faq_settings')->fetchAll() as $r) {
        $settings[$r['page_key']] = [
            'heading' => $r['heading'], 'visible' => (bool)$r['visible'], 'initial_count' => (int)$r['initial_count'],
            'more_label' => $r['more_label'], 'less_label' => $r['less_label'],
        ];
    }
    $items = array_fill_keys(array_keys(FAQ_PAGES), []);
    foreach (db()->query('SELECT page_key, question, answer, visible FROM faq_items ORDER BY page_key, sort_order, id')->fetchAll() as $r) {
        if (!isset($items[$r['page_key']]) || ($onlyVisible && !$r['visible'])) {
            continue;
        }
        $items[$r['page_key']][] = ['question' => $r['question'], 'answer' => $r['answer'], 'visible' => (bool)$r['visible']];
    }
    foreach (FAQ_PAGES as $k => $_) {
        $settings[$k] ??= ['heading' => 'Frequently Asked Questions', 'visible' => true, 'initial_count' => 10, 'more_label' => 'Show more', 'less_label' => 'Show less'];
    }
    return [$settings, $items];
}
