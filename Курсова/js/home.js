/* Отримання всіх слайдів */
const slides = $$('.slide');

/* Номер поточного слайда */
let currentSlide = 0;

/* Відображення вибраного слайда */
function showSlide(number) {

    if (!slides.length) return;

    currentSlide = (number + slides.length) % slides.length;

    slides.forEach((slide, index) => {

        slide.classList.toggle(
            'active', index === currentSlide
        );

    });
}

/* Перехід до попереднього слайда */
$('#prev')?.addEventListener('click', () => {

    showSlide(currentSlide - 1);

});

/* Перехід до наступного слайда */
$('#next')?.addEventListener('click', () => {

    showSlide(currentSlide + 1);

});