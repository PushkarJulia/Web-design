<?php
// Вимкнення використання cookies
ini_set("session.use_cookies", "0");
ini_set("session.use_only_cookies", "0");
ini_set("session.use_trans_sid", "0");

session_name("LabTemperature");

ini_set("session.use_strict_mode", "1");

// Отримання ідентифікатора сеансу
$id = $_POST["PHPSESSID"] ?? "";

if (is_string($id) &&
    preg_match('/^[a-zA-Z0-9,-]{16,200}$/D', $id)) {

    session_id($id);

    session_start();
}
?>

<!DOCTYPE html>
<html lang="uk">
<head>

    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Зчитування даних сеансу</title>

    <link rel="stylesheet" href="style.css">
</head>

<body>
<main>
    <small>Завдання 6</small>

    <h1>Зчитування даних сеансу</h1>

    <?php if (isset($_SESSION["temperature"])) { ?>
        <p class="result">
            Значення температури складає

            <?= htmlspecialchars(
                $_SESSION["temperature"]
            ) ?>
        </p>
    <?php } else { ?>
        <p class="error">
            Дані сеансу відсутні.
            Відкрийте форму та натисніть OK.
        </p>
    <?php } ?>

    <a class="button" href="phpsessionnocookies.php">
        До форми
    </a>

    <a class="back" href="index.php">
        ← До всіх завдань
    </a>

</main>
</body>
</html>