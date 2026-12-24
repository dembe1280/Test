/* Mastercommerce themes, chosen in Settings. Load AFTER script.js and menu.js.
   "Classic" is the original look: with it, nothing on the page is changed.
   Liquid Glass is a web version of the glass style (blur, colour lift, bright edges). */
(function () {
  "use strict";
  var KEY = "mc_theme";
  var THEMES = [["classic", "Classic"], ["glass", "Liquid Glass"], ["paper", "Paper"], ["midnight", "Midnight"], ["ocean", "Ocean"]];

  /* solid colour themes: page, panel, text, border, accent, accent text */
  var PALETTES = {
    paper: ["#f6f0e4", "#fffaf0", "#2b2418", "#e0d5c0", "#7a4b1f", "#ffffff"],
    midnight: ["#05060f", "#12142a", "#e9eaff", "#282c52", "#8b8cff", "#0a0a1a"],
    ocean: ["#04202b", "#0a3342", "#e3fbff", "#17596c", "#2dd4bf", "#03211d"]
  };
  var SHEETS = [".mct", ".mcp", ".mch"], BOXES = [".settings-box", ".modal-box", ".mn-sheet", ".mp-card", ".plus-menu", ".wa-card"];

  function on(t, list) { return list.map(function (s) { return 'body[data-mc-theme="' + t + '"] ' + s; }).join(","); }

  function solid(t) {
    var p = PALETTES[t], b = 'body[data-mc-theme="' + t + '"]';
    return b + "," + on(t, [".main", ".chat-area"].concat(SHEETS)) + "{background:" + p[0] + "!important;color:" + p[2] + "!important}" +
      on(t, [".header", ".sidebar"].concat(BOXES)) + "{background:" + p[1] + "!important;color:" + p[2] + "!important;border-color:" + p[3] + "!important}" +
      on(t, [".input-area"]) + "{background:transparent!important}" +
      on(t, [".input-wrapper", ".message.user-message", ".mc-att"]) + "{background:" + p[1] + "!important;color:" + p[2] + "!important;border:1px solid " + p[3] + "!important}" +
      on(t, ["#questionInput"]) + "{color:" + p[2] + "!important}" +
      on(t, [".send-button", ".mct-main", ".mcp-main"]) + "{background:" + p[4] + "!important;color:" + p[5] + "!important;border-color:" + p[4] + "!important}";
  }

  var G = 'body[data-mc-theme="glass"]';
  var GLASS_PANELS = [".header", ".sidebar", ".input-wrapper", ".message.user-message", ".mc-att", ".mct-btn:not(.mct-main)", ".mcp-btn:not(.mcp-main)"].concat(BOXES);
  var glass =
    /* a soft coloured backdrop, so the glass has something to bend light from */
    G + "{background:radial-gradient(55% 40% at 8% 10%,#ffb8d9 0,transparent 70%),radial-gradient(60% 45% at 95% 18%,#9fd2ff 0,transparent 70%),radial-gradient(70% 50% at 25% 85%,#b9a8ff 0,transparent 70%),radial-gradient(55% 40% at 90% 90%,#a8f0d8 0,transparent 70%),#eef0f8!important;background-attachment:fixed!important}" +
    G + ".dark{background:radial-gradient(55% 40% at 8% 10%,#6d2457 0,transparent 70%),radial-gradient(60% 45% at 95% 18%,#14497a 0,transparent 70%),radial-gradient(70% 50% at 25% 85%,#3b2a7d 0,transparent 70%),radial-gradient(55% 40% at 90% 90%,#0f5a4a 0,transparent 70%),#0a0b12!important}" +
    on("glass", [".main", ".chat-area", ".input-area", "#app"]) + "{background:transparent!important}" +
    on("glass", SHEETS) + "{background:rgba(238,240,248,.72)!important;-webkit-backdrop-filter:blur(36px) saturate(190%);backdrop-filter:blur(36px) saturate(190%)}" +
    on("glass", GLASS_PANELS) + "{background:linear-gradient(135deg,rgba(255,255,255,.62),rgba(255,255,255,.22) 45%,rgba(255,255,255,.4))!important;" +
      "-webkit-backdrop-filter:blur(22px) saturate(190%) brightness(1.06);backdrop-filter:blur(22px) saturate(190%) brightness(1.06);" +
      "border:1px solid rgba(255,255,255,.65)!important;box-shadow:inset 0 1.5px 1px rgba(255,255,255,.95),inset 0 -1px 1px rgba(255,255,255,.45),inset 0 0 14px rgba(255,255,255,.28),0 10px 30px rgba(40,40,90,.16)!important}" +
    on("glass", [".header"]) + "{margin:8px 10px 0;border-radius:28px}" +
    on("glass", [".message.user-message", ".mct-btn", ".mcp-btn"]) + "{border-radius:22px!important}" +
    on("glass", [".send-button", ".mct-main", ".mcp-main"]) + "{background:linear-gradient(160deg,rgba(60,60,72,.92),rgba(12,12,18,.92))!important;color:#fff!important;box-shadow:inset 0 1px 1px rgba(255,255,255,.55),0 6px 16px rgba(20,20,50,.3)!important}" +
    G + " button:active{transform:scale(.96);transition:transform .12s}" +
    G + ".dark .mct," + G + ".dark .mcp," + G + ".dark .mch{background:rgba(10,11,18,.74)!important}" +
    GLASS_PANELS.map(function (s) { return G + ".dark " + s; }).join(",") +
      "{background:linear-gradient(135deg,rgba(255,255,255,.16),rgba(255,255,255,.04) 45%,rgba(255,255,255,.09))!important;border-color:rgba(255,255,255,.2)!important;" +
      "box-shadow:inset 0 1.5px 1px rgba(255,255,255,.32),inset 0 0 14px rgba(255,255,255,.06),0 10px 30px rgba(0,0,0,.45)!important}" +
    /* menus and pop-ups sit over text, so they stay more solid */
    on("glass", [".sidebar", ".settings-box", ".modal-box", ".mn-sheet", ".mp-card", ".plus-menu"]) + "{background-color:rgba(255,255,255,.72)!important}" +
    [".sidebar", ".settings-box", ".modal-box", ".mn-sheet", ".mp-card", ".plus-menu"].map(function (s) { return G + ".dark " + s; }).join(",") + "{background-color:rgba(20,21,30,.8)!important}" +
    "@media (prefers-reduced-transparency:reduce){" + on("glass", GLASS_PANELS) + "{background:#fff!important}" +
      GLASS_PANELS.map(function (s) { return G + ".dark " + s; }).join(",") + "{background:#1c1c22!important}}";

  var chosen = "classic";
  try { chosen = localStorage.getItem(KEY) || "classic"; } catch (e) {}

  function savedDark() {
    try { return JSON.parse(localStorage.getItem("mastercommerceSettings") || "{}").theme === "dark"; } catch (e) { return false; }
  }
  var buttons = [], hint = null;
  function apply(id) {
    if (!THEMES.some(function (t) { return t[0] === id; })) id = "classic";
    var before = chosen; chosen = id;
    if (id === "classic") document.body.removeAttribute("data-mc-theme");
    else document.body.setAttribute("data-mc-theme", id);
    if (id === "midnight" || id === "ocean") document.body.classList.add("dark");
    else if (id === "paper") document.body.classList.remove("dark");
    else if (PALETTES[before]) document.body.classList.toggle("dark", savedDark());
    buttons.forEach(function (b) { b.classList.toggle("on", b.value === id); b.setAttribute("aria-pressed", String(b.value === id)); });
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", PALETTES[id] ? PALETTES[id][1] : document.body.classList.contains("dark") ? "#101010" : "#ffffff");
    if (hint) hint.textContent = PALETTES[id] ? "This theme sets its own colours. Choose Classic to use Light, Dark and Background." : "";
  }

  function addSettings() {
    var box = document.querySelector("#settingsModal .settings-box");
    if (!box || document.getElementById("mcThemeGroup")) return;
    var group = document.createElement("div"); group.className = "setting-group"; group.id = "mcThemeGroup";
    var label = document.createElement("label"); label.textContent = "Theme"; group.appendChild(label);
    var row = document.createElement("div"); row.className = "setting-buttons"; group.appendChild(row);
    THEMES.forEach(function (t) {
      var b = document.createElement("button"); b.type = "button"; b.value = t[0]; b.textContent = t[1];
      b.addEventListener("click", function () {
        try { localStorage.setItem(KEY, t[0]); } catch (e) {}
        apply(t[0]);
      });
      buttons.push(b); row.appendChild(b);
    });
    hint = document.createElement("p"); hint.style.cssText = "font-size:12.5px;opacity:.7;margin:6px 0 0"; group.appendChild(hint);
    var first = box.querySelector(".setting-group");
    if (first) box.insertBefore(group, first); else box.appendChild(group);
  }

  var style = document.createElement("style"); style.id = "mcThemeStyle";
  style.textContent = "#mcThemeGroup button.on{outline:2px solid currentColor;outline-offset:1px;font-weight:700}" +
    Object.keys(PALETTES).map(solid).join("") + glass +
    /* the logo has a white square behind it: round its corners */
    "body[data-mc-theme] .brand-mark,body[data-mc-theme] .sidebar-logo{background:#fff!important;border-radius:12px!important;overflow:hidden}" +
    "body[data-mc-theme] .welcome-logo img{border-radius:12px}";
  document.head.appendChild(style);
  addSettings();
  apply(chosen);
})();
