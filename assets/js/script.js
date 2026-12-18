
/* ==========================================
   SHREE SIDDHAM AYURVEDA
   HEADER FUNCTIONALITY
========================================== */

document.addEventListener("DOMContentLoaded", function () {

    const sidebar = document.getElementById("ssaMobileSidebar");
    const overlay = document.getElementById("ssaMenuOverlay");
    const openButton = document.getElementById("ssaMenuOpen");
    const closeButton = document.getElementById("ssaMenuClose");

    const tabs = document.querySelectorAll(".ssa-sidebar-tab");
    const tabContents = document.querySelectorAll(".ssa-tab-content");

    const showCategories = document.getElementById("ssaShowCategories");

    const megaToggle = document.getElementById("ssaMegaToggle");
    const megaParent = document.querySelector(".ssa-mega-parent");


    /* ==========================================
       OPEN MOBILE SIDEBAR
    ========================================== */

    function openMenu() {

        if (!sidebar || !overlay || !openButton) return;

        sidebar.inert = false;

        sidebar.classList.add("ssa-open");
        overlay.classList.add("ssa-open");

        document.body.classList.add("ssa-scroll-lock");

        sidebar.setAttribute("aria-hidden", "false");
        openButton.setAttribute("aria-expanded", "true");

        closeButton?.focus();

    }


    /* ==========================================
       CLOSE MOBILE SIDEBAR
    ========================================== */

    function closeMenu() {

        if (!sidebar || !overlay || !openButton) return;

        if (!sidebar.classList.contains("ssa-open")) return;

        sidebar.classList.remove("ssa-open");
        overlay.classList.remove("ssa-open");

        document.body.classList.remove("ssa-scroll-lock");

        openButton.setAttribute("aria-expanded", "false");

        if (openButton.getClientRects().length) {
            openButton.focus();
        } else if (sidebar.contains(document.activeElement)) {
            document.activeElement.blur();
        }

        sidebar.setAttribute("aria-hidden", "true");

        sidebar.inert = true;

    }


    /* ==========================================
       MOBILE MENU EVENTS
    ========================================== */

    if (openButton) {
        openButton.addEventListener("click", openMenu);
    }

    if (closeButton) {
        closeButton.addEventListener("click", closeMenu);
    }

    if (overlay) {
        overlay.addEventListener("click", closeMenu);
    }


    /* ==========================================
       MOBILE MENU & CATEGORY TABS
    ========================================== */

    function activateTab(tabId) {

        tabs.forEach(function (tab) {

            const isActive = tab.dataset.ssaTab === tabId;

            tab.classList.toggle("ssa-active", isActive);

            tab.setAttribute("aria-pressed", String(isActive));

        });

        tabContents.forEach(function (content) {

            content.classList.toggle(
                "ssa-active",
                content.id === tabId
            );

        });

    }

    tabs.forEach(function (tab) {

        tab.addEventListener("click", function () {

            activateTab(tab.dataset.ssaTab);

        });

    });


    /* ==========================================
       OPEN CATEGORIES FROM MOBILE MENU
    ========================================== */

    if (showCategories) {

        showCategories.addEventListener("click", function () {

            activateTab("ssaCategoriesTab");

            document.querySelector(
                '[data-ssa-tab="ssaCategoriesTab"]'
            )?.focus();

        });

    }


    /* ==========================================
       DESKTOP WELLNESS MEGA MENU
    ========================================== */

    function openMegaMenu() {

        if (!megaParent || !megaToggle) return;

        megaParent.classList.add("ssa-mega-open");

        megaToggle.setAttribute("aria-expanded", "true");

    }

    function closeMegaMenu() {

        if (!megaParent || !megaToggle) return;

        megaParent.classList.remove("ssa-mega-open");

        megaToggle.setAttribute("aria-expanded", "false");

    }

    if (megaToggle && megaParent) {

        megaParent.addEventListener("mouseenter", function () {

            openMegaMenu();

        });

        megaParent.addEventListener("mouseleave", function () {

            if (!megaParent.contains(document.activeElement)) {
                closeMegaMenu();
            }

        });

        megaToggle.addEventListener("click", function () {

            if (megaParent.classList.contains("ssa-mega-open")) {

                closeMegaMenu();

            } else {

                openMegaMenu();

            }

        });

        megaParent.addEventListener("focusout", function (event) {

            if (!megaParent.contains(event.relatedTarget)) {

                closeMegaMenu();

            }

        });

        document.addEventListener("click", function (event) {

            if (!megaParent.contains(event.target)) {

                closeMegaMenu();

            }

        });

    }


    /* ==========================================
       CLOSE MENU ON ESCAPE KEY
    ========================================== */

    document.addEventListener("keydown", function (event) {

        if (event.key === "Escape") {

            closeMenu();

            if (megaParent?.classList.contains("ssa-mega-open")) {

                closeMegaMenu();

                megaToggle?.focus();

            }

        }

        // Keep keyboard focus inside the open mobile menu.

        if (
            event.key === "Tab" &&
            sidebar?.classList.contains("ssa-open")
        ) {

            const focusable = Array.from(
                sidebar.querySelectorAll(
                    "a[href], button:not([disabled]), input:not([disabled])"
                )
            ).filter(function (element) {

                return element.getClientRects().length > 0;

            });

            if (!focusable.length) return;

            const first = focusable[0];
            const last = focusable[focusable.length - 1];

            if (event.shiftKey && document.activeElement === first) {

                event.preventDefault();
                last.focus();

            } else if (!event.shiftKey && document.activeElement === last) {

                event.preventDefault();
                first.focus();

            }

        }

    });


    /* ==========================================
       CLOSE MOBILE MENU ON DESKTOP RESIZE
    ========================================== */

    window.addEventListener("resize", function () {

        if (window.innerWidth >= 992) {

            closeMenu();

        } else {

            closeMegaMenu();

        }

    });


    /* ==========================================
       ACTIVE NAVIGATION LINK
    ========================================== */

    function normalizePath(path) {

        return path
            .replace(/\/index\.html$/, "/")
            .replace(/\/+$/, "") || "/";

    }

    const currentPath = normalizePath(window.location.pathname);

    const navLinks = document.querySelectorAll(
        ".ssa-nav-list a.ssa-nav-link"
    );

    navLinks.forEach(function (link) {

        const linkPath = normalizePath(
            new URL(link.href).pathname
        );

        const isActive = linkPath === currentPath;

        link.classList.toggle("ssa-active", isActive);

        if (isActive) {

            link.setAttribute("aria-current", "page");

        } else {

            link.removeAttribute("aria-current");

        }

    });

});


