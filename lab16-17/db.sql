CREATE DATABASE IF NOT EXISTS avto
CHARACTER SET utf8mb4;

USE avto;

CREATE TABLE IF NOT EXISTS auto (
    `key` VARCHAR(10) PRIMARY KEY,
    marka VARCHAR(50),
    year DATE,
    color VARCHAR(30),
    cost DECIMAL(10,2)
);

CREATE TABLE IF NOT EXISTS supplier (
    supplierid INT AUTO_INCREMENT PRIMARY KEY,
    suppliername VARCHAR(100)
);

CREATE TABLE IF NOT EXISTS auto_parts (
    partid INT AUTO_INCREMENT PRIMARY KEY,
    partname VARCHAR(100),
    price DECIMAL(10,2)
);

CREATE TABLE IF NOT EXISTS supply (
    supplyid INT AUTO_INCREMENT PRIMARY KEY,
    supplierid INT,
    partid INT,
    quantity INT,

    FOREIGN KEY (supplierid)
        REFERENCES supplier(supplierid),

    FOREIGN KEY (partid)
        REFERENCES auto_parts(partid)
);

INSERT IGNORE INTO auto VALUES
('A1', 'Toyota', '2015-03-20', 'white', 18000),
('A2', 'Audi', '2018-05-12', 'black', 25000),
('A3', 'Mercedes', '2020-07-10', 'silver', 35000),
('A4', 'Volkswagen', '2017-09-15', 'blue', 16000),
('A5', 'Ford', '2016-04-18', 'red', 14500),
('A6', 'Honda', '2019-08-25', 'black', 22000);

INSERT IGNORE INTO supplier VALUES
(1, 'Auto Service'),
(2, 'Motor Parts'),
(3, 'Auto Market');

INSERT IGNORE INTO auto_parts VALUES
(1, 'Шини', 2300),
(2, 'Машинне мастило', 750),
(3, 'Свічки запалювання', 350);

INSERT IGNORE INTO supply VALUES
(1, 1, 1, 10),
(2, 2, 2, 25),
(3, 3, 3, 40);


-- Каталог жіночого одягу
CREATE DATABASE IF NOT EXISTS renard_clothes_lab
CHARACTER SET utf8mb4;

USE renard_clothes_lab;

CREATE TABLE IF NOT EXISTS categories (
    catid INT AUTO_INCREMENT PRIMARY KEY,
    catname VARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS goods (
    goodsid INT AUTO_INCREMENT PRIMARY KEY,
    namemodel VARCHAR(150) NOT NULL,
    catid INT NOT NULL,
    Image VARCHAR(255),
    price DECIMAL(10,2) NOT NULL,
    description TEXT,
    sizes VARCHAR(100),

    FOREIGN KEY (catid)
        REFERENCES categories(catid)
);

INSERT IGNORE INTO categories VALUES
(1, 'Сукні'),
(2, 'Брюки'),
(3, 'Худі'),
(4, 'Джинси'),
(5, 'Футболки');

INSERT IGNORE INTO goods
(goodsid, namemodel, catid, price, description, sizes)
VALUES

(1, 'Сукня міді', 1, 1890,
'Сукня довжини міді з поясом', 'XS, S, M, L'),

(2, 'Атласна сукня', 1, 2290,
'Легка атласна сукня на бретелях', 'XS, S, M'),

(3, 'Сукня Black Classic', 1, 2190,
'Класична чорна сукня', 'S, M, L'),

(4, 'Брюки Palazzo', 2, 1690,
'Брюки широкого крою', 'XS, S, M, L'),

(5, 'Брюки Classic', 2, 1490,
'Класичні брюки з високою посадкою', 'S, M, L'),

(6, 'Брюки Straight', 2, 1590,
'Брюки прямого крою', 'XS, S, M'),

(7, 'Худі Beige', 3, 1390,
'Бежеве худі вільного крою', 'S, M, L'),

(8, 'Худі Oversize', 3, 1590,
'Тепле худі з капюшоном', 'S, M, L, XL'),

(9, 'Худі Chocolate', 3, 1490,
'Худі шоколадного кольору', 'XS, S, M'),

(10, 'Джинси Straight', 4, 1890,
'Прямі джинси з високою посадкою', '34, 36, 38, 40'),

(11, 'Джинси Wide Leg', 4, 1990,
'Широкі джинси', '34, 36, 38, 40'),

(12, 'Джинси Mom Fit', 4, 1790,
'Джинси вільного крою', '34, 36, 38'),

(13, 'Футболка Basic', 5, 590,
'Базова бавовняна футболка', 'XS, S, M, L'),

(14, 'Футболка Oversize', 5, 790,
'Футболка вільного крою', 'S, M, L, XL'),

(15, 'Футболка Milk', 5, 690,
'Футболка молочного кольору', 'XS, S, M, L');