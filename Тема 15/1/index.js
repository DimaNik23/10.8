const apiUrl = "https://sb-film.skillbox.cc/films";
const headers = {
    "Content-Type": "application/json",
    email: "ТВОЯ_ПОЧТА"
};

const form = document.querySelector(".film-form");
const filterForm = document.querySelector(".filter-form");
const filmTableBody = document.querySelector(".film-tbody");
const deleteAll = document.querySelector(".delete-all");
const error = document.querySelector(".error");
const serverError = document.querySelector(".server-error");

const dict = {
    required: val => val.trim().length > 0,
    year: val => +val > 0 && +val % 1 === 0
};

function validate(validators) {
    const errors = [];

    validators.forEach(el => {
        const invalid = el.checkers.some(checker => !dict[checker](el.value));

        if (invalid) {
            errors.push(el.error);
        }
    });

    error.textContent = errors.join("\n");

    return errors.length === 0;
}

async function request(url, options = {}) {
    if (headers.email === "ТВОЯ_ПОЧТА") {
        throw new Error("Укажите свою электронную почту в script.js!");
    }

    const response = await fetch(url, {
        ...options,
        headers: headers
    });

    if (!response.ok) {
        throw new Error("Ошибка запроса к серверу!");
    }

    return response;
}

async function handleFormSubmit(event) {
    event.preventDefault();

    const data = new FormData(form);

    const title = data.get("title").trim();
    const genre = data.get("genre").trim();
    const releaseYear = data.get("releaseYear");

    const validators = [
        {
            value: title,
            checkers: ["required"],
            error: "Введите название фильма!"
        },
        {
            value: genre,
            checkers: ["required"],
            error: "Введите жанр фильма!"
        },
        {
            value: releaseYear,
            checkers: ["required", "year"],
            error: "Введите правильный год выпуска!"
        }
    ];

    if (!validate(validators)) {
        return;
    }

    const film = {
        title: title,
        genre: genre,
        releaseYear: releaseYear,
        isWatched: data.has("isWatched")
    };

    try {
        await addFilm(film);
        form.reset();
        await renderTable();
    } catch (err) {
        serverError.textContent = err.message;
    }
}

async function addFilm(film) {
    await request(apiUrl, {
        method: "POST",
        body: JSON.stringify(film)
    });
}

function createRow(film) {
    const row = document.createElement("tr");

    const values = [
        film.title,
        film.genre,
        film.releaseYear,
        film.isWatched ? "Да" : "Нет"
    ];

    values.forEach(value => {
        const td = document.createElement("td");
        td.textContent = value;
        row.appendChild(td);
    });

    const actions = document.createElement("td");
    const button = document.createElement("button");

    button.textContent = "Удалить";
    button.classList.add("delete-button");
    button.dataset.id = film.id;

    actions.appendChild(button);
    row.appendChild(actions);

    return row;
}

let requestId = 0;

async function renderTable() {
    const currentId = ++requestId;
    const data = new FormData(filterForm);
    const params = new URLSearchParams();

    data.forEach((value, name) => {
        if (value.trim() !== "") {
            params.set(name, value.trim());
        }
    });

    try {
        const response = await request(`${apiUrl}?${params}`);
        const films = await response.json();

        if (currentId !== requestId) {
            return;
        }

        filmTableBody.innerHTML = "";

        films.forEach(film => {
            filmTableBody.appendChild(createRow(film));
        });

        serverError.textContent = "";
    } catch (err) {
        if (currentId === requestId) {
            serverError.textContent = err.message;
        }
    }
}

async function deleteFilm(id) {
    await request(`${apiUrl}/${encodeURIComponent(id)}`, {
        method: "DELETE"
    });
}

async function deleteAllFilms() {
    await request(apiUrl, {
        method: "DELETE"
    });
}

form.addEventListener("submit", handleFormSubmit);

filterForm.addEventListener("input", renderTable);

filterForm.addEventListener("submit", event => {
    event.preventDefault();
});

filmTableBody.addEventListener("click", async event => {
    const button = event.target.closest(".delete-button");

    if (!button) {
        return;
    }

    try {
        await deleteFilm(button.dataset.id);
        await renderTable();
    } catch (err) {
        serverError.textContent = err.message;
    }
});

deleteAll.addEventListener("click", async () => {
    try {
        await deleteAllFilms();
        await renderTable();
    } catch (err) {
        serverError.textContent = err.message;
    }
});

renderTable();