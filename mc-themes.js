/* Mastercommerce theme system.
   Refined, restrained themes with a practical Liquid Glass option.
   Loaded after script.js and menu.js. */
(function () {
  "use strict";

  var KEY = "mc_theme";
  var THEMES = [
    ["classic", "Classic"],
    ["glass", "Liquid Glass"],
    ["paper", "Paper"],
    ["midnight", "Midnight"],
    ["ocean", "Ocean"]
  ];

  /* page, surface, text, border, accent, accent text */
  var PALETTES = {
    paper: ["#f4f2ed", "#fbfaf7", "#292824", "#e5e1d8", "#55534d", "#ffffff"],
    midnight: ["#111214", "#1b1d20", "#f2f2ef", "#303338", "#d8d9d5", "#171819"],
    ocean: ["#edf2f3", "#f8fbfb", "#1d2b30", "#d8e1e3", "#49636a", "#ffffff"]
  };

  var SHEETS = [".mct", ".mcp", ".mch"];
  var BOXES = [".settings-box", ".modal-box", ".mn-sheet", ".mp-card", ".plus-menu", ".wa-card"];

  function scoped(theme, selectors) {
    return selectors.map(function (selector) {
      return 'body[data-mc-theme="' + theme + '"] ' + selector;
    }).join(",");
  }

  function solid(theme) {
    var palette = PALETTES[theme];
    var root = 'body[data-mc-theme="' + theme + '"]';
    return root + "," + scoped(theme, [".main", ".chat-area"].concat(SHEETS)) +
      "{background:" + palette[0] + "!important;color:" + palette[2] + "!important}" +
      scoped(theme, [".header", ".sidebar"].concat(BOXES)) +
      "{background:" + palette[1] + "!important;color:" + palette[2] +
      "!important;border-color:" + palette[3] + "!important}" +
      scoped(theme, [".input-area"]) + "{background:transparent!important}" +
      scoped(theme, [".input-wrapper", ".message.user-message", ".mc-att", ".subject-card", ".example-box"]) +
      "{background:" + palette[1] + "!important;color:" + palette[2] +
      "!important;border:1px solid " + palette[3] + "!important}" +
      scoped(theme, ["#questionInput"]) + "{color:" + palette[2] + "!important}" +
      scoped(theme, [".send-button", ".mct-main", ".mcp-main"]) +
      "{background:" + palette[4] + "!important;color:" + palette[5] +
      "!important;border-color:" + palette[4] + "!important}";
  }

  var G = 'body[data-mc-theme="glass"]';
  var GLASS_SURFACES = [
    ".header", ".sidebar", ".input-wrapper", ".message.user-message",
    ".mc-att", ".subject-card", ".example-box", ".settings-box",
    ".modal-box", ".mn-sheet", ".mp-card", ".plus-menu", ".wa-card",
    ".mct-btn:not(.mct-main)", ".mcp-btn:not(.mcp-main)"
  ];

  var glass =
    /* Neutral light canvas: no rainbow gradients or coloured glow. */
    G + "{background:radial-gradient(ellipse at 50% 0%,#ffffff 0%,#f4f4f2 68%,#eeeeec 100%)!important;background-attachment:fixed!important;color:#202124!important}" +
    G + ".dark{background:radial-gradient(ellipse at 50% 0%,#202124 0%,#141518 68%,#101114 100%)!important}" +
    scoped("glass", [".main", ".chat-area", ".input-area", "#app"]) +
      "{background:transparent!important}" +
    scoped("glass", SHEETS) +
      "{background:rgba(250,250,249,.76)!important;-webkit-backdrop-filter:blur(28px) saturate(125%);backdrop-filter:blur(28px) saturate(125%);border-color:rgba(30,30,30,.07)!important}" +
    scoped("glass", GLASS_SURFACES) +
      "{background:rgba(255,255,255,.68)!important;-webkit-backdrop-filter:blur(22px) saturate(125%);backdrop-filter:blur(22px) saturate(125%);border:1px solid rgba(35,35,35,.08)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.82),0 8px 24px rgba(25,25,25,.055)!important;color:#202124!important}" +
    scoped("glass", [".header"]) +
      "{margin:8px 10px 0;border-radius:18px;min-height:60px;height:60px}" +
    scoped("glass", [".sidebar"]) +
      "{background:rgba(250,250,249,.82)!important;border-right:1px solid rgba(35,35,35,.08)!important}" +
    scoped("glass", [".message.user-message"]) +
      "{background:rgba(235,235,232,.82)!important;border-color:rgba(30,30,30,.045)!important;border-radius:18px!important;box-shadow:none!important}" +
    scoped("glass", [".message.assistant-message"]) +
      "{background:transparent!important;box-shadow:none!important;border:0!important}" +
    scoped("glass", [".input-wrapper"]) +
      "{border-radius:22px!important;box-shadow:0 10px 32px rgba(20,20,20,.09),inset 0 1px 0 rgba(255,255,255,.9)!important}" +
    scoped("glass", [".send-button", ".mct-main", ".mcp-main"]) +
      "{background:#242526!important;color:#fff!important;border:1px solid #242526!important;box-shadow:0 2px 5px rgba(0,0,0,.12)!important}" +
    scoped("glass", [".icon-button:hover", ".menu-button:hover", ".nav-item:hover", ".sidebar-action:hover"]) +
      "{background:rgba(0,0,0,.055)!important}" +
    G + " button{transition:background-color .18s ease,border-color .18s ease,box-shadow .18s ease,transform .18s ease}" +
    G + " button:active{transform:scale(.98)}" +

    /* Dark Liquid Glass follows the app's existing dark-mode setting. */
    G + ".dark," + G + ".dark .main," + G + ".dark .chat-area," +
    scoped("glass", SHEETS) +
      "{color:#f1f1ef!important}" +
    G + ".dark .mct," + G + ".dark .mcp," + G + ".dark .mch" +
      "{background:rgba(24,25,28,.78)!important;color:#f1f1ef!important}" +
    GLASS_SURFACES.map(function (selector) {
      return G + ".dark " + selector;
    }).join(",") +
      "{background:rgba(35,36,40,.68)!important;border-color:rgba(255,255,255,.09)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.08),0 8px 24px rgba(0,0,0,.18)!important;color:#f1f1ef!important}" +
    G + ".dark .message.user-message" +
      "{background:rgba(52,53,57,.82)!important;border-color:rgba(255,255,255,.06)!important}" +
    G + ".dark .message.assistant-message{background:transparent!important;box-shadow:none!important}" +
    G + ".dark .input-wrapper{background:rgba(35,36,40,.82)!important}" +
    G + ".dark .send-button," + G + ".dark .mct-main," + G + ".dark .mcp-main" +
      "{background:#f1f1ef!important;color:#202124!important;border-color:#f1f1ef!important}" +
    [".sidebar", ".settings-box", ".modal-box", ".mn-sheet", ".mp-card", ".plus-menu"].map(function (selector) {
      return G + ".dark " + selector;
    }).join(",") +
      "{background-color:rgba(25,26,29,.94)!important}" +
    "@media(prefers-reduced-transparency:reduce){" +
      scoped("glass", GLASS_SURFACES) + "{-webkit-backdrop-filter:none!important;backdrop-filter:none!important;background:#fafaf9!important}" +
      GLASS_SURFACES.map(function (selector) {
        return G + ".dark " + selector;
      }).join(",") + "{background:#242529!important}}";

  var chosen = "classic";
  try {
    chosen = localStorage.getItem(KEY) || "classic";
  } catch (error) {}

  function savedDark() {
    try {
      return JSON.parse(localStorage.getItem("mastercommerceSettings") || "{}").theme === "dark";
    } catch (error) {
      return false;
    }
  }

  var buttons = [];
  var hint = null;

  function apply(id) {
    if (!THEMES.some(function (theme) { return theme[0] === id; })) id = "classic";
    var previous = chosen;
    chosen = id;

    if (id === "classic") document.body.removeAttribute("data-mc-theme");
    else document.body.setAttribute("data-mc-theme", id);

    if (id === "midnight") document.body.classList.add("dark");
    else if (id === "ocean" || id === "paper") document.body.classList.remove("dark");
    else if (id === "glass" || PALETTES[previous]) {
      document.body.classList.toggle("dark", savedDark());
    }

    buttons.forEach(function (button) {
      var active = button.value === id;
      button.classList.toggle("on", active);
      button.setAttribute("aria-pressed", String(active));
    });

    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      var colour = id === "glass"
        ? (document.body.classList.contains("dark") ? "#17181b" : "#f4f4f2")
        : PALETTES[id] ? PALETTES[id][1]
        : document.body.classList.contains("dark") ? "#101010" : "#ffffff";
      meta.setAttribute("content", colour);
    }

    if (hint) {
      hint.textContent = id === "glass"
        ? "A calm, translucent finish with light and dark mode support."
        : PALETTES[id]
          ? "A coordinated colour scheme. Choose Classic to use your normal appearance settings."
          : "";
    }
  }

  function addSettings() {
    var box = document.querySelector("#settingsModal .settings-box");
    if (!box || document.getElementById("mcThemeGroup")) return;

    var group = document.createElement("div");
    group.className = "setting-group";
    group.id = "mcThemeGroup";

    var label = document.createElement("label");
    label.textContent = "Theme";
    group.appendChild(label);

    var row = document.createElement("div");
    row.className = "setting-buttons";
    group.appendChild(row);

    THEMES.forEach(function (theme) {
      var button = document.createElement("button");
      button.type = "button";
      button.value = theme[0];
      button.textContent = theme[1];
      button.addEventListener("click", function () {
        try { localStorage.setItem(KEY, theme[0]); } catch (error) {}
        apply(theme[0]);
      });
      buttons.push(button);
      row.appendChild(button);
    });

    hint = document.createElement("p");
    hint.style.cssText = "font-size:12.5px;opacity:.7;margin:6px 0 0;line-height:1.45";
    group.appendChild(hint);

    var first = box.querySelector(".setting-group");
    if (first) box.insertBefore(group, first);
    else box.appendChild(group);
  }

  var style = document.createElement("style");
  style.id = "mcThemeStyle";
  style.textContent =
    "#mcThemeGroup button{border:1px solid rgba(128,128,128,.22);border-radius:10px;padding:9px 12px;background:transparent;color:inherit}" +
    "#mcThemeGroup button.on{outline:2px solid currentColor;outline-offset:1px;font-weight:650}" +
    Object.keys(PALETTES).map(solid).join("") +
    glass +
    "body[data-mc-theme] .brand-mark,body[data-mc-theme] .sidebar-logo{background:#fff!important;border-radius:10px!important;overflow:hidden}" +
    "body[data-mc-theme] .welcome-logo img{border-radius:10px}";

  document.head.appendChild(style);
  addSettings();
  apply(chosen);
})();