<?php

// Відкриття сеансу
session_name("LabLogin");

session_start();

// Перевірка авторизації користувача
if (isset($_SESSION["logged_user"])) {
    header("Location: secretplace.php");
    exit;
}

?>

<!DOCTYPE html>
<html lang="uk">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Авторизація</title>

    <link rel="stylesheet" href="style.css">
</head>

<body>

<main>
    <small>Завдання 7–10</small>

    <h1>Авторизація</h1>

    <!-- Форма авторизації -->
    <form action="authorize.php" method="post">
        <label>
            Логін
            <input type="text"
                   name="user_name"
                   autocomplete="username"
                   required>
        </label>

        <label>
            Пароль
            <input type="password"
                   name="user_pass"
                   autocomplete="current-password"
                   required>
        </label>

        <div class="actions">
            <button type="submit">
                Увійти
            </button>

            <button type="submit"
                    class="secondary"
                    form="logout">
                Logout
            </button>
        </div>
    </form>

    <!-- Вихід із сеансу -->
    <form id="logout"
          action="logout.php"
          method="post">
    </form>

    <!-- Навігація між завданнями -->
    <nav>
        <h2>Інші завдання</h2>

        <a href="page1.php">
            1–4. Змінна сеансу
        </a>

        <a href="phpcounter.php">
            5. Лічильник відвідувань
        </a>

        <a href="phpsessionnocookies.php">
            6. Передача ідентифікатора без cookies
        </a>

        <a href="renard/index.php">
            11. Каталог RENARD
        </a>
    </nav>
</main>
</body>
</html>