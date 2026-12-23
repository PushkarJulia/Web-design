/* Поточний авторизований користувач */
let currentUser = null;

/* Перевірка поточного сеансу */
async function loadSession() {
    const result = await apiRequest('session.php');
    currentUser = result.success && result.loggedIn ? result.user : null;
    sessionStorage.setItem('renardRole', currentUser ? currentUser.role : 'guest');
    return currentUser;
}

/* Перевірка авторизації */
function isLoggedIn() {
    return currentUser !== null;
}

/* Перевірка ролі адміністратора */
function isAdmin() {
    return currentUser?.role === 'admin';
}

/* Перевірка доступу */
function requireLogin() {
    if (!isLoggedIn()) {
        showPage('login');
        return false;
    }
    return true;
}

/* Перевірка електронної пошти */
function isEmailValid(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/* Елементи форм */
const loginForm = $('#loginForm');
const registerForm = $('#registerForm');
const tabLogin = $('#tabLogin');
const tabRegister = $('#tabRegister');

/* Перемикання форм */
function switchTab(tab) {
    const login = tab === 'login';

    tabLogin?.classList.toggle('active', login);
    tabRegister?.classList.toggle('active', !login);
    loginForm?.classList.toggle('hidden', !login);
    registerForm?.classList.toggle('hidden', login);

    $('#loginError').textContent = '';
    $('#registerError').textContent = '';
}

tabLogin?.addEventListener('click', () => switchTab('login'));
tabRegister?.addEventListener('click', () => switchTab('register'));

/* Авторизація користувача */
loginForm?.addEventListener('submit', async event => {
    event.preventDefault();

    const email = $('#loginEmail').value.trim();
    const password = $('#loginPass').value;
    const error = $('#loginError');

    error.textContent = '';

    if (!isEmailValid(email)) {
        error.textContent = 'Введіть коректний email';
        return;
    }

    if (!password) {
        error.textContent = 'Введіть пароль';
        return;
    }

    /* Надсилання даних до PHP */
    const result = await apiRequest('login.php', 'POST', { email, password });

    if (!result.success) {
        error.textContent = result.message;
        return;
    }

    /* Збереження поточного користувача */
    currentUser = result.user;
    sessionStorage.setItem('renardRole', currentUser.role);

    /* Перенаправлення відповідно до ролі */
    showPage(isAdmin() ? 'admin' : 'catalog');
});

/* Реєстрація користувача */
registerForm?.addEventListener('submit', async event => {
    event.preventDefault();

    const name = $('#regName').value.trim();
    const email = $('#regEmail').value.trim();
    const password = $('#regPass').value;
    const password2 = $('#regPass2').value;
    const error = $('#registerError');

    error.textContent = '';

    /* Перевірка введених даних */
    if (name.length < 2 || name.length > 100) {
        error.textContent = 'Ім’я має містити від 2 до 100 символів';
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

    /* Обмеження алгоритму хешування: не більше 72 байтів */
    if (new TextEncoder().encode(password).length > 72) {
        error.textContent = 'Пароль має містити мінімум 6 символів і не більше 72 байтів';
        return;
    }

    if (password !== password2) {
        error.textContent = 'Паролі не співпадають';
        return;
    }

    /* Надсилання даних до PHP */
    const result = await apiRequest('register.php', 'POST', {
        name, email, password, password2
    });

    if (!result.success) {
        error.textContent = result.message;
        return;
    }

    /* Перехід до форми входу */
    registerForm.reset();
    switchTab('login');
    $('#loginEmail').value = email;
    toast('Реєстрація успішна! Тепер увійдіть');
});

/* Вхід та вихід із профілю */
$('#profileLink')?.addEventListener('click', async event => {
    event.preventDefault();

    if (!isLoggedIn()) {
        showPage('login');
        return;
    }

    /* Завершення PHP-сеансу */
    const result = await apiRequest('logout.php', 'POST');

    if (!result.success) {
        toast(result.message);
        return;
    }

    currentUser = null;
    sessionStorage.removeItem('renardRole');
    sessionStorage.setItem('logoutMessage', 'Ви успішно вийшли з профілю');
    showPage('home');
});

/* Іконка відкритого ока */
const eyeIcon = `
<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"
     stroke-linecap="round" stroke-linejoin="round">
    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/>
    <circle cx="12" cy="12" r="3"/>
</svg>
`;

/* Іконка закритого ока */
const eyeOffIcon = `
<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"
     stroke-linecap="round" stroke-linejoin="round">
    <path d="M3 3l18 18"/>
    <path d="M10.6 10.7a2 2 0 002.7 2.7"/>
    <path d="M9.9 5.2A10.9 10.9 0 0112 5c6.5 0 10 7 10 7a15 15 0 01-2.1 3.1"/>
    <path d="M6.5 6.5C3.6 8.6 2 12 2 12s3.5 7 10 7a10.7 10.7 0 005.5-1.5"/>
</svg>
`;

/* Показування та приховування пароля */
$$('.toggle-password').forEach(button => {
    button.innerHTML = eyeIcon;

    button.addEventListener('click', () => {
        const input = document.getElementById(button.dataset.target);
        if (!input) return;

        const isPassword = input.type === 'password';
        input.type = isPassword ? 'text' : 'password';
        button.innerHTML = isPassword ? eyeOffIcon : eyeIcon;
        button.setAttribute('aria-label', isPassword ? 'Приховати пароль' : 'Показати пароль');
    });
});