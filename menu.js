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
  function premiumSheet() {
    var mc = window.MC;
    if (!mc || !mc.premium) { alert("Please refresh the app and try again."); return; }
    closeSheet(); closeMenu();
    var panel = el("div", "mn-overlay"), card = el("section", "mn-sheet");
    card.setAttribute("role", "dialog"); card.setAttribute("aria-label", "Mastercommerce Premium");
    card.append(el("div", "mn-grab"), el("h2", "", "Mastercommerce Premium"));
    var info = el("p", "mn-note", "Loading your plan…");
    var monthly = el("button", "mn-item", "Subscribe monthly"); monthly.type = "button";
    var annual = el("button", "mn-item", "Subscribe annually"); annual.type = "button";
    var cancel = el("button", "mn-item", "Cancel auto-renewal"); cancel.type = "button"; cancel.hidden = true;
    var close = el("button", "mn-item", "Close"); close.type = "button";
    function busy(on) { monthly.disabled = annual.disabled = on; }
    async function buy(plan) {
      busy(true); info.textContent = "Opening secure Paystack checkout…";
      try { await mc.premium.checkout(plan); }
      catch (e) { info.textContent = e.message || "Could not start checkout."; busy(false); }
    }
    monthly.addEventListener("click", function () { buy("monthly"); });
    annual.addEventListener("click", function () { buy("annual"); });
    cancel.addEventListener("click", async function () {
      if (!confirm("Cancel future automatic renewals? Your Premium access remains until the paid period ends.")) return;
      cancel.disabled = true;
      try { await mc.premium.cancel(); info.textContent += " · Auto-renewal cancelled."; cancel.hidden = true; }
      catch (e) { info.textContent = e.message || "Could not cancel renewal."; cancel.disabled = false; }
    });
    close.addEventListener("click", function () { panel.remove(); });
    card.append(info, monthly, annual, cancel, close); panel.appendChild(card);
    panel.addEventListener("click", function (e) { if (e.target === panel) panel.remove(); });
    document.body.appendChild(panel);
    mc.premium.status().then(function (d) {
      var sub = d.subscription || {}, u = d.usage || {};
      info.textContent = (d.premium ? "Premium active · " + (sub.plan || "subscription") : "Free plan") +
        " · Usage: " + Number(u.used || 0) + "/" + Number(u.allowance || 0) + " credits" +
        (u.period_end ? " · Resets " + new Date(u.period_end).toLocaleDateString() : "");
      monthly.textContent = "Subscribe monthly · R" + Number(d.pricing?.monthly_zar || 0).toLocaleString("en-ZA");
      annual.textContent = "Subscribe annually · R" + Number(d.pricing?.annual_zar || 0).toLocaleString("en-ZA");
      if (d.premium) { monthly.hidden = true; annual.hidden = true; }
      cancel.hidden = !d.can_cancel;
      if (d.cancel_at_period_end) info.textContent += " · Renewal already cancelled.";
    }).catch(function (e) { info.textContent = e.message || "Could not load plan details."; });
  }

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
