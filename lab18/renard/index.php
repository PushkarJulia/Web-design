<?php
// Відкриття сеансу RENARD
session_name("RenardLab");
session_start([
    "use_only_cookies" => 1,
    "use_strict_mode" => 1,
    "cookie_httponly" => 1,
    "cookie_samesite" => "Lax"
]);

header("Cache-Control: no-store");

$error = "";
$message = "";

// Захист форм
$_SESSION["token"] ??= bin2hex(random_bytes(24));

if ($_SERVER["REQUEST_METHOD"] === "POST" && ($_POST["token"] ?? "") !== $_SESSION["token"]) {
    http_response_code(403);
    exit("Оновіть сторінку та повторіть дію.");
}

// Вихід користувача
if (isset($_POST["logout"])) {
    $_SESSION = [];
    session_destroy();
    header("Location: index.php");
    exit;
}

// Підключення до бази даних
try {
    $db = mysqli_connect("127.0.0.1", "root", "", "lab_sessions", 3306);
    mysqli_set_charset($db, "utf8mb4");
} catch (mysqli_sql_exception $e) {
    exit("Помилка підключення до бази даних.");
}

// Безпечне виведення тексту
function h($text) {
    return htmlspecialchars((string)$text, ENT_QUOTES, "UTF-8");
}

// Виконання SQL-запитів
function queryDB($db, $sql, $data) {
    $stmt = mysqli_prepare($db, $sql);
    mysqli_stmt_execute($stmt, $data);
    return mysqli_stmt_get_result($stmt);
}

// Авторизація користувача
if (isset($_POST["login"])) {
    $email = trim($_POST["email"] ?? "");
    $password = $_POST["password"] ?? "";

    $result = queryDB($db, "SELECT * FROM `USER` WHERE email = ?", [$email]);
    $account = mysqli_fetch_assoc($result);

    // Перевірка хешованого пароля
    if ($account && password_verify($password, $account["password_hash"])) {
        session_regenerate_id(true);
        $_SESSION["uid"] = $account["id"];
        $_SESSION["token"] = bin2hex(random_bytes(24));

        header("Location: index.php?page=catalog");
        exit;
    } else {
        $error = "Неправильна електронна пошта або пароль.";
    }
}

// Отримання інформації про користувача
$user = null;

if (isset($_SESSION["uid"])) {
    $result = queryDB($db, "SELECT id, name, email, role FROM `USER` WHERE id = ?", [$_SESSION["uid"]]);
    $user = mysqli_fetch_assoc($result);
}

// Визначення прав доступу
$admin = $user && $user["role"] === "admin";
$page = $user ? ($_GET["page"] ?? "catalog") : "login";

if (!in_array($page, ["admin", "login", "catalog"], true)) {
    $page = "catalog";
}

// Обмеження доступу до адмінпанелі
if ($page === "admin" && !$admin) {
    http_response_code(403);
    $error = "Доступ до адмінпанелі має лише адміністратор.";
    $page = "catalog";
}

// Генерація імені файлу
function getRandomFileName($path, $product, $format) {
    $product = preg_replace('/[^а-яіїєґa-z0-9]+/iu', '_', $product);

    do {
        $name = $product . "_" . date("Ymd_His") . "_" . rand(100, 999);
        $file = $path . "/" . $name . $format;
    } while (file_exists($file));

    return $name;
}

// Завантаження зображення на сервер
function uploadImage($product) {
    $fileTmpName = $_FILES["image"]["tmp_name"] ?? "";
    $errorCode = $_FILES["image"]["error"] ?? UPLOAD_ERR_NO_FILE;

    if ($errorCode !== UPLOAD_ERR_OK || !is_uploaded_file($fileTmpName)) {
        $errorMessages = [
            UPLOAD_ERR_INI_SIZE => "Перевищено допустимий розмір файлу.",
            UPLOAD_ERR_FORM_SIZE => "Перевищено максимальний розмір файлу.",
            UPLOAD_ERR_PARTIAL => "Файл завантажено частково.",
            UPLOAD_ERR_NO_FILE => "Файл не було завантажено.",
            UPLOAD_ERR_NO_TMP_DIR => "Відсутня тимчасова папка.",
            UPLOAD_ERR_CANT_WRITE => "Не вдалося записати файл на диск.",
            UPLOAD_ERR_EXTENSION => "PHP-розширення зупинило завантаження."
        ];

        $outputMessage = $errorMessages[$errorCode] ?? "Невідома помилка завантаження.";
        throw new Exception($outputMessage);
    }

    $fi = finfo_open(FILEINFO_MIME_TYPE);
    $mime = finfo_file($fi, $fileTmpName);
    $formats = ["image/jpeg", "image/png", "image/gif", "image/webp"];

    if (!in_array($mime, $formats)) {
        throw new Exception("Можна завантажувати лише зображення.");
    }

    $limitBytes = 1024 * 1024 * 5;

    if (filesize($fileTmpName) > $limitBytes) {
        throw new Exception("Розмір зображення перевищує 5 Мбайт.");
    }

    $image = getimagesize($fileTmpName);

    if (!$image || $image["mime"] !== $mime) {
        throw new Exception("Некоректне зображення.");
    }

    $extension = image_type_to_extension($image[2]);
    $format = str_replace("jpeg", "jpg", $extension);

    if (!is_dir("upload")) {
        mkdir("upload");
    }

    $name = getRandomFileName("upload", $product, $format);
    $path = "upload/" . $name . $format;

    if (!move_uploaded_file($fileTmpName, $path)) {
        throw new Exception("Помилка запису на диск.");
    }

    return $path;
}

