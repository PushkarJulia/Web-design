<?php
require_once __DIR__ . '/helpers.php';

/* Перевірка авторизації */
requireLogin();

/* Ідентифікатор поточного користувача */
$userId = (int)$_SESSION['user']['id'];

/* Отримання списку обраних товарів */
function getFavorites(PDO $pdo, int $userId): array
{
    $stmt = $pdo->prepare(
        "SELECT product_id FROM favorites
         WHERE user_id = ? ORDER BY product_id"
    );
    $stmt->execute([$userId]);

    return array_map('intval', $stmt->fetchAll(PDO::FETCH_COLUMN));
}

try {
    /* Отримання обраних товарів */
    if ($_SERVER['REQUEST_METHOD'] === 'GET') {
        respond(true, '', ['favorites' => getFavorites($pdo, $userId)]);
    }

    /* Перевірка методу запиту */
    requireMethod('POST');

    $data = readJson();
    $productId = filter_var($data['product_id'] ?? 0, FILTER_VALIDATE_INT);
    $action = $data['action'] ?? '';

    /* Перевірка отриманих даних */
    if (!$productId || $productId < 1) {
        respond(false, 'Некоректний ідентифікатор товару', [], 400);
    }

    /* Додавання товару до обраного */
    if ($action === 'add') {
        /* Перевірка наявності товару */
        $stmt = $pdo->prepare("SELECT id FROM products WHERE id = ?");
        $stmt->execute([$productId]);

        if (!$stmt->fetch()) {
            respond(false, 'Товар не знайдено', [], 404);
        }

        $stmt = $pdo->prepare(
            "INSERT INTO favorites (user_id, product_id) VALUES (?, ?)
             ON DUPLICATE KEY UPDATE product_id = favorites.product_id"
        );
        $stmt->execute([$userId, $productId]);
        $message = 'Товар додано до обраного';

    /* Видалення товару з обраного */
    } elseif ($action === 'remove') {
        $stmt = $pdo->prepare("DELETE FROM favorites WHERE user_id = ? AND product_id = ?");
        $stmt->execute([$userId, $productId]);
        $message = 'Товар видалено з обраного';

    } else {
        respond(false, 'Некоректна операція', [], 400);
    }

    /* Повернення оновленого списку */
    respond(true, $message, ['favorites' => getFavorites($pdo, $userId)]);
} catch (PDOException $e) {
    respond(false, 'Помилка роботи з обраними товарами', [], 500);
}