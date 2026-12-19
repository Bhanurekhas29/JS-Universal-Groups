<?php
// multipart/form-data: hero texts, button fields, "slides" (JSON list) and slide_image_<n> files.
// Slide images are saved in backend/media/hero/ and only the path is stored in the database.
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/hero.php';
require_once __DIR__ . '/../../includes/upload.php';
require_page_access('home', 'edit');
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_error('Method not allowed', 405);
}

$clean = fn($v) => trim(preg_replace('/\p{C}+/u', '', (string)$v) ?? '');
$errors = [];

$text = [];
foreach (HERO_TEXT_MAX as $k => $max) {
    $text[$k] = $clean($_POST[$k] ?? '');
    if (mb_strlen($text[$k]) > $max) {
        $errors[$k] = "Must be $max characters or fewer.";
    }
}
if ($text['headline'] === '') {
    $errors['headline'] = 'Headline is required.';
}

// Buttons
$pages = site_pages();
$btn = [];
foreach (['btn1', 'btn2'] as $b) {
    $enabled = ($_POST[$b . '_enabled'] ?? '0') === '1';
    $label = $clean($_POST[$b . '_label'] ?? '');
    $type = ($_POST[$b . '_type'] ?? '') === 'custom' ? 'custom' : 'page';
    $pageKey = (string)($_POST[$b . '_page_key'] ?? '');
    $url = trim((string)($_POST[$b . '_url'] ?? ''));
    if (mb_strlen($label) > 40) {
        $errors[$b . '_label'] = 'Must be 40 characters or fewer.';
    }
    if ($enabled) {
        if ($label === '') {
            $errors[$b . '_label'] = 'Button label is required while the button is on.';
        }
        if ($type === 'page' && !isset($pages[$pageKey])) {
            $errors[$b . '_target'] = 'Choose a page.';
        }
        if ($type === 'custom' && ($url === '' || mb_strlen($url) > 300 || !valid_footer_url($url))) {
            $errors[$b . '_target'] = 'Enter a full web address starting with https:// (or a path like /about).';
        }
    }
    $btn[$b] = ['enabled' => $enabled, 'label' => $label, 'type' => $type, 'page_key' => $type === 'page' && isset($pages[$pageKey]) ? $pageKey : null, 'url' => $type === 'custom' ? $url : null];
}

// Slides
$existing = [];
foreach (load_hero_slides() as $s) {
    $existing[$s['id']] = $s;
}
$posted = json_decode((string)($_POST['slides'] ?? '[]'), true);
$posted = is_array($posted) ? array_values($posted) : [];
if (count($posted) > HERO_MAX_SLIDES) {
    json_error('Too many slides.', 422);
}

$slides = [];
$newlySaved = [];
$used = [];
foreach ($posted as $i => $p) {
    $p = is_array($p) ? $p : [];
    $id = isset($p['id']) && $p['id'] !== null ? (int)$p['id'] : null;
    if ($id !== null && !isset($existing[$id])) {
        json_error('A slide no longer exists. Reload the page and try again.', 422);
    }
    $slide = [
        'id' => $id, 'image' => $id ? $existing[$id]['image'] : null, 'old' => null,
        'alt' => $clean($p['alt'] ?? ''), 'number' => $clean($p['number'] ?? ''), 'title' => $clean($p['title'] ?? ''), 'text' => $clean($p['text'] ?? ''),
    ];
    foreach (['alt' => 150, 'number' => 20, 'title' => 80, 'text' => 150] as $f => $max) {
        if (mb_strlen($slide[$f]) > $max) {
            $errors["slide_{$i}_$f"] = "Must be $max characters or fewer.";
        }
    }
    $fileKey = "slide_image_$i";
    if (!empty($_FILES[$fileKey]['name'])) {
        try {
            $path = save_uploaded_image($_FILES[$fileKey], 'hero', 'Slide image');
            $newlySaved[] = $path;
            $slide['old'] = $slide['image'];
            $slide['image'] = $path;
        } catch (InvalidArgumentException $e) {
            $errors["slide_{$i}_image"] = $e->getMessage();
        }
    } elseif ($slide['image'] === null) {
        $errors["slide_{$i}_image"] = 'Choose an image for this slide.';
    }
    if ($id) {
        $used[$id] = true;
    }
    $slides[] = $slide;
}

if ($errors) {
    foreach ($newlySaved as $p) {
        delete_media_file($p);
    }
    json_error('Please fix the highlighted fields.', 422, ['errors' => $errors]);
}

$n = fn($x) => $x !== '' ? $x : null;
$pdo = db();
$toDelete = [];
$pdo->beginTransaction();
try {
    $pdo->prepare(
        'UPDATE hero_settings SET pill_text=?, side_text=?, headline=?, paragraph=?,
         btn1_enabled=?, btn1_label=?, btn1_type=?, btn1_page_key=?, btn1_url=?, btn2_enabled=?, btn2_label=?, btn2_type=?, btn2_page_key=?, btn2_url=? WHERE id = 1'
    )->execute([
        $n($text['pill_text']), $n($text['side_text']), $text['headline'], $n($text['paragraph']),
        (int)$btn['btn1']['enabled'], $n($btn['btn1']['label']), $btn['btn1']['type'], $btn['btn1']['page_key'], $btn['btn1']['url'],
        (int)$btn['btn2']['enabled'], $n($btn['btn2']['label']), $btn['btn2']['type'], $btn['btn2']['page_key'], $btn['btn2']['url'],
    ]);
    // Slides removed in the form
    foreach ($existing as $id => $s) {
        if (!isset($used[$id])) {
            $pdo->prepare('DELETE FROM hero_slides WHERE id = ?')->execute([$id]);
            $toDelete[] = $s['image'];
        }
    }
    $ins = $pdo->prepare('INSERT INTO hero_slides (image, alt, number, title, text, sort_order) VALUES (?,?,?,?,?,?)');
    $upd = $pdo->prepare('UPDATE hero_slides SET image=?, alt=?, number=?, title=?, text=?, sort_order=? WHERE id=?');
    foreach ($slides as $i => $s) {
        if ($s['id']) {
            $upd->execute([$s['image'], $n($s['alt']), $n($s['number']), $n($s['title']), $n($s['text']), $i + 1, $s['id']]);
            if ($s['old']) {
                $toDelete[] = $s['old'];
            }
        } else {
            $ins->execute([$s['image'], $n($s['alt']), $n($s['number']), $n($s['title']), $n($s['text']), $i + 1]);
        }
    }
    $pdo->commit();
} catch (Throwable $e) {
    $pdo->rollBack();
    foreach ($newlySaved as $p) {
        delete_media_file($p);
    }
    throw $e;
}
foreach ($toDelete as $p) {
    delete_media_file($p); // replaced or removed images are deleted from disk
}

json_response(['success' => true, 'message' => 'Hero saved', 'hero' => load_hero(), 'slides' => load_hero_slides()]);
