<?php
require_once __DIR__ . '/helpers.php';

requireMethod('GET');

try {
    /* Отримання всіх категорій одягу */
    $categories = $pdo
        ->query("SELECT id, name FROM categories ORDER BY id")
        ->fetchAll();

    respond(true, '', ['categories' => $categories]);
} catch (PDOException $e) {
    respond(false, 'Помилка отримання категорій', [], 500);
}