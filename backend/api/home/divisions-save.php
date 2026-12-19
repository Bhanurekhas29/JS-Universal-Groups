<?php
// multipart/form-data: heading, paragraph, bg_image file / remove_bg flag, "cards" (JSON list) and card_image_<n> files (+ remove flag in the JSON).
// Images are saved in backend/media/divisions/ and only the path is stored in the database.
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/divisions.php';
require_once __DIR__ . '/../../includes/upload.php';
require_page_access('home', 'edit');
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_error('Method not allowed', 405);
}

$clean = fn($v) => trim(preg_replace('/\p{C}+/u', '', (string)$v) ?? '');
$errors = [];
$newlySaved = [];
$toDelete = [];

$heading = $clean($_POST['heading'] ?? '');
$paragraph = $clean($_POST['paragraph'] ?? '');
if ($heading === '') {
    $errors['heading'] = 'Heading is required.';
} elseif (mb_strlen($heading) > 200) {
    $errors['heading'] = 'Must be 200 characters or fewer.';
}
if (mb_strlen($paragraph) > 400) {
    $errors['paragraph'] = 'Must be 400 characters or fewer.';
}

// Background image
$current = load_divisions();
$bg = $current['bg_image'];
if (!empty($_FILES['bg_image']['name'])) {
    try {
        $new = save_uploaded_image($_FILES['bg_image'], 'divisions', 'Background image');
        $newlySaved[] = $new;
        if ($bg) {
            $toDelete[] = $bg;
        }
        $bg = $new;
    } catch (InvalidArgumentException $e) {
        $errors['bg_image'] = $e->getMessage();
    }
} elseif (($_POST['remove_bg'] ?? '0') === '1' && $bg) {
    $toDelete[] = $bg;
    $bg = null;
}

// Cards
$pages = site_pages();
$existing = [];
foreach (load_division_cards() as $c) {
    $existing[$c['id']] = $c;
}
$posted = json_decode((string)($_POST['cards'] ?? '[]'), true);
$posted = is_array($posted) ? array_values($posted) : [];
if (count($posted) > DIVISIONS_MAX_CARDS) {
    json_error('Too many cards.', 422);
}

$cards = [];
$used = [];
$limits = ['alt' => 150, 'label' => 100, 'title' => 120, 'description' => 400, 'btn_label' => 40, 'side_text' => 60];
foreach ($posted as $i => $p) {
    $p = is_array($p) ? $p : [];
    $id = isset($p['id']) && $p['id'] !== null ? (int)$p['id'] : null;
    if ($id !== null && !isset($existing[$id])) {
        json_error('A card no longer exists. Reload the page and try again.', 422);
    }
    $c = ['id' => $id, 'image' => $id ? $existing[$id]['image'] : null, 'visible' => !empty($p['visible']) ? 1 : 0];
    foreach ($limits as $f => $max) {
        $c[$f] = $clean($p[$f] ?? '');
        if (mb_strlen($c[$f]) > $max) {
            $errors["card_{$i}_$f"] = "Must be $max characters or fewer.";
        }
    }
    if ($c['title'] === '') {
        $errors["card_{$i}_title"] = 'Title is required.';
    }
    // Button: only checked when it has a label
    $type = ($p['target_type'] ?? '') === 'custom' ? 'custom' : 'page';
    $pageKey = (string)($p['page_key'] ?? '');
    $url = trim((string)($p['url'] ?? ''));
    if ($c['btn_label'] !== '') {
        if ($type === 'page' && !isset($pages[$pageKey])) {
            $errors["card_{$i}_target"] = 'Choose a page.';
        }
        if ($type === 'custom' && ($url === '' || mb_strlen($url) > 300 || !valid_footer_url($url))) {
            $errors["card_{$i}_target"] = 'Enter a full web address starting with https:// (or a path like /about).';
        }
    }
    $c['btn_type'] = $type;
    $c['btn_page_key'] = $type === 'page' && isset($pages[$pageKey]) ? $pageKey : null;
    $c['btn_url'] = $type === 'custom' ? $url : null;
    // Image: new file, remove, or keep
    $c['old'] = null;
    $fileKey = "card_image_$i";
    if (!empty($_FILES[$fileKey]['name'])) {
        try {
            $path = save_uploaded_image($_FILES[$fileKey], 'divisions', 'Card image');
            $newlySaved[] = $path;
            $c['old'] = $c['image'];
            $c['image'] = $path;
        } catch (InvalidArgumentException $e) {
            $errors["card_{$i}_image"] = $e->getMessage();
        }
    } elseif (!empty($p['remove_image']) && $c['image']) {
        $c['old'] = $c['image'];
        $c['image'] = null;
    }
    if ($id) {
        $used[$id] = true;
    }
    $cards[] = $c;
}

if ($errors) {
    foreach ($newlySaved as $p) {
        delete_media_file($p);
    }
    json_error('Please fix the highlighted fields.', 422, ['errors' => $errors]);
}

$n = fn($x) => $x !== '' ? $x : null;
$pdo = db();
$pdo->beginTransaction();
try {
    $pdo->prepare('UPDATE divisions_settings SET heading=?, paragraph=?, bg_image=? WHERE id = 1')->execute([$heading, $n($paragraph), $bg]);
    foreach ($existing as $id => $c) {
        if (!isset($used[$id])) {
            $pdo->prepare('DELETE FROM division_cards WHERE id = ?')->execute([$id]);
            if ($c['image']) {
                $toDelete[] = $c['image'];
            }
        }
    }
    $ins = $pdo->prepare('INSERT INTO division_cards (image, alt, label, title, description, btn_label, btn_type, btn_page_key, btn_url, side_text, visible, sort_order) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)');
    $upd = $pdo->prepare('UPDATE division_cards SET image=?, alt=?, label=?, title=?, description=?, btn_label=?, btn_type=?, btn_page_key=?, btn_url=?, side_text=?, visible=?, sort_order=? WHERE id=?');
    foreach ($cards as $i => $c) {
        $args = [$c['image'], $n($c['alt']), $n($c['label']), $c['title'], $n($c['description']), $n($c['btn_label']), $c['btn_type'], $c['btn_page_key'], $c['btn_url'], $n($c['side_text']), $c['visible'], $i + 1];
        if ($c['id']) {
            $upd->execute(array_merge($args, [$c['id']]));
            if ($c['old']) {
                $toDelete[] = $c['old'];
            }
        } else {
            $ins->execute($args);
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

json_response(['success' => true, 'message' => 'Divisions saved', 'section' => load_divisions(), 'cards' => load_division_cards()]);
