const progressBar = document.querySelector(".progress-bar");
const timer = document.querySelector(".timer");

let frame;

function progress(time) {
    time = Math.max(2, time);
    cancelAnimationFrame(frame);

    progressBar.style.transform = "scaleX(0)";
    timer.textContent = "0 с";

    const start = performance.now();
    let seconds = 0;

    function update(now) {
        const elapsed = Math.max(0, Math.min(time, (now - start) / 1000));

        progressBar.style.transform = `scaleX(${elapsed / time})`;
        if (Math.floor(elapsed) !== seconds) {
            seconds = Math.floor(elapsed);
            timer.textContent = `${seconds} с`;
        }

        if (elapsed < time) {
            frame = requestAnimationFrame(update);
        }
    }

    frame = requestAnimationFrame(update);
}

progress(5);
