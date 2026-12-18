let products = [
    [101, "Зошит", 45, 10],
    [102, "Кулькова ручка", 25, 8],
    [103, "Блокнот", 120, 4],
    [104, "Набір олівців", 180, 3],
    [105, "Папка для документів", 65, 5]
];

let total = 0;

document.write("<table>");

document.write("<thead>");
document.write("<tr>");
document.write("<th>Код товару</th>");
document.write("<th>Найменування</th>");
document.write("<th>Ціна, грн</th>");
document.write("<th>Кількість, шт.</th>");
document.write("<th>Сума, грн</th>");
document.write("</tr>");
document.write("</thead>");

document.write("<tbody>");

for (let i = 0; i < products.length; i++) {

    let code = products[i][0];
    let name = products[i][1];
    let price = products[i][2];
    let quantity = products[i][3];

    let sum = price * quantity;

    total += sum;

    document.write("<tr>");

    document.write("<td>" + code + "</td>");

    document.write(
        "<td class='product-name'>" + name + "</td>"
    );

    document.write("<td>" + price.toFixed(2) + "</td>");

    document.write("<td>" + quantity + "</td>");

    document.write(
        "<td class='sum'>" + sum.toFixed(2) + "</td>"
    );

    document.write("</tr>");
}

document.write("</tbody>");

document.write("<tfoot>");
document.write("<tr>");

document.write("<td colspan='4'>Всього:</td>");

document.write("<td>" + total.toFixed(2) + " грн</td>");

document.write("</tr>");
document.write("</tfoot>");

document.write("</table>");