<?php

session_name("LabLogin");

session_start();

if ($_SERVER["REQUEST_METHOD"] === "POST") {

    // Видалення змінних сеансу
    $_SESSION = [];

    // Завершення сеансу
    session_destroy();
}

// Повернення до форми авторизації
header("Location: index.php");

exit;