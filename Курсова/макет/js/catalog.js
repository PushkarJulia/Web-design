/* Стан фільтра обраних товарів */
let favOnly = false;

/* Отримання HTML-елементів каталогу */
const productList = $('#productList');
const searchInput = $('#searchInput');
const categoryFilter = $('#categoryFilter');
const sortSelect = $('#sortSelect');
const favOnlyBtn = $('#favOnlyBtn');
const emptyMsg = $('#emptyMsg');

/* Створення картки товару */
function cardHTML(product) {

    const isFav = favorites.includes(product.id);

    return `
        <article class="card" data-id="${product.id}">

            <div class="card-img">

                <img loading="lazy"
                     referrerpolicy="no-referrer"
                     src="${escapeHTML(product.image)}"
                     alt="${escapeHTML(product.name)}">

                <button class="card-fav ${isFav ? 'active' : ''}"
                        data-fav="${product.id}"
                        aria-label="В обране">

                    ${HEART}

                </button>

            </div>

            <div class="card-body">

                <small>${escapeHTML(product.category)}</small>

                <h4>${escapeHTML(product.name)}</h4>

                <p class="price">${product.price} грн</p>

            </div>

        </article>
    `;
}

/* Відображення товарів у каталозі */
function renderProducts(list) {

    if (!productList) return;

    productList.innerHTML = list.map(cardHTML).join('');
}

/* Варіанти сортування товарів */
const sorters = {

    asc: (a, b) => a.price - b.price,

    desc: (a, b) => b.price - a.price,

    name: (a, b) => a.name.localeCompare(b.name, 'uk')

};

/* Пошук і фільтрація товарів */
function filterProducts() {

    if (!productList) return;

    const text = searchInput.value.trim().toLowerCase();
    const category = categoryFilter.value;
    const sort = sortSelect.value;

    let result = products.filter(product =>

        product.name.toLowerCase().includes(text) &&

        (category === 'all' || product.category === category) &&

        (!favOnly || favorites.includes(product.id))

    );

    /* Сортування результатів */
    if (sorters[sort]) {
        result.sort(sorters[sort]);
    }

    renderProducts(result);

    /* Повідомлення про відсутність товарів */
    emptyMsg.classList.toggle('hidden', result.length > 0);
}

/* Обробка введення пошукового запиту */
searchInput?.addEventListener('input', filterProducts);

/* Обробка зміни категорії */
categoryFilter?.addEventListener('change', filterProducts);

/* Обробка зміни сортування */
sortSelect?.addEventListener('change', filterProducts);

/* Налаштування фільтра обраних товарів */
function setFavOnly(value) {

    favOnly = value;

    if (!favOnlyBtn) return;

    favOnlyBtn.classList.toggle('active', favOnly);

    favOnlyBtn.innerHTML =
        (favOnly ? '&#9829;' : '&#9825;') + ' Обране';
}

/* Перемикання фільтра обраного */
favOnlyBtn?.addEventListener('click', () => {

    if (!requireLogin()) return;

    setFavOnly(!favOnly);

    filterProducts();
});

/* Перехід до вибраної категорії */
function openCategory(category) {

    if (!requireLogin()) return;

    showPage(
        'catalog',
        '?category=' + encodeURIComponent(category)
    );
}

/* Оновлення списків товарів */
function refreshLists() {

    if (productList) {
        filterProducts();
    }

    renderAdminProducts();
}