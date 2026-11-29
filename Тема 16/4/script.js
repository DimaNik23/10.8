function sanitize(html) {
    const el = document.createElement("div");
    el.textContent = html;
    return el.innerHTML;
}

let user;

function setUser(userData) {
    user = userData;
}

function getUser() {
    return user;
}

async function getFilms() {
    try {
        const user = getUser();
        const response = await fetch("https://sb-film.skillbox.cc/films", {
            headers: {
                email: user?.email
            }
        });

        const data = await response.json();

        if (!response.ok) {
            handleErrorResponse(data);
        }

        return data;
    } catch (error) {
        handleError(error);
        return [];
    }
}

function handleErrorResponse(data) {
    const isNeedAuth = data.errors.some(error => error.location === "headers" && error.param === "email");

    if (isNeedAuth) {
        const err = new Error("Некорректный email");
        err.name = "AuthError";
        throw err;
    }
}

function handleError(error) {
    if (error.name === "AuthError") {
        throw error;
    }

    console.error(error);
}

function renderTopBar(user) {
    const el = document.createElement("div");
    el.classList.add("topbar");

    el.innerHTML = `
        <span class="topbar-logo">Фильмотека</span>
        <div class="topbar-user user">
            <div class="user-name">${sanitize(user.name)}</div>
            <div class="user-email">${sanitize(user.email)}</div>
        </div>
    `;

    return el;
}

function renderFilms(films) {
    const el = document.createElement("div");
    el.classList.add("films");

    if (films.length === 0) {
        el.innerText = "Список фильмов пока пуст";
        return el;
    }

    films.forEach(film => {
        const filmEl = document.createElement("div");
        filmEl.classList.add("films-card");
        filmEl.dataset.watched = film.isWatched;

        filmEl.textContent = `${film.title} (${film.releaseYear})`;

        el.appendChild(filmEl);
    });

    return el;
}

function renderGlobalError(message) {
    const el = document.createElement("div");

    el.innerHTML = `
        <div class="error">
            <div class="error-title">Упс... Возникла ошибка</div>
            <div class="error-message">${sanitize(message)}</div>
        </div>
    `;

    return el;
}

function renderAuthForm(props) {
    const form = document.createElement("form");
    form.classList.add("authForm");

    form.innerHTML = `
        <label>
            Ваше имя
            <input type="text" name="name" required placeholder="Василий">
        </label>
        <label>
            Эл. почта
            <input type="email" name="email" required placeholder="example@mail.com">
        </label>
        <button class="authForm-submit" type="submit">Войти</button>
    `;

    form.addEventListener("submit", event => {
        event.preventDefault();

        const formData = new FormData(form);
        const formProps = Object.fromEntries(formData);

        props.onSubmit(formProps);
    });

    return form;
}

function initAuth() {
    const app = document.querySelector(".app");
    app.innerHTML = "";

    app.appendChild(renderAuthForm({
        onSubmit: user => {
            setUser(user);
            initApp();
        }
    }));
}

async function initApp() {
    const app = document.querySelector(".app");
    app.innerHTML = "";

    try {
        const user = getUser();

        if (!user) {
            initAuth();
            return;
        }

        const films = await getFilms();

        app.appendChild(renderTopBar(user));
        app.appendChild(renderFilms(films));
    } catch (error) {
        console.error(error);

        if (error.name === "AuthError") {
            initAuth();
            return;
        }

        app.appendChild(renderGlobalError(error.message));
    }
}

const networkMessage = document.querySelector(".network-message");

let requestId = 0;
let lastResultId = 0;

async function checkNetwork() {
    const currentId = ++requestId;
    const start = performance.now();

    let message = "";
    let slow = false;

    try {
        const response = await fetch("https://sb-film.skillbox.cc/ping", {
            method: "POST"
        });

        if (!response.ok) {
            throw new Error("Неполадки с сетью");
        }

        const time = performance.now() - start;

        if (time > 500) {
            message = "Медленное соединение";
            slow = true;
        }
    } catch (error) {
        message = "Неполадки с сетью";
    }

    if (currentId < lastResultId) {
        return;
    }

    lastResultId = currentId;

    networkMessage.textContent = message;
    networkMessage.classList.toggle("slow", slow);
    networkMessage.hidden = !message;
}

initApp();
checkNetwork();
setInterval(checkNetwork, 5000);