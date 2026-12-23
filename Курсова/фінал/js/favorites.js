/* Масив обраних товарів */
let favorites = [];

/* Стан завантаження обраного */
let favoritesLoaded = false;

/* Захист від повторних натискань */
let favoritesBusy = false;

/* Завантаження обраних товарів із бази даних */
async function loadFavorites() {
    if (!isLoggedIn()) {
        favorites = [];
        favoritesLoaded = false;
        return false;
    }

    const result = await apiRequest('favorites.php');

    if (!result.success || !Array.isArray(result.favorites)) {
        console.error('Помилка завантаження обраного', result.message);
        return false;
    }

    favorites = result.favorites.map(Number);
    favoritesLoaded = true;
    return true;
}

/* Додавання та видалення товарів з обраного */
async function toggleFav(id) {
    if (!requireLogin() || favoritesBusy) return;

    id = Number(id);
    favoritesBusy = true;

    try {
        /* Перевірка завантаження обраного */
        if (!favoritesLoaded && !(await loadFavorites())) {
            toast('Не вдалося завантажити обране');
            return;
        }

        /* Визначення необхідної операції */
        const action = favorites.includes(id) ? 'remove' : 'add';

        /* Надсилання запиту до PHP */
        const result = await apiRequest('favorites.php', 'POST', {
            product_id: id,
            action
        });

        /* Перевірка відповіді сервера */
        if (!result.success || !Array.isArray(result.favorites)) {
            toast(result.message || 'Помилка роботи з обраним');
            return;
        }

        /* Оновлення масиву обраних товарів */
        favorites = result.favorites.map(Number);

        /* Оновлення лічильників і списків товарів */
        updateBadges();
        refreshLists();

        /* Оновлення іконки на сторінці товару */
        if (currentProduct) updateHeart();

        /* Повідомлення користувачу */
        toast(result.message);
    } finally {
        favoritesBusy = false;
    }
}