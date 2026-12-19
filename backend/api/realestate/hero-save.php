<?php
// multipart/form-data: "data" (JSON) + badge_image / photo files. Images are saved in backend/media/realestate/ and only their paths are stored.
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/realestate_hero.php';
require_once __DIR__ . '/../../includes/upload.php';
require_page_access('real_estate', 'edit');
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_error('Method not allowed', 405);
}

$in = json_decode((string)($_POST['data'] ?? ''), true);
$in = is_array($in) ? $in : [];
$clean = fn($v) => trim(preg_replace('/\p{C}+/u', '', (string)$v) ?? '');
$errors = [];

$t = [];
foreach (['eyebrow' => 100, 'brand_name' => 100, 'tagline' => 120, 'badge_alt' => 150, 'heading' => 200, 'paragraph' => 600, 'photo_alt' => 150] as $k => $max) {
    $t[$k] = $clean($in[$k] ?? '');
    if (mb_strlen($t[$k]) > $max) {
        $errors[$k] = "Must be $max characters or fewer.";
    }
}
if ($t['heading'] === '') {
    $errors['heading'] = 'Heading is required.';
}
$btn = function (string $key) use ($in, $clean, &$errors) {
    $b = is_array($in[$key] ?? null) ? $in[$key] : [];
    $on = !empty($b['enabled']);
    $label = $clean($b['label'] ?? '');
    if (mb_strlen($label) > 60) {
        $errors["{$key}_label"] = 'Must be 60 characters or fewer.';
    } elseif ($on && $label === '') {
        $errors["{$key}_label"] = 'Button text is required while the button is on.';
    }
    return [$on, $label];
};
[$cOn, $cLabel] = $btn('consult');
[$wOn, $wLabel] = $btn('wa');
$badgeOn = !empty($in['badge_enabled']);

$cur = load_realestate_hero();
$paths = ['badge_image' => $cur['badge']['path'], 'photo' => $cur['photo']['path']];
$newlySaved = [];
$toDelete = [];
foreach (['badge_image' => 'Logo badge image', 'photo' => 'Hero photo'] as $field => $label) {
    if (!empty($_FILES[$field]['name'])) {
        try {
            $new = save_uploaded_image($_FILES[$field], 'realestate', $label);
            $newlySaved[] = $new;
            if ($paths[$field]) {
                $toDelete[] = $paths[$field];
            }
            $paths[$field] = $new;
        } catch (InvalidArgumentException $e) {
            $errors[$field] = $e->getMessage();
        }
    }
}

if ($errors) {
    foreach ($newlySaved as $p) {
        delete_media_file($p);
    }
    json_error('Please fix the highlighted fields.', 422, ['errors' => $errors]);
}

$n = fn($x) => $x !== '' ? $x : null;
try {
    db()->prepare('UPDATE realestate_hero_settings SET eyebrow=?, brand_name=?, tagline=?, badge_enabled=?, badge_image=?, badge_alt=?, heading=?, paragraph=?, consult_enabled=?, consult_label=?, wa_enabled=?, wa_label=?, photo=?, photo_alt=? WHERE id = 1')
        ->execute([$n($t['eyebrow']), $n($t['brand_name']), $n($t['tagline']), (int)$badgeOn, $paths['badge_image'], $n($t['badge_alt']), $t['heading'], $n($t['paragraph']), (int)$cOn, $n($cLabel), (int)$wOn, $n($wLabel), $paths['photo'], $n($t['photo_alt'])]);
} catch (Throwable $e) {
    foreach ($newlySaved as $p) {
        delete_media_file($p);
    }
    throw $e;
}
foreach ($toDelete as $p) {
    delete_media_file($p);
}

json_response(['success' => true, 'message' => 'Real Estate hero saved', 'hero' => load_realestate_hero()]);
