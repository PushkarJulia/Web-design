function calculateSpeed() {
    document.getElementById("result").hidden = true;

    let distance = prompt(
        "Введіть відстань між містами (км):"
    );

    if (distance === null) {
        return;
    }

    distance = Number(distance.replace(",", "."));

    if (!Number.isFinite(distance) || distance <= 0) {
        alert("Помилка! Введіть коректну відстань.");
        return;
    }

    let time = prompt(
        "Введіть бажаний час подорожі (год):"
    );

    if (time === null) {
        return;
    }

    time = Number(time.replace(",", "."));

    if (!Number.isFinite(time) || time <= 0) {
        alert("Помилка! Введіть коректний час.");
        return;
    }

    if (!confirm("Виконати розрахунок швидкості?")) {
        alert("Розрахунок скасовано.");
        return;
    }

    let speed = distance / time;

    document.getElementById("distance").textContent = distance;
    document.getElementById("time").textContent = time;
    document.getElementById("speed").textContent = speed.toFixed(2);

    document.getElementById("result").hidden = false;
}