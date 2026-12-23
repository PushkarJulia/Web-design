/* Поточний товар */
let currentProduct = null;

/* Вибраний розмір товару */
let selectedSize = '';

/* Отримання HTML-елементів */
const sizesBox = $('#sizes');
const favBtn = $('#favBtn');

/* Перехід на сторінку окремого товару */
function openProduct(id) {

    if (!requireLogin()) return;

    showPage(
        'product',
        '?id=' + encodeURIComponent(id)
    );
}

/* Відображення інформації про товар */
function renderProduct(id) {

    currentProduct = byId(id);

    /* Перевірка наявності товару */
    if (!currentProduct) {

        showPage('catalog');

        return;
    }

    /* Відображення фотографії */
    $('#productImg').src = currentProduct.image;
    $('#productImg').alt = currentProduct.name;

    /* Відображення категорії */
    $('#productCat').textContent =
        currentProduct.category;

    /* Відображення назви */
    $('#productName').textContent =
        currentProduct.name;

    /* Відображення ціни */
    $('#productPrice').textContent =
        currentProduct.price + ' грн';

    /* Відображення опису */
    $('#productDesc').textContent =
        currentProduct.desc;

    /* Формування кнопок доступних розмірів */
    sizesBox.innerHTML = currentProduct.sizes.map(
        (size, index) => `

            <button class="size ${index === 0 ? 'active' : ''}">

                ${escapeHTML(size)}

            </button>

        `
    ).join('');

    /* Встановлення першого розміру за замовчуванням */
    selectedSize = currentProduct.sizes[0];

    /* Оновлення стану обраного */
    updateHeart();
}

/* Оновлення іконки обраного */
function updateHeart() {

    if (!favBtn || !currentProduct) return;

    favBtn.classList.toggle(
        'active',
        favorites.includes(currentProduct.id)
    );
}

/* Вибір розміру товару */
sizesBox?.addEventListener('click', (event) => {

    if (!event.target.classList.contains('size')) {
        return;
    }

    /* Видалення попереднього виділення */
    $$('.size').forEach(button => {

        button.classList.remove('active');

    });

    /* Виділення вибраного розміру */
    event.target.classList.add('active');

    selectedSize = event.target.textContent.trim();
});

/* Додавання товару в обране */
favBtn?.addEventListener('click', () => {

    if (currentProduct) {

        toggleFav(currentProduct.id);

    }
});

/* Повернення до каталогу */
$('#backToCatalog')?.addEventListener('click', (event) => {

    event.preventDefault();

    showPage('catalog');
});

/* Додавання товару до кошика */
$('#addToCart')?.addEventListener('click', () => {

    if (!requireLogin()) return;

    if (!currentProduct || !selectedSize) return;

    addToCart(currentProduct.id, selectedSize);

    toast('Товар додано до кошика');
});