<?php
require_once __DIR__ . '/../../includes/bootstrap.php';

$admin = require_admin();
json_response(['success' => true, 'admin' => admin_payload($admin)]);
