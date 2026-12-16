/* Завантаження товарів із локального сховища */
let cart = store.get('cart', []);

/* Отримання елементів кошика */
const cartEl = $('#cart');
const overlay = $('#overlay');

/* Відкриття кошика */
function openCart() {

    if (!requireLogin()) return;

    renderCart();

    cartEl.classList.add('show');

    overlay.classList.add('show');
}

/* Закриття кошика */
function closeCart() {

    cartEl.classList.remove('show');

    overlay.classList.remove('show');
}

/* Додавання товару до кошика */
function addToCart(id, size) {

    if (!requireLogin()) return;

    /* Пошук товару з відповідним розміром */
    const item = cart.find(item =>

        item.id === id && item.size === size

    );

    /* Збільшення кількості наявного товару */
    if (item) {

        item.qty++;

    } else {

        /* Додавання нового товару */
        cart.push({

            id: id,
            size: size,
            qty: 1

        });
    }

    saveCart();
}

/* Збереження кошика */
function saveCart() {

    store.set('cart', cart);

    updateBadges();

    renderCart();
}

/* Відображення товарів у кошику */
function renderCart() {

    const box = $('#cartItems');

    if (!box) return;

    /* Видалення позицій, яких більше немає в каталозі */
    const validCart = cart.filter(item => byId(item.id));

    if (validCart.length !== cart.length) {

        cart = validCart;

        store.set('cart', cart);

        updateBadges();
    }

    /* Перевірка наявності товарів */
    if (!cart.length) {

        box.innerHTML = `
            <p class="cart-empty">
                Кошик порожній
            </p>
        `;

    } else {

        /* Формування списку товарів */
        box.innerHTML = cart.map((item, index) => {

            const product = byId(item.id);

            if (!product) return '';

            return `

                <div class="cart-item">

                    <img referrerpolicy="no-referrer"
                         src="${escapeHTML(product.image)}"
                         alt="${escapeHTML(product.name)}">

                    <div>

                        <h4>${escapeHTML(product.name)}</h4>

                        <small>
                            Розмір: ${escapeHTML(item.size)}
                        </small>

                        <div class="qty">

                            <button data-i="${index}" data-q="-1">
                                −
                            </button>

                            <span>${item.qty}</span>

                            <button data-i="${index}" data-q="1">
                                +
                            </button>

                        </div>

                    </div>

                    <div class="cart-price">

                        ${product.price * item.qty} грн

                        <button class="rm"
                                data-rm="${index}"
                                aria-label="Видалити">

                            &times;

                        </button>

                    </div>

                </div>

            `;

        }).join('');
    }

    /* Обчислення загальної вартості */
    const total = cart.reduce((sum, item) => {

        const product = byId(item.id);

        return sum + (
            product ? product.price * item.qty : 0
        );

    }, 0);

    /* Відображення загальної вартості */
    $('#cartTotal').textContent = total + ' грн';
}

/* Зміна кількості та видалення товарів */
$('#cartItems')?.addEventListener('click', (event) => {

    const quantityButton = event.target.closest('[data-q]');

    const removeButton = event.target.closest('[data-rm]');

    /* Збільшення або зменшення кількості */
    if (quantityButton) {

        const index = Number(quantityButton.dataset.i);

        if (!cart[index]) return;

        cart[index].qty += Number(quantityButton.dataset.q);

        /* Видалення товару при нульовій кількості */
        if (cart[index].qty < 1) {

            cart.splice(index, 1);

        }

        saveCart();
    }

    /* Видалення товару з кошика */
    if (removeButton) {

        const index = Number(removeButton.dataset.rm);

        cart.splice(index, 1);

        saveCart();

        toast('Товар видалено з кошика');
    }
});

/* Відкриття кошика через іконку */
$('#cartLink')?.addEventListener('click', (event) => {

    event.preventDefault();

    openCart();
});

/* Закриття кошика через кнопку */
$('#cartClose')?.addEventListener('click', closeCart);

/* Закриття кошика при натисканні на фон */
overlay?.addEventListener('click', closeCart);

/* Закриття кошика клавішею Escape */
document.addEventListener('keydown', (event) => {

    if (event.key === 'Escape') {

        closeCart();

    }
});

/* Оформлення замовлення */
$('#checkout')?.addEventListener('click', () => {

    if (!requireLogin()) return;

    if (!cart.length) {

        toast('Кошик порожній');

        return;
    }

    /* Очищення кошика */
    cart = [];

    saveCart();

    closeCart();

    toast('Замовлення успішно оформлено!');
});