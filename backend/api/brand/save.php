<?php
// multipart/form-data: text fields + optional logo files (header_logo, footer_logo, favicon, admin_logo)
// and remove_<field>=1 flags. Images are saved in backend/media/brand/ and only the path is stored.
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/settings.php';
require_once __DIR__ . '/../../includes/upload.php';
require_page_access('brand');
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_error('Method not allowed', 405);
}

$name    = trim((string)($_POST['website_name'] ?? ''));
$slogan  = trim((string)($_POST['slogan'] ?? ''));
$credit  = ($_POST['credit_enabled'] ?? '0') === '1';
$company = trim((string)($_POST['credit_company'] ?? ''));
$link    = trim((string)($_POST['credit_link'] ?? ''));

$errors = [];
if ($name === '') {
    $errors['website_name'] = 'Website name is required.';
} elseif (mb_strlen($name) > 120) {
    $errors['website_name'] = 'Website name must be 120 characters or fewer.';
}
if (mb_strlen($slogan) > 200) {
    $errors['slogan'] = 'Slogan must be 200 characters or fewer.';
}
if ($credit) {
    if ($link === '') {
        $errors['credit_link'] = 'Company link is required.';
    } elseif (!filter_var($link, FILTER_VALIDATE_URL) || !preg_match('#^https?://#i', $link) || mb_strlen($link) > 255) {
        $errors['credit_link'] = 'Enter a valid link starting with http:// or https://';
    }
    if ($company === '') {
        $errors['credit_company'] = 'Company name is required.';
    } elseif (mb_strlen($company) > 120) {
        $errors['credit_company'] = 'Company name must be 120 characters or fewer.';
    }
}

$current = load_brand();
$newPaths = [];   // field => new relative path (or null when removed)
$toDelete = [];   // old files to delete after the database is updated
$newlySaved = []; // files to roll back if something fails

foreach (BRAND_LOGO_FIELDS as $field => $label) {
    if (!empty($_FILES[$field]['name'])) {
        try {
            $newPaths[$field] = save_uploaded_image($_FILES[$field], 'brand', $label);
            $newlySaved[] = $newPaths[$field];
            if ($current[$field]) {
                $toDelete[] = $current[$field];
            }
        } catch (InvalidArgumentException $e) {
            $errors[$field] = $e->getMessage();
        }
    } elseif (($_POST["remove_$field"] ?? '0') === '1') {
        $newPaths[$field] = null;
        if ($current[$field]) {
            $toDelete[] = $current[$field];
        }
    }
}

if ($errors) {
    foreach ($newlySaved as $p) {
        delete_media_file($p);
    }
    json_error('Please fix the highlighted fields.', 422, ['errors' => $errors]);
}

$sets = ['website_name = ?', 'slogan = ?', 'credit_enabled = ?', 'credit_company = ?', 'credit_link = ?'];
$args = [$name, $slogan !== '' ? $slogan : null, (int)$credit, $company !== '' ? $company : null, $link !== '' ? $link : null];
foreach ($newPaths as $field => $path) {
    $sets[] = "$field = ?"; // column names come from BRAND_LOGO_FIELDS, never from user input
    $args[] = $path;
}
try {
    db()->prepare('UPDATE brand_settings SET ' . implode(', ', $sets) . ' WHERE id = 1')->execute($args);
} catch (Throwable $e) {
    foreach ($newlySaved as $p) {
        delete_media_file($p);
    }
    throw $e;
}
foreach ($toDelete as $p) {
    delete_media_file($p); // replaced or removed images are deleted from disk
}

json_response(['success' => true, 'message' => 'Brand settings saved', 'brand' => brand_to_array(load_brand())]);
