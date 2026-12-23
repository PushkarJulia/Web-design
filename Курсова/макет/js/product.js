/* Ключ локального сховища товарів */
const PRODUCTS_KEY = 'renardProducts_v2';

/* Початковий перелік товарів */
const defaultProducts = [
    {
        id: 1,
        name: 'Куртка демісезонна',
        category: 'Куртки',
        price: 2300,
        image: 'https://i.pinimg.com/736x/6e/cb/a9/6ecba962ce50131e1dabb5ef4adfe3fa.jpg',
        sizes: ['S', 'M', 'L', 'XL'],
        desc: 'Легка куртка підходить для весни та осені'
    },
    {
        id: 2,
        name: 'Худі базове',
        category: 'Худі',
        price: 1300,
        image: 'https://i.pinimg.com/736x/5f/64/22/5f64228e59501fd295ef8ad330be8975.jpg',
        sizes: ['S', 'M', 'L'],
        desc: 'Тепле худі з капюшоном'
    },
    {
        id: 3,
        name: 'Светр оверсайз',
        category: 'Светри',
        price: 1690,
        image: 'https://i.pinimg.com/1200x/9b/a7/18/9ba7181fb8bb511fa47430744f6dc9d2.jpg',
        sizes: ['S', 'M', 'L', 'XL'],
        desc: 'М’який светр вільного крою'
    },
    {
        id: 4,
        name: 'Лонгслів у рубчик',
        category: 'Лонгсліви',
        price: 650,
        image: 'https://i.pinimg.com/736x/18/e5/14/18e5141013535b553deb03874536ce5c.jpg',
        sizes: ['XS', 'S', 'M'],
        desc: 'Облягаючий лонгслів з еластичного трикотажу'
    },
    {
        id: 5,
        name: 'Футболка біла',
        category: 'Футболки',
        price: 450,
        image: 'https://i.pinimg.com/736x/3e/11/58/3e1158be3b93cd2f42988101c47a4b48.jpg',
        sizes: ['S', 'M', 'L', 'XL'],
        desc: 'Футболка з принтом'
    },
    {
        id: 6,
        name: 'Плаття літнє',
        category: 'Сукні',
        price: 1200,
        image: 'https://i.pinimg.com/1200x/62/3a/58/623a585d1ccc32d05da7de7aacd615a4.jpg',
        sizes: ['XS', 'S', 'M', 'L'],
        desc: 'Легке плаття з натурального льону'
    },
    {
        id: 7,
        name: 'Спідниця міні',
        category: 'Спідниці',
        price: 790,
        image: 'https://i.pinimg.com/1200x/4a/48/c1/4a48c11001e696916a76f4ca6723726a.jpg',
        sizes: ['S', 'M', 'L'],
        desc: 'Спідниця-міні з шортикам'
    },
    {
        id: 8,
        name: 'Брюки класичні',
        category: 'Брюки',
        price: 1100,
        image: 'https://i.pinimg.com/1200x/9c/51/1f/9c511f4358d7ce9ad3b515f2c8f0ac0a.jpg',
        sizes: ['M', 'L', 'XL'],
        desc: 'Класичні брюки прямого крою'
    },
    {
        id: 9,
        name: 'Джинси прямі',
        category: 'Джинси',
        price: 1400,
        image: 'https://i.pinimg.com/1200x/93/65/b9/9365b9ccd8136cba3cc0a53a2a831ec9.jpg',
        sizes: ['S', 'M', 'L', 'XL'],
        desc: 'Джинси baggy щільний деним, висока посадка'
    },
    {
        id: 10,
        name: 'Ботинки міські',
        category: 'Взуття',
        price: 2100,
        image: 'https://i.pinimg.com/736x/8b/e5/78/8be578bf74cc71d983bb3aa34ed4dbad.jpg',
        sizes: ['38', '39', '40', '41'],
        desc: 'Зручні ботинки на товстій підошві'
    },
    {
        id: 11,
        name: 'Шарф вовняний',
        category: 'Аксесуари',
        price: 450,
        image: 'https://i.pinimg.com/736x/f1/8b/fc/f18bfc1e542a554ffecd8786b3647bea.jpg',
        sizes: ['One size'],
        desc: 'Теплий шарф з м’якої вовни'
    },
    {
        id: 12,
        name: 'Пальто весняне',
        category: 'Нова колекція',
        price: 3200,
        image: 'https://i.pinimg.com/736x/ca/1d/1d/ca1d1d51440c2fc91c290a188dee8a99.jpg',
        sizes: ['S', 'M', 'L'],
        desc: 'Тепле пальто прямого силуету'
    }
];

/* Завантаження товарів із локального сховища */
let products = store.get(PRODUCTS_KEY, null);

/* Початкова ініціалізація товарів */
if (!products) {
    products = defaultProducts;
    store.set(PRODUCTS_KEY, products);
}

/* Пошук товару за ID */
const byId = (id) => products.find(
    product => product.id === Number(id)
);