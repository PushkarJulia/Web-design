// Завдання 1
function sumOrMinus() {
    let numbers = Array.from(arguments);

    if (numbers.length % 2 === 0) {
        return numbers.reduce((sum, n) => sum + n, 0);
    }

    return numbers.reduceRight((result, n) => result - n);
}

function calculateSumOrMinus() {
    let input = document.getElementById("numbers").value;

    let values = input.split(",").map(n => n.trim());

    let numbers = values.map(Number);

    if (values.some(n => n === "") ||
        numbers.some(n => !Number.isFinite(n))) {

        document.getElementById("result1").textContent =
            "Помилка введення! Введіть числа через кому.";

        return;
    }

    document.getElementById("result1").textContent =
        "Результат: " + sumOrMinus(...numbers);
}


// Завдання 2
function factorialRecursion(number) {
    if (number <= 1) {
        return 1;
    }

    return number * factorialRecursion(number - 1);
}

function calculateFactorial() {
    let input = document.getElementById("factorialNumber").value;

    let number = Number(input);

    if (input.trim() === "" ||
        !Number.isInteger(number) ||
        number < 0 || number > 170) {

        document.getElementById("result2").textContent =
            "Введіть ціле число від 0 до 170!";

        return;
    }

    document.getElementById("result2").textContent =
        "Факторіал: " + factorialRecursion(number);
}


// Завдання 3
let numberOfRecusrionCalls = 0;
let numberOfMemoCalls = 0;


// Звичайна рекурсія
function fibonachiRecursion(numberInRow) {
    numberOfRecusrionCalls++;

    if (numberInRow <= 1) {
        return 1;
    }

    return fibonachiRecursion(numberInRow - 1) +
           fibonachiRecursion(numberInRow - 2);
}


// Мемоїзація
function createFibonachiMemo() {
    let cache = {};

    return function fibonachiMemo(numberInRow) {
        numberOfMemoCalls++;

        if (numberInRow in cache) {
            return cache[numberInRow];
        }

        if (numberInRow <= 1) {
            return cache[numberInRow] = 1;
        }

        return cache[numberInRow] =
            fibonachiMemo(numberInRow - 1) +
            fibonachiMemo(numberInRow - 2);
    };
}


// Порівняння рекурсії та мемоїзації
function calculateFibonacci() {
    let input = document.getElementById("fibonacciNumber").value;

    let number = Number(input);

    if (input.trim() === "" ||
        !Number.isInteger(number) ||
        number < 0 || number > 35) {

        document.getElementById("result3").textContent =
            "Введіть ціле число від 0 до 35!";

        return;
    }

    numberOfRecusrionCalls = 0;
    numberOfMemoCalls = 0;

    let result1 = fibonachiRecursion(number);
    let calls1 = numberOfRecusrionCalls;

    const fibonachiMemo = createFibonachiMemo();

    let result2 = fibonachiMemo(number);
    let calls2 = numberOfMemoCalls;

    document.getElementById("result3").innerHTML =
        "Результат рекурсії: " + result1 +
        "<br>Результат мемоїзації: " + result2 +
        "<br>Звичайна рекурсія: " + calls1 + " викликів" +
        "<br>Мемоїзація: " + calls2 + " викликів";
}