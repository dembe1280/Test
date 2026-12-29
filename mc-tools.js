/* Mastercommerce Tools: 20 study tools and calculators behind one "Tools" button in the side menu.
   Load AFTER script.js, menu.js and mc-practice.js.
   Saved items (tasks, notes, marks ...) stay on this device only. Nothing typed is ever added as HTML. */
(function () {
  "use strict";
  var overlay = null, body = null, title = null, back = null, timerId = 0;

  var CSS = [
    ".mct{position:fixed;inset:0;z-index:10001;background:#f6f7f9;color:#111;display:flex;flex-direction:column}",
    "body.dark .mct{background:#121214;color:#f2f2f2}",
    ".mct[hidden],.mct [hidden]{display:none!important}",
    ".mct-head{display:flex;align-items:center;gap:6px;padding:calc(env(safe-area-inset-top,0px) + 8px) 8px 8px;border-bottom:1px solid rgba(128,128,128,.25)}",
    ".mct-head h2{margin:0;font-size:19px;flex:1;padding-left:8px}",
    ".mct-ico{width:44px;height:44px;border:0;background:none;color:inherit;font-size:26px;cursor:pointer}",
    ".mct-body{flex:1;overflow:auto;-webkit-overflow-scrolling:touch;padding:14px 14px calc(env(safe-area-inset-bottom,0px) + 28px)}",
    ".mct-wrap{max-width:560px;margin:0 auto;display:flex;flex-direction:column;gap:10px}",
    ".mct-wrap h3{margin:12px 0 0;font-size:13px;text-transform:uppercase;letter-spacing:.06em;opacity:.65}",
    ".mct-head h2,.mct-wrap h3{color:inherit!important;-webkit-text-fill-color:currentColor!important;opacity:1!important;visibility:visible!important}",
    ".mct-head h2{font-weight:700;line-height:1.3}",
    ".mct-wrap h3{font-weight:700}",
    ".mct-wrap label{font-size:13px;font-weight:600;display:flex;flex-direction:column;gap:6px}",
    ".mct-wrap input,.mct-wrap select,.mct-wrap textarea{font-size:16px;padding:12px;border-radius:10px;border:1px solid rgba(128,128,128,.4);background:#fff;color:#111;font-family:inherit;min-width:0}",
    "body.dark .mct-wrap input,body.dark .mct-wrap select,body.dark .mct-wrap textarea{background:#1c1c1e;color:#f2f2f2}",
    ".mct-wrap textarea{min-height:180px;resize:vertical}",
    ".mct-btn{min-height:48px;padding:11px 14px;border-radius:12px;border:1px solid rgba(128,128,128,.4);background:transparent;color:inherit;font:inherit;font-size:15px;cursor:pointer;text-align:left}",
    ".mct-main{background:#111;color:#fff;border-color:#111;font-weight:700;text-align:center}",
    "body.dark .mct-main{background:#f2f2f2;color:#111}",
    ".mct-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}",
    ".mct-out{padding:12px;border-radius:12px;background:rgba(128,128,128,.13);line-height:1.6;white-space:pre-wrap;margin:0}",
    ".mct-row{display:flex;align-items:center;gap:8px;border-bottom:1px solid rgba(128,128,128,.22);padding:4px 0}",
    ".mct-row span{flex:1;overflow-wrap:anywhere}",
    ".mct-row.done span{text-decoration:line-through;opacity:.55}",
    ".mct-note{font-size:13px;opacity:.7;margin:0;line-height:1.45}",
    ".mct-clock{font-size:64px;font-weight:700;text-align:center;font-variant-numeric:tabular-nums}"
    ,
    /* home screen: white page, title left, grey cards */
    "body:not(.dark):not([data-mc-theme]) .mct{background:#fff;color:#0d0d0d}",
    ".mct-head{border-bottom:0;padding-left:12px;padding-right:12px}",
    ".mct-head h2{font-size:22px}",
    ".mct.is-home .mct-body{padding-top:4px}",
    ".mct-wrap h3{margin:16px 0 0 10px;font-size:13.5px;font-weight:400!important;text-transform:none;letter-spacing:0;opacity:.6!important}",
    ".mct-grid{gap:10px}",
    ".mct-card{display:flex;flex-direction:column;align-items:flex-start;justify-content:space-between;gap:14px;min-height:108px;padding:16px;border:0;border-radius:18px;background:#f4f4f4;color:inherit;font:inherit;text-align:left;cursor:pointer}",
    ".mct-card:active{transform:scale(.98)}",
    ".mct-card svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}",
    ".mct-card-text{display:flex;flex-direction:column;min-width:0;width:100%}",
    ".mct-card strong{font-size:15px;line-height:1.25}",
    ".mct-card small{font-size:12.5px;opacity:.6;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
    "body.dark .mct-card,body[data-mc-theme] .mct-card{background:rgba(128,128,128,.14)}"
  ].join("");

  /* ---------- small helpers ---------- */
  function h(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  }
  function btn(text, cls, fn) { var b = h("button", cls || "mct-btn", text); b.type = "button"; b.addEventListener("click", fn); return b; }
  function load(key, fallback) {
    try { var v = JSON.parse(localStorage.getItem("mct_" + key)); return v === null ? fallback : v; } catch (e) { return fallback; }
  }
  function save(key, value) { try { localStorage.setItem("mct_" + key, JSON.stringify(value)); return true; } catch (e) { return false; } }
  function field(parent, label, type, placeholder, options) {
    var l = h("label", "", label), i;
    if (type === "select") {
      i = h("select");
      options.forEach(function (o) { var x = h("option", "", o); x.value = o; i.appendChild(x); });
    } else if (type === "area") {
      i = h("textarea");
    } else {
      i = h("input");
      i.type = type === "number" ? "text" : type;
      if (type === "number") i.inputMode = "decimal";
    }
    if (placeholder) i.placeholder = placeholder;
    l.appendChild(i); parent.appendChild(l); return i;
  }
  /* accepts "12 500,50" as well as "12500.50" */
  function num(input) {
    var t = String(input.value).replace(/[\sR%]/g, "").replace(",", ".");
    if (t === "" || !isFinite(Number(t))) return NaN;
    return Number(t);
  }
  function money(n) { return "R" + n.toLocaleString("en-ZA", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function dec(n) { return n.toLocaleString("en-ZA", { maximumFractionDigits: 2 }); }
  function need(values) { if (values.some(function (v) { return !isFinite(v); })) throw new Error("Please fill in every box with a number."); }
  function must(ok, message) { if (!ok) throw new Error(message); }

  /* a form with boxes, one button and an answer */
  function calculator(w, fields, work) {
    var inputs = fields.map(function (f) { return field(w, f[0], f[1] || "number", f[2], f[3]); });
    var out = h("p", "mct-out"); out.hidden = true; out.setAttribute("aria-live", "polite");
    w.appendChild(btn("Calculate", "mct-btn mct-main", function () {
      out.hidden = false;
      try { out.textContent = work(inputs.map(function (i, k) { return (fields[k][1] || "number") === "number" ? num(i) : i.value; })); }
      catch (e) { out.textContent = e.message; }
    }));
    w.appendChild(out);
  }

  /* a saved list with an add form */
  function list(w, key, fields, make, show, options) {
    var inputs = fields.map(function (f) { return field(w, f[0], f[1] || "text", f[2], f[3]); });
    var msg = h("p", "mct-note"), box = h("div"), summary = h("p", "mct-out");
    function draw() {
      var items = load(key, []);
      box.textContent = "";
      if (options && options.sort) items.sort(options.sort);
      items.forEach(function (it) {
        var row = h("div", "mct-row" + (it.done ? " done" : ""));
        if (options && options.tick) {
          var c = h("input"); c.type = "checkbox"; c.checked = !!it.done; c.setAttribute("aria-label", "Done");
          c.addEventListener("change", function () { change(it.id, function (x) { x.done = c.checked; }); });
          row.appendChild(c);
        }
        row.appendChild(h("span", "", show(it)));
        var del = btn("×", "mct-ico", function () { save(key, load(key, []).filter(function (x) { return x.id !== it.id; })); draw(); });
        del.setAttribute("aria-label", "Delete"); row.appendChild(del); box.appendChild(row);
      });
      var total = options && options.summary && items.length ? options.summary(items) : "";
      summary.textContent = total; summary.hidden = !total;
      if (!items.length) box.appendChild(h("p", "mct-note", "Nothing added yet."));
    }
    function change(id, fn) {
      var all = load(key, []); all.forEach(function (x) { if (x.id === id) fn(x); }); save(key, all); draw();
    }
    w.appendChild(btn("Add", "mct-btn mct-main", function () {
      try {
        var item = make(inputs);
        item.id = Date.now() + "-" + Math.random().toString(36).slice(2, 7);
        must(save(key, load(key, []).concat([item])), "This device would not save it. Check that storage is not blocked.");
        inputs.forEach(function (i) { if (i.tagName !== "SELECT") i.value = ""; });
        msg.textContent = ""; draw();
      } catch (e) { msg.textContent = e.message; }
    }));
    w.appendChild(msg); w.appendChild(summary); w.appendChild(box); draw();
  }

  /* puts a request into the normal chat, so sign-in and credit rules stay the same */
  function toChat(text) {
    var q = document.getElementById("questionInput"), send = document.getElementById("sendButton");
    if (!q || !send) return;
    close();
    q.value = text;
    q.dispatchEvent(new Event("input"));
    send.click();
  }
  function helper(w, label, placeholder, build, options) {
    var extra = options ? field(w, options[0], "select", "", options[1]) : null;
    var text = field(w, label, "area", placeholder);
    text.maxLength = 3500;
    var msg = h("p", "mct-note", "The answer appears in your chat.");
    w.appendChild(btn("Ask Mastercommerce", "mct-btn mct-main", function () {
      var v = text.value.trim();
      if (!v) { msg.textContent = "Please type something first."; return; }
      toChat(build(v, extra && extra.value));
    }));
    w.appendChild(msg);
  }

  function dayName(iso) { return new Date(iso + "T00:00:00").toLocaleDateString("en-ZA", { day: "numeric", month: "short", year: "numeric" }); }
  function daysUntil(iso) {
    var now = new Date(); now.setHours(0, 0, 0, 0);
    return Math.round((new Date(iso + "T00:00:00") - now) / 86400000);
  }
  var DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
  function apsPoints(m) { return m >= 80 ? 7 : m >= 70 ? 6 : m >= 60 ? 5 : m >= 50 ? 4 : m >= 40 ? 3 : m >= 30 ? 2 : 1; }

  /* ---------- the 20 tools: [group, name, open] ---------- */
  var TOOLS = [
    ["Plan your study", "Focus timer", function (w) {
      var mins = field(w, "Minutes", "select", "", ["25", "50", "15", "5"]);
      var clock = h("div", "mct-clock", "25:00"); w.appendChild(clock);
      function paint(s) { clock.textContent = String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0"); }
      mins.addEventListener("change", function () { stopTimer(); start.textContent = "Start"; paint(mins.value * 60); });
      var start = btn("Start", "mct-btn mct-main", function () {
        if (timerId) { stopTimer(); start.textContent = "Start"; paint(mins.value * 60); return; }
        var end = Date.now() + mins.value * 60000;
        start.textContent = "Stop";
        timerId = setInterval(function () {
          var left = Math.max(0, Math.round((end - Date.now()) / 1000));
          paint(left);
          if (!left) { stopTimer(); start.textContent = "Start"; clock.textContent = "Break time"; if (navigator.vibrate) navigator.vibrate([300, 150, 300]); }
        }, 250);
      });
      w.appendChild(start);
      w.appendChild(h("p", "mct-note", "Keep this screen open while you study."));
    }],
    ["Plan your study", "To-do list", function (w) {
      list(w, "todo", [["Task", "text", "e.g. Finish VAT exercise"]], function (i) {
        must(i[0].value.trim(), "Type a task first.");
        return { text: i[0].value.trim() };
      }, function (x) { return x.text; }, { tick: true });
    }],
    ["Plan your study", "Test dates", function (w) {
      list(w, "dates", [["Test or exam", "text", "e.g. Accounting Paper 1"], ["Date", "date"]], function (i) {
        must(i[0].value.trim() && i[1].value, "Add a name and a date.");
        return { text: i[0].value.trim(), date: i[1].value };
      }, function (x) {
        var d = daysUntil(x.date);
        return x.text + " · " + dayName(x.date) + " · " + (d > 1 ? d + " days left" : d === 1 ? "tomorrow" : d === 0 ? "today" : "done");
      }, { sort: function (a, b) { return a.date.localeCompare(b.date); } });
    }],
    ["Plan your study", "Timetable", function (w) {
      list(w, "timetable", [["Day", "select", "", DAYS], ["Time", "time"], ["What", "text", "e.g. Economics essay"]], function (i) {
        must(i[1].value && i[2].value.trim(), "Add a time and what you will study.");
        return { day: i[0].value, time: i[1].value, text: i[2].value.trim() };
      }, function (x) { return x.day + " " + x.time + " · " + x.text; },
      { sort: function (a, b) { return DAYS.indexOf(a.day) - DAYS.indexOf(b.day) || a.time.localeCompare(b.time); } });
    }],
    ["Plan your study", "My notes", function (w) {
      var t = field(w, "Notes (saved as you type)", "area", "Type your notes here");
      var msg = h("p", "mct-note", "Saved on this device only.");
      t.value = load("notes", "");
      t.addEventListener("input", function () { msg.textContent = save("notes", t.value) ? "Saved on this device." : "Could not save. Copy your notes somewhere safe."; });
      w.appendChild(msg);
    }],
    ["Track your marks", "Marks tracker", function (w) {
      list(w, "marks", [["Test", "text", "e.g. Term 1 Accounting"], ["Your mark", "number"], ["Out of", "number"]], function (i) {
        var got = num(i[1]), of = num(i[2]);
        must(i[0].value.trim(), "Name the test.");
        need([got, of]); must(of > 0 && got >= 0 && got <= of, "Check the marks: your mark cannot be more than the total.");
        return { text: i[0].value.trim(), pct: 100 * got / of };
      }, function (x) { return x.text + " · " + dec(x.pct) + "%"; },
      { summary: function (a) { return "Average: " + dec(a.reduce(function (s, x) { return s + x.pct; }, 0) / a.length) + "%"; } });
    }],
    ["Track your marks", "Exam mark needed", function (w) {
      calculator(w, [["Your mark so far (%)"], ["Final mark you want (%)"], ["Exam counts for (%)", "number", "e.g. 75"]], function (v) {
        need(v); must(v[2] > 0 && v[2] <= 100, "The exam weight must be between 1 and 100.");
        must(v[0] >= 0 && v[0] <= 100 && v[1] >= 0 && v[1] <= 100, "Marks must be between 0 and 100.");
        var n = (v[1] - v[0] * (1 - v[2] / 100)) / (v[2] / 100);
        return n > 100 ? "You would need " + dec(n) + "% in the exam, so that target is out of reach."
          : n <= 0 ? "You have already reached that target." : "You need at least " + dec(n) + "% in the exam.";
      });
    }],
    ["Track your marks", "APS score", function (w) {
      var f = [1, 2, 3, 4, 5, 6].map(function (n) { return ["Subject " + n + " mark (%)"]; });
      w.appendChild(h("p", "mct-note", "Enter six subjects, leaving out Life Orientation."));
      calculator(w, f, function (v) {
        need(v); must(v.every(function (m) { return m >= 0 && m <= 100; }), "Marks must be between 0 and 100.");
        return "Your APS is " + v.reduce(function (s, m) { return s + apsPoints(m); }, 0) + " out of 42.\nUniversities count APS differently, so check the one you are applying to.";
      });
    }],
    ["Commerce calculators", "VAT", function (w) {
      calculator(w, [["Amount (R)"], ["The amount is", "select", "", ["Without VAT", "With VAT included"]], ["VAT rate (%)", "number", "15"]], function (v) {
        need([v[0], v[2]]); must(v[2] >= 0, "The rate cannot be negative.");
        var excl = v[1] === "Without VAT" ? v[0] : v[0] / (1 + v[2] / 100), vat = excl * v[2] / 100;
        return "Excluding VAT: " + money(excl) + "\nVAT: " + money(vat) + "\nIncluding VAT: " + money(excl + vat);
      });
    }],
    ["Commerce calculators", "Mark-up and margin", function (w) {
      calculator(w, [["Cost price (R)"], ["Selling price (R)"]], function (v) {
        need(v); must(v[0] > 0 && v[1] > 0, "Both prices must be more than zero.");
        var p = v[1] - v[0];
        return "Gross profit: " + money(p) + "\nMark-up on cost: " + dec(100 * p / v[0]) + "%\nMargin on sales: " + dec(100 * p / v[1]) + "%";
      });
    }],
    ["Commerce calculators", "Break-even point", function (w) {
      calculator(w, [["Fixed costs (R)"], ["Selling price per unit (R)"], ["Variable cost per unit (R)"]], function (v) {
        need(v); must(v[1] > v[2], "The selling price must be more than the variable cost.");
        var c = v[1] - v[2], units = Math.ceil(v[0] / c - 1e-9);
        return "Contribution per unit: " + money(c) + "\nBreak-even: " + dec(units) + " units\nBreak-even sales: " + money(units * v[1]);
      });
    }],
    ["Commerce calculators", "Depreciation", function (w) {
      calculator(w, [["Cost (R)"], ["Method", "select", "", ["Cost price (straight line)", "Diminishing balance"]], ["Rate per year (%)"], ["Number of years"]], function (v) {
        need([v[0], v[2], v[3]]);
        must(v[0] > 0 && v[2] > 0 && v[2] <= 100 && v[3] >= 1 && v[3] <= 50 && v[3] % 1 === 0, "Check the cost, rate (1 to 100) and whole years (1 to 50).");
        var value = v[0], out = [];
        for (var y = 1; y <= v[3]; y++) {
          var d = Math.min(value, (v[1] === "Diminishing balance" ? value : v[0]) * v[2] / 100);
          value -= d; out.push("Year " + y + ": " + money(d) + " · carrying value " + money(value));
        }
        return out.join("\n");
      });
    }],
    ["Commerce calculators", "Financial ratios", function (w) {
      w.appendChild(h("p", "mct-note", "Use figures from the same financial year."));
      calculator(w, [["Current assets (R)"], ["Inventories (R)"], ["Current liabilities (R)"], ["Sales (R)"], ["Gross profit (R)"], ["Net profit (R)"]], function (v) {
        need(v); must(v[2] > 0 && v[3] > 0, "Current liabilities and sales must be more than zero.");
        return "Current ratio: " + dec(v[0] / v[2]) + " : 1\nAcid-test ratio: " + dec((v[0] - v[1]) / v[2]) + " : 1\nGross profit on sales: " +
          dec(100 * v[4] / v[3]) + "%\nNet profit on sales: " + dec(100 * v[5] / v[3]) + "%";
      });
    }],
    ["Commerce calculators", "Price elasticity", function (w) {
      calculator(w, [["Old price (R)"], ["New price (R)"], ["Old quantity"], ["New quantity"]], function (v) {
        need(v); must(v[0] > 0 && v[2] > 0 && v[0] !== v[1], "Old price and quantity must be above zero, and the price must change.");
        var e = ((v[3] - v[2]) / v[2]) / ((v[1] - v[0]) / v[0]), a = Math.abs(e);
        return "Elasticity: " + dec(e) + "\nDemand is " + (Math.abs(a - 1) < 1e-9 ? "unit elastic." : a > 1 ? "elastic." : "inelastic.");
      });
    }],
    ["Commerce calculators", "Percentage change", function (w) {
      calculator(w, [["Old value"], ["New value"]], function (v) {
        need(v); must(v[0] !== 0, "The old value cannot be zero.");
        var p = 100 * (v[1] - v[0]) / Math.abs(v[0]);
        return (p >= 0 ? "Increase of " : "Decrease of ") + dec(Math.abs(p)) + "%";
      });
    }],
    ["Money", "Budget planner", function (w) {
      list(w, "budget", [["Type", "select", "", ["Expense", "Income"]], ["Item", "text", "e.g. Transport"], ["Amount (R)", "number"]], function (i) {
        var a = num(i[2]);
        must(i[1].value.trim(), "Name the item."); need([a]); must(a > 0, "The amount must be more than zero.");
        return { type: i[0].value, text: i[1].value.trim(), amount: a };
      }, function (x) { return x.type + " · " + x.text + " · " + money(x.amount); }, { summary: function (a) {
        var inc = 0, exp = 0;
        a.forEach(function (x) { if (x.type === "Income") inc += x.amount; else exp += x.amount; });
        return "Income " + money(inc) + "\nExpenses " + money(exp) + "\n" + (inc >= exp ? "Left over " + money(inc - exp) : "Short by " + money(exp - inc));
      } });
    }],
    ["AI helpers", "Explain it simply", function (w) {
      helper(w, "What is confusing you?", "e.g. accruals", function (t) {
        return "Explain this very simply, as if I am hearing it for the first time, with one everyday South African example:\n" + t;
      });
    }],
    ["AI helpers", "Summarise my notes", function (w) {
      helper(w, "Paste your notes", "Paste up to 3 500 characters", function (t) {
        return "Summarise these notes into short study points, then give me 3 questions to test myself:\n" + t;
      });
    }],
    ["AI helpers", "Essay planner", function (w) {
      helper(w, "Essay question", "e.g. Discuss the causes of inflation", function (t) {
        return "Help me plan this essay. Give an introduction idea, main headings with key points, and a conclusion idea. Do not write the full essay:\n" + t;
      });
    }],
    ["AI helpers", "Explain in my language", function (w) {
      helper(w, "Topic or sentence", "e.g. opportunity cost", function (t, lang) {
        return "Explain this in " + lang + ", keeping the key subject terms in English as well:\n" + t;
      }, ["Language", ["Tshivenda", "Xitsonga", "Sepedi", "Sesotho", "Setswana", "isiZulu", "isiXhosa", "siSwati", "isiNdebele", "Afrikaans"]]);
    }]
  ];

  /* line icons and the small grey line under each tool name */
  var ICONS = {
    clock: "M12 21a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM12 9v4l3 2M9 2h6",
    check: "M6 3h9l3 3v15H6zM9 11h6M9 15h4",
    calendar: "M4 5h16v16H4zM4 10h16M8 3v4M16 3v4",
    grid: "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z",
    pen: "M20 12v8H4V4h8M10 14l1-4 8-8 3 3-8 8z",
    bars: "M5 20v-7M12 20V4M19 20V10",
    target: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8z",
    calc: "M6 3h12v18H6zM9 7h6M9 12h.01M12 12h.01M15 12h.01M9 16h.01M12 16h.01M15 16h.01",
    trend: "M3 17l6-6 4 4 8-8M15 7h6v6",
    wallet: "M3 6h16v3h2v11H3zM16 14h.01",
    chat: "M4 4h16v12H9l-5 4z",
    globe: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"
  };
  function plural(n, word) { return n + " " + word + (n === 1 ? "" : "s"); }
  function saved(key) { var v = load(key, []); return Array.isArray(v) ? v : []; }
  var CARDS = {
    "Focus timer": ["clock", "25 minutes"],
    "To-do list": ["check", function () {
      var n = saved("todo").filter(function (x) { return !x.done; }).length;
      return n ? plural(n, "task") + " to do" : "Add a task";
    }],
    "Test dates": ["calendar", function () {
      var next = saved("dates").filter(function (x) { return daysUntil(x.date) >= 0; }).sort(function (a, b) { return a.date.localeCompare(b.date); })[0];
      return next ? "Next: " + new Date(next.date + "T00:00:00").toLocaleDateString("en-ZA", { day: "numeric", month: "short" }) : "Add a date";
    }],
    "Timetable": ["grid", function () { var n = saved("timetable").length; return n ? plural(n, "session") : "Plan your week"; }],
    "My notes": ["pen", function () { return String(load("notes", "") || "").trim() ? "Saved notes" : "Write it down"; }],
    "Marks tracker": ["bars", function () {
      var a = saved("marks");
      return a.length ? "Average " + Math.round(a.reduce(function (s, x) { return s + x.pct; }, 0) / a.length) + "%" : "Add a mark";
    }],
    "Exam mark needed": ["target", "For your goal"],
    "APS score": ["pen", "Work it out"],
    "VAT": ["calc", "Add or remove"],
    "Mark-up and margin": ["bars", "Profit on sales", "Mark-up"],
    "Break-even point": ["target", "Units to sell"],
    "Depreciation": ["trend", "Year by year"],
    "Financial ratios": ["calc", "Liquidity and profit"],
    "Price elasticity": ["trend", "Demand response"],
    "Percentage change": ["trend", "Up or down"],
    "Budget planner": ["wallet", function () { var n = saved("budget").length; return n ? plural(n, "item") : "Income and costs"; }],
    "Explain it simply": ["chat", "With an example"],
    "Summarise my notes": ["check", "Points and questions"],
    "Essay planner": ["pen", "Structure an answer"],
    "Explain in my language": ["globe", "10 languages"]
  };
  function svgIcon(d) {
    var NS = "http://www.w3.org/2000/svg", svg = document.createElementNS(NS, "svg"), p = document.createElementNS(NS, "path");
    svg.setAttribute("viewBox", "0 0 24 24"); svg.setAttribute("aria-hidden", "true"); p.setAttribute("d", d); svg.appendChild(p); return svg;
  }
  function card(t) {
    var info = CARDS[t[1]] || ["grid", ""], b = btn("", "mct-card", function () { t[2](screen(t[1])); });
    var sub = typeof info[1] === "function" ? info[1]() : info[1];
    b.appendChild(svgIcon(ICONS[info[0]]));
    var text = h("span", "mct-card-text");
    text.appendChild(h("strong", "", info[2] || t[1])); text.appendChild(h("small", "", sub));
    b.appendChild(text);
    return b;
  }

  /* ---------- the Tools screen ---------- */
  function stopTimer() { if (timerId) { clearInterval(timerId); timerId = 0; } }
  function screen(name) {
    stopTimer();
    body.textContent = ""; body.scrollTop = 0;
    title.textContent = name; back.hidden = name === "Tools";
    overlay.classList.toggle("is-home", name === "Tools");
    var w = h("div", "mct-wrap"); body.appendChild(w); return w;
  }
  function home() {
    var w = screen("Tools"), group = "", grid = null;
    TOOLS.forEach(function (t) {
      if (t[0] !== group) {
        group = t[0]; w.appendChild(h("h3", "", group));
        grid = h("div", "mct-grid"); w.appendChild(grid);
      }
      grid.appendChild(card(t));
    });
  }
  function open(name) {
    if (!overlay) {
      overlay = h("div", "mct");
      overlay.setAttribute("role", "dialog"); overlay.setAttribute("aria-modal", "true"); overlay.setAttribute("aria-label", "Tools");
      var head = h("div", "mct-head");
      back = btn("‹", "mct-ico", home); back.setAttribute("aria-label", "Back to all tools");
      title = h("h2");
      var x = btn("×", "mct-ico", close); x.setAttribute("aria-label", "Close tools");
      head.appendChild(back); head.appendChild(title); head.appendChild(x);
      body = h("div", "mct-body");
      overlay.appendChild(head); overlay.appendChild(body); document.body.appendChild(overlay);
    }
    var s = document.getElementById("sidebar"), o = document.getElementById("sidebarOverlay");
    if (s) s.classList.remove("open");
    if (o) o.classList.remove("show");
    overlay.hidden = false;
    home();
    TOOLS.forEach(function (t) { if (t[1] === name) t[2](screen(t[1])); });
  }
  function close() { stopTimer(); if (overlay) overlay.hidden = true; }

  function addMenu() {
    var calc = document.getElementById("calculatorButton");
    if (!calc || document.getElementById("toolsButton")) return;
    var b = btn("", "nav-item", function () { open(); }); b.id = "toolsButton";
    var NS = "http://www.w3.org/2000/svg", svg = document.createElementNS(NS, "svg"), p = document.createElementNS(NS, "path");
    svg.setAttribute("viewBox", "0 0 24 24"); svg.setAttribute("fill", "none");
    p.setAttribute("d", "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z");
    p.setAttribute("stroke", "currentColor"); p.setAttribute("stroke-width", "1.8"); p.setAttribute("stroke-linejoin", "round");
    svg.appendChild(p); b.appendChild(svg); b.appendChild(h("span", "", "Tools"));
    calc.parentNode.insertBefore(b, calc);
  }

  var style = document.createElement("style"); style.textContent = CSS; document.head.appendChild(style);
  addMenu();
  window.MCTools = { open: open, close: close };
})();
