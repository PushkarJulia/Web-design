<?php

session_name("LabTest");

session_start();

$_SESSION["test"] = "Hello world!";

?>

<!DOCTYPE html>
<html lang="uk">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Створення сеансу</title>

    <link rel="stylesheet" href="style.css">
</head>

<body>
<main>

    <small>Завдання 1-4</small>

    <h1>Створення сеансу</h1>

    <p>Сторінка 1. Значення змінної сеансу:</p>

    <p class="result">
        <?php
            echo $_SESSION["test"];
        ?>
    </p>

    <a class="button" href="page2.php">
        Перейти на сторінку 2
    </a>

    <a class="back" href="index.php">
        <- До всіх завдань
    </a>

</main>

</body>
</html>