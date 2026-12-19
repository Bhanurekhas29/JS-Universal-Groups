<?php
// AES-256-GCM encryption for secrets stored in the database (e.g. the SMTP password).
// The key (APP_KEY in backend/.env) is never stored in the database.

function app_key(): string
{
    $key = base64_decode((string)env('APP_KEY', ''), true);
    if ($key === false || strlen($key) !== 32) {
        throw new RuntimeException('APP_KEY is missing or invalid in backend/.env');
    }
    return $key;
}

function encrypt_secret(string $plain): string
{
    $iv  = random_bytes(12);
    $tag = '';
    $enc = openssl_encrypt($plain, 'aes-256-gcm', app_key(), OPENSSL_RAW_DATA, $iv, $tag);
    if ($enc === false) {
        throw new RuntimeException('Encryption failed');
    }
    return base64_encode($iv . $tag . $enc);
}

function decrypt_secret(?string $payload): string
{
    if (!$payload) {
        return '';
    }
    $raw = base64_decode($payload, true);
    if ($raw === false || strlen($raw) < 28) {
        return '';
    }
    $plain = openssl_decrypt(substr($raw, 28), 'aes-256-gcm', app_key(), OPENSSL_RAW_DATA, substr($raw, 0, 12), substr($raw, 12, 16));
    return $plain === false ? '' : $plain;
}
