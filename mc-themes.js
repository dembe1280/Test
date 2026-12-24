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
    paper: ["var(--mc-theme-page-bg, #ffffff)", "#ffffff", "#292824", "#e5e5e5", "#555555", "#ffffff"],
    midnight: ["var(--mc-theme-page-bg, #111214)", "#1b1d20", "#f2f2ef", "#303338", "#d8d9d5", "#171819"],
    ocean: ["var(--mc-theme-page-bg, #ffffff)", "#ffffff", "#1d2b30", "#d8e1e3", "#49636a", "#ffffff"]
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
    G + "{background:var(--mc-theme-page-bg,#ffffff)!important;background-attachment:fixed!important;color:#202124!important}" +
    G + ".dark{background:var(--mc-theme-page-bg,#17181b)!important;background-attachment:fixed!important}" +
    scoped("glass", [".main", ".chat-area", ".input-area", "#app"]) +
      "{background:transparent!important}" +
    scoped("glass", SHEETS) +
      "{background:rgba(255,255,255,.48)!important;-webkit-backdrop-filter:blur(38px) saturate(155%);backdrop-filter:blur(38px) saturate(155%);border:1px solid rgba(255,255,255,.72)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.9),0 14px 36px rgba(25,25,25,.075)!important}" +
    scoped("glass", GLASS_SURFACES) +
      "{background:rgba(255,255,255,.42)!important;-webkit-backdrop-filter:blur(34px) saturate(155%);backdrop-filter:blur(34px) saturate(155%);border:1px solid rgba(255,255,255,.78)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.96),inset 0 -1px 0 rgba(255,255,255,.24),0 14px 34px rgba(25,25,25,.085)!important;color:#202124!important}" +
    scoped("glass", [".header"]) +
      "{margin:8px 10px 0;border-radius:18px;min-height:60px;height:60px}" +
    scoped("glass", [".sidebar"]) +
      "{background:rgba(255,255,255,.52)!important;-webkit-backdrop-filter:blur(42px) saturate(160%);backdrop-filter:blur(42px) saturate(160%);border-right:1px solid rgba(255,255,255,.78)!important;box-shadow:12px 0 36px rgba(20,20,20,.08),inset -1px 0 0 rgba(255,255,255,.55)!important}" +
    scoped("glass", [".message.user-message"]) +
      "{background:rgba(255,255,255,.46)!important;-webkit-backdrop-filter:blur(30px) saturate(150%);backdrop-filter:blur(30px) saturate(150%);border:1px solid rgba(255,255,255,.72)!important;border-radius:18px!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.92),0 8px 24px rgba(25,25,25,.055)!important}" +
    scoped("glass", [".message.assistant-message"]) +
      "{background:transparent!important;box-shadow:none!important;border:0!important}" +
    scoped("glass", [".input-wrapper"]) +
      "{border-radius:22px!important;background:rgba(255,255,255,.42)!important;-webkit-backdrop-filter:blur(40px) saturate(165%);backdrop-filter:blur(40px) saturate(165%);border:1px solid rgba(255,255,255,.86)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.98),inset 0 -1px 0 rgba(255,255,255,.35),0 18px 42px rgba(20,20,20,.13)!important}" +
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
      "{background:rgba(31,32,36,.48)!important;-webkit-backdrop-filter:blur(38px) saturate(150%);backdrop-filter:blur(38px) saturate(150%);border:1px solid rgba(255,255,255,.17)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.2),inset 0 -1px 0 rgba(255,255,255,.055),0 16px 38px rgba(0,0,0,.28)!important;color:#f1f1ef!important}" +
    G + ".dark .message.user-message" +
      "{background:rgba(54,56,61,.54)!important;-webkit-backdrop-filter:blur(32px) saturate(150%);backdrop-filter:blur(32px) saturate(150%);border-color:rgba(255,255,255,.16)!important}" +
    G + ".dark .message.assistant-message{background:transparent!important;box-shadow:none!important}" +
    G + ".dark .input-wrapper{background:rgba(32,33,37,.54)!important;-webkit-backdrop-filter:blur(42px) saturate(165%);backdrop-filter:blur(42px) saturate(165%);border-color:rgba(255,255,255,.2)!important}" +
    G + ".dark .send-button," + G + ".dark .mct-main," + G + ".dark .mcp-main" +
      "{background:#f1f1ef!important;color:#202124!important;border-color:#f1f1ef!important}" +
    [".sidebar", ".settings-box", ".modal-box", ".mn-sheet", ".mp-card", ".plus-menu"].map(function (selector) {
      return G + ".dark " + selector;
    }).join(",") +
      "{background-color:rgba(28,29,33,.68)!important;-webkit-backdrop-filter:blur(42px) saturate(160%);backdrop-filter:blur(42px) saturate(160%);border-color:rgba(255,255,255,.15)!important}" +
    "body.dark[data-mc-theme].background-charcoal{--mc-theme-page-bg:#25272b!important;background-color:#25272b!important;color:#f4f5f7!important}body.dark[data-mc-theme].background-charcoal .main,body.dark[data-mc-theme].background-charcoal .chat-area,body.dark[data-mc-theme].background-charcoal .mct,body.dark[data-mc-theme].background-charcoal .mcp,body.dark[data-mc-theme].background-charcoal .mch{background:#25272b!important;color:#f4f5f7!important}body.dark[data-mc-theme].background-charcoal .header,body.dark[data-mc-theme].background-charcoal .sidebar,body.dark[data-mc-theme].background-charcoal .settings-box,body.dark[data-mc-theme].background-charcoal .modal-box,body.dark[data-mc-theme].background-charcoal .mn-sheet,body.dark[data-mc-theme].background-charcoal .mp-card,body.dark[data-mc-theme].background-charcoal .plus-menu,body.dark[data-mc-theme].background-charcoal .wa-card,body.dark[data-mc-theme].background-charcoal .input-wrapper,body.dark[data-mc-theme].background-charcoal .message.user-message,body.dark[data-mc-theme].background-charcoal .mc-att,body.dark[data-mc-theme].background-charcoal .subject-card,body.dark[data-mc-theme].background-charcoal .example-box{background:rgba(255,255,255,.075)!important;color:#f4f5f7!important;border-color:rgba(255,255,255,.15)!important}body.dark[data-mc-theme].background-charcoal .message.assistant-message{color:#f4f5f7!important}body.dark[data-mc-theme].background-midnight{--mc-theme-page-bg:#17191f!important;background-color:#17191f!important;color:#f4f5f7!important}body.dark[data-mc-theme].background-midnight .main,body.dark[data-mc-theme].background-midnight .chat-area,body.dark[data-mc-theme].background-midnight .mct,body.dark[data-mc-theme].background-midnight .mcp,body.dark[data-mc-theme].background-midnight .mch{background:#17191f!important;color:#f4f5f7!important}body.dark[data-mc-theme].background-midnight .header,body.dark[data-mc-theme].background-midnight .sidebar,body.dark[data-mc-theme].background-midnight .settings-box,body.dark[data-mc-theme].background-midnight .modal-box,body.dark[data-mc-theme].background-midnight .mn-sheet,body.dark[data-mc-theme].background-midnight .mp-card,body.dark[data-mc-theme].background-midnight .plus-menu,body.dark[data-mc-theme].background-midnight .wa-card,body.dark[data-mc-theme].background-midnight .input-wrapper,body.dark[data-mc-theme].background-midnight .message.user-message,body.dark[data-mc-theme].background-midnight .mc-att,body.dark[data-mc-theme].background-midnight .subject-card,body.dark[data-mc-theme].background-midnight .example-box{background:rgba(255,255,255,.075)!important;color:#f4f5f7!important;border-color:rgba(255,255,255,.15)!important}body.dark[data-mc-theme].background-midnight .message.assistant-message{color:#f4f5f7!important}body.dark[data-mc-theme].background-navy{--mc-theme-page-bg:#17243a!important;background-color:#17243a!important;color:#f4f5f7!important}body.dark[data-mc-theme].background-navy .main,body.dark[data-mc-theme].background-navy .chat-area,body.dark[data-mc-theme].background-navy .mct,body.dark[data-mc-theme].background-navy .mcp,body.dark[data-mc-theme].background-navy .mch{background:#17243a!important;color:#f4f5f7!important}body.dark[data-mc-theme].background-navy .header,body.dark[data-mc-theme].background-navy .sidebar,body.dark[data-mc-theme].background-navy .settings-box,body.dark[data-mc-theme].background-navy .modal-box,body.dark[data-mc-theme].background-navy .mn-sheet,body.dark[data-mc-theme].background-navy .mp-card,body.dark[data-mc-theme].background-navy .plus-menu,body.dark[data-mc-theme].background-navy .wa-card,body.dark[data-mc-theme].background-navy .input-wrapper,body.dark[data-mc-theme].background-navy .message.user-message,body.dark[data-mc-theme].background-navy .mc-att,body.dark[data-mc-theme].background-navy .subject-card,body.dark[data-mc-theme].background-navy .example-box{background:rgba(255,255,255,.075)!important;color:#f4f5f7!important;border-color:rgba(255,255,255,.15)!important}body.dark[data-mc-theme].background-navy .message.assistant-message{color:#f4f5f7!important}body.dark[data-mc-theme].background-forest{--mc-theme-page-bg:#1b3028!important;background-color:#1b3028!important;color:#f4f5f7!important}body.dark[data-mc-theme].background-forest .main,body.dark[data-mc-theme].background-forest .chat-area,body.dark[data-mc-theme].background-forest .mct,body.dark[data-mc-theme].background-forest .mcp,body.dark[data-mc-theme].background-forest .mch{background:#1b3028!important;color:#f4f5f7!important}body.dark[data-mc-theme].background-forest .header,body.dark[data-mc-theme].background-forest .sidebar,body.dark[data-mc-theme].background-forest .settings-box,body.dark[data-mc-theme].background-forest .modal-box,body.dark[data-mc-theme].background-forest .mn-sheet,body.dark[data-mc-theme].background-forest .mp-card,body.dark[data-mc-theme].background-forest .plus-menu,body.dark[data-mc-theme].background-forest .wa-card,body.dark[data-mc-theme].background-forest .input-wrapper,body.dark[data-mc-theme].background-forest .message.user-message,body.dark[data-mc-theme].background-forest .mc-att,body.dark[data-mc-theme].background-forest .subject-card,body.dark[data-mc-theme].background-forest .example-box{background:rgba(255,255,255,.075)!important;color:#f4f5f7!important;border-color:rgba(255,255,255,.15)!important}body.dark[data-mc-theme].background-forest .message.assistant-message{color:#f4f5f7!important}body.dark[data-mc-theme].background-plum{--mc-theme-page-bg:#30243a!important;background-color:#30243a!important;color:#f4f5f7!important}body.dark[data-mc-theme].background-plum .main,body.dark[data-mc-theme].background-plum .chat-area,body.dark[data-mc-theme].background-plum .mct,body.dark[data-mc-theme].background-plum .mcp,body.dark[data-mc-theme].background-plum .mch{background:#30243a!important;color:#f4f5f7!important}body.dark[data-mc-theme].background-plum .header,body.dark[data-mc-theme].background-plum .sidebar,body.dark[data-mc-theme].background-plum .settings-box,body.dark[data-mc-theme].background-plum .modal-box,body.dark[data-mc-theme].background-plum .mn-sheet,body.dark[data-mc-theme].background-plum .mp-card,body.dark[data-mc-theme].background-plum .plus-menu,body.dark[data-mc-theme].background-plum .wa-card,body.dark[data-mc-theme].background-plum .input-wrapper,body.dark[data-mc-theme].background-plum .message.user-message,body.dark[data-mc-theme].background-plum .mc-att,body.dark[data-mc-theme].background-plum .subject-card,body.dark[data-mc-theme].background-plum .example-box{background:rgba(255,255,255,.075)!important;color:#f4f5f7!important;border-color:rgba(255,255,255,.15)!important}body.dark[data-mc-theme].background-plum .message.assistant-message{color:#f4f5f7!important}body.dark[data-mc-theme].background-burgundy{--mc-theme-page-bg:#3a2029!important;background-color:#3a2029!important;color:#f4f5f7!important}body.dark[data-mc-theme].background-burgundy .main,body.dark[data-mc-theme].background-burgundy .chat-area,body.dark[data-mc-theme].background-burgundy .mct,body.dark[data-mc-theme].background-burgundy .mcp,body.dark[data-mc-theme].background-burgundy .mch{background:#3a2029!important;color:#f4f5f7!important}body.dark[data-mc-theme].background-burgundy .header,body.dark[data-mc-theme].background-burgundy .sidebar,body.dark[data-mc-theme].background-burgundy .settings-box,body.dark[data-mc-theme].background-burgundy .modal-box,body.dark[data-mc-theme].background-burgundy .mn-sheet,body.dark[data-mc-theme].background-burgundy .mp-card,body.dark[data-mc-theme].background-burgundy .plus-menu,body.dark[data-mc-theme].background-burgundy .wa-card,body.dark[data-mc-theme].background-burgundy .input-wrapper,body.dark[data-mc-theme].background-burgundy .message.user-message,body.dark[data-mc-theme].background-burgundy .mc-att,body.dark[data-mc-theme].background-burgundy .subject-card,body.dark[data-mc-theme].background-burgundy .example-box{background:rgba(255,255,255,.075)!important;color:#f4f5f7!important;border-color:rgba(255,255,255,.15)!important}body.dark[data-mc-theme].background-burgundy .message.assistant-message{color:#f4f5f7!important}" +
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
    "body.custom-background,body.custom-background .main,body.custom-background .chat-area,body.custom-background #app{background:var(--mc-custom-background)!important}body.custom-background .header,body.custom-background .sidebar,body.custom-background .input-wrapper,body.custom-background .message.user-message,body.custom-background .settings-box,body.custom-background .modal-box,body.custom-background .mn-sheet,body.custom-background .mp-card,body.custom-background .plus-menu,body.custom-background .wa-card{background:color-mix(in srgb,var(--mc-custom-background) 82%,transparent)!important;border-color:rgba(128,128,128,.28)!important}body.custom-background:not(.dark){color:#202124!important}body.custom-background:not(.dark) .header,body.custom-background:not(.dark) .sidebar,body.custom-background:not(.dark) .input-wrapper,body.custom-background:not(.dark) .message.user-message,body.custom-background:not(.dark) .settings-box,body.custom-background:not(.dark) .modal-box,body.custom-background:not(.dark) .mn-sheet,body.custom-background:not(.dark) .mp-card,body.custom-background:not(.dark) .plus-menu,body.custom-background:not(.dark) .wa-card{color:#202124!important}body.custom-background.dark{color:#f4f5f7!important}body.custom-background.dark .header,body.custom-background.dark .sidebar,body.custom-background.dark .input-wrapper,body.custom-background.dark .message.user-message,body.custom-background.dark .settings-box,body.custom-background.dark .modal-box,body.custom-background.dark .mn-sheet,body.custom-background.dark .mp-card,body.custom-background.dark .plus-menu,body.custom-background.dark .wa-card{color:#f4f5f7!important}body.custom-background.dark .main,body.custom-background.dark .chat-area{color:#f4f5f7!important}" +
    "body[data-mc-theme].background-white{--mc-theme-page-bg:#ffffff!important}body[data-mc-theme].background-gray{--mc-theme-page-bg:#f4f4f4!important}body[data-mc-theme].background-pearl{--mc-theme-page-bg:#f8f8f6!important}body[data-mc-theme].background-slate{--mc-theme-page-bg:#f1f4f7!important}body[data-mc-theme].background-warm{--mc-theme-page-bg:#faf7f1!important}body[data-mc-theme].background-cream{--mc-theme-page-bg:#fffdf3!important}body[data-mc-theme].background-sand{--mc-theme-page-bg:#f8f3e8!important}body[data-mc-theme].background-peach{--mc-theme-page-bg:#fff6ef!important}body[data-mc-theme].background-blue{--mc-theme-page-bg:#f3f7fb!important}body[data-mc-theme].background-sky{--mc-theme-page-bg:#eef8ff!important}body[data-mc-theme].background-ice{--mc-theme-page-bg:#f2faff!important}body[data-mc-theme].background-green{--mc-theme-page-bg:#f3f8f4!important}body[data-mc-theme].background-mint{--mc-theme-page-bg:#effbf6!important}body[data-mc-theme].background-lavender{--mc-theme-page-bg:#f6f3fa!important}body[data-mc-theme].background-lilac{--mc-theme-page-bg:#f8f3ff!important}body[data-mc-theme].background-rose{--mc-theme-page-bg:#fff4f6!important}body[data-mc-theme].background-pink{--mc-theme-page-bg:#fff0f7!important}" +
    glass +
    "body.dark[data-mc-theme].background-white{--mc-theme-page-bg:#17181b!important}body.dark[data-mc-theme].background-gray{--mc-theme-page-bg:#202124!important}body.dark[data-mc-theme].background-pearl{--mc-theme-page-bg:#202124!important}body.dark[data-mc-theme].background-slate{--mc-theme-page-bg:#222831!important}body.dark[data-mc-theme].background-warm{--mc-theme-page-bg:#24211d!important}body.dark[data-mc-theme].background-cream{--mc-theme-page-bg:#24221b!important}body.dark[data-mc-theme].background-sand{--mc-theme-page-bg:#28231b!important}body.dark[data-mc-theme].background-peach{--mc-theme-page-bg:#29211d!important}body.dark[data-mc-theme].background-blue{--mc-theme-page-bg:#1d2530!important}body.dark[data-mc-theme].background-sky{--mc-theme-page-bg:#1c2832!important}body.dark[data-mc-theme].background-ice{--mc-theme-page-bg:#1c2832!important}body.dark[data-mc-theme].background-green{--mc-theme-page-bg:#1d2922!important}body.dark[data-mc-theme].background-mint{--mc-theme-page-bg:#1b2b26!important}body.dark[data-mc-theme].background-lavender{--mc-theme-page-bg:#27212e!important}body.dark[data-mc-theme].background-lilac{--mc-theme-page-bg:#292133!important}body.dark[data-mc-theme].background-rose{--mc-theme-page-bg:#2d2026!important}body.dark[data-mc-theme].background-pink{--mc-theme-page-bg:#2d2029!important}" +
    "body[data-mc-theme] .brand-mark,body[data-mc-theme] .sidebar-logo{background:#fff!important;border-radius:10px!important;overflow:hidden}" +
    "body[data-mc-theme] .welcome-logo img{border-radius:10px}" +
    /* Classic is represented by the absence of data-mc-theme, so include it explicitly. */
    "body:not([data-mc-theme]) .header,body:not([data-mc-theme]) .sidebar,body:not([data-mc-theme]) .input-wrapper,body:not([data-mc-theme]) .message.user-message,body:not([data-mc-theme]) .settings-box,body:not([data-mc-theme]) .modal-box,body:not([data-mc-theme]) .mn-sheet,body:not([data-mc-theme]) .mp-card,body:not([data-mc-theme]) .plus-menu,body:not([data-mc-theme]) .wa-card,body:not([data-mc-theme]) .mct,body:not([data-mc-theme]) .mcp,body:not([data-mc-theme]) .mch,body:not([data-mc-theme]) .mc-att,body:not([data-mc-theme]) .subject-card,body:not([data-mc-theme]) .example-box{-webkit-backdrop-filter:blur(var(--mc-glass-blur,33.2px)) saturate(160%)!important;backdrop-filter:blur(var(--mc-glass-blur,33.2px)) saturate(160%)!important;border-color:rgba(128,128,128,var(--mc-glass-edge,.47))!important;box-shadow:inset 0 1px 0 rgba(255,255,255,calc(var(--mc-glass-alpha,.287) * 1.65)),0 14px 36px rgba(0,0,0,var(--mc-glass-shadow,.133))!important}" +
    "body:not([data-mc-theme]):not(.dark) .header,body:not([data-mc-theme]):not(.dark) .sidebar,body:not([data-mc-theme]):not(.dark) .input-wrapper,body:not([data-mc-theme]):not(.dark) .message.user-message,body:not([data-mc-theme]):not(.dark) .settings-box,body:not([data-mc-theme]):not(.dark) .modal-box,body:not([data-mc-theme]):not(.dark) .mn-sheet,body:not([data-mc-theme]):not(.dark) .mp-card,body:not([data-mc-theme]):not(.dark) .plus-menu,body:not([data-mc-theme]):not(.dark) .wa-card,body:not([data-mc-theme]):not(.dark) .mct,body:not([data-mc-theme]):not(.dark) .mcp,body:not([data-mc-theme]):not(.dark) .mch,body:not([data-mc-theme]):not(.dark) .mc-att,body:not([data-mc-theme]):not(.dark) .subject-card,body:not([data-mc-theme]):not(.dark) .example-box{background-color:rgba(255,255,255,var(--mc-glass-alpha,.287))!important}" +
    "body:not([data-mc-theme]).dark .header,body:not([data-mc-theme]).dark .sidebar,body:not([data-mc-theme]).dark .input-wrapper,body:not([data-mc-theme]).dark .message.user-message,body:not([data-mc-theme]).dark .settings-box,body:not([data-mc-theme]).dark .modal-box,body:not([data-mc-theme]).dark .mn-sheet,body:not([data-mc-theme]).dark .mp-card,body:not([data-mc-theme]).dark .plus-menu,body:not([data-mc-theme]).dark .wa-card,body:not([data-mc-theme]).dark .mct,body:not([data-mc-theme]).dark .mcp,body:not([data-mc-theme]).dark .mch,body:not([data-mc-theme]).dark .mc-att,body:not([data-mc-theme]).dark .subject-card,body:not([data-mc-theme]).dark .example-box{background-color:rgba(255,255,255,calc(var(--mc-glass-alpha,.287) * .58))!important}" +
    /* User-controlled glass strength applies consistently to every theme. */
    "body[data-mc-theme] .header,body[data-mc-theme] .sidebar,body[data-mc-theme] .input-wrapper,body[data-mc-theme] .message.user-message,body[data-mc-theme] .settings-box,body[data-mc-theme] .modal-box,body[data-mc-theme] .mn-sheet,body[data-mc-theme] .mp-card,body[data-mc-theme] .plus-menu,body[data-mc-theme] .wa-card,body[data-mc-theme] .mct,body[data-mc-theme] .mcp,body[data-mc-theme] .mch,body[data-mc-theme] .mc-att,body[data-mc-theme] .subject-card,body[data-mc-theme] .example-box{ -webkit-backdrop-filter:blur(var(--mc-glass-blur,33.2px)) saturate(160%)!important;backdrop-filter:blur(var(--mc-glass-blur,33.2px)) saturate(160%)!important;border-color:rgba(128,128,128,var(--mc-glass-edge,.47))!important;box-shadow:inset 0 1px 0 rgba(255,255,255,calc(var(--mc-glass-alpha,.287) * 1.65)),0 14px 36px rgba(0,0,0,var(--mc-glass-shadow,.133))!important}" +
    "body[data-mc-theme]:not(.dark) .header,body[data-mc-theme]:not(.dark) .sidebar,body[data-mc-theme]:not(.dark) .input-wrapper,body[data-mc-theme]:not(.dark) .message.user-message,body[data-mc-theme]:not(.dark) .settings-box,body[data-mc-theme]:not(.dark) .modal-box,body[data-mc-theme]:not(.dark) .mn-sheet,body[data-mc-theme]:not(.dark) .mp-card,body[data-mc-theme]:not(.dark) .plus-menu,body[data-mc-theme]:not(.dark) .wa-card,body[data-mc-theme]:not(.dark) .mct,body[data-mc-theme]:not(.dark) .mcp,body[data-mc-theme]:not(.dark) .mch,body[data-mc-theme]:not(.dark) .mc-att,body[data-mc-theme]:not(.dark) .subject-card,body[data-mc-theme]:not(.dark) .example-box{background-color:rgba(255,255,255,var(--mc-glass-alpha,.287))!important}" +
    "body[data-mc-theme].dark .header,body[data-mc-theme].dark .sidebar,body[data-mc-theme].dark .input-wrapper,body[data-mc-theme].dark .message.user-message,body[data-mc-theme].dark .settings-box,body[data-mc-theme].dark .modal-box,body[data-mc-theme].dark .mn-sheet,body[data-mc-theme].dark .mp-card,body[data-mc-theme].dark .plus-menu,body[data-mc-theme].dark .wa-card,body[data-mc-theme].dark .mct,body[data-mc-theme].dark .mcp,body[data-mc-theme].dark .mch,body[data-mc-theme].dark .mc-att,body[data-mc-theme].dark .subject-card,body[data-mc-theme].dark .example-box{background-color:rgba(255,255,255,calc(var(--mc-glass-alpha,.287) * .58))!important}";

  document.head.appendChild(style);
  addSettings();
  apply(chosen);
})();