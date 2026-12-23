<?php
require_once __DIR__ . '/helpers.php';

requireMethod('POST');
requireAdmin();

$data = readJson();

/* Перевірка ідентифікатора товару */
$id = (int)($data['id'] ?? 0);

if ($id < 1) {
    respond(false, 'Перевірте правильність заповнення полів', [], 400);
}

/* Перевірка інших даних */
$product = validateProduct($pdo, $data);

try {
    /* Перевірка наявності товару */
    $stmt = $pdo->prepare("SELECT id FROM products WHERE id = ?");
    $stmt->execute([$id]);

    if (!$stmt->fetch()) {
        respond(false, 'Товар не знайдено', [], 404);
    }

    /* Оновлення інформації про товар */
    $stmt = $pdo->prepare(
        "UPDATE products
         SET category_id = ?, name = ?, price = ?, image = ?,
             description = ?, sizes = ?
         WHERE id = ?"
    );

    $stmt->execute([
        $product['category_id'],
        $product['name'],
        $product['price'],
        $product['image'],
        $product['description'],
        $product['sizes'],
        $id
    ]);

    respond(true, 'Товар успішно оновлено');
} catch (PDOException $e) {
    respond(false, 'Помилка редагування товару', [], 500);
}