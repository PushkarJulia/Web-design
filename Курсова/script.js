/* допоміжні функції для роботи з HTML-елементами */
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

/* робота з локальним сховищем */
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

/* налаштування сповіщень */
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

/* екранування тексту перед вставленням у HTML */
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

/* дані товарів магазину */
const PRODUCTS_KEY = 'renardProducts_v2';

const defaultProducts = [
    { id: 1, name: 'Куртка демісезонна', category: 'Куртки', price: 2300, image: 'https://i.pinimg.com/736x/6e/cb/a9/6ecba962ce50131e1dabb5ef4adfe3fa.jpg', sizes: ['S', 'M', 'L', 'XL'], desc: 'Легка куртка підходить для весни та осені' },
    { id: 2, name: 'Худі базове', category: 'Худі', price: 1300, image: 'https://i.pinimg.com/736x/5f/64/22/5f64228e59501fd295ef8ad330be8975.jpg', sizes: ['S', 'M', 'L'], desc: 'Тепле худі з капюшоном' },
    { id: 3, name: 'Светр оверсайз', category: 'Светри', price: 1690, image: 'https://i.pinimg.com/1200x/9b/a7/18/9ba7181fb8bb511fa47430744f6dc9d2.jpg', sizes: ['S', 'M', 'L', 'XL'], desc: 'М’який светр вільного крою' },
    { id: 4, name: 'Лонгслів у рубчик', category: 'Лонгсліви', price: 650, image: 'https://i.pinimg.com/736x/18/e5/14/18e5141013535b553deb03874536ce5c.jpg', sizes: ['XS', 'S', 'M'], desc: 'Облягаючий лонгслів з еластичного трикотажу' },
    { id: 5, name: 'Футболка біла', category: 'Футболки', price: 450, image: 'https://i.pinimg.com/736x/3e/11/58/3e1158be3b93cd2f42988101c47a4b48.jpg', sizes: ['S', 'M', 'L', 'XL'], desc: 'Футболка з принтом' },
    { id: 6, name: 'Плаття літнє', category: 'Сукні', price: 1200, image: 'https://i.pinimg.com/1200x/62/3a/58/623a585d1ccc32d05da7de7aacd615a4.jpg', sizes: ['XS', 'S', 'M', 'L'], desc: 'Легке плаття з натурального льону' },
    { id: 7, name: 'Спідниця міні', category: 'Спідниці', price: 790, image: 'https://i.pinimg.com/1200x/4a/48/c1/4a48c11001e696916a76f4ca6723726a.jpg', sizes: ['S', 'M', 'L'], desc: 'Спідниця-міні з шортикам' },
    { id: 8, name: 'Брюки класичні', category: 'Брюки', price: 1100, image: 'https://i.pinimg.com/1200x/9c/51/1f/9c511f4358d7ce9ad3b515f2c8f0ac0a.jpg', sizes: ['M', 'L', 'XL'], desc: 'Класичні брюки прямого крою' },
    { id: 9, name: 'Джинси прямі', category: 'Джинси', price: 1400, image: 'https://i.pinimg.com/1200x/93/65/b9/9365b9ccd8136cba3cc0a53a2a831ec9.jpg', sizes: ['S', 'M', 'L', 'XL'], desc: 'Джинси baggy щільний деним, висока посадка' },
    { id: 10, name: 'Ботинки міські', category: 'Взуття', price: 2100, image: 'https://i.pinimg.com/736x/8b/e5/78/8be578bf74cc71d983bb3aa34ed4dbad.jpg', sizes: ['38', '39', '40', '41'], desc: 'Зручні ботинки на товстій підошві' },
    { id: 11, name: 'Шарф вовняний', category: 'Аксесуари', price: 450, image: 'https://i.pinimg.com/736x/f1/8b/fc/f18bfc1e542a554ffecd8786b3647bea.jpg', sizes: ['One size'], desc: 'Теплий шарф з м’якої вовни' },
    { id: 12, name: 'Пальто весняне', category: 'Нова колекція', price: 3200, image: 'https://i.pinimg.com/736x/ca/1d/1d/ca1d1d51440c2fc91c290a188dee8a99.jpg', sizes: ['S', 'M', 'L'], desc: 'Тепле пальто прямого силуету' }
];

/* завантаження товарів */
let products = store.get(PRODUCTS_KEY, null);

if (!products) {
    products = defaultProducts;
    store.set(PRODUCTS_KEY, products);
}

