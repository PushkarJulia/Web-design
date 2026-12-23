<?php
require_once __DIR__ . '/helpers.php';

requireMethod('POST');

$data = readJson();

/* Перевірка типів отриманих даних */
foreach (['name', 'email', 'password', 'password2'] as $field) {
    if (!is_string($data[$field] ?? null)) {
        respond(false, 'Некоректні дані', [], 400);
    }
}

/* Отримання введених користувачем даних */
$name = trim($data['name'] ?? '');
$email = strtolower(trim($data['email'] ?? ''));
$password = $data['password'] ?? '';
$password2 = $data['password2'] ?? '';

/* Перевірка даних */
if (mb_strlen($name) < 2 || mb_strlen($name) > 100) {
    respond(false, "Ім'я має містити від 2 до 100 символів");
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($email) > 255) {
    respond(false, 'Введіть коректний email');
}

if (mb_strlen($password) < 6 || strlen($password) > 72) {
    respond(false, 'Пароль має містити мінімум 6 символів і не більше 72 байтів');
}

if ($password !== $password2) {
    respond(false, 'Паролі не співпадають');
}

try {
    /* Перевірка наявності користувача */
    $stmt = $pdo->prepare("SELECT id FROM users WHERE email = ?");
    $stmt->execute([$email]);

    if ($stmt->fetch()) {
        respond(false, 'Користувач із таким email вже існує');
    }

    /* Додавання користувача до бази даних */
    $stmt = $pdo->prepare(
        "INSERT INTO users (name, email, password_hash, role)
         VALUES (?, ?, ?, 'user')"
    );
    $stmt->execute([$name, $email, password_hash($password, PASSWORD_DEFAULT)]);

    respond(true, 'Реєстрація успішна');
} catch (PDOException $e) {
    respond(false, 'Помилка реєстрації користувача', [], 500);
}