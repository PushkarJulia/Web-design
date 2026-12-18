const API = "https://dummyjson.com/products";

const productsContainer = document.getElementById("products");
const categoriesContainer = document.getElementById("categories");
const catalogTitle = document.getElementById("catalogTitle");
const productCount = document.getElementById("productCount");
const status = document.getElementById("status");
const dialog = document.getElementById("productDialog");

let requestId = 0;


// Асинхронний запит на всі товари або товари категорії
async function fetchProducts(category = "", title = "Усі товари") {

    let currentRequest = ++requestId;

    catalogTitle.textContent = title;
    status.textContent = "Завантаження товарів...";
    productsContainer.innerHTML = "";
    productCount.textContent = "";

    try {
        let url = category
            ? `${API}/category/${encodeURIComponent(category)}?limit=0`
            : `${API}?limit=0`;
        const res = await fetch(url);

        if (!res.ok) {
            throw new Error("Помилка запиту");
        }

        const data = await res.json();
        
        if (currentRequest !== requestId) return;
        
        console.log(data);
        renderProducts(data.products);
        
        status.textContent = data.products.length
            ? ""
            : "Товари відсутні";
    } catch (error) {
        if (currentRequest !== requestId) return;
        status.textContent = "Не вдалося завантажити товари";
        console.error(error);
    }
}


// Асинхронний запит на категорії
async function fetchCategories() {
    try {
        const res = await fetch(`${API}/categories`);

        if (!res.ok) {
            throw new Error("Помилка запиту");
        }

        const categories = await res.json();
        console.log(categories);
        categoriesContainer.innerHTML = "";
        categories.forEach(category => {
            let button = document.createElement("button");
            button.className = "category-button";
            button.textContent = category.name;

            button.onclick = function () {
                setActiveCategory(this);
                fetchProducts(category.slug, category.name);
            };
            categoriesContainer.appendChild(button);
        });
    } catch (error) {
        categoriesContainer.textContent =
            "Не вдалося завантажити категорії";
        console.error(error);
    }
}


// Виведення товарів на вебсторінку
function renderProducts(products) {
    productsContainer.innerHTML = "";
    products.forEach(product => {
        let card = document.createElement("div");
        card.className = "product-card";

        card.innerHTML = `
            <img loading="lazy">

            <div class="product-info">
                <span class="product-category"></span>

                <h3></h3>
                <p class="product-rating"></p>
                <p class="product-price"></p>

                <button class="details-button">
                    Детальніше
                </button>

            </div>
        `;

        card.querySelector("img").src = product.thumbnail;
        card.querySelector("img").alt = product.title;
        card.querySelector("h3").textContent = product.title;
        card.querySelector(".product-category").textContent =
            product.category.replaceAll("-", " ");
        card.querySelector(".product-rating").textContent =
            `★ ${product.rating}`;
        card.querySelector(".product-price").textContent =
            `$${product.price.toFixed(2)}`;
        card.querySelector("button").onclick = () => {
            fetchProductById(product.id);
        };
        productsContainer.appendChild(card);
    });
    productCount.textContent = `Товарів: ${products.length}`;
}


// Асинхронний запит на один товар за його ID
async function fetchProductById(id) {
    try {
        const res = await fetch(`${API}/${id}`);

        if (!res.ok) {
            throw new Error("Товар не знайдено");
        }

        const product = await res.json();

        console.log(product);

        const details = document.getElementById("productDetails");

        details.innerHTML = `
            <img>

            <h2></h2>

            <p class="description"></p>
            <p class="category"></p>
            <p class="rating"></p>
            <p class="stock"></p>
            <p class="detail-price"></p>
        `;

        details.querySelector("img").src = product.thumbnail;
        details.querySelector("img").alt = product.title;
        details.querySelector("h2").textContent = product.title;
        details.querySelector(".description").textContent =
            product.description;
        details.querySelector(".category").textContent =
            `Категорія: ${product.category}`;
        details.querySelector(".rating").textContent =
            `Рейтинг: ${product.rating}`;
        details.querySelector(".stock").textContent =
            `У наявності: ${product.stock} шт.`;
        details.querySelector(".detail-price").textContent =
            `$${product.price.toFixed(2)}`;
        dialog.showModal();

    } catch (error) {
        alert("Не вдалося завантажити інформацію про товар");
        console.error(error);
    }
}


// Виділення активної категорії
function setActiveCategory(button) {
    document.querySelectorAll(".category-button")
        .forEach(item => item.classList.remove("active"));
    button.classList.add("active");
}


// Кнопка усіх категорій
document.getElementById("seeAll").onclick = function () {
    setActiveCategory(this);
    fetchProducts();
};


// Закриття вікна товару
document.getElementById("closeDialog").onclick = function () {
    dialog.close();
};


// Початкові асинхронні запити
fetchCategories();
fetchProducts();