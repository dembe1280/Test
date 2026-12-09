/* Mastercommerce Community. Load AFTER mc-api.js and script.js.
   Everything learners type is added with textContent, never as HTML. */
(function () {
  var CHANNELS = [["general", "General"], ["accounting", "Accounting"], ["economics", "Economics"],
                  ["mathematics", "Mathematics"], ["business", "Business Studies"]];
  var PAGE = 30;
  var panel, body, titleEl, me = null, channel = "general", limit = PAGE, turn = 0, back = null;

  function db() { return window.MC && window.MC.client; }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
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
    if (/reserved|too fast/i.test(m)) return m;
    if (/duplicate|unique/i.test(m)) return "That name is already taken. Please choose another.";
    if (/fetch|network/i.test(m)) return "No connection. Check your internet and try again.";
    return "Something went wrong. Please try again.";
  }
  async function run(query) {
    var r = await query;
    if (r.error) throw r.error;
    return r.data;
  }
  function when(iso) {
    var s = (Date.now() - new Date(iso).getTime()) / 1000;
    if (s < 60) return "just now";
    if (s < 3600) return Math.floor(s / 60) + " min ago";
    if (s < 86400) return Math.floor(s / 3600) + " h ago";
    return new Date(iso).toLocaleDateString("en-ZA", { day: "numeric", month: "short" });
  }
  function note(text) { return el("p", "cm-note", text); }

  /* ---------- panel ---------- */
  function build() {
    panel = el("div", "cm-panel");
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-label", "Mastercommerce Community");
    var head = el("header", "cm-head");
    var backBtn = button("←", "cm-icon", function () { if (back) back(); else close(); });
    backBtn.setAttribute("aria-label", "Back");
    titleEl = el("strong", "", "Community");
    var x = button("×", "cm-icon", close);
    x.setAttribute("aria-label", "Close community");
    head.append(backBtn, titleEl, x);
    body = el("div", "cm-body");
    panel.append(head, body);
    document.body.appendChild(panel);
  }
  function close() { turn++; if (panel) panel.classList.remove("show"); }

  // Clears the screen. Returns a check that tells slow requests whether they are out of date.
  function screen(title, goBack) {
    var mine = ++turn;
    titleEl.textContent = title;
    back = goBack || null;
    body.textContent = "";
    body.scrollTop = 0;
    var box = el("div", "cm-wrap");
    body.appendChild(box);
    return { box: box, stale: function () { return mine !== turn; } };
  }
  function failed(s, err, retry) {
    if (s.stale()) return;
    console.warn("Community:", err);
    s.box.textContent = "";
    s.box.append(note(friendly(err)), button("Try again", "cm-main", retry));
  }

  async function open() {
    if (!panel) build();
    var main = document.querySelector(".main");
    if (main) panel.style.background = getComputedStyle(main).backgroundColor;
    panel.classList.add("show");
    var s = screen("Community");
    s.box.append(note("Loading..."));
    try {
      var user = db() ? await window.MC.user() : null;
      if (s.stale()) return;
      if (!user) {
        me = null;
        s.box.textContent = "";
        s.box.append(el("h2", "", "Learn together"), note("Log in to ask questions and help other learners."),
          button("Log in / Sign up", "cm-main", function () {
            window.MC.showLogin("Log in to join the Mastercommerce Community.", "login");
          }));
        return;
      }
      me = await run(db().rpc("mc_me"));
      if (s.stale()) return;
      if (me && me.user_id) list(); else join(user);
    } catch (e) { failed(s, e, open); }
  }

  /* ---------- first visit ---------- */
  function join(user) {
    var s = screen("Join the community");
    var name = el("input", "cm-field");
    name.maxLength = 30;
    name.value = user.firstName || "";
    name.setAttribute("aria-label", "Display name");
    var rules = el("ul", "cm-rules");
    ["Be respectful. No bullying or insults.",
     "Never share phone numbers, addresses, passwords or other personal details.",
     "Keep posts about learning. No adverts, and no leaked exam papers.",
     "Help others understand. Do not just hand out answers to tests.",
     "Report anything that makes you uncomfortable."].forEach(function (r) { rules.append(el("li", "", r)); });
    var agree = el("input"); agree.type = "checkbox";
    var label = el("label", "cm-check");
    label.append(agree, el("span", "", "I agree to these rules. I am 18 or older, or my parent or guardian allows me to join."));
    var msg = el("p", "cm-error");
    s.box.append(el("label", "cm-label", "Name other learners will see"), name, rules, label, msg,
      button("Join", "cm-main", async function () {
        msg.textContent = "";
        if (name.value.trim().length < 2) { msg.textContent = "Please enter a name of at least 2 letters."; return; }
        if (!agree.checked) { msg.textContent = "Please tick the box to continue."; return; }
        try {
          await run(db().from("mc_profiles").insert({ display_name: name.value.trim() }));
          open();
        } catch (e) { msg.textContent = friendly(e); }
      }));
  }

  /* ---------- shared bits ---------- */
  function byline(item) {
    var a = item.author || {};
    var line = el("div", "cm-by");
    line.append(el("b", "", a.display_name || "Learner"));
    if (a.is_admin) line.append(el("span", "cm-badge", "Admin"));
    line.append(el("span", "", when(item.created_at)));
    if (item.hidden) line.append(el("span", "cm-badge", "Hidden, awaiting review"));
    return line;
  }
  function actions(kind, item, afterDelete) {
    var row = el("div", "cm-actions");
    var own = item.author_id === me.user_id;
    if (!own && !me.is_blocked) {
      row.append(button("Report", "cm-link", async function () {
        if (!confirm("Report this " + kind + " to the admin?")) return;
        var report = {}; report[kind + "_id"] = item.id;
        var r = await db().from("mc_reports").insert(report);
        if (r.error && r.error.code !== "23505") throw r.error;
        alert("Thank you. The admin will review it.");
      }));
    }
    if (own || me.is_admin) {
      row.append(button("Delete", "cm-link", async function () {
        if (!confirm("Delete this " + kind + "? This cannot be undone.")) return;
        await run(db().from(kind === "post" ? "mc_posts" : "mc_replies").delete().eq("id", item.id));
        afterDelete();
      }));
    }
    if (!own && me.is_admin && !(item.author || {}).is_admin) {
      row.append(button("Block user", "cm-link", async function () {
        if (!confirm("Stop " + item.author.display_name + " from posting?")) return;
        await run(db().rpc("mc_admin_block", { target: item.author_id, blocked: true }));
        alert("User blocked. You can unblock them under Reports.");
      }));
    }
    return row;
  }

  /* ---------- channel list ---------- */
  async function list() {
    var s = screen("Community");
    var tabs = el("nav", "cm-tabs");
    CHANNELS.forEach(function (c) {
      var t = button(c[1], "cm-tab" + (c[0] === channel ? " on" : ""), function () { channel = c[0]; limit = PAGE; list(); });
      tabs.append(t);
    });
    var bar = el("div", "cm-bar");
    if (!me.is_blocked) bar.append(button("New post", "cm-main", compose));
    bar.append(button("Refresh", "cm-soft", list));
    if (me.is_admin) bar.append(button("Reports", "cm-soft", reports));
    var items = el("div");
    items.append(note("Loading..."));
    s.box.append(tabs, bar);
    if (me.is_blocked) s.box.append(note("You can read, but the admin has stopped you from posting."));
    s.box.append(items);
    try {
      var posts = await run(db().from("mc_posts")
        .select("id,author_id,title,body,hidden,created_at,author:mc_profiles!mc_posts_author_id_fkey(display_name,is_admin),mc_replies(count)")
        .eq("channel", channel).order("created_at", { ascending: false }).limit(limit));
      if (s.stale()) return;
      items.textContent = "";
      if (!posts.length) items.append(note("No posts here yet. Be the first to ask something."));
      posts.forEach(function (p) {
        var card = el("button", "cm-card");
        card.type = "button";
        var n = (p.mc_replies && p.mc_replies[0] && p.mc_replies[0].count) || 0;
        card.append(byline(p), el("h3", "", p.title), el("p", "cm-preview", p.body),
          el("span", "cm-count", n + (n === 1 ? " reply" : " replies")));
        card.addEventListener("click", function () { thread(p.id); });
        items.append(card);
      });
      if (posts.length === limit) items.append(button("Load older posts", "cm-soft", function () { limit += PAGE; list(); }));
    } catch (e) { failed(s, e, list); }
  }

  function compose() {
    var label = CHANNELS.filter(function (c) { return c[0] === channel; })[0][1];
    var s = screen("New post in " + label, list);
    var title = el("input", "cm-field"); title.placeholder = "Title, e.g. How do I balance a ledger?"; title.maxLength = 120;
    var text = el("textarea", "cm-field"); text.placeholder = "Explain your question or idea"; text.maxLength = 4000; text.rows = 7;
    var msg = el("p", "cm-error");
    s.box.append(title, text, msg, button("Post", "cm-main", async function () {
      msg.textContent = "";
      if (title.value.trim().length < 3 || !text.value.trim()) { msg.textContent = "Add a title (3+ letters) and a message."; return; }
      try {
        await run(db().from("mc_posts").insert({ channel: channel, title: title.value.trim(), body: text.value.trim() }));
        if (!s.stale()) list();
      } catch (e) { msg.textContent = friendly(e); }
    }));
    title.focus();
  }

  /* ---------- one discussion ---------- */
  async function thread(id) {
    var s = screen("Discussion", list);
    s.box.append(note("Loading..."));
    try {
      var results = await Promise.all([
        run(db().from("mc_posts")
          .select("id,author_id,title,body,hidden,created_at,author:mc_profiles!mc_posts_author_id_fkey(display_name,is_admin)")
          .eq("id", id).maybeSingle()),
        run(db().from("mc_replies")
          .select("id,author_id,body,hidden,created_at,author:mc_profiles!mc_replies_author_id_fkey(display_name,is_admin)")
          .eq("post_id", id).order("created_at", { ascending: true }).limit(500))
      ]);
      if (s.stale()) return;
      var post = results[0], replies = results[1];
      s.box.textContent = "";
      if (!post) { s.box.append(note("This post is no longer available.")); return; }
      var top = el("article", "cm-post");
      top.append(byline(post), el("h2", "", post.title), el("p", "cm-text", post.body), actions("post", post, list));
      s.box.append(top, button("Refresh replies", "cm-soft", function () { thread(id); }));
      replies.forEach(function (r) {
        var item = el("article", "cm-reply");
        item.append(byline(r), el("p", "cm-text", r.body), actions("reply", r, function () { thread(id); }));
        s.box.append(item);
      });
      if (me.is_blocked || post.hidden) return;
      var text = el("textarea", "cm-field"); text.placeholder = "Write a reply"; text.maxLength = 2000; text.rows = 3;
      var msg = el("p", "cm-error");
      s.box.append(text, msg, button("Reply", "cm-main", async function () {
        msg.textContent = "";
        if (!text.value.trim()) return;
        try {
          await run(db().from("mc_replies").insert({ post_id: id, body: text.value.trim() }));
          if (!s.stale()) thread(id);
        } catch (e) { msg.textContent = friendly(e); }
      }));
    } catch (e) { failed(s, e, function () { thread(id); }); }
  }

  /* ---------- admin ---------- */
  async function reports() {
    var s = screen("Reports", list);
    s.box.append(note("Loading..."));
    try {
      var q = await run(db().rpc("mc_admin_queue"));
      if (s.stale()) return;
      s.box.textContent = "";
      if (!q.reports.length) s.box.append(note("Nothing has been reported."));
      q.reports.forEach(function (r) {
        var item = el("article", "cm-reply");
        var row = el("div", "cm-bar");
        row.append(
          button("Keep", "cm-soft", async function () { await run(db().rpc("mc_admin_keep", { kind: r.kind, item: r.id })); reports(); }),
          button("Delete", "cm-soft", async function () {
            if (!confirm("Delete this " + r.kind + "?")) return;
            await run(db().from(r.kind === "post" ? "mc_posts" : "mc_replies").delete().eq("id", r.id)); reports();
          }),
          button("Block user", "cm-soft", async function () {
            if (!confirm("Stop " + r.author + " from posting?")) return;
            await run(db().rpc("mc_admin_block", { target: r.author_id, blocked: true })); reports();
          }));
        item.append(el("div", "cm-by", r.author + " · " + r.kind + " · reports: " + r.reports), el("p", "cm-text", r.text), row);
        s.box.append(item);
      });
      if (q.blocked.length) s.box.append(el("h3", "", "Blocked users"));
      q.blocked.forEach(function (u) {
        var row = el("div", "cm-bar");
        row.append(el("span", "", u.display_name), button("Unblock", "cm-soft", async function () {
          await run(db().rpc("mc_admin_block", { target: u.user_id, blocked: false })); reports();
        }));
        s.box.append(row);
      });
    } catch (e) { failed(s, e, reports); }
  }

  /* ---------- hook into the app ---------- */
  var nav = document.getElementById("communityButton");
  if (nav) nav.addEventListener("click", function () {
    document.getElementById("sidebar").classList.remove("open");
    document.getElementById("sidebarOverlay").classList.remove("show");
    open();
  });
  ["homeButton", "newChatButton"].forEach(function (id) {
    var b = document.getElementById(id);
    if (b) b.addEventListener("click", close);
  });
  var hist = document.getElementById("mcHistList");
  if (hist) hist.addEventListener("click", close);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
  function authChanged() { me = null; if (panel && panel.classList.contains("show")) open(); }
  window.addEventListener("mc-auth-changed", authChanged);
  var logout = document.getElementById("logoutButton");
  if (logout) logout.addEventListener("click", close);
})();
