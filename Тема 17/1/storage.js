const key = "warehouse-items";

export function getItems() {
    return JSON.parse(localStorage.getItem(key)) || [];
}

export function saveItems(items) {
    localStorage.setItem(key, JSON.stringify(items));
}
