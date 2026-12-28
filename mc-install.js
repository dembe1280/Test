/* Mastercommerce: a small card that helps people add the site to their home screen.
   Shows only after someone has asked two questions, never inside the installed app,
   and stays away for 30 days after "Not now". Needs mc-install.css. */
(function () {
  "use strict";
  var KEY = "mc_install", ASK_AFTER = 2, LATER_DAYS = 30, DELAY_MS = 6000;
  var ua = navigator.userAgent || "";
  var isIOS = /iPad|iPhone|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  var isAndroid = /Android/i.test(ua);
  var promptEvent = null, card = null, timer = 0, lastAsk = 0;

  function read() { try { return JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { return {}; } }
  function write(patch) { try { var s = read(); for (var k in patch) s[k] = patch[k]; localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
  function installed() {
    return window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true || !!window.Capacitor;
  }
  function wanted() {
    var s = read();
    if (installed() || s.done || (s.until && Date.now() < s.until)) return false;
    if ((s.asked || 0) < ASK_AFTER) return false;
    return isIOS || isAndroid || !!promptEvent;          // on a computer, only if the browser can install it
  }
  /* never cover another screen, and never pop up over someone's keyboard */
  function busy() {
    var a = document.activeElement;
    if (a && /^(INPUT|TEXTAREA)$/.test(a.tagName)) return true;
    return !!document.querySelector("#mc-login,#mc-newpass,.modal.show,.sidebar.open,.mp-overlay,.mn-overlay,.cm-overlay,.cm-panel.show,.mch:not([hidden]),.mct:not([hidden]),.mcp:not([hidden]),.wa-card.is-open");
  }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; }
  function close() { if (card) { card.remove(); card = null; } }

  function show() {
    if (card || !wanted()) return;
    if (busy()) { schedule(4000); return; }
    card = el("div", "mci-card"); card.setAttribute("role", "dialog"); card.setAttribute("aria-label", "Add Mastercommerce to your home screen");
    var head = el("div", "mci-head"), logo = el("img", "mci-logo"), words = el("div");
    logo.src = "logo-192.webp"; logo.alt = "";
    words.append(el("p", "mci-title", "Add Mastercommerce to your home screen"), el("p", "mci-sub", "Open it in one tap, like an app."));
    head.append(logo, words); card.append(head);

    var actions = el("div", "mci-actions");
    var later = el("button", "mci-later", "Not now"); later.type = "button";
    later.addEventListener("click", function () { write({ until: Date.now() + LATER_DAYS * 86400000 }); close(); });
    actions.append(later);

    if (promptEvent) {
      var add = el("button", "mci-add", "Install"); add.type = "button";
      add.addEventListener("click", function () {
        var ev = promptEvent; promptEvent = null; close();
        if (!ev) return;
        ev.prompt();
        ev.userChoice.then(function (c) {
          write(c.outcome === "accepted" ? { done: true } : { until: Date.now() + LATER_DAYS * 86400000 });
        }).catch(function () {});
      });
      actions.append(add);
    } else {
      var steps = el("ol", "mci-steps");
      (isIOS ? ["Tap the Share button (the square with an arrow).", "Scroll down and tap Add to Home Screen.", "Tap Add."]
             : ["Open your browser menu (\u22ee).", "Tap Add to Home screen or Install app."]
      ).forEach(function (t) { steps.append(el("li", "", t)); });
      card.append(steps);
      var ok = el("button", "mci-add", "Got it"); ok.type = "button";
      ok.addEventListener("click", function () { write({ done: true }); close(); });
      actions.append(ok);
    }
    card.append(actions); document.body.append(card);
  }
  function schedule(ms) { clearTimeout(timer); timer = setTimeout(show, ms); }

  function countQuestion() {
    var input = document.getElementById("questionInput");
    if (!input || !input.value.trim() || Date.now() - lastAsk < 1000) return;
    lastAsk = Date.now();
    write({ asked: (read().asked || 0) + 1 });
    schedule(DELAY_MS);
  }
  document.addEventListener("click", function (e) { if (e.target.closest && e.target.closest("#sendButton")) countQuestion(); }, true);
  document.addEventListener("keydown", function (e) { if (e.key === "Enter" && !e.shiftKey && e.target.id === "questionInput") countQuestion(); }, true);
  window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); promptEvent = e; schedule(DELAY_MS); });
  window.addEventListener("appinstalled", function () { write({ done: true }); close(); });
  schedule(DELAY_MS);                                    // returning visitors who already asked two questions
})();
