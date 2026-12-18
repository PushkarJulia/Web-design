$(document).ready(function () {

    let books = [];

    // Завантаження JSON
    $.getJSON("books.json", function (data) {

        books = data;

        let genres = [...new Set(books.map(book => book.genre))];

        $.each(genres, function (index, genre) {
            $("#genre").append(
                $("<option>").val(genre).text(genre)
            );
        });

        // Виведення статистики
        $("#totalBooks").text(books.length);

        $("#totalGenres").text(genres.length);

        $("#availableBooks").text(
            books.filter(book => book.available).length
        );

        renderBooks(books);

    }).fail(function () {
        $("#status").text("Помилка завантаження JSON-файлу.");
    });


    // Виведення книжок у таблицю
    function renderBooks(data) {
        $("#booksTable").empty();

        $.each(data, function (index, book) {

            let status = $("<span>")
                .addClass(book.available ? "available" : "unavailable")
                .text(book.available ? "У наявності" : "Відсутня");

            $("#booksTable").append(
                $("<tr>").append(
                    $("<td>").text(book.id),
                    $("<td>").addClass("book-title").text(book.title),
                    $("<td>").text(book.author),
                    $("<td>").text(book.genre),
                    $("<td>").append(status)
                )
            );
        });

        $("#resultCount").text("Знайдено книжок: " + data.length);

        if (data.length === 0) {

            $("#booksTable").append(`
                <tr>
                    <td colspan="5" class="empty-message">
                        За вашим запитом нічого не знайдено.
                    </td>
                </tr>
            `);
        }
    }


    // Пошук та фільтрація
    function filterBooks() {
        let search = $("#search").val().trim().toLowerCase();
        let genre = $("#genre").val();
        let available = $("#availability").val();

        let result = books.filter(book =>
            (book.title.toLowerCase().includes(search) ||
             book.author.toLowerCase().includes(search)) &&

            (!genre || book.genre === genre) &&
            (!available || String(book.available) === available)
        );
        renderBooks(result);
    }


    // Обробка подій
    $("#search").on("input", filterBooks);
    $("#genre, #availability").on("change", filterBooks);


    // Скидання фільтрів
    $("#reset").on("click", function () {
        $("#search, #genre, #availability").val("");
        renderBooks(books);
    });

});