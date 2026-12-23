/* Допоміжні функції для роботи з HTML-елементами */
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

/* Робота з локальним сховищем */
const store = {
    get(key, fallback) {
        try {
            return JSON.parse(localStorage.getItem(key)) ?? fallback;
        } catch (e) {
            return fallback;
        }
    },

    set(key, value) {
        localStorage.setItem(key, JSON.stringify(value));
    }
};

/* Налаштування сповіщень */
let toastTimer;

function toast(text) {
    const element = $('#toast');

    element.textContent = text;
    element.classList.add('show');

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {
        element.classList.remove('show');
    }, 2200);
}

/* Екранування тексту перед вставленням у HTML */
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    })[char]);
}

/* SVG-іконка серця */
const HEART = `
    <svg viewBox="0 0 24 24">
        <path d="M12 21C4 14 2 11 2 8a5 5 0 0 1 10-1 5 5 0 0 1 10 1c0 3-2 6-10 13z"/>
    </svg>
`;

/* Адреси сторінок сайту */
const pageFiles = {
    home: 'index.html',
    login: 'login.html',
    catalog: 'catalog.html',
    product: 'product.html',
    admin: 'admin.html'
};

/* Визначення поточної сторінки */
const currentPage = document.body.dataset.currentPage;

/* Отримання параметрів адресного рядка */
const params = new URLSearchParams(location.search);

/* Перехід між сторінками */
function showPage(name, query = '') {

    if (['catalog', 'product'].includes(name) && !isLoggedIn()) {
        name = 'login';
        query = '';
    }

    if (name === 'admin' && !isAdmin()) {
        name = 'home';
        query = '';
    }

    location.href = pageFiles[name] + query;
}

/* Оновлення інтерфейсу користувача */
function updateUserInterface() {

    $('#adminLink').classList.toggle('hidden', !isAdmin());

    $('#profileLink').title = isLoggedIn()
        ? 'Вийти з акаунта'
        : 'Увійти';
}

/* Оновлення лічильників */
function updateBadges() {

    const favNumber = favorites.length;

    const cartNumber = cart.reduce(
        (sum, item) => sum + item.qty, 0
    );

    $('#favCount').textContent = favNumber;

    $('#favCount').classList.toggle(
        'hidden', favNumber === 0
    );

    $('#cartCount').textContent = cartNumber;

    $('#cartCount').classList.toggle(
        'hidden', cartNumber === 0
    );
}