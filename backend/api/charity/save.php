<?php
// multipart/form-data: "data" (JSON: {key, ...fields}) plus optional files: image (banner), qr_image (donation), card_0, card_1... (initiatives).
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/charity_popup.php';
require_once __DIR__ . '/../../includes/upload.php';
require_page_access('charitable_popup', 'edit');
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_error('Method not allowed', 405);
}
$in = json_decode((string)($_POST['data'] ?? ''), true);
$in = is_array($in) ? $in : [];
$key = (string)($in['key'] ?? '');
if (!in_array($key, CHARITY_KEYS, true)) {
    json_error('Unknown section.', 422);
}
$errors = [];
$newFiles = [];
// $multi keeps line breaks (address and paragraphs)
$text = function (array $src, string $f, int $max, bool $req = false, string $errKey = '', bool $multi = false) use (&$errors): string {
    $v = (string)($src[$f] ?? '');
    $v = trim(preg_replace($multi ? '/[^\P{C}\n]+/u' : '/\p{C}+/u', '', $v) ?? '');
    $k = $errKey !== '' ? $errKey : $f;
    if ($req && $v === '') {
        $errors[$k] = 'Required.';
    } elseif (mb_strlen($v) > $max) {
        $errors[$k] = "Must be $max characters or fewer.";
    }
    return $v;
};
$upload = function (string $field, string $label, string $errKey) use (&$errors, &$newFiles): ?string {
    if (empty($_FILES[$field]['name'])) {
        return null;
    }
    try {
        return $newFiles[] = save_uploaded_image($_FILES[$field], 'charity', $label);
    } catch (InvalidArgumentException $e) {
        $errors[$errKey] = $e->getMessage();
        return null;
    }
};
$bool = fn($f) => !empty($in[$f]);
$cur = load_charity_section($key);
$oldImages = [];
$newImages = [];

switch ($key) {
    case 'banner':
        $d = ['heading' => $text($in, 'heading', 150, true), 'text' => $text($in, 'text', 400, false, '', true), 'button_label' => $text($in, 'button_label', 40),
            'image' => (string)$cur['image'], 'image_alt' => $text($in, 'image_alt', 150)];
        $oldImages = [$cur['image']];
        if (!empty($in['remove_image'])) {
            $d['image'] = '';
        }
        $d['image'] = $upload('image', 'Photo', 'image') ?? $d['image'];
        $newImages = [$d['image']];
        break;
    case 'about':
        $d = ['visible' => $bool('visible'), 'heading' => $text($in, 'heading', 150, true), 'paragraph' => $text($in, 'paragraph', 600, false, '', true),
            'vision_title' => $text($in, 'vision_title', 60), 'vision_text' => $text($in, 'vision_text', 400, false, '', true),
            'mission_title' => $text($in, 'mission_title', 60), 'mission_text' => $text($in, 'mission_text', 400, false, '', true)];
        break;
    case 'initiatives':
        $posted = is_array($in['cards'] ?? null) ? array_values($in['cards']) : [];
        if (count($posted) > CHARITY_MAX_CARDS) {
            json_error('You can add up to ' . CHARITY_MAX_CARDS . ' cards.', 422);
        }
        $initial = (int)($in['initial_count'] ?? 0);
        if ($initial < 1 || $initial > CHARITY_MAX_CARDS) {
            $errors['initial_count'] = 'Enter a number from 1 to ' . CHARITY_MAX_CARDS . '.';
        }
        $d = ['visible' => $bool('visible'), 'heading' => $text($in, 'heading', 150, true), 'subheading' => $text($in, 'subheading', 200),
            'initial_count' => $initial, 'more_label' => $text($in, 'more_label', 40, true), 'less_label' => $text($in, 'less_label', 40, true), 'cards' => []];
        $oldImages = array_column($cur['cards'], 'image');
        foreach ($posted as $i => $c) {
            $c = is_array($c) ? $c : [];
            // a kept photo must be one that is already saved in this section
            $keep = in_array((string)($c['image'] ?? ''), $oldImages, true) ? (string)$c['image'] : '';
            $d['cards'][] = ['title' => $text($c, 'title', 80, true, "card_{$i}_title"), 'description' => $text($c, 'description', 250, false, "card_{$i}_description"),
                'image' => $upload("card_$i", 'Photo', "card_{$i}_image") ?? $keep, 'image_alt' => $text($c, 'image_alt', 150, false, "card_{$i}_image_alt"), 'visible' => !empty($c['visible'])];
        }
        $newImages = array_column($d['cards'], 'image');
        break;
    case 'donation':
        $d = ['visible' => $bool('visible'), 'heading' => $text($in, 'heading', 150, true), 'paragraph' => $text($in, 'paragraph', 400, false, '', true),
            'account_holder' => $text($in, 'account_holder', 100), 'bank_name' => $text($in, 'bank_name', 100), 'account_number' => $text($in, 'account_number', 40),
            'ifsc' => strtoupper($text($in, 'ifsc', 11)), 'upi_id' => $text($in, 'upi_id', 100), 'qr_image' => (string)$cur['qr_image'],
            'qr_title' => $text($in, 'qr_title', 80), 'qr_text' => $text($in, 'qr_text', 150)];
        if ($d['account_number'] !== '' && !preg_match('/^[0-9 ]{6,30}$/', $d['account_number'])) {
            $errors['account_number'] = 'Use digits only.';
        }
        if ($d['ifsc'] !== '' && !preg_match('/^[A-Z]{4}0[A-Z0-9]{6}$/', $d['ifsc'])) {
            $errors['ifsc'] = 'Enter an 11-character IFSC code, for example SBIN0001234.';
        }
        if ($d['upi_id'] !== '' && !preg_match('/^[A-Za-z0-9._-]+@[A-Za-z0-9.-]+$/', $d['upi_id'])) {
            $errors['upi_id'] = 'Enter a UPI ID like name@bank.';
        }
        $oldImages = [$cur['qr_image']];
        if (!empty($in['remove_qr'])) {
            $d['qr_image'] = '';
        }
        $d['qr_image'] = $upload('qr_image', 'QR code', 'qr_image') ?? $d['qr_image'];
        $newImages = [$d['qr_image']];
        break;
    default: // contact
        $d = ['visible' => $bool('visible'), 'heading' => $text($in, 'heading', 150, true), 'phone' => $text($in, 'phone', 30),
            'email' => $text($in, 'email', 150), 'address' => $text($in, 'address', 300, false, '', true)];
        if ($d['phone'] !== '' && !preg_match('/^\+?[0-9 ()-]{6,30}$/', $d['phone'])) {
            $errors['phone'] = 'Enter a valid phone number.';
        }
        if ($d['email'] !== '' && !filter_var($d['email'], FILTER_VALIDATE_EMAIL)) {
            $errors['email'] = 'Enter a valid email address.';
        }
}
if ($errors) {
    array_map('delete_media_file', $newFiles);
    json_error('Please fix the highlighted fields.', 422, ['errors' => $errors]);
}
try {
    db()->prepare('INSERT INTO charity_popup (section_key, data) VALUES (?, ?) ON DUPLICATE KEY UPDATE data = VALUES(data)')
        ->execute([$key, json_encode($d, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES)]);
} catch (Throwable $e) {
    array_map('delete_media_file', $newFiles);
    throw $e;
}
foreach (array_diff(array_filter($oldImages), $newImages) as $gone) {
    delete_media_file($gone);
}
json_response(['success' => true, 'message' => 'Saved', 'section' => load_charity_section($key)]);
