<?php
// Tiny .env loader (no framework / composer needed).

function load_env(string $path): void
{
    if (!is_readable($path)) {
        return;
    }
    foreach (file($path, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) as $line) {
        $line = trim($line);
        if ($line === '' || $line[0] === '#' || strpos($line, '=') === false) {
            continue;
        }
        [$key, $value] = explode('=', $line, 2);
        $_ENV[trim($key)] = trim($value);
    }
}

function env(string $key, $default = null)
{
    if (isset($_ENV[$key])) {
        return $_ENV[$key];
    }
    $v = getenv($key); // real environment variables (hosting dashboards such as Render)
    return $v !== false ? $v : $default;
}
