/* Елементи каталогу */
const productList = $('#productList');
const searchInput = $('#searchInput');
const categoryFilter = $('#categoryFilter');
const sortSelect = $('#sortSelect');
const favOnlyBtn = $('#favOnlyBtn');
const emptyMsg = $('#emptyMsg');

/* Режим відображення обраних товарів */
let favOnly = false;

/* Заповнення списку категорій */
function populateCategoryFilter() {
    if (!categoryFilter) return;

    categoryFilter.innerHTML = `
        <option value="">Усі категорії</option>
        ${categories.map(category => `
            <option value="${escapeHTML(category.name)}">${escapeHTML(category.name)}</option>
        `).join('')}
    `;
}

/* Формування картки товару */
function cardHTML(product) {
    const isFavorite = favorites.includes(product.id);

    return `
        <article class="card" data-id="${product.id}">
            <div class="card-img">
                <img src="${escapeHTML(product.image)}" alt="${escapeHTML(product.name)}" loading="lazy">
                <button type="button" class="card-fav ${isFavorite ? 'active' : ''}"
                    data-fav="${product.id}" aria-label="Додати до обраного">
                    ${HEART}
                </button>
            </div>
            <div class="card-body">
                <small>${escapeHTML(product.category)}</small>
                <h4>${escapeHTML(product.name)}</h4>
                <div class="card-footer">
                    <span class="price">${product.price} грн</span>
                    <button type="button" class="order-btn">Замовити</button>
                </div>
            </div>
        </article>
    `;
}

/* Відображення товарів */
function renderProducts(items = products) {
    if (!productList) return;

    productList.innerHTML = items.map(cardHTML).join('');

    if (emptyMsg) {
        const hasProducts = items.length > 0;
        emptyMsg.hidden = hasProducts;
        emptyMsg.classList.toggle('hidden', hasProducts);
    }
}

/* Варіанти сортування */
const sorters = {
    'default': (a, b) => a.id - b.id,
    'price-asc': (a, b) => a.price - b.price,
    'price-desc': (a, b) => b.price - a.price,
    'name-asc': (a, b) => a.name.localeCompare(b.name, 'uk')
};

/* Пошук, фільтрація та сортування */
function filterProducts() {
    if (!productList) return;

    const search = (searchInput?.value || '').trim().toLowerCase();
    const category = categoryFilter?.value || '';
    const sort = sortSelect?.value || 'default';

    const result = products.filter(product => {
        const matchesSearch = product.name.toLowerCase().includes(search);
        const matchesCategory = !category || category === 'all' || product.category === category;
        const matchesFavorite = !favOnly || favorites.includes(product.id);

        return matchesSearch && matchesCategory && matchesFavorite;
    });

    result.sort(sorters[sort] || sorters.default);
    renderProducts(result);
}

/* Відображення лише обраних товарів */
function setFavOnly(value) {
    favOnly = Boolean(value);

    if (favOnlyBtn) {
        favOnlyBtn.classList.toggle('active', favOnly);
        favOnlyBtn.innerHTML = (favOnly ? '&#9829;' : '&#9825;') + ' Обране';
    }

    filterProducts();
}

/* Перехід до вибраної категорії */
function openCategory(category) {
    if (!requireLogin()) return;
    showPage('catalog', '?category=' + encodeURIComponent(category));
}

/* Оновлення списків товарів */
function refreshLists() {
    filterProducts();
    if (currentPage === 'admin') renderAdminProducts();
}

/* Обробка пошуку, фільтрації та сортування */
searchInput?.addEventListener('input', filterProducts);
categoryFilter?.addEventListener('change', filterProducts);
sortSelect?.addEventListener('change', filterProducts);

/* Кнопка обраного в каталозі */
favOnlyBtn?.addEventListener('click', () => {
    if (!requireLogin()) return;
    setFavOnly(!favOnly);
});

/* Іконка обраного в шапці сайту */
$('#favLink')?.addEventListener('click', event => {
    event.preventDefault();
    if (!requireLogin()) return;

    if (currentPage === 'catalog') {
        setFavOnly(!favOnly);
    } else {
        showPage('catalog', '?fav=1');
    }
});