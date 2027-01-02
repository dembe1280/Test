/* =========================================================
   Quick / Smart / Deep.
   The button shows only while the message box is being used:
   tap the box and it opens up, close the keyboard and it is
   one slim line again. The choice is remembered.
   ========================================================= */
(function () {
    "use strict";

    const KEY = "mc_level";
    const LEVELS = [
        ["quick", "Quick", "Fast answers for everyday questions"],
        ["smart", "Smart", "Best for most schoolwork"],
        ["deep", "Deep", "Thinks longer on hard sums and essays"]
    ];

    const input = document.getElementById("questionInput");
    const box = input && input.closest(".input-wrapper");
    const area = box && box.closest(".input-area");
    const send = document.getElementById("sendButton");
    if (!area || !send) return;

    let level = "smart";
    try { level = localStorage.getItem(KEY) || level; } catch (e) { /* private window */ }
    if (!LEVELS.some(l => l[0] === level)) level = "smart";

    /* Smart lets the app decide from the question; the other two are fixed */
    window.MC_EFFORT = auto => level === "quick" ? "low" : level === "deep" ? "high" : auto;

    const style = document.createElement("style");
    style.textContent = `
        #mcLevelButton, #mcLevelMenu { display: none !important; }
        #mcLevelMenu.show { display: block !important; }
        .input-area .input-wrapper.mc-open { flex-wrap: wrap !important; border-radius: 26px !important; align-items: center; }
        .input-wrapper.mc-open #questionInput { flex: 0 0 100% !important; width: 100%; box-sizing: border-box; }
        .input-wrapper.mc-open #plusButton { order: 1; }
        .input-wrapper.mc-open #mcLevelButton { display: inline-flex !important; order: 2; margin-right: auto; }
        .input-wrapper.mc-open #micButton { order: 3; }
        .input-wrapper.mc-open #sendButton { order: 4; }
        #mcLevelButton { align-items: center; gap: 6px; flex: none; height: 40px; padding: 0 16px; border: 0; border-radius: 20px;
            background: rgba(128,128,128,.12); color: inherit; font: 600 15px/1 inherit; font-family: inherit; cursor: pointer; }
        #mcLevelMenu { position: absolute; left: 0; bottom: calc(100% + 8px); width: min(310px, 100%); padding: 6px; box-sizing: border-box;
            background: #fff; color: #111; border: 1px solid rgba(0,0,0,.12); border-radius: 20px; box-shadow: 0 14px 44px rgba(0,0,0,.18); z-index: 500; }
        body.dark #mcLevelMenu { background: #303134; color: #f4f4f5; border-color: rgba(255,255,255,.18); }
        #mcLevelMenu button { display: flex; align-items: center; justify-content: space-between; gap: 10px; width: 100%; padding: 11px 14px;
            border: 0; border-radius: 14px; background: transparent; color: inherit; text-align: left; font-family: inherit; cursor: pointer; }
        #mcLevelMenu b { display: block; font-size: 16px; }
        #mcLevelMenu small { display: block; font-size: 13px; opacity: .65; margin-top: 2px; }
        #mcLevelMenu i { font-style: normal; font-size: 18px; visibility: hidden; }
        #mcLevelMenu [aria-checked="true"] i { visibility: visible; }
        #mcLevelMenu .mc-symrow { border-top: 1px solid rgba(128,128,128,.25); border-radius: 0 0 14px 14px; margin-top: 4px; }
        #mcLevelMenu .mc-symrow i { visibility: visible; }
    `;
    document.head.appendChild(style);

    const button = document.createElement("button");
    button.type = "button";
    button.id = "mcLevelButton";
    button.setAttribute("aria-haspopup", "true");
    box.insertBefore(button, send);

    const menu = document.createElement("div");
    menu.id = "mcLevelMenu";
    menu.setAttribute("role", "menu");
    area.appendChild(menu);

    function paint() {
        const name = LEVELS.find(l => l[0] === level)[1];
        button.innerHTML = name + '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6 15l6-6 6 6"/></svg>';
        button.setAttribute("aria-label", "Answer style: " + name);
        menu.querySelectorAll("[data-level]").forEach(b => b.setAttribute("aria-checked", String(b.dataset.level === level)));
    }

    const menuOpen = () => menu.classList.contains("show");
    function showMenu(on) {
        const note = menu.querySelector(".mc-symrow small");
        if (note) note.textContent = window.MC_SYMBOLS && window.MC_SYMBOLS.isOpen() ? "Hide the symbols" : "Type √, π, ² and more";
        menu.classList.toggle("show", on);
        button.setAttribute("aria-expanded", String(on));
    }

    /* a short wait, so a tap on +, the mic or send still lands before the box shrinks */
    let timer = 0;
    function settle() {
        clearTimeout(timer);
        timer = setTimeout(() => {
            if (!menuOpen() && document.activeElement !== input) box.classList.remove("mc-open");
        }, 250);
    }

    LEVELS.forEach(([id, name, about]) => {
        const item = document.createElement("button");
        item.type = "button";
        item.dataset.level = id;
        item.setAttribute("role", "menuitemradio");
        item.innerHTML = `<span><b>${name}</b><small>${about}</small></span><i>✓</i>`;
        item.addEventListener("click", () => {
            level = id;
            try { localStorage.setItem(KEY, id); } catch (e) { /* private window */ }
            paint();
            showMenu(false);
            settle();
        });
        menu.appendChild(item);
    });

    const symbols = document.createElement("button");
    symbols.type = "button";
    symbols.className = "mc-symrow";
    symbols.setAttribute("role", "menuitem");
    symbols.innerHTML = "<span><b>Maths symbols</b><small></small></span><i>Σ</i>";
    symbols.addEventListener("click", () => {
        showMenu(false);
        box.classList.add("mc-open");
        if (window.MC_SYMBOLS) window.MC_SYMBOLS.toggle();
        input.focus();
    });
    menu.appendChild(symbols);

    /* tapping the button or the list must not close the keyboard */
    [button, menu].forEach(el => el.addEventListener("mousedown", e => e.preventDefault()));

    /* opens when you use the box, not when the app puts the cursor there by itself */
    const open = () => { clearTimeout(timer); box.classList.add("mc-open"); };
    ["click", "input", "keydown"].forEach(type => input.addEventListener(type, open));
    input.addEventListener("focus", () => clearTimeout(timer));
    input.addEventListener("blur", settle);
    button.addEventListener("click", e => { e.stopPropagation(); showMenu(!menuOpen()); });
    document.addEventListener("click", e => {
        if (menuOpen() && !menu.contains(e.target) && !button.contains(e.target)) { showMenu(false); settle(); }
    });

    paint();
})();
