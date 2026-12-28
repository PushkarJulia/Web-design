<?php

$page = $_GET["page"] ?? "upload";

$message = "";
$error = "";

// Функція виведення тексту
function h($text) {
    return htmlspecialchars((string)$text, ENT_QUOTES, "UTF-8");
}

// Генерація імені файлу
function getRandomFileName($path, $product, $format) {

    $product = preg_replace(
        '/[^а-яіїєґa-z0-9]+/iu',
        '_',
        $product
    );

    do {

        $name = $product . "_" . date("Ymd_His")
                . "_" . rand(100, 999);

        $file = $path . "/" . $name . $format;

    } while (file_exists($file));

    return $name;
}

// Завантаження зображення на сервер
function uploadImage($product) {

    $fileTmpName = $_FILES["image"]["tmp_name"] ?? "";
    $errorCode = $_FILES["image"]["error"] ?? UPLOAD_ERR_NO_FILE;

    if ($errorCode !== UPLOAD_ERR_OK ||
        !is_uploaded_file($fileTmpName)) {

        $errorMessages = [

            UPLOAD_ERR_INI_SIZE =>
                "Перевищено допустимий розмір файлу.",

            UPLOAD_ERR_FORM_SIZE =>
                "Перевищено максимальний розмір файлу.",

            UPLOAD_ERR_PARTIAL =>
                "Файл завантажено частково.",

            UPLOAD_ERR_NO_FILE =>
                "Файл не було завантажено.",

            UPLOAD_ERR_NO_TMP_DIR =>
                "Відсутня тимчасова папка.",

            UPLOAD_ERR_CANT_WRITE =>
                "Не вдалося записати файл на диск.",

            UPLOAD_ERR_EXTENSION =>
                "PHP-розширення зупинило завантаження."
        ];

        $unknownMessage = "Невідома помилка завантаження.";

        $outputMessage = $errorMessages[$errorCode]
                         ?? $unknownMessage;

        throw new Exception($outputMessage);
    }

    $fi = finfo_open(FILEINFO_MIME_TYPE);
    $mime = finfo_file($fi, $fileTmpName);

    $formats = [
        "image/jpeg",
        "image/png",
        "image/gif",
        "image/webp"
    ];

    if (!in_array($mime, $formats)) {
        throw new Exception(
            "Можна завантажувати лише зображення."
        );
    }

    $limitBytes = 1024 * 1024 * 5;

    if (filesize($fileTmpName) > $limitBytes) {
        throw new Exception(
            "Розмір зображення перевищує 5 Мбайт."
        );
    }

    $image = getimagesize($fileTmpName);

    if (!$image) {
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

// Відображення фотографії товару
function showPhoto($row, $class = "") {

    $file = basename(
        str_replace("\\", "/", $row["Image"] ?? "")
    );

    $paths = ["upload/$file", "img/$file"];

    foreach (["jpg", "jpeg", "png", "webp", "gif"] as $ext) {

        $paths[] = "img/renard-" .
                   $row["goodsid"] . "." . $ext;
    }

    foreach ($paths as $path) {

        if (is_file(__DIR__ . "/" . $path)) {

            echo '<img class="' . h($class) .
                 '" src="' . h($path) .
                 '" alt="' . h($row["namemodel"]) . '">';

            return;
        }
    }

    echo '<span class="no-photo">Фото відсутнє</span>';
}

// Завдання 1. Обробка форми завантаження фото
if ($page == "upload" && isset($_POST["send"])) {

    try {

        $title = trim($_POST["title"]);

        if ($title == "") {
            throw new Exception("Введіть назву товару.");
        }

        $path = uploadImage($title);

        $message = "Зображення успішно завантажене!";

    } catch (Exception $e) {

        $error = $e->getMessage();
    }
}

// Функція виконання SQL-запитів
function queryDB($db, $sql, $data) {

    $stmt = mysqli_prepare($db, $sql);

    mysqli_stmt_execute($stmt, $data);

    return mysqli_stmt_get_result($stmt);
}

// Завдання 3. Робота з базою даних
if ($page == "catalog" || $page == "admin") {

    $db = mysqli_connect("127.0.0.1", "root", "", "", 3306);

    mysqli_select_db($db, "lab16-17");

    mysqli_set_charset($db, "utf8mb4");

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

            if ($name == "" || $sizes == "" ||
                !is_numeric($price) || $price <= 0) {

                throw new Exception(
                    "Перевірте введені дані."
                );
            }

            if ($_FILES["image"]["error"] != UPLOAD_ERR_NO_FILE) {

                $photo = uploadImage($name);
            }

            // Додавання нового товару
            if ($id == 0) {

                if (!$photo) {
                    throw new Exception(
                        "Оберіть зображення товару."
                    );
                }

                queryDB($db,
                    "INSERT INTO goods
                    (namemodel, catid, Image, price, description, sizes)
                    VALUES (?, ?, ?, ?, ?, ?)",
                    [$name, $category, $photo,
                     $price, $description, $sizes]
                );

                $message = "Товар успішно додано.";

            } else {

                // Редагування товару
                queryDB($db,
                    "UPDATE goods SET
                    namemodel = ?,
                    catid = ?,
                    Image = COALESCE(?, Image),
                    price = ?,
                    description = ?,
                    sizes = ?
                    WHERE goodsid = ?",
                    [$name, $category, $photo,
                     $price, $description, $sizes, $id]
                );

                $message = "Товар успішно відредаговано.";
            }
        }

        // Видалення товару
        elseif ($page == "admin" && isset($_POST["delete"])) {

            $id = (int)$_POST["goodsid"];

            queryDB($db,
                "DELETE FROM goods WHERE goodsid = ?",
                [$id]
            );

            $message = "Товар видалено.";
        }

        // Захист від повторного додавання товару
        if ($_SERVER["REQUEST_METHOD"] == "POST" &&
            $message != "") {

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

        $result = queryDB($db,
            "SELECT * FROM goods WHERE goodsid = ?",
            [$id]
        );

        $product = mysqli_fetch_assoc($result);
    }

    // Отримання категорій
    $result = mysqli_query($db,
        "SELECT * FROM categories ORDER BY catid"
    );

    $categories = mysqli_fetch_all($result, MYSQLI_ASSOC);

    // Отримання товарів
    $goods = mysqli_query($db,
        "SELECT goods.*, categories.catname
         FROM goods
         INNER JOIN categories
         ON goods.catid = categories.catid
         ORDER BY goodsid DESC"
    );
}

?>

<!DOCTYPE html>
<html lang="uk">

<head>

    <meta charset="UTF-8">

    <meta name="viewport"
          content="width=device-width, initial-scale=1">

    <title>Лабораторна 16-17</title>

    <link rel="stylesheet" href="style.css">

</head>

<body>

<!-- Шапка сайту -->

<header>

    <a class="logo" href="index.php">RENARD</a>

    <nav>

        <a href="index.php">Завантаження фото</a>

        <a href="avto.php">Автомобілі</a>

        <a href="index.php?page=catalog">Каталог</a>

        <a href="index.php?page=admin">Адмінпанель</a>

    </nav>

</header>

<main>

<!-- Завдання 1. Форма завантаження фото -->

<?php if ($page == "upload") { ?>

    <h1>Завантаження зображення</h1>

    <form action="index.php"
          method="post"
          enctype="multipart/form-data"
          class="product">

        <label>

            Назва товару:

            <input type="text"
                   name="title"
                   maxlength="70"
                   value="<?= h($_POST['title'] ?? '') ?>"
                   required>

        </label>

        <label>

            Зображення товару:

            <input type="file"
                   name="image"
                   accept="image/jpeg,image/png,image/gif,image/webp"
                   required>

        </label>

        <input type="submit"
               name="send"
               value="Додати">

        <a href="index.php" class="clear">
            Очистити
        </a>

        <p class="success"><?= h($message) ?></p>

        <p class="error"><?= h($error) ?></p>

        <?php if (isset($path)) { ?>

            <img class="preview"
                 src="<?= h($path) ?>"
                 alt="Зображення товару">

            <p>
                Назва товару: <?= h($title) ?>
            </p>

            <p>
                Шлях до файлу: <?= h($path) ?>
            </p>

        <?php } ?>

    </form>

<?php } ?>

<!-- Завдання 3. Електронний каталог -->

<?php if ($page == "catalog") { ?>

    <h1>Каталог жіночого одягу</h1>

    <!-- Фільтрація за категоріями -->

    <div class="filters">

        <a href="index.php?page=catalog">
            Усі товари
        </a>

        <?php foreach ($categories as $category) { ?>

            <a href="index.php?page=catalog&cat=<?= $category['catid'] ?>">

                <?= h($category["catname"]) ?>

            </a>

        <?php } ?>

    </div>

    <!-- Картки товарів -->

    <div class="cards">

        <?php while ($row = mysqli_fetch_assoc($goods)) { ?>

            <?php

            if (isset($_GET["cat"]) &&
                (int)$_GET["cat"] != $row["catid"]) {

                continue;
            }

            ?>

            <article>

                <?php showPhoto($row); ?>

                <div class="card-info">

                    <small>
                        <?= h($row["catname"]) ?>
                    </small>

                    <h3>
                        <?= h($row["namemodel"]) ?>
                    </h3>

                    <p>
                        <?= h($row["description"]) ?>
                    </p>

                    <p>
                        Розміри: <?= h($row["sizes"]) ?>
                    </p>

                    <b>
                        <?= h($row["price"]) ?> грн
                    </b>

                </div>

            </article>

        <?php } ?>

    </div>

<?php } ?>

<!-- Адміністративна панель -->

<?php if ($page == "admin") { ?>

    <h1>Адміністрування товарів</h1>

    <?php if (isset($_GET["success"]) && !$error) { ?>

        <p class="success">
            Зміни успішно збережено!
        </p>

    <?php } ?>

    <p class="error"><?= h($error) ?></p>

    <!-- Форма додавання та редагування товару -->

    <form method="post"
          enctype="multipart/form-data"
          class="product">

        <h2>
            <?= $product ? "Редагувати товар" : "Додати товар" ?>
        </h2>

        <input type="hidden"
               name="goodsid"
               value="<?= $product['goodsid'] ?? 0 ?>">

        <label>

            Назва товару:

            <input type="text"
                   name="namemodel"
                   maxlength="70"
                   value="<?= h($product['namemodel'] ?? '') ?>"
                   required>

        </label>

        <label>

            Категорія:

            <select name="catid" required>

                <?php foreach ($categories as $category) { ?>

                    <option value="<?= $category['catid'] ?>"

                        <?= ($product["catid"] ?? 0) == $category["catid"]
                            ? "selected" : "" ?>>

                        <?= h($category["catname"]) ?>

                    </option>

                <?php } ?>

            </select>

        </label>

        <label>

            Ціна (грн):

            <input type="number"
                   name="price"
                   min="0.01"
                   step="0.01"
                   max="99999999.99"
                   value="<?= h($product['price'] ?? '') ?>"
                   required>

        </label>

        <label>

            Зображення товару:

            <input type="file"
                   name="image"
                   accept="image/jpeg,image/png,image/gif,image/webp"
                   <?= $product ? "" : "required" ?>>

        </label>

        <label>

            Опис товару:

            <textarea name="description" rows="3"><?= h(
                $product["description"] ?? ""
            ) ?></textarea>

        </label>

        <label>

            Розміри через кому:

            <input type="text"
                   name="sizes"
                   placeholder="XS, S, M, L"
                   maxlength="100"
                   value="<?= h($product['sizes'] ?? '') ?>"
                   required>

        </label>

        <?php if ($product) { ?>

            <?php showPhoto($product, "preview"); ?>

        <?php } ?>

        <input type="submit"
               name="save"
               value="<?= $product ? 'Зберегти зміни' : 'Додати товар' ?>">

        <?php if ($product) { ?>

            <a href="index.php?page=admin">
                Скасувати
            </a>

        <?php } else { ?>

            <input type="reset" value="Очистити">

        <?php } ?>

    </form>

    <!-- Список товарів адмінпанелі -->

    <h2>Список товарів</h2>

    <div class="admin-products">

        <?php if (mysqli_num_rows($goods) == 0) { ?>

            <p>У каталозі ще немає товарів.</p>

        <?php } ?>

        <?php while ($row = mysqli_fetch_assoc($goods)) { ?>

            <div class="admin-item">

                <?php showPhoto($row); ?>

                <!-- Інформація про товар -->

                <div class="admin-item-info">

                    <h3>
                        <?= h($row["namemodel"]) ?>
                    </h3>

                    <p>
                        <?= h($row["catname"]) ?>
                        · <?= h($row["price"]) ?> грн
                    </p>

                    <p>
                        Розміри: <?= h($row["sizes"]) ?>
                    </p>

                </div>

                <!-- Кнопки керування товаром -->

                <div class="admin-actions">

                    <a href="index.php?page=admin&edit=<?= (int)$row['goodsid'] ?>">
                        Редагувати
                    </a>

                    <form action="index.php?page=admin"
                          method="post"
                          onsubmit="return confirm('Видалити товар?')">

                        <input type="hidden"
                               name="goodsid"
                               value="<?= (int)$row['goodsid'] ?>">

                        <button type="submit" name="delete">
                            Видалити
                        </button>

                    </form>

                </div>

            </div>

        <?php } ?>

    </div>

<?php } ?>

</main>

<footer>
    Юлія Пушкар | Варіант 13
</footer>

</body>
</html>