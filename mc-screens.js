/* Mastercommerce Settings screen: profile, grouped rows and Log out.
   Load AFTER menu.js, mc-tools.js and mc-themes.js. The existing controls are only moved into
   fold-out rows, so everything script.js already does with them keeps working. */
(function () {
  "use strict";
  var modal = document.getElementById("settingsModal");
  var box = modal && modal.querySelector(".settings-box");
  if (!box) return;
  var NS = "http://www.w3.org/2000/svg";
  var ICONS = {
    grid: "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z",
    pen: "M20 12v8H4V4h8M10 14l1-4 8-8 3 3-8 8z",
    text: "M4 7V5h16v2M12 5v14M9 19h6",
    voice: "M5 9h3l5-4v14l-5-4H5zM17 8.500a5 5 0 0 1 0 7",
    globe: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18",
    bars: "M5 20v-7M12 20V4M19 20V10",
    chat: "M4 4h16v12H9l-5 4z",
    doc: "M6 3h9l3 3v15H6zM9 11h6M9 15h4",
    info: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v5M12 8h.01"
  };
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; }
  function $(id) { return document.getElementById(id); }
  function press(id) { var b = $(id); if (b) b.click(); }
  function close() { var x = box.querySelector(".modal-close"); if (x) x.click(); }
  function icon(d) {
    var s = document.createElementNS(NS, "svg"), p = document.createElementNS(NS, "path");
    s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("aria-hidden", "true"); p.setAttribute("d", d); s.appendChild(p); return s;
  }

  function row(name, path, onClick) {
    var b = el("button", "mcs-row"); b.type = "button";
    var value = el("span", "mcs-value");
    b.append(icon(path), el("span", "mcs-name", name), value, el("span", "mcs-chev", "\u203a"));
    b.addEventListener("click", onClick);
    return { button: b, value: value };
  }
  /* a row that folds open to show the controls */
  function fold(card, name, path) {
    var panel = el("div", "mcs-panel"); panel.hidden = true;
    var r = row(name, path, function () {
      panel.hidden = !panel.hidden;
      r.button.setAttribute("aria-expanded", String(!panel.hidden));
    });
    r.button.setAttribute("aria-expanded", "false");
    var item = el("div", "mcs-item"); item.append(r.button, panel); card.appendChild(item);
    return { item: item, row: r, panel: panel };
  }

  var title = box.querySelector("h2");
  var profile = el("div", "mcs-profile");
  var avatar = el("span", "mcs-avatar", "?"), who = el("strong", "mcs-who"), mail = el("span", "mcs-mail");
  profile.append(avatar, who, mail);

  var app = el("div", "mcs-card"), account = el("div", "mcs-card");
  var theme = fold(app, "Theme", ICONS.grid);
  var look = fold(app, "Appearance", ICONS.pen);
  var text = fold(app, "Text and motion", ICONS.text);
  var voice = fold(app, "Voice", ICONS.voice);
  var language = fold(app, "Language", ICONS.globe);
  language.row.value.textContent = "English";
  language.panel.appendChild(el("p", "mcs-note", "The app is in English. You can get topics explained in your own language."));
  var ask = el("button", "mcs-small", "Explain in my language"); ask.type = "button";
  ask.addEventListener("click", function () { close(); if (window.MCTools) window.MCTools.open("Explain in my language"); });
  language.panel.appendChild(ask);

  var premium = row("Premium", ICONS.bars, function () { close(); if (window.MCPlan) window.MCPlan.open(); });
  var whatsapp = row("Chat on WhatsApp", ICONS.chat, function () { window.open("https://wa.me/27679860209?text=Hi", "_blank", "noopener"); });
  var bug = row("Report a bug", ICONS.doc, function () { close(); press("bugButton"); });
  var about = row("About", ICONS.info, function () { close(); press("aboutButton"); });
  account.append(premium.button, whatsapp.button, bug.button, about.button);

  var sign = el("button", "mcs-sign"); sign.type = "button";
  var signedIn = false;
  sign.addEventListener("click", function () { close(); press(signedIn ? "logoutButton" : "loginButton"); });

  title.after(profile, el("p", "mcs-label", "App"), app, el("p", "mcs-label", "Account"), account, sign);
  var reset = $("resetSettingsButton");
  if (reset) sign.before(reset);

  /* move each existing setting group into its row (some are added by other files after this one) */
  function adopt() {
    Array.prototype.slice.call(box.children).forEach(function (g) {
      if (!g.classList.contains("setting-group")) return;
      var target = g.id === "mcThemeGroup" || g.id === "glassIntensityGroup" ? theme
        : g.id === "mcVoiceGroup" ? voice
        : g.querySelector("[data-font], #motionButton") ? text : look;
      target.panel.appendChild(g);
    });
    voice.item.hidden = !voice.panel.children.length;
  }

  function values() {
    var on = box.querySelector("#mcThemeGroup button.on");
    theme.row.value.textContent = on ? on.textContent : "Classic";
    look.row.value.textContent = document.body.classList.contains("dark") ? "Dark" : "Light";
    premium.value.textContent = window.MCPlan ? window.MCPlan.label() : "";
  }

  async function person() {
    var u = window.MC && window.MC.user ? await window.MC.user() : null;
    signedIn = !!u;
    var name = u ? (u.fullName || u.firstName || u.email.split("@")[0]) : "Not logged in";
    who.textContent = name;
    mail.textContent = u ? u.email : "Log in to save your chats";
    avatar.textContent = u ? name.charAt(0).toUpperCase() : "?";
    sign.textContent = u ? "Log out" : "Log in or sign up";
    sign.classList.toggle("is-out", !!u);
    if (u && u.avatarUrl) {
      var img = document.createElement("img");
      img.alt = ""; img.referrerPolicy = "no-referrer";
      img.onload = function () { if (signedIn) avatar.replaceChildren(img); };
      img.src = u.avatarUrl;
    }
  }

  var shown = false;
  new MutationObserver(function () {
    var open = modal.classList.contains("show");
    if (open && !shown) {
      adopt(); values(); person();
      [theme, look, text, voice, language].forEach(function (f) { f.panel.hidden = true; f.row.button.setAttribute("aria-expanded", "false"); });
      box.scrollTop = 0;
    }
    shown = open;
  }).observe(modal, { attributes: true, attributeFilter: ["class"] });
  box.addEventListener("click", function () { setTimeout(values, 50); });
  adopt(); values(); person();
})();
