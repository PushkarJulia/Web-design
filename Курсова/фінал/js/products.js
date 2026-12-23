/* Масиви товарів та категорій */
let products = [];
let categories = [];

/* Завантаження категорій із бази даних */
async function loadCategories() {
    const result = await apiRequest('categories.php');

    if (!result.success) {
        console.error(result.message);
        return false;
    }

    categories = result.categories.map(category => ({
        id: Number(category.id),
        name: category.name
    }));
    return true;
}

/* Завантаження товарів із бази даних */
async function loadProducts() {
    const result = await apiRequest('products.php');

    if (!result.success) {
        console.error(result.message);
        return false;
    }

    products = result.products;
    return true;
}

/* Пошук товару за ідентифікатором */
function byId(id) {
    return products.find(product => product.id === Number(id));
}