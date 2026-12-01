const progressBar = document.querySelector(".progress-bar");
const timer = document.querySelector(".timer");

function progress(time) {
    time = Math.max(2, time);
    let seconds = 0;

    progressBar.style.animation = `fill ${time}s linear forwards`;
    timer.textContent = "0 с";

    const interval = setInterval(() => {
        seconds = Math.min(seconds + 1, Math.floor(time));
        timer.textContent = `${seconds} с`;
    }, 1000);

    progressBar.addEventListener("animationend", () => {
        clearInterval(interval);
        timer.textContent = `${Math.floor(time)} с`;
    }, { once: true });
}

progress(5);
