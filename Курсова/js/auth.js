/* Завантаження зареєстрованих користувачів */
let users = store.get('renardUsers', []);

/* Створення облікового запису адміністратора */
if (!users.some(user => user.email === 'admin@renard.ua')) {

    users.push({
        name: 'Адміністратор',
        email: 'admin@renard.ua',
        password: 'admin123',
        role: 'admin'
    });

    store.set('renardUsers', users);
}

/* Отримання поточного користувача */
let currentUser = store.get('renardCurrentUser', null);

/* Перевірка авторизації */
function isLoggedIn() {
    return currentUser !== null;
}

/* Перевірка ролі адміністратора */
function isAdmin() {
    return currentUser?.role === 'admin';
}

/* Обмеження доступу неавторизованих користувачів */
function requireLogin() {

    if (!isLoggedIn()) {
        showPage('login');
        return false;
    }

    return true;
}

/* Отримання форм авторизації та реєстрації */
const loginForm = $('#loginForm');
const registerForm = $('#registerForm');

/* Перемикання між формами */
function switchTab(isLogin) {

    loginForm.classList.toggle('hidden', !isLogin);
    registerForm.classList.toggle('hidden', isLogin);

    $('#tabLogin').classList.toggle('active', isLogin);
    $('#tabRegister').classList.toggle('active', !isLogin);
}

$('#tabLogin')?.addEventListener('click', () => {
    switchTab(true);
});

$('#tabRegister')?.addEventListener('click', () => {
    switchTab(false);
});

/* Перевірка електронної пошти */
function isEmailValid(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/* Вхід до облікового запису */
loginForm?.addEventListener('submit', (event) => {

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

/* Реєстрація нового користувача */
registerForm?.addEventListener('submit', (event) => {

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

    users.push({
        name,
        email,
        password,
        role: 'user'
    });

    store.set('renardUsers', users);

    registerForm.reset();
    error.textContent = '';

    $('#loginEmail').value = email;

    switchTab(true);

    toast('Реєстрація успішна');
});

/* Вхід та вихід через іконку профілю */
$('#profileLink')?.addEventListener('click', (event) => {

    event.preventDefault();

    if (isLoggedIn()) {

        currentUser = null;

        localStorage.removeItem('renardCurrentUser');

        /* Збереження повідомлення про вихід */
        sessionStorage.setItem(
            'logoutMessage',
            'Ви успішно вийшли з профілю'
        );

        showPage('home');

    } else {

        showPage('login');
    }
});

/* Іконка відкритого ока */
const eyeIcon = `
    <svg viewBox="0 0 24 24">
        <path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7z"/>
        <circle cx="12" cy="12" r="3"/>
    </svg>
`;

/* Іконка перекресленого ока */
const eyeOffIcon = `
    <svg viewBox="0 0 24 24">
        <path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7z"/>
        <circle cx="12" cy="12" r="3"/>
        <path d="M3 3l18 18"/>
    </svg>
`;

/* Відображення та приховування пароля */
$$('.toggle-password').forEach(button => {

    button.addEventListener('click', () => {

        const input = document.getElementById(
            button.dataset.target
        );

        if (!input) return;

        if (input.type === 'password') {

            input.type = 'text';

            button.innerHTML = eyeOffIcon;

            button.setAttribute(
                'aria-label', 'Приховати пароль'
            );

        } else {

            input.type = 'password';

            button.innerHTML = eyeIcon;

            button.setAttribute(
                'aria-label', 'Показати пароль'
            );
        }
    });
});