const gallery = document.querySelector(".gallery");

function getCats() {
    return new Promise(resolve => {
        const time = Math.floor(Math.random() * 3001) + 2000;

        setTimeout(() => {
            resolve(["img/cat1.jpg", "img/cat2.jpg", "img/cat3.jpg"]);
        }, time);
    });
}

function getDogs() {
    return new Promise(resolve => {
        const time = Math.floor(Math.random() * 3001) + 2000;

        setTimeout(() => {
            resolve(["img/dog1.jpg", "img/dog2.jpg", "img/dog3.jpg"]);
        }, time);
    });
}

function showImages(images) {
    const row = document.createElement("div");
    row.classList.add("row");

    images.forEach(src => {
        const img = document.createElement("img");
        img.src = src;
        img.alt = "Фотография животного";
        row.appendChild(img);
    });

    gallery.appendChild(row);
}

getCats().then(showImages);
getDogs().then(showImages);
