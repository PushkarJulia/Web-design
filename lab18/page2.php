<?php

session_name("LabTest");

session_start();

?>

<!DOCTYPE html>
<html lang="uk">

<head>

    <meta charset="UTF-8">

    <meta name="viewport"
          content="width=device-width, initial-scale=1">

    <title>Читання змінної сеансу</title>

    <link rel="stylesheet" href="style.css">

</head>

<body>

<main>

    <small>Завдання 1–4</small>

    <h1>Читання змінної сеансу</h1>

    <p>
        Ви перейшли на другу сторінку.
        Виведемо на екран змінну,
        задану на першій сторінці.
    </p>

    <p class="result">

        <?php
        echo $_SESSION["test"] ??
             "Змінну test не задано.";
        ?>

    </p>

    <a class="button" href="page3.php">
        Перейти на сторінку 3
    </a>

    <a class="back" href="index.php">
        ← До всіх завдань
    </a>

</main>

</body>
</html>