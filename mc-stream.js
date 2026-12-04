/* Mastercommerce streaming client.
   Load it AFTER mc-api.js and BEFORE script.js. It adds window.MC.askStream(), which shows the
   answer word by word instead of waiting for the whole thing. If anything is missing it quietly
   falls back to the old window.MC.ask(), so nothing breaks. */
(function () {
  "use strict";

  /* If this website is hosted on a DIFFERENT address from the Vercel backend, put the backend
     address here, e.g. "https://mastercommerce-backend.vercel.app". Leave empty if both are on one site. */
  var API_BASE = "";

  var MC = (window.MC = window.MC || {});
  var broken = false; /* set after the streaming route failed to load, so we stop trying */

  function endpoint() {
    var base = String(MC.apiBase || window.MC_API_BASE || API_BASE || "").replace(/\/+$/, "");
    return base + "/api/chat";
  }

  /* Gets the learner's login token: from mc-api.js if it offers one, else from the saved Supabase session. */
  async function getToken() {
    var names = ["getToken", "token", "accessToken", "getAccessToken"];
    for (var i = 0; i < names.length; i++) {
      var f = MC[names[i]];
      if (typeof f === "function") {
        try { var t = await f.call(MC); if (t) return String(t); } catch (e) { /* try the next way */ }
      }
    }
    try {
      for (var k = 0; k < localStorage.length; k++) {
        var key = localStorage.key(k);
        if (/^sb-.+-auth-token$/.test(key)) {
          var s = JSON.parse(localStorage.getItem(key) || "null");
          s = s && (s.currentSession || s);
          if (s && s.access_token && (!s.expires_at || s.expires_at * 1000 > Date.now() + 15000)) return s.access_token;
        }
      }
    } catch (e) { /* storage blocked */ }
    return "";
  }

  function fail(message, status) {
    var e = new Error(message);
    e.status = status;
    return e;
  }

  /* messages: [{role:"user"|"assistant", content}], onChunk(textSoFar) is called as words arrive.
     Returns { text, truncated }. opts: { effort: "low"|"medium", signal } */
  MC.askStream = async function (messages, attachments, system, onChunk, opts) {
    opts = opts || {};
    var token = broken ? "" : await getToken();
    if (!token) return legacy(messages, attachments, system, onChunk);

    var res;
    try {
      res = await fetch(endpoint(), {
        method: "POST",
        signal: opts.signal,
        headers: { "Content-Type": "application/json", Authorization: "Bearer " + token },
        body: JSON.stringify({ messages: messages, attachments: attachments || [], system: system, stream: true, effort: opts.effort || "low" })
      });
    } catch (e) {
      if (e && e.name === "AbortError") throw e;
      broken = true; /* wrong address or offline: use the old route */
      return legacy(messages, attachments, system, onChunk);
    }

    if (res.status === 404 || res.status === 405) { broken = true; return legacy(messages, attachments, system, onChunk); }
    if (!res.ok) {
      var msg = "";
      try { msg = (await res.json()).error || ""; } catch (e) { /* not JSON */ }
      if (res.status === 401 && MC.showLogin) MC.showLogin("Please log in to continue.", "login");
      throw fail(msg || "The AI service had a problem. Try again.", res.status);
    }

    var reader = res.body.getReader();
    var decoder = new TextDecoder();
    var full = "";
    while (true) {
      var step = await reader.read();
      if (step.done) break;
      full += decoder.decode(step.value, { stream: true });
      var cut = full.indexOf("\u0000");
      if (onChunk) onChunk(cut >= 0 ? full.slice(0, cut) : full);
    }
    full += decoder.decode();

    var marker = full.indexOf("\u0000");
    var text = marker >= 0 ? full.slice(0, marker) : full;
    var tail = marker >= 0 ? full.slice(marker + 1) : "";
    if (tail.indexOf("ERR:") === 0) {
      if (!text.trim()) throw fail(tail.slice(4) || "Something went wrong.");
      return { text: text, truncated: true };
    }
    return { text: text, truncated: tail.indexOf("WARN:truncated") === 0 };
  };

  async function legacy(messages, attachments, system, onChunk) {
    if (!MC.ask) throw fail("The chat service did not load. Please refresh the page.");
    var reply = await MC.ask(messages, attachments || [], system);
    if (onChunk) onChunk(reply);
    return { text: reply, truncated: false };
  }
})();
