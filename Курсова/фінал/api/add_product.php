/* Елементи адміністративної панелі */
const productForm = $('#productForm');
const adminProducts = $('#adminProducts');
const adminCategory = $('#adminCategory');
let adminBusy = false;

/* Заповнення списку категорій */
function populateAdminCategories() {
    if (!adminCategory) return;

    adminCategory.innerHTML = categories.map(category => `
        <option value="${category.id}">${escapeHTML(category.name)}</option>
    `).join('');
}

/* Відображення товарів */
function renderAdminProducts() {
    if (!adminProducts) return;

    if (adminCategory && !adminCategory.dataset.loaded) {
        populateAdminCategories();
        adminCategory.dataset.loaded = 'true';
    }

    adminProducts.innerHTML = products.map(product => `
        <div class="admin-item">
            <img src="${escapeHTML(product.image)}" alt="${escapeHTML(product.name)}">
            <div class="admin-item-info">
                <h3>${escapeHTML(product.name)}</h3>
                <p>${escapeHTML(product.category)} · ${product.price} грн</p>
                <p>Розміри: ${escapeHTML(product.sizes.join(', '))}</p>
            </div>
            <div class="admin-actions">
                <button type="button" data-edit="${product.id}">Редагувати</button>
                <button type="button" data-delete="${product.id}">Видалити</button>
            </div>
        </div>
    `).join('');
}

/* Оновлення даних після адміністративних операцій */
async function refreshAdminData() {
    const [productsLoaded, favLoaded, cartLoaded] = await Promise.all([
        loadProducts(),
        loadFavorites(),
        loadCart()
    ]);

    if (productsLoaded) renderAdminProducts();
    if (productsLoaded && cartLoaded) renderCart();
    updateBadges();

    return productsLoaded && favLoaded && cartLoaded;
}

/* Очищення форми */
function resetAdminForm() {
    if (!productForm) return;

    productForm.reset();
    $('#editProductId').value = '';
    $('#adminFormTitle').textContent = 'Додати товар';
    $('#saveProductBtn').textContent = 'Зберегти товар';
    $('#adminError').textContent = '';
    $('#cancelEdit')?.classList.add('hidden');
}

/* Заповнення форми для редагування */
function editProduct(id) {
    if (!isAdmin() || adminBusy) return;

    const product = byId(id);
    if (!product) return;

    $('#editProductId').value = product.id;
    $('#adminName').value = product.name;
    $('#adminCategory').value = product.category_id;
    $('#adminPrice').value = product.price;
    $('#adminImage').value = product.image;
    $('#adminDescription').value = product.desc;
    $('#adminSizes').value = product.sizes.join(', ');

    $('#adminFormTitle').textContent = 'Редагувати товар';
    $('#saveProductBtn').textContent = 'Зберегти зміни';
    $('#adminError').textContent = '';
    $('#cancelEdit')?.classList.remove('hidden');

    productForm.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/* Додавання та редагування товарів */
productForm?.addEventListener('submit', async event => {
    event.preventDefault();
    if (!isAdmin() || adminBusy) return;

    /* Отримання введених даних */
    const id = Number($('#editProductId').value);
    const name = $('#adminName').value.trim();
    const categoryId = Number($('#adminCategory').value);
    const price = Number($('#adminPrice').value);
    const image = $('#adminImage').value.trim();
    const description = $('#adminDescription').value.trim();
    const sizeList = $('#adminSizes').value
        .split(',')
        .map(size => size.trim())
        .filter(Boolean);
    const sizes = sizeList.join(', ');
    const error = $('#adminError');

    error.textContent = '';

    /* Перевірка введених даних */
    if (
        name.length < 2 || name.length > 150 ||
        !categoryId ||
        !Number.isFinite(price) || price <= 0 || price > 99999999.99 ||
        !image || image.length > 500 ||
        !description ||
        !sizes || sizes.length > 150
    ) {
        error.textContent = 'Правильно заповніть усі поля';
        return;
    }

    /* Перевірка дублювання розмірів */
    const uniqueSizes = new Set(sizeList.map(size => size.toLowerCase()));

    if (uniqueSizes.size !== sizeList.length) {
        error.textContent = 'Розміри товару не повинні повторюватися';
        return;
    }

    /* Вибір PHP-модуля */
    const endpoint = id ? 'update_product.php' : 'add_product.php';
    const saveButton = $('#saveProductBtn');

    saveButton.disabled = true;
    adminBusy = true;

    try {
        /* Надсилання даних до PHP */
        const result = await apiRequest(endpoint, 'POST', {
            id, name, category_id: categoryId, price, image, description, sizes
        });

        if (!result.success) {
            error.textContent = result.message;
            return;
        }

        resetAdminForm();

        /* Оновлення даних */
        const updated = await refreshAdminData();
        toast(updated ? result.message : 'Товар збережено. Оновіть сторінку');
    } finally {
        saveButton.disabled = false;
        adminBusy = false;
    }
});

/* Видалення товару */
async function deleteProduct(id) {
    if (!isAdmin() || adminBusy) return;

    const product = byId(id);
    if (!product) return;

    if (!confirm(`Видалити товар «${product.name}»?`)) return;

    adminBusy = true;

    try {
        const result = await apiRequest('delete_product.php', 'POST', { id });

        if (!result.success) {
            toast(result.message);
            return;
        }

        /* Очищення форми при видаленні редагованого товару */
        if (Number($('#editProductId').value) === id) resetAdminForm();

        /* Оновлення товарів, кошика та обраного */
        const updated = await refreshAdminData();
        toast(updated ? result.message : 'Товар видалено. Оновіть сторінку');
    } finally {
        adminBusy = false;
    }
}

/* Обробка кнопок адміністративної панелі */
adminProducts?.addEventListener('click', event => {
    const editButton = event.target.closest('[data-edit]');
    const deleteButton = event.target.closest('[data-delete]');

    if (editButton) {
        editProduct(Number(editButton.dataset.edit));
    } else if (deleteButton) {
        deleteProduct(Number(deleteButton.dataset.delete));
    }
});

/* Скасування редагування */
$('#cancelEdit')?.addEventListener('click', event => {
    event.preventDefault();
    if (!adminBusy) resetAdminForm();
});
