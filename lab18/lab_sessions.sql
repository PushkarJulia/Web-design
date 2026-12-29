CREATE DATABASE IF NOT EXISTS lab_sessions
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE lab_sessions;

-- Таблиця категорій

CREATE TABLE IF NOT EXISTS categories (

    catid INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,

    catname VARCHAR(100) NOT NULL UNIQUE

) ENGINE=InnoDB;

-- Таблиця товарів

CREATE TABLE IF NOT EXISTS goods (

    goodsid INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,

    namemodel VARCHAR(150) NOT NULL,

    catid INT UNSIGNED NOT NULL,

    Image VARCHAR(500) DEFAULT NULL,

    price DECIMAL(10,2) UNSIGNED NOT NULL,

    description TEXT NOT NULL,

    sizes VARCHAR(150) NOT NULL,

    FOREIGN KEY (catid)
    REFERENCES categories(catid)
    ON UPDATE CASCADE
    ON DELETE RESTRICT

) ENGINE=InnoDB;

-- Заповнення категорій

INSERT IGNORE INTO categories (catid, catname) VALUES

(1, 'Сукні'),
(2, 'Брюки'),
(3, 'Худі'),
(4, 'Джинси'),
(5, 'Футболки');

-- Заповнення товарів

INSERT IGNORE INTO goods
(goodsid, namemodel, catid, price, description, sizes)
VALUES

(1, 'Сукня міді', 1, 1890,
'Сукня довжини міді з поясом.', 'XS, S, M, L'),

(2, 'Атласна сукня', 1, 2290,
'Легка атласна сукня на бретелях.', 'XS, S, M'),

(3, 'Сукня Black Classic', 1, 2190,
'Класична чорна сукня.', 'S, M, L'),

(4, 'Брюки Palazzo', 2, 1690,
'Брюки широкого крою.', 'XS, S, M, L'),

(5, 'Брюки Classic', 2, 1490,
'Класичні брюки з високою посадкою.', 'S, M, L'),

(6, 'Брюки Straight', 2, 1590,
'Прямий силует, м’яка костюмна тканина.', 'XS, S, M'),

(7, 'Худі Beige', 3, 1390,
'Бежеве худі вільного крою.', 'S, M, L'),

(8, 'Худі Oversize', 3, 1590,
'Тепле худі з капюшоном.', 'S, M, L, XL'),

(9, 'Худі Chocolate', 3, 1490,
'Худі шоколадного кольору.', 'XS, S, M'),

(10, 'Джинси Straight', 4, 1890,
'Прямі джинси з високою посадкою.', '34, 36, 38, 40'),

(11, 'Джинси Wide Leg', 4, 1990,
'Широкі джинси.', '34, 36, 38, 40'),

(12, 'Джинси Mom Fit', 4, 1790,
'Джинси вільного крою.', '34, 36, 38'),

(13, 'Футболка Basic', 5, 590,
'Базова бавовняна футболка.', 'XS, S, M, L'),

(14, 'Футболка Oversize', 5, 790,
'Футболка вільного крою.', 'S, M, L, XL'),

(15, 'Футболка Milk', 5, 690,
'Футболка молочного кольору.', 'XS, S, M, L');

-- Завдання 11. Таблиця користувачів

CREATE TABLE IF NOT EXISTS `USER` (

    ID INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,

    Name VARCHAR(60) NOT NULL UNIQUE,

    Password VARCHAR(255) NOT NULL,

    `E-mail` VARCHAR(150) NOT NULL UNIQUE,

    `role` ENUM('admin', 'user')
    NOT NULL DEFAULT 'user'

) ENGINE=InnoDB;

-- Додавання трьох користувачів

INSERT IGNORE INTO `USER`
(Name, Password, `E-mail`, `role`)
VALUES

(
'admin',
'$2y$10$QZJCIF.YeBQSKT2YaFt7pOBDX81wnQoB2PfF4DGRAyWggvWNsCZoy',
'admin@example.com',
'admin'
),

(
'yulia',
'$2y$10$rFUoLb0tEuW1lOyzjnLD8OmaqCHA/UOQ2kiKpCtrmiEWBmEvaqGTi',
'yulia@example.com',
'user'
),

(
'olena',
'$2y$10$E5jy2Un1gc0Q7J/diDaQcOGAnAUZP2YyPijDN3zhBH5nFE1yr3Wqm',
'olena@example.com',
'user'
);