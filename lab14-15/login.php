<!DOCTYPE html>
<html lang="uk">
<head>
    <meta charset="UTF-8">
    <title>RENARD - Авторизація</title>
</head>

<body>

<h1>Каталог RENARD</h1>
<h2>Авторизація користувача</h2>

<form action="login.php" method="post">
    <p>
        Електронна пошта:
        <input type="email" name="email" required>
    </p>

    <p>
        Пароль:
        <input type="password" name="password" required>
    </p>

    <input type="submit" value="Увійти">
</form>

<?php

if ($_SERVER["REQUEST_METHOD"] == "POST") {
    $login = array(
        "Електронна пошта" => $_POST["email"],
        "Пароль" => password_hash(
            $_POST["password"], PASSWORD_DEFAULT
        )
    );

    echo "<h2>Результат обробки форми авторизації</h2>";

    foreach ($login as $key => $value) {

        if ($key == "Пароль") {
            echo $key . ": ********<br>";
        } else {
            echo $key . ": " . htmlspecialchars($value) . "<br>";
        }

    }
    echo "<br>Дані авторизації отримано.";
}

?>

<p></p>

<a href="index.html">Повернутися на головну</a>
</body>
</html>
