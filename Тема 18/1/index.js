const gallery = document.querySelector(".gallery");

function mockRequest(images) {
    const time = Math.floor(Math.random() * 3001) + 2000;

    return new Promise(resolve => {
        setTimeout(() => resolve(images), time);
    });
}

function getCats() {
    return mockRequest(["img/cat1.jpg", "img/cat2.jpg", "img/cat3.jpg"]);
}

function getDogs() {
    return mockRequest(["img/dog1.jpg", "img/dog2.jpg", "img/dog3.jpg"]);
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
