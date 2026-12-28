<?php

// Підключення до бази даних

$db = mysqli_connect("127.0.0.1", "root", "", "", 3306);

mysqli_select_db($db, "avto");

mysqli_set_charset($db, "utf8mb4");

// Додавання автомобіля

if (isset($_POST["add"])) {

    mysqli_query($db,
        "INSERT IGNORE INTO auto
        (`key`, marka, year, color, cost)
        VALUES ('A7', 'BMW', '2007-01-11', 'grey', 30000)"
    );

    if (mysqli_affected_rows($db) > 0) {
        $message = "Автомобіль успішно додано!";
    } else {
        $message = "Такий автомобіль вже існує.";
    }
}

// Функція виведення таблиць

function table($ggg, $db) {

    $result = mysqli_query($db, $ggg);

    echo "<table>";

    $p = 1;

    while ($myrow = mysqli_fetch_array($result, MYSQLI_ASSOC)) {

        if ($p == 1) {

            echo "<tr>";

            foreach ($myrow as $ind => $buf) {

                echo "<th>" . htmlspecialchars($ind) . "</th>";
            }

            echo "</tr>";

            $p = 2;
        }

        echo "<tr>";

        foreach ($myrow as $buf) {

            echo "<td>" . htmlspecialchars((string)$buf) . "</td>";
        }

        echo "</tr>";
    }

    echo "</table>";
}

?>

<!DOCTYPE html>
<html lang="uk">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">

    <title>Інформація про автомобілі</title>

    <link rel="stylesheet" href="style.css">
</head>

<body>

<header>

    <a class="logo" href="index.php">RENARD</a>

    <nav>
        <a href="index.php">Завантаження фото</a>
        <a href="avto.php">Автомобілі</a>
        <a href="index.php?page=catalog">Каталог</a>
        <a href="index.php?page=admin">Адмінпанель</a>
    </nav>

</header>

<main>

    <h1>Інформація про автомобілі</h1>

    <?php table("SELECT * FROM auto", $db); ?>

    <form method="post">

        <button type="submit" name="add">
            Додати автомобіль
        </button>

    </form>

    <p class="success">
        <?= $message ?? "" ?>
    </p>

    <h2>Постачальники</h2>

    <?php table("SELECT * FROM supplier", $db); ?>

    <h2>Автомобільні запчастини</h2>

    <?php table("SELECT * FROM auto_parts", $db); ?>

    <h2>Поставки</h2>

    <?php table("SELECT * FROM supply", $db); ?>

</main>

<footer>
    Юлія Пушкар | Варіант 13
</footer>

</body>
</html>