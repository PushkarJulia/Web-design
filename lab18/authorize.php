<?php

// Відкриття сеансу
session_name("LabLogin");

session_start();

// Перевірка логіна та пароля
if (($_POST["user_name"] ?? "") === "user" &&
    ($_POST["user_pass"] ?? "") === "111") {

    session_regenerate_id(true);

    // Запам'ятовуємо ім'я користувача
    $_SESSION["logged_user"] = $_POST["user_name"];

    header("Location: secretplace.php");
    exit;
}

?>

<!DOCTYPE html>
<html lang="uk">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Помилка авторизації</title>

    <link rel="stylesheet" href="style.css">
</head>

<body>
<main>
    <small>Завдання 7–10</small>

    <h1>Помилка авторизації</h1>

    <p class="error">
        Ви ввели неправильний логін або пароль!
    </p>

    <a class="button" href="index.php">
        Спробувати ще раз
    </a>

</main>

</body>
</html>