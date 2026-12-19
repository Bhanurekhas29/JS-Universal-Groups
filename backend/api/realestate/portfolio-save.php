<?php
// multipart/form-data: section texts, "cards" (JSON list) and card_image_<n> files (+ remove_image flag in the JSON).
// Images are saved in backend/media/realestate/ and only the path is stored in the database.
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/realestate_portfolio.php';
require_once __DIR__ . '/../../includes/upload.php';
require_page_access('real_estate', 'edit');
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_error('Method not allowed', 405);
}

$clean = fn($v) => trim(preg_replace('/\p{C}+/u', '', (string)$v) ?? '');
$errors = [];
$newlySaved = [];
$toDelete = [];

$t = [];
foreach (['heading' => 200, 'subtitle' => 400, 'all_label' => 40, 'more_label' => 40, 'less_label' => 40] as $k => $max) {
    $t[$k] = $clean($_POST[$k] ?? '');
    if (mb_strlen($t[$k]) > $max) {
        $errors[$k] = "Must be $max characters or fewer.";
    }
}
foreach (['heading', 'all_label', 'more_label', 'less_label'] as $k) {
    if ($t[$k] === '') {
        $errors[$k] = 'Required.';
    }
}
$initial = (int)($_POST['initial_count'] ?? 0);
if ($initial < 1 || $initial > 24) {
    $errors['initial_count'] = 'Enter a number from 1 to 24.';
}

$existing = [];
foreach (load_re_portfolio_cards() as $c) {
    $existing[$c['id']] = $c;
}
$posted = json_decode((string)($_POST['cards'] ?? '[]'), true);
$posted = is_array($posted) ? array_values($posted) : [];
if (count($posted) > RE_PORTFOLIO_MAX) {
    json_error('Too many cards.', 422);
}

$cards = [];
$used = [];
$limits = ['alt' => 150, 'area' => 40, 'type' => 40, 'title' => 120, 'description' => 300, 'price' => 60, 'btn_label' => 40];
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
    if ($c['type'] === '') {
        $errors["card_{$i}_type"] = 'Type is required (it makes the filter chips).';
    }
    $c['old'] = null;
    $fileKey = "card_image_$i";
    if (!empty($_FILES[$fileKey]['name'])) {
        try {
            $path = save_uploaded_image($_FILES[$fileKey], 'realestate', 'Card photo');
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
    $pdo->prepare('UPDATE realestate_portfolio_settings SET heading=?, subtitle=?, all_label=?, initial_count=?, more_label=?, less_label=? WHERE id = 1')
        ->execute([$t['heading'], $n($t['subtitle']), $t['all_label'], $initial, $t['more_label'], $t['less_label']]);
    foreach ($existing as $id => $c) {
        if (!isset($used[$id])) {
            $pdo->prepare('DELETE FROM realestate_portfolio_cards WHERE id = ?')->execute([$id]);
            if ($c['image']) {
                $toDelete[] = $c['image'];
            }
        }
    }
    $ins = $pdo->prepare('INSERT INTO realestate_portfolio_cards (image, alt, area, type, title, description, price, btn_label, visible, sort_order) VALUES (?,?,?,?,?,?,?,?,?,?)');
    $upd = $pdo->prepare('UPDATE realestate_portfolio_cards SET image=?, alt=?, area=?, type=?, title=?, description=?, price=?, btn_label=?, visible=?, sort_order=? WHERE id=?');
    foreach ($cards as $i => $c) {
        $args = [$c['image'], $n($c['alt']), $n($c['area']), $c['type'], $c['title'], $n($c['description']), $n($c['price']), $n($c['btn_label']), $c['visible'], $i + 1];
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
    delete_media_file($p);
}

json_response(['success' => true, 'message' => 'Portfolio saved', 'section' => load_re_portfolio_settings(), 'cards' => load_re_portfolio_cards()]);
