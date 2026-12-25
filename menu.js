/* Mastercommerce simpler menu. Load AFTER script.js and community.js.
   The original buttons stay in the page (hidden) so script.js keeps working;
   this file only adds new buttons that press them. */
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var sidebar = $("sidebar"), nav = sidebar && sidebar.querySelector(".sidebar-nav");
  if (!sidebar || !nav) return;
  var NS = "http://www.w3.org/2000/svg";

  function icon(d) {
    var s = document.createElementNS(NS, "svg"), p = document.createElementNS(NS, "path");
    s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("aria-hidden", "true");
    p.setAttribute("d", d); s.appendChild(p); return s;
  }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; }
  function closeMenu() { sidebar.classList.remove("open"); var o = $("sidebarOverlay"); if (o) o.classList.remove("show"); }
  function press(id) { var b = $(id); if (b) b.click(); }

  var PATH = {
    plus: "M12 5v14M5 12h14",
    gear: "M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4",
    info: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v5M12 8h.01",
    bug: "M8 12a4 4 0 0 1 8 0v4a4 4 0 0 1-8 0zM9.5 7a2.5 2.5 0 0 1 5 0M12 11v9M4 13h4M16 13h4M5 20l3.5-2M19 20l-3.5-2M5 7l4 3M19 7l-4 3",
    doc: "M6 3h9l3 3v15H6zM9 10h6M9 14h6",
    shield: "M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z",
    out: "M10 4H5v16h5M15 8l4 4-4 4M19 12H9",
    inn: "M14 4h5v16h-5M9 8l-4 4 4 4M5 12h10",
    dots: "M6 12h.01M12 12h.01M18 12h.01",
    crown: "M2 7l5 4 5-7 5 7 5-4-2 13H4zM4 17h16"
  };

  /* hide the old items (they stay clickable by code) */
  ["homeButton", "aboutButton", "settingsButton", "bugButton"].forEach(function (id) { var b = $(id); if (b) b.classList.add("mn-hide"); });
  var bottom = sidebar.querySelector(".sidebar-bottom");
  if (bottom) bottom.classList.add("mn-bottom");

  /* New chat button at the top of the list */
  var fresh = el("button", "mn-new");
  fresh.type = "button";
  fresh.append(icon(PATH.plus), el("span", "", "New chat"));
  fresh.addEventListener("click", function () { press("newChatButton"); closeMenu(); });
  /* order: Community, Calculator, New chat */
  var comm = $("communityButton"), calc = $("calculatorButton");
  if (comm) nav.insertBefore(comm, nav.firstChild);
  if (calc) nav.insertBefore(calc, comm ? comm.nextSibling : nav.firstChild);
  nav.appendChild(fresh);

  /* account row at the bottom */
  var account = el("button", "mn-account");
  account.type = "button";
  account.setAttribute("aria-haspopup", "dialog");
  var avatar = el("span", "mn-avatar", "?"), label = el("span", "mn-name", "Menu");
  account.append(avatar, label, icon(PATH.dots));
  var top = sidebar.querySelector(".sidebar-top");
  if (top) top.after(account); else sidebar.insertBefore(account, sidebar.firstChild);
  var note = el("p", "mn-note", "Mastercommerce can make mistakes. Check important information.");
  sidebar.appendChild(note);

  function who() {
    var box = $("mcUserBox"), t = box && !box.hidden ? box.textContent.replace(/^Signed in as\s*/i, "").trim() : "";
    return t;
  }
  function refresh() {
    var n = who();
    label.textContent = n || "Log in / Sign up";
    avatar.textContent = n ? n.charAt(0).toUpperCase() : "?";
    if (n) showPhoto();
  }
  /* Google accounts bring a profile picture: show it in the circle, keep the letter if it cannot load. */
  async function showPhoto() {
    var u = window.MC && window.MC.user ? await window.MC.user() : null;
    if (!u || !u.avatarUrl || !who()) return;
    var img = document.createElement("img");
    img.alt = "";
    img.referrerPolicy = "no-referrer";
    img.onload = function () { if (who()) avatar.replaceChildren(img); };
    img.src = u.avatarUrl;
  }
  var box = $("mcUserBox");
  if (box) new MutationObserver(refresh).observe(box, { childList: true, characterData: true, subtree: true, attributes: true });
  window.addEventListener("mc-auth-changed", function () { setTimeout(refresh, 300); });
  refresh();

  /* permanently delete the signed-in user's account */
  async function deleteAccount() {
    var sb = window.MC && window.MC.client;
    if (!sb) { alert("Please check your connection and try again."); return; }
    var typed = prompt("This permanently deletes your account and its data. Type DELETE to confirm.");
    if (typed === null || typed.trim() !== "DELETE") return;
    try {
      var r = await sb.rpc("mc_delete_account");
      if (r.error) throw r.error;
    } catch (e) { alert("Your account was not deleted. Please try again."); return; }
    try { await sb.auth.signOut({ scope: "local" }); localStorage.clear(); } catch (e) {}
    alert("Your account has been deleted.");
    location.reload();
  }

  /* the pop-up panel */
  var overlay = null;
  function closeSheet() { if (overlay) { overlay.remove(); overlay = null; } }
  function item(path, text, onClick) {
    var b = el("button", "mn-item"); b.type = "button";
    b.append(icon(path), el("span", "", text));
    b.addEventListener("click", function () { closeSheet(); closeMenu(); onClick(); });
    return b;
  }
  function link(path, text, href) {
    var a = el("a", "mn-item"); a.href = href;
    a.append(icon(path), el("span", "", text));
    return a;
  }
  /* ================= Premium: plans popup, Free credits and countdown =================
     All limits are enforced by the backend. This code only displays what the server says. */
  var PLAN_DEFAULTS = { monthly: 29, annual: 399 };
  var st = { loaded: false, premium: false, plan: null, periodEnd: null, limit: 30, used: 0, remaining: 30, resetAt: null, pricing: null };
  var plans = null, refreshing = false;

  function rand(n) { return "R" + Number(n).toLocaleString("en-ZA"); }
  function fmtLeft(ms) {
    var t = Math.max(0, Math.ceil(ms / 1000)), h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), sec = t % 60;
    return h > 0 ? h + "h " + String(m).padStart(2, "0") + "m" : m + "m " + String(sec).padStart(2, "0") + "s";
  }
  function applyStatus(d) {
    st.loaded = true; st.premium = !!d.premium; st.pricing = d.pricing || st.pricing;
    if (d.premium) {
      var sub = d.subscription || {}; st.plan = sub.plan || null;
      st.periodEnd = Date.now() + Math.max(0, Number(d.seconds_until_expiry || 0)) * 1000;
      st.resetAt = null;
    } else {
      var u = d.usage || {};
      st.limit = Number(u.allowance || 30); st.used = Number(u.used || 0); st.remaining = Number(u.remaining == null ? st.limit : u.remaining);
      /* the server tells us how many seconds are left; the device clock is never trusted */
      st.resetAt = u.seconds_until_reset == null ? null : Date.now() + Number(u.seconds_until_reset) * 1000;
      st.periodEnd = null;
    }
    paint();
  }
  async function refreshPlan() {
    var mc = window.MC;
    if (!mc || !mc.premium || refreshing) return;
    refreshing = true;
    try {
      if (!(await mc.isLoggedIn())) { st.loaded = false; paint(); return; }
      applyStatus(await mc.premium.status());
    } catch (e) { /* keep the last known state */ }
    finally { refreshing = false; }
  }

  /* small credits line under the account row (Free users only) */
  var pill = el("button", "mn-credits"); pill.type = "button"; pill.hidden = true;
  account.after(pill);
  pill.addEventListener("click", function () { openPlans(false); });

  function paint() {
    pill.hidden = !(st.loaded);
    if (st.loaded) {
      if (st.premium) { pill.textContent = "Premium \u00b7 unlimited AI"; pill.className = "mn-credits is-premium"; }
      else {
        var left = st.resetAt ? st.resetAt - Date.now() : 0;
        pill.className = "mn-credits" + (st.remaining <= 0 ? " is-empty" : "");
        pill.textContent = st.remaining + " / " + st.limit + " free credits" + (st.resetAt && left > 0 && st.used > 0 ? " \u00b7 resets in " + fmtLeft(left) : "");
      }
    }
    if (plans) {
      if (plans.timer) {
        var ms = st.resetAt ? st.resetAt - Date.now() : 0;
        plans.timer.textContent = ms > 0 ? fmtLeft(ms) : "Available now";
      }
      plans.monthlyPrice.textContent = rand((st.pricing && st.pricing.monthly_zar) || PLAN_DEFAULTS.monthly);
      plans.annualPrice.textContent = rand((st.pricing && st.pricing.annual_zar) || PLAN_DEFAULTS.annual);
    }
  }
  setInterval(function () {
    paint();
    if (st.loaded && !st.premium && st.resetAt && Date.now() >= st.resetAt) { st.resetAt = null; refreshPlan(); }
    if (st.loaded && st.premium && st.periodEnd && Date.now() >= st.periodEnd) refreshPlan();
  }, 1000);
  document.addEventListener("visibilitychange", function () { if (!document.hidden) refreshPlan(); });
  window.addEventListener("focus", refreshPlan);
  window.addEventListener("mc-auth-changed", function () { setTimeout(refreshPlan, 400); });
  window.addEventListener("mc-premium-updated", function () { setTimeout(refreshPlan, 300); });
  setTimeout(refreshPlan, 1200);

  /* When the backend refuses an AI request because the Free credits are used up, show the popup.
     Closing the popup changes nothing: the next request is refused again by the server. */
  var nativeFetch = window.fetch;
  if (nativeFetch) {
    window.fetch = function (input) {
      var p = nativeFetch.apply(this, arguments);
      try {
        var u = typeof input === "string" ? input : (input && input.url) || "";
        if (/\/api\/chat(\?|$)/.test(u)) {
          p.then(function (res) {
            if (res.status === 429) {
              res.clone().json().then(function (b) {
                if (b && b.code === "USAGE_LIMIT" && !st.premium) {
                  st.loaded = true; st.premium = false; st.remaining = 0; st.used = Number(b.used || st.limit);
                  st.resetAt = b.seconds_until_reset == null ? null : Date.now() + Number(b.seconds_until_reset) * 1000;
                  openPlans(true);
                }
              }).catch(function () {});
            } else if (res.ok) { setTimeout(refreshPlan, 2000); setTimeout(refreshPlan, 12000); }
          }).catch(function () {});
        }
      } catch (e) {}
      return p;
    };
  }

  /* the Premium popup: used for "Free Usage Limit Reached" and from the account menu */
  function closePlans() {
    if (plans) { plans.root.remove(); plans = null; document.removeEventListener("keydown", plansKey); }
  }
  function plansKey(e) { if (e.key === "Escape") closePlans(); }
  function planCard(key, name, per, best) {
    var card = el("div", "mp-plan" + (best ? " is-best" : ""));
    if (best) card.append(el("span", "mp-badge", "12 months"));
    var price = el("span", "mp-price");
    var amount = el("strong", "", rand(PLAN_DEFAULTS[key]));
    price.append(amount, el("small", "", " / " + per));
    var list = el("ul", "mp-list");
    ["Unlimited AI access", "No 5-hour limit", "Renew only when you choose"].forEach(function (t) { list.append(el("li", "", t)); });
    var btn = el("button", "mp-buy", "");
    btn.type = "button";
    card.append(el("span", "mp-gem", ""), el("span", "mp-name", name), price, list, btn);
    return { card: card, price: amount, btn: btn };
  }
  function openPlans(limitReached) {
    var mc = window.MC;
    if (!mc || !mc.premium) { alert("Please refresh the app and try again."); return; }
    if (st.premium && limitReached) return;           /* Premium users never see the limit popup */
    closeSheet(); closeMenu(); closePlans();
    var root = el("div", "mp-overlay"), card = el("section", "mp-card");
    card.setAttribute("role", "dialog"); card.setAttribute("aria-modal", "true");
    var close = el("button", "mp-x", "\u00d7"); close.type = "button"; close.setAttribute("aria-label", "Close");
    var logo = el("div", "mp-logo", "M");
    var heading = el("h2", "mp-title"), sub = el("p", "mp-sub");
    card.append(close, logo, heading, sub);

    var timerBox = null, timer = null;
    if (limitReached || (st.loaded && !st.premium && st.remaining <= 0)) {
      heading.textContent = "Free Usage Limit Reached";
      sub.textContent = "You\u2019ve used your free " + st.limit + " credits.";
      var lead = el("p", "mp-lead", "Your free usage will restart in:");
      timerBox = el("div", "mp-timer");
      var clock = el("span", "mp-clock", ""); timer = el("strong", "", "\u2026");
      timerBox.append(clock, timer); card.append(lead, timerBox);
    } else if (st.loaded && st.premium) {
      heading.textContent = "Premium is active"; heading.classList.add("is-active"); heading.classList.add("is-active");
      sub.textContent = "Unlimited AI access" + (st.periodEnd ? " until " + new Date(st.periodEnd).toLocaleDateString("en-ZA", { day: "numeric", month: "short", year: "numeric" }) : "") + ". Renewal is manual.";
    } else {
      heading.textContent = "Mastercommerce Premium";
      sub.textContent = st.loaded ? st.remaining + " of " + st.limit + " free credits left." : "Unlimited AI access.";
    }
    card.append(el("hr", "mp-rule"));
    var up = el("h3", "mp-up"); up.append(el("span", "mp-crown", ""), document.createTextNode(st.premium ? "Renew or extend" : "Upgrade to Premium"));
    card.append(up);
    if (!st.premium) card.append(el("p", "mp-desc", "Get unlimited access to Mastercommerce AI."));

    var mo = planCard("monthly", "Monthly", "month", false), an = planCard("annual", "Annual", "year", true);
    mo.btn.textContent = st.premium ? "Renew Monthly" : "Get Monthly"; an.btn.textContent = st.premium ? "Renew Annual" : "Get Annual";
    mo.btn.className += " is-dark"; an.btn.className += " is-accent";
    var grid = el("div", "mp-plans"); grid.append(mo.card, an.card);
    var msg = el("p", "mp-msg"); msg.setAttribute("aria-live", "polite"); msg.setAttribute("role", "status");
    var foot = el("p", "mp-foot", "Secure checkout by Paystack. One-time payment, never charged automatically.");
    card.append(grid, msg, foot); root.append(card); document.body.append(root);
    plans = { root: root, timer: timer, monthlyPrice: mo.price, annualPrice: an.price };
    document.addEventListener("keydown", plansKey);

    close.addEventListener("click", closePlans);
    root.addEventListener("click", function (e) { if (e.target === root) closePlans(); });
    async function buy(plan) {
      mo.btn.disabled = an.btn.disabled = true; msg.className = "mp-msg is-opening"; msg.textContent = "Opening secure Paystack checkout\u2026";
      try { await mc.premium.checkout(plan); }
      catch (e) { msg.className = "mp-msg is-error"; msg.textContent = (e && e.message) || "Could not start checkout."; mo.btn.disabled = an.btn.disabled = false; }
    }
    mo.btn.addEventListener("click", function () { buy("monthly"); });
    an.btn.addEventListener("click", function () { buy("annual"); });
    paint();
    refreshPlan().then(function () { if (plans && plans.root === root) paint(); });
  }
  function premiumSheet() { openPlans(false); }

  account.addEventListener("click", function () {
    closeSheet();
    overlay = el("div", "mn-overlay");
    var sheet = el("div", "mn-sheet");
    sheet.setAttribute("role", "dialog"); sheet.setAttribute("aria-label", "Account and help");
    sheet.append(el("div", "mn-grab"));
    var named = !!who();
    if (!named) sheet.append(item(PATH.inn, "Log in / Sign up", function () { press("loginButton"); }));
    sheet.append(
      item(PATH.crown, "Premium", premiumSheet),
      item(PATH.gear, "Settings", function () { press("settingsButton"); }),
      item(PATH.info, "About", function () { press("aboutButton"); }),
      item(PATH.bug, "Report a bug", function () { press("bugButton"); }),
      el("hr"),
      link(PATH.shield, "Privacy Policy", "privacy.html"),
      link(PATH.doc, "Terms of Use", "terms.html"));
    if (named) sheet.append(el("hr"), item(PATH.out, "Log out", function () { press("logoutButton"); }), item(PATH.out, "Delete account", deleteAccount));
    overlay.addEventListener("click", function (e) { if (e.target === overlay) closeSheet(); });
    overlay.append(sheet);
    document.body.appendChild(overlay);
    var first = sheet.querySelector(".mn-item"); if (first) first.focus();
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeSheet(); });
})();
