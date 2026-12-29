<?php

session_name("LabCounter");

session_start();

?>

<!DOCTYPE html>
<html lang="uk">

<head>

    <meta charset="UTF-8">

    <meta name="viewport"
          content="width=device-width, initial-scale=1">

    <title>Лічильник відвідувань</title>

    <link rel="stylesheet" href="style.css">

</head>

<body>

<main>

    <small>PHP · Завдання 5</small>

    <h1>Лічильник відвідувань</h1>

    <p class="result">

        Цю сторінку відвідували

        <?php

        if (!isset($_SESSION["count"])) {

            $_SESSION["count"] = 0;

        } else {

            $_SESSION["count"]++;
        }

        echo $_SESSION["count"];

        ?>

        разів.

    </p>

    <a class="button" href="phpcounter.php">
        Оновити сторінку
    </a>

    <a class="back" href="index.php">
        ← До всіх завдань
    </a>

</main>

</body>
</html>