/* Mastercommerce: login + backend connection.
   Needs this line in index.html BEFORE this file:
   <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
*/
(function () {
  // ===== 1. EDIT THESE THREE LINES =====
  var SUPABASE_URL = "https://rxqxkwqyozwiilqgkclo.supabase.co";
  var SUPABASE_KEY = "sb_publishable_550b8A26U_FuaqjzF-ONhQ_BVgTq7SR"; // public key, safe in the page
  var API_URL = "https://mastercommerce-backend.vercel.app/api/chat";
  // =====================================

  var FREE_QUESTIONS = 3;          // guests get this many answers before sign-in is required
  var GUEST_KEY = "mc_guest_questions";

  // Did the learner just arrive from the link in the confirmation email? (Supabase clears the address, so read it first.)
  var cameFromEmail = /[#&?]type=(signup|email|invite)/.test(window.location.hash + window.location.search);
  var emailLinkError = ((window.location.hash + window.location.search).match(/error_description=([^&]+)/) || [])[1] || "";

  // Same for the password reset link: without a box to type a new password the link would only log them in.
  var cameToReset = /[#&?]type=recovery/.test(window.location.hash + window.location.search);

  var sb = null;
  try { sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY); } catch (e) { sb = null; }

  function showNewPassword() {
    if (document.getElementById("mc-newpass")) return;
    var old = document.getElementById("mc-login");
    if (old) old.remove();
    var box = document.createElement("div");
    box.id = "mc-newpass";
    box.className = "mc-auth";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-label", "Choose a new password");
    box.style.cssText = "position:fixed;top:0;left:0;right:0;bottom:0;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;z-index:2147483000;padding:16px;font-family:Inter,-apple-system,BlinkMacSystemFont,Segoe UI,Arial,sans-serif;overflow:auto";
    var field = "width:100%;padding:11px;margin-bottom:10px;box-sizing:border-box;font-size:16px;border:1px solid #bbb;border-radius:8px;background:#fff;color:#111";
    box.innerHTML =
      '<form style="background:#fff;color:#111;border-radius:14px;padding:22px;width:100%;max-width:360px;margin:auto">' +
      '<h3 style="margin:0 0 6px;font-size:20px">Choose a new password</h3>' +
      '<p role="status" style="margin:0 0 14px;font-size:14px;color:#555;line-height:1.4">Use at least 8 characters.</p>' +
      '<input type="password" autocomplete="new-password" placeholder="New password" aria-label="New password" style="' + field + '">' +
      '<input type="password" autocomplete="new-password" placeholder="Type it again" aria-label="Type the new password again" style="' + field + '">' +
      '<button type="submit" style="width:100%;padding:12px;margin-bottom:6px;font-size:16px;font-weight:600;border:0;border-radius:8px;background:#111111;color:#fff;cursor:pointer">Save password</button>' +
      '<button type="button" style="width:100%;padding:6px;font-size:13px;background:none;border:none;color:#666;cursor:pointer">Not now</button>' +
      "</form>";
    document.body.appendChild(box);
    var form = box.querySelector("form"), msg = box.querySelector("p"), inputs = box.querySelectorAll("input");
    var save = box.querySelector("button[type=submit]"), skip = box.querySelector("button[type=button]");
    function say(text, color) { msg.textContent = text; msg.style.color = color || "#b42318"; }
    skip.addEventListener("click", function () { box.remove(); });
    form.addEventListener("submit", async function (ev) {
      ev.preventDefault();
      var a = inputs[0].value, b = inputs[1].value;
      if (a.length < 8) { say("Your password must be at least 8 characters."); return; }
      if (a !== b) { say("The two passwords do not match."); return; }
      save.disabled = true;
      try {
        var r = await sb.auth.updateUser({ password: a });
        if (r.error) { say(friendly(r.error)); return; }
        say("Your password is changed. You are logged in.", "#0a7a2f");
        inputs[0].hidden = inputs[1].hidden = save.hidden = true;
        inputs[0].style.display = inputs[1].style.display = save.style.display = "none";
        skip.textContent = "Continue";
      } catch (e) {
        say("Could not reach the server. Please try again.");
      } finally {
        save.disabled = false;
      }
    });
    setTimeout(function () { inputs[0].focus(); }, 50);
  }

  if (sb && cameToReset) {
    // getSession waits until the client has read the link; no session means the link was old or used.
    sb.auth.getSession().then(function (r) {
      if (r.data && r.data.session) {
        if (document.body) showNewPassword(); else document.addEventListener("DOMContentLoaded", showNewPassword);
      }
    });
  }

  /* ---------- guest counter ---------- */
  var guestMemory = 0;
  function guestUsed() {
    var stored = 0;
    try { stored = parseInt(localStorage.getItem(GUEST_KEY) || "0", 10) || 0; } catch (e) {}
    return Math.max(stored, guestMemory);
  }
  function guestUse() {
    guestMemory = guestUsed() + 1;
    try { localStorage.setItem(GUEST_KEY, String(guestMemory)); } catch (e) {}
  }
  function guestLeft() { return Math.max(0, FREE_QUESTIONS - guestUsed()); }

  /* ---------- login / create account box ---------- */
  function friendly(err) {
    var m = String((err && err.message) || err || "Something went wrong.");
    if (/invalid login/i.test(m)) return "Wrong email or password. Please try again.";
    if (/not confirmed/i.test(m)) return "Please confirm your email first. Check your inbox and spam folder.";
    if (/rate limit|too many/i.test(m)) return "Too many attempts. Please wait a few minutes and try again.";
    if (/already registered|already been registered/i.test(m)) return "This email already has an account. Please log in.";
    if (/signups? (are )?disabled|not allowed/i.test(m)) return "New sign-ups are switched off right now. Please contact PD | Web & App Development.";
    return m;
  }

  function showLogin(message, startMode) {
    var existing = document.getElementById("mc-login");
    if (existing) {
      var em = document.getElementById("mc-msg");
      if (em && message) { em.textContent = message; em.style.color = "#555"; }
      return;
    }
    var mode = startMode === "signup" ? "signup" : "login";
    var box = document.createElement("div");
    box.id = "mc-login";
    box.className = "mc-auth";
    box.style.cssText =
      "position:fixed;top:0;left:0;right:0;bottom:0;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;z-index:2147483000;padding:16px;font-family:Inter,-apple-system,BlinkMacSystemFont,Segoe UI,Arial,sans-serif;overflow:auto";
    var field = "width:100%;padding:11px;margin-bottom:10px;box-sizing:border-box;font-size:16px;border:1px solid #bbb;border-radius:8px;background:#fff;color:#111";
    box.innerHTML =
      '<div style="background:#fff;color:#111;border-radius:14px;padding:22px;width:100%;max-width:360px;margin:auto">' +
      '<h3 id="mc-title" style="margin:0 0 6px;font-size:20px"></h3>' +
      '<p id="mc-msg" style="margin:0 0 14px;font-size:14px;color:#555;line-height:1.4"></p>' +
      '<div id="mc-social" hidden></div>' +
      '<div id="mc-names">' +
      '<input id="mc-first" type="text" autocomplete="given-name" placeholder="Name" style="' + field + '">' +
      '<input id="mc-last" type="text" autocomplete="family-name" placeholder="Surname" style="' + field + '">' +
      "</div>" +
      '<input id="mc-email" type="email" autocomplete="email" placeholder="Email" style="' + field + '">' +
      '<div style="position:relative;margin-bottom:14px">' +
      '<input id="mc-pass" type="password" autocomplete="current-password" placeholder="Password" style="' + field + 'margin-bottom:0;padding-right:46px">' +
      '<button type="button" id="mc-eye" aria-label="Show password" aria-pressed="false" style="position:absolute;top:0;right:0;width:44px;height:100%;display:flex;align-items:center;justify-content:center;background:none;border:0;padding:0;cursor:pointer;color:#555"></button>' +
      "</div>" +
      '<button type="button" id="mc-go" style="width:100%;padding:12px;margin-bottom:10px;font-size:16px;font-weight:600;border:0;border-radius:8px;background:#111111;color:#fff;cursor:pointer"></button>' +
      '<button type="button" id="mc-switch" style="width:100%;padding:8px;font-size:14px;background:none;border:none;color:#111111;cursor:pointer"></button>' +
      '<button type="button" id="mc-forgot" style="width:100%;padding:6px;font-size:13px;background:none;border:none;color:#666;cursor:pointer">Forgot password?</button>' +
      '<button type="button" id="mc-x" style="width:100%;padding:6px;font-size:13px;background:none;border:none;color:#666;cursor:pointer">Not now</button>' +
      "</div>";
    document.body.appendChild(box);

    function $(id) { return document.getElementById(id); }
    function val(id) { return $(id).value.trim(); }
    function say(text, ok) { $("mc-msg").textContent = text || ""; $("mc-msg").style.color = ok ? "#0a7a2f" : (text ? "#b42318" : "#555"); }
    function close() { var b = $("mc-login"); if (b) b.remove(); }

    function setMode(m, keepMessage) {
      mode = m;
      var signup = m === "signup";
      $("mc-title").textContent = signup ? "Create your free account" : "Log in to continue";
      $("mc-names").style.display = signup ? "block" : "none";
      $("mc-pass").setAttribute("autocomplete", signup ? "new-password" : "current-password");
      $("mc-pass").setAttribute("placeholder", signup ? "Password (min 8 characters)" : "Password");
      $("mc-go").textContent = signup ? "Create account" : "Log in";
      $("mc-switch").textContent = signup ? "Already have an account? Log in" : "New here? Create a free account";
      $("mc-forgot").style.display = signup ? "none" : "block";
      if (!keepMessage) say(message && !signup ? message : "", false);
      if (!keepMessage && message) { $("mc-msg").style.color = "#555"; }
    }
    setMode(mode);
    addSocialButtons($("mc-social"), say);
    if (message) { $("mc-msg").textContent = message; $("mc-msg").style.color = "#555"; }

    function busy(on) {
      $("mc-go").disabled = on;
      $("mc-go").style.opacity = on ? ".6" : "1";
      $("mc-go").textContent = on ? "Please wait..." : (mode === "signup" ? "Create account" : "Log in");
    }

    async function submit() {
      if (!sb) { say("The login service did not load. Please refresh the page and try again."); return; }
      var email = val("mc-email"), pass = $("mc-pass").value;
      var first = val("mc-first"), last = val("mc-last");
      if (mode === "signup") {
        if (!first) { say("Please enter your name."); return; }
        if (!last) { say("Please enter your surname."); return; }
      }
      if (!email || email.indexOf("@") < 1) { say("Please enter a valid email address."); return; }
      if (!pass) { say("Please enter your password."); return; }
      if (mode === "signup" && pass.length < 8) { say("Your password must be at least 8 characters."); return; }
      say("");
      busy(true);
      try {
        if (mode === "login") {
          var r = await sb.auth.signInWithPassword({ email: email, password: pass });
          if (r.error) { say(friendly(r.error)); return; }
          close();
          window.dispatchEvent(new CustomEvent("mc-auth-changed"));
        } else {
          var s = await sb.auth.signUp({
            email: email,
            password: pass,
            options: { emailRedirectTo: window.location.origin + window.location.pathname, data: { first_name: first, last_name: last, full_name: first + " " + last } }
          });
          if (s.error) { say(friendly(s.error)); return; }
          var user = s.data && s.data.user;
          if (user && user.identities && user.identities.length === 0) {
            setMode("login", true);
            say("This email already has an account. Please log in.");
            return;
          }
          if (s.data && s.data.session) {
            close();
            window.dispatchEvent(new CustomEvent("mc-auth-changed"));
            return;
          }
          setMode("login", true);
          say("Account created, " + first + "! We sent a confirmation link to " + email + ". Open it (check spam too), then come back and log in.", true);
        }
      } catch (e) {
        say("Could not reach the server. Check your internet connection and try again.");
      } finally {
        busy(false);
      }
    }

    /* show / hide password (the eye) */
    var EYE = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
    var EYE_OFF = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3l18 18"/><path d="M10.6 5.1A10.7 10.7 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.5 6.6A17 17 0 0 0 2 12s3.6 7 10 7a10.5 10.5 0 0 0 4.2-.9"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>';
    $("mc-eye").innerHTML = EYE;
    $("mc-eye").addEventListener("click", function () {
      var input = $("mc-pass"), show = input.type === "password";
      input.type = show ? "text" : "password";
      $("mc-eye").innerHTML = show ? EYE_OFF : EYE;
      $("mc-eye").setAttribute("aria-label", show ? "Hide password" : "Show password");
      $("mc-eye").setAttribute("aria-pressed", show ? "true" : "false");
    });

    $("mc-go").addEventListener("click", submit);
    $("mc-switch").addEventListener("click", function () { setMode(mode === "signup" ? "login" : "signup"); });
    $("mc-x").addEventListener("click", close);
    $("mc-forgot").addEventListener("click", async function () {
      var email = val("mc-email");
      if (!email || email.indexOf("@") < 1) { say("Type your email above first, then tap Forgot password."); return; }
      if (!sb) { say("The login service did not load. Please refresh the page."); return; }
      try {
        var r = await sb.auth.resetPasswordForEmail(email, { redirectTo: window.location.origin });
        if (r.error) say(friendly(r.error)); else say("We sent a password reset link to " + email + ".", true);
      } catch (e) { say("Could not reach the server. Please try again."); }
    });
    box.addEventListener("keydown", function (ev) { if (ev.key === "Enter") { ev.preventDefault(); submit(); } });
    setTimeout(function () { var f = mode === "signup" ? $("mc-first") : $("mc-email"); if (f) f.focus(); }, 50);
  }

  /* "Continue with Google / Apple". A button only appears once that provider is switched on in Supabase,
     so learners never tap one that leads to an error page. */
  var providersAsked = null;
  function enabledProviders() {
    if (!providersAsked) {
      providersAsked = fetch(SUPABASE_URL + "/auth/v1/settings", { headers: { apikey: SUPABASE_KEY } })
        .then(function (r) { if (!r.ok) throw new Error("settings"); return r.json(); })
        .then(function (s) { return (s && s.external) || {}; })
        .catch(function () { providersAsked = null; return {}; });
    }
    return providersAsked;
  }
  function addSocialButtons(holder, say) {
    if (!sb || !holder) return;
    enabledProviders().then(function (on) {
      var list = [["google", "Google"], ["apple", "Apple"]].filter(function (p) { return on[p[0]] === true; });
      if (!list.length) return;
      list.forEach(function (p) {
        var b = document.createElement("button");
        b.type = "button";
        b.textContent = "Continue with " + p[1];
        b.style.cssText = "width:100%;padding:12px;margin-bottom:10px;font-size:16px;font-weight:600;border-radius:8px;cursor:pointer;" +
          (p[0] === "apple" ? "background:#000;color:#fff;border:1px solid #000" : "background:#fff;color:#1f1f1f;border:1px solid #747775");
        b.addEventListener("click", async function () {
          b.disabled = true;
          try {
            var r = await sb.auth.signInWithOAuth({ provider: p[0], options: { redirectTo: window.location.origin + window.location.pathname } });
            if (r.error) { say(friendly(r.error)); b.disabled = false; }
          } catch (e) {
            say("Could not reach the server. Please try again.");
            b.disabled = false;
          }
        });
        holder.appendChild(b);
      });
      var or = document.createElement("p");
      or.textContent = "or use your email";
      or.style.cssText = "margin:2px 0 12px;text-align:center;font-size:13px;color:#666";
      holder.appendChild(or);
      holder.hidden = false;
    });
  }

  async function getToken() {
    if (!sb) return null;
    var r = await sb.auth.getSession();
    return r.data && r.data.session ? r.data.session.access_token : null;
  }

  // messages: [{ role: "user" | "assistant", content: "text" }, ...]  (last one must be "user")
  // attachments (optional): [{ mimeType: "image/png", data: "<base64>" }]
  async function ask(messages, attachments, system, documents) {
    var token = await getToken();
    if (!token) {
      showLogin("Please log in to use the full AI tutor.");
      throw new Error("Please log in.");
    }
    var res = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + token },
      body: JSON.stringify({ messages: messages, attachments: attachments || [], documents: documents || undefined, system: system || undefined }),
    });
    var out = await res.json().catch(function () { return {}; });
    if (res.status === 401) { showLogin("Your session expired. Please log in again."); }
    if (!res.ok) throw new Error(out.error || "Request failed");
    return out.reply;
  }

  // Streaming version of ask(): onChunk(textSoFar) is called as words arrive, so the answer
  // appears straight away instead of after the whole reply is written.
  // opts: { effort: "low" | "medium" }   Returns { text, truncated }.
  async function askStream(messages, attachments, system, onChunk, opts) {
    opts = opts || {};
    var token = await getToken();
    if (!token && !opts.guest) {
      showLogin("Please log in to use the full AI tutor.");
      throw new Error("Please log in.");
    }
    var headers = { "Content-Type": "application/json" };
    if (token) headers.Authorization = "Bearer " + token;
    var res;
    try {
      res = await fetch(API_URL, {
        method: "POST",
        headers: headers,
        body: JSON.stringify({
          guest: token ? undefined : true,
          messages: messages,
          attachments: attachments || [],
          documents: opts.documents && opts.documents.length ? opts.documents : undefined,
          system: system || undefined,
          stream: true,
          effort: opts.effort === "medium" ? "medium" : "low",
        }),
      });
    } catch (e) {
      throw new Error("Could not connect. Check your internet connection and try again.");
    }
    if (!res.ok) {
      var out = await res.json().catch(function () { return {}; });
      if (res.status === 401) showLogin(token ? "Your session expired. Please log in again." : "Please log in to use the AI tutor.");
      throw new Error(out.error || "Request failed");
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

    // The server ends the stream with \u0000ERR:... or \u0000WARN:truncated when something went wrong.
    var marker = full.indexOf("\u0000");
    var text = marker >= 0 ? full.slice(0, marker) : full;
    var tail = marker >= 0 ? full.slice(marker + 1) : "";
    if (tail.indexOf("ERR:") === 0) {
      if (!text.trim()) throw new Error(tail.slice(4) || "Something went wrong.");
      return { text: text, truncated: true };
    }
    return { text: text, truncated: tail.indexOf("WARN:truncated") === 0 };
  }

  // Turns a chosen file (from <input type="file">) into an attachment.
  function fileToAttachment(file) {
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onload = function () {
        resolve({ mimeType: file.type, data: String(reader.result).split(",")[1] });
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  // Who is logged in: used for the greeting and for saving chat history.
  async function getUser() {
    if (!sb) return null;
    try {
      var r = await sb.auth.getSession();
      var u = r && r.data && r.data.session && r.data.session.user;
      if (!u) return null;
      var m = u.user_metadata || {};
      var full = String(m.full_name || m.name || "").trim();
      var first = String(m.first_name || full.split(" ")[0] || "").trim();
      var photo = String(m.avatar_url || m.picture || "");
      if (!/^https:\/\//i.test(photo)) photo = "";
      return { id: u.id, email: u.email || "", firstName: first, fullName: full, avatarUrl: photo };
    } catch (e) {
      return null;
    }
  }

  async function premiumRequest(path, method, payload) {
    var token = await getToken();
    if (!token) { showLogin("Please log in to manage Premium."); throw new Error("Please log in."); }
    var response = await fetch("https://mastercommerce-backend.vercel.app/api/" + path, {
      method: method || "GET", headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
      body: payload ? JSON.stringify(payload) : undefined,
    });
    var data = await response.json().catch(function () { return {}; });
    if (!response.ok) throw new Error(data.error || "Premium request failed.");
    return data;
  }

  window.MC = {
    client: sb,
    user: getUser,
    ask: ask,
    askStream: askStream,
    showLogin: showLogin,
    logOut: function () { return sb ? sb.auth.signOut() : Promise.resolve(); },
    fileToAttachment: fileToAttachment,
    isLoggedIn: async function () { return !!(await getToken()); },
    premium: {
      status: function () { return premiumRequest("premium-status", "GET"); },
      checkout: async function (plan) {
        var result = await premiumRequest("premium-checkout", "POST", { plan: plan });
        if (!result.authorization_url) throw new Error("Paystack did not return a checkout link.");
        window.location.href = result.authorization_url;
        return result;
      },
      verify: function (reference) { return premiumRequest("premium-verify", "POST", { reference: reference }); },
      cancel: function () { return premiumRequest("premium-cancel", "POST", {}); },
      admin: async function (action, values, code) {
        var token = await getToken();
        if (!token) throw new Error("Please log in.");
        var response = await fetch("https://mastercommerce-backend.vercel.app/api/premium-admin", { method: "POST", headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" }, body: JSON.stringify({ action: action, values: values || {}, p_code: code || "" }) });
        var data = await response.json().catch(function () { return {}; });
        if (!response.ok) throw new Error(data.error || "Owner access required.");
        return data.data;
      }
    },
    guest: { free: FREE_QUESTIONS, used: guestUsed, left: guestLeft, use: guestUse },
  };

  // Verify Paystack's return reference with the backend; never trust the browser redirect alone.
  try {
    var premiumParams = new URLSearchParams(window.location.search);
    var premiumRef = premiumParams.get("reference");
    if (premiumParams.get("premium") === "verify" && premiumRef) {
      window.MC.premium.verify(premiumRef).then(function () {
        premiumParams.delete("premium"); premiumParams.delete("reference");
        var cleanUrl = window.location.pathname + (premiumParams.toString() ? "?" + premiumParams.toString() : "") + window.location.hash;
        history.replaceState({}, "", cleanUrl);
        window.dispatchEvent(new CustomEvent("mc-premium-updated"));
        toast("Premium is now active. Enjoy your upgraded allowance!");
      }).catch(function (e) { toast("Payment verification is pending. Please refresh in a moment."); });
    }
  } catch (e) {}

  // Tell the app when the learner is logged out (for example when the session expires).
  if (sb) {
    sb.auth.onAuthStateChange(function (event) {
      if (event === "SIGNED_OUT") window.dispatchEvent(new CustomEvent("mc-auth-changed"));
    });
  }

  /* ---------- coming back from the confirmation email ---------- */
  function toast(text) {
    var d = document.createElement("div");
    d.textContent = text;
    d.setAttribute("role", "status");
    d.style.cssText = "position:fixed;left:50%;top:16px;transform:translateX(-50%);z-index:99999;max-width:90%;" +
      "background:#16a34a;color:#fff;padding:12px 18px;border-radius:12px;font:600 15px system-ui,sans-serif;" +
      "box-shadow:0 6px 20px rgba(0,0,0,.25);text-align:center";
    document.body.appendChild(d);
    setTimeout(function () { d.remove(); }, 6000);
  }

  function cleanAddress() {
    try { window.history.replaceState(null, "", window.location.pathname); } catch (e) {}
  }

  if (sb && cameFromEmail) {
    var welcomed = false;
    sb.auth.onAuthStateChange(function (event, session) {
      if (welcomed || !session || (event !== "SIGNED_IN" && event !== "INITIAL_SESSION")) return;
      welcomed = true;
      cleanAddress();
      toast("Email confirmed. Welcome to Mastercommerce!");
      window.dispatchEvent(new CustomEvent("mc-auth-changed"));
    });
  }

  if (emailLinkError) {
    cleanAddress();
    setTimeout(function () {
      showLogin("Sign-in did not finish. Please try again. If you used a link from an email, it may have expired or already been used.", "login");
    }, 400);
  }
})();