/* ==========================================
   HERO BANNER FUNCTIONALITY
========================================== */

document.addEventListener("DOMContentLoaded", function () {
    const hero = document.querySelector(".ssa-hero");
    if (!hero) return;
    const track = hero.querySelector(".ssa-hero-track");
    const slides = Array.from(hero.querySelectorAll(".ssa-hero-slide"));
    const dots = Array.from(hero.querySelectorAll(".ssa-hero-dot"));
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let current = 0;
    let paused = motion.matches;
    let timer;
    let frame;
    hero.querySelector(".ssa-hero-controls").hidden = false;

    function sync() {
        current = Math.round(track.scrollLeft / track.clientWidth);
        slides.forEach(function (slide, index) {
            slide.tabIndex = index === current ? 0 : -1;
            slide.setAttribute("aria-hidden", String(index !== current));
            dots[index].setAttribute("aria-current", String(index === current));
        });
    }
    function go(index, announce = true) {
        const next = (index + slides.length) % slides.length;
        track.scrollTo({ left: next * track.clientWidth, behavior: motion.matches ? "instant" : "smooth" });
        if (announce) hero.querySelector(".ssa-hero-status").textContent = "Banner " + (next + 1) + " of " + slides.length;
    }
    function schedule() {
        clearInterval(timer);
        if (!paused && !document.hidden && !hero.matches(":hover") && !hero.contains(document.activeElement)) {
            timer = setInterval(function () { go(current + 1, false); }, 6500);
        }
    }
    hero.querySelector(".ssa-hero-prev").addEventListener("click", function () { go(current - 1); });
    hero.querySelector(".ssa-hero-next").addEventListener("click", function () { go(current + 1); });
    dots.forEach(function (dot, index) { dot.addEventListener("click", function () { go(index); }); });
    track.addEventListener("scroll", function () { cancelAnimationFrame(frame); frame = requestAnimationFrame(sync); }, { passive: true });
    hero.addEventListener("mouseenter", schedule);
    hero.addEventListener("mouseleave", schedule);
    hero.addEventListener("focusin", schedule);
    hero.addEventListener("focusout", function () { requestAnimationFrame(schedule); });
    hero.addEventListener("pointerdown", function () { clearInterval(timer); });
    hero.addEventListener("pointerup", schedule);
    hero.addEventListener("pointercancel", schedule);
    hero.addEventListener("keydown", function (event) {
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
            event.preventDefault();
            go(current + (event.key === "ArrowLeft" ? -1 : 1));
        }
    });
    window.addEventListener("resize", function () { track.scrollTo({ left: current * track.clientWidth, behavior: "instant" }); });
    document.addEventListener("visibilitychange", schedule);
    motion.addEventListener("change", function () { paused = motion.matches; schedule(); });
    sync();
    schedule();
});


