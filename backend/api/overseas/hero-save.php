<?php
// multipart/form-data: "data" (JSON: pill, heading, paragraph, dubai {enabled,label}, india {enabled,label}, alts [alt1, alt2]) + image_1 / image_2 files.
// Photos are saved in backend/media/overseas/ and only their paths are stored in the database.
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/overseas_hero.php';
require_once __DIR__ . '/../../includes/upload.php';
require_page_access('overseas_jobs', 'edit');
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_error('Method not allowed', 405);
}

$in = json_decode((string)($_POST['data'] ?? ''), true);
$in = is_array($in) ? $in : [];
$clean = fn($v) => trim(preg_replace('/\p{C}+/u', '', (string)$v) ?? '');
$errors = [];

$pill = $clean($in['pill'] ?? '');
$heading = $clean($in['heading'] ?? '');
$paragraph = $clean($in['paragraph'] ?? '');
if (mb_strlen($pill) > 80) {
    $errors['pill'] = 'Must be 80 characters or fewer.';
}
if ($heading === '') {
    $errors['heading'] = 'Heading is required.';
} elseif (mb_strlen($heading) > 200) {
    $errors['heading'] = 'Must be 200 characters or fewer.';
}
if (mb_strlen($paragraph) > 500) {
    $errors['paragraph'] = 'Must be 500 characters or fewer.';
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
[$dOn, $dLabel] = $btn('dubai');
[$iOn, $iLabel] = $btn('india');

$current = load_overseas_hero();
$alts = is_array($in['alts'] ?? null) ? array_values($in['alts']) : [];
$paths = [];
$alt = [];
$newlySaved = [];
$toDelete = [];
foreach ([0, 1] as $i) {
    $n = $i + 1;
    $alt[$i] = $clean($alts[$i] ?? '');
    if (mb_strlen($alt[$i]) > 150) {
        $errors["alt_$n"] = 'Must be 150 characters or fewer.';
    }
    $paths[$i] = $current['images'][$i]['path'];
    if (!empty($_FILES["image_$n"]['name'])) {
        try {
            $new = save_uploaded_image($_FILES["image_$n"], 'overseas', "Photo $n");
            $newlySaved[] = $new;
            if ($paths[$i]) {
                $toDelete[] = $paths[$i];
            }
            $paths[$i] = $new;
        } catch (InvalidArgumentException $e) {
            $errors["image_$n"] = $e->getMessage();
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
    db()->prepare('UPDATE overseas_hero_settings SET pill=?, heading=?, paragraph=?, dubai_enabled=?, dubai_label=?, india_enabled=?, india_label=?, image_1=?, alt_1=?, image_2=?, alt_2=? WHERE id = 1')
        ->execute([$n($pill), $heading, $n($paragraph), (int)$dOn, $n($dLabel), (int)$iOn, $n($iLabel), $paths[0], $n($alt[0]), $paths[1], $n($alt[1])]);
} catch (Throwable $e) {
    foreach ($newlySaved as $p) {
        delete_media_file($p);
    }
    throw $e;
}
foreach ($toDelete as $p) {
    delete_media_file($p);
}

json_response(['success' => true, 'message' => 'Overseas Jobs hero saved', 'hero' => load_overseas_hero()]);
