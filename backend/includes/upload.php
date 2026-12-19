<?php
// Image uploads: files go to backend/media/<folder>/ and ONLY the relative path is stored in the database.

const UPLOAD_MAX_BYTES = 2 * 1024 * 1024; // 2 MB
const UPLOAD_TYPES = [
    'image/jpeg' => 'jpg',
    'image/png'  => 'png',
    'image/webp' => 'webp',
    'image/gif'  => 'gif',
];

// Returns the relative path (e.g. media/brand/ab12.png) or throws InvalidArgumentException with a user message.
function save_uploaded_image(array $file, string $folder, string $label): string
{
    if (($file['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK) {
        $tooBig = in_array($file['error'] ?? 0, [UPLOAD_ERR_INI_SIZE, UPLOAD_ERR_FORM_SIZE], true);
        throw new InvalidArgumentException($tooBig ? "$label must be 2 MB or smaller." : "$label could not be uploaded.");
    }
    if ($file['size'] > UPLOAD_MAX_BYTES) {
        throw new InvalidArgumentException("$label must be 2 MB or smaller.");
    }
    // Check the real file type, not the file name
    $mime = (new finfo(FILEINFO_MIME_TYPE))->file($file['tmp_name']);
    if (!isset(UPLOAD_TYPES[$mime]) || @getimagesize($file['tmp_name']) === false) {
        throw new InvalidArgumentException("$label must be a JPG, PNG, WEBP or GIF image.");
    }

    $dir = MEDIA_DIR . DIRECTORY_SEPARATOR . $folder;
    if (!is_dir($dir) && !mkdir($dir, 0755, true) && !is_dir($dir)) {
        throw new RuntimeException('Cannot create the media folder');
    }
    $name = bin2hex(random_bytes(12)) . '.' . UPLOAD_TYPES[$mime]; // unique name
    if (!move_uploaded_file($file['tmp_name'], $dir . DIRECTORY_SEPARATOR . $name)) {
        throw new RuntimeException('Cannot save the uploaded file');
    }
    return "media/$folder/$name";
}

// Delete a file under backend/media given its relative path. Never leaves the media folder.
function delete_media_file(?string $relativePath): void
{
    if (!$relativePath || strpos($relativePath, 'media/') !== 0) {
        return;
    }
    $full = realpath(MEDIA_DIR . DIRECTORY_SEPARATOR . substr($relativePath, 6));
    if ($full && strpos($full, MEDIA_DIR) === 0 && is_file($full)) {
        @unlink($full);
    }
}
