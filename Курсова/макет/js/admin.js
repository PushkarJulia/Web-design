/* Отримання форми адміністратора */
const productForm = $('#productForm');

/* Додавання та редагування товарів */
productForm?.addEventListener('submit', (event) => {

    event.preventDefault();

    /* Перевірка прав адміністратора */
    if (!isAdmin()) return;

    /* Отримання введених даних */
    const id = $('#editProductId').value;

    const name = $('#adminName').value.trim();

    const category = $('#adminCategory').value;

    const price = Number($('#adminPrice').value);

    const image = $('#adminImage').value.trim();

    const desc = $('#adminDescription').value.trim();

    /* Формування масиву розмірів */
    const sizes = $('#adminSizes').value
        .split(',')
        .map(size => size.trim())
        .filter(size => size.length > 0);

    const error = $('#adminError');

    /* Перевірка назви товару */
    if (name.length < 2) {

        error.textContent =
            'Назва має містити мінімум 2 символи';

        return;
    }

    /* Перевірка ціни */
    if (!Number.isFinite(price) || price <= 0) {

        error.textContent = 'Введіть коректну ціну';

        return;
    }

    /* Перевірка зображення */
    if (!image) {

        error.textContent = 'Вкажіть шлях до зображення';

        return;
    }

    /* Встановлення універсального розміру */
    if (!sizes.length) {

        sizes.push('One size');

    }

    /* Формування об'єкта товару */
    const productData = {

        id: id ? Number(id) : Date.now(),

        name,
        category,
        price,
        image,
        desc,
        sizes

    };

    /* Редагування наявного товару */
    if (id) {

        products = products.map(product =>

            product.id === Number(id)
                ? productData
                : product

        );

        toast('Товар успішно оновлено');

    } else {

        /* Додавання нового товару */
        products.push(productData);

        toast('Товар успішно додано');
    }

    /* Збереження товарів */
    store.set(PRODUCTS_KEY, products);

    /* Очищення форми */
    productForm.reset();

    resetAdminForm();

    /* Оновлення списків товарів */
    refreshLists();

    renderCart();
});

/* Скидання форми адміністратора */
function resetAdminForm() {

    $('#editProductId').value = '';

    $('#adminFormTitle').textContent =
        'Додати товар';

    $('#saveProductBtn').textContent =
        'Зберегти товар';

    $('#cancelEdit').classList.add('hidden');

    $('#adminError').textContent = '';
}

/* Скасування редагування */
$('#cancelEdit')?.addEventListener('click', () => {

    productForm.reset();

    resetAdminForm();
});

/* Відображення товарів в адмінпанелі */
function renderAdminProducts() {

    const container = $('#adminProducts');

    if (!container) return;

    container.innerHTML = products.map(product => `

        <div class="admin-item">

            <img referrerpolicy="no-referrer"
                 src="${escapeHTML(product.image)}"
                 alt="${escapeHTML(product.name)}">

            <div class="admin-item-info">

                <h3>${escapeHTML(product.name)}</h3>

                <p>${escapeHTML(product.category)}</p>

                <p>${product.price} грн</p>

            </div>

            <div class="admin-actions">

                <button data-edit="${product.id}">
                    Редагувати
                </button>

                <button data-delete="${product.id}">
                    Видалити
                </button>

            </div>

        </div>

    `).join('');
}

/* Редагування та видалення товарів */
$('#adminProducts')?.addEventListener('click', (event) => {

    const editButton = event.target.closest('[data-edit]');

    const deleteButton = event.target.closest('[data-delete]');

    /* Перевірка прав адміністратора */
    if (!isAdmin()) return;

    /* Редагування товару */
    if (editButton) {

        const product = byId(editButton.dataset.edit);

        if (!product) return;

        /* Заповнення полів форми */
        $('#editProductId').value = product.id;

        $('#adminName').value = product.name;

        $('#adminCategory').value = product.category;

        $('#adminPrice').value = product.price;

        $('#adminImage').value = product.image;

        $('#adminDescription').value = product.desc;

        $('#adminSizes').value = product.sizes.join(', ');

        /* Зміна заголовка форми */
        $('#adminFormTitle').textContent =
            'Редагувати товар';

        /* Зміна тексту кнопки */
        $('#saveProductBtn').textContent =
            'Зберегти зміни';

        /* Відображення кнопки скасування */
        $('#cancelEdit').classList.remove('hidden');

        $('#adminError').textContent = '';

        /* Переміщення до форми */
        window.scrollTo(0, 0);
    }

    /* Видалення товару */
    if (deleteButton) {

        const id = Number(deleteButton.dataset.delete);

        /* Підтвердження видалення */
        if (!confirm('Видалити цей товар?')) return;

        /* Видалення з каталогу */
        products = products.filter(
            product => product.id !== id
        );

        /* Видалення з обраного */
        favorites = favorites.filter(
            favId => favId !== id
        );

        /* Видалення з кошика */
        cart = cart.filter(
            item => item.id !== id
        );

        /* Збереження змін */
        store.set(PRODUCTS_KEY, products);

        store.set('fav', favorites);

        store.set('cart', cart);

        /* Очищення форми, якщо видалено редагований товар */
        if (Number($('#editProductId').value) === id) {

            productForm.reset();

            resetAdminForm();
        }

        /* Оновлення інтерфейсу */
        updateBadges();

        refreshLists();

        renderCart();

        toast('Товар успішно видалено');
    }
});
