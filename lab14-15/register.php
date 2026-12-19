<!DOCTYPE html>
<html lang="uk">
<head>
    <meta charset="UTF-8">
    <title>RENARD - Реєстрація</title>
</head>

<body>

<h1>Каталог RENARD</h1>
<h2>Реєстрація користувача</h2>

<form action="register.php" method="post">
    <p>
        Ім'я:
        <input type="text" name="username" required>
    </p>

    <p>
        Прізвище:
        <input type="text" name="surname" required>
    </p>

    <p>
        Електронна пошта:
        <input type="email" name="email" required>
    </p>

    <p>
        Пароль:
        <input type="password" name="password" required>
    </p>

    <input type="submit" value="Зареєструватися">

</form>

<?php

if ($_SERVER["REQUEST_METHOD"] == "POST") {
    $user = array(
        "Ім'я" => $_POST["username"],
        "Прізвище" => $_POST["surname"],
        "Електронна пошта" => $_POST["email"],
        "Пароль" => password_hash(
            $_POST["password"], PASSWORD_DEFAULT
        )
    );

    echo "<h2>Результат обробки форми реєстрації</h2>";

    foreach ($user as $key => $value) {

        if ($key == "Пароль") {
            echo $key . ": ********<br>";
        } else {
            echo $key . ": " . htmlspecialchars($value) . "<br>";
        }
    }
    echo "<br>Дані реєстрації отримано.";
}

?>

<p></p>

<a href="index.html">Повернутися на головну</a>

</body>
</html>
