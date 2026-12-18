let cities = [
    {
        name: "Київ",
        image: "img/київ.jpg",
        description: "Київ — столиця України, місто з багатою історією, архітектурою та мальовничими краєвидами Дніпра.",
        places: "Софійський собор, Хрещатик, Андріївський узвіз."
    },

    {
        name: "Харків",
        image: "img/харків.jpg",
        description: "Харків — один із найбільших наукових, освітніх та культурних центрів України.",
        places: "Майдан Свободи, Держпром, сад Шевченка."
    },

    {
        name: "Суми",
        image: "img/суми.jpg",
        description: "Суми — місто на північному сході України, розташоване на берегах річки Псел.",
        places: "Альтанка, Спасо-Преображенський собор, вулиця Соборна."
    },

    {
        name: "Чернігів",
        image: "img/чернігів.jpg",
        description: "Чернігів — одне з найдавніших міст України з багатою історичною спадщиною та старовинними храмами.",
        places: "Чернігівський Вал, Антонієві печери, Катерининська церква."
    },

    {
        name: "Одеса",
        image: "img/одеса.jpg",
        description: "Одеса — портове місто на узбережжі Чорного моря, відоме архітектурою та культурними традиціями.",
        places: "Потьомкінські сходи, Дерибасівська вулиця, Оперний театр."
    }
];

function showTab(index) {

    let city = cities[index];

    document.getElementById("tabContent").innerHTML = `
        <div class="tab-info">

            <img src="${city.image}" alt="${city.name}">

            <div class="tab-text">

                <h3>${city.name}</h3>

                <p>${city.description}</p>

                <p>
                    <strong>Визначні місця:</strong>
                    ${city.places}
                </p>

            </div>

        </div>
    `;

    let tabs = document.getElementsByClassName("tab");

    for (let i = 0; i < tabs.length; i++) {
        tabs[i].classList.remove("active");
    }

    tabs[index].classList.add("active");
}



showTab(0);
var slideIndex = 1;

showSlides(slideIndex);


// Наступний і попередній слайд
function plusSlide() {
    showSlides(slideIndex += 1);
}
function minusSlide() {
    showSlides(slideIndex -= 1);
}

function currentSlide(n) {
    showSlides(slideIndex = n);
}


// Основна функція слайдера
function showSlides(n) {

    let i;

    let slides = document.getElementsByClassName("item");

    let dots = document.getElementsByClassName(
        "slider-dots_item"
    );

    if (n > slides.length) {
        slideIndex = 1;
    }

    if (n < 1) {
        slideIndex = slides.length;
    }

    for (i = 0; i < slides.length; i++) {
        slides[i].style.display = "none";
    }

    for (i = 0; i < dots.length; i++) {
        dots[i].className =
            dots[i].className.replace(" active", "");
    }

    slides[slideIndex - 1].style.display = "block";

    dots[slideIndex - 1].className += " active";
}

let houseForm = document.getElementById("houseForm");
let price = document.getElementById("price");
let priceValue = document.getElementById("priceValue");

// Динамічна зміна ціни
price.addEventListener("input", function() {

    priceValue.textContent = price.value + "$";

});


// Функція перевірки полів форми
function validateHouseField(field) {

    let value = field.value.trim();

    let error = "";


    // Перевірка обов'язкових полів
    if (value === "") {
        error = "Дане поле обов'язкове для заповнення.";
    }


    // Перевірка імені та прізвища
    else if (field.id === "surname" ||
             field.id === "houseName") {

        let nameRegex = /^[\p{L}\s'’\-]{2,}$/u;

        let letters = value.match(/\p{L}/gu);

        if (!nameRegex.test(value) ||
            !letters || letters.length < 2) {
            error = "Введіть коректне ім'я або прізвище.";
        }
    }


    // Перевірка електронної пошти
    else if (field.id === "houseEmail") {
        let emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(value)) {
            error = "Email введено невірно.";
        }
    }


    // Перевірка номера телефону
    else if (field.id === "housePhone") {
        let phoneRegex = /^\+380\d{9}$/;
        if (!phoneRegex.test(value)) {
            error = "Введіть номер у форматі +380XXXXXXXXX.";
        }
    }


    // Перевірка адреси
    else if (field.id === "address") {
        if (value.length < 5) {
            error = "Введіть коректну адресу.";
        }
    }


    // Відображення повідомлення про помилку
    field.closest(".house-field")
         .querySelector(".house-error")
         .textContent = error;

    if (error !== "") {
        field.classList.add("invalid");
        return false;
    } else {
        field.classList.remove("invalid");
        return true;
    }
}


// Отримання обов'язкових полів
let houseFields = houseForm.querySelectorAll(
    'input[type="text"], input[type="email"], input[type="tel"]'
);


// Валідація під час введення
houseFields.forEach(function(field) {
    field.addEventListener("input", function() {
        validateHouseField(field);
    });
});


