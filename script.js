/* =========================================
   MOBILE MENU
========================================= */

function toggleMenu() {
    const menu = document.querySelector(".nav-links");
    if (menu) menu.classList.toggle("show");
}


document.addEventListener("DOMContentLoaded", function () {

    /* =========================================
       BACKGROUND MUSIC
    ========================================= */

    // Use the player in the page, or create it if this page has none
    let music = document.getElementById("backgroundMusic");

    if (!music) {
        music = document.createElement("audio");
        music.id = "backgroundMusic";
        music.loop = true;
        music.preload = "auto";
        music.src = "Endless Love -piano.mp3";
        document.body.appendChild(music);
    }

    let button = document.getElementById("musicToggle");

    if (!button) {
        button = document.createElement("button");
        button.id = "musicToggle";
        button.className = "music-toggle";
        button.type = "button";
        button.innerHTML = '♫ <span id="musicText">TAP TO PLAY</span>';
        document.body.appendChild(button);
    }

    const label = button.querySelector("#musicText");

    // Remembers if the guest pressed stop, even after a refresh
    let stoppedByGuest = sessionStorage.getItem("musicStopped") === "yes";

    music.volume = 0.3;

    function updateButton() {
        button.classList.toggle("playing", !music.paused);

        if (!music.paused) label.textContent = "MUSIC: ON";
        else label.textContent = stoppedByGuest ? "MUSIC: OFF" : "TAP TO PLAY";
    }

    function playMusic() {
        music.play().catch(function () {
            updateButton();   // browser blocked autoplay
        });
    }

    music.addEventListener("play", updateButton);
    music.addEventListener("pause", updateButton);

    button.addEventListener("click", function () {
        stoppedByGuest = !music.paused;
        sessionStorage.setItem("musicStopped", stoppedByGuest ? "yes" : "no");

        if (stoppedByGuest) music.pause();
        else playMusic();

        updateButton();
    });

    // If autoplay is blocked, the first tap anywhere starts the music
    document.addEventListener("click", function (event) {
        if (!stoppedByGuest && music.paused && !button.contains(event.target)) {
            playMusic();
        }
    });

    updateButton();
    if (!stoppedByGuest) playMusic();


    /* =========================================
       CHANGE PAGES WITHOUT STOPPING THE MUSIC
    ========================================= */

    let currentPath = location.pathname;
    let latestRequest = 0;

    async function loadPage(url, addToHistory) {
        const request = ++latestRequest;

        try {
            const response = await fetch(url);
            if (!response.ok) throw new Error("Page not found");

            const html = await response.text();
            if (request !== latestRequest) return;   // a newer link was tapped

            const newPage = new DOMParser().parseFromString(html, "text/html");

            if (addToHistory) history.pushState({}, "", url);
            currentPath = url.pathname;

            document.title = newPage.title;
            document.documentElement.lang = newPage.documentElement.lang;
            document.body.className = newPage.body.className;

            // Update the links, but keep the navigation bar itself
            const oldNav = document.querySelector(".nav-links");
            const newNav = newPage.querySelector(".nav-links");
            if (oldNav && newNav) oldNav.innerHTML = newNav.innerHTML;

            // Remove the old content, keeping navbar, music and button
            const keep = ".navbar, #backgroundMusic, #musicToggle, script";

            Array.from(document.body.children).forEach(function (element) {
                if (!element.matches(keep)) element.remove();
            });

            // Add the new content
            Array.from(newPage.body.children).forEach(function (element) {
                if (!element.matches(keep)) {
                    document.body.appendChild(document.importNode(element, true));
                }
            });

            window.scrollTo({ top: 0, behavior: "instant" });

        } catch (error) {
            location.href = url.href;   // fall back to a normal page load
        }
    }

    document.addEventListener("click", function (event) {
        const link = event.target.closest("a[href]");

        if (!link || event.defaultPrevented || link.target === "_blank") return;
        if (link.classList.contains("lightbox")) return;
        if (event.ctrlKey || event.metaKey || event.shiftKey) return;

        const url = new URL(link.href);

        // Only handle your own pages (not Google Maps, images, etc.)
        if (url.origin !== location.origin) return;
        if (!url.pathname.endsWith(".html") && !url.pathname.endsWith("/")) return;
        if (url.pathname === location.pathname && url.hash) return;

        event.preventDefault();
        loadPage(url, true);
    });

    // Phone back and forward buttons
    window.addEventListener("popstate", function () {
        if (location.pathname !== currentPath) {
            loadPage(new URL(location.href), false);
        }
    });


    /* =========================================
       GALLERY LIGHTBOX
    ========================================= */

    function closeLightbox() {
        const lightbox = document.getElementById("lightbox");
        if (lightbox) lightbox.classList.remove("show");
    }

    document.addEventListener("click", function (event) {
        const lightbox = document.getElementById("lightbox");
        const image = document.getElementById("lightboxImage");
        if (!lightbox || !image) return;

        const link = event.target.closest(".lightbox");

        if (link) {
            event.preventDefault();
            image.src = link.getAttribute("href");
            lightbox.classList.add("show");
        } else if (event.target === lightbox || event.target.closest("#lightboxClose")) {
            closeLightbox();
        }
    });

    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape") closeLightbox();
    });

        /* OPEN INVITATION SCREEN */
    if (!stoppedByGuest) {
        const cover = document.createElement("div");

        cover.style.cssText =
            "position:fixed; inset:0; z-index:20000; background:#0D0D0D;" +
            "color:#FFF9ED; display:flex; flex-direction:column;" +
            "align-items:center; justify-content:center; gap:30px;" +
            "text-align:center; padding:25px;";

        cover.innerHTML =
            '<p style="font-size:32px; letter-spacing:4px;">Midori &amp; Yuto</p>' +
            '<button type="button" style="padding:15px 35px; background:transparent;' +
            'color:#C6A15B; border:1px solid #C6A15B; font-family:Georgia,serif;' +
            'letter-spacing:3px; cursor:pointer;">OPEN INVITATION</button>';

        cover.querySelector("button").addEventListener("click", function () {
            playMusic();
            cover.remove();
        });

        document.body.appendChild(cover);
    }
});