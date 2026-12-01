import { getItems, saveItems } from "../storage.js";

const dict = {
    required: val => val.trim().length > 0,
    naturalNumber: val => Number.isInteger(+val) && +val > 0,
    date: val => {
        const date = new Date(val);
        return /^\d{4}-\d{2}-\d{2}$/.test(val) &&
            !isNaN(date.getTime()) && date.toISOString().slice(0, 10) === val;
    }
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
        checkers: ["required", "naturalNumber"],
        error: "Введите положительный целый вес!"
    },
    {
        field: "date",
        checkers: ["required", "date"],
        error: "Укажите правильную дату хранения!"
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
            <input type="number" name="weight" placeholder="Вес" step="1" min="1" required>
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
