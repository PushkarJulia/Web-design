/* Обробка кліків по елементах сайту */
document.addEventListener('click', (event) => {

    const target = event.target;

    /* Додавання товару до обраного */
    const fav = target.closest('[data-fav]');

    if (fav) {

        event.preventDefault();

        toggleFav(Number(fav.dataset.fav));

        return;
    }

    /* Перехід між сторінками */
    const link = target.closest('[data-page]');

    if (link) {

        event.preventDefault();

        showPage(link.dataset.page);

        return;
    }

    /* Відкриття картки товару */
    const card = target.closest('.card');

    if (card) {

        openProduct(Number(card.dataset.id));

        return;
    }

    /* Перехід до вибраної категорії */
    const category = target.closest('[data-category]');

    if (category) {

        event.preventDefault();

        openCategory(category.dataset.category);
    }
});

/* Початкове налаштування сторінки */
function initializePage() {

    /* Перевірка доступу до каталогу та товарів */
    if (
        ['catalog', 'product'].includes(currentPage) &&
        !isLoggedIn()
    ) {

        location.replace('login.html');

        return;
    }

    /* Перевірка доступу до адмінпанелі */
    if (currentPage === 'admin' && !isAdmin()) {

        location.replace('index.html');

        return;
    }

    /* Визначення активного пункту меню */
    const menuName = currentPage === 'product'
        ? 'catalog'
        : currentPage;

    /* Виділення активного пункту меню */
    $$('.nav-link[data-page]').forEach(link => {

        link.classList.toggle(
            'active',
            link.dataset.page === menuName
        );

    });

    /* Початкове налаштування каталогу */
    if (currentPage === 'catalog') {

        const category = params.get('category') || 'all';

        /* Встановлення вибраної категорії */
        if (
            [...categoryFilter.options].some(
                option => option.value === category
            )
        ) {

            categoryFilter.value = category;

        }

        /* Встановлення фільтра обраних товарів */
        setFavOnly(params.get('favorites') === '1');

        /* Відображення каталогу */
        filterProducts();
    }

    /* Початкове налаштування сторінки товару */
    if (currentPage === 'product') {

        renderProduct(params.get('id'));
    }

    /* Початкове налаштування адмінпанелі */
    if (currentPage === 'admin') {

        renderAdminProducts();
    }

    /* Оновлення лічильників */
    updateBadges();

    /* Завантаження кошика */
    renderCart();

    /* Оновлення інтерфейсу користувача */
    updateUserInterface();
}

/* Запуск сайту */
initializePage();

/* Відображення повідомлення після виходу з профілю */
const logoutMessage = sessionStorage.getItem('logoutMessage');

if (logoutMessage) {

    toast(logoutMessage);

    sessionStorage.removeItem('logoutMessage');
}