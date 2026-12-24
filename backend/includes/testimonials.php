<?php
// Testimonials (reviews copied from Google by the client): loaders shared by the admin and public endpoints.
// Photos are files in backend/media/testimonials; only the path is kept.

const TESTIMONIAL_LIMIT = 100;
const TESTIMONIAL_TEXT_MAX = 1500;
const TESTIMONIAL_SHOW_AS = ['photo', 'initials', 'none'];

function load_testimonial_settings(): array
{
    $row = db()->query('SELECT * FROM testimonial_settings WHERE id = 1')->fetch();
    if (!$row) {
        db()->exec("INSERT INTO testimonial_settings (id, heading) VALUES (1, 'What our clients say')");
        $row = db()->query('SELECT * FROM testimonial_settings WHERE id = 1')->fetch();
    }
    return ['visible' => (bool)$row['visible'], 'eyebrow' => (string)$row['eyebrow'], 'heading' => (string)$row['heading'],
        'rating' => (string)$row['rating'], 'review_count' => (string)$row['review_count'], 'count_label' => (string)$row['count_label']];
}

function load_testimonials(): array
{
    $rows = db()->query('SELECT * FROM testimonials ORDER BY sort_order, id')->fetchAll();
    return array_map(fn($r) => ['id' => (int)$r['id'], 'name' => $r['name'], 'rating' => (int)$r['rating'], 'body' => (string)$r['body'],
        'show_as' => $r['show_as'], 'photo' => (string)($r['photo'] ?? ''), 'visible' => (bool)$r['visible']], $rows);
}
