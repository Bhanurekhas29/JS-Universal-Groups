<?php
// Helpers for the Enquiries feature (public form + admin page + export).

const ENQUIRY_LIMITS = ['name' => 120, 'phone' => 30, 'email' => 150, 'division' => 150, 'message' => 2000];
const ENQUIRY_RATE_MAX = 5;        // submissions per IP ...
const ENQUIRY_RATE_MINUTES = 10;   // ... in this many minutes

// Division choices: edited in Admin > Pages > Contact > Inquiry (table contact_divisions); the config file is the fallback.
function enquiry_divisions(bool $visibleOnly = false): array
{
    try {
        $rows = db()->query('SELECT label, visible FROM contact_divisions ORDER BY sort_order, id')->fetchAll();
    } catch (Throwable $e) {
        $rows = [];
    }
    if (!$rows) {
        return require __DIR__ . '/../config/divisions.php';
    }
    return array_values(array_map(fn($r) => $r['label'], array_filter($rows, fn($r) => !$visibleOnly || $r['visible'])));
}

function clean_text(string $s, bool $multiline = false): string
{
    $s = preg_replace($multiline ? '/[^\P{C}\n]+/u' : '/\p{C}+/u', '', $s) ?? '';
    $s = str_replace("\r", '', $s);
    return trim($s);
}

// Validate the public form input. Returns [clean, errors].
function validate_enquiry(array $in): array
{
    $v = [
        'name'     => clean_text((string)($in['name'] ?? '')),
        'phone'    => clean_text((string)($in['phone'] ?? '')),
        'email'    => clean_text((string)($in['email'] ?? '')),
        'division' => clean_text((string)($in['division'] ?? '')),
        'message'  => clean_text((string)($in['message'] ?? ''), true),
    ];
    $e = [];

    if ($v['name'] === '') {
        $e['name'] = 'Please enter your full name.';
    } elseif (mb_strlen($v['name']) < 2 || mb_strlen($v['name']) > ENQUIRY_LIMITS['name']) {
        $e['name'] = 'Name must be 2 to ' . ENQUIRY_LIMITS['name'] . ' characters.';
    }

    if ($v['phone'] === '') {
        $e['phone'] = 'Please enter your phone or WhatsApp number.';
    } else {
        $digits = preg_replace('/[\s().-]/', '', $v['phone']);
        if (!preg_match('/^\+?\d{10,15}$/', $digits)) {
            $e['phone'] = 'Enter a valid number with 10 to 15 digits, for example +971 50 123 4567.';
        } else {
            $v['phone'] = $digits;
        }
    }

    if ($v['email'] === '') {
        $e['email'] = 'Please enter your email address.';
    } elseif (!filter_var($v['email'], FILTER_VALIDATE_EMAIL) || mb_strlen($v['email']) > ENQUIRY_LIMITS['email']) {
        $e['email'] = 'Enter a valid email address.';
    }

    if ($v['division'] === '') {
        $e['division'] = 'Please select a division.';
    } elseif (!in_array($v['division'], enquiry_divisions(), true)) {
        $e['division'] = 'Please select a valid division.';
    }

    if ($v['message'] === '') {
        $e['message'] = 'Please enter your message or requirements.';
    } elseif (mb_strlen($v['message']) < 5) {
        $e['message'] = 'Please write a little more (at least 5 characters).';
    } elseif (mb_strlen($v['message']) > ENQUIRY_LIMITS['message']) {
        $e['message'] = 'Message must be ' . ENQUIRY_LIMITS['message'] . ' characters or fewer.';
    }

    return [$v, $e];
}

function fmt_dt(?string $s): string
{
    return $s ? date('d-m-Y H:i', strtotime($s)) : '';
}

function enquiry_to_array(array $r): array
{
    return [
        'id'           => (int)$r['id'],
        'name'         => $r['name'],
        'phone'        => $r['phone'],
        'email'        => $r['email'],
        'division'     => $r['division'],
        'source'       => $r['source'] ?? 'contact',
        'message'      => $r['message'],
        'status'       => $r['status'],
        'email_status' => $r['email_status'],
        'email_error'  => $r['email_error'],
        'created_at'   => fmt_dt($r['created_at']),
        'read_at'      => fmt_dt($r['read_at']),
        'archived_at'  => fmt_dt($r['archived_at']),
    ];
}

// Filters shared by the list and the export. Returns [whereSql, args, meta].
// status: all (= unread + read, archived hidden) | unread | read | archived
function enquiry_filters(array $src): array
{
    $where = [];
    $args = [];

    $status = (string)($src['status'] ?? 'all');
    if (!in_array($status, ['all', 'unread', 'read', 'archived'], true)) {
        $status = 'all';
    }
    if ($status === 'all') {
        $where[] = "status <> 'archived'";
    } else {
        $where[] = 'status = ?';
        $args[] = $status;
    }

    $source = (string)($src['source'] ?? 'all');
    if (in_array($source, ['contact', 'real_estate'], true)) {
        $where[] = 'source = ?';
        $args[] = $source;
    }

    $q = mb_substr(trim((string)($src['q'] ?? '')), 0, 100);
    if ($q !== '') {
        $like = '%' . str_replace(['\\', '%', '_'], ['\\\\', '\\%', '\\_'], $q) . '%';
        $where[] = '(name LIKE ? OR email LIKE ? OR phone LIKE ? OR division LIKE ?)';
        array_push($args, $like, $like, $like, $like);
    }

    $from = (string)($src['from'] ?? '');
    $to = (string)($src['to'] ?? '');
    $okDate = fn($d) => (bool)preg_match('/^\d{4}-\d{2}-\d{2}$/', $d) && strtotime($d) !== false;
    if (!$okDate($from)) { $from = ''; }
    if (!$okDate($to)) { $to = ''; }
    if ($from !== '') {
        $where[] = 'created_at >= ?';
        $args[] = $from . ' 00:00:00';
    }
    if ($to !== '') {
        $where[] = 'created_at < ? + INTERVAL 1 DAY';
        $args[] = $to . ' 00:00:00';
    }

    return ['WHERE ' . implode(' AND ', $where), $args, ['status' => $status, 'from' => $from, 'to' => $to, 'q' => $q]];
}

function unread_enquiry_count(): int
{
    return (int)db()->query("SELECT COUNT(*) FROM enquiries WHERE status = 'unread'")->fetchColumn();
}
