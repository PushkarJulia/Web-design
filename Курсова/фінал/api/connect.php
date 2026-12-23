<?php
/* Параметри підключення до бази даних */
$host = '127.0.0.1';
$port = '3306';
$dbname = 'renard';
$username = 'root';
$password = '';
$charset = 'utf8mb4';

/* Формування рядка підключення */
$dsn = "mysql:host=$host;port=$port;dbname=$dbname;charset=$charset";

/* Параметри PDO */
$options = [
    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    PDO::ATTR_EMULATE_PREPARES => false
];

/* Підключення до бази даних */
try {
    $pdo = new PDO($dsn, $username, $password, $options);
} catch (PDOException $e) {
    http_response_code(500);
    exit(json_encode(
        ['success' => false, 'message' => 'Помилка підключення до бази даних'],
        JSON_UNESCAPED_UNICODE
    ));
}