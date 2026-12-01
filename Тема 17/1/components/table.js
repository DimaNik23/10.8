import { saveItems } from "../storage.js";

export function createTable(items) {
    const table = document.createElement("table");

    table.innerHTML = `
        <thead>
            <tr>
                <th><button class="sort-button" data-action="sort" data-field="name">Название</button></th>
                <th><button class="sort-button" data-action="sort" data-field="shelf">Полка</button></th>
                <th><button class="sort-button" data-action="sort" data-field="weight">Вес</button></th>
                <th><button class="sort-button" data-action="sort" data-field="date">Время хранения</button></th>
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
        button.dataset.action = "delete";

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

    const actions = {
        sort: button => {
            const field = button.dataset.field;

            items.sort((a, b) => {
                const first = a[field];
                const second = b[field];

                if (!isNaN(first) && !isNaN(second)) {
                    return first - second;
                }

                return String(first).localeCompare(String(second), "ru", {
                    numeric: true
                });
            });

            saveItems(items);
            renderRows();
        },
        delete: button => {
            const row = button.closest("tr");
            const index = row.sectionRowIndex;

            items.splice(index, 1);
            saveItems(items);
            row.remove();
        }
    };

    table.addEventListener("click", event => {
        const button = event.target.closest("button[data-action]");

        if (button) {
            actions[button.dataset.action](button);
        }
    });

    renderRows();

    return table;
}
