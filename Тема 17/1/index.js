import { createPreloader } from "./components/preloader.js";

const app = document.querySelector(".app");

const pages = {
    warehouse: () => import("./pages/warehouse.js"),
    add: () => import("./pages/add.js")
};

async function navigate(page) {
    app.replaceChildren(createPreloader());

    const module = await pages[page]();

    app.replaceChildren(module.default(navigate));
}

navigate("warehouse");
