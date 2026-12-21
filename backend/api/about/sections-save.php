<?php
// multipart/form-data: "data" (JSON: {key, ...section fields}) and, for the trust band, an optional "image" file.
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/about_sections.php';
require_once __DIR__ . '/../../includes/upload.php';
require_page_access('about', 'edit');
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_error('Method not allowed', 405);
}
$in = json_decode((string)($_POST['data'] ?? ''), true);
$in = is_array($in) ? $in : [];
$key = (string)($in['key'] ?? '');
if (!in_array($key, ABOUT_SECTION_KEYS, true)) {
    json_error('Unknown section.', 422);
}
$clean = fn($v) => trim(preg_replace('/\p{C}+/u', '', (string)$v) ?? '');
$errors = [];
$text = function (array $src, string $f, int $max, bool $req = false, string $errKey = '') use ($clean, &$errors): string {
    $v = $clean($src[$f] ?? '');
    $k = $errKey !== '' ? $errKey : $f;
    if ($req && $v === '') {
        $errors[$k] = 'Required.';
    } elseif (mb_strlen($v) > $max) {
        $errors[$k] = "Must be $max characters or fewer.";
    }
    return $v;
};
$list = function (string $f, int $max) use ($in): array {
    $l = is_array($in[$f] ?? null) ? array_values($in[$f]) : [];
    if (count($l) > $max) {
        json_error("You can add up to $max items.", 422);
    }
    return array_map(fn($x) => is_array($x) ? $x : [], $l);
};
$bool = fn($f) => !empty($in[$f]);
$cur = load_about_section($key);
$newImage = null;
$oldImage = null;

switch ($key) {
    case 'overview':
        $d = ['visible' => $bool('visible'), 'heading' => $text($in, 'heading', 200, true), 'profile_title' => $text($in, 'profile_title', 80), 'paragraphs' => [], 'rows' => []];
        $paras = is_array($in['paragraphs'] ?? null) ? array_values($in['paragraphs']) : [];
        if (count($paras) > 6) {
            json_error('You can add up to 6 paragraphs.', 422);
        }
        foreach ($paras as $i => $p) {
            $d['paragraphs'][] = $text(['p' => $p], 'p', 1000, true, "paragraph_{$i}");
        }
        foreach ($list('rows', 12) as $i => $r) {
            $d['rows'][] = ['label' => $text($r, 'label', 80, true, "row_{$i}_label"), 'value' => $text($r, 'value', 200, true, "row_{$i}_value"), 'visible' => !empty($r['visible'])];
        }
        break;
    case 'stand':
        $d = ['visible' => $bool('visible'), 'heading' => $text($in, 'heading', 200, true), 'tiles' => []];
        $icons = job_icon_keys();
        foreach ($list('tiles', 9) as $i => $t) {
            $ic = (string)($t['icon'] ?? '');
            if (!in_array($ic, $icons, true)) {
                $errors["tile_{$i}_icon"] = 'Choose an icon.';
            }
            $d['tiles'][] = ['icon' => $ic, 'title' => $text($t, 'title', 100, true, "tile_{$i}_title"), 'description' => $text($t, 'description', 300, false, "tile_{$i}_description"), 'visible' => !empty($t['visible'])];
        }
        break;
    case 'trust':
        $page = (string)($in['btn_page'] ?? 'charitable_trust');
        if (!isset(site_pages()[$page])) {
            $errors['btn_page'] = 'Choose a page.';
        }
        $url = trim((string)($in['btn_url'] ?? ''));
        if ($url !== '' && (strlen($url) > 200 || !preg_match('#^(/[^\s]*|https?://[^\s]+)$#i', $url))) {
            $errors['btn_url'] = 'Enter a link that starts with / or https://.';
        }
        $d = ['visible' => $bool('visible'), 'heading' => $text($in, 'heading', 200, true), 'paragraph' => $text($in, 'paragraph', 1000), 'activities_heading' => $text($in, 'activities_heading', 100),
            'activities' => [], 'btn_label' => $text($in, 'btn_label', 60), 'btn_page' => $page, 'btn_url' => $url, 'image' => (string)$cur['image'], 'image_alt' => $text($in, 'image_alt', 150)];
        foreach ($list('activities', 12) as $i => $a) {
            $d['activities'][] = ['title' => $text($a, 'title', 150, true, "act_{$i}_title"), 'place' => $text($a, 'place', 100, false, "act_{$i}_place"), 'date' => $text($a, 'date', 60, false, "act_{$i}_date"),
                'description' => $text($a, 'description', 300, false, "act_{$i}_description"), 'visible' => !empty($a['visible'])];
        }
        if (!empty($in['remove_image'])) {
            $oldImage = $cur['image'] ?: null;
            $d['image'] = '';
        }
        if (!empty($_FILES['image']['name'])) {
            try {
                $newImage = save_uploaded_image($_FILES['image'], 'about', 'Photo');
                $oldImage = $cur['image'] ?: null;
                $d['image'] = $newImage;
            } catch (InvalidArgumentException $e) {
                $errors['image'] = $e->getMessage();
            }
        }
        break;
    case 'connect':
        $d = ['visible' => $bool('visible'), 'heading' => $text($in, 'heading', 200, true), 'paragraph' => $text($in, 'paragraph', 400),
            'dubai_enabled' => $bool('dubai_enabled'), 'dubai_label' => $text($in, 'dubai_label', 60), 'india_enabled' => $bool('india_enabled'), 'india_label' => $text($in, 'india_label', 60),
            'contact_enabled' => $bool('contact_enabled'), 'contact_label' => $text($in, 'contact_label', 60)];
        break;
    default: // desks
        $d = ['heading' => $text($in, 'heading', 200)];
}
if ($errors) {
    if ($newImage) {
        delete_media_file($newImage);
    }
    json_error('Please fix the highlighted fields.', 422, ['errors' => $errors]);
}
try {
    db()->prepare('INSERT INTO about_sections (section_key, data) VALUES (?, ?) ON DUPLICATE KEY UPDATE data = VALUES(data)')
        ->execute([$key, json_encode($d, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES)]);
} catch (Throwable $e) {
    if ($newImage) {
        delete_media_file($newImage);
    }
    throw $e;
}
if ($oldImage) {
    delete_media_file($oldImage);
}
json_response(['success' => true, 'message' => 'Saved', 'section' => load_about_section($key)]);
