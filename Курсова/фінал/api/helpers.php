<?php
/* Відкриття сеансу користувача */
session_start();

/* Зняття блокування сесії для запитів читання */
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    session_write_close();
}

/* Налаштування HTTP-відповіді */
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

/* Підключення до бази даних за необхідності */
if (!defined('SKIP_DB') || !SKIP_DB) {
    require_once __DIR__ . '/connect.php';
}

/* Відправка JSON-відповіді та завершення роботи */
function respond(bool $success, string $message = '', array $extra = [], int $code = 200): void
{
    http_response_code($code);
    $response = ['success' => $success];

    if ($message !== '') {
        $response['message'] = $message;
    }

    echo json_encode($response + $extra, JSON_UNESCAPED_UNICODE);
    exit;
}

/* Перевірка методу запиту */
function requireMethod(string $method): void
{
    if ($_SERVER['REQUEST_METHOD'] !== $method) {
        respond(false, 'Недозволений метод запиту', [], 405);
    }
}

/* Перевірка авторизації */
function requireLogin(): void
{
    if (!isset($_SESSION['user'])) {
        respond(false, 'Необхідно авторизуватися', [], 401);
    }
}

/* Перевірка прав адміністратора */
function requireAdmin(): void
{
    if (($_SESSION['user']['role'] ?? '') !== 'admin') {
        respond(false, 'Доступ заборонено', [], 403);
    }
}

/* Отримання JSON із тіла запиту */
function readJson(): array
{
    $data = json_decode(file_get_contents('php://input'), true);
    return is_array($data) ? $data : [];
}

/* Перевірка та підготовка даних товару */
function validateProduct(PDO $pdo, array $data): array
{
    /* Перевірка типів текстових полів */
    foreach (['name', 'image', 'description', 'sizes'] as $field) {
        if (!is_string($data[$field] ?? '')) {
            respond(false, 'Перевірте правильність заповнення полів', [], 400);
        }
    }

    /* Формування даних товару */
    $product = [
        'category_id' => (int)($data['category_id'] ?? 0),
        'name'        => trim($data['name'] ?? ''),
        'price'       => $data['price'] ?? 0,
        'image'       => trim($data['image'] ?? ''),
        'description' => trim($data['description'] ?? ''),
        'sizes'       => trim($data['sizes'] ?? '')
    ];

    /* Формування масиву розмірів без порожніх значень */
    $sizes = array_map('trim', explode(',', $product['sizes']));
    $sizes = array_values(array_filter($sizes, function ($size) {
        return $size !== '';
    }));

    /* Приведення розмірів до нижнього регістру */
    $normalizedSizes = array_map(function ($size) {
        return mb_strtolower($size, 'UTF-8');
    }, $sizes);

    /* Перевірка дублювання розмірів */
    if (count($normalizedSizes) !== count(array_unique($normalizedSizes))) {
        respond(false, 'Розміри товару не повинні повторюватися', [], 400);
    }

    /* Формування правильного рядка розмірів */
    $product['sizes'] = implode(', ', $sizes);

    /* Перевірка введених даних */
    if (
        mb_strlen($product['name']) < 2 || mb_strlen($product['name']) > 150 ||
        $product['category_id'] < 1 ||
        !is_numeric($product['price']) ||
        $product['price'] <= 0 || $product['price'] > 99999999.99 ||
        $product['image'] === '' || mb_strlen($product['image']) > 500 ||
        $product['description'] === '' ||
        $product['sizes'] === '' || mb_strlen($product['sizes']) > 150
    ) {
        respond(false, 'Перевірте правильність заповнення полів', [], 400);
    }

    /* Перевірка наявності категорії */
    $stmt = $pdo->prepare("SELECT id FROM categories WHERE id = ?");
    $stmt->execute([$product['category_id']]);

    if (!$stmt->fetch()) {
        respond(false, 'Категорію не знайдено', [], 400);
    }

    /* Перетворення ціни на числовий тип */
    $product['price'] = (float)$product['price'];
    return $product;
}