/* пошук товару за ID */
const byId = (id) => products.find(product => product.id === Number(id));

/* робота з користувачами */
let users = store.get('renardUsers', []);

if (!users.some(user => user.email === 'admin@renard.ua')) {
    users.push({
        name: 'Адміністратор',
        email: 'admin@renard.ua',
        password: 'admin123',
        role: 'admin'
    });

    store.set('renardUsers', users);
}

/* авторизація користувача */
let currentUser = store.get('renardCurrentUser', null);

function isLoggedIn() {
    return currentUser !== null;
}

function isAdmin() {
    return currentUser?.role === 'admin';
}

function requireLogin() {
    if (!isLoggedIn()) {
        showPage('login');
        return false;
    }

    return true;
}

/* перемикання між сторінками */
function showPage(name) {
    if (['catalog', 'product'].includes(name) && !requireLogin()) {
        return;
    }

    if (name === 'admin' && !isAdmin()) {
        showPage('home');
        return;
    }

    $$('.page').forEach(page => page.classList.remove('active'));

    const page = $('#page-' + name);

    if (page) {
        page.classList.add('active');
    }

    const menuName = name === 'product' ? 'catalog' : name;

    $$('.nav-link[data-page]').forEach(link => {
        link.classList.toggle('active', link.dataset.page === menuName);
    });

    closeCart();
    window.scrollTo(0, 0);
    updateUserInterface();
}

/* оновлення інтерфейсу користувача */
function updateUserInterface() {
    $('#adminLink').classList.toggle('hidden', !isAdmin());
    $('#profileLink').title = isLoggedIn() ? 'Вийти з акаунта' : 'Увійти';
}

/* налаштування слайдера */
const slides = $$('.slide');
let currentSlide = 0;

function showSlide(number) {
    currentSlide = (number + slides.length) % slides.length;

    slides.forEach((slide, index) => {
        slide.classList.toggle('active', index === currentSlide);
    });
}

$('#prev').addEventListener('click', () => {
    showSlide(currentSlide - 1);
});

$('#next').addEventListener('click', () => {
    showSlide(currentSlide + 1);
});

/* перемикання форм входу та реєстрації */
const loginForm = $('#loginForm');
const registerForm = $('#registerForm');

function switchTab(isLogin) {
    loginForm.classList.toggle('hidden', !isLogin);
    registerForm.classList.toggle('hidden', isLogin);

    $('#tabLogin').classList.toggle('active', isLogin);
    $('#tabRegister').classList.toggle('active', !isLogin);
}

$('#tabLogin').addEventListener('click', () => switchTab(true));
$('#tabRegister').addEventListener('click', () => switchTab(false));

