import { getItems, saveItems } from "../storage.js";

const dict = {
    required: val => val.trim().length > 0,
    weight: val => isFinite(+val) && +val > 0
};

const validators = [
    {
        field: "name",
        checkers: ["required"],
        error: "Введите название!"
    },
    {
        field: "shelf",
        checkers: ["required"],
        error: "Введите номер полки!"
    },
    {
        field: "weight",
        checkers: ["required", "weight"],
        error: "Введите правильный вес!"
    },
    {
        field: "date",
        checkers: ["required"],
        error: "Укажите время хранения!"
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

    return errors;
}

export default function renderAdd(navigate) {
    const page = document.createElement("div");
    page.classList.add("add-page");

    page.innerHTML = `
        <h1>Добавить запись</h1>

        <form class="add-form" novalidate>
            <input type="text" name="name" placeholder="Название" required>
            <input type="text" name="shelf" placeholder="Полка" required>
            <input type="number" name="weight" placeholder="Вес" step="any" required>
            <input type="date" name="date" required>

            <p class="error"></p>

            <button type="submit">Добавить запись</button>
        </form>
    `;

    const form = page.querySelector(".add-form");
    const error = page.querySelector(".error");

    form.addEventListener("submit", event => {
        event.preventDefault();

        const formData = new FormData(form);
        const fields = Object.fromEntries(formData);

        Object.entries(fields).forEach(([name, value]) => {
            fields[name] = value.trim();
        });

        const errors = validate(fields);

        error.textContent = errors.join("\n");

        if (errors.length > 0) {
            return;
        }

        const { name, shelf, weight, date } = fields;

        const item = {
            name,
            shelf,
            weight: +weight,
            date
        };

        const items = getItems();

        items.push(item);
        saveItems(items);

        navigate("warehouse");
    });

    return page;
}