/* ==========================================
   WELLNESS CATEGORY FUNCTIONALITY
========================================== */

document.addEventListener("DOMContentLoaded", function () {
    const track = document.getElementById("ssaCategoryTrack");
    if (!track) return;
    const previous = document.querySelector(".ssa-category-prev");
    const next = document.querySelector(".ssa-category-next");
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    previous.hidden = next.hidden = false;
    function update() {
        previous.disabled = track.scrollLeft <= 2;
        next.disabled = track.scrollLeft >= track.scrollWidth - track.clientWidth - 2;
    }
    function move(direction) {
        const tile = track.querySelector(".ssa-category-tile");
        const gap = parseFloat(getComputedStyle(track).gap) || 0;
        const step = tile.getBoundingClientRect().width + gap;
        track.scrollBy({ left: direction * step, behavior: motion.matches ? "instant" : "smooth" });
    }
    previous.addEventListener("click", function () { move(-1); });
    next.addEventListener("click", function () { move(1); });
    track.addEventListener("scroll", update, { passive: true });
    track.addEventListener("keydown", function (event) {
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
            event.preventDefault();
            move(event.key === "ArrowLeft" ? -1 : 1);
        }
    });
    window.addEventListener("resize", update);
    const slider = track.closest(".ssa-category-slider");
    let autoplay;
    function scheduleCategories() {
        clearInterval(autoplay);
        if (motion.matches || document.hidden || slider.matches(":hover") || slider.contains(document.activeElement)) return;
        autoplay = setInterval(function () {
            if (track.scrollLeft >= track.scrollWidth - track.clientWidth - 2) {
                track.scrollTo({ left: 0, behavior: "smooth" });
            } else move(1);
        }, 3500);
    }
    slider.addEventListener("mouseenter", scheduleCategories);
    slider.addEventListener("mouseleave", scheduleCategories);
    slider.addEventListener("focusin", scheduleCategories);
    slider.addEventListener("focusout", function () { requestAnimationFrame(scheduleCategories); });
    slider.addEventListener("pointerdown", function () { clearInterval(autoplay); });
    slider.addEventListener("pointerup", scheduleCategories);
    slider.addEventListener("pointercancel", scheduleCategories);
    document.addEventListener("visibilitychange", scheduleCategories);
    motion.addEventListener("change", scheduleCategories);
    scheduleCategories();
    update();
});


document.addEventListener("DOMContentLoaded", function () {
    const form = document.getElementById("ssaNewsletterForm");
    if (!form) return;
    form.addEventListener("submit", function (event) {
        event.preventDefault();
        document.getElementById("ssaNewsletterStatus").textContent = "Newsletter signup is coming soon. Your email has not been submitted or saved.";
    });
});

document.addEventListener("DOMContentLoaded", function () {
    const button = document.querySelector(".ssa-whatsapp-button");
    const status = document.getElementById("ssaWhatsappStatus");
    if (!button || !status) return;
    button.addEventListener("click", function () { status.hidden = !status.hidden; });
    document.addEventListener("keydown", function (event) { if (event.key === "Escape") status.hidden = true; });
});

document.addEventListener("DOMContentLoaded", function () {
    const form = document.getElementById("ssaContactForm");
    if (!form) return;
    form.addEventListener("submit", function (event) {
        event.preventDefault();
        const status = document.getElementById("ssaContactStatus");
        status.textContent = "Message delivery is not connected yet. Your enquiry has not been sent or saved. Please keep your message and try again once contact details are available.";
    });
});

document.addEventListener("DOMContentLoaded", function () {
    const links = document.querySelectorAll(".ssa-mobile-bottom-nav a");
    function syncMobileNav() {
        const path = window.location.pathname.replace(/\/index\.html$/, "/");
        const home = path === "/";
        const active = home ? (window.location.hash === "#products" ? "shop" : "home") : path.startsWith("/wishlist") ? "wishlist" : path.startsWith("/account") ? "account" : "";
        links.forEach(link => {
            if (link.dataset.mobileNav === active) link.setAttribute("aria-current", "page");
            else link.removeAttribute("aria-current");
        });
    }
    window.addEventListener("hashchange", syncMobileNav);
    syncMobileNav();
});

