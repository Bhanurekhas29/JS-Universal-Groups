<?php
// Runs when the container starts: creates the tables and starting content if the database is still empty.
// Safe to run again: it does nothing once the "admins" table exists.
require_once __DIR__ . '/config/database.php';

$name = env('DB_NAME', 'js_groups_db');
try {
    $pdo = db();
} catch (Throwable $e) {
    // The database itself may not exist yet: connect to the server and create it
    $dsn = sprintf('mysql:host=%s;port=%s;charset=utf8mb4', env('DB_HOST', 'localhost'), env('DB_PORT', '3306'));
    $opts = [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION];
    if (env('DB_SSL', '0') === '1') {
        $opts[PDO::MYSQL_ATTR_SSL_CA] = '/etc/ssl/certs/ca-certificates.crt';
    }
    $pdo = new PDO($dsn, env('DB_USER', 'root'), env('DB_PASS', ''), $opts);
    $pdo->exec('CREATE DATABASE IF NOT EXISTS `' . str_replace('`', '', $name) . '` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci');
    $pdo->exec('USE `' . str_replace('`', '', $name) . '`');
}
if ($pdo->query("SHOW TABLES LIKE 'admins'")->fetch()) {
    echo "Database already set up.\n";
    exit(0);
}
$pdo->setAttribute(PDO::ATTR_EMULATE_PREPARES, true); // allows several statements in one call
foreach (['schema.sql', 'seed.sql'] as $f) {
    $sql = file_get_contents(__DIR__ . '/database/' . $f);
    $sql = preg_replace('/^\s*(CREATE DATABASE|USE)\b[^;]*;/mi', '', $sql); // the database is already chosen
    $pdo->exec($sql);
    echo "Imported $f\n";
}
