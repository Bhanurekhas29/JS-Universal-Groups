<?php
// Dev-only router for PHP's built-in server (php -S localhost:8000 router.php).
// Apache ignores this file and uses .htaccess instead.
// Blocks secrets (.env, .sql, .md) that the built-in server would otherwise serve.

$path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
if (preg_match('#(^|/)\.|\.(sql|md)$#i', $path) || preg_match('#^/(vendor|includes|config|database)/#', $path) || preg_match('#^/composer\.(json|lock)$#', $path)) {
    http_response_code(403);
    exit('Forbidden');
}
return false; // let the built-in server handle the request normally
