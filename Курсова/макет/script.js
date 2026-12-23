/* Послідовне підключення JavaScript-файлів */
const baseURL = new URL('.', document.currentScript.src);

async function loadScripts() {
    const files = [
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

    for (const file of files) {
        await new Promise((resolve, reject) => {
            const script = document.createElement('script');

            script.src = new URL(file, baseURL).href;
            script.onload = resolve;

            script.onerror = () => reject(
                new Error('Не вдалося завантажити ' + file)
            );

            document.head.appendChild(script);
        });
    }
}

loadScripts().catch(error => console.error(error));