// Відображення фотографій товарів
function showPhoto($row, $class = "") {
    $file = basename(str_replace("\\", "/", $row["Image"] ?? ""));
    $paths = ["upload/$file", "img/$file"];

    foreach (["jpg", "jpeg", "png", "webp", "gif"] as $ext) {
        $paths[] = "img/renard-" . $row["goodsid"] . "." . $ext;
    }

    foreach ($paths as $path) {
        if (is_file(__DIR__ . "/" . $path)) {
            echo '<img class="' . h($class) . '" src="' . h($path) . '" alt="' . h($row["namemodel"]) . '">';
            return;
        }
    }

    echo '<span class="no-photo">Фото відсутнє</span>';
}

// Робота з каталогом товарів
if ($page == "catalog" || $page == "admin") {
    $product = [];

    try {
        // Додавання та редагування товару
        if ($page == "admin" && isset($_POST["save"])) {
            $id = (int)$_POST["goodsid"];
            $name = trim($_POST["namemodel"]);
            $category = (int)$_POST["catid"];
            $price = $_POST["price"];
            $sizes = trim($_POST["sizes"]);
            $description = trim($_POST["description"]);
            $photo = null;

            if ($name == "" || $sizes == "" || !is_numeric($price) || $price <= 0) {
                throw new Exception("Перевірте введені дані.");
            }

            if (($_FILES["image"]["error"] ?? UPLOAD_ERR_NO_FILE) != UPLOAD_ERR_NO_FILE) {
                $photo = uploadImage($name);
            }

            // Додавання товару
            if ($id == 0) {
                if (!$photo) {
                    throw new Exception("Оберіть зображення товару.");
                }

                queryDB($db,
                    "INSERT INTO goods (namemodel, catid, Image, price, description, sizes)
                     VALUES (?, ?, ?, ?, ?, ?)",
                    [$name, $category, $photo, $price, $description, $sizes]
                );

                $message = "Товар успішно додано.";
            } else {
                // Редагування товару
                queryDB($db,
                    "UPDATE goods SET namemodel = ?, catid = ?, Image = COALESCE(?, Image),
                     price = ?, description = ?, sizes = ? WHERE goodsid = ?",
                    [$name, $category, $photo, $price, $description, $sizes, $id]
                );

                $message = "Товар успішно відредаговано.";
            }
        }

        // Видалення товару
        elseif ($page == "admin" && isset($_POST["delete"])) {
            $id = (int)$_POST["goodsid"];
            queryDB($db, "DELETE FROM goods WHERE goodsid = ?", [$id]);
            $message = "Товар видалено.";
        }

        // Захист від повторного додавання товару
        if ($_SERVER["REQUEST_METHOD"] == "POST" && $message != "") {
            header("Location: index.php?page=admin&success=1");
            exit;
        }

    } catch (mysqli_sql_exception $e) {
        $error = "Помилка роботи з базою даних.";
    } catch (Exception $e) {
        $error = $e->getMessage();
    }

    // Отримання товару для редагування
    if ($page == "admin" && isset($_GET["edit"])) {
        $id = (int)$_GET["edit"];
        $result = queryDB($db, "SELECT * FROM goods WHERE goodsid = ?", [$id]);
        $product = mysqli_fetch_assoc($result);
    }

    // Отримання категорій
    $result = mysqli_query($db, "SELECT * FROM categories ORDER BY catid");
    $categories = mysqli_fetch_all($result, MYSQLI_ASSOC);

    // Отримання товарів
    $goods = mysqli_query($db,
        "SELECT goods.*, categories.catname
         FROM goods
         INNER JOIN categories ON goods.catid = categories.catid
         ORDER BY goodsid DESC"
    );
}
?>

<!DOCTYPE html>
<html lang="uk">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>RENARD | Каталог одягу</title>
    <link rel="stylesheet" href="style.css?v=2">
</head>

<body class="<?= $page === 'login' ? 'login-page' : '' ?>">

