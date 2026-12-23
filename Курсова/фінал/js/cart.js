/* Масив товарів кошика та стан виконання операцій */
let cart = [];
let cartBusy = false;

/* Стан початкового завантаження кошика */
let initialCartLoad = Promise.resolve(true);

/* Елементи кошика */
const cartPanel = $('#cart');
const cartOverlay = $('#overlay');
const cartItems = $('#cartItems');
const cartTotal = $('#cartTotal');

/* Завантаження кошика з бази даних */
async function loadCart() {
    if (!isLoggedIn()) {
        cart = [];
        return false;
    }

    const result = await apiRequest('cart.php');

    if (!result.success || !Array.isArray(result.cart)) {
        console.error('Помилка завантаження кошика', result.message);
        return false;
    }

    cart = result.cart;
    return true;
}

/* Виконання операцій із кошиком */
async function requestCart(action, data = {}) {
    const result = await apiRequest('cart.php', 'POST', { action, ...data });

    if (!result.success || !Array.isArray(result.cart)) {
        toast(result.message || 'Помилка роботи з кошиком');
        return false;
    }

    cart = result.cart;
    renderCart();
    return true;
}

/* Паралельне оновлення товарів і кошика */
async function refreshCartData() {
    const [productsLoaded, cartLoaded] = await Promise.all([
        loadProducts(),
        loadCart()
    ]);

    if (!productsLoaded) {
        toast('Не вдалося завантажити товари');
        return false;
    }

    if (!cartLoaded) {
        toast('Не вдалося завантажити кошик');
        return false;
    }

    renderCart();
    return true;
}

/* Відкриття кошика */
async function openCart() {
    if (!requireLogin() || cartBusy) return;

    cartBusy = true;

    try {
        /* Завершення початкового завантаження */
        await initialCartLoad;

        /* Отримання актуальних даних */
        if (!(await refreshCartData())) return;

        cartPanel?.classList.add('show');
        cartOverlay?.classList.add('show');
    } finally {
        cartBusy = false;
    }
}

/* Закриття кошика */
function closeCart() {
    cartPanel?.classList.remove('show');
    cartOverlay?.classList.remove('show');
}

/* Додавання товару до кошика */
async function addToCart(id, size) {
    if (!requireLogin() || cartBusy) return;

    id = Number(id);
    const product = byId(id);

    if (!product) {
        toast('Товар не знайдено');
        return;
    }

    if (!size || !product.sizes.includes(size)) {
        toast('Оберіть доступний розмір');
        return;
    }

    cartBusy = true;

    try {
        /* Запобігання перезапису актуального кошика */
        await initialCartLoad;

        const success = await requestCart('add', { product_id: id, size });
        if (success) toast('Товар додано до кошика');
    } finally {
        cartBusy = false;
    }
}

/* Відображення товарів у кошику */
function renderCart() {
    if (!cartItems || !cartTotal) return;

    updateBadges();
    if (!isLoggedIn()) return;

    /* Порожній кошик */
    if (cart.length === 0) {
        cartItems.innerHTML = `<p class="cart-empty">Ваш кошик порожній</p>`;
        cartTotal.textContent = '0 грн';
        return;
    }

    let total = 0;

    /* Формування карток товарів */
    cartItems.innerHTML = cart.map(item => {
        const product = byId(item.id);
        const cartId = Number(item.cart_id);

        /* Перевірка доступності товару та розміру */
        if (!product || !product.sizes.includes(item.size)) {
            return `
                <div class="cart-item">
                    <div></div>
                    <div>
                        <h4>${escapeHTML(product?.name || 'Недоступний товар')}</h4>
                        <small>Товар або розмір недоступний</small>
                    </div>
                    <div class="cart-price">
                        <button type="button" class="rm" data-remove="${cartId}">×</button>
                    </div>
                </div>
            `;
        }

        /* Розрахунок вартості товару */
        const sum = product.price * Number(item.qty);
        total += sum;

        return `
            <div class="cart-item">
                <img src="${escapeHTML(product.image)}" alt="${escapeHTML(product.name)}">
                <div>
                    <h4>${escapeHTML(product.name)}</h4>
                    <small>Розмір: ${escapeHTML(item.size)}</small>
                    <div class="qty">
                        <button type="button" data-minus="${cartId}">−</button>
                        <span>${Number(item.qty)}</span>
                        <button type="button" data-plus="${cartId}">+</button>
                    </div>
                </div>
                <div class="cart-price">
                    ${Number(sum.toFixed(2))} грн
                    <button type="button" class="rm" data-remove="${cartId}">×</button>
                </div>
            </div>
        `;
    }).join('');

    /* Загальна сума кошика */
    cartTotal.textContent = Number(total.toFixed(2)) + ' грн';
}

/* Зміна кількості та видалення товарів */
cartItems?.addEventListener('click', async event => {
    if (!requireLogin() || cartBusy) return;

    const button = event.target.closest('[data-plus], [data-minus], [data-remove]');
    if (!button) return;

    /* Визначення необхідної операції */
    let action;
    let cartId;

    if (button.hasAttribute('data-plus')) {
        action = 'increase';
        cartId = Number(button.dataset.plus);
    } else if (button.hasAttribute('data-minus')) {
        action = 'decrease';
        cartId = Number(button.dataset.minus);
    } else {
        action = 'remove';
        cartId = Number(button.dataset.remove);
    }

    cartBusy = true;

    try {
        const success = await requestCart(action, { cart_id: cartId });

        if (success && action === 'remove') {
            toast('Товар видалено з кошика');
        }
    } finally {
        cartBusy = false;
    }
});

/* Відкриття кошика */
$('#cartLink')?.addEventListener('click', event => {
    event.preventDefault();
    openCart();
});

/* Закриття кошика */
$('#cartClose')?.addEventListener('click', closeCart);
cartOverlay?.addEventListener('click', closeCart);

/* Оформлення замовлення */
$('#checkout')?.addEventListener('click', async () => {
    if (!requireLogin() || cartBusy) return;

    const checkoutButton = $('#checkout');
    cartBusy = true;
    checkoutButton.disabled = true;

    try {
        /* Оновлення актуальних даних */
        if (!(await refreshCartData())) return;

        /* Перевірка порожнього кошика */
        if (cart.length === 0) {
            toast('Ваш кошик порожній');
            return;
        }

        /* Перевірка доступності товарів */
        const unavailable = cart.some(item => {
            const product = byId(item.id);
            return !product || !product.sizes.includes(item.size);
        });

        if (unavailable) {
            toast('Видаліть недоступні товари з кошика');
            return;
        }

        /* Збереження замовлення в базі даних */
        const result = await apiRequest('orders.php', 'POST');

        if (!result.success) {
            toast(result.message || 'Помилка оформлення замовлення');
            return;
        }

        /* Оновлення кошика після оформлення */
        if (Array.isArray(result.cart)) {
            cart = result.cart;
        } else {
            await loadCart();
        }

        renderCart();
        closeCart();
        toast('Замовлення успішно оформлено!');
    } finally {
        cartBusy = false;
        checkoutButton.disabled = false;
    }
});