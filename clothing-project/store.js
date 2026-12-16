(() => {
        "use strict";

        /* ---------- CONFIG ---------- */
        const WHATSAPP_NUMBER = "2349139656964";
        // Web3Forms access key (safe to be public; emails go to bydistrict09@gmail.com)
        const WEB3FORMS_KEY = "c60d97de-2611-4065-aa6f-3b7049940cad";
        const FORM_ENDPOINT = "https://api.web3forms.com/submit";
        const STORAGE_KEY = "d09_bag_v1";
        const MAX_QTY = 10;
        const LAST_ORDER_KEY = "d09_last_order_v1";
        const PAGE = document.body.dataset.page || "home";

        // Delivery fee per destination (naira). Shown to the customer before they pay.
        // The server holds its own copy and charges from that one, so keep both lists identical.
        const DELIVERY_FEES = {
            "Abia": 5500, "Adamawa": 8000, "Akwa Ibom": 7000, "Anambra": 5000, "Bauchi": 6500,
            "Bayelsa": 7000, "Benue": 6000, "Borno": 9000, "Cross River": 7000, "Delta": 5500,
            "Ebonyi": 5500, "Edo": 4500, "Ekiti": 6000, "Enugu": 5000, "FCT Abuja": 4500,
            "Gombe": 7000, "Imo": 5500, "Jigawa": 7500, "Kaduna": 5500, "Kano": 7000,
            "Katsina": 7500, "Kebbi": 8000, "Kogi": 2000, "Kwara": 6000, "Lagos": 6500,
            "Nasarawa": 5000, "Niger": 5500, "Ogun": 6500, "Ondo": 5500, "Osun": 6000,
            "Oyo": 6000, "Plateau": 6500, "Rivers": 6500, "Sokoto": 8500, "Taraba": 8000,
            "Yobe": 8000, "Zamfara": 8000
        };
        const DELIVERY_STATES = Object.keys(DELIVERY_FEES);

        const PLACEHOLDER_IMG =
            "data:image/svg+xml;utf8," + encodeURIComponent(
            '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 400"><rect width="300" height="400" fill="#ebe7de"/><text x="150" y="205" text-anchor="middle" font-family="sans-serif" font-size="14" font-weight="700" letter-spacing="3" fill="#9c9992">DISTRICT 09</text></svg>');

        /* ---------- CATALOG (single source of truth) ---------- */
        const SHADES = [
            { name: "Black",    cls: "black",   key: "black" },
            { name: "White",    cls: "white",   key: "white" },
            { name: "Burnt Orange", cls: "brown", key: "brown" },
            { name: "Navy Blue", cls: "navy", key: "navy" }
        ];
        const SWATCH_HEX = { black: "#171717", white: "#ffffff", skyblue: "#8dafc0", brown: "#a4501f", trouserbrown: "#3b281e", trousergrey: "#55565b", darkgrey: "#38393c", navy: "#172b4d" };

        const shadesFor = prefix => SHADES.map(s => ({ name: s.name, hex: SWATCH_HEX[s.key], img: `${prefix}_${s.key}.jpg` }));
        const plainTrouserColors = [
            { name: "Black", hex: SWATCH_HEX.black, img: "plain_blackpants.jpg", fit: "contain" },
            { name: "Brown", hex: SWATCH_HEX.trouserbrown, img: "plain_brownpants.jpg", fit: "contain" },
            { name: "Grey", hex: SWATCH_HEX.trousergrey, img: "plain_greypants.jpg", fit: "contain" },
            { name: "Navy Blue", hex: SWATCH_HEX.navy, img: "plain_navybluepants.jpg", fit: "contain" },
            { name: "White", hex: SWATCH_HEX.white, img: "plain_whitepants.jpg", fit: "contain" }
        ];
        const stripedTrouserColors = [
            { name: "Black", hex: SWATCH_HEX.black, img: "stripped_pants.jpg", fit: "contain" },
            { name: "Navy Blue", hex: SWATCH_HEX.navy, img: "striped_navybluepants.jpg", fit: "contain" }
        ];
        const trouserSizes = ["30", "32", "34", "36", "38"];
        const jeansSizes = ["32", "34", "36", "38", "40"];
        const isWaistSized = p => p.category === "trousers" || p.category === "baggy-jeans";

        const PRODUCTS = [
            { id: "classic-henley", category: "henley", group: "classic", status: "available", name: "D09 Classic Henley — Long Sleeve",
              tag: "CLASSIC / LONG SLEEVE", price: 25000, regularPrice: 30000, sizes: ["M", "L", "XL"], colors: shadesFor("plain") },
            { id: "short-sleeve-henley", category: "henley", group: "classic", status: "available", name: "D09 Classic Henley — Short Sleeve",
              tag: "CLASSIC / SHORT SLEEVE", price: 25000, regularPrice: 27000, sizes: ["M", "L", "XL"], colors: shadesFor("short_sleeve").map(c => ["Burnt Orange", "Navy Blue"].includes(c.name) ? { ...c, status: "soon", soldOut: true } : c) },
            { id: "plain-trouser", category: "trousers", group: "trousers", status: "soon", soldOut: true, name: "D09 Plain Trouser",
              tag: "SOLD OUT", waitlist: "NOTIFY ME WHEN BACK", price: 32500, regularPrice: 35000, sizes: trouserSizes, colors: plainTrouserColors,
              note: "Available in waist sizes 30, 32, 34, 36 and 38." },
            { id: "pinstripe-trouser", category: "trousers", group: "trousers", status: "soon", soldOut: true, name: "D09 Pinstripe Trouser",
              tag: "SOLD OUT", waitlist: "NOTIFY ME WHEN BACK", price: 40500, regularPrice: 45000, sizes: trouserSizes, colors: stripedTrouserColors,
              note: "Available in black and navy blue, waist sizes 30, 32, 34, 36 and 38. More colours coming soon." },
            { id: "baggy-jeans", category: "baggy-jeans", group: "baggy-jeans", status: "soon", soldOut: true, name: "D09 Jeans",
              tag: "SOLD OUT", waitlist: "NOTIFY ME WHEN BACK", price: 45000, sizes: jeansSizes, colors: [{ name: "Black", hex: SWATCH_HEX.black, img: "baggy_jeans.jpg", fit: "cover" }],
              note: "Fitted waist, baggy width. Available in waist sizes 32, 34, 36, 38 and 40. Suggested for heights 5'5\" to 6'3\" (see the size guide for the height reference by waist). Sold out for now. Coming soon." },
            { id: "d09-collar-tees", category: "collar-tees", group: "collar-tees", status: "soon", name: "D09 Collar T-Shirt",
              tag: "COMING SOON", image: "collar_tee.jpg", note: "A new Collar T-Shirt collection is on the way.", waitlist: "GET DROP UPDATES" },
            { id: "d09-corporate-shirt", category: "corporate-shirts", group: "corporate-shirts", status: "available", name: "D09 Button Up",
              tag: "BUTTON UP", price: 26500, regularPrice: 30000, sizes: ["M", "L", "XL", "XXL"], colors: [
                { name: "Blue Stripe", hex: "#9dbbe3", img: "corporate_shirt_bluestripe.jpg" },
                { name: "White", hex: SWATCH_HEX.white, img: "corporate_shirt_white.jpg" },
                { name: "Navy Pinstripe", hex: "#34478f", img: "corporate_shirt_navystripe.jpg" }
              ], note: "Long sleeve with the District 09 script on the chest. Sizes M to XXL." }
        ];
        // Henley offer: ₦25,000 from 14 November 2026 to 1 January 2027 (West Africa Time). Keep in step with api/paystack/initialize.js.
        const OFFER_START = Date.parse("2026-11-14T00:00:00+01:00");
        const OFFER_END = Date.parse("2027-01-02T00:00:00+01:00");
        const offerActive = Date.now() >= OFFER_START && Date.now() < OFFER_END;
        PRODUCTS.forEach(p => { if (p.offerPrice && offerActive) { p.regularPrice = p.price; p.price = p.offerPrice; } });
        const byId = Object.fromEntries(PRODUCTS.map(p => [p.id, p]));

        /* ---------- HELPERS ---------- */
        const $ = (sel, root = document) => root.querySelector(sel);
        const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

        /* ---------- ANALYTICS (PostHog) ----------
           Anonymous usage stats only: no names, phones or addresses are ever sent, typed text is masked
           in recordings, and it stays off on localhost and for visitors who send Do Not Track. */
        const POSTHOG_KEY = "phc_BKcEiyDfma5sPxz5Czi2oQvCu2FeCe8A6Xe5JE9RoXii";
        const POSTHOG_HOST = "https://us.i.posthog.com";   // EU project? use https://eu.i.posthog.com
        const analyticsOn = !/^(localhost|127\.0\.0\.1)$/.test(location.hostname) && navigator.doNotTrack !== "1";
        const analyticsQueue = [];
        function track(event, props) {
            if (!analyticsOn) return;
            try {
                if (window.posthog && typeof window.posthog.capture === "function" && window.posthog.__loaded) window.posthog.capture(event, props || {});
                else analyticsQueue.push([event, props || {}]);
            } catch { /* analytics must never break the shop */ }
        }
        function initAnalytics() {
            if (!analyticsOn) return;
            const start = () => {
                try {
                    if (!window.posthog || typeof window.posthog.init !== "function") return;
                    window.posthog.init(POSTHOG_KEY, {
                        api_host: POSTHOG_HOST,
                        autocapture: false,
                        capture_pageview: true,
                        person_profiles: "identified_only",
                        persistence: "localStorage",
                        respect_dnt: true,
                        session_recording: { maskAllInputs: true, maskTextSelector: "#checkoutForm, #cartModal, #contactModal, #trackForm, #accountApp" },
                        loaded: ph => { ph.register({ site_host: location.hostname }); while (analyticsQueue.length) { const [e, p] = analyticsQueue.shift(); ph.capture(e, p); } }
                    });
                } catch { /* ignore */ }
            };
            const tag = document.createElement("script");
            tag.async = true; tag.crossOrigin = "anonymous";
            tag.src = POSTHOG_HOST.replace(".i.posthog.com", "-assets.i.posthog.com") + "/static/array.js";
            tag.onload = start;
            document.head.appendChild(tag);
        }

        const money = n => new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(n);
        const esc = v => String(v).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

        function openWhatsAppUrl(message) {
            return "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(message);
        }
        function openWhatsApp(message) {
            track("whatsapp_click");
            window.open(openWhatsAppUrl(message), "_blank", "noopener,noreferrer");
        }

        /* ---------- STATE ---------- */
        let bag = loadBag();
        const selection = {}; // productId -> { color: index, size: 'M' }
        PRODUCTS.forEach(p => { if (p.status === "available" || p.status === "price-pending") selection[p.id] = { color: 0, size: p.sizes[0], qty: 1 }; });

        function loadBag() {
            try {
                const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
                if (!Array.isArray(raw)) return [];
                // Re-validate against catalog: never trust stored prices.
                return raw.filter(i => {
                    const p = byId[i.id];
                    return p && p.status === "available" &&
                        p.colors.some(c => c.name === i.color && c.status !== "soon") &&
                        p.sizes.includes(i.size) &&
                        Number.isInteger(i.quantity) && i.quantity > 0;
                }).map(i => ({ id: i.id, color: i.color, size: i.size, quantity: Math.min(i.quantity, MAX_QTY) }));
            } catch { return []; }
        }
        function saveBag() {
            try { localStorage.setItem(STORAGE_KEY, JSON.stringify(bag)); } catch { /* private mode */ }
        }

        const lineTotal = i => byId[i.id].price * i.quantity;
        // First-order pricing: shows the regular price struck through beside the first-order price.
        const priceHtml = p => p.regularPrice
            ? `<span class="price-was" aria-label="Regular price ${money(p.regularPrice)}">${money(p.regularPrice)}</span><span class="price-now">${money(p.price)}</span>`
            : money(p.price);
        const firstOrderNote = p => p.regularPrice
            ? `<p class="first-order-note"><strong>Sale price.</strong> Regular price ${money(p.regularPrice)}.</p>` : "";
        const bagTotal = () => bag.reduce((s, i) => s + lineTotal(i), 0);
        const bagCount = () => bag.reduce((s, i) => s + i.quantity, 0);

        function orderLines() {
            return bag.map(i => `${byId[i.id].name} | Color: ${i.color} | Size: ${i.size} | Qty: ${i.quantity} | ${money(lineTotal(i))}`);
        }

        /* ---------- PRODUCT RENDERING ---------- */
        function imgTag(src, alt, fit = "cover") {
            return `<img src="${esc(src)}" alt="${esc(alt)}" class="product-image" style="object-fit:${fit}" loading="lazy" width="600" height="800" onerror="this.onerror=null;this.src='${PLACEHOLDER_IMG}'">`;
        }

        function renderProduct(p) {
            if (p.status === "soldout") {
                return `
                <article class="product-card sold-out" data-category="${p.category}">
                    <div class="image-container">${imgTag(p.image, p.name + " (sold out)")}<div class="sold-out-badge">SOLD OUT</div></div>
                    <span class="tag tag-sold-out">${esc(p.tag)}</span>
                    <div class="product-meta-header">
                        <h3 class="product-title">${esc(p.name)}</h3>
                        <span class="price price-struck">${money(p.price)}</span>
                    </div>
                    <button type="button" class="notify-button" data-action="notify" data-name="${esc(p.name)}">${esc(p.waitlist)}</button>
                </article>`;
            }

            if (p.status === "price-pending") {
                const sel = selection[p.id];
                const single = p.colors.length === 1;
                return `
                <article class="product-card price-pending-card coming-soon-card" data-category="${p.category}" data-id="${p.id}">
                    <div class="image-container">${imgTag(p.colors[0].img, `${p.name} in ${p.colors[0].name}`)}<div class="coming-soon-badge">PRICE TBC</div></div>
                    <span class="tag ${p.soldOut ? "tag-sold-out" : "tag-soon"}">${esc(p.tag)}</span>
                    <div class="product-meta-header">
                        <h3 class="product-title">${esc(p.name)}</h3>
                        <span class="price price-muted">PRICE TBC</span>
                    </div>
                    <p class="product-note">${esc(p.note)}</p>
                    <div class="selection-panel">
                        <div class="option-row">
                            <span class="option-label">Color: <b class="current-color">${esc(p.colors[0].name)}</b></span>
                            <div class="color-swatches" role="group" aria-label="${esc(p.name)} color">
                                ${p.colors.map((c, idx) => `<button type="button" class="swatch${c.soldOut ? " swatch-sold-out" : ""}" data-action="color" data-index="${idx}" style="background:${c.hex}" aria-label="${esc(c.name)}" title="${esc(c.name)}" aria-pressed="${idx === sel.color}" ${single ? "disabled" : ""}></button>`).join("")}
                            </div>
                        </div>
                        <div class="option-row">
                            <span class="option-label">Waist: <b class="current-size">${esc(sel.size)}</b></span>
                            <div class="size-pills" role="group" aria-label="Waist size">
                                ${p.sizes.map(size => `<button type="button" class="size-pill" data-action="size" data-size="${size}" aria-pressed="${size === sel.size}">${size}</button>`).join("")}
                            </div>
                        </div>
                    </div>
                    <button type="button" class="notify-button" data-action="notify" data-name="${esc(p.name)}">${esc(p.waitlist)}</button>
                </article>`;
            }

            if (p.status === "soon") {
                return `
                <article class="product-card coming-soon-card${p.soldOut ? "" : " is-preview-blurred"}" data-category="${p.category}">
                    <div class="image-container${p.images ? " has-image-pair" : ""}">${p.images
                        ? `<div class="coming-soon-image-pair">${p.images.map((image, index) => imgTag(image, `${p.name} preview ${index + 1} — coming soon`)).join("")}</div>`
                        : imgTag(p.image, p.name + " — coming soon")}<div class="coming-soon-badge">${p.soldOut ? "SOLD OUT · COMING SOON" : "COMING SOON"}</div></div>
                    <span class="tag ${p.soldOut ? "tag-sold-out" : "tag-soon"}">${esc(p.tag)}</span>
                    <div class="product-meta-header">
                        <h3 class="product-title">${esc(p.name)}</h3>
                        <span class="price price-muted">PREVIEW</span>
                    </div>
                    <p class="product-note">${esc(p.note)}</p>
                    <button type="button" class="notify-button" data-action="notify" data-name="${esc(p.notifyName || p.name)}">${esc(p.waitlist)}</button>
                </article>`;
            }

            const sel = selection[p.id];
            const single = p.colors.length === 1;
            return `
            <article class="product-card is-available" data-category="${p.category}" data-id="${p.id}">
                <div class="image-container${p.colors[0].status === "soon" ? " color-preview-coming-soon" : ""}">${imgTag(p.colors[0].img, `${p.name} in ${p.colors[0].name}${p.colors[0].status === "soon" ? " — coming soon" : ""}`, p.colors[0].fit || "cover")}</div>
                <span class="tag">${esc(p.tag)}</span>
                <div class="product-meta-header">
                    <h3 class="product-title">${esc(p.name)}</h3>
                    <span class="price">${priceHtml(p)}</span>
                </div>

                <div class="selection-panel">
                    <div class="option-row">
                        <span class="option-label">Color: <b class="current-color">${esc(p.colors[0].name)}</b></span>
                        <div class="color-swatches" role="group" aria-label="Color">
                            ${p.colors.map((c, idx) => `
                                <button type="button" class="swatch${c.soldOut ? " swatch-sold-out" : ""}" data-action="color" data-index="${idx}"
                                    style="background:${c.hex}" aria-label="${esc(c.name)}${c.soldOut ? " — sold out" : c.status === "soon" ? " — coming soon" : ""}" title="${esc(c.name)}${c.soldOut ? " — sold out" : c.status === "soon" ? " — coming soon" : ""}"
                                    aria-pressed="${idx === sel.color}" ${single ? "disabled" : ""}></button>`).join("")}
                        </div>
                    </div>
                    <div class="option-row">
                        <span class="option-label">Size: <b class="current-size">${esc(sel.size)}</b></span>
                        <div class="size-pills" role="group" aria-label="Size">
                            ${p.sizes.map(s => `<button type="button" class="size-pill" data-action="size" data-size="${s}" aria-pressed="${s === sel.size}">${s}</button>`).join("")}
                        </div>
                    </div>
                    <div class="option-row">
                        <span class="option-label">Quantity</span>
                        <div class="qty-stepper" role="group" aria-label="Quantity">
                            <button type="button" data-action="qty-dec" aria-label="Decrease quantity" disabled>&minus;</button>
                            <span class="qty-value" aria-live="polite">${sel.qty || 1}</span>
                            <button type="button" data-action="qty-inc" aria-label="Increase quantity">+</button>
                        </div>
                    </div>
                </div>

                <button type="button" class="add-to-bag-btn" data-action="add">ADD TO BAG</button>
                <button type="button" class="buy-now-btn" data-action="buy">BUY IT NOW</button>
            </article>`;
        }

        // Hold preloaded images and decode them before a shopper picks another color.
        const preloadedColorImages = new Map();
        function preloadAvailableColorImages() {
            const sources = [...new Set(PRODUCTS
                .filter(product => product.status === "available")
                .flatMap(product => product.colors.map(color => color.img))
                .filter(Boolean)
                .map(img => cutoutSrc(img)))];
            const preload = () => {
                for (const src of sources) {
                    if (preloadedColorImages.has(src)) continue;
                    const image = new Image();
                    image.decoding = "async";
                    image.fetchPriority = "auto";
                    preloadedColorImages.set(src, image);
                    image.src = src;
                    if (typeof image.decode === "function") image.decode().catch(() => {});
                }
            };
            if ("requestIdleCallback" in window) window.requestIdleCallback(preload, { timeout: 400 });
            else window.setTimeout(preload, 250);
        }

        function renderProducts() {
            const groups = [
                { id: "classic", category: "henley", title: "CLASSIC HENLEYS", note: "Choose long sleeve or short sleeve. Each style has the same easy-to-shop color and size options." },
                { id: "corporate-shirts", category: "corporate-shirts", title: "BUTTON UPS", note: "₦26,500. Blue Stripe, White and Navy Pinstripe, with the District 09 script on the chest. Sizes M to XXL." },
                { id: "trousers", category: "trousers", title: "CORPORATE TROUSERS", note: "Plain trousers ₦32,500, pinstripe trousers ₦40,500. Plain colors: Black, Brown, Grey, Navy Blue, and White. Pinstripe colors: Black and Navy Blue. Waist sizes 30, 32, 34, 36 and 38." },
                { id: "baggy-jeans", category: "baggy-jeans", title: "JEANS", note: "Fitted waist, baggy width. ₦45,000, in waist sizes 32 to 40." },
                { id: "collar-tees", category: "collar-tees", title: "COLLAR T-SHIRT", note: "A new Collar T-Shirt collection is on the way. Sign up for updates when it arrives." }
            ];
            $("#productSections").innerHTML = groups.map(group => `
                <section class="product-group" data-group="${group.id}" data-category="${group.category}" aria-label="${group.title}">
                    <div class="product-group-heading"><h3>${group.title}</h3><p>${group.note}</p></div>
                    <div class="product-grid">${PRODUCTS.filter(p => p.group === group.id).map(renderProduct).join("")}</div>
                </section>`).join("");
        }

        /* Model photos shown as extra swipeable slides on a product page, per product and colour. */
        const MODEL_PHOTOS = {
            "classic-henley|Black": [
                ["photos/model-1.jpg", "Two models wearing the black long-sleeve henley"],
                ["photos/model-4.jpg", "Two models in black henleys and trousers"],
                ["photos/model-6.jpg", "Models in black henleys photographed from below"],
                ["photos/model-7.jpg", "Model in the black long-sleeve henley looking at a phone"]
            ],
            "classic-henley|White": [
                ["photos/model-12.jpg", "Model in the white long-sleeve henley with his arms crossed"],
                ["photos/model-9.jpg", "Model in the white long-sleeve henley and black trousers against a white backdrop"],
                ["photos/model-8.jpg", "Model in the white long-sleeve henley with her arms crossed"]
            ],
            "classic-henley|Burnt Orange": [
                ["photos/model-3.jpg", "Model wearing the burnt orange long-sleeve henley"],
                ["photos/model-2.jpg", "Model in the burnt orange long-sleeve henley beside a model in the white short-sleeve henley"],
                ["photos/model-5.jpg", "Models in the burnt orange long-sleeve and white short-sleeve henleys"]
            ],
            "short-sleeve-henley|White": [
                ["photos/model-2.jpg", "Model in the white short-sleeve henley beside a model in the burnt orange long-sleeve henley"],
                ["photos/model-5.jpg", "Models in the white short-sleeve and burnt orange long-sleeve henleys"]
            ]
        };

        function renderGallery(card, p, color) {
            const frame = $(".image-container", card);
            let pg = frame.parentNode.classList.contains("pg-track") ? frame.parentNode.parentNode : null;
            if (!pg) {
                pg = document.createElement("div");
                pg.className = "pg";
                pg.innerHTML = '<div class="pg-track"></div><button type="button" class="pg-nav pg-prev" aria-label="Previous photo" hidden>&lsaquo;</button><button type="button" class="pg-nav pg-next" aria-label="Next photo" hidden>&rsaquo;</button><div class="pg-dots" hidden></div>';
                frame.parentNode.insertBefore(pg, frame);
                $(".pg-track", pg).appendChild(frame);
                const track = $(".pg-track", pg);
                const go = dir => track.scrollBy({ left: dir * track.clientWidth, behavior: "smooth" });
                $(".pg-prev", pg).addEventListener("click", () => go(-1));
                $(".pg-next", pg).addEventListener("click", () => go(1));
                track.addEventListener("scroll", () => {
                    const i = Math.round(track.scrollLeft / Math.max(track.clientWidth, 1));
                    $$(".pg-dot", pg).forEach((d, n) => d.setAttribute("aria-current", String(n === i)));
                }, { passive: true });
                // Auto-advance every 4 seconds; pauses while the shopper is hovering, touching or focused on it.
                const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
                let paused = false, resumeT = null;
                const slides = () => track.children.length;
                setInterval(() => {
                    if (reduce || paused || document.hidden || slides() < 2 || !document.body.contains(track)) return;
                    const i = Math.round(track.scrollLeft / Math.max(track.clientWidth, 1));
                    track.scrollTo({ left: ((i + 1) % slides()) * track.clientWidth, behavior: "smooth" });
                }, 4000);
                const hold = () => { paused = true; clearTimeout(resumeT); };
                const release = (delay) => { clearTimeout(resumeT); resumeT = setTimeout(() => { paused = false; }, delay); };
                pg.addEventListener("mouseenter", hold);
                pg.addEventListener("mouseleave", () => release(800));
                pg.addEventListener("focusin", hold);
                pg.addEventListener("focusout", () => release(800));
                pg.addEventListener("touchstart", hold, { passive: true });
                pg.addEventListener("touchend", () => release(6000), { passive: true });
            }
            const track = $(".pg-track", pg);
            $$(".pg-photo", track).forEach(n => n.remove());
            const photos = MODEL_PHOTOS[p.id + "|" + color.name] || [];
            photos.forEach(([src, alt]) => {
                const d = document.createElement("div");
                d.className = "pg-photo";
                d.innerHTML = `<img src="${esc(src)}" alt="${esc(alt)}" width="900" height="1125" loading="lazy">`;
                track.appendChild(d);
            });
            track.scrollLeft = 0;
            const many = photos.length > 0;
            const dots = $(".pg-dots", pg);
            dots.hidden = !many;
            $$(".pg-nav", pg).forEach(b => { b.hidden = !many; });
            dots.innerHTML = many ? Array.from({ length: photos.length + 1 }, (_, n) => `<button type="button" class="pg-dot" aria-label="Photo ${n + 1}" aria-current="${n === 0}"></button>`).join("") : "";
            $$(".pg-dot", dots).forEach((b, n) => b.addEventListener("click", () => track.scrollTo({ left: n * track.clientWidth, behavior: "smooth" })));
        }

        /* Desktop only: hovering a product picture shows a model wearing it (when we have a photo for that colour). */
        const HOVER_PHOTOS = !!(window.matchMedia && window.matchMedia("(hover: hover) and (min-width: 900px)").matches);
        function syncHoverPhoto(card, colorIndex) {
            if (!HOVER_PHOTOS || !card || card.closest("#productPage")) return;
            const p = byId[card.dataset.cardId];
            const container = $(".image-container", card);
            if (!p || !container) return;
            const pressed = $$("[data-card-color]", card).findIndex(d => d.getAttribute("aria-pressed") === "true");
            const idx = Number.isInteger(colorIndex) ? colorIndex : Math.max(pressed, 0);
            const color = p.colors[idx];
            const photos = color && color.status !== "soon" ? MODEL_PHOTOS[p.id + "|" + color.name] : null;
            let el = $(".hover-photo", container);
            if (!photos || !photos.length) { if (el) el.remove(); return; }
            if (!el) {
                el = document.createElement("img");
                el.className = "hover-photo"; el.alt = ""; el.setAttribute("aria-hidden", "true"); el.loading = "lazy"; el.decoding = "async";
                container.appendChild(el);
            }
            if (!el.src.endsWith(photos[0][0])) el.src = photos[0][0];
        }

        function setColor(card, p, index) {
            const color = p.colors[index];
            if (!color) return;
            selection[p.id].color = index;
            $$(".swatch", card).forEach((b, i) => b.setAttribute("aria-pressed", String(i === index)));
            $(".current-color", card).textContent = color.name;

            const image = $(".product-image", card);
            const imageContainer = image.closest(".image-container");
            const addButton = $(".add-to-bag-btn", card);
            const comingSoon = color.status === "soon";
            imageContainer.classList.toggle("color-preview-coming-soon", comingSoon);
            imageContainer.classList.toggle("color-preview-sold-out", !!color.soldOut);
            image.style.objectFit = color.fit || "cover";
            image.style.objectPosition = color.position || "center center";
            image.alt = `${p.name} in ${color.name}${color.soldOut ? " — sold out" : comingSoon ? " — coming soon" : ""}`;
            if (addButton) {
                addButton.disabled = comingSoon;
                addButton.textContent = color.soldOut ? "SOLD OUT" : comingSoon ? "COMING SOON" : "ADD TO BAG";
            }
            const buyButton = $(".buy-now-btn", card);
            if (buyButton) buyButton.hidden = comingSoon;
            // Swap immediately; browser cache is warmed for available variants during idle time.
            if (card.closest("#productPage") && !comingSoon) {
                // Single-product page: show the background-free cutout, falling back to the original photo.
                image.dataset.fallback = color.img; image.dataset.fit = color.fit || "cover";
                image.onerror = function () { this.onerror = null; this.src = this.dataset.fallback; this.style.objectFit = this.dataset.fit; this.parentNode.classList.remove("card-cutout"); };
                imageContainer.classList.add("card-cutout");
                image.style.objectFit = "contain";
                image.src = cutoutSrc(color.img);
                renderGallery(card, p, color);
            } else {
                image.src = color.img;
            }
        }

        function setQty(card, p, qty) {
            qty = Math.max(1, Math.min(MAX_QTY, qty));
            selection[p.id].qty = qty;
            const v = $(".qty-value", card); if (v) v.textContent = qty;
            const dec = $('[data-action="qty-dec"]', card), inc = $('[data-action="qty-inc"]', card);
            if (dec) dec.disabled = qty <= 1;
            if (inc) inc.disabled = qty >= MAX_QTY;
        }

        function setSize(card, p, size) {
            selection[p.id].size = size;
            $$(".size-pill", card).forEach(b => b.setAttribute("aria-pressed", String(b.dataset.size === size)));
            $(".current-size", card).textContent = size;
        }

        function onGridClick(e) {
            const btn = e.target.closest("[data-action]");
            if (!btn) return;
            const action = btn.dataset.action;

            if (action === "notify") {
                openWhatsApp(`Hello District 09. Please notify me when ${btn.dataset.name} is available.`);
                return;
            }

            const card = btn.closest(".product-card");
            const p = card && byId[card.dataset.id];
            if (!p) return;

            if (action === "color") { setColor(card, p, Number(btn.dataset.index)); track("colour_selected", { product_id: p.id, colour: p.colors[selection[p.id].color].name }); }
            else if (action === "qty-dec") { setQty(card, p, (selection[p.id].qty || 1) - 1); }
            else if (action === "qty-inc") { setQty(card, p, (selection[p.id].qty || 1) + 1); }
            else if (action === "size") { setSize(card, p, btn.dataset.size); track("size_selected", { product_id: p.id, size: btn.dataset.size }); }
            else if (action === "buy") {
                const s = selection[p.id];
                if (p.colors[s.color]?.status === "soon") return;
                addItem(p.id, p.colors[s.color].name, s.size, s.qty);
                track("buy_now", { product_id: p.id, product_name: p.name, colour: p.colors[s.color].name, size: s.size, quantity: s.qty || 1, price: p.price });
                showCheckoutForm();
                openModal("checkoutModal");
            }
            else if (action === "add") {
                const s = selection[p.id];
                if (p.colors[s.color]?.status === "soon") return;
                addItem(p.id, p.colors[s.color].name, s.size, s.qty);
                track("added_to_bag", { product_id: p.id, product_name: p.name, colour: p.colors[s.color].name, size: s.size, quantity: s.qty || 1, price: p.price });
                setQty(card, p, 1);
                const original = "ADD TO BAG";
                btn.textContent = "ADDED ✓";
                btn.classList.add("added");
                clearTimeout(btn._t);
                btn._t = setTimeout(() => { btn.textContent = original; btn.classList.remove("added"); }, 1200);
            }
        }

        /* ---------- FILTERS ---------- */
        function filterCategory(category) {
            let shown = 0;
            $$(".product-card").forEach(card => {
                const match = category === "all" || card.dataset.category === category;
                card.hidden = !match;
                if (match) shown++;
            });
            $$(".product-group").forEach(group => {
                group.hidden = category !== "all" && group.dataset.category !== category;
            });
            $$(".filter-btn").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.filter === category)));
            const status = $("#filterStatus");
            if (status) status.textContent = `${shown} product${shown === 1 ? "" : "s"} shown`;
        }

        /* ---------- BAG ---------- */
        function addItem(id, color, size, qty) {
            qty = Math.max(1, Math.min(MAX_QTY, Number(qty) || 1));
            const existing = bag.find(i => i.id === id && i.color === color && i.size === size);
            if (existing) existing.quantity = Math.min(existing.quantity + qty, MAX_QTY);
            else bag.push({ id, color, size, quantity: qty });
            renderCart();
            const badge = $("#cartBadge");
            badge.classList.remove("bump");
            void badge.offsetWidth;
            badge.classList.add("bump");
        }

        function changeQuantity(index, delta) {
            const item = bag[index];
            if (!item) return;
            item.quantity = Math.min(item.quantity + delta, MAX_QTY);
            if (item.quantity <= 0) bag.splice(index, 1);
            renderCart();
        }

        function removeItem(index) {
            bag.splice(index, 1);
            renderCart();
        }

        function renderCart() {
            saveBag();
            const empty = bag.length === 0;
            const count = bagCount();
            $("#cartCount").textContent = count;
            $("#cartCount").hidden = count === 0;
            $("#cartBadge").setAttribute("aria-label", `Bag, ${count} item${count === 1 ? "" : "s"}`);
            $("#cartTotal").textContent = money(bagTotal());
            $("#cartCheckoutBtn").disabled = empty;
            $("#cartWhatsAppBtn").disabled = empty;

            $("#cartItems").innerHTML = empty
                ? '<p class="cart-empty">Your bag is currently empty.</p>'
                : bag.map((item, idx) => {
                    const p = byId[item.id];
                    return `
                    <div class="cart-item">
                        <div class="cart-item-details">
                            <strong>${esc(p.name)}</strong>
                            <p>Shade: ${esc(item.color)} | Size: ${esc(item.size)}</p>
                            <p>${money(p.price)} each</p>
                            <div class="cart-item-actions">
                                <button type="button" data-cart="dec" data-index="${idx}" aria-label="Decrease quantity of ${esc(p.name)}">−</button>
                                <span aria-label="Quantity">${item.quantity}</span>
                                <button type="button" data-cart="inc" data-index="${idx}" aria-label="Increase quantity of ${esc(p.name)}" ${item.quantity >= MAX_QTY ? "disabled" : ""}>+</button>
                                <button type="button" class="remove-item" data-cart="remove" data-index="${idx}">Remove</button>
                            </div>
                        </div>
                        <strong>${money(lineTotal(item))}</strong>
                    </div>`;
                }).join("");

            // checkout summary
            $("#checkoutItems").innerHTML = empty
                ? "<p>Your bag is empty.</p>"
                : bag.map(i => `<p>${esc(byId[i.id].name)} — ${esc(i.color)}, Size ${esc(i.size)}, Qty ${i.quantity} — ${money(lineTotal(i))}</p>`).join("");
            updateCheckoutTotals();
        }

        /* ---------- DELIVERY FEE ---------- */
        function selectedState() {
            const el = $("#customerState");
            return el ? el.value : "";
        }
        function deliveryFee() {
            const state = selectedState();
            return Object.prototype.hasOwnProperty.call(DELIVERY_FEES, state) ? DELIVERY_FEES[state] : null;
        }
        function updateCheckoutTotals() {
            if (!$("#checkoutTotal")) return;
            const fee = deliveryFee();
            const products = bagTotal();
            $("#checkoutProductTotal").textContent = money(products);
            const fo = $("#checkoutFirstOrderNote"); if (fo) fo.hidden = !bag.some(i => byId[i.id] && byId[i.id].regularPrice);
            $("#checkoutDeliveryLabel").textContent = fee === null ? "Delivery fee" : `Delivery to ${selectedState()}`;
            $("#checkoutDeliveryFee").textContent = fee === null ? "Choose your state" : money(fee);
            $("#checkoutTotalLabel").textContent = fee === null ? "Total (before delivery)" : "Total to pay";
            $("#checkoutTotal").textContent = money(products + (fee || 0));
        }

        function checkoutWhatsApp() {
            if (!bag.length) return;
            const state = selectedState();
            const fee = deliveryFee();
            const lines = [
                "Hello District 09, I would like to place an order.",
                "",
                ...orderLines().map(l => "- " + l),
                "",
                `Product total: ${money(bagTotal())}`
            ];
            if (fee !== null) {
                lines.push(`Delivery to ${state}: ${money(fee)}`, `Total with delivery: ${money(bagTotal() + fee)}`);
                lines.push("Please confirm availability and payment details.");
            } else {
                lines.push("Please confirm availability, delivery fee, and payment details.");
            }
            openWhatsApp(lines.join("\n"));
        }

        /* ---------- MODALS (focus trap + restore) ---------- */
        const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]):not(.honeypot), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
        const modalStack = [];

        function openModal(id) {
            const modal = document.getElementById(id);
            if (!modal || modal.classList.contains("open")) return;
            modal.dataset.returnFocus = "1";
            modal._opener = document.activeElement;
            modal.classList.add("open");
            document.body.classList.add("modal-open");
            modalStack.push(modal);
            const target = $(FOCUSABLE, $(".modal-card", modal));
            if (target) target.focus();
        }

        function closeModal(modal) {
            if (!modal || !modal.classList.contains("open")) return;
            modal.classList.remove("open");
            const i = modalStack.indexOf(modal);
            if (i > -1) modalStack.splice(i, 1);
            if (!modalStack.length) document.body.classList.remove("modal-open");
            if (modal._opener && document.contains(modal._opener)) modal._opener.focus();
        }

        function swapModal(fromId, toId) {
            const from = document.getElementById(fromId);
            const opener = from._opener;
            closeModal(from);
            openModal(toId);
            document.getElementById(toId)._opener = opener;
        }

        document.addEventListener("keydown", e => {
            const top = modalStack[modalStack.length - 1];
            if (!top) return;
            if (e.key === "Escape") { closeModal(top); return; }
            if (e.key === "Tab") {
                const items = $$(FOCUSABLE, top).filter(el => el.offsetParent !== null);
                if (!items.length) return;
                const first = items[0], last = items[items.length - 1];
                if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
                else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
            }
        });

        /* ---------- EMAIL (Web3Forms) ---------- */
        async function sendEmailForm(data) {
            const controller = new AbortController();
            const timer = setTimeout(() => controller.abort(), 15000);
            try {
                const res = await fetch(FORM_ENDPOINT, {
                    method: "POST",
                    headers: { "Content-Type": "application/json", "Accept": "application/json" },
                    body: JSON.stringify({
                        access_key: WEB3FORMS_KEY,
                        from_name: "District 09 Website",
                        subject: data._subject || "New District 09 message",
                        ...Object.fromEntries(Object.entries(data).filter(([k]) => k !== "_subject"))
                    }),
                    signal: controller.signal
                });
                let result = {};
                try { result = await res.json(); } catch { /* non-JSON */ }
                if (!res.ok || result.success === false || result.success === "false") {
                    throw new Error(result.message || "Submission failed");
                }
                return result;
            } finally {
                clearTimeout(timer);
            }
        }

        function makeOrderRef() {
            return "D09-" + Date.now().toString(36).toUpperCase().slice(-6);
        }

        /* ---------- CHECKOUT / PAYSTACK ---------- */
        async function updatePaymentModeNotice() {
            const note = $("#paymentModeNotice");
            try {
                const res = await fetch("/api/paystack/status", { headers: { "Accept": "application/json" } });
                const info = await res.json();
                if (!res.ok || !info.configured) {
                    note.textContent = "Online payment is temporarily unavailable. You can still send your order through WhatsApp.";
                    note.classList.add("live");
                    return;
                }
                if (info.mode === "test") {
                    note.textContent = "Paystack TEST MODE — no real money will be charged while the store is being tested.";
                    note.classList.remove("live");
                } else if (window.location.hostname.endsWith(".manus.computer")) {
                    note.textContent = "A Paystack LIVE key is configured, but live payments are disabled in Preview. Checkout will only work on the published store after approval.";
                    note.classList.add("live");
                    $("#checkoutSubmit").disabled = true;
                    $("#checkoutSubmit").textContent = "LIVE PAYMENTS DISABLED IN PREVIEW";
                } else {
                    note.textContent = "Paystack LIVE MODE — completing checkout processes a real payment to the store.";
                    note.classList.add("live");
                }
            } catch {
                note.textContent = "Secure Paystack checkout is being checked. If it is unavailable, order via WhatsApp.";
            }
        }

        /* ---------- ACCOUNT (optional sign-in) ---------- */
        let currentCustomer = null;
        function identifyCustomer(c) {
            try {
                if (c && window.posthog && window.posthog.__loaded && typeof window.posthog.identify === "function") {
                    window.posthog.identify("customer_" + c.id, { email: c.email, name: c.name || undefined });
                }
            } catch { /* analytics must never break the shop */ }
        }
        function applyCustomer(c) {
            currentCustomer = c || null;
            $$("[data-account-link]").forEach(a => { a.textContent = c ? "MY ACCOUNT" : "SIGN IN"; });
            if (c) { if (analyticsOn) { const t = setInterval(() => { if (window.posthog && window.posthog.__loaded) { clearInterval(t); identifyCustomer(c); } }, 500); setTimeout(() => clearInterval(t), 10000); } }
        }
        function prefillCheckout() {
            const c = currentCustomer;
            if (!c) return;
            const set = (sel, v) => { const el = $(sel); if (el && v && !el.value) el.value = v; };
            set("#customerName", c.name); set("#customerEmail", c.email); set("#customerPhone", c.phone);
            set("#customerState", c.state); set("#customerCity", c.city); set("#customerAddress", c.address);
        }
        let accountsAvailable = false;
        let customerReady = Promise.resolve();
        async function loadCustomer() {
            try {
                const r = await fetch("/api/account/me", { credentials: "same-origin" });
                if (!r.ok) return;
                const data = await r.json();
                accountsAvailable = data.available === true;
                applyCustomer(data.customer);
            } catch { /* signed-out is fine */ }
        }

        /* ---------- SAVE DETAILS AFTER PAYMENT ---------- */
        const SAVED_KEY = "d09_saved_details_v1";
        function rememberOrderDetails(reference, c) {
            try { sessionStorage.setItem(SAVED_KEY, JSON.stringify({ reference, name: c.name, email: c.email, phone: c.phone, state: c.state, city: c.city, address: c.address })); } catch { /* private mode */ }
        }
        function takeOrderDetails(reference) {
            try {
                const raw = sessionStorage.getItem(SAVED_KEY);
                sessionStorage.removeItem(SAVED_KEY);
                const d = raw ? JSON.parse(raw) : null;
                return d && d.reference === reference && d.email ? d : null;
            } catch { return null; }
        }
        async function acctApi(path, method, data) {
            const r = await fetch("/api/account/" + path, {
                method, credentials: "same-origin",
                headers: data ? { "Content-Type": "application/json" } : undefined,
                body: data ? JSON.stringify(data) : undefined
            });
            let json = {};
            try { json = await r.json(); } catch { /* ignore */ }
            if (!r.ok) throw new Error(json.error || "Something went wrong. Please try again.");
            return json;
        }
        async function offerSaveDetails(reference) {
            const box = $("#saveDetails");
            if (!box) return;
            box.hidden = true; box.innerHTML = "";
            const details = takeOrderDetails(reference);
            await customerReady;
            if (!details || currentCustomer || !accountsAvailable) return;

            const msgEl = () => box.querySelector(".save-msg");
            const setMsg = (t, ok) => { const m = msgEl(); if (m) { m.textContent = t || ""; m.className = "checkout-message save-msg" + (t && !ok ? " error" : ""); } };
            const busy = (btn, on, text) => { btn.disabled = on; btn.textContent = on ? text : btn.dataset.label; };
            const close = () => { box.hidden = true; box.innerHTML = ""; };
            let wantsUpdates = false;

            function viewOffer() {
                box.hidden = false;
                box.innerHTML = `
                    <h3>SAVE YOUR DETAILS FOR NEXT TIME</h3>
                    <p>Skip typing your name and address on your next order. We&rsquo;ll email a 6-digit code to <strong>${esc(details.email)}</strong> to confirm it&rsquo;s you. No password needed.</p>
                    <label class="consent"><input type="checkbox" id="saveConsent"> <span>Email me about new drops and offers. You can untick this any time.</span></label>
                    <p class="checkout-message save-msg" aria-live="polite"></p>
                    <button type="button" class="button button-block" id="saveSend" data-label="SEND ME A CODE">SEND ME A CODE</button>
                    <button type="button" class="button button-secondary button-block" id="saveSkip">NO THANKS</button>`;
                box.querySelector("#saveSkip").addEventListener("click", close);
                box.querySelector("#saveSend").addEventListener("click", async e => {
                    const btn = e.currentTarget;
                    wantsUpdates = box.querySelector("#saveConsent").checked;
                    busy(btn, true, "SENDING…");
                    try {
                        await acctApi("request-code", "POST", { email: details.email, _honey: "" });
                        track("save_details_code_sent");
                        viewCode();
                    } catch (err) { setMsg(err.message); busy(btn, false); }
                });
            }
            function viewCode() {
                box.innerHTML = `
                    <h3>ENTER YOUR CODE</h3>
                    <p>We sent a 6-digit code to <strong>${esc(details.email)}</strong>. It can take a minute, and may land in spam.</p>
                    <div class="checkout-field full"><input id="saveCode" class="code-input" inputmode="numeric" autocomplete="one-time-code" maxlength="6" aria-label="6-digit code"></div>
                    <p class="checkout-message save-msg" aria-live="polite"></p>
                    <button type="button" class="button button-block" id="saveConfirm" data-label="SAVE MY DETAILS">SAVE MY DETAILS</button>
                    <button type="button" class="button button-secondary button-block" id="saveSkip">NO THANKS</button>`;
                const input = box.querySelector("#saveCode");
                input.focus();
                box.querySelector("#saveSkip").addEventListener("click", close);
                box.querySelector("#saveConfirm").addEventListener("click", async e => {
                    const btn = e.currentTarget;
                    const code = input.value.trim();
                    if (!/^\d{6}$/.test(code)) { setMsg("Enter the 6-digit code from your email."); input.focus(); return; }
                    busy(btn, true, "SAVING…");
                    try {
                        const { customer } = await acctApi("verify-code", "POST", { email: details.email, code });
                        const phone = /^[+0-9\s\-()]{7,25}$/.test(details.phone || "") ? details.phone : "";
                        const saved = await acctApi("me", "POST", {
                            name: details.name, phone, state: details.state, city: details.city, address: details.address,
                            marketing_consent: wantsUpdates || customer.marketing_consent === true
                        });
                        applyCustomer(saved.customer);
                        track("details_saved_after_checkout", { marketing_consent: saved.customer.marketing_consent });
                        box.innerHTML = `
                            <h3>DETAILS SAVED</h3>
                            <p>Next time your name, phone and delivery address fill in automatically at checkout.${saved.customer.marketing_consent ? " We&rsquo;ll email you about new drops and offers." : ""}${saved.welcomed ? " A confirmation email is on its way." : ""}</p>
                            <a class="button" href="shop.html">CONTINUE SHOPPING</a>
                            <button type="button" class="button button-secondary" id="savedSignOut">SIGN OUT</button>`;
                        const out = box.querySelector("#savedSignOut");
                        out.addEventListener("click", async () => {
                            out.disabled = true;
                            try { await acctApi("logout", "POST"); } catch { /* cookie may already be gone */ }
                            applyCustomer(null);
                            box.innerHTML = `<h3>SIGNED OUT</h3><p>You&rsquo;ve been signed out. Sign in any time to see your orders.</p><a class="button" href="shop.html">CONTINUE SHOPPING</a>`;
                        });
                    } catch (err) { setMsg(err.message); busy(btn, false); }
                });
            }
            viewOffer();
        }
        window.D09 = { DELIVERY_STATES, track, applyCustomer, getCustomer: () => currentCustomer };

        let acceptPriceChange = false;
        function showCheckoutForm() {
            acceptPriceChange = false;
            const submitBtn = $("#checkoutSubmit"); if (submitBtn) { delete submitBtn.dataset.label; submitBtn.textContent = "CONTINUE TO PAYSTACK"; }
            prefillCheckout();
            $("#checkoutFormView").hidden = false;
            $("#checkoutSuccessView").hidden = true;
            const msg = $("#checkoutMessage");
            msg.textContent = "";
            msg.classList.remove("error");
        }

        function showPaymentResult(title, message, reference, whatsappMessage, options = {}) {
            $("#checkoutFormView").hidden = true;
            $("#checkoutSuccessView").hidden = false;
            $("#successEyebrow").textContent = options.eyebrow || "PAYMENT UPDATE";
            $("#successTitle").textContent = title;
            $("#successMessage").textContent = message;
            $("#successRef").textContent = reference ? "Reference: " + reference : "";
            const whatsapp = $("#successWhatsApp");
            whatsapp.hidden = !whatsappMessage;
            if (whatsappMessage) whatsapp.href = openWhatsAppUrl(whatsappMessage);
            const track = $("#successTrack");
            if (track) {
                track.hidden = !(reference && options.track);
                if (reference) track.href = "track.html?reference=" + encodeURIComponent(reference);
            }
            if (!$("#checkoutModal").classList.contains("open")) openModal("checkoutModal");
            $("#successTitle").focus();
        }

        async function handlePaymentReturn() {
            const params = new URLSearchParams(window.location.search);
            const reference = params.get("reference");
            const paymentState = params.get("payment");
            if (!reference && paymentState !== "cancelled") return;

            window.history.replaceState({}, "", window.location.pathname + window.location.hash);
            if (!reference) {
                showPaymentResult("CHECKOUT CANCELLED", "You left Paystack checkout before payment. No payment has been confirmed and your bag is still saved.", "", "Hello District 09, I left Paystack checkout and would like help placing my order.", { eyebrow: "NO PAYMENT TAKEN" });
                return;
            }

            showPaymentResult("CHECKING PAYMENT…", "We are confirming the transaction directly with Paystack. Please do not retry payment while this check is in progress.", reference, "Hello District 09, please help me check payment reference " + reference + ".");
            try {
                const res = await fetch("/api/paystack/verify?reference=" + encodeURIComponent(reference), { headers: { "Accept": "application/json" } });
                let result = {};
                try { result = await res.json(); } catch { /* handled as an unconfirmed result */ }
                if (!res.ok && result.status !== "mismatch") throw new Error(result.error || "Payment verification is unavailable.");

                if (result.status === "success") {
                    track("payment_confirmed", { reference });
                    bag = [];
                    renderCart();
                    $("#checkoutForm").reset();
                    const emailMessage = result.order_email_sent
                        ? "Your payment is verified by Paystack, and your order details have been emailed to the store. Your delivery fee was included in your payment. You can track this order any time."
                        : "Your payment is verified by Paystack. Your delivery fee was included in your payment. You can track this order any time, and the store email alert may be delayed, so use WhatsApp below if you need assistance.";
                    showPaymentResult("PAYMENT CONFIRMED", emailMessage, reference,
                        "Hello District 09, my payment is confirmed. Please confirm availability and delivery for reference " + reference + ".",
                        { eyebrow: "ORDER PAID", track: true });
                    offerSaveDetails(reference);
                } else if (result.status === "failed" || paymentState === "cancelled") {
                    track("payment_not_completed", { reference, state: paymentState || result.status });
                    showPaymentResult("PAYMENT NOT COMPLETED", "Paystack did not confirm a successful payment. Your bag is still saved. If your bank shows a debit, contact us before trying again.", reference,
                        "Hello District 09, my payment was not completed or needs checking. Reference: " + reference + ".",
                        { eyebrow: "NO SUCCESSFUL PAYMENT CONFIRMED" });
                } else if (result.status === "mismatch") {
                    showPaymentResult("PAYMENT NEEDS REVIEW", result.error || "The payment amount did not match the order. Please contact the store before retrying.", reference,
                        "Hello District 09, please check my payment and order. Reference: " + reference + ".",
                        { eyebrow: "PLEASE CONTACT THE STORE" });
                } else {
                    showPaymentResult("PAYMENT PROCESSING", "Paystack has not confirmed the final result yet. Your bag is saved. Please check your Paystack receipt or contact us before retrying.", reference,
                        "Hello District 09, please check the status of my payment. Reference: " + reference + ".",
                        { eyebrow: "AWAITING PAYSTACK CONFIRMATION", track: true });
                }
            } catch (error) {
                showPaymentResult("PAYMENT STATUS UNCONFIRMED", error.message + " If your bank shows a debit, do not retry until the store checks the reference.", reference,
                    "Hello District 09, please verify my Paystack payment. Reference: " + reference + ".",
                    { eyebrow: "PLEASE CHECK BEFORE RETRYING" });
            }
        }

        async function submitOrder(e) {
            e.preventDefault();
            if (!bag.length) return;

            const form = e.currentTarget;
            const btn = $("#checkoutSubmit");
            const msg = $("#checkoutMessage");
            const fd = new FormData(form);
            if (fd.get("_honey")) return;

            const customer = {
                name: String(fd.get("name") || "").trim(),
                email: String(fd.get("email") || "").trim(),
                phone: String(fd.get("phone") || "").trim(),
                state: String(fd.get("state") || "").trim(),
                city: String(fd.get("city") || "").trim(),
                address: String(fd.get("address") || "").trim(),
                note: String(fd.get("order_note") || "").trim() || "None"
            };
            const checkoutItems = bag.map(item => ({
                id: item.id, color: item.color, size: item.size, quantity: item.quantity
            }));
            const lines = orderLines();
            const total = bagTotal();

            if (!Object.prototype.hasOwnProperty.call(DELIVERY_FEES, customer.state)) {
                msg.classList.add("error");
                msg.textContent = "Please choose your delivery state so we can add the delivery fee.";
                $("#customerState").focus();
                return;
            }
            const fee = DELIVERY_FEES[customer.state];

            track("checkout_started", { items: bagCount(), total, delivery_fee: fee, delivery_state: customer.state });
            btn.disabled = true;
            btn.textContent = "OPENING PAYSTACK...";
            msg.classList.remove("error");
            msg.textContent = "Creating your secure payment session...";

            try {
                const initResponse = await fetch("/api/paystack/initialize", {
                    method: "POST",
                    headers: { "Content-Type": "application/json", "Accept": "application/json" },
                    body: JSON.stringify({ customer, items: checkoutItems, expected_total_ngn: total + fee, accept_price_change: acceptPriceChange })
                });
                let payment = {};
                try { payment = await initResponse.json(); } catch { /* handled below */ }
                if (initResponse.status === 409 && payment.code === "price_changed") {
                    // Never charge a different amount than the one shown: show the current total and ask again.
                    acceptPriceChange = true;
                    msg.classList.add("error");
                    msg.textContent = `Prices have been updated. Your total is now ${money(payment.total_ngn)} including delivery. Press the button again to continue.`;
                    btn.dataset.label = `PAY ${money(payment.total_ngn)} WITH PAYSTACK`;
                    return;
                }
                if (!initResponse.ok || !payment.authorization_url || !payment.reference) {
                    throw new Error(payment.error || "Paystack could not start checkout. Please order via WhatsApp.");
                }

                // Email an order-intent notification before redirecting. Successful payment
                // is separately verified server-side and triggers a paid-order email.
                try {
                    await sendEmailForm({
                        _subject: `District 09 Order Awaiting Paystack Payment ${payment.reference}`,
                        order_reference: payment.reference,
                        payment_status: "Awaiting payment — not yet confirmed as paid",
                        customer_name: customer.name,
                        customer_email: customer.email,
                        customer_phone: customer.phone,
                        delivery_state: customer.state,
                        delivery_city_state: `${customer.city}, ${customer.state}`,
                        delivery_address: customer.address,
                        customer_notes: customer.note,
                        order_items: lines.join("\n"),
                        product_total: money(total),
                        delivery_fee: money(fee),
                        total_to_pay: money(total + fee),
                        paystack_mode: payment.mode
                    });
                } catch {
                    // Do not block checkout; a verified payment still triggers a server-side order email.
                }
                try { localStorage.setItem(LAST_ORDER_KEY, payment.reference); } catch { /* private mode */ }
                rememberOrderDetails(payment.reference, customer);
                track("redirected_to_paystack", { total: total + fee, reference: payment.reference });
                window.location.assign(payment.authorization_url);
            } catch (error) {
                msg.classList.add("error");
                msg.textContent = error.message || "We couldn't start checkout. Please try again or order via WhatsApp.";
            } finally {
                btn.disabled = false;
                btn.textContent = btn.dataset.label || "CONTINUE TO PAYSTACK";
            }
        }

        /* ---------- NEWSLETTER ---------- */
        async function subscribe(e) {
            e.preventDefault();
            const form = e.currentTarget;
            const input = form.elements.email;
            const msg = $("#newsletterMessage");
            const btn = $("#newsletterSubmit");

            msg.className = "newsletter-message";
            if (form.elements._honey.value) return;
            if (!input.checkValidity()) {
                msg.classList.add("error");
                msg.textContent = "Please enter a valid email address.";
                input.focus();
                return;
            }

            btn.disabled = true;
            btn.textContent = "SUBMITTING...";
            try {
                fetch("/api/account/subscribe", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: input.value.trim(), _honey: "" }) }).catch(() => {});
                track("newsletter_signup");
                await sendEmailForm({
                    _subject: "New District 09 Newsletter Signup",
                    signup_email: input.value.trim(),
                    signup_date: new Date().toLocaleString("en-NG")
                });
                msg.classList.add("ok");
                msg.textContent = "Welcome to the District 09 inner circle.";
                form.reset();
            } catch {
                msg.classList.add("error");
                msg.textContent = "Signup failed. Please try again.";
            } finally {
                btn.disabled = false;
                btn.textContent = "GET UPDATES";
            }
        }

        /* ---------- SHARED PAGE PARTS (header, footer, pop-ups) ---------- */
        function injectChrome() {
            const header = document.createElement("header");
            header.innerHTML = `
                <nav aria-label="Main">
                    <a href="index.html" class="logo">DISTRICT 09 <span>COLLECTION</span></a>

                    <div class="nav-actions">
                        <button type="button" class="bag" id="cartBadge" data-open="cartModal" aria-haspopup="dialog" aria-label="Bag, 0 items">
                            <svg class="bag-icon" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 8h14l-1.2 12H6.2L5 8z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/></svg>
                            <span class="bag-count" id="cartCount" aria-hidden="true">0</span>
                        </button>
                        <button type="button" class="menu-button" id="menuButton" aria-expanded="false" aria-controls="siteMenu" aria-label="Open menu">
                            <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>
                        </button>
                    </div>
                </nav>`;

            // The menu sits outside <header> (its blur effect would otherwise trap a fixed panel).
            const menuLayer = document.createElement("div");
            menuLayer.innerHTML = `
                <div class="site-menu-backdrop" id="menuBackdrop" hidden></div>
                <aside class="site-menu" id="siteMenu" aria-label="Menu" aria-hidden="true">
                    <div class="site-menu-head">
                        <span>MENU</span>
                        <button type="button" class="site-menu-close" id="menuClose" aria-label="Close menu">&times;</button>
                    </div>
                    <ul>
                        <li><a href="index.html">HOME</a></li>
                        <li>
                            <a href="shop.html">SHOP ALL</a>
                            <ul class="site-menu-sub" aria-label="Shop by category">
                                <li><a href="shop.html#cat-henley">Henley</a></li>
                                <li><a href="shop.html#cat-corporate-shirts">Button Ups</a></li>
                                <li><a href="shop.html#cat-trousers">Trousers</a></li>
                                <li><a href="shop.html#cat-baggy-jeans">Jeans</a></li>
                                <li><a href="shop.html#cat-collar-tees">Collar T-Shirt</a></li>
                            </ul>
                        </li>
                        <li><button type="button" data-open="sizeGuideModal" aria-haspopup="dialog">SIZE GUIDE</button></li>
                        <li><button type="button" data-open="contactModal" aria-haspopup="dialog">CONTACT US</button></li>
                        <li><a href="shipping.html">SHIPPING &amp; RETURNS</a></li>
                        <li><a href="track.html">TRACK YOUR ORDER</a></li>
                        <li><a href="account.html" data-account-link>ACCOUNT</a></li>
                    </ul>
                </aside>`;


            const footer = document.createElement("footer");
            footer.innerHTML = `
                <div class="footer-content">
                    <a href="index.html" class="logo">DISTRICT 09 <span>COLLECTION</span></a>
                    <p>&copy; <span id="year">2026</span> DISTRICT 09 COLLECTION. Built for the modern wardrobe.</p>
                    <div class="footer-links">
                        <a href="shop.html">SHOP</a>
                        <button type="button" data-open="sizeGuideModal">SIZE GUIDE</button>
                        <a href="index.html#about">ABOUT</a>
                        <a href="shipping.html">SHIPPING &amp; RETURNS</a>
                        <a href="track.html">TRACK ORDER</a>
                        <a href="account.html" data-account-link>ACCOUNT</a>
                        <a href="mailto:bydistrict09@gmail.com">EMAIL</a>
                        <a href="#">TOP &uarr;</a>
                    </div>
                </div>
                <div class="footer-contact">
                    <div>
                        <h4>FIND US</h4>
                        <p class="contact-line"><svg class="ci" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.6"/></svg><span>Lokoja, Kogi State</span></p>
                        <p class="contact-line"><svg class="ci" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.6"/></svg><span>Abuja, FCT</span></p>
                    </div>
                    <div>
                        <h4>GET IN TOUCH</h4>
                        <p class="contact-line"><svg class="ci ci-fill" viewBox="0 0 24 24" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg><a href="https://wa.me/2349139656964" aria-label="Chat on WhatsApp: 09139656964">09139656964</a></p>
                        <p class="contact-line"><svg class="ci" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="1.5"/><path d="m3.5 6.5 8.5 7 8.5-7"/></svg><a href="mailto:bydistrict09@gmail.com">bydistrict09@gmail.com</a></p>
                    </div>
                    <div>
                        <h4>AVAILABILITY</h4>
                        <p>Open 24 hours,<br>Everyday</p>
                    </div>
                    <div>
                        <h4>FOLLOW US</h4>
                        <p class="contact-line"><svg class="ci" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.4" cy="6.6" r="1" fill="currentColor" stroke="none"/></svg><a href="https://www.instagram.com/bydistrict09" target="_blank" rel="noopener noreferrer">Instagram</a></p>
                        <p class="contact-line"><svg class="ci ci-fill" viewBox="0 0 24 24" aria-hidden="true"><path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z"/></svg><a href="https://www.tiktok.com/@bydistrict09" target="_blank" rel="noopener noreferrer">TikTok</a></p>
                    </div>
                </div>`;

            const headerSlot = $("#siteHeader");
            if (headerSlot) headerSlot.replaceWith(header, menuLayer);
            const footerSlot = $("#siteFooter");
            if (footerSlot) footerSlot.replaceWith(footer);
        }

        // Flat garment measurements: [inches, cm] for chest, length, sleeve, shoulder.
        const HENLEY_SIZES = [
            { size: "M", label: "Medium (M)", chest: [21.1, 54], length: [25.6, 65], sleeve: [28.0, 71], shoulder: [17.5, 45] },
            { size: "L", label: "Large (L)", chest: [22.8, 58], length: [26.0, 66], sleeve: [28.9, 74], shoulder: [18.7, 48] },
            { size: "XL", label: "Extra Large (XL)", chest: [24.6, 63], length: [26.4, 67], sleeve: [29.9, 76], shoulder: [19.9, 51] }
        ];
        const henleySizeRowsHtml = (labelKey) => HENLEY_SIZES.map(r => {
            const cell = m => `<td>${m[0].toFixed(1)}" <span class="cm">(${m[1]} cm)</span></td>`;
            return `<tr><th scope="row">${labelKey === "label" ? r.label : r.size}</th>${cell(r.chest)}${cell(r.length)}${cell(r.sleeve)}${cell(r.shoulder)}</tr>`;
        }).join("");

        function injectModals() {
            if (document.getElementById("cartModal")) return;
            const stateOptions = DELIVERY_STATES
                .map(s => `<option value="${esc(s)}">${esc(s)} — ${money(DELIVERY_FEES[s])}</option>`)
                .join("");

            const root = document.createElement("div");
            root.id = "modalRoot";
            root.innerHTML = `
    <!-- CONTACT US -->
    <div class="modal-overlay" id="contactModal" role="dialog" aria-modal="true" aria-labelledby="contactTitle">
        <div class="modal-card">
            <button type="button" class="modal-close" data-close aria-label="Close contact options">&times;</button>
            <h2 id="contactTitle">CONTACT US</h2>
            <p class="modal-note">Choose how you would like to reach District 09.</p>
            <div class="contact-options">
                <a class="button button-secondary button-block" href="mailto:bydistrict09@gmail.com">EMAIL</a>
                <a class="button button-secondary button-block" href="https://wa.me/${WHATSAPP_NUMBER}" target="_blank" rel="noopener noreferrer">WHATSAPP</a>
                <a class="button button-secondary button-block" href="https://www.instagram.com/bydistrict09" target="_blank" rel="noopener noreferrer">INSTAGRAM</a>
                <a class="button button-secondary button-block" href="https://www.tiktok.com/@bydistrict09" target="_blank" rel="noopener noreferrer">TIKTOK</a>
            </div>
        </div>
    </div>

    <!-- SIZE GUIDE -->
    <div class="modal-overlay" id="sizeGuideModal" role="dialog" aria-modal="true" aria-labelledby="modalTitle">
        <div class="modal-card">
            <button type="button" class="modal-close" data-close aria-label="Close size guide">&times;</button>

            <p class="eyebrow">FIT & MEASUREMENTS</p>
            <h2 id="modalTitle">DISTRICT 09 SIZE GUIDE</h2>

            <div class="modal-note">
                <strong>Henley sizes:</strong> Available in M, L and XL. <strong>Button up sizes:</strong> Available in M to XXL. Measurements are flat garment sizes.
            </div>

            <h3 class="modal-subhead">1. Henley Tops</h3>
            <table class="size-table henley-table">
                <thead><tr><th scope="col">Size</th><th scope="col">Chest</th><th scope="col">Length</th><th scope="col">Sleeve</th><th scope="col">Shoulder</th></tr></thead>
                <tbody>${henleySizeRowsHtml("label")}
                </tbody>
            </table>

            <h3 class="modal-subhead">2. Trousers (by waist size)</h3>
            <table class="size-table">
                <thead><tr><th scope="col">Waist Size</th><th scope="col">Waist</th><th scope="col">Hips</th><th scope="col">Inseam</th></tr></thead>
                <tbody>
                    <tr><th scope="row">30</th><td>30"</td><td>37"</td><td>32"</td></tr>
                    <tr><th scope="row">32</th><td>32"</td><td>39"</td><td>32"</td></tr>
                    <tr><th scope="row">34</th><td>34"</td><td>41"</td><td>32.5"</td></tr>
                    <tr><th scope="row">36</th><td>36"</td><td>43"</td><td>33"</td></tr>
                    <tr><th scope="row">38</th><td>38"</td><td>45"</td><td>33"</td></tr>
                </tbody>
            </table>

            <h3 class="modal-subhead">3. Jeans (fitted waist, baggy width)</h3>
            <p class="modal-note">Universal height reference for the Jeans, by waist size. Heights are a guide; pick the waist you normally wear.</p>
            <table class="size-table">
                <thead><tr><th scope="col">Waist Size</th><th scope="col">Waist</th><th scope="col">Suggested height</th></tr></thead>
                <tbody>
                    <tr><th scope="row">32</th><td>32"</td><td>5'5" &ndash; 5'10"</td></tr>
                    <tr><th scope="row">34</th><td>34"</td><td>5'7" &ndash; 6'0"</td></tr>
                    <tr><th scope="row">36</th><td>36"</td><td>5'8" &ndash; 6'1"</td></tr>
                    <tr><th scope="row">38</th><td>38"</td><td>5'9" &ndash; 6'2"</td></tr>
                    <tr><th scope="row">40</th><td>40"</td><td>5'10" &ndash; 6'3"</td></tr>
                </tbody>
            </table>

            <button type="button" class="button button-block" data-close>GOT IT, CONTINUE SHOPPING</button>
        </div>
    </div>

    <!-- BAG -->
    <div class="modal-overlay" id="cartModal" role="dialog" aria-modal="true" aria-labelledby="cartTitle">
        <div class="modal-card">
            <button type="button" class="modal-close" data-close aria-label="Close shopping bag">&times;</button>

            <p class="eyebrow">DISTRICT 09 / YOUR SELECTION</p>
            <h2 id="cartTitle">YOUR BAG</h2>

            <div id="cartItems"></div>

            <div class="cart-total">
                <span>Subtotal</span>
                <span id="cartTotal">₦0</span>
            </div>
            <p class="cart-delivery-note">Delivery fee is added at checkout once you choose your state.</p>

            <button type="button" class="button button-block" id="cartCheckoutBtn">CHECK OUT ON WEBSITE</button>
            <button type="button" class="button button-secondary button-block" id="cartWhatsAppBtn">ORDER VIA WHATSAPP</button>
            <button type="button" class="button button-secondary button-block" data-close>CONTINUE SHOPPING</button>
        </div>
    </div>

    <!-- CHECKOUT -->
    <div class="modal-overlay" id="checkoutModal" role="dialog" aria-modal="true" aria-labelledby="checkoutTitle">
        <div class="modal-card">
            <button type="button" class="modal-close" data-close aria-label="Close checkout">&times;</button>

            <div id="checkoutFormView">
                <p class="eyebrow">DISTRICT 09 / CHECKOUT</p>
                <h2 id="checkoutTitle">YOUR ORDER DETAILS</h2>
                <p class="checkout-intro">Enter your delivery details and choose your state. Your delivery fee is added to the order summary below before you pay securely through Paystack.</p>
                <p class="checkout-payment-note" id="paymentModeNotice" aria-live="polite">Checking secure Paystack checkout…</p>

                <div class="checkout-summary">
                    <h3>ORDER SUMMARY</h3>
                    <div id="checkoutItems"></div>
                    <div class="checkout-summary-line">
                        <span>Product total</span>
                        <span id="checkoutProductTotal">₦0</span>
                    </div>
                    <div class="checkout-summary-line">
                        <span id="checkoutDeliveryLabel">Delivery fee</span>
                        <span id="checkoutDeliveryFee">Choose your state</span>
                    </div>
                    <p class="first-order-note" id="checkoutFirstOrderNote" hidden>Sale prices applied to your bag.</p>
                    <div class="checkout-summary-total">
                        <span id="checkoutTotalLabel">Total (before delivery)</span>
                        <span id="checkoutTotal">₦0</span>
                    </div>
                </div>

                <form id="checkoutForm" class="checkout-form">
                    <div class="checkout-fields">
                        <div class="checkout-field">
                            <label for="customerName">FULL NAME *</label>
                            <input id="customerName" name="name" autocomplete="name" required>
                        </div>
                        <div class="checkout-field">
                            <label for="customerEmail">EMAIL ADDRESS *</label>
                            <input id="customerEmail" type="email" name="email" autocomplete="email" inputmode="email" required>
                        </div>
                        <div class="checkout-field">
                            <label for="customerPhone">PHONE NUMBER *</label>
                            <input id="customerPhone" type="tel" name="phone" autocomplete="tel" inputmode="tel" pattern="[+0-9\\s\\-\\(\\)]{7,20}" title="Enter a valid phone number" required>
                        </div>
                        <div class="checkout-field">
                            <label for="customerState">DELIVERY STATE *</label>
                            <select id="customerState" name="state" autocomplete="address-level1" required>
                                <option value="">Select your state</option>
                                ${stateOptions}
                            </select>
                        </div>
                        <div class="checkout-field full">
                            <label for="customerCity">CITY / TOWN *</label>
                            <input id="customerCity" name="city" placeholder="e.g. Lokoja" autocomplete="address-level2" required>
                        </div>
                        <div class="checkout-field full">
                            <label for="customerAddress">DELIVERY ADDRESS *</label>
                            <textarea id="customerAddress" name="address" autocomplete="street-address" required></textarea>
                        </div>
                        <div class="checkout-field full">
                            <label for="orderNote">ADDITIONAL NOTES (OPTIONAL)</label>
                            <textarea id="orderNote" name="order_note" placeholder="Delivery preferences or instructions"></textarea>
                        </div>
                        <input class="honeypot" type="text" name="_honey" tabindex="-1" autocomplete="off" aria-hidden="true">
                    </div>

                    <p class="checkout-message" id="checkoutMessage" aria-live="polite"></p>

                    <button class="button checkout-submit" type="submit" id="checkoutSubmit">CONTINUE TO PAYSTACK</button>
                    <button class="button button-secondary button-block" type="button" id="checkoutWhatsAppBtn">SEND ORDER THROUGH WHATSAPP INSTEAD</button>
                </form>
            </div>

            <div id="checkoutSuccessView" class="order-success" hidden>
                <p class="eyebrow" id="successEyebrow">PAYMENT UPDATE</p>
                <h2 id="successTitle" tabindex="-1">CHECKING PAYMENT…</h2>
                <div class="order-ref" id="successRef"></div>
                <p id="successMessage" aria-live="polite">We are checking your payment directly with Paystack.</p>
                <div id="saveDetails" class="save-details" hidden></div>
                <a class="button button-block" id="successTrack" hidden>TRACK THIS ORDER</a>
                <a class="button button-secondary button-block" id="successWhatsApp" target="_blank" rel="noopener noreferrer" hidden>ASK ABOUT THIS ORDER ON WHATSAPP</a>
                <button type="button" class="button button-secondary button-block" data-close>CONTINUE SHOPPING</button>
            </div>
        </div>
    </div>`;
            document.body.appendChild(root);
        }

        /* ---------- SHIPPING & RETURNS ---------- */
        function shippingHtml() {
            const rows = DELIVERY_STATES
                .map(s => `<tr><th scope="row">${esc(s)}</th><td>${money(DELIVERY_FEES[s])}</td></tr>`)
                .join("");
            const returnMessage = "Hello District 09, I would like to return an item. My order reference is: ";
            return `
            <div class="shipping-inner">
                <p class="eyebrow">DISTRICT 09 / DELIVERY</p>
                <h2>SHIPPING &amp; RETURNS</h2>
                <div class="shipping-grid">
                    <div class="shipping-card">
                        <h3>DELIVERY</h3>
                        <p>We deliver to every state in Nigeria. Your delivery fee depends on your state. Choose your state at checkout and the fee is added to your order summary before you pay.</p>
                        <p>We are available 24 hours a day, every day. Order any time.</p>
                        <details class="fee-details">
                            <summary>SEE DELIVERY FEES BY STATE</summary>
                            <table class="size-table fee-table">
                                <thead><tr><th scope="col">State / Destination</th><th scope="col">Delivery fee</th></tr></thead>
                                <tbody>${rows}</tbody>
                            </table>
                        </details>
                    </div>
                    <div class="shipping-card">
                        <h3>RETURNS</h3>
                        <p>Received the wrong size? You can return the item within 7 days of receiving it, as long as it is unworn, unwashed and in its original condition. The return shipping fee is paid by the customer.</p>
                        <p>To start a return, message us on WhatsApp or email us with your order reference.</p>
                        <div class="shipping-actions">
                            <a class="button button-secondary" href="${openWhatsAppUrl(returnMessage)}" target="_blank" rel="noopener noreferrer">START A RETURN ON WHATSAPP</a>
                            <a class="button button-secondary" href="mailto:bydistrict09@gmail.com?subject=${encodeURIComponent("Return request")}">EMAIL US</a>
                        </div>
                    </div>
                </div>
            </div>`;
        }
        function renderShippingSections() {
            $$("[data-shipping]").forEach(el => { el.innerHTML = shippingHtml(); });
        }

        /* ---------- SHOP ALL PAGE (one section per product) ---------- */
        function sizeInfoHtml(p) {
            return `<p class="product-note">Available in ${isWaistSized(p) ? "waist " : ""}sizes ${esc(p.sizes.join(", "))}. Open the size guide for full measurements.</p>`;
        }

        function renderShopProduct(p) {
            if (p.status !== "available") {
                const first = p.colors ? p.colors[0] : null;
                const cut = !!(p.soldOut && first && first.fit === "contain");
                const image = p.image || (p.images && p.images[0]) || (p.colors && p.colors[0].img);
                return `
                <article class="shop-product product-card coming-soon-card${p.soldOut ? "" : " is-preview-blurred"}" id="${p.id}" data-category="${p.category}" aria-label="${esc(p.name)}">
                    <div class="shop-product-media">
                        <div class="image-container${cut ? " card-cutout" : ""}">${cut ? soldCutoutImg(first, p.name + " — sold out") : imgTag(image, p.name + " — coming soon", first && first.fit)}<div class="coming-soon-badge">${p.soldOut ? "SOLD OUT · COMING SOON" : "COMING SOON"}</div></div>
                    </div>
                    <div class="shop-product-info">
                        <span class="tag ${p.soldOut ? "tag-sold-out" : "tag-soon"}">${esc(p.tag)}</span>
                        <h2 class="shop-product-title">${esc(p.name)}</h2>
                        <p class="product-note">${esc(p.note || "")}</p>
                        <button type="button" class="notify-button" data-action="notify" data-name="${esc(p.notifyName || p.name)}">${esc(p.waitlist || "GET DROP UPDATES")}</button>
                    </div>
                </article>`;
            }

            const sel = selection[p.id];
            const single = p.colors.length === 1;
            const first = p.colors[sel.color] || p.colors[0];
            return `
            <article class="shop-product product-card is-available" id="${p.id}" data-category="${p.category}" data-id="${p.id}" aria-label="${esc(p.name)}">
                <div class="shop-product-media">
                    <div class="image-container">${imgTag(first.img, `${p.name} in ${first.name}`, first.fit || "cover")}</div>
                </div>
                <div class="shop-product-info">
                    <span class="tag">${esc(p.tag)}</span>
                    <h2 class="shop-product-title">${esc(p.name)}</h2>
                    <p class="shop-product-price">${priceHtml(p)}</p>
                    ${firstOrderNote(p)}
                    ${p.note ? `<p class="product-note">${esc(p.note)}</p>` : ""}

                    <div class="selection-panel">
                        <div class="option-row">
                            <span class="option-label">Color: <b class="current-color">${esc(first.name)}</b></span>
                            <div class="color-swatches" role="group" aria-label="${esc(p.name)} color">
                                ${p.colors.map((c, idx) => `<button type="button" class="swatch${c.soldOut ? " swatch-sold-out" : ""}" data-action="color" data-index="${idx}" style="background:${c.hex}" aria-label="${esc(c.name)}" title="${esc(c.name)}" aria-pressed="${idx === sel.color}" ${single ? "disabled" : ""}></button>`).join("")}
                            </div>
                        </div>
                        <div class="option-row">
                            <span class="option-label">${isWaistSized(p) ? "Waist" : "Size"}: <b class="current-size">${esc(sel.size)}</b></span>
                            <div class="size-pills" role="group" aria-label="${esc(p.name)} ${isWaistSized(p) ? "waist size" : "size"}">
                                ${p.sizes.map(s => `<button type="button" class="size-pill" data-action="size" data-size="${s}" aria-pressed="${s === sel.size}">${s}</button>`).join("")}
                            </div>
                        </div>
                        <div class="option-row">
                            <span class="option-label">Quantity</span>
                            <div class="qty-stepper" role="group" aria-label="Quantity">
                                <button type="button" data-action="qty-dec" aria-label="Decrease quantity" disabled>&minus;</button>
                                <span class="qty-value" aria-live="polite">${sel.qty || 1}</span>
                                <button type="button" data-action="qty-inc" aria-label="Increase quantity">+</button>
                            </div>
                        </div>
                    </div>

                    ${sizeInfoHtml(p)}

                    <button type="button" class="add-to-bag-btn" data-action="add">ADD TO BAG</button>
                <button type="button" class="buy-now-btn" data-action="buy">BUY IT NOW</button>
                    <button type="button" class="text-link" data-open="sizeGuideModal">VIEW FULL SIZE GUIDE</button>
                </div>
            </article>`;
        }

        /* ---------- PRODUCT CARDS (picture + price only) ---------- */
        // Cards show the background-free cutout of each colour (falls back to the original photo).
        const IMG_VERSION = "20261209b"; // bump when product images change so browsers fetch the new files
        const soldCutoutImg = (c, alt) => `<img src="${esc(cutoutSrc(c.img))}" alt="${esc(alt)}" class="product-image" style="object-fit:contain" loading="lazy" width="600" height="800" data-fallback="${esc(c.img)}" onerror="this.onerror=null;this.src=this.dataset.fallback">`;
        const cutoutSrc = img => "cutouts/" + img.replace(/\.jpg$/, "") + ".webp?v=" + IMG_VERSION;
        function productCardHtml(p) {
            const first = p.colors ? p.colors[0] : null;
            const image = (first && first.img) || p.image || (p.images && p.images[0]);
            if (p.status !== "available") {
                const cut = !!(p.soldOut && first && first.fit === "contain");
                return `
                <div class="featured-card is-soon${p.unblurred || p.soldOut ? " is-clear" : ""}" aria-label="${esc(p.name)}, coming soon">
                    <div class="image-container${cut ? " card-cutout" : ""}">${cut ? soldCutoutImg(first, p.name + " — sold out") : imgTag(image, p.name + " — coming soon", first && first.fit)}<div class="coming-soon-badge">${p.soldOut ? "SOLD OUT · COMING SOON" : "COMING SOON"}</div></div>
                    <div class="featured-meta"><span class="featured-name">${esc(p.name)}</span></div>
                </div>`;
            }
            const swatches = p.colors.length > 1 ? `
                <div class="color-swatches card-swatches" role="group" aria-label="${esc(p.name)} colours">
                    ${p.colors.map((c, idx) => `<button type="button" class="swatch${c.soldOut ? " swatch-sold-out" : ""}" data-card-color="${idx}" style="background:${c.hex}" aria-label="${esc(c.name)}" title="${esc(c.name)}" aria-pressed="${idx === 0}"></button>`).join("")}
                </div>` : "";
            return `
            <div class="featured-card" data-card-id="${esc(p.id)}">
                <a class="card-link" href="product.html?id=${encodeURIComponent(p.id)}" aria-label="${esc(p.name)}, ${money(p.price)}${p.regularPrice ? " sale price, regular price " + money(p.regularPrice) : ""}">
                    <div class="image-container card-cutout"><img src="${esc(cutoutSrc(first.img))}" alt="${esc(`${p.name} in ${first.name}`)}" class="product-image" style="object-fit:contain" loading="lazy" width="600" height="800" data-fallback="${esc(first.img)}" data-fit="${first.fit || "cover"}" onerror="this.onerror=null;this.src=this.dataset.fallback;this.style.objectFit=this.dataset.fit;this.parentNode.classList.remove('card-cutout')"></div>
                    <div class="featured-meta">
                        <span class="featured-name">${esc(p.name)}</span>
                        <span class="featured-price">${priceHtml(p)}</span>
                    </div>
                    <p class="card-sizes">${isWaistSized(p) ? "Waist sizes available: " + p.sizes[0] + " &ndash; " + p.sizes[p.sizes.length - 1] : "Sizes available: " + p.sizes[0] + " &ndash; " + p.sizes[p.sizes.length - 1]}</p>
                </a>${swatches}
                <a class="card-select" href="product.html?id=${encodeURIComponent(p.id)}" data-select-link>SELECT OPTIONS</a>
            </div>`;
        }

        // Phones: drag a product picture left/right to move through its colours.
        (function () {
            const touch = window.matchMedia && window.matchMedia("(hover: none) and (pointer: coarse)").matches;
            if (!touch) return;
            const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
            const EASE = "cubic-bezier(.22,.61,.36,1)";
            let sx = 0, sy = 0, dx = 0, box = null, img = null, list = [], mode = "", swiped = false, busy = false;
            const swatchesFor = el => {
                for (let n = el; n && n !== document.body; n = n.parentElement) {
                    const l = n.querySelectorAll("[data-card-color], .swatch[data-action='color']");
                    if (l.length > 1) return [...l];
                }
                return [];
            };
            const current = l => Math.max(0, l.findIndex(b => b.getAttribute("aria-pressed") === "true"));
            const paintBar = el => {
                const bar = el.querySelector(".swipe-bar"); if (!bar) return;
                const l = swatchesFor(el), cur = current(l);
                [...bar.children].forEach((seg, i) => seg.classList.toggle("on", i === cur));
            };
            const setT = (el, t, o, tr) => { el.style.transition = tr || "none"; el.style.transform = t; el.style.opacity = o; };

            document.addEventListener("touchstart", e => {
                if (busy || e.touches.length !== 1) { box = null; return; }
                box = e.target.closest(".image-container");
                if (!box || box.closest(".is-soon, .coming-soon-card")) { box = null; return; }
                list = swatchesFor(box);
                img = box.querySelector(".product-image");
                if (list.length < 2 || !img) { box = null; return; }
                sx = e.touches[0].clientX; sy = e.touches[0].clientY; dx = 0; mode = "";
            }, { passive: true });

            document.addEventListener("touchmove", e => {
                if (!box) return;
                const t = e.touches[0]; dx = t.clientX - sx; const dy = t.clientY - sy;
                if (!mode) { if (Math.abs(dx) > 8 || Math.abs(dy) > 8) mode = Math.abs(dx) > Math.abs(dy) ? "x" : "y"; }
                if (mode !== "x") return;
                const w = box.clientWidth || 300, p = Math.max(-1, Math.min(1, dx / w));
                setT(img, `translateX(${dx * 0.55}px) scale(${1 - Math.abs(p) * 0.05})`, String(1 - Math.abs(p) * 0.45));
            }, { passive: true });

            document.addEventListener("touchend", () => {
                if (!box) return;
                const el = box, pic = img, l = list, d = dx, m = mode; box = null;
                if (m !== "x") return;
                if (Math.abs(d) < 45) { setT(pic, "none", "1", `transform .35s ${EASE}, opacity .35s ${EASE}`); return; }
                swiped = true; setTimeout(() => { swiped = false; }, 450);
                const dir = d < 0 ? 1 : -1;
                const next = (current(l) + dir + l.length) % l.length;
                if (reduce) { l[next].click(); setT(pic, "none", "1"); paintBar(el); return; }
                busy = true;
                setT(pic, `translateX(${-dir * 38}%) scale(.94)`, "0", `transform .2s ease-in, opacity .2s ease-in`);
                setTimeout(() => {
                    l[next].click(); paintBar(el);
                    setT(pic, `translateX(${dir * 22}%) scale(.96)`, "0");
                    requestAnimationFrame(() => requestAnimationFrame(() => {
                        setT(pic, "none", "1", `transform .45s ${EASE}, opacity .45s ${EASE}`);
                        setTimeout(() => { busy = false; pic.style.transition = ""; }, 460);
                    }));
                }, 200);
            }, { passive: true });

            // Thin segment bar at the foot of each picture shows there is more to see.
            const addBars = () => {
                document.querySelectorAll(".image-container").forEach(el => {
                    if (el.querySelector(".swipe-bar") || el.closest(".is-soon, .coming-soon-card")) return;
                    const l = swatchesFor(el); if (l.length < 2) return;
                    const bar = document.createElement("span");
                    bar.className = "swipe-bar"; bar.setAttribute("aria-hidden", "true");
                    bar.innerHTML = l.map(() => "<i></i>").join("");
                    el.appendChild(bar); paintBar(el);
                });
            };
            let pending = 0;
            new MutationObserver(() => { if (!pending) pending = requestAnimationFrame(() => { pending = 0; addBars(); }); })
                .observe(document.body, { childList: true, subtree: true });
            document.addEventListener("click", e => {
                if (!e.target.closest("[data-card-color], .swatch")) return;
                setTimeout(() => document.querySelectorAll(".swipe-bar").forEach(b => paintBar(b.parentElement)), 0);
            });
            addBars();

            // A swipe should not also open the product page.
            document.addEventListener("click", e => {
                if (swiped && !e.target.closest("[data-card-color], .swatch")) { e.preventDefault(); e.stopPropagation(); }
            }, true);
        })();

        // Colour dots on a card change the picture and the link, without leaving the page.
        document.addEventListener("click", e => {
            const dot = e.target.closest("[data-card-color]");
            if (!dot) return;
            const card = dot.closest("[data-card-id]");
            const p = card && byId[card.dataset.cardId];
            if (!p) return;
            const idx = Number(dot.dataset.cardColor);
            const c = p.colors[idx];
            if (!c) return;
            const img = $(".product-image", card);
            img.dataset.fallback = c.img; img.dataset.fit = c.fit || "cover";
            img.onerror = function () { this.onerror = null; this.src = this.dataset.fallback; this.style.objectFit = this.dataset.fit; this.parentNode.classList.remove("card-cutout"); };
            card.querySelector(".image-container").classList.add("card-cutout");
            img.src = cutoutSrc(c.img);
            img.style.objectFit = "contain";
            img.alt = `${p.name} in ${c.name}`;
            $$("[data-card-color]", card).forEach(d => d.setAttribute("aria-pressed", String(d === dot)));
            $(".card-link", card).href = `product.html?id=${encodeURIComponent(p.id)}&color=${idx}`;
            const sel = $("[data-select-link]", card); if (sel) sel.href = $(".card-link", card).href;
            syncHoverPhoto(card, idx);
            track("colour_selected", { product_id: p.id, colour: c.name, from: "grid" });
        });

        /* ---------- LABELLED SECTIONS: Henleys / Trousers / Tees / Corporate ---------- */
        const CATEGORY_LABELS = [
            { key: "henley", label: "HENLEY" },
            { key: "corporate-shirts", label: "BUTTON UPS" },
            { key: "trousers", label: "TROUSERS" },
            { key: "baggy-jeans", label: "JEANS" },
            { key: "collar-tees", label: "COLLAR T-SHIRT" }
        ];
        function groupedGridHtml() {
            const groups = CATEGORY_LABELS.map(c => {
                const items = PRODUCTS.filter(p => p.category === c.key);
                if (!items.length) return "";
                return `<section class="category-group" id="cat-${c.key}" aria-labelledby="catt-${c.key}">
                    <h3 class="category-title" id="catt-${c.key}">${c.label}</h3>
                    <div class="featured-grid">${items.map(productCardHtml).join("")}</div>
                </section>`;
            }).join("");
            return groups;
        }

        /* ---------- SHOP ALL ---------- */
        function renderShop() {
            $("#shopSections").innerHTML = groupedGridHtml();
            $$("[data-card-id]", $("#shopSections")).forEach(c => syncHoverPhoto(c));
        }

        /* ---------- PRODUCT PAGE: one product, choose colour + size, add to bag ---------- */
        function renderProductPage() {
            const box = $("#productPage");
            const id = new URLSearchParams(window.location.search).get("id");
            const p = byId[id];
            if (!p || p.status !== "available") {
                box.innerHTML = `<div class="product-missing"><h1>PRODUCT NOT FOUND</h1><p>We couldn't find that piece.</p><a href="shop.html" class="button">BACK TO SHOP ALL</a></div>`;
                return;
            }
            const wanted = Number(new URLSearchParams(window.location.search).get("color"));
            if (Number.isInteger(wanted) && wanted >= 0 && wanted < p.colors.length) selection[p.id].color = wanted;
            document.title = `${p.name} | DISTRICT 09`;
            box.innerHTML = `<a class="back-link" href="shop.html">&larr; SHOP ALL</a>` + renderShopProduct(p).replace("<h2 ", "<h1 ").replace("</h2>", "</h1>");
            setColor(box.querySelector(".product-card"), p, selection[p.id].color);
            track("product_viewed", { product_id: p.id, product_name: p.name, price: p.price, category: p.category });
        }

        /* ---------- HOME: AVAILABLE NOW ROW ---------- */
        function renderFeatured() {
            const row = $("#featuredRow");
            if (!row) return;
            row.innerHTML = groupedGridHtml();
            $$("[data-card-id]", row).forEach(c => syncHoverPhoto(c));
        }

        /* ---------- HOME: TOP SLIDESHOW OF AVAILABLE PIECES ---------- */
        function initHeroSlider() {
            const slider = $("#heroSlider");
            if (!slider) return;
            // Model photos for the home slideshow. Each links to the piece worn (colour index in the product's colours).
            const MODEL_SLIDES = [
                { photo: "photos/model-1.jpg", id: "classic-henley", ci: 0, alt: "Two models wearing the black long-sleeve henley" },
                { photo: "photos/model-2.jpg", id: "classic-henley", ci: 2, alt: "Model in the burnt orange long-sleeve henley beside a model in the white short-sleeve henley" },
                { photo: "photos/model-3.jpg", id: "classic-henley", ci: 2, alt: "Model wearing the burnt orange long-sleeve henley" },
                { photo: "photos/model-4.jpg", id: "classic-henley", ci: 0, alt: "Two models in black henleys and trousers" },
                { photo: "photos/model-5.jpg", id: "classic-henley", ci: 2, alt: "Models in the burnt orange long-sleeve and white short-sleeve henleys" },
                { photo: "photos/model-6.jpg", id: "classic-henley", ci: 0, alt: "Models in black henleys photographed from below" },
                { photo: "photos/model-7.jpg", id: "classic-henley", ci: 0, alt: "Model in the black long-sleeve henley looking at a phone" },
                { photo: "photos/model-8.jpg", id: "classic-henley", ci: 1, alt: "Model in the white long-sleeve henley with her arms crossed" },
                { photo: "photos/model-9.jpg", id: "classic-henley", ci: 1, alt: "Model in the white long-sleeve henley and black trousers against a white backdrop" },
                { photo: "photos/model-10.jpg", id: "classic-henley", ci: 2, alt: "Model in the white short-sleeve henley sitting beside a model in the burnt orange long-sleeve henley" },
                { photo: "photos/model-11.jpg", id: "short-sleeve-henley", ci: 1, alt: "Close-up of the white short-sleeve henley with a model in the burnt orange long-sleeve henley behind" }
            ];
            const items = MODEL_SLIDES.map(m => { const p = byId[m.id]; return p && p.colors[m.ci] ? { p, c: p.colors[m.ci], ci: m.ci, photo: m.photo, alt: m.alt } : null; }).filter(Boolean);
            if (!items.length) { slider.hidden = true; return; }
            const track = $("#heroTrack"), dots = $("#heroDots");
            track.innerHTML = items.map(({ p, c, ci, photo, alt }, i) => {
                return `
                <article class="hero-slide${i === 0 ? " is-active" : ""}" aria-hidden="${i === 0 ? "false" : "true"}" aria-label="${i + 1} of ${items.length}">
                    <div class="hero-copy">
                        <p class="eyebrow">DISTRICT 09 / AVAILABLE NOW</p>
                        <h2>${esc(p.name)}</h2>
                        <p class="hero-price">${esc(c.name)}</p>
                        <a class="button" href="product.html?id=${encodeURIComponent(p.id)}&color=${ci}" ${i === 0 ? "" : 'tabindex="-1"'}>SHOP NOW</a>
                    </div>
                    <div class="hero-photo is-model"><img src="${esc(photo)}" alt="${esc(alt)}" width="900" height="1125" ${i === 0 ? 'fetchpriority="high"' : 'loading="lazy"'}></div>
                </article>`;
            }).join("");
            dots.innerHTML = items.map(({ p, c }, i) => `<button type="button" class="hero-dot${i === 0 ? " is-active" : ""}" data-index="${i}" aria-label="Show ${esc(p.name)} in ${esc(c.name)}"></button>`).join("");

            const slides = $$(".hero-slide", track), dotButtons = $$(".hero-dot", dots);
            const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
            let index = 0, timer = null;
            function show(n) {
                index = (n + items.length) % items.length;
                slides.forEach((s, i) => {
                    s.classList.toggle("is-active", i === index);
                    s.setAttribute("aria-hidden", String(i !== index));
                    const a = $("a", s); if (a) a.tabIndex = i === index ? 0 : -1;
                });
                dotButtons.forEach((d, i) => d.classList.toggle("is-active", i === index));
            }
            function stop() { if (timer) { clearInterval(timer); timer = null; } }
            function start() { stop(); if (reduceMotion || items.length < 2 || document.hidden) return; timer = setInterval(() => show(index + 1), 4000); }
            $("#heroPrev").addEventListener("click", () => { show(index - 1); start(); });
            $("#heroNext").addEventListener("click", () => { show(index + 1); start(); });
            dots.addEventListener("click", e => { const b = e.target.closest(".hero-dot"); if (b) { show(Number(b.dataset.index)); start(); } });
            slider.addEventListener("mouseenter", stop); slider.addEventListener("mouseleave", start);
            slider.addEventListener("focusin", stop); slider.addEventListener("focusout", start);
            document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));
            if (items.length < 2) slider.classList.add("is-single");
            start();
        }

        /* ---------- CUSTOMER REVIEW PHOTOS (auto slideshow) ---------- */
        // The photos come from reviews.js. Edit that file to add your own.
        function initReviews() {
            const slider = $("#reviewSlider");
            if (!slider) return;
            const section = slider.closest(".reviews");
            const images = (Array.isArray(window.D09_REVIEW_IMAGES) ? window.D09_REVIEW_IMAGES : []).filter(i => i && i.src);
            if (!images.length) { if (section) section.hidden = true; return; }

            const placeholders = window.D09_REVIEWS_ARE_PLACEHOLDERS !== false;
            const INTERVAL = Math.max(2000, Number(window.D09_REVIEW_INTERVAL_MS) || 3500);
            const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

            const track = $("#reviewTrack");
            const dots = $("#reviewDots");
            track.innerHTML = images.map((img, i) => `
                <figure class="review-slide${i === 0 ? " is-active" : ""}" aria-hidden="${i === 0 ? "false" : "true"}">
                    <img src="${esc(img.src)}" alt="${esc(img.alt || `Customer review photo ${i + 1}`)}" ${i === 0 ? "" : 'loading="lazy"'} onerror="this.onerror=null;this.src='${PLACEHOLDER_IMG}'">
                </figure>`).join("");
            dots.innerHTML = images.map((_, i) => `<button type="button" class="review-dot${i === 0 ? " is-active" : ""}" data-index="${i}" aria-label="Show photo ${i + 1} of ${images.length}"></button>`).join("");

            const badge = $("#reviewBadge");
            if (badge) badge.hidden = !placeholders;
            const note = $("#reviewNote");
            if (note) note.textContent = placeholders ? "Customer review photos are coming soon. The photos shown are sample product photos." : "";

            const slides = $$(".review-slide", track);
            const dotButtons = $$(".review-dot", dots);
            let index = 0;
            let timer = null;

            function show(n) {
                index = (n + images.length) % images.length; // after the last photo it goes back to the first
                slides.forEach((s, i) => {
                    s.classList.toggle("is-active", i === index);
                    s.setAttribute("aria-hidden", String(i !== index));
                });
                dotButtons.forEach((d, i) => d.classList.toggle("is-active", i === index));
            }
            function stop() { if (timer) { clearInterval(timer); timer = null; } }
            function start() {
                stop();
                if (reduceMotion || images.length < 2 || document.hidden) return;
                timer = setInterval(() => show(index + 1), INTERVAL);
            }

            $("#reviewPrev").addEventListener("click", () => { show(index - 1); start(); });
            $("#reviewNext").addEventListener("click", () => { show(index + 1); start(); });
            dots.addEventListener("click", e => {
                const b = e.target.closest(".review-dot");
                if (!b) return;
                show(Number(b.dataset.index));
                start();
            });
            slider.addEventListener("mouseenter", stop);
            slider.addEventListener("mouseleave", start);
            slider.addEventListener("focusin", stop);
            slider.addEventListener("focusout", start);
            document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));

            if (images.length < 2) slider.classList.add("is-single");
            start();
        }


        /* ---------- WIRING ---------- */
        function init() {
            initAnalytics();
            injectChrome();
            injectModals();
            customerReady = loadCustomer();
            renderShippingSections();
            if ($("#productSections")) renderProducts();
            if ($("#shopSections")) renderShop();
            if ($("#productPage")) renderProductPage();
            renderFeatured();
            initReviews();
            initHeroSlider();
            preloadAvailableColorImages();
            renderCart();
            const year = $("#year");
            if (year) year.textContent = new Date().getFullYear();
            updatePaymentModeNotice();
            ["#productSections", "#shopSections", "#productPage"].forEach(sel => {
                const el = $(sel);
                if (el) el.addEventListener("click", onGridClick);
            });
            const stateSelect = $("#customerState");
            if (stateSelect) stateSelect.addEventListener("change", updateCheckoutTotals);

            // filters
            $$(".filter-btn").forEach(b => b.addEventListener("click", () => filterCategory(b.dataset.filter)));
            $$("[data-filter-link]").forEach(a => a.addEventListener("click", () => filterCategory(a.dataset.filterLink)));

            // side menu
            const menu = $("#siteMenu"), menuBtn = $("#menuButton"), backdrop = $("#menuBackdrop");
            function setMenu(open) {
                menu.classList.toggle("open", open);
                backdrop.hidden = !open;
                menu.setAttribute("aria-hidden", String(!open));
                menuBtn.setAttribute("aria-expanded", String(open));
                menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
                if (open) $("a, button", menu.querySelector("ul")).focus(); else if (document.activeElement && menu.contains(document.activeElement)) menuBtn.focus();
            }
            menuBtn.addEventListener("click", () => setMenu(!menu.classList.contains("open")));
            $("#menuClose").addEventListener("click", () => setMenu(false));
            backdrop.addEventListener("click", () => setMenu(false));
            menu.addEventListener("click", e => { if (e.target.closest("a, li > button")) setMenu(false); });
            document.addEventListener("keydown", e => { if (e.key === "Escape" && menu.classList.contains("open")) setMenu(false); });

            // generic modal openers / closers
            document.addEventListener("click", e => {
                const opener = e.target.closest("[data-open]");
                if (opener) {
                    if (opener.dataset.open === "cartModal") { renderCart(); track("bag_opened", { items: bagCount(), total: bagTotal() }); }
                    if (opener.dataset.open === "sizeGuideModal") track("size_guide_opened");
                    openModal(opener.dataset.open);
                    return;
                }
                const closer = e.target.closest("[data-close]");
                if (closer) { closeModal(closer.closest(".modal-overlay")); return; }
                if (e.target.classList && e.target.classList.contains("modal-overlay")) closeModal(e.target);
            });

            // cart actions
            $("#cartItems").addEventListener("click", e => {
                const b = e.target.closest("[data-cart]");
                if (!b) return;
                const i = Number(b.dataset.index);
                if (b.dataset.cart === "inc") changeQuantity(i, 1);
                else if (b.dataset.cart === "dec") changeQuantity(i, -1);
                else removeItem(i);
            });

            $("#cartCheckoutBtn").addEventListener("click", () => {
                if (!bag.length) return;
                showCheckoutForm();
                swapModal("cartModal", "checkoutModal");
            });
            $("#cartWhatsAppBtn").addEventListener("click", checkoutWhatsApp);
            $("#checkoutWhatsAppBtn").addEventListener("click", checkoutWhatsApp);

            $("#checkoutForm").addEventListener("submit", submitOrder);
            const newsletterForm = $("#newsletterForm");
            if (newsletterForm) newsletterForm.addEventListener("submit", subscribe);
            // Paystack always sends customers back to the home page, so only handle it there.
            if (PAGE === "home") handlePaymentReturn();

            // keep bag in sync across tabs
            window.addEventListener("storage", e => {
                if (e.key === STORAGE_KEY) { bag = loadBag(); renderCart(); }
            });
        }

        init();
    })();
