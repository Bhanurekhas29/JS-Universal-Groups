<?php
// Public: the floating icons with ready-to-use links. Icons whose number or email is missing are left out.
// WhatsApp lists both desks, Email offers Gmail / Outlook / Copy, Call lists both numbers too.
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/floating_icons.php';

$h = header_to_array(load_header());
$out = [];
foreach (load_floating_icons() as $ic) {
    if (!$ic['visible']) {
        continue;
    }
    $item = ['type' => $ic['type'], 'label' => $ic['label']];
    if ($ic['type'] === 'whatsapp') {
        $text = $ic['message'] !== '' ? $ic['message'] : $h['whatsapp_message'];
        $opts = [];
        foreach (['dubai', 'india'] as $d) {
            $digits = phone_digits($h[$d . '_number']);
            if ($digits !== '') {
                $opts[] = ['label' => $h[$d . '_label'] ?: ucfirst($d), 'detail' => $h[$d . '_number'], 'href' => 'https://wa.me/' . $digits . ($text !== '' ? '?text=' . rawurlencode($text) : '')];
            }
        }
        if (!$opts) {
            continue;
        }
        $item['options'] = $opts;
    } elseif ($ic['type'] === 'call') {
        $opts = [];
        foreach (['dubai', 'india'] as $d) {
            $digits = phone_digits($h[$d . '_number']);
            if ($digits !== '') {
                $opts[] = ['label' => $h[$d . '_label'] ?: ucfirst($d), 'detail' => $h[$d . '_number'], 'href' => 'tel:+' . $digits];
            }
        }
        if (!$opts) {
            continue;
        }
        $item['options'] = $opts;
    } else {
        $mail = $h['strip_email'];
        if ($mail === '') {
            continue;
        }
        $item['options'] = [
            ['label' => 'Gmail', 'href' => 'https://mail.google.com/mail/?view=cm&fs=1&to=' . rawurlencode($mail)],
            ['label' => 'Outlook', 'href' => 'https://outlook.live.com/mail/0/deeplink/compose?to=' . rawurlencode($mail)],
            ['label' => 'Copy email', 'copy' => $mail],
        ];
    }
    $out[] = $item;
}
json_response(['success' => true, 'items' => $out]);
