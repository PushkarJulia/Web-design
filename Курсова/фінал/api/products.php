<?php
require_once __DIR__ . '/helpers.php';

requireMethod('GET');
requireLogin();

try {
    /* Отримання товарів та їх категорій */
    $products = $pdo->query(
        "SELECT p.id, p.category_id, p.name, c.name AS category,
                p.price, p.image, p.description, p.sizes
         FROM products p
         INNER JOIN categories c ON p.category_id = c.id
         ORDER BY p.id"
    )->fetchAll();

    /* Формування даних для JavaScript */
    $products = array_map(function ($product) {
        return [
            'id'          => (int)$product['id'],
            'category_id' => (int)$product['category_id'],
            'name'        => $product['name'],
            'category'    => $product['category'],
            'price'       => (float)$product['price'],
            'image'       => $product['image'],
            'desc'        => $product['description'],
            'sizes'       => array_map('trim', explode(',', $product['sizes']))
        ];
    }, $products);

    respond(true, '', ['products' => $products]);
} catch (PDOException $e) {
    respond(false, 'Помилка отримання товарів', [], 500);
}<?php
require_once __DIR__ . '/helpers.php';

requireMethod('GET');
requireLogin();

try {
    /* Отримання товарів та їх категорій */
    $products = $pdo->query(
        "SELECT p.id, p.category_id, p.name, c.name AS category,
                p.price, p.image, p.description, p.sizes
         FROM products p
         INNER JOIN categories c ON p.category_id = c.id
         ORDER BY p.id"
    )->fetchAll();

    /* Формування даних для JavaScript */
    $products = array_map(function ($product) {
        return [
            'id'          => (int)$product['id'],
            'category_id' => (int)$product['category_id'],
            'name'        => $product['name'],
            'category'    => $product['category'],
            'price'       => (float)$product['price'],
            'image'       => $product['image'],
            'desc'        => $product['description'],
            'sizes'       => array_map('trim', explode(',', $product['sizes']))
        ];
    }, $products);

    respond(true, '', ['products' => $products]);
} catch (PDOException $e) {
    respond(false, 'Помилка отримання товарів', [], 500);
}