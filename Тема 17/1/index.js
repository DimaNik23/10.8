import { createPreloader } from "./components/preloader.js";

const app = document.querySelector(".app");

const pages = {
    warehouse: () => import("./pages/warehouse.js"),
    add: () => import("./pages/add.js")
};

async function navigate(page) {
    app.replaceChildren(createPreloader());

    let module;

    try {
        [module] = await Promise.all([
            pages[page](),
            new Promise(resolve => setTimeout(resolve, 300))
        ]);
    } catch (error) {
        app.textContent = "Не удалось загрузить страницу";
        console.error(error);
        return;
    }

    app.replaceChildren(module.default(navigate));
}

navigate("warehouse");
