/* Поточний товар та вибраний розмір */
let currentProduct = null;
let selectedSize = null;

/* Елементи сторінки товару */
const sizesBox = $('#sizes');
const favBtn = $('#favBtn');

/* Відкриття сторінки товару */
function openProduct(id) {
    if (!requireLogin()) return;
    showPage('product', '?id=' + encodeURIComponent(id));
}

/* Оновлення іконки обраного */
function updateHeart() {
    favBtn?.classList.toggle('active', favorites.includes(currentProduct?.id));
}

/* Відображення інформації про товар */
function renderProduct(id) {
    currentProduct = byId(id);

    if (!currentProduct) {
        toast('Товар не знайдено');
        return;
    }

    const product = currentProduct;

    /* Основна інформація про товар */
    $('#productImg').src = product.image;
    $('#productImg').alt = product.name;
    $('#productCat').textContent = product.category;
    $('#productName').textContent = product.name;
    $('#productPrice').textContent = product.price + ' грн';
    $('#productDesc').textContent = product.desc;

    /* Формування кнопок розмірів */
    sizesBox.innerHTML = product.sizes.map((size, index) => `
        <button type="button" class="size ${index === 0 ? 'active' : ''}"
            data-size="${escapeHTML(size)}">${escapeHTML(size)}</button>
    `).join('');

    /* Вибір першого розміру */
    selectedSize = product.sizes[0] || null;

    updateHeart();
}

/* Вибір розміру товару */
sizesBox?.addEventListener('click', event => {
    const button = event.target.closest('.size');
    if (!button) return;

    selectedSize = button.dataset.size;

    sizesBox.querySelectorAll('.size').forEach(item => {
        item.classList.toggle('active', item === button);
    });
});

/* Додавання товару до обраного */
favBtn?.addEventListener('click', () => {
    if (!currentProduct) return;
    toggleFav(currentProduct.id);
});

/* Додавання товару до кошика */
$('#addToCart')?.addEventListener('click', () => {
    if (!currentProduct) return;

    if (!selectedSize) {
        toast('Оберіть розмір');
        return;
    }

    addToCart(currentProduct.id, selectedSize);
});