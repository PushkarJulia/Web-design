/* Початкове відображення кнопки адміністратора */
const initialAdminLink = document.getElementById('adminLink');

if (initialAdminLink) {
    const showAdmin =
        sessionStorage.getItem('renardRole') === 'admin';

    initialAdminLink.hidden = !showAdmin;

    initialAdminLink.classList.toggle('hidden', !showAdmin);

    initialAdminLink.style.display =
        showAdmin ? '' : 'none';
}

/* Шлях до JavaScript-модулів */
const scriptPath = document.currentScript.src;

/* Версія JavaScript-файлів */
const version = 2;

/* Перелік модулів */
const scripts = [
    'js/api.js',
    'js/common.js',
    'js/products.js',
    'js/auth.js',
    'js/home.js',
    'js/catalog.js',
    'js/favorites.js',
    'js/product.js',
    'js/cart.js',
    'js/admin.js',
    'js/app.js'
];

/* Паралельне завантаження модулів */
function loadScripts() {
    return Promise.all(
        scripts.map(file => new Promise((resolve, reject) => {

            const script = document.createElement('script');

            /* Збереження порядку виконання */
            script.async = false;

            script.src =
                new URL(file, scriptPath).href + '?v=' + version;

            script.onload = resolve;

            script.onerror = () => reject(new Error(file));

            document.body.appendChild(script);
        }))
    );
}

/* Запуск завантаження */
loadScripts().catch(error => {
    console.error('Помилка завантаження модуля:', error);
});