/* перевірка електронної пошти */
function isEmailValid(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/* вхід до акаунта */
loginForm.addEventListener('submit', (event) => {
    event.preventDefault();

    const email = $('#loginEmail').value.trim().toLowerCase();
    const password = $('#loginPass').value;
    const error = $('#loginError');

    if (!isEmailValid(email)) {
        error.textContent = 'Введіть коректний email';
        return;
    }

    if (!password) {
        error.textContent = 'Введіть пароль';
        return;
    }

    const user = users.find(item =>
        item.email === email && item.password === password
    );

    if (!user) {
        error.textContent = 'Неправильний email або пароль';
        return;
    }

    currentUser = {
        name: user.name,
        email: user.email,
        role: user.role
    };

    store.set('renardCurrentUser', currentUser);

    error.textContent = '';
    loginForm.reset();

    showPage(user.role === 'admin' ? 'admin' : 'catalog');
});

/* реєстрація нового користувача */
registerForm.addEventListener('submit', (event) => {
    event.preventDefault();

    const name = $('#regName').value.trim();
    const email = $('#regEmail').value.trim().toLowerCase();
    const password = $('#regPass').value;
    const password2 = $('#regPass2').value;
    const error = $('#registerError');

    if (name.length < 2) {
        error.textContent = "Ім'я має містити мінімум 2 символи";
        return;
    }

    if (!isEmailValid(email)) {
        error.textContent = 'Введіть коректний email';
        return;
    }

    if (password.length < 6) {
        error.textContent = 'Пароль має містити мінімум 6 символів';
        return;
    }

    if (password !== password2) {
        error.textContent = 'Паролі не співпадають';
        return;
    }

    if (users.some(user => user.email === email)) {
        error.textContent = 'Користувач із таким email вже існує';
        return;
    }

    users.push({ name, email, password, role: 'user' });

    store.set('renardUsers', users);

    registerForm.reset();
    error.textContent = '';

    $('#loginEmail').value = email;

    switchTab(true);
});

/* вихід з акаунта */
$('#profileLink').addEventListener('click', (event) => {
    event.preventDefault();

    if (isLoggedIn()) {
        currentUser = null;
        localStorage.removeItem('renardCurrentUser');

        toast('Ви вийшли з акаунта');
        showPage('home');
    } else {
        showPage('login');
    }
});

/* обране та кошик */
let favorites = store.get('fav', []);
let cart = store.get('cart', []);

let currentProduct = null;
let selectedSize = '';
let favOnly = false;

const productList = $('#productList');
const searchInput = $('#searchInput');
const categoryFilter = $('#categoryFilter');
const sortSelect = $('#sortSelect');
const favOnlyBtn = $('#favOnlyBtn');
const emptyMsg = $('#emptyMsg');

/* створення картки товару */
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

/* відображення товарів у каталозі */
function renderProducts(list) {
    productList.innerHTML = list.map(cardHTML).join('');
}

/* сортування товарів */
const sorters = {
    asc: (a, b) => a.price - b.price,
    desc: (a, b) => b.price - a.price,
    name: (a, b) => a.name.localeCompare(b.name, 'uk')
};

/* пошук і фільтрація товарів */
function filterProducts() {
    const text = searchInput.value.trim().toLowerCase();
    const category = categoryFilter.value;
    const sort = sortSelect.value;

    let result = products.filter(product =>
        product.name.toLowerCase().includes(text) &&
        (category === 'all' || product.category === category) &&
        (!favOnly || favorites.includes(product.id))
    );

    if (sorters[sort]) {
        result.sort(sorters[sort]);
    }

    renderProducts(result);

    emptyMsg.classList.toggle('hidden', result.length > 0);
}

searchInput.addEventListener('input', filterProducts);
categoryFilter.addEventListener('change', filterProducts);
sortSelect.addEventListener('change', filterProducts);

/* фільтр обраних товарів */
function setFavOnly(value) {
    favOnly = value;

    favOnlyBtn.classList.toggle('active', favOnly);

    favOnlyBtn.innerHTML = (favOnly ? '&#9829;' : '&#9825;') + ' Обране';
}

favOnlyBtn.addEventListener('click', () => {
    if (!requireLogin()) return;

    setFavOnly(!favOnly);
    filterProducts();
});

/* відкриття категорії */
function openCategory(category) {
    if (!requireLogin()) return;

    searchInput.value = '';
    categoryFilter.value = category;
    setFavOnly(false);

    filterProducts();
    showPage('catalog');
}

/* відкриття обраних товарів */
$('#favLink').addEventListener('click', (event) => {
    event.preventDefault();

    if (!requireLogin()) return;

    setFavOnly(true);
    filterProducts();
    showPage('catalog');
});

/* оновлення лічильників */
function updateBadges() {
    const favNumber = favorites.length;
    const cartNumber = cart.reduce((sum, item) => sum + item.qty, 0);

    $('#favCount').textContent = favNumber;
    $('#favCount').classList.toggle('hidden', favNumber === 0);

    $('#cartCount').textContent = cartNumber;
    $('#cartCount').classList.toggle('hidden', cartNumber === 0);
}

/* додавання та видалення товарів з обраного */
function toggleFav(id) {
    if (!requireLogin()) return;

    const index = favorites.indexOf(id);

    if (index === -1) {
        favorites.push(id);
    } else {
        favorites.splice(index, 1);
    }

    store.set('fav', favorites);

    updateBadges();
    refreshLists();

    if (currentProduct) {
        updateHeart();
    }
}

/* оновлення списків товарів */
function refreshLists() {
    filterProducts();
    renderAdminProducts();
}

/* сторінка окремого товару */
const sizesBox = $('#sizes');
const favBtn = $('#favBtn');

function openProduct(id) {
    if (!requireLogin()) return;

    currentProduct = byId(id);

    if (!currentProduct) return;

    $('#productImg').src = currentProduct.image;
    $('#productImg').alt = currentProduct.name;

    $('#productCat').textContent = currentProduct.category;
    $('#productName').textContent = currentProduct.name;
    $('#productPrice').textContent = currentProduct.price + ' грн';
    $('#productDesc').textContent = currentProduct.desc;

    sizesBox.innerHTML = currentProduct.sizes.map((size, index) => `
        <button class="size ${index === 0 ? 'active' : ''}">
            ${escapeHTML(size)}
        </button>
    `).join('');

    selectedSize = currentProduct.sizes[0];

    updateHeart();
    showPage('product');
}

/* оновлення іконки обраного */
function updateHeart() {
    favBtn.classList.toggle(
        'active',
        favorites.includes(currentProduct.id)
    );
}

/* вибір розміру товару */
sizesBox.addEventListener('click', (event) => {
    if (!event.target.classList.contains('size')) return;

    $$('.size').forEach(button => button.classList.remove('active'));

    event.target.classList.add('active');
    selectedSize = event.target.textContent.trim();
});

favBtn.addEventListener('click', () => {
    if (currentProduct) {
        toggleFav(currentProduct.id);
    }
});

$('#backToCatalog').addEventListener('click', (event) => {
    event.preventDefault();
    showPage('catalog');
});

$('#addToCart').addEventListener('click', () => {
    if (!currentProduct || !selectedSize) return;

    addToCart(currentProduct.id, selectedSize);
});

/* керування кошиком */
const cartEl = $('#cart');
const overlay = $('#overlay');

function openCart() {
    if (!requireLogin()) return;

    renderCart();

    cartEl.classList.add('show');
    overlay.classList.add('show');
}

function closeCart() {
    cartEl.classList.remove('show');
    overlay.classList.remove('show');
}

/* додавання товару до кошика */
function addToCart(id, size) {
    const item = cart.find(item =>
        item.id === id && item.size === size
    );

    if (item) {
        item.qty++;
    } else {
        cart.push({
            id: id,
            size: size,
            qty: 1
        });
    }

    saveCart();
}

/* збереження кошика */
function saveCart() {
    store.set('cart', cart);

    updateBadges();
    renderCart();
}

/* відображення товарів у кошику */
function renderCart() {
    const box = $('#cartItems');

    if (!cart.length) {
        box.innerHTML = '<p class="cart-empty">Кошик порожній</p>';
    } else {
        box.innerHTML = cart.map((item, index) => {
            const product = byId(item.id);

            if (!product) return '';

            return `
                <div class="cart-item">
                    <img referrerpolicy="no-referrer" src="${escapeHTML(product.image)}" alt="">

                    <div>
                        <h4>${escapeHTML(product.name)}</h4>
                        <small>Розмір: ${escapeHTML(item.size)}</small>

                        <div class="qty">
                            <button data-i="${index}" data-q="-1">−</button>
                            <span>${item.qty}</span>
                            <button data-i="${index}" data-q="1">+</button>
                        </div>
                    </div>

                    <div class="cart-price">
                        ${product.price * item.qty} грн

                        <button class="rm"
                                data-rm="${index}"
                                aria-label="Видалити">
                            &times;
                        </button>
                    </div>
                </div>
            `;
        }).join('');
    }

    const total = cart.reduce((sum, item) => {
        const product = byId(item.id);
        return sum + (product ? product.price * item.qty : 0);
    }, 0);

    $('#cartTotal').textContent = total + ' грн';
}

/* зміна кількості та видалення товарів із кошика */
$('#cartItems').addEventListener('click', (event) => {
    const quantityButton = event.target.closest('[data-q]');
    const removeButton = event.target.closest('[data-rm]');

    if (quantityButton) {
        const index = Number(quantityButton.dataset.i);

        cart[index].qty += Number(quantityButton.dataset.q);

        if (cart[index].qty < 1) {
            cart.splice(index, 1);
        }

        saveCart();
    }

    if (removeButton) {
        cart.splice(Number(removeButton.dataset.rm), 1);
        saveCart();
    }
});

$('#cartLink').addEventListener('click', (event) => {
    event.preventDefault();
    openCart();
});

$('#cartClose').addEventListener('click', closeCart);
overlay.addEventListener('click', closeCart);

document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
        closeCart();
    }
});

