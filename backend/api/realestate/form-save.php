<?php
// JSON: the texts of RE_FORM_TEXTS plus types [{label, visible}]. The type list is rewritten as a whole.
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/realestate_form.php';
require_page_access('real_estate', 'edit');
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_error('Method not allowed', 405);
}

$in = json_input();
$clean = fn($v) => trim(preg_replace('/\p{C}+/u', '', (string)$v) ?? '');
$errors = [];
$t = [];
foreach (RE_FORM_TEXTS as $k => $max) {
    $t[$k] = $clean($in[$k] ?? '');
    if (mb_strlen($t[$k]) > $max) {
        $errors[$k] = "Must be $max characters or fewer.";
    }
}
foreach (['heading', 'name_label', 'phone_label', 'type_label', 'email_label', 'btn_label', 'success_title', 'success_text', 'again_label'] as $k) {
    if ($t[$k] === '') {
        $errors[$k] = 'Required.';
    }
}

$posted = is_array($in['types'] ?? null) ? array_values($in['types']) : [];
if (count($posted) > RE_FORM_MAX_TYPES) {
    json_error('Too many choices.', 422);
}
$types = [];
foreach ($posted as $i => $p) {
    $p = is_array($p) ? $p : [];
    $label = $clean($p['label'] ?? '');
    if ($label === '') {
        $errors["type_{$i}_label"] = 'Choice text is required.';
    } elseif (mb_strlen($label) > 150) {
        $errors["type_{$i}_label"] = 'Must be 150 characters or fewer.';
    }
    $types[] = ['label' => $label, 'visible' => !empty($p['visible']) ? 1 : 0];
}
$opts = [];
foreach (['locality' => 'localities', 'budget' => 'budgets'] as $kind => $key) {
    $posted = is_array($in[$key] ?? null) ? array_values($in[$key]) : [];
    if (count($posted) > RE_FORM_MAX_OPTIONS) {
        json_error('Too many choices.', 422);
    }
    foreach ($posted as $i => $p) {
        $p = is_array($p) ? $p : [];
        $label = $clean($p['label'] ?? '');
        if ($label === '') {
            $errors["{$kind}_{$i}_label"] = 'Choice text is required.';
        } elseif (mb_strlen($label) > 150) {
            $errors["{$kind}_{$i}_label"] = 'Must be 150 characters or fewer.';
        }
        $opts[] = [$kind, $label, !empty($p['visible']) ? 1 : 0, $i + 1];
    }
}
if ($errors) {
    json_error('Please fix the highlighted fields.', 422, ['errors' => $errors]);
}

$n = fn($x) => $x !== '' ? $x : null;
$pdo = db();
$pdo->beginTransaction();
try {
    $set = implode(', ', array_map(fn($k) => "$k=?", array_keys(RE_FORM_TEXTS)));
    $pdo->prepare("UPDATE realestate_form_settings SET $set WHERE id = 1")->execute(array_map($n, array_values($t)));
    $pdo->prepare('UPDATE realestate_form_settings SET consent_enabled = ? WHERE id = 1')->execute([!empty($in['consent_enabled']) ? 1 : 0]);
    $pdo->exec('DELETE FROM realestate_form_options');
    $insO = $pdo->prepare('INSERT INTO realestate_form_options (kind, label, visible, sort_order) VALUES (?,?,?,?)');
    foreach ($opts as $o) {
        $insO->execute($o);
    }
    $pdo->exec('DELETE FROM realestate_form_types');
    $ins = $pdo->prepare('INSERT INTO realestate_form_types (label, visible, sort_order) VALUES (?,?,?)');
    foreach ($types as $i => $c) {
        $ins->execute([$c['label'], $c['visible'], $i + 1]);
    }
    $pdo->commit();
} catch (Throwable $e) {
    $pdo->rollBack();
    throw $e;
}
json_response(['success' => true, 'message' => 'Consultation form saved', 'section' => load_re_form_settings(), 'types' => load_re_form_types(), 'localities' => load_re_form_options('locality'), 'budgets' => load_re_form_options('budget')]);