<!-- Шапка сайту -->
<header class="header">
    <nav class="nav">
        <a class="nav-link" href="../index.php">Завдання</a>

        <?php if ($user) { ?>
            <a class="nav-link <?= $page === 'catalog' ? 'active' : '' ?>" href="?page=catalog">Каталог</a>

            <?php if ($admin) { ?>
                <a class="nav-link <?= $page === 'admin' ? 'active' : '' ?>" href="?page=admin">Адмінпанель</a>
            <?php } ?>
        <?php } ?>
    </nav>

    <a class="logo" href="index.php">RENARD</a>

    <!-- Інформація про користувача -->
    <?php if ($user) { ?>
        <form method="post" class="icons">
            <span><b>Ім'я:</b> <?= h($user["name"]) ?>  <b>Роль:</b> <?= $admin ? "Адміністратор" : "Користувач" ?></span>
            <input type="hidden" name="token" value="<?= $_SESSION['token'] ?>">
            <button name="logout" class="nav-link active">Вийти</button>
        </form>
    <?php } ?>
</header>

<main class="catalog">

<!-- Повідомлення про відсутність прав доступу -->
<?php if ($page === "catalog" && $error) { ?>
    <p class="error" role="alert"><?= h($error) ?></p>
<?php } ?>

<!-- Авторизація користувача -->
<?php if ($page === "login") {
    $registration = ($_GET["tab"] ?? "") === "register";
?>

    <section class="auth">

        <!-- Вкладки входу та реєстрації -->
        <nav class="tabs">
            <a href="index.php" class="tab <?= !$registration ? 'active' : '' ?>">Вхід</a>
            <a href="?tab=register" class="tab <?= $registration ? 'active' : '' ?>">Реєстрація</a>
        </nav>

        <?php if ($registration) { ?>
            <p>
                Облікові записи для цього каталогу створює адміністратор.
                Якщо у вас уже є електронна пошта та пароль, перейдіть до входу.
            </p>

            <a class="btn btn-full" href="index.php">Перейти до входу</a>

        <?php } else { ?>

            <!-- Форма входу -->
            <form class="form" action="index.php" method="post">
                <input type="hidden" name="token" value="<?= $_SESSION['token'] ?>">

                <label for="email">Email</label>
                <input id="email" type="email" name="email" autocomplete="username"
                       placeholder="example@mail.com" value="<?= h($_POST['email'] ?? '') ?>" required>

                <label for="password">Пароль</label>

                <div class="password-field">
                    <input id="password" type="password" name="password"
                           autocomplete="current-password" placeholder="Ваш пароль" required>

                    <!-- Кнопка показу пароля -->
                    <button class="eye" type="button" aria-label="Показати пароль"
                            aria-controls="password" aria-pressed="false">

                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
                             stroke-width="1.7" stroke-linecap="round" aria-hidden="true">
                            <path d="M2 12Q12 -3 22 12Q12 27 2 12Z"/>
                            <circle cx="12" cy="12" r="3"/>
                            <path class="slash" d="M4 4L20 20"/>
                        </svg>
                    </button>
                </div>

                <p role="alert" class="error"><?= h($error) ?></p>
                <button class="btn btn-full" name="login" type="submit">Увійти</button>
            </form>

            <!-- Показ та приховування пароля -->
            <script>
                const eye = document.querySelector(".eye");
                const password = document.getElementById("password");

                eye.onclick = function () {
                    const show = password.type === "password";
                    password.type = show ? "text" : "password";
                    eye.setAttribute("aria-pressed", String(show));
                    eye.setAttribute("aria-label", show ? "Приховати пароль" : "Показати пароль");
                };
            </script>

        <?php } ?>
    </section>

<?php } ?>

<!-- Каталог жіночого одягу -->
<?php if ($page == "catalog") { ?>

    <h1>Каталог жіночого одягу</h1>

    <!-- Фільтрація за категоріями -->
    <div class="filters">
        <a class="nav-link <?= !isset($_GET['cat']) ? 'active' : '' ?>" href="?page=catalog">Усі товари</a>

        <?php foreach ($categories as $category) { ?>
            <a class="nav-link <?= (int)($_GET['cat'] ?? 0) == $category['catid'] ? 'active' : '' ?>"
               href="?page=catalog&cat=<?= $category['catid'] ?>">
                <?= h($category["catname"]) ?>
            </a>
        <?php } ?>
    </div>

    <!-- Картки товарів -->
    <div class="products">
        <?php while ($row = mysqli_fetch_assoc($goods)) { ?>

            <?php
            if (isset($_GET["cat"]) && (int)$_GET["cat"] != $row["catid"]) {
                continue;
            }
            ?>

            <article class="card">
                <div class="card-img">
                    <?php showPhoto($row); ?>
                </div>

                <div class="card-body">
                    <small><?= h($row["catname"]) ?></small>
                    <h3><?= h($row["namemodel"]) ?></h3>
                    <p><?= h($row["description"]) ?></p>
                    <p>Розміри: <?= h($row["sizes"]) ?></p>
                    <div class="price"><?= h($row["price"]) ?> грн</div>
                </div>
            </article>

        <?php } ?>
    </div>

<?php } ?>

