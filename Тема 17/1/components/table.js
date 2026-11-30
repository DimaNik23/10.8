import { saveItems } from "../storage.js";

export function createTable(items) {
    const table = document.createElement("table");

    table.innerHTML = `
        <thead>
            <tr>
                <th><button class="sort-button" data-field="name">Название</button></th>
                <th><button class="sort-button" data-field="shelf">Полка</button></th>
                <th><button class="sort-button" data-field="weight">Вес</button></th>
                <th><button class="sort-button" data-field="date">Время хранения</button></th>
                <th></th>
            </tr>
        </thead>
        <tbody></tbody>
    `;

    const tbody = table.querySelector("tbody");

    function createRow(item) {
        const row = document.createElement("tr");

        const values = [item.name, item.shelf, item.weight, item.date];

        values.forEach(value => {
            const td = document.createElement("td");
            td.textContent = value;
            row.appendChild(td);
        });

        const actions = document.createElement("td");
        const button = document.createElement("button");

        button.textContent = "Удалить";
        button.classList.add("delete-button");

        actions.appendChild(button);
        row.appendChild(actions);

        return row;
    }

    function renderRows() {
        tbody.innerHTML = "";

        items.forEach(item => {
            tbody.appendChild(createRow(item));
        });
    }

    table.addEventListener("click", event => {
        const sortButton = event.target.closest(".sort-button");
        const deleteButton = event.target.closest(".delete-button");

        if (sortButton) {
            const field = sortButton.dataset.field;

            items.sort((a, b) => {
                if (field === "weight") {
                    return a.weight - b.weight;
                }

                return a[field].localeCompare(b[field], "ru", {
                    numeric: true
                });
            });

            saveItems(items);
            renderRows();
        }

        if (deleteButton) {
            const row = deleteButton.closest("tr");
            const index = row.sectionRowIndex;

            items.splice(index, 1);
            saveItems(items);
            row.remove();
        }
    });

    renderRows();

    return table;
}
