<?php
// Public: everything the Charitable Trust popup shows (no login). Hidden or empty parts are left out.
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/charity_popup.php';

$s = load_charity_sections();

$banner = $s['banner']['heading'] !== '' ? $s['banner'] : null;
$about = ($s['about']['visible'] && $s['about']['heading'] !== '') ? $s['about'] : null;

$i = $s['initiatives'];
$i['cards'] = array_values(array_filter($i['cards'], fn($c) => !empty($c['visible'])));
$initiatives = ($i['visible'] && $i['cards']) ? $i : null;

$d = $s['donation'];
// the donation part only appears once there is a real way to give
$donation = ($d['visible'] && ($d['account_number'] !== '' || $d['upi_id'] !== '' || $d['qr_image'] !== '')) ? $d : null;

$c = $s['contact'];
$contact = ($c['visible'] && ($c['phone'] !== '' || $c['email'] !== '' || $c['address'] !== '')) ? $c : null;

json_response(['success' => true, 'banner' => $banner, 'about' => $about, 'initiatives' => $initiatives, 'donation' => $donation, 'contact' => $contact]);
