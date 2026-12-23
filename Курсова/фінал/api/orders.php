<?php
require_once __DIR__ . '/helpers.php';

/* Перевірка методу запиту та авторизації */
requireMethod('POST');
requireLogin();

/* Ідентифікатор поточного користувача */
$userId = (int)$_SESSION['user']['id'];

try {
    /* Початок транзакції */
    $pdo->beginTransaction();

    /* Отримання імені покупця */
    $stmt = $pdo->prepare("SELECT name FROM users WHERE id = ? FOR UPDATE");
    $stmt->execute([$userId]);
    $user = $stmt->fetch();

    if (!$user) {
        $pdo->rollBack();
        respond(false, 'Користувача не знайдено', [], 404);
    }

    /* Отримання товарів поточного користувача */
    $stmt = $pdo->prepare(
        "SELECT ci.id AS cart_id, ci.product_id, ci.size, ci.quantity,
                p.name, p.price, p.sizes
         FROM cart_items ci
         INNER JOIN products p ON ci.product_id = p.id
         WHERE ci.user_id = ?
         ORDER BY ci.id
         FOR UPDATE"
    );
    $stmt->execute([$userId]);
    $items = $stmt->fetchAll();

    /* Перевірка порожнього кошика */
    if (empty($items)) {
        $pdo->rollBack();
        respond(false, 'Ваш кошик порожній', [], 400);
    }

    /* Перевірка доступності розмірів та кількості */
    foreach ($items as $item) {
        $sizes = array_map('trim', explode(',', $item['sizes']));

        if (!in_array($item['size'], $sizes, true) || (int)$item['quantity'] < 1) {
            $pdo->rollBack();
            respond(false, 'У кошику є недоступні товари або розміри', [], 400);
        }
    }

    /* Генерування номера замовлення */
    $orderNumber = 'REN-' . strtoupper(bin2hex(random_bytes(16)));

    /* Підготовка запиту збереження замовлення */
    $insertStmt = $pdo->prepare(
        "INSERT INTO orders (order_number, user_id, customer_name, product_name,
                             size, quantity, price, total)
         SELECT ?, ci.user_id, ?, p.name, ci.size, ci.quantity,
                p.price, p.price * ci.quantity
         FROM cart_items ci
         INNER JOIN products p ON ci.product_id = p.id
         WHERE ci.id = ? AND ci.user_id = ?"
    );

    /* Збереження кожного товару в замовленні */
    foreach ($items as $item) {
        $insertStmt->execute([$orderNumber, $user['name'], $item['cart_id'], $userId]);

        if ($insertStmt->rowCount() !== 1) {
            throw new RuntimeException('Не вдалося зберегти товар');
        }
    }

    /* Видалення оформлених товарів із кошика */
    $deleteStmt = $pdo->prepare("DELETE FROM cart_items WHERE id = ? AND user_id = ?");

    foreach ($items as $item) {
        $deleteStmt->execute([$item['cart_id'], $userId]);
    }

    /* Отримання актуального стану кошика */
    $stmt = $pdo->prepare(
        "SELECT id, product_id, size, quantity FROM cart_items
         WHERE user_id = ? ORDER BY id"
    );
    $stmt->execute([$userId]);

    $cart = array_map(function ($item) {
        return [
            'cart_id' => (int)$item['id'],
            'id'      => (int)$item['product_id'],
            'size'    => $item['size'],
            'qty'     => (int)$item['quantity']
        ];
    }, $stmt->fetchAll());

    /* Підтвердження транзакції */
    $pdo->commit();

    respond(true, 'Замовлення успішно оформлено!', [
        'order_number' => $orderNumber,
        'cart' => $cart
    ]);
} catch (Throwable $e) {
    /* Скасування змін при помилці */
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }
    respond(false, 'Помилка оформлення замовлення', [], 500);
}