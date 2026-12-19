<?php
// Admin dashboard numbers. Enquiry blocks only for admins who may view Enquiries;
// the setup checklist only for the Super Admin.
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/enquiries.php';
require_once __DIR__ . '/../../includes/footer_settings.php';
require_once __DIR__ . '/../../includes/settings.php';
$me = require_page_access('dashboard');
$pdo = db();

$out = ['success' => true, 'name' => $me['full_name'] ?? '', 'enquiries' => null, 'setup' => null];

if (has_page_permission($me, 'enquiries', 'view')) {
    $n = fn(string $sql, array $a = []) => (function () use ($pdo, $sql, $a) { $s = $pdo->prepare($sql); $s->execute($a); return (int)$s->fetchColumn(); })();
    $live = "status <> 'archived'";
    $today = $pdo->query('SELECT CURDATE()')->fetchColumn();

    // Per day, today and the 6 days before it
    $s = $pdo->prepare("SELECT DATE(created_at) d, COUNT(*) c FROM enquiries WHERE $live AND created_at >= DATE_SUB(CURDATE(), INTERVAL 6 DAY) GROUP BY DATE(created_at)");
    $s->execute();
    $byDay = array_column($s->fetchAll(), 'c', 'd');
    $days = [];
    for ($i = 6; $i >= 0; $i--) {
        $d = date('Y-m-d', strtotime("$today -$i day"));
        $days[] = ['label' => date('D', strtotime($d)), 'count' => (int)($byDay[$d] ?? 0)];
    }

    // Top divisions, the rest grouped as "Other"
    $rows = $pdo->query("SELECT division, COUNT(*) c FROM enquiries WHERE $live GROUP BY division ORDER BY c DESC")->fetchAll();
    $divs = []; $other = 0;
    foreach ($rows as $i => $r) {
        $label = trim($r['division']) !== '' ? $r['division'] : 'Not chosen';
        if (count($divs) < 4) { $divs[] = ['label' => $label, 'count' => (int)$r['c']]; } else { $other += (int)$r['c']; }
    }
    if ($other > 0) { $divs[] = ['label' => 'Other', 'count' => $other]; }

    $recent = $pdo->query("SELECT * FROM enquiries WHERE $live ORDER BY created_at DESC, id DESC LIMIT 5")->fetchAll();

    $out['enquiries'] = [
        'unread'    => $n("SELECT COUNT(*) FROM enquiries WHERE status = 'unread'"),
        'total'     => $n("SELECT COUNT(*) FROM enquiries WHERE $live"),
        'week'      => $n("SELECT COUNT(*) FROM enquiries WHERE $live AND created_at >= DATE_SUB(CURDATE(), INTERVAL 6 DAY)"),
        'last_week' => $n("SELECT COUNT(*) FROM enquiries WHERE $live AND created_at >= DATE_SUB(CURDATE(), INTERVAL 13 DAY) AND created_at < DATE_SUB(CURDATE(), INTERVAL 6 DAY)"),
        'real_estate' => $n("SELECT COUNT(*) FROM enquiries WHERE $live AND source = 'real_estate'"),
        'contact'   => $n("SELECT COUNT(*) FROM enquiries WHERE $live AND source <> 'real_estate'"),
        'days'      => $days,
        'divisions' => $divs,
        'recent'    => array_map(fn($r) => ['id' => (int)$r['id'], 'name' => $r['name'], 'source' => $r['source'] ?? 'contact', 'division' => $r['division'], 'status' => $r['status'], 'created_at' => date('c', strtotime($r['created_at']))], $recent),
    ];
}

if (is_super_admin($me)) {
    $em = load_email_settings();
    $f = load_footer();
    $social = 0;
    foreach (array_keys(FOOTER_SOCIAL) as $k) { if ($f['social_' . $k] !== '') { $social++; } }
    $users = (int)$pdo->query("SELECT COUNT(*) FROM admins WHERE status = 'active'")->fetchColumn();
    $placeholder = (int)$pdo->query("SELECT COUNT(*) FROM admins WHERE email LIKE '%@placeholder.local'")->fetchColumn();
    $out['setup'] = [
        'email_on'    => (bool)$em['enabled'] && trim((string)$em['notify_to']) !== '',
        'social'      => $social,
        'social_max'  => count(FOOTER_SOCIAL),
        'admin_email_placeholder' => $placeholder > 0,
        'users'       => $users,
    ];
}

json_response($out);
