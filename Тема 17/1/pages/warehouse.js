import { getItems } from "../storage.js";
import { createTable } from "../components/table.js";

export default function renderWarehouse(navigate) {
    const page = document.createElement("div");
    page.classList.add("warehouse");

    page.innerHTML = `
        <div class="header">
            <h1>Склад</h1>
            <button class="add-button">Добавить запись</button>
        </div>
    `;

    const addButton = page.querySelector(".add-button");

    addButton.addEventListener("click", () => {
        navigate("add");
    });

    const items = getItems();

    page.appendChild(createTable(items));

    return page;
}
