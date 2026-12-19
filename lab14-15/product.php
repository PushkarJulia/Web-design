<!DOCTYPE html>
<html lang="uk">
<head>
    <meta charset="UTF-8">
    <title>RENARD - Додавання товару</title>
</head>

<body>

<h1>Католог RENARD</h1>
<h2>Додавання товару до каталогу</h2>

<form action="product.php" method="post">
    <p>
        Назва товару:
        <input type="text" name="product_name" required>
    </p>

    <p>
        Категорія:
        <select name="category">
            <option>Нова колекція</option>
            <option>Сукні</option>
            <option>Брюки</option>
            <option>Худі</option>
            <option>Джинси</option>
            <option>Футболки</option>
        </select>
    </p>

    <p>
        Розмір:
        <input type="text" name="size" required>
    </p>

    <p>
        Ціна:
        <input type="number" name="price" min="0" step="10" required>
    </p>

    <p>
        Опис товару:<br>

        <textarea name="description" rows="4" cols="40"></textarea>
    </p>

    <input type="submit" value="Додати товар">

</form>

<?php

if ($_SERVER["REQUEST_METHOD"] == "POST") {
    $product = array(
        "Назва товару" => $_POST["product_name"],
        "Категорія" => $_POST["category"],
        "Розмір" => $_POST["size"],
        "Ціна" => $_POST["price"],
        "Опис товару" => $_POST["description"]
    );

    echo "<h2>Результат обробки форми додавання товару</h2>";

    foreach ($product as $key => $value) {
        echo $key . ": " . htmlspecialchars($value) . "<br>";
    }

    echo "<br>Дані товару записано в PHP-масив.";
}

?>

<p></p>

<a href="index.html">Повернутися на головну</a>
</body>
</html>
