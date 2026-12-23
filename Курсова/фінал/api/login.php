<?php
require_once __DIR__ . '/helpers.php';

requireMethod('POST');

$data = readJson();

/* Отримання електронної пошти та пароля */
$email = is_string($data['email'] ?? null) ? strtolower(trim($data['email'])) : '';
$password = is_string($data['password'] ?? null) ? $data['password'] : '';

/* Перевірка введених даних */
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    respond(false, 'Введіть коректний email');
}

if (empty($password)) {
    respond(false, 'Введіть пароль');
}

try {
    /* Пошук користувача в базі даних */
    $stmt = $pdo->prepare(
        "SELECT id, name, email, password_hash, role
         FROM users WHERE email = ?"
    );
    $stmt->execute([$email]);
    $user = $stmt->fetch();

    /* Перевірка користувача та пароля */
    if (!$user || !password_verify($password, $user['password_hash'])) {
        respond(false, 'Неправильний email або пароль');
    }

    /* Оновлення ідентифікатора сеансу */
    session_regenerate_id(true);

    /* Збереження даних користувача в сеансі */
    $_SESSION['user'] = [
        'id'    => (int)$user['id'],
        'name'  => $user['name'],
        'email' => $user['email'],
        'role'  => $user['role']
    ];

    respond(true, 'Авторизація успішна', ['user' => $_SESSION['user']]);
} catch (PDOException $e) {
    respond(false, 'Помилка авторизації користувача', [], 500);
}