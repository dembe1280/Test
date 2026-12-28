/* Mastercommerce "clean look": menu search, New chat and account placement, and the top bar button.
   Load after menu.js. Styles are in mc-clean.css and only apply to the Classic theme. */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var sidebar = $("sidebar"), header = document.querySelector("header.header");
  if (!sidebar || !header) return;
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; }
  var NS = "http://www.w3.org/2000/svg";
  function icon(d) {
    var s = document.createElementNS(NS, "svg"), p = document.createElementNS(NS, "path");
    s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("aria-hidden", "true"); p.setAttribute("d", d); s.appendChild(p); return s;
  }
  var PEN = "M12 5H6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-6M17.5 3.5a2.1 2.1 0 0 1 3 3L12 15l-4 1 1-4z";
  var LENS = "M11 4.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM16 16l4.5 4.5";
  function newChat() { var fresh = sidebar.querySelector(".mn-new"); if (fresh) fresh.click(); else if ($("newChatButton")) $("newChatButton").click(); }

  /* ---------- top of the menu: search saved chats, start a new one ---------- */
  var top = sidebar.querySelector(".sidebar-top");
  if (top) {
    var box = el("label", "mcc-search"), input = el("input");
    input.type = "search"; input.placeholder = "Search"; input.setAttribute("aria-label", "Search chats"); input.autocomplete = "off";
    box.append(icon(LENS), input);
    var pen = el("button", "mcc-new"); pen.type = "button"; pen.setAttribute("aria-label", "New chat"); pen.append(icon(PEN));
    pen.addEventListener("click", newChat);
    top.prepend(box, pen);
    var list = $("mcHistList");
    var filter = function () {
      var q = input.value.trim().toLowerCase();
      if (!list) return;
      Array.prototype.forEach.call(list.querySelectorAll(".mc-hist-item"), function (item) {
        var hide = !!q && item.textContent.toLowerCase().indexOf(q) < 0;
        if (item.classList.contains("mcc-out") !== hide) item.classList.toggle("mcc-out", hide);
      });
    };
    input.addEventListener("input", filter);
    if (list) new MutationObserver(filter).observe(list, { childList: true });
  }

  /* ---------- bottom of the menu: who you are, credits, upgrade ---------- */
  var account = sidebar.querySelector(".mn-account"), pill = sidebar.querySelector(".mn-credits");
  if (account && pill) {
    var foot = el("div", "mcc-foot"), up = el("button", "mcc-up", "Upgrade"); up.type = "button";
    up.addEventListener("click", function () { pill.click(); });
    var note = sidebar.querySelector(".mn-note");
    if (note) note.textContent = "Mastercommerce can make mistakes.";
    foot.append(account, pill, up);
    if (note) foot.append(note);
    sidebar.appendChild(foot);
    var syncUp = function () { var hide = pill.hidden || pill.classList.contains("is-premium"); if (up.hidden !== hide) up.hidden = hide; };
    new MutationObserver(syncUp).observe(pill, { attributes: true });
    syncUp();
  }

  /* ---------- top bar: "Log in" for visitors, New chat for members ---------- */
  var action = el("button", "mcc-action"); action.type = "button";
  header.appendChild(action);
  var login = $("loginButton"), shown = null;
  function guest() { return !!login && !login.hidden; }
  function syncAction() {
    var g = guest(); if (g === shown) return; shown = g;
    var footer = sidebar.querySelector(".mcc-foot"); if (footer) footer.classList.toggle("is-guest", g);
    action.textContent = ""; action.classList.toggle("is-login", g);
    action.setAttribute("aria-label", g ? "Log in" : "New chat");
    if (g) action.textContent = "Log in"; else action.append(icon(PEN));
  }
  action.addEventListener("click", function () { if (guest()) login.click(); else newChat(); });
  if (login) new MutationObserver(syncAction).observe(login, { attributes: true, attributeFilter: ["hidden"] });
  syncAction();
})();
