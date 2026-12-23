<?php
require_once __DIR__ . '/helpers.php';

/* Перевірка авторизації */
requireLogin();

/* Ідентифікатор поточного користувача */
$userId = (int)$_SESSION['user']['id'];

/* Отримання товарів кошика */
function getCart(PDO $pdo, int $userId): array
{
    $stmt = $pdo->prepare(
        "SELECT id, product_id, size, quantity FROM cart_items
         WHERE user_id = ? ORDER BY id"
    );
    $stmt->execute([$userId]);

    return array_map(function ($item) {
        return [
            'cart_id' => (int)$item['id'],
            'id'      => (int)$item['product_id'],
            'size'    => $item['size'],
            'qty'     => (int)$item['quantity']
        ];
    }, $stmt->fetchAll());
}

try {
    /* Отримання кошика */
    if ($_SERVER['REQUEST_METHOD'] === 'GET') {
        respond(true, '', ['cart' => getCart($pdo, $userId)]);
    }

    /* Перевірка методу запиту */
    requireMethod('POST');

    $data = readJson();
    $action = $data['action'] ?? '';

    /* Додавання товару до кошика */
    if ($action === 'add') {
        $productId = filter_var($data['product_id'] ?? 0, FILTER_VALIDATE_INT);
        $size = $data['size'] ?? '';

        if (!$productId || $productId < 1 || !is_string($size) || trim($size) === '') {
            respond(false, 'Некоректні дані товару', [], 400);
        }

        /* Перевірка наявності товару */
        $stmt = $pdo->prepare("SELECT sizes FROM products WHERE id = ?");
        $stmt->execute([$productId]);
        $product = $stmt->fetch();

        if (!$product) {
            respond(false, 'Товар не знайдено', [], 404);
        }

        /* Перевірка доступного розміру */
        $sizes = array_map('trim', explode(',', $product['sizes']));

        if (!in_array($size, $sizes, true)) {
            respond(false, 'Оберіть доступний розмір', [], 400);
        }

        /* Додавання або збільшення кількості */
        $stmt = $pdo->prepare(
            "INSERT INTO cart_items (user_id, product_id, size, quantity)
             VALUES (?, ?, ?, 1)
             ON DUPLICATE KEY UPDATE quantity = quantity + 1"
        );
        $stmt->execute([$userId, $productId, $size]);
        $message = 'Товар додано до кошика';

    /* Збільшення кількості */
    } elseif ($action === 'increase') {
        $cartId = filter_var($data['cart_id'] ?? 0, FILTER_VALIDATE_INT);

        if (!$cartId || $cartId < 1) {
            respond(false, 'Некоректний запис', [], 400);
        }

        $stmt = $pdo->prepare(
            "UPDATE cart_items SET quantity = quantity + 1
             WHERE id = ? AND user_id = ?"
        );
        $stmt->execute([$cartId, $userId]);

        if ($stmt->rowCount() === 0) {
            respond(false, 'Товар не знайдено', [], 404);
        }

        $message = 'Кількість збільшено';

    /* Зменшення кількості */
    } elseif ($action === 'decrease') {
        $cartId = filter_var($data['cart_id'] ?? 0, FILTER_VALIDATE_INT);

        if (!$cartId || $cartId < 1) {
            respond(false, 'Некоректний запис', [], 400);
        }

        $pdo->beginTransaction();

        /* Отримання поточної кількості */
        $stmt = $pdo->prepare(
            "SELECT quantity FROM cart_items
             WHERE id = ? AND user_id = ? FOR UPDATE"
        );
        $stmt->execute([$cartId, $userId]);
        $item = $stmt->fetch();

        if (!$item) {
            $pdo->rollBack();
            respond(false, 'Товар не знайдено', [], 404);
        }

        /* Видалення при досягненні нуля */
        if ((int)$item['quantity'] <= 1) {
            $stmt = $pdo->prepare("DELETE FROM cart_items WHERE id = ? AND user_id = ?");
        } else {
            $stmt = $pdo->prepare(
                "UPDATE cart_items SET quantity = quantity - 1
                 WHERE id = ? AND user_id = ?"
            );
        }

        $stmt->execute([$cartId, $userId]);
        $pdo->commit();
        $message = 'Кошик оновлено';

    /* Видалення товару */
    } elseif ($action === 'remove') {
        $cartId = filter_var($data['cart_id'] ?? 0, FILTER_VALIDATE_INT);

        if (!$cartId || $cartId < 1) {
            respond(false, 'Некоректний запис', [], 400);
        }

        $stmt = $pdo->prepare("DELETE FROM cart_items WHERE id = ? AND user_id = ?");
        $stmt->execute([$cartId, $userId]);
        $message = 'Товар видалено з кошика';

    /* Невідома операція */
    } else {
        respond(false, 'Некоректна операція', [], 400);
    }

    /* Повернення оновленого кошика */
    respond(true, $message, ['cart' => getCart($pdo, $userId)]);
} catch (PDOException $e) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }
    respond(false, 'Помилка роботи з кошиком', [], 500);
}