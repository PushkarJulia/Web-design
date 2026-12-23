/* Обробка натискань на елементи сайту */
document.addEventListener('click', event => {
    /* Перехід до категорії */
    const category = event.target.closest('[data-category]');

    if (category) {
        event.preventDefault();
        openCategory(category.dataset.category);
        return;
    }

    /* Додавання або видалення товару з обраного */
    const favButton = event.target.closest('[data-fav]');

    if (favButton) {
        event.preventDefault();
        event.stopPropagation();
        toggleFav(Number(favButton.dataset.fav));
        return;
    }

    /* Перехід між сторінками */
    const pageButton = event.target.closest('[data-page]');

    if (pageButton) {
        event.preventDefault();
        showPage(pageButton.dataset.page);
        return;
    }

    /* Відкриття картки товару */
    const card = event.target.closest('.card[data-id]');
    if (card) openProduct(Number(card.dataset.id));
});

/* Виділення активної сторінки */
function updateNavigation() {
    const navPage = currentPage === 'product' ? 'catalog' : currentPage;

    $$('.nav-link[data-page]').forEach(link => {
        link.classList.toggle('active', link.dataset.page === navPage);
    });
}

/* Стан завантаження каталогу */
function setCatalogState(state, message = '') {
    const content = $('#catalogContent');
    const loading = $('#catalogLoading');
    if (!content || !loading) return;

    /* Оновлення стану та повідомлення */
    content.dataset.state = state;
    loading.textContent = message || 'Завантаження товарів...';

    /* Приховування повідомлення після завантаження */
    loading.hidden = state === 'ready';
    loading.classList.toggle('hidden', state === 'ready');
    productList?.setAttribute('aria-busy', String(state === 'loading'));

    /* Блокування фільтрів до отримання товарів */
    [searchInput, categoryFilter, sortSelect, favOnlyBtn].forEach(element => {
        if (element) element.disabled = state !== 'ready';
    });
}

/* Стан завантаження окремого товару */
function setProductState(state, message = '') {
    const content = $('#productContent');
    const loading = $('#productLoading');
    const layout = $('#productLayout');
    if (!content || !loading) return;

    /* Оновлення стану та повідомлення */
    content.dataset.state = state;
    loading.textContent = message || 'Завантаження товару...';

    /* Приховування повідомлення після завантаження */
    loading.hidden = state === 'ready';
    loading.classList.toggle('hidden', state === 'ready');
    layout?.setAttribute('aria-busy', String(state === 'loading'));
}

/* Початкове завантаження обраного */
async function initializeFavorites() {
    const loaded = await loadFavorites();
    if (!loaded) toast('Не вдалося завантажити обране');
    updateBadges();
    return loaded;
}

/* Початкове завантаження кошика */
async function initializeCart() {
    const loaded = await loadCart();
    if (!loaded) toast('Не вдалося завантажити кошик');
    updateBadges();
    return loaded;
}

/* Повідомлення після виходу з профілю */
function showLogoutMessage() {
    const message = sessionStorage.getItem('logoutMessage');

    if (message) {
        sessionStorage.removeItem('logoutMessage');
        toast(message);
    }
}

/* Початкове завантаження сайту */
async function initializePage() {
    /* Перевірка поточного PHP-сеансу */
    await loadSession();

    /* Перевірка доступу до каталогу та товарів */
    if (['catalog', 'product'].includes(currentPage) && !isLoggedIn()) {
        showPage('login');
        return;
    }

    /* Перевірка доступу до адмінпанелі */
    if (currentPage === 'admin' && !isAdmin()) {
        showPage('home');
        return;
    }

    /* Оновлення інтерфейсу */
    updateUserInterface();
    updateNavigation();

    /* Початкові дані для гостя */
    if (!isLoggedIn()) {
        favorites = [];
        cart = [];
        favoritesLoaded = false;
        updateBadges();
        showLogoutMessage();
        return;
    }

    /* Незалежне завантаження кошика та обраного */
    const cartPromise = initializeCart();

    if (typeof initialCartLoad !== 'undefined') {
        initialCartLoad = cartPromise;
    }

    const favoritesPromise = initializeFavorites();

    if (currentPage === 'product') {
        /* Завантаження окремої картки товару */
        const [productsLoaded] = await Promise.all([
            loadProducts(),
            favoritesPromise
        ]);

        if (!productsLoaded) {
            setProductState('error', 'Не вдалося завантажити товар. Оновіть сторінку.');
            return;
        }

        /* Отримання ідентифікатора та перевірка товару */
        const id = Number(params.get('id'));

        if (!byId(id)) {
            setProductState('error', 'Товар не знайдено');
            return;
        }

        renderProduct(id);
        setProductState('ready');
    } else if (currentPage === 'admin') {
        /* Завантаження адміністративної панелі */
        const [categoriesLoaded, productsLoaded] = await Promise.all([
            loadCategories(),
            loadProducts(),
            favoritesPromise,
            cartPromise
        ]);

        if (!categoriesLoaded) toast('Не вдалося завантажити категорії');

        if (!productsLoaded) {
            toast('Не вдалося завантажити товари');
            return;
        }

        renderAdminProducts();
    } else if (currentPage === 'catalog') {
        /* Завантаження каталогу */
        const [categoriesLoaded, productsLoaded] = await Promise.all([
            loadCategories(),
            loadProducts(),
            favoritesPromise
        ]);

        if (!categoriesLoaded) toast('Не вдалося завантажити категорії');

        if (!productsLoaded) {
            setCatalogState('error', 'Не вдалося завантажити товари. Оновіть сторінку.');
            return;
        }

        populateCategoryFilter();

        /* Отримання вибраної категорії */
        const category = params.get('category');

        if (category && categoryFilter) {
            categoryFilter.value = category === 'all' ? '' : category;
        }

        /* Перевірка режиму обраного */
        if (params.get('fav') === '1') {
            setFavOnly(true);
        } else {
            filterProducts();
        }

        setCatalogState('ready');
    }

    /* Завершення завантаження кошика та обраного */
    await Promise.all([favoritesPromise, cartPromise]);
    updateBadges();
    showLogoutMessage();
}

/* Запуск сайту */
initializePage().catch(error => {
    console.error('Помилка ініціалізації:', error);

    if (currentPage === 'catalog') {
        setCatalogState('error', 'Не вдалося завантажити товари. Оновіть сторінку.');
    } else if (currentPage === 'product') {
        setProductState('error', 'Не вдалося завантажити товар. Оновіть сторінку.');
    } else {
        toast('Не вдалося завантажити сторінку');
    }
});