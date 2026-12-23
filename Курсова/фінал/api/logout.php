<?php
/* Підключення до бази даних не потрібне */
define('SKIP_DB', true);
require_once __DIR__ . '/helpers.php';

/* Перевірка методу запиту */
requireMethod('POST');

/* Очищення даних сеансу */
$_SESSION = [];

/* Видалення cookie сеансу */
if (ini_get('session.use_cookies')) {
    $params = session_get_cookie_params();

    setcookie(
        session_name(),
        '',
        time() - 42000,
        $params['path'],
        $params['domain'],
        $params['secure'],
        $params['httponly']
    );
}

/* Завершення сеансу користувача */
session_destroy();

/* Повідомлення про успішний вихід */
respond(true, 'Ви успішно вийшли з профілю');