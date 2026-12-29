<?php

// Ініціюємо сеанс
session_name("LabTest");

session_start();

// Видаляємо змінну test
unset($_SESSION["test"]);

// Виводимо порожній рядок
echo $_SESSION["test"] ?? "";

// Завершуємо сеанс
session_destroy();