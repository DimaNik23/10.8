const gallery = document.querySelector(".gallery");

function progress(time, block) {
    const progressBar = document.createElement("div");
    const timer = document.createElement("div");

    progressBar.classList.add("progress-bar");
    timer.classList.add("timer");
    timer.textContent = "0 с";

    block.appendChild(progressBar);
    block.appendChild(timer);

    const start = performance.now();
    let frame;

    function update(now) {
        const elapsed = Math.max(0, Math.min(time, (now - start) / 1000));

        progressBar.style.transform = `scaleX(${elapsed / time})`;
        timer.textContent = `${Math.floor(elapsed)} с`;

        if (elapsed < time) {
            frame = requestAnimationFrame(update);
        }
    }

    frame = requestAnimationFrame(update);

    return () => {
        cancelAnimationFrame(frame);
        progressBar.style.transform = "scaleX(1)";
        timer.textContent = `${time} с`;
    };
}

function mockRequest(images, block) {
    return new Promise(resolve => {
        const time = Math.floor(Math.random() * 4) + 2;
        const finish = progress(time, block);

        setTimeout(() => {
            finish();
            resolve(images);
        }, time * 1000);
    });
}

function getCats(block) {
    return mockRequest(["img/cat1.jpg", "img/cat2.jpg", "img/cat3.jpg"], block);
}

function getDogs(block) {
    return mockRequest(["img/dog1.jpg", "img/dog2.jpg", "img/dog3.jpg"], block);
}

function createBlock() {
    const block = document.createElement("div");
    block.classList.add("block");

    const row = document.createElement("div");
    row.classList.add("row");
    block.appendChild(row);

    gallery.appendChild(block);

    return block;
}

function showImages(images, block) {
    const row = block.querySelector(".row");

    images.forEach(src => {
        const img = document.createElement("img");
        img.src = src;
        img.alt = "Фотография животного";
        row.appendChild(img);
    });
}

const catsBlock = createBlock();

getCats(catsBlock).then(images => {
    showImages(images, catsBlock);

    const dogsBlock = createBlock();

    return getDogs(dogsBlock).then(images => {
        showImages(images, dogsBlock);
    });
});
