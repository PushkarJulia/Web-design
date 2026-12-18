// Батьківський клас Product
class Product {
    constructor(name, category, amount, image) {
        this.name = name;
        this.category = category;
        this.amount = amount;
        this.image = image;
    }

    addToBasket() {
        console.log(`Product with name ${this.name} has been added to the basket`);
    }
}


// Дочірні класи Shoe та Grocerie
class Shoe extends Product {
    constructor(name, amount, image) {
        super(name, "shoe", amount, image);
    }
}

class Grocerie extends Product {
    constructor(name, amount, image) {
        super(name, "grocerie", amount, image);
    }
}


// Фабрика об'єктів товарів
function productFactory(product) {
    if (product.category === "shoe") {
        return new Shoe(product.name, product.amount, product.image);
    }

    if (product.category === "grocerie") {
        return new Grocerie(product.name, product.amount, product.image);
    }

    throw new Error("Невідома категорія товару");
}


// Клас Basket
class Basket {

    products = [];

    add(product) {
        product.addedAt = new Date();
        this.products.push(product);
        product.addToBasket();
    }

    remove(index) {
        if (index >= 0 && index < this.products.length) {
            return this.products.splice(index, 1)[0];
        }
    }
}


// Клас Store
class Store {

    products = [];

    constructor() {
        this.basket = new Basket();
    }

    // Заповнення магазину товарами з JSON

    fillStoreWithProducts(data) {
        this.products = data.map(productFactory)
            .filter(product => product.amount > 0);
    }

    // Додавання однієї одиниці товару до кошика

    addProductToBasket(index) {

        let product = this.products[index];

        if (!product || product.amount <= 0) return;

        this.basket.add(productFactory({
            ...product,
            amount: 1
        }));

        product.amount--;

        if (product.amount === 0) {
            this.products.splice(index, 1);
        }
    }

    // Повернення товару з кошика до магазину
    removeProductFromBasket(index) {

        let product = this.basket.remove(index);

        if (!product) return;

        let existing = this.products.find(item =>
            item.name === product.name &&
            item.category === product.category &&
            item.image === product.image
        );

        if (existing) {
            existing.amount++;
        } else {
            this.products.push(productFactory(product));
        }

    }

}


// Створення магазину
const store = new Store();

let currentCategory = "all";

const byId = id => document.getElementById(id);

const filters = document.querySelectorAll(".filter-button");


// Автоматичне завантаження JSON
async function loadProducts() {

    try {

        const response = await fetch("products.json");

        if (!response.ok) {
            throw new Error("Помилка завантаження");
        }

        const data = await response.json();

        if (!Array.isArray(data) || data.some(product =>
            !product ||
            typeof product.name !== "string" ||
            typeof product.image !== "string" ||
            !["shoe", "grocerie"].includes(product.category) ||
            !Number.isInteger(product.amount) ||
            product.amount < 0
        )) {
            throw new Error("Некоректні дані JSON");
        }

        store.fillStoreWithProducts(data);

        render();

    } catch (error) {

        byId("products").textContent =
            "Помилка завантаження товарів.";
        console.error(error);

    }

}


// Фільтрація товарів
filters.forEach(button => {

    button.onclick = function () {

        currentCategory = this.dataset.category;

        filters.forEach(item => {
            item.classList.toggle("active", item === this);
        });

        renderProducts();

    };

});


// Виведення каталогу товарів
function renderProducts() {

    let container = byId("products");

    container.innerHTML = "";

    let total = 0;

    store.products.forEach((product, index) => {

        if (currentCategory !== "all" &&
            product.category !== currentCategory) return;

        total += product.amount;

        let card = document.createElement("div");

        card.className = "product-card";

        card.innerHTML = `
            <img>

            <div class="product-info">
                <span class="product-category"></span>
                <h3></h3>
                <p class="product-amount"></p>

                <button class="add-button">
                    Додати до кошика
                </button>
            </div>
        `;

        card.querySelector("img").src = product.image;
        card.querySelector("img").alt = product.name;
        card.querySelector("h3").textContent = product.name;

        card.querySelector(".product-category").textContent =
            product.category === "shoe" ? "Взуття" : "Продукти";

        card.querySelector(".product-amount").textContent =
            `У наявності: ${product.amount} шт.`;

        card.querySelector("button").onclick = () => {
            store.addProductToBasket(index);
            render();
        };
        container.appendChild(card);
    });

    byId("productCount").textContent =
        `У наявності: ${total} шт.`;

    if (total === 0) {
        container.innerHTML =
            '<p class="empty-message">Немає товарів для відображення.</p>';
    }
}


// Виведення товарів із кошика
function renderBasket() {

    let container = byId("basketProducts");

    container.innerHTML = "";

    store.basket.products.forEach((product, index) => {

        let item = document.createElement("div");

        item.className = "basket-item";

        item.innerHTML = `
            <img>

            <div class="basket-item-info">
                <h4></h4>
                <p class="basket-time"></p>
            </div>

            <button class="remove-button" aria-label="Видалити товар">
                &times;
            </button>
        `;

        item.querySelector("img").src = product.image;
        item.querySelector("img").alt = product.name;
        item.querySelector("h4").textContent = product.name;

        item.querySelector(".basket-time").textContent =
            product.addedAt.toLocaleString("uk-UA");

        item.querySelector("button").onclick = () => {
            store.removeProductFromBasket(index);
            render();
        };

        container.appendChild(item);

    });

    let count = store.basket.products.length;

    byId("totalCount").textContent = count;

    if (count === 0) {
        container.innerHTML =
            '<p class="empty-message">Ваш кошик поки порожній.</p>';
    }

}


// Оновлення сторінки
function render() {
    renderProducts();
    renderBasket();
}


// Початкове відображення та завантаження товарів
renderBasket();
loadProducts();
