/* Адреса серверної частини */
const API_URL = 'api/';

/* Максимальний час очікування відповіді (мс) */
const API_TIMEOUT = 15000;

/* Надсилання запитів до PHP */
async function apiRequest(endpoint, method = 'GET', data = null) {
    /* Керування часом виконання запиту */
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), API_TIMEOUT);

    /* Налаштування запиту */
    const options = {
        method,
        credentials: 'same-origin',
        cache: 'no-store',
        signal: controller.signal,
        headers: { 'Accept': 'application/json' }
    };

    /* Додавання JSON-даних */
    if (data !== null) {
        options.headers['Content-Type'] = 'application/json';
        options.body = JSON.stringify(data);
    }

    try {
        /* Надсилання запиту */
        const response = await fetch(API_URL + endpoint, options);
        let result;

        /* Перевірка формату відповіді */
        try {
            result = await response.json();
        } catch (error) {
            if (controller.signal.aborted) {
                throw error;
            }
            return {
                success: false,
                message: response.status === 404 ? 'Серверний модуль не знайдено' : 'Некоректна відповідь сервера'
            };
        }

        /* Перевірка структури відповіді */
        if (!result || typeof result !== 'object' || typeof result.success !== 'boolean') {
            return { success: false, message: 'Некоректні дані від сервера' };
        }

        /* Обробка HTTP-помилок */
        if (!response.ok) {
            return {
                success: false,
                message: result.message || 'Помилка сервера',
                status: response.status
            };
        }

        /* Повернення отриманих даних */
        return result;
    } catch (error) {
        console.error('Помилка API:', error);

        /* Перевищення часу очікування */
        if (controller.signal.aborted) {
            return {
                success: false,
                message: method.toUpperCase() === 'GET' ? 'Сервер не відповідає. Спробуйте ще раз.' : 'Немає відповіді сервера. Перевірте результат операції перед повторенням.'
            };
        }

        /* Помилка з'єднання */
        return { success: false, message: 'Помилка з’єднання із сервером' };
    } finally {
        clearTimeout(timer);
    }
}