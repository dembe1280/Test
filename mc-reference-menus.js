/* Reference menu presentation only. Keeps existing handlers, data and tools intact. */
(function () {
  "use strict";
  var style = document.createElement("style");
  style.id = "mc-reference-menus";
  style.textContent = `
    /* Login / sign-up */
    #mc-login.mc-auth { position:fixed; inset:0; z-index:12000; display:grid; place-items:center; padding:18px; background:rgba(224,222,216,.96); overflow:auto; }
    #mc-login .mc-card { position:relative; width:min(100%,560px); min-height:min(760px,calc(100dvh - 36px)); padding:78px 38px 42px; margin:auto; border:1px solid #d8d7d3; border-radius:38px; background:#fff; color:#111; box-shadow:none; display:flex; flex-direction:column; align-items:stretch; }
    #mc-login .mc-close { position:absolute; top:22px; right:22px; width:40px; height:40px; border:0; border-radius:50%; background:transparent; color:#111; font-size:30px; }
    #mc-login .mc-logo { display:block; width:66px; height:66px; object-fit:contain; margin:16px auto 30px; }
    #mc-login #mc-title { margin:0 0 28px; text-align:center; font-size:32px; line-height:1.15; font-weight:750; color:#111; }
    #mc-login #mc-msg { min-height:0; margin:0 0 10px; text-align:center; font-size:13px; }
    #mc-login #mc-names { display:none; width:100%; }\n    #mc-login #mc-names[style*="display: block"] { display:flex!important; flex-direction:column; gap:0; }
    #mc-login input { box-sizing:border-box; width:100%; min-height:64px; margin:0 0 14px; padding:0 22px; border:1px solid transparent; border-radius:20px; background:#f3f3f4; color:#111; font:inherit; font-size:17px; outline:none; }
    #mc-login input:focus { border-color:#a9a9ad; background:#fff; }
    #mc-login .mc-passrow { position:relative; }
    #mc-login .mc-passrow input { padding-right:60px; }
    #mc-login #mc-eye { position:absolute; right:10px; top:8px; width:44px; height:44px; border:0; background:transparent; color:#333; }
    #mc-login #mc-forgot { align-self:flex-end; margin:-5px 2px 16px; border:0; background:none; color:#666; font:inherit; }
    #mc-login #mc-go { min-height:66px; width:100%; border:0; border-radius:999px; background:#0d0d0e; color:#fff; font:inherit; font-size:17px; font-weight:700; }
    #mc-login #mc-social { display:flex; flex-direction:column; gap:12px; margin-top:18px; }
    #mc-login #mc-social[hidden] { display:none; }
    #mc-login #mc-social button { min-height:62px; width:100%; border:1px solid #dedee2; border-radius:999px; background:#fff; color:#111; font:inherit; font-weight:650; }
    #mc-login #mc-switch { margin:24px auto 0; padding:8px; border:0; background:none; color:#555; font:inherit; font-size:15px; }
    #mc-login #mc-switch:hover { color:#111; }
    /* Premium */
    .mp-overlay { align-items:stretch!important; padding:0!important; background:rgba(224,222,216,.96)!important; backdrop-filter:none!important; -webkit-backdrop-filter:none!important; }
    .mp-card { position:relative!important; display:flex!important; flex-direction:column!important; width:min(560px,calc(100% - 36px))!important; max-height:calc(100dvh - 36px)!important; margin:auto!important; padding:70px 34px 28px!important; border:1px solid #d8d7d3!important; border-radius:36px!important; background:#fff!important; color:#111!important; box-shadow:none!important; text-align:left!important; }
    .mp-x { top:18px!important; right:18px!important; background:transparent!important; border:0!important; font-size:30px!important; }
    .mp-logo { display:none!important; }
    .mp-title { font-size:30px!important; color:#111!important; }
    .mp-sub { color:#777!important; font-weight:400!important; }
    .mp-rule,.mp-up,.mp-desc { display:none!important; }
    .mp-plans { display:flex!important; flex-direction:column!important; gap:12px!important; margin:26px 0 0!important; padding:0!important; }
    .mp-plans:before { content:"✓  Unlimited AI access\\A✓  No 5-hour limit\\A✓  Never charged automatically"; white-space:pre-line; display:block; order:0; margin:0 0 18px; font-size:17px; line-height:2.1; color:#171717; }
    .mp-plan { position:relative!important; display:grid!important; grid-template-columns:24px minmax(70px,1fr) auto!important; grid-template-rows:auto auto!important; align-items:center!important; gap:2px 12px!important; min-height:82px!important; padding:12px 18px!important; border:1px solid #e0e0e4!important; border-radius:20px!important; background:#fff!important; box-shadow:none!important; text-align:left!important; overflow:hidden!important; }
    .mp-plan.is-best { order:1!important; border:2px solid #111!important; background:#fff!important; }
    .mp-plan:not(.is-best) { order:2!important; }
    .mp-gem { grid-column:1; grid-row:1 / span 2; width:22px!important; height:22px!important; margin:0!important; clip-path:none!important; border:4px solid #bcbec2; border-radius:50%; background:transparent!important; }
    .mp-plan.is-best .mp-gem { border:7px solid #111; box-shadow:inset 0 0 0 3px #fff; background:#111!important; }
    .mp-name { grid-column:2; grid-row:1; align-self:end!important; font-size:18px!important; }
    .mp-price { grid-column:3; grid-row:1 / span 2; align-self:center!important; margin:0!important; }
    .mp-price strong { font-size:25px!important; color:#111!important; }
    .mp-price small { color:#777!important; }
    .mp-badge { position:static!important; grid-column:2; grid-row:2; justify-self:start!important; width:max-content; max-width:100%; margin:2px 0 0!important; transform:none!important; background:#e7f5eb!important; color:#16743a!important; box-shadow:none!important; }
    .mp-buy { position:absolute!important; inset:0!important; z-index:3!important; display:block!important; width:100%!important; height:100%!important; min-height:0!important; padding:0!important; margin:0!important; border:0!important; border-radius:inherit!important; opacity:0!important; cursor:pointer!important; }
    .mp-list { display:none!important; }
    .mp-foot { margin:14px 0 0!important; text-align:center!important; font-size:13px!important; color:#777!important; }
    .mp-msg { text-align:center!important; }
    /* Settings */
    #settingsModal .settings-box { box-sizing:border-box!important; width:min(calc(100% - 28px),560px)!important; max-height:min(92dvh,900px)!important; padding:26px 22px 24px!important; border:1px solid #d8d7d3!important; border-radius:30px!important; background:#fff!important; color:#111!important; box-shadow:0 18px 60px rgba(0,0,0,.16)!important; overflow:auto!important; }
    #settingsModal .settings-box > h2 { margin:0 0 20px!important; font-size:28px!important; color:#111!important; }
    #settingsModal .settings-box > .modal-close { top:16px!important; right:16px!important; color:#111!important; }
    #mcSettingsProfile { display:flex; flex-direction:column; align-items:center; gap:5px; margin:0 0 28px; text-align:center; }
    #mcSettingsAvatar { display:grid; place-items:center; width:92px; height:92px; margin-bottom:8px; border-radius:50%; background:#0d0d0e; color:#fff; font-size:38px; font-weight:700; overflow:hidden; }
    #mcSettingsAvatar img { width:100%; height:100%; object-fit:cover; }
    #mcSettingsName { font-size:20px; font-weight:750; color:#111; }
    #mcSettingsEmail { color:#777; font-size:15px; }
    #settingsModal .mc-settings-label { margin:20px 12px 8px; color:#777; font-size:14px; }
    #settingsModal .mc-settings-list { margin:0 0 18px; overflow:hidden; border-radius:22px; background:#f3f3f4; }
    #settingsModal .mc-settings-list .setting-group { margin:0!important; padding:0 16px!important; border:0!important; border-bottom:1px solid #e3e3e5!important; border-radius:0!important; background:transparent!important; }
    #settingsModal .mc-settings-list .setting-group:last-child { border-bottom:0!important; }
    #settingsModal .mc-settings-list .setting-group > label { display:flex; min-height:68px; align-items:center; justify-content:space-between; color:#111!important; font-size:16px!important; }
    #settingsModal .mc-settings-list .setting-group .setting-buttons { padding:0 0 14px!important; }
    #settingsModal .mc-settings-list .setting-group button { border-radius:12px!important; }
    #mcSettingsAccount { margin-top:22px; }
    #mcSettingsAccount .mc-settings-action { display:flex; align-items:center; justify-content:space-between; width:100%; min-height:68px; padding:0 16px; border:0; border-bottom:1px solid #e3e3e5; background:transparent; color:#111; font:inherit; font-size:16px; text-align:left; }
    #mcSettingsAccount .mc-settings-action:last-child { border-bottom:0; }
    #mcSettingsAccount .mc-settings-action span:last-child { color:#777; }
    #mcSettingsAccount .mc-settings-list { margin-bottom:18px; }
    #mcSettingsLogout { width:100%; min-height:62px; margin-top:12px; border:0; border-radius:999px; background:#f3f3f4; color:#c12b20; font:inherit; font-weight:650; }
    /* Tools */
    .mct { background:#fff!important; color:#111!important; }
    .mct-head { min-height:66px!important; padding:calc(env(safe-area-inset-top,0px) + 8px) 18px 8px!important; border-bottom:0!important; }
    .mct-head h2 { font-size:28px!important; font-weight:750!important; }
    .mct-body { padding:10px 20px calc(env(safe-area-inset-bottom,0px) + 24px)!important; }
    .mct-wrap { max-width:560px!important; gap:10px!important; }
    .mct-wrap h3 { margin:12px 0 2px!important; font-size:14px!important; font-weight:500!important; letter-spacing:0!important; text-transform:none!important; color:#777!important; }
    .mct-grid { grid-template-columns:repeat(2,minmax(0,1fr))!important; gap:12px!important; }
    .mct-grid .mct-btn { box-sizing:border-box!important; position:relative!important; min-width:0!important; display:flex!important; flex-direction:column!important; align-items:flex-start!important; justify-content:flex-start!important; gap:12px!important; min-height:142px!important; padding:18px!important; overflow-wrap:anywhere!important; border:0!important; border-radius:24px!important; background:#f3f3f4!important; color:#111!important; font-size:17px!important; font-weight:700!important; white-space:normal!important; text-align:left!important; }
    .mct-grid .mct-btn:before { content:""; display:block; width:26px; height:26px; background:currentColor; mask-size:contain; mask-repeat:no-repeat; mask-position:center; }
    .mct-grid .mct-btn:nth-child(1):before { mask-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2'%3E%3Crect x='5' y='3' width='14' height='18' rx='1'/%3E%3Cpath d='M8 7h8M8 11h1m3 0h1m3 0h1M8 15h1m3 0h1m3 0h1'/%3E%3C/svg%3E"); }
    .mct-grid .mct-btn:nth-child(2):before { mask-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2'%3E%3Cpath d='M6 3h9l5 5v13H6zM15 3v6h5M9 13h8M9 17h6'/%3E%3C/svg%3E"); }
    .mct-grid .mct-btn:nth-child(3):before { mask-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2'%3E%3Cpath d='M3 5h18v14H3zM4 14h5l2 3h3l2-3h4'/%3E%3C/svg%3E"); }
    .mct-grid .mct-btn:nth-child(4):before { mask-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2'%3E%3Crect x='3' y='3' width='7' height='7'/%3E%3Crect x='14' y='3' width='7' height='7'/%3E%3Crect x='3' y='14' width='7' height='7'/%3E%3Crect x='14' y='14' width='7' height='7'/%3E%3C/svg%3E"); }
    .mct-grid .mct-btn:nth-child(5):before { mask-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2'%3E%3Cpath d='M4 20V11m6 9V5m6 15v-7m4 7V3'/%3E%3C/svg%3E"); }
    body.dark .mct { background:#202024!important; color:#f5f5f5!important; }
    body.dark .mct-grid .mct-btn { background:#303035!important; color:#f5f5f5!important; }
    body.dark #settingsModal .settings-box { background:#202024!important; color:#f5f5f5!important; }
    body.dark #settingsModal .settings-box > h2, body.dark #mcSettingsName, body.dark #mcSettingsAccount .mc-settings-action { color:#f5f5f5!important; }
    body.dark #settingsModal .mc-settings-list, body.dark #mcSettingsLogout { background:#303035!important; }
    body.dark #mcSettingsAvatar { background:#f5f5f5; color:#111; }
    @media(max-width:420px) {\n      #mc-login .mc-card { box-sizing:border-box!important; overflow-y:auto!important; }\n      #mc-login #mc-names[style*="display: block"] { display:flex!important; }\n      .mp-plan { min-width:0!important; }\n      .mp-name { font-size:16px!important; }\n      .mp-price strong { font-size:21px!important; }\n      .mp-badge { font-size:10px!important; }\n      .mct-grid { grid-template-columns:repeat(2,minmax(0,1fr))!important; }
      #mc-login.mc-auth { padding:0!important; background:#fff!important; }
      #mc-login .mc-card { width:100%!important; min-height:100dvh!important; border:0!important; border-radius:0!important; padding:70px 24px 30px!important; }
      .mp-overlay { background:#fff!important; }
      .mp-card { width:100%!important; min-height:100dvh!important; max-height:100dvh!important; border:0!important; border-radius:0!important; padding:68px 22px 24px!important; }
      #settingsModal .settings-box { width:100%!important; max-height:94dvh!important; padding:24px 16px!important; border-radius:26px!important; }
      .mct-grid .mct-btn { min-height:126px!important; padding:16px!important; font-size:15px!important; }
    }
  `;
  document.head.appendChild(style);

  function addAccountCard() {
    var box = document.querySelector("#settingsModal .settings-box");
    if (!box || document.getElementById("mcSettingsProfile")) return;
    var heading = box.querySelector(":scope > h2");
    var profile = document.createElement("section");
    profile.id = "mcSettingsProfile";
    profile.innerHTML = '<div id="mcSettingsAvatar">M</div><div id="mcSettingsName">Mastercommerce user</div><div id="mcSettingsEmail"></div>';
    if (heading) heading.after(profile); else box.prepend(profile);

    var groups = Array.from(box.querySelectorAll(":scope > .setting-group"));
    var appLabel = document.createElement("div");
    appLabel.className = "mc-settings-label";
    appLabel.textContent = "App";
    if (groups.length) groups[0].before(appLabel);
    var appList = document.createElement("div");
    appList.className = "mc-settings-list";
    groups.forEach(function (g) { appList.appendChild(g); });
    if (appLabel.parentNode) appLabel.after(appList);

    var account = document.createElement("section");
    account.id = "mcSettingsAccount";
    account.innerHTML = '<div class="mc-settings-label">Account</div><div class="mc-settings-list"><button type="button" class="mc-settings-action" data-mc-action="premium"><span>Premium</span><span id="mcSettingsPlan">Free ›</span></button><a class="mc-settings-action" href="https://wa.me/27679860209" target="_blank" rel="noopener noreferrer"><span>Chat on WhatsApp</span><span>›</span></a><button type="button" class="mc-settings-action" data-mc-action="bug"><span>Report a bug</span><span>›</span></button><button type="button" class="mc-settings-action" data-mc-action="about"><span>About</span><span>›</span></button></div><button type="button" id="mcSettingsLogout">Log out</button>';
    box.appendChild(account);
    account.addEventListener("click", function (e) {
      var action = e.target.closest("[data-mc-action]");
      if (!action) return;
      if (action.dataset.mcAction === "premium") {
        var acct = document.querySelector(".mn-account");
        if (acct) { acct.click(); setTimeout(function () { var item = Array.from(document.querySelectorAll(".mn-item")).find(function (n) { return n.textContent.trim() === "Premium"; }); if (item) item.click(); }, 40); }
      }
      if (action.dataset.mcAction === "bug") { box.closest(".modal").classList.remove("show"); var b = document.getElementById("bugButton"); if (b) b.click(); }
      if (action.dataset.mcAction === "about") { box.closest(".modal").classList.remove("show"); var b = document.getElementById("aboutButton"); if (b) b.click(); }
    });
    document.getElementById("mcSettingsLogout").addEventListener("click", function () {
      var b = document.getElementById("logoutButton");
      if (b) b.click();
      else if (window.MC && window.MC.logOut) window.MC.logOut().then(function () { window.dispatchEvent(new CustomEvent("mc-auth-changed")); });
    });
    refreshProfile();
  }

  async function refreshProfile() {
    var avatar = document.getElementById("mcSettingsAvatar");
    if (!avatar) return;
    try {
      var u = window.MC && window.MC.user ? await window.MC.user() : null;
      if (u) {
        var name = u.fullName || u.firstName || (u.email || "").split("@")[0] || "Mastercommerce user";
        document.getElementById("mcSettingsName").textContent = name;
        document.getElementById("mcSettingsEmail").textContent = u.email || "";
        avatar.textContent = (name.trim().charAt(0) || "M").toUpperCase();
        if (u.avatarUrl) { var img = document.createElement("img"); img.src = u.avatarUrl; img.alt = ""; img.onload = function () { avatar.replaceChildren(img); }; }
      } else {
        document.getElementById("mcSettingsName").textContent = "Welcome to Mastercommerce";
        document.getElementById("mcSettingsEmail").textContent = "Sign in to your account";
        avatar.textContent = "M";
      }
    } catch (e) {}
    try {
      var s = window.MC && window.MC.premium ? await window.MC.premium.status() : null;
      var label = document.getElementById("mcSettingsPlan");
      if (label && s) label.textContent = s.premium ? "Premium ›" : "Free ›";
    } catch (e) {}
  }

  function stylePremium() {
    var overlay = document.querySelector(".mp-overlay");
    if (!overlay || overlay.dataset.mcReferenceStyled) return;
    overlay.dataset.mcReferenceStyled = "1";
    var plans = overlay.querySelector(".mp-plans");
    if (plans) {
      var buttons = Array.from(plans.querySelectorAll(".mp-buy"));
      buttons.forEach(function (b) { b.textContent = "Continue"; });
    }
  }
  function decorateTools() {
    var overlay = document.querySelector(".mct");
    if (!overlay || overlay.dataset.mcReferenceStyled) return;
    overlay.dataset.mcReferenceStyled = "1";
    var headings = overlay.querySelectorAll(".mct-wrap h3");
    headings.forEach(function (h) {
      if (/Plan your study/i.test(h.textContent)) h.textContent = "Plan your study";
      if (/Track your marks/i.test(h.textContent)) h.textContent = "Track your marks";
      if (/Commerce calculators/i.test(h.textContent)) h.textContent = "Commerce calculators";
    });
  }

  function observe() {
    addAccountCard();
    stylePremium();
    decorateTools();
  }
  var observer = new MutationObserver(observe);
  observer.observe(document.documentElement, { childList:true, subtree:true });
  document.addEventListener("click", function (e) {
    if (e.target.closest("#settingsButton")) setTimeout(function () { addAccountCard(); refreshProfile(); }, 0);
  });
  window.addEventListener("mc-auth-changed", refreshProfile);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", observe, { once:true }); else observe();
})();