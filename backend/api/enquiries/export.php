<?php
// GET: downloads an .xlsx of the enquiries that match the current filters (same query string as list.php).
require_once __DIR__ . '/../../includes/bootstrap.php';
require_once __DIR__ . '/../../includes/enquiries.php';
require_once __DIR__ . '/../../includes/settings.php';
require_page_access('enquiries');

$autoload = __DIR__ . '/../../vendor/autoload.php';
if (!is_file($autoload)) {
    json_error('PhpSpreadsheet is not installed. Run "composer install" in the backend folder.', 500);
}
require_once $autoload;

use PhpOffice\PhpSpreadsheet\Spreadsheet;
use PhpOffice\PhpSpreadsheet\Writer\Xlsx;
use PhpOffice\PhpSpreadsheet\Style\Alignment;
use PhpOffice\PhpSpreadsheet\Style\Border;
use PhpOffice\PhpSpreadsheet\Style\Fill;
use PhpOffice\PhpSpreadsheet\Cell\DataType;

[$where, $args, $meta] = enquiry_filters($_GET);
$stmt = db()->prepare("SELECT * FROM enquiries $where ORDER BY created_at DESC, id DESC LIMIT 20000");
$stmt->execute($args);
$rows = $stmt->fetchAll();

$colors = require __DIR__ . '/../../config/brand_colors.php';
$argb = fn($hex) => 'FF' . strtoupper(ltrim($hex, '#'));
$site = load_brand()['website_name'];

$statusLabels = ['all' => 'All (Unread, Read)', 'unread' => 'Unread', 'read' => 'Read', 'archived' => 'Archived'];
$dateRange = ($meta['from'] === '' && $meta['to'] === '')
    ? 'All dates'
    : ($meta['from'] !== '' ? date('d-m-Y', strtotime($meta['from'])) : 'Start') . ' to ' . ($meta['to'] !== '' ? date('d-m-Y', strtotime($meta['to'])) : 'Today');

$book = new Spreadsheet();
$sheet = $book->getActiveSheet();
$sheet->setTitle('Enquiries');

// Top block (rows 1-5): plain label / value cells, no merging
$info = [
    ['Company', $site],
    ['Exported on', date('d-m-Y H:i')],
    ['Date range', $dateRange],
    ['Status filter', $statusLabels[$meta['status']]],
    ['Total enquiries', count($rows)],
];
foreach ($info as $i => [$label, $value]) {
    $r = $i + 1;
    $sheet->setCellValueExplicit("A$r", $label, DataType::TYPE_STRING);
    if (is_int($value)) {
        $sheet->setCellValue("B$r", $value);
    } else {
        $sheet->setCellValueExplicit("B$r", (string)$value, DataType::TYPE_STRING);
    }
}
$sheet->getStyle('A1:A5')->getFont()->setBold(true)->getColor()->setARGB($argb($colors['muted']));
$sheet->getStyle('B1:B5')->getAlignment()->setHorizontal(Alignment::HORIZONTAL_LEFT);
$sheet->getStyle('B1')->getFont()->setBold(true)->setSize(15)->getColor()->setARGB($argb($colors['primary']));
$sheet->getStyle('B5')->getFont()->setBold(true);

// Table header (row 7)
$headers = ['#', 'Full Name', 'Phone / WhatsApp', 'Email Address', 'Division', 'Message / Requirements', 'Received', 'Status', 'Form'];
$headerRow = 7;
foreach ($headers as $i => $text) {
    $sheet->setCellValueExplicit(chr(65 + $i) . $headerRow, $text, DataType::TYPE_STRING);
}
$last = chr(64 + count($headers)); // H
$hdr = $sheet->getStyle("A$headerRow:$last$headerRow");
$hdr->getFont()->setBold(true)->getColor()->setARGB('FFFFFFFF');
$hdr->getFill()->setFillType(Fill::FILL_SOLID)->getStartColor()->setARGB($argb($colors['secondary']));
$hdr->getAlignment()->setVertical(Alignment::VERTICAL_CENTER)->setWrapText(true);
$sheet->getRowDimension($headerRow)->setRowHeight(24);

// Data rows
$r = $headerRow;
foreach ($rows as $n => $e) {
    $r++;
    $values = [$n + 1, $e['name'], $e['phone'], $e['email'], $e['division'], $e['message'], fmt_dt($e['created_at']), $e['status'] === 'unread' ? 'Unread' : ($e['status'] === 'archived' ? 'Archived' : 'Read'), ($e['source'] ?? 'contact') === 'real_estate' ? 'Real Estate page' : 'Contact page'];
    foreach ($values as $i => $val) {
        $cell = chr(65 + $i) . $r;
        if (is_int($val)) {
            $sheet->setCellValue($cell, $val);
        } else {
            // Always text: stops "=...", "+971..." from being treated as formulas or numbers
            $sheet->setCellValueExplicit($cell, (string)$val, DataType::TYPE_STRING);
        }
    }
    if ($n % 2 === 1) {
        $sheet->getStyle("A$r:$last$r")->getFill()->setFillType(Fill::FILL_SOLID)->getStartColor()->setARGB($argb($colors['background']));
    }
    $statusStyle = $sheet->getStyle("H$r");
    if ($e['status'] === 'unread') {
        $statusStyle->getFont()->setBold(true)->getColor()->setARGB($argb($colors['danger']));
        $statusStyle->getFill()->setFillType(Fill::FILL_SOLID)->getStartColor()->setARGB($argb($colors['danger_bg']));
    } elseif ($e['status'] === 'read') {
        $statusStyle->getFont()->setBold(true)->getColor()->setARGB($argb($colors['ok']));
        $statusStyle->getFill()->setFillType(Fill::FILL_SOLID)->getStartColor()->setARGB($argb($colors['ok_bg']));
    }
}

$endRow = max($r, $headerRow + 1);
$body = $sheet->getStyle("A$headerRow:$last$endRow");
$body->getBorders()->getAllBorders()->setBorderStyle(Border::BORDER_THIN)->getColor()->setARGB('FFD9D9D9');
$sheet->getStyle("A" . ($headerRow + 1) . ":$last$endRow")->getAlignment()->setVertical(Alignment::VERTICAL_TOP)->setWrapText(true);

foreach (['A' => 18, 'B' => 28, 'C' => 20, 'D' => 32, 'E' => 34, 'F' => 60, 'G' => 18, 'H' => 12] as $col => $w) {
    $sheet->getColumnDimension($col)->setWidth($w);
}
$sheet->getStyle("A" . ($headerRow + 1) . ":A$endRow")->getAlignment()->setHorizontal(Alignment::HORIZONTAL_LEFT);

$sheet->freezePane('A' . ($headerRow + 1)); // header row stays visible
$sheet->setAutoFilter("A$headerRow:$last$endRow");

$safe = trim(preg_replace('/[^A-Za-z0-9]+/', '-', $site), '-') ?: 'Website';
$filename = "Enquiries_{$safe}_" . date('d-m-Y') . '.xlsx';

header('Content-Type: application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
header('Content-Disposition: attachment; filename="' . $filename . '"');
header('Access-Control-Expose-Headers: Content-Disposition');
header('Cache-Control: no-store');
(new Xlsx($book))->save('php://output');
exit;
