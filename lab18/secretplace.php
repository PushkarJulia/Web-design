<?php

// Відкриття сеансу
session_name("LabLogin");

session_start();

// Перевірка наявності авторизації
if (!isset($_SESSION["logged_user"])) {
    header("Location: index.php");
    exit;
}

?>
<!DOCTYPE html>
<html lang="uk">
<head>
    <meta charset="UTF-8"> 
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Закрита сторінка</title>

    <link rel="stylesheet" href="style.css">
</head>

<body>

<main>
    <small>Завдання 7–10</small>

    <h1>Закрита сторінка</h1>

    <p class="result">
        Вітаємо,
        <?php
        echo htmlspecialchars(
            $_SESSION["logged_user"]
        );
        ?>!
    </p>

    <p>
        Ви перейшли на закриту сторінку сайта!!!
    </p>

    <form action="logout.php" method="post">
        <button type="submit">
            Logout
        </button>
    </form>
</main>
</body>
</html>