// Перевірка вибору типу житла
function validateHousing() {

    let housing = houseForm.querySelector(
        'input[name="housing"]:checked'
    );

    if (!housing) {
        document.getElementById("housingError").textContent =
            "Оберіть тип житла.";
        return false;
    }

    document.getElementById("housingError").textContent = "";
    return true;
}


// Валідація перемикачів
houseForm.querySelectorAll('input[name="housing"]')
    .forEach(function(radio) {

        radio.addEventListener("change", function() {
            validateHousing();
        });
    });


// Очищення повідомлення після редагування полів
houseForm.addEventListener("input", function() {
    document.getElementById("houseResult").textContent = "";
});

houseForm.addEventListener("change", function() {
    document.getElementById("houseResult").textContent = "";
});


// Перевірка всіх полів під час відправлення форми
houseForm.addEventListener("submit", function(event) {
    event.preventDefault();
    let isValid = true;
    houseFields.forEach(function(field) {
        if (!validateHouseField(field)) {
            isValid = false;
        }
    });

    if (!validateHousing()) {
        isValid = false;
    }

    let result = document.getElementById("houseResult");

    if (isValid) {
        result.textContent = "Усі дані введено правильно!";
    } else {
        result.textContent = "";
    }
});


// Скасування та очищення форми
houseForm.addEventListener("reset", function() {

    houseForm.querySelectorAll(".house-error")
        .forEach(function(error) {
            error.textContent = "";
        });

    houseFields.forEach(function(field) {
        field.classList.remove("invalid");
    });

    priceValue.textContent = price.defaultValue + "$";
    document.getElementById("houseResult").textContent = "";
});


function validateField(field) {

    let error = "";
    let value = field.value.trim();


    // Перевірка обов'язкових полів
    if (field.type === "checkbox") {
        if (field.required && !field.checked) {
            error = "Необхідно надати згоду.";
        }

    } else if (field.required && value === "") {
        error = "Дане поле обов'язкове для заповнення.";
    }


    // Перевірка електронної пошти
    if (error === "" && field.type === "email") {
        let emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(value)) {
            error = "Email введено невірно.";
        }

    }


    // Перевірка імені
    if (error === "" && field.id === "registerName") {

        let nameRegex = /^[\p{L}\s'’\-]{2,}$/u;
        let letters = value.match(/\p{L}/gu);

        if (!nameRegex.test(value) ||
            !letters || letters.length < 2) {
            error = "Введіть коректне ім'я.";
        }
    }


    // Перевірка пароля
    if (error === "" &&
        field.id === "registerPassword") {
        if (field.value.length < 8) {
            error = "Пароль повинен містити мінімум 8 символів.";
        } else if (
            !/[A-Za-zА-Яа-яІіЇїЄєҐґ]/.test(field.value) ||
            !/\d/.test(field.value)
        ) {
            error = "Пароль повинен містити літери та цифри.";
        }
    }


    // Перевірка збігу паролів
    if (error === "" &&
        field.id === "confirmPassword") {

        let password = document.getElementById(
            "registerPassword"
        ).value;

        if (field.value !== password) {
            error = "Паролі не збігаються.";
        }
    }


    // Виведення повідомлення про помилку
    let errorElement = field.closest(".field")
                            .querySelector(".error");

    errorElement.textContent = error;
    if (error !== "") {
        field.classList.add("invalid");
        return false;
    } else {
        field.classList.remove("invalid");
        return true;
    }
}


// Перевірка всіх полів форми
function validateForm(form) {

    let fields = form.querySelectorAll("input");
    let isValid = true;

    for (let i = 0; i < fields.length; i++) {
        if (!validateField(fields[i])) {
            isValid = false;
        }
    }
    return isValid;
}


// Отримання форм реєстрації та авторизації
let forms = document.querySelectorAll(".form-card");


// Валідація під час введення даних
forms.forEach(function(form) {
    let fields = form.querySelectorAll("input");

    fields.forEach(function(field) {

        field.addEventListener("input", function() {
            validateField(field);
            form.querySelector(".success").textContent = "";
            if (field.id === "registerPassword") {
                let confirmPassword = document.getElementById(
                    "confirmPassword"
                );

                if (confirmPassword.value !== "") {
                    validateField(confirmPassword);
                }
            }
        });


        field.addEventListener("change", function() {
            validateField(field);
            form.querySelector(".success").textContent = "";
        });
    });


    // Перевірка даних під час надсилання форми
    form.addEventListener("submit", function(event) {

        event.preventDefault();
        let success = form.querySelector(".success");
        success.textContent = "";

        if (validateForm(form)) {
            if (form.id === "register") {
                success.textContent =
                    "Дані для реєстрації введено правильно!";
            }

            if (form.id === "login") {
                success.textContent =
                    "Дані для авторизації введено правильно!";
            }

            form.reset();
        }
    });
});