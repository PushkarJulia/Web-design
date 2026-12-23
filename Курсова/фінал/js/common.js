/* Допоміжні функції пошуку елементів */
const $ = selector => document.querySelector(selector);
const $$ = selector => document.querySelectorAll(selector);

/* Спливаючі повідомлення */
let toastTimer;

function toast(message) {
    const element = $('#toast');
    if (!element) return;

    element.textContent = message;
    element.classList.add('show');

    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => element.classList.remove('show'), 2200);
}

/* Безпечне відображення тексту в HTML */
function escapeHTML(value) {
    return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

/* SVG-іконка обраного товару */
const HEART = `
<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"
     fill="none" stroke="currentColor" stroke-width="1.7"
     stroke-linecap="round" stroke-linejoin="round">
    <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/>
</svg>
`;

/* Адреси сторінок */
const pageFiles = {
    home: 'index.html',
    login: 'login.html',
    catalog: 'catalog.html',
    product: 'product.html',
    admin: 'admin.html'
};

/* Поточна сторінка та параметри адреси */
const currentPage = document.body.dataset.currentPage || 'home';
const params = new URLSearchParams(window.location.search);

/* Перехід між сторінками */
function showPage(name, query = '') {
    /* Захист каталогу та сторінки товару */
    if (['catalog', 'product'].includes(name) && !isLoggedIn()) {
        name = 'login';
        query = '';
    }

    /* Захист адміністративної панелі */
    if (name === 'admin' && !isAdmin()) {
        name = 'home';
        query = '';
    }

    if (pageFiles[name]) {
        window.location.href = pageFiles[name] + query;
    }
}

/* Оновлення інтерфейсу користувача */
function updateUserInterface() {
    const adminLink = $('#adminLink');
    const profileLink = $('#profileLink');

    /* Відображення адміністративної панелі */
    if (adminLink) {
        const admin = isAdmin();
        adminLink.hidden = !admin;
        adminLink.classList.toggle('hidden', !admin);
        adminLink.style.display = admin ? '' : 'none';
    }

    /* Оновлення іконки профілю */
    if (profileLink) {
        profileLink.title = isLoggedIn() ? 'Вийти з акаунта' : 'Увійти';
        profileLink.setAttribute('aria-label', profileLink.title);
    }
}

/* Відображення лічильника */
function setBadge(element, count) {
    if (!element) return;

    element.textContent = count;
    element.hidden = count === 0;
    element.classList.toggle('hidden', count === 0);
}

/* Оновлення лічильників кошика та обраного */
function updateBadges() {
    setBadge($('#favCount'), favorites.length);

    const cartCount = cart.reduce((sum, item) => sum + Number(item.qty), 0);
    setBadge($('#cartCount'), cartCount);
}