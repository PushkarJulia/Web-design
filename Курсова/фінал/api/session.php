<?php
/* Підключення до бази даних не потрібне */
define('SKIP_DB', true);
require_once __DIR__ . '/helpers.php';

/* Перевірка методу запиту */
requireMethod('GET');

/* Повернення інформації про поточного користувача */
respond(true, '', [
    'loggedIn' => isset($_SESSION['user']),
    'user'     => $_SESSION['user'] ?? null
]);