/* оформлення замовлення */
$('#checkout').addEventListener('click', () => {
    if (!cart.length) return;

    cart = [];
    saveCart();

    closeCart();
});

/* керування товарами в адмінпанелі */
const productForm = $('#productForm');

/* додавання та редагування товарів */
productForm.addEventListener('submit', (event) => {
    event.preventDefault();

    if (!isAdmin()) return;

    const id = $('#editProductId').value;
    const name = $('#adminName').value.trim();
    const category = $('#adminCategory').value;
    const price = Number($('#adminPrice').value);
    const image = $('#adminImage').value.trim();
    const desc = $('#adminDescription').value.trim();

    const sizes = $('#adminSizes').value
        .split(',')
        .map(size => size.trim())
        .filter(size => size.length > 0);

    const error = $('#adminError');

    if (name.length < 2) {
        error.textContent = 'Назва має містити мінімум 2 символи';
        return;
    }

    if (!price || price <= 0) {
        error.textContent = 'Введіть коректну ціну';
        return;
    }

    if (!image) {
        error.textContent = 'Вкажіть шлях до зображення';
        return;
    }

    if (!sizes.length) {
        sizes.push('One size');
    }

    const productData = {
        id: id ? Number(id) : Date.now(),
        name,
        category,
        price,
        image,
        desc,
        sizes
    };

    if (id) {
        products = products.map(product =>
            product.id === Number(id) ? productData : product
        );
    } else {
        products.push(productData);
    }

    store.set(PRODUCTS_KEY, products);

    productForm.reset();
    resetAdminForm();
    refreshLists();
});

