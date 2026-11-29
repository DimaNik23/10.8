const apiUrl = "https://sb-film.skillbox.cc/films";
const email = (prompt("Введите вашу электронную почту:") || "").trim();

const headers = {
    "Content-Type": "application/json",
    email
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

const validators = [
    {
        field: "title",
        checkers: ["required"],
        error: "Введите название фильма!"
    },
    {
        field: "genre",
        checkers: ["required"],
        error: "Введите жанр фильма!"
    },
    {
        field: "releaseYear",
        checkers: ["required", "year"],
        error: "Введите правильный год выпуска!"
    }
];

function validate(fields) {
    const errors = [];

    validators.forEach(el => {
        const invalid = el.checkers.some(checker => {
            return !dict[checker](fields[el.field]);
        });

        if (invalid) {
            errors.push(el.error);
        }
    });

    error.textContent = errors.join("\n");

    return errors.length === 0;
}

async function request(url, options = {}) {
    if (!email) {
        throw new Error("Введите электронную почту и обновите страницу!");
    }

    const response = await fetch(url, {
        ...options,
        headers
    });

    if (!response.ok) {
        throw new Error("Ошибка запроса к серверу!");
    }

    return response;
}

async function handleFormSubmit(event) {
    event.preventDefault();

    const formData = new FormData(form);
    const fields = Object.fromEntries(formData);

    Object.entries(fields).forEach(([name, value]) => {
        fields[name] = value.trim();
    });

    if (!validate(fields)) {
        return;
    }

    const { title, genre, releaseYear } = fields;
    const isWatched = formData.has("isWatched");

    const film = {
        title,
        genre,
        releaseYear,
        isWatched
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
    const formData = new FormData(filterForm);
    const params = new URLSearchParams();

    formData.forEach((value, name) => {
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