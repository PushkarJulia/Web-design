<?php

// Вимкнення використання cookies
ini_set("session.use_cookies", "0");
ini_set("session.use_only_cookies", "0");
ini_set("session.use_trans_sid", "0");

session_name("LabTemperature");

ini_set("session.use_strict_mode", "1");

session_start();

session_regenerate_id(true);

// Збереження температури
$_SESSION["temperature"] = "36.6";

?>

<!DOCTYPE html>
<html lang="uk">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Передача ідентифікатора сеансу</title>

    <link rel="stylesheet" href="style.css">
</head>

<body>
<main>
    <small>Завдання 6</small>

    <h1>
        Передача ідентифікатора сеансу без cookies
    </h1>

    <p class="result">
        <?php
        echo "Температура: " .
             $_SESSION["temperature"];
        ?>
    </p>

    <p>
        Для відображення температури
        на наступній сторінці натисніть OK.
    </p>

    <form action="phpsession2.php" method="post">
        <input type="hidden"
               name="PHPSESSID"
               value="<?= session_id() ?>">

        <button type="submit">OK</button>
    </form>

    <a class="back" href="index.php">
        ← До всіх завдань
    </a>

</main>
</body>
</html>