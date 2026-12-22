window.init = function () {
    const year = document.querySelector("#year");

    if (year) {
        year.textContent = new Date().getFullYear();
    }

    const portfolio = document.querySelector("#pw");

    if (portfolio) {
        portfolio.hidden = true;
    }
};