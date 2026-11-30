export function createPreloader() {
    const preloader = document.createElement("div");
    preloader.classList.add("preloader");
    preloader.setAttribute("role", "status");

    const spinner = document.createElement("div");
    spinner.classList.add("spinner");

    const text = document.createElement("p");
    text.textContent = "Загрузка...";

    preloader.appendChild(spinner);
    preloader.appendChild(text);

    return preloader;
}
