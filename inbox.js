/* Mastercommerce private inbox. Load AFTER community.js and menu.js.
   Needs inbox.sql to have been run in Supabase, and inbox.css in the page.
   Everything learners type is added with textContent, never as HTML. */
(function () {
  var NS = "http://www.w3.org/2000/svg";
  var ICONS = {
    inbox: "M4 5h16v14H4zM4 13h5l1 2h4l1-2h5",
    back: "M19 12H5M11 6l-6 6 6 6",
    close: "M6 6l12 12M18 6L6 18",
    send: "M4 12l16-8-6 16-2-6z",
    plus: "M12 5v14M5 12h14",
    trash: "M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13M10 11v6M14 11v6"
  };
  var POLL_MS = 15000;          // safety net in case the live connection drops

  var panel, body, titleEl, back = null;
  var me = null, turn = 0, channel = null, poller = null, starting = false;
  var names = {};               // user id -> display name
  var unreadTotal = 0, convos = [];
  var chat = null;              // { id, name, seen:{}, last:0, thread, ticks:{} } while a chat is open
  var toastTimer = null;

  function db() { return window.MC && window.MC.client; }
  function $(id) { return document.getElementById(id); }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  }
  function icon(name) {
    var svg = document.createElementNS(NS, "svg"), p = document.createElementNS(NS, "path");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("class", "cm-svg");
    p.setAttribute("d", ICONS[name]);
    svg.appendChild(p);
    return svg;
  }
  function avatar(name) {
    var a = el("span", "cm-avatar", String(name || "?").charAt(0).toUpperCase());
    a.setAttribute("aria-hidden", "true");
    return a;
  }
  function button(text, cls, onClick) {
    var b = el("button", cls, text);
    b.type = "button";
    b.addEventListener("click", async function () {
      if (b.disabled) return;
      b.disabled = true;
      try { await onClick(); } catch (e) { alert(friendly(e)); }
      b.disabled = false;
    });
    return b;
  }
  function friendly(e) {
    var m = String((e && e.message) || "");
    if (/too fast/i.test(m)) return m;
    if (/row-level|policy|permission/i.test(m)) return "You can't message this person right now.";
    if (/fetch|network/i.test(m)) return "No connection. Check your internet and try again.";
    return "Something went wrong. Please try again.";
  }
  async function run(query) {
    var r = await query;
    if (r.error) throw r.error;
    return r.data;
  }
  function note(text) { return el("p", "cm-note", text); }
  function clock(iso) {
    var d = new Date(iso);
    return d.toLocaleTimeString("en-ZA", { hour: "2-digit", minute: "2-digit" });
  }
  function when(iso) {
    var d = new Date(iso), now = new Date();
    if (d.toDateString() === now.toDateString()) return clock(iso);
    return d.toLocaleDateString("en-ZA", { day: "numeric", month: "short" });
  }
  function dayLabel(iso) {
    var d = new Date(iso), now = new Date(), y = new Date(Date.now() - 86400000);
    if (d.toDateString() === now.toDateString()) return "Today";
    if (d.toDateString() === y.toDateString()) return "Yesterday";
    return d.toLocaleDateString("en-ZA", { day: "numeric", month: "long" });
  }

  /* ---------- panel ---------- */
  function build() {
    panel = el("div", "cm-panel ib-panel");
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-label", "Inbox");
    var head = el("header", "cm-head");
    var backBtn = button("", "cm-icon", function () { if (back) back(); else close(); });
    backBtn.setAttribute("aria-label", "Back");
    backBtn.append(icon("back"));
    titleEl = el("strong", "", "Inbox");
    var x = button("", "cm-icon", close);
    x.setAttribute("aria-label", "Close inbox");
    x.append(icon("close"));
    head.append(backBtn, titleEl, x);
    body = el("div", "ib-body");
    panel.append(head, body);
    document.body.appendChild(panel);
  }
  function close() {
    turn++;
    chat = null;
    if (panel) panel.classList.remove("show");
  }
  function isOpen() { return !!(panel && panel.classList.contains("show")); }

  // Clears the screen and returns a check that tells slow requests whether they are out of date.
  function screen(title, goBack, scrolls) {
    var mine = ++turn;
    chat = null;
    if (panel) panel.classList.remove("ib-typing");
    titleEl.textContent = title;
    back = goBack || null;
    body.textContent = "";
    var box = null;
    if (scrolls !== false) {
      var sc = el("div", "ib-scroll");
      box = el("div", "ib-wrap");
      sc.appendChild(box);
      body.appendChild(sc);
    }
    return { box: box, stale: function () { return mine !== turn; } };
  }
  function failed(s, err, retry) {
    if (s.stale()) return;
    console.warn("Inbox:", err);
    s.box.textContent = "";
    s.box.append(note(friendly(err)), button("Try again", "cm-main", retry));
  }

  /* ---------- opening ---------- */
  async function open() {
    if (!panel) build();
    var main = document.querySelector(".main");
    if (main) panel.style.background = getComputedStyle(main).backgroundColor;
    panel.classList.add("show");
    var s = screen("Inbox");
    s.box.append(note("Loading..."));
    try {
      var user = db() ? await window.MC.user() : null;
      if (s.stale()) return;
      if (!user) {
        s.box.textContent = "";
        s.box.append(el("h2", "", "Private messages"), note("Log in to message other learners."),
          button("Log in / Sign up", "cm-main", function () {
            window.MC.showLogin("Log in to use your inbox.", "login");
          }));
        return;
      }
      if (!me) await start();
      if (s.stale()) return;
      if (!me) {
        s.box.textContent = "";
        s.box.append(el("h2", "", "Join the community first"),
          note("Your inbox is part of the Community. Join with a display name, then come back."),
          button("Open Community", "cm-main", function () { close(); var c = $("communityButton"); if (c) c.click(); }));
        return;
      }
      inbox();
    } catch (e) { failed(s, e, open); }
  }

  /* ---------- conversation list ---------- */
  async function loadSummary() {
    convos = await run(db().rpc("mc_inbox_list"));
    unreadTotal = 0;
    convos.forEach(function (c) { names[c.other_id] = c.display_name; unreadTotal += c.unread; });
    paintBadge();
    return convos;
  }
  async function inbox() {
    var s = screen("Inbox");
    var top = el("div", "ib-top");
    top.append(el("h2", "", "Messages"), button("New message", "cm-main", people));
    s.box.append(top);
    if ("Notification" in window && Notification.permission === "default") {
      s.box.append(button("Turn on message alerts", "cm-soft", async function () {
        await Notification.requestPermission();
        inbox();
      }));
    }
    var list = el("div");
    list.append(note("Loading..."));
    s.box.append(list);
    try {
      await loadSummary();
      if (s.stale()) return;
      list.textContent = "";
      if (!convos.length) {
        list.append(el("div", "cm-empty", "No messages yet. Tap New message to pick a learner and start a private chat."));
        return;
      }
      convos.forEach(function (c) {
        var item = el("div", "ib-item");
        var row = el("button", "ib-row" + (c.unread ? " unread" : ""));
        row.type = "button";
        var mid = el("div", "ib-mid"), nm = el("div", "ib-name");
        nm.append(el("span", "", c.display_name), el("small", "", when(c.last_at)));
        mid.append(nm, el("p", "ib-last", (c.last_mine ? "You: " : "") + c.last_body));
        row.append(avatar(c.display_name), mid);
        if (c.unread) row.append(el("span", "ib-count", c.unread > 99 ? "99+" : String(c.unread)));
        row.addEventListener("click", function () { openChat(c.other_id, c.display_name); });
        var del = button("", "ib-del", function () { return deleteChat(c.other_id, c.display_name, inbox); });
        del.setAttribute("aria-label", "Delete chat with " + c.display_name);
        del.append(icon("trash"));
        item.append(row, del);
        list.append(item);
      });
    } catch (e) { failed(s, e, inbox); }
  }

  /* ---------- pick a person ---------- */
  async function people() {
    var s = screen("New message", inbox);
    var search = el("input", "cm-field ib-search");
    search.type = "search";
    search.placeholder = "Search learners by name";
    search.setAttribute("aria-label", "Search learners");
    search.maxLength = 30;
    var list = el("div");
    s.box.append(search, list);
    var seq = 0, timer = null;
    list.append(note("Type at least 3 letters to search for a learner."));
    async function load() {
      var query = search.value.trim();
      var mine = ++seq;
      list.textContent = "";
      if (query.length < 3) {
        list.append(note("Type at least 3 letters to search for a learner."));
        return;
      }
      list.append(note("Searching..."));
      try {
        var rows = await run(db().rpc("mc_inbox_members", { q: query }));
        if (s.stale() || mine !== seq) return;
        list.textContent = "";
        if (!rows.length) { list.append(el("div", "cm-empty", "No learners found.")); return; }
        rows.forEach(function (p) {
          names[p.user_id] = p.display_name;
          var row = el("button", "ib-row");
          row.type = "button";
          var mid = el("div", "ib-mid"), nm = el("div", "ib-name");
          nm.append(el("span", "", p.display_name));
          if (p.is_admin) nm.append(el("span", "cm-badge", "Admin"));
          mid.append(nm);
          row.append(avatar(p.display_name), mid);
          row.addEventListener("click", function () { openChat(p.user_id, p.display_name); });
          list.append(row);
        });
      } catch (e) { if (!s.stale() && mine === seq) { list.textContent = ""; list.append(note(friendly(e))); } }
    }
    search.addEventListener("input", function () { clearTimeout(timer); timer = setTimeout(load, 250); });
  }

  /* ---------- one private chat ---------- */
  function bubble(m) {
    var mine = m.sender_id === me.user_id;
    var b = el("div", "ib-msg" + (mine ? " mine" : ""));
    b.append(document.createTextNode(m.body));
    var meta = el("span", "ib-meta", clock(m.created_at) + (mine && m.read_at ? " · Seen" : ""));
    b.append(meta);
    if (mine) chat.ticks[m.id] = { meta: meta, time: clock(m.created_at) };
    return b;
  }
  function addMessage(m, stick) {
    if (!chat || chat.seen[m.id]) return;
    if (Date.parse(m.created_at) <= chat.after) return;     // hidden by Delete chat
    var pair = (m.sender_id === chat.id && m.recipient_id === me.user_id) ||
               (m.sender_id === me.user_id && m.recipient_id === chat.id);
    if (!pair) return;
    chat.seen[m.id] = true;
    if (m.id > chat.last) chat.last = m.id;
    var day = dayLabel(m.created_at);
    if (day !== chat.day) { chat.wrap.append(el("div", "ib-day", day)); chat.day = day; }
    chat.wrap.append(bubble(m));
    if (stick) chat.thread.scrollTop = chat.thread.scrollHeight;
  }
  function nearBottom() { var t = chat.thread; return t.scrollHeight - t.scrollTop - t.clientHeight < 120; }
  var markTimer = null;
  function markRead(id) {
    clearTimeout(markTimer);
    markTimer = setTimeout(async function () {
      try { await run(db().rpc("mc_mark_read", { other: id })); loadSummary(); } catch (e) { /* will retry on next message */ }
    }, 300);
  }

  async function deleteChat(otherId, otherName, after) {
    if (!confirm("Delete your chat with " + otherName + "? It is removed from your inbox only. " + otherName + " keeps their copy.")) return;
    await run(db().rpc("mc_clear_chat", { other: otherId }));
    await loadSummary();
    after();
  }

  async function openChat(otherId, otherName) {
    var s = screen(otherName || "Chat", inbox, false);
    names[otherId] = otherName;
    var bar = el("div", "ib-bar");
    var thread = el("div", "ib-thread"), wrap = el("div", "ib-wrap");
    thread.append(wrap);
    var field = el("textarea", "cm-field");
    field.rows = 1; field.maxLength = 2000; field.placeholder = "Write a message";
    field.setAttribute("aria-label", "Message");
    var send = el("button", "ib-send");
    send.type = "button"; send.setAttribute("aria-label", "Send message");
    send.append(icon("send"));
    var compose = el("div", "ib-compose");
    compose.append(field, send);
    body.append(bar, thread, compose);
    wrap.append(note("Loading..."));

    chat = { id: otherId, name: otherName, seen: {}, ticks: {}, last: 0, after: 0, day: "", thread: thread, wrap: wrap };
    var mine = chat;
    try {
      var pair = "and(sender_id.eq." + me.user_id + ",recipient_id.eq." + otherId + "),and(sender_id.eq." + otherId + ",recipient_id.eq." + me.user_id + ")";
      var results = await Promise.all([
        run(db().from("mc_messages").select("id,sender_id,recipient_id,body,created_at,read_at")
          .or(pair).order("id", { ascending: false }).limit(100)),
        run(db().from("mc_dm_blocks").select("blocked").eq("blocked", otherId)),
        run(db().from("mc_dm_clears").select("cleared_at").eq("other_id", otherId).maybeSingle())
      ]);
      if (s.stale() || chat !== mine) return;
      wrap.textContent = "";
      chat.after = results[2] && results[2].cleared_at ? Date.parse(results[2].cleared_at) : 0;
      var rows = results[0].reverse().filter(function (m) { return Date.parse(m.created_at) > chat.after; });
      if (!rows.length) wrap.append(el("div", "cm-empty", "Say hello to " + otherName + ". Only the two of you can see this chat."));
      var emptyNote = !rows.length ? wrap.lastChild : null;
      rows.forEach(function (m) { addMessage(m, false); });
      if (emptyNote) chat.emptyNote = emptyNote;
      thread.scrollTop = thread.scrollHeight;
      markRead(otherId);

      var delBtn = button("Delete chat", "cm-link", function () { return deleteChat(otherId, otherName, inbox); });
      bar.append(delBtn);
      var blocked = results[1].length > 0;
      var blockBtn = button(blocked ? "Unblock" : "Block this person", "cm-link", async function () {
        if (!blocked) {
          if (!confirm("Block " + otherName + "? Neither of you will be able to message each other.")) return;
          await run(db().from("mc_dm_blocks").insert({ blocked: otherId }));
          blocked = true;
        } else {
          await run(db().from("mc_dm_blocks").delete().eq("blocked", otherId));
          blocked = false;
        }
        blockBtn.textContent = blocked ? "Unblock" : "Block this person";
      });
      bar.append(blockBtn);
    } catch (e) { wrap.textContent = ""; wrap.append(note(friendly(e))); }

    async function submit() {
      var text = field.value.trim();
      if (!text || send.disabled) return;
      send.disabled = true;
      try {
        var row = await run(db().from("mc_messages").insert({ recipient_id: otherId, body: text })
          .select("id,sender_id,recipient_id,body,created_at,read_at").single());
        field.value = "";
        if (chat === mine) {
          if (chat.emptyNote) { chat.emptyNote.remove(); chat.emptyNote = null; }
          addMessage(row, true);
        }
        loadSummary();
      } catch (e) { alert(friendly(e)); }
      send.disabled = false;
      field.focus();
    }
    // While typing the keyboard covers the home bar, so the extra bottom space is only for the resting state.
    field.addEventListener("focus", function () { panel.classList.add("ib-typing"); });
    field.addEventListener("blur", function () { setTimeout(function () { if (document.activeElement !== field) panel.classList.remove("ib-typing"); }, 250); });
    send.addEventListener("mousedown", function (e) { e.preventDefault(); });   // keep the keyboard up when tapping Send
    send.addEventListener("click", submit);
    field.addEventListener("keydown", function (e) {
      if (e.key === "Enter" && !e.shiftKey && window.matchMedia("(pointer: fine)").matches) { e.preventDefault(); submit(); }
    });
    field.addEventListener("input", function () { field.style.height = "auto"; field.style.height = Math.min(field.scrollHeight, 120) + "px"; });
    if (window.matchMedia("(pointer: fine)").matches) field.focus();
  }

  // Pull anything newer than what the open chat already shows (used by the safety-net poll).
  async function syncChat() {
    if (!chat) return;
    var mine = chat;
    var pair = "and(sender_id.eq." + me.user_id + ",recipient_id.eq." + mine.id + "),and(sender_id.eq." + mine.id + ",recipient_id.eq." + me.user_id + ")";
    var rows = await run(db().from("mc_messages").select("id,sender_id,recipient_id,body,created_at,read_at")
      .or(pair).gt("id", mine.last).order("id", { ascending: true }).limit(100));
    if (chat !== mine || !rows.length) return;
    var stick = nearBottom();
    rows.forEach(function (m) { addMessage(m, stick); });
    if (rows.some(function (m) { return m.sender_id === mine.id; })) markRead(mine.id);
    // pick up "Seen" marks
    var unseen = Object.keys(mine.ticks);
    if (unseen.length) {
      var fresh = await run(db().from("mc_messages").select("id,read_at").eq("sender_id", me.user_id).eq("recipient_id", mine.id)
        .not("read_at", "is", null).order("id", { ascending: false }).limit(50));
      fresh.forEach(function (m) { markSeen(m.id); });
    }
  }
  function markSeen(id) {
    if (!chat || !chat.ticks[id]) return;
    chat.ticks[id].meta.textContent = chat.ticks[id].time + " · Seen";
  }

  /* ---------- live updates and notifications ---------- */
  function paintBadge() {
    var b = $("ibBadge"), d = $("ibDot");
    if (b) { b.hidden = !unreadTotal; b.textContent = unreadTotal > 99 ? "99+" : String(unreadTotal); }
    if (d) d.hidden = !unreadTotal;
    var base = document.title.replace(/^\(\d+\)\s*/, "");
    document.title = unreadTotal ? "(" + unreadTotal + ") " + base : base;
  }
  function toast(name, text, otherId) {
    var t = document.querySelector(".ib-toast");
    if (t) t.remove();
    t = el("button", "ib-toast");
    t.type = "button";
    t.setAttribute("role", "status");
    t.append(el("b", "", name), el("span", "", text));
    t.addEventListener("click", function () {
      t.remove();
      if (!panel) build();
      panel.classList.add("show");
      openChat(otherId, name);
    });
    document.body.appendChild(t);
    setTimeout(function () { t.classList.add("show"); }, 20);
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove("show"); setTimeout(function () { t.remove(); }, 300); }, 5000);
  }
  function alertUser(m) {
    var name = names[m.sender_id] || "New message";
    toast(name, m.body, m.sender_id);
    if ("Notification" in window && Notification.permission === "granted" && document.hidden) {
      try {
        var n = new Notification(name, { body: m.body.slice(0, 120), icon: "icon.PNG", tag: "mc-dm-" + m.sender_id });
        n.onclick = function () { window.focus(); n.close(); };
      } catch (e) { /* some mobile browsers only allow this through a service worker */ }
    }
    try { if (navigator.vibrate) navigator.vibrate(120); } catch (e) {}
  }

  async function onNew(payload) {
    var m = payload.new;
    if (!m || !me) return;
    if (chat && ((m.sender_id === chat.id && m.recipient_id === me.user_id) || (m.sender_id === me.user_id && m.recipient_id === chat.id))) {
      var stick = nearBottom() || m.sender_id === me.user_id;
      if (chat.emptyNote) { chat.emptyNote.remove(); chat.emptyNote = null; }
      addMessage(m, stick);
      if (m.sender_id === chat.id && isOpen() && !document.hidden) { markRead(chat.id); return; }
    }
    if (m.recipient_id !== me.user_id) return;
    try {
      if (!names[m.sender_id]) {
        var n = await run(db().rpc("mc_inbox_name", { target: m.sender_id }));
        if (n) names[m.sender_id] = n;
      }
      await loadSummary();
    } catch (e) { /* the poll will catch up */ }
    var watching = chat && chat.id === m.sender_id && isOpen() && !document.hidden;
    if (!watching) alertUser(m);
    if (isOpen() && !chat && body.querySelector(".ib-top")) inbox();   // refresh the open conversation list
  }
  function onSeen(payload) {
    var m = payload.new;
    if (m && m.read_at) markSeen(m.id);
  }

  function stop() {
    if (channel && db()) { try { db().removeChannel(channel); } catch (e) {} }
    channel = null;
    clearInterval(poller); poller = null;
    me = null; unreadTotal = 0; convos = []; chat = null; names = {};
    paintBadge();
  }
  async function start() {
    if (me || starting || !db()) return;
    starting = true;
    try {
      var user = await window.MC.user();
      if (!user) return;
      var profile = await run(db().rpc("mc_me"));
      if (!profile || !profile.user_id) return;       // not joined the Community yet
      me = profile;
      await loadSummary();
      channel = db().channel("mc-inbox-" + me.user_id)
        .on("postgres_changes", { event: "INSERT", schema: "public", table: "mc_messages", filter: "recipient_id=eq." + me.user_id }, onNew)
        .on("postgres_changes", { event: "INSERT", schema: "public", table: "mc_messages", filter: "sender_id=eq." + me.user_id }, onNew)
        .on("postgres_changes", { event: "UPDATE", schema: "public", table: "mc_messages", filter: "sender_id=eq." + me.user_id }, onSeen)
        .subscribe();
      poller = setInterval(tick, POLL_MS);
    } catch (e) {
      console.warn("Inbox:", e);
      me = null;
    } finally { starting = false; }
  }
  async function tick() {
    if (!me || document.hidden) return;
    try {
      var before = unreadTotal;
      await loadSummary();
      if (chat) await syncChat();
      else if (isOpen() && unreadTotal !== before && body.querySelector(".ib-top")) inbox();
    } catch (e) { /* offline, try again next time */ }
  }
  document.addEventListener("visibilitychange", function () { if (!document.hidden) tick(); });
  window.addEventListener("online", tick);

  /* ---------- hook into the app ---------- */
  function closeMenu() {
    var sb = $("sidebar"), ov = $("sidebarOverlay");
    if (sb) sb.classList.remove("open");
    if (ov) ov.classList.remove("show");
  }
  var comm = $("communityButton");
  if (comm && comm.parentNode) {
    var btn = el("button", "nav-item");
    btn.type = "button";
    btn.id = "inboxButton";
    var svg = document.createElementNS(NS, "svg"), p = document.createElementNS(NS, "path");
    svg.setAttribute("viewBox", "0 0 24 24"); svg.setAttribute("fill", "none");
    p.setAttribute("d", ICONS.inbox); p.setAttribute("stroke", "currentColor");
    p.setAttribute("stroke-width", "1.8"); p.setAttribute("stroke-linecap", "round"); p.setAttribute("stroke-linejoin", "round");
    svg.appendChild(p);
    var badge = el("span", "ib-badge", "0"); badge.id = "ibBadge"; badge.hidden = true;
    btn.append(svg, el("span", "", "Inbox"), badge);
    btn.addEventListener("click", function () { closeMenu(); open(); });
    comm.parentNode.insertBefore(btn, comm.nextSibling);
    comm.addEventListener("click", close);
  }
  var menuBtn = $("menuButton");
  if (menuBtn) { var dot = el("span", "ib-dot"); dot.id = "ibDot"; dot.hidden = true; menuBtn.appendChild(dot); }

  ["homeButton", "newChatButton"].forEach(function (id) { var b = $(id); if (b) b.addEventListener("click", close); });
  var logout = $("logoutButton");
  if (logout) logout.addEventListener("click", function () { close(); stop(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
  window.addEventListener("mc-auth-changed", function () { stop(); setTimeout(start, 400); });

  // Start listening once the page has loaded and the saved login has been restored.
  function boot() { start(); setTimeout(start, 2500); }
  if (document.readyState === "complete") boot(); else window.addEventListener("load", boot);
})();