document.addEventListener("DOMContentLoaded", function () {
    const library = document.querySelector(".ssa-journal-library");
    if (!library) return;
    const filters = library.querySelector(".ssa-journal-filters");
    const buttons = filters.querySelectorAll("button");
    const articles = Array.from(library.querySelectorAll(".ssa-journal-card"));
    filters.hidden = false;
    function filter(category) {
        buttons.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.journalFilter === category)));
        let count = 0;
        articles.forEach(article => {
            article.hidden = category !== "all" && article.dataset.journalCategory !== category;
            if (!article.hidden) count++;
        });
        document.getElementById("ssaJournalResults").textContent = count + (count === 1 ? " story" : " stories");
    }
    buttons.forEach(button => button.addEventListener("click", function () { filter(button.dataset.journalFilter); }));
    function openArticle() {
        const article = articles.find(article => "#" + article.id === window.location.hash);
        if (!article) return;
        filter("all");
        article.querySelector("details").open = true;
        requestAnimationFrame(function () { article.scrollIntoView({ block: "start" }); });
    }
    window.addEventListener("hashchange", openArticle);
    openArticle();
});

/* ==========================================
   PRODUCT FUNCTIONALITY
========================================== */

document.addEventListener("DOMContentLoaded", function () {
    const cards = document.querySelectorAll(".ssa-product-card");
    const status = document.getElementById("ssaShopStatus");
    const money = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
    cards.forEach(card => {
        const sale = Number(card.dataset.price);
        const original = Number(card.dataset.originalPrice);
        if (!Number.isFinite(original) || original <= sale || sale <= 0) return;
        const oldPrice = card.querySelector(".ssa-product-original");
        const badge = card.querySelector(".ssa-product-discount");
        oldPrice.textContent = money.format(original);
        oldPrice.setAttribute("aria-label", "Original price " + money.format(original));
        badge.textContent = "Save " + Math.round((original - sale) / original * 100) + "%";
        oldPrice.hidden = badge.hidden = false;
    });
    function read(key) {
        try {
            const value = JSON.parse(localStorage.getItem(key) || "[]");
            return Array.isArray(value) ? value : [];
        } catch { return []; }
    }
    let cart = read("ssa-cart").filter(item => item && typeof item.id === "string" && Number.isInteger(item.quantity) && item.quantity > 0);
    let wishlist = read("ssa-wishlist").filter(id => typeof id === "string");
    function save(key, value) {
        try { localStorage.setItem(key, JSON.stringify(value)); return true; }
        catch { return false; }
    }
    function render() {
        const count = cart.reduce((sum, item) => sum + item.quantity, 0);
        document.querySelectorAll(".ssa-cart-count").forEach(el => { el.textContent = count; });
        document.querySelectorAll('a[href="/cart"]').forEach(el => { el.setAttribute("aria-label", "Shopping cart, " + count + " items"); });
        cards.forEach(card => {
            const name = card.querySelector("h3").textContent;
            const selected = wishlist.includes(card.dataset.productId);
            const button = card.querySelector(".ssa-product-wish");
            button.setAttribute("aria-pressed", String(selected));
            button.setAttribute("aria-label", (selected ? "Remove " : "Save ") + name + (selected ? " from wishlist" : " to wishlist"));
            card.querySelector(".ssa-product-add").setAttribute("aria-label", "Add " + name + " to cart");
        });
    }
    cards.forEach(card => {
        const id = card.dataset.productId;
        const name = card.querySelector("h3").textContent;
        card.querySelector(".ssa-product-wish").addEventListener("click", function () {
            wishlist = wishlist.includes(id) ? wishlist.filter(value => value !== id) : [...wishlist, id];
            const persisted = save("ssa-wishlist", wishlist);
            render();
            status.textContent = name + (wishlist.includes(id) ? " saved to wishlist." : " removed from wishlist.") + (persisted ? "" : " Saved for this visit only.");
        });
        const add = card.querySelector(".ssa-product-add");
        let feedback;
        add.addEventListener("click", function () {
            const existing = cart.find(item => item.id === id);
            if (existing) existing.quantity += 1;
            else cart.push({ id, name, price: Number(card.dataset.price), quantity: 1 });
            const persisted = save("ssa-cart", cart);
            render();
            status.textContent = name + " added to cart." + (persisted ? "" : " Saved for this visit only.");
            add.textContent = "Added to cart ✓";
            clearTimeout(feedback);
            feedback = setTimeout(function () { add.innerHTML = 'Add to cart <span aria-hidden="true">+</span>'; }, 1400);
        });
    });
    render();
});
