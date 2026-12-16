/* Завантаження обраних товарів */
let favorites = store.get('fav', []);

/* Перехід до списку обраних товарів */
$('#favLink')?.addEventListener('click', (event) => {

    event.preventDefault();

    if (!requireLogin()) return;

    showPage('catalog', '?favorites=1');
});

/* Додавання та видалення товарів з обраного */
function toggleFav(id) {

    if (!requireLogin()) return;

    const index = favorites.indexOf(id);

    /* Додавання товару */
    if (index === -1) {

        favorites.push(id);

        toast('Товар додано до обраного');

    } else {

        /* Видалення товару */
        favorites.splice(index, 1);

        toast('Товар видалено з обраного');
    }

    /* Збереження змін */
    store.set('fav', favorites);

    /* Оновлення лічильників */
    updateBadges();

    /* Оновлення списків товарів */
    refreshLists();

    /* Оновлення іконки на сторінці товару */
    if (currentProduct) {
        updateHeart();
    }
}