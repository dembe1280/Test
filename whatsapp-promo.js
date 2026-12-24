/* Mastercommerce: tells website/app users the tutor is also on WhatsApp.
   - A small dismissible notice appears a few seconds after the page opens.
   - A permanent "Chat on WhatsApp" button is added to the side menu.
   Load AFTER menu.js. Needs whatsapp-promo.css. The number below is public (it is the bot's WhatsApp number). */
(function () {
  var NUMBER = "27679860209";                       // digits only, used in the link
  var PRETTY = "+27 67 986 0209";                   // shown to the learner
  var MESSAGE = "Hi";                               // first message that is pre-filled in WhatsApp
  var URL = "https://wa.me/" + NUMBER + "?text=" + encodeURIComponent(MESSAGE);
  var KEY = "mc_wa_promo";                          // remembers the learner's choice on this device
  var LATER_DAYS = 7;                               // "Maybe later" / close: show again after this many days
  var DELAY_MS = 3000;

  function read() { try { return JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { return {}; } }
  function write(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} }
  function shouldShow() {
    var s = read();
    if (s.done) return false;                                         // already tapped the button
    if (s.until && Date.now() < s.until) return false;                // dismissed recently
    return true;
  }

  var NS = "http://www.w3.org/2000/svg";
  var WA_PATH = "M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21c5.46 0 9.91-4.45 9.91-9.91S17.5 2 12.04 2zm5.8 14.12c-.25.69-1.44 1.32-1.98 1.37-.51.05-1.15.07-1.85-.12-.43-.13-.98-.32-1.69-.62-2.97-1.28-4.91-4.27-5.06-4.47-.15-.2-1.21-1.61-1.21-3.07 0-1.46.77-2.18 1.04-2.48.27-.3.59-.37.79-.37h.57c.18 0 .43-.07.67.51.25.6.84 2.06.92 2.21.07.15.12.32.02.52-.1.2-.15.32-.3.5-.15.17-.31.39-.45.52-.15.15-.3.31-.13.6.17.3.77 1.27 1.65 2.05 1.13 1 2.09 1.31 2.39 1.46.3.15.47.12.65-.07.17-.2.75-.87.95-1.17.2-.3.4-.25.67-.15.27.1 1.74.82 2.04.97.3.15.5.22.57.35.07.12.07.72-.18 1.41z";
  function waIcon() {
    var s = document.createElementNS(NS, "svg"), p = document.createElementNS(NS, "path");
    s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("aria-hidden", "true");
    p.setAttribute("d", WA_PATH); s.appendChild(p); return s;
  }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; }
  function openLink(a) { a.href = URL; a.target = "_blank"; a.rel = "noopener noreferrer"; return a; }

  /* ---------- permanent button in the side menu ---------- */
  function addMenuButton() {
    var nav = document.querySelector("#sidebar .sidebar-nav");
    if (!nav || nav.querySelector(".wa-menu")) return;
    var a = openLink(el("a", "wa-menu"));
    a.append(waIcon(), el("span", "", "Chat with AI Tutor on WhatsApp"));
    a.addEventListener("click", function () { var s = read(); s.done = true; write(s); hide(); });
    var fresh = nav.querySelector(".mn-new");
    if (fresh) fresh.after(a); else nav.prepend(a);
  }

  /* ---------- the notice ---------- */
  var card = null;
  function hide() {
    if (!card) return;
    var c = card; card = null;
    c.classList.remove("is-open");
    setTimeout(function () { c.remove(); }, 350);
  }
  function later() { write({ until: Date.now() + LATER_DAYS * 86400000 }); hide(); }

  /* the pill sits centred between "Ask. Explore. Understand" and the input box,
     and is only visible while the welcome screen is showing (never over a conversation) */
  function place() {
    if (!card) return;
    var ws = document.getElementById("welcomeScreen");
    var inp = document.querySelector(".input-area");
    var visible = ws && ws.offsetParent !== null && ws.style.display !== "none" && !document.querySelector(".message-row");
    var sub = visible && (ws.querySelector(".welcome-content p") || ws.querySelector(".ink-underline"));
    if (!visible || !inp || !sub) { card.classList.remove("is-open"); return; }
    var top = sub.getBoundingClientRect().bottom, bottom = inp.getBoundingClientRect().top;
    if (bottom - top < 90) { card.classList.remove("is-open"); return; }   // not enough room (tiny / landscape screens)
    card.style.top = Math.round((top + bottom) / 2) + "px";
    card.classList.add("is-open");
  }

  function show() {
    if (card || !shouldShow()) return;
    if (document.getElementById("mc-login") || document.querySelector(".mp-overlay")) { setTimeout(show, 8000); return; }  // never on top of login / Premium popup
    card = el("div", "wa-card");
    card.setAttribute("role", "region");
    card.setAttribute("aria-label", "Mastercommerce is also on WhatsApp");

    var icon = el("div", "wa-icon"); icon.setAttribute("aria-hidden", "true"); icon.append(waIcon());
    var info = el("div", "wa-info");
    info.append(el("p", "wa-title", "We\u2019re on WhatsApp"), el("p", "wa-num", PRETTY));

    var go = openLink(el("a", "wa-go", "Chat"));
    go.setAttribute("aria-label", "Chat with Mastercommerce on WhatsApp");
    go.addEventListener("click", function () { var s = read(); s.done = true; write(s); setTimeout(hide, 300); });

    var close = el("button", "wa-close", "\u00d7"); close.type = "button"; close.setAttribute("aria-label", "Close");
    close.addEventListener("click", later);

    card.append(icon, info, go, close);
    document.body.appendChild(card);
    place();
    var t = setInterval(function () { if (!card) clearInterval(t); else place(); }, 600);
    window.addEventListener("resize", place);
  }

  /* ---------- start ---------- */
  addMenuButton();
  setTimeout(addMenuButton, 1500);            // in case the menu is built a moment later
  setTimeout(show, DELAY_MS);
})();