<!-- Адміністративна панель -->
<?php if ($page == "admin") { ?>

    <h1>Адміністрування товарів</h1>

    <?php if (isset($_GET["success"]) && !$error) { ?>
        <p class="success">Зміни успішно збережено!</p>
    <?php } ?>

    <p class="error" role="alert"><?= h($error) ?></p>

    <!-- Форма додавання та редагування товару -->
    <form method="post" enctype="multipart/form-data" class="form admin-form">

        <h2><?= $product ? "Редагувати товар" : "Додати товар" ?></h2>

        <input type="hidden" name="token" value="<?= $_SESSION['token'] ?>">
        <input type="hidden" name="goodsid" value="<?= $product['goodsid'] ?? 0 ?>">

        <label>
            Назва товару:
            <input type="text" name="namemodel" maxlength="70"
                   value="<?= h($product['namemodel'] ?? '') ?>" required>
        </label>

        <label>
            Категорія:
            <select name="catid" required>
                <?php foreach ($categories as $category) { ?>
                    <option value="<?= $category['catid'] ?>"
                        <?= ($product["catid"] ?? 0) == $category["catid"] ? "selected" : "" ?>>
                        <?= h($category["catname"]) ?>
                    </option>
                <?php } ?>
            </select>
        </label>

        <label>
            Ціна (грн):
            <input type="number" name="price" min="0.01" step="0.01" max="99999999.99"
                   value="<?= h($product['price'] ?? '') ?>" required>
        </label>

        <label>
            Зображення товару:
            <input type="file" name="image" accept="image/jpeg,image/png,image/gif,image/webp"
                   <?= $product ? "" : "required" ?>>
        </label>

        <label>
            Опис товару:
            <textarea name="description" rows="3"><?= h($product["description"] ?? "") ?></textarea>
        </label>

        <label>
            Розміри через кому:
            <input type="text" name="sizes" placeholder="XS, S, M, L" maxlength="100"
                   value="<?= h($product['sizes'] ?? '') ?>" required>
        </label>

        <!-- Попередній перегляд фотографії -->
        <?php if ($product) showPhoto($product, "preview"); ?>

        <input class="btn" type="submit" name="save"
               value="<?= $product ? 'Зберегти зміни' : 'Додати товар' ?>">

        <?php if ($product) { ?>
            <a class="btn btn-secondary" href="index.php?page=admin">Скасувати</a>
        <?php } else { ?>
            <input class="btn btn-secondary" type="reset" value="Очистити">
        <?php } ?>
    </form>

    <!-- Список товарів адміністратора -->
    <h2 class="section-title">Список товарів</h2>

    <div class="admin-products">

        <?php if (mysqli_num_rows($goods) == 0) { ?>
            <p>У каталозі ще немає товарів.</p>
        <?php } ?>

        <?php while ($row = mysqli_fetch_assoc($goods)) { ?>

            <div class="admin-item">
                <?php showPhoto($row); ?>

                <div class="admin-item-info">
                    <h3><?= h($row["namemodel"]) ?></h3>
                    <p><?= h($row["catname"]) ?> · <?= h($row["price"]) ?> грн</p>
                    <p>Розміри: <?= h($row["sizes"]) ?></p>
                </div>

                <!-- Кнопки керування товаром -->
                <div class="admin-actions">
                    <a href="index.php?page=admin&edit=<?= (int)$row['goodsid'] ?>">Редагувати</a>

                    <form action="index.php?page=admin" method="post"
                          onsubmit="return confirm('Видалити товар?')">

                        <input type="hidden" name="token" value="<?= $_SESSION['token'] ?>">
                        <input type="hidden" name="goodsid" value="<?= (int)$row['goodsid'] ?>">
                        <button type="submit" name="delete">Видалити</button>
                    </form>
                </div>
            </div>

        <?php } ?>
    </div>

<?php } ?>

</main>

<!-- Підвал сайту -->
<footer class="footer">
    <?php if ($page === "login") { ?>
        <h3>RENARD - каталог одягу</h3>
        Юлія Пушкар | Варіант 13<br>
        Телефон: +380 (ХХ) ХХХ ХХХХ<br>
        Адреса: м. Місто, вул. Назва 00
    <?php } else { ?>
        <h3>RENARD</h3>
        Юлія Пушкар | Варіант 13
    <?php } ?>
</footer>

</body>
</html>