/* очищення форми адміністратора */
function resetAdminForm() {
    $('#editProductId').value = '';
    $('#adminFormTitle').textContent = 'Додати товар';
    $('#saveProductBtn').textContent = 'Зберегти товар';
    $('#cancelEdit').classList.add('hidden');
    $('#adminError').textContent = '';
}

$('#cancelEdit').addEventListener('click', () => {
    productForm.reset();
    resetAdminForm();
});

/* відображення товарів в адмінпанелі */
function renderAdminProducts() {
    const container = $('#adminProducts');

    if (!container) return;

    container.innerHTML = products.map(product => `
        <div class="admin-item">
            <img referrerpolicy="no-referrer" src="${escapeHTML(product.image)}" alt="">

            <div class="admin-item-info">
                <h3>${escapeHTML(product.name)}</h3>
                <p>${escapeHTML(product.category)}</p>
                <p>${product.price} грн</p>
            </div>

            <div class="admin-actions">
                <button data-edit="${product.id}">Редагувати</button>
                <button data-delete="${product.id}">Видалити</button>
            </div>
        </div>
    `).join('');
}

/* редагування та видалення товарів */
$('#adminProducts').addEventListener('click', (event) => {
    const editButton = event.target.closest('[data-edit]');
    const deleteButton = event.target.closest('[data-delete]');

    if (!isAdmin()) return;

    if (editButton) {
        const product = byId(editButton.dataset.edit);

        if (!product) return;

        $('#editProductId').value = product.id;
        $('#adminName').value = product.name;
        $('#adminCategory').value = product.category;
        $('#adminPrice').value = product.price;
        $('#adminImage').value = product.image;
        $('#adminDescription').value = product.desc;
        $('#adminSizes').value = product.sizes.join(', ');

        $('#adminFormTitle').textContent = 'Редагувати товар';
        $('#saveProductBtn').textContent = 'Зберегти зміни';
        $('#cancelEdit').classList.remove('hidden');

        window.scrollTo(0, 0);
    }

    if (deleteButton) {
        const id = Number(deleteButton.dataset.delete);

        if (!confirm('Видалити цей товар?')) return;

        products = products.filter(product => product.id !== id);
        favorites = favorites.filter(favId => favId !== id);
        cart = cart.filter(item => item.id !== id);

        store.set(PRODUCTS_KEY, products);
        store.set('fav', favorites);
        store.set('cart', cart);

        updateBadges();
        refreshLists();
    }
});

/* обробка кліків по елементах сайту */
document.addEventListener('click', (event) => {
    const target = event.target;

    const fav = target.closest('[data-fav]');

    if (fav) {
        toggleFav(Number(fav.dataset.fav));
        return;
    }

    const link = target.closest('[data-page]');

    if (link) {
        event.preventDefault();
        showPage(link.dataset.page);
        return;
    }

    const card = target.closest('.card');

    if (card) {
        openProduct(Number(card.dataset.id));
        return;
    }

    const category = target.closest('[data-category]');

    if (category) {
        event.preventDefault();
        openCategory(category.dataset.category);
    }
});

/* початкове завантаження сайту */
renderProducts(products);
renderAdminProducts();
updateBadges();
renderCart();
updateUserInterface();
