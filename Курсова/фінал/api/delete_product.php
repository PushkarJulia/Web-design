<?php
require_once __DIR__ . '/helpers.php';

requireMethod('POST');
requireAdmin();

/* Отримання та перевірка ідентифікатора */
$id = filter_var(readJson()['id'] ?? 0, FILTER_VALIDATE_INT);

if (!$id || $id < 1) {
    respond(false, 'Некоректний ідентифікатор товару', [], 400);
}

try {
    /* Видалення товару */
    $stmt = $pdo->prepare("DELETE FROM products WHERE id = ?");
    $stmt->execute([$id]);

    if ($stmt->rowCount() === 0) {
        respond(false, 'Товар не знайдено', [], 404);
    }

    respond(true, 'Товар успішно видалено');
} catch (PDOException $e) {
    respond(false, 'Помилка видалення товару', [], 500);
}