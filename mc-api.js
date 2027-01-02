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
    box.innerHTML =
      '<form class="mc-card">' +
      '<img class="mc-logo" src="logo-192.webp" alt="">' +
      '<h3>Choose a new password</h3>' +
      '<p role="status">Use at least 8 characters.</p>' +
      '<input type="password" autocomplete="new-password" placeholder="New password" aria-label="New password">' +
      '<input type="password" autocomplete="new-password" placeholder="Type it again" aria-label="Type the new password again">' +
      '<button type="submit" class="mc-primary">Save password</button>' +
      '<button type="button" class="mc-skip">Not now</button>' +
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
    box.innerHTML =
      '<div class="mc-card">' +
      '<button type="button" id="mc-x" class="mc-close" aria-label="Close">&times;</button>' +
      '<img class="mc-logo" src="logo-192.webp" alt="">' +
      '<h3 id="mc-title"></h3>' +
      '<p id="mc-msg"></p>' +
      '<div id="mc-names">' +
      '<input id="mc-first" type="text" autocomplete="given-name" placeholder="Name" aria-label="Name">' +
      '<input id="mc-last" type="text" autocomplete="family-name" placeholder="Surname" aria-label="Surname">' +
      "</div>" +
      '<input id="mc-email" type="email" autocomplete="email" placeholder="Email" aria-label="Email">' +
      '<div class="mc-passrow">' +
      '<input id="mc-pass" type="password" autocomplete="current-password" placeholder="Password" aria-label="Password">' +
      '<button type="button" id="mc-eye" aria-label="Show password" aria-pressed="false"></button>' +
      "</div>" +
      '<button type="button" id="mc-forgot">Forgot password?</button>' +
      '<button type="button" id="mc-go" class="mc-primary"></button>' +
      '<div id="mc-social" hidden></div>' +
      '<button type="button" id="mc-switch"></button>' +
      "</div>";
    document.body.appendChild(box);

    function $(id) { return document.getElementById(id); }
    function val(id) { return $(id).value.trim(); }
    function say(text, ok) { $("mc-msg").textContent = text || ""; $("mc-msg").style.color = ok ? "#0a7a2f" : (text ? "#b42318" : "#555"); }
    function close() { var b = $("mc-login"); if (b) b.remove(); }

    function setMode(m, keepMessage) {
      mode = m;
      var signup = m === "signup";
      $("mc-title").textContent = signup ? "Create your account" : "Welcome back";
      $("mc-names").style.display = signup ? "block" : "none";
      $("mc-pass").setAttribute("autocomplete", signup ? "new-password" : "current-password");
      $("mc-pass").setAttribute("placeholder", signup ? "Password (min 8)" : "Password");
      $("mc-go").textContent = signup ? "Create account" : "Log in";
      var link = document.createElement("b");
      link.textContent = signup ? "Log in" : "Sign up";
      $("mc-switch").replaceChildren(signup ? "Already have an account? " : "New here? ", link);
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
    /* put the cursor in the first box on computers only; on phones it would throw the keyboard over the screen */
    if (window.matchMedia("(pointer: fine)").matches) setTimeout(function () { var f = mode === "signup" ? $("mc-first") : $("mc-email"); if (f) f.focus(); }, 50);
  }

  /* Google sign-in that returns straight to our own site, so Google's screen names mastercommerce.site
     instead of the Supabase project address. Needs https://mastercommerce.site/ listed under
     "Authorised redirect URIs" for this client in Google Cloud. Other addresses use the normal Supabase flow. */
  var GOOGLE_CLIENT_ID = "528332716926-rln158pilvreuqvmq853u77n0e67muto.apps.googleusercontent.com";
  var GOOGLE_HOME = "https://mastercommerce.site";
  var GOOGLE_KEY = "mc_google_signin";
  function randomHex() {
    return Array.from(crypto.getRandomValues(new Uint8Array(32)), function (b) { return b.toString(16).padStart(2, "0"); }).join("");
  }
  async function sha256Hex(text) {
    var digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
    return Array.from(new Uint8Array(digest), function (b) { return b.toString(16).padStart(2, "0"); }).join("");
  }
  async function startGoogle() {
    var nonce = randomHex(), state = randomHex();
    localStorage.setItem(GOOGLE_KEY, JSON.stringify({ nonce: nonce, state: state, at: Date.now() }));
    var query = new URLSearchParams({
      client_id: GOOGLE_CLIENT_ID, redirect_uri: GOOGLE_HOME + "/", response_type: "id_token",
      scope: "openid email profile", nonce: await sha256Hex(nonce), state: state, prompt: "select_account"
    });
    window.location.assign("https://accounts.google.com/o/oauth2/v2/auth?" + query.toString());
  }
  /* Back from Google: the answer is in the address after "#". Use it once, then clean the address. */
  (function finishGoogle() {
    var back = new URLSearchParams(window.location.hash.slice(1));
    if (!back.get("state") || !(back.get("id_token") || back.get("error"))) return;
    var saved = null;
    try { saved = JSON.parse(localStorage.getItem(GOOGLE_KEY)); localStorage.removeItem(GOOGLE_KEY); } catch (e) {}
    history.replaceState(null, "", window.location.pathname + window.location.search);
    var fresh = saved && saved.state === back.get("state") && Date.now() - saved.at < 600000;
    if (!fresh || !sb || !back.get("id_token")) {
      if (back.get("error") !== "access_denied") setTimeout(function () { toast("Google sign-in did not finish. Please try again.", "#111"); }, 0);
      return;
    }
    sb.auth.signInWithIdToken({ provider: "google", token: back.get("id_token"), nonce: saved.nonce }).then(function (r) {
      if (r.error) toast("Google sign-in did not finish. Please try again.", "#111");
      else window.location.reload();
    }).catch(function () { toast("Could not reach the server. Please try again.", "#111"); });
  })();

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
  /* Logos come straight from Google and Apple, so they are always the official artwork. */
  var PROVIDER_LOGOS = {
    google: "https://developers.google.com/static/identity/images/g-logo.png",
    apple: "https://appleid.cdn-apple.com/appleid/button/logo?color=black&border=false&size=32&scale=2"
  };
  function addSocialButtons(holder, say) {
    if (!sb || !holder) return;
    enabledProviders().then(function (on) {
      var list = [["google", "Google"], ["apple", "Apple"]].filter(function (p) { return on[p[0]] === true; });
      if (!list.length) return;
      var or = document.createElement("p");
      or.className = "mc-or";
      or.textContent = "or";
      holder.appendChild(or);
      list.forEach(function (p) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "mc-provider mc-" + p[0];
        var icon = document.createElement("img");
        icon.alt = "";
        icon.width = icon.height = 20;
        icon.onerror = function () { icon.remove(); };
        icon.src = PROVIDER_LOGOS[p[0]];
        var text = document.createElement("span");
        text.textContent = "Continue with " + p[1];
        b.append(icon, text);
        b.addEventListener("click", async function () {
          b.disabled = true;
          try {
            if (p[0] === "google" && window.location.origin === GOOGLE_HOME && window.crypto && crypto.subtle) { await startGoogle(); return; }
            var r = await sb.auth.signInWithOAuth({ provider: p[0], options: { redirectTo: window.location.origin + window.location.pathname } });
            if (r.error) { say(friendly(r.error)); b.disabled = false; }
          } catch (e) {
            say("Could not reach the server. Please try again.");
            b.disabled = false;
          }
        });
        holder.appendChild(b);
      });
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
    if (!res.ok) throw new Error(out.error || "Something went wrong on our side. Please try again in a moment.");
    return out.reply;
  }

  // Streaming version of ask(): onChunk(textSoFar) is called as words arrive, so the answer
  // appears straight away instead of after the whole reply is written.
  // opts: { effort: "low" | "medium" | "high" }   Returns { text, truncated }.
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
          effort: opts.effort === "medium" || opts.effort === "high" ? opts.effort : "low",
        }),
      });
    } catch (e) {
      throw new Error("Could not connect. Check your internet connection and try again.");
    }
    if (!res.ok) {
      var out = await res.json().catch(function () { return {}; });
      if (res.status === 401) showLogin(token ? "Your session expired. Please log in again." : "Please log in to use the AI tutor.");
      throw new Error(out.error || "Something went wrong on our side. Please try again in a moment.");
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

  // "Make a picture". Returns a data:image/jpeg URL.
  async function makePicture(prompt) {
    var token = await getToken();
    if (!token) { showLogin("Please log in to make pictures."); throw new Error("Please log in to make pictures."); }
    var res;
    try {
      res = await fetch("https://mastercommerce-backend.vercel.app/api/image", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: "Bearer " + token },
        body: JSON.stringify({ prompt: prompt }),
      });
    } catch (e) {
      throw new Error("Could not make the picture. Check your internet connection and try again.");
    }
    var out = await res.json().catch(function () { return {}; });
    if (res.status === 401) showLogin("Your session expired. Please log in again.");
    if (!res.ok || !/^data:image\/jpeg;base64,/.test(out.image || "")) throw new Error(out.error || "The picture could not be made. Please try again.");
    return out.image;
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
    makePicture: makePicture,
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
      /* Paystack can take a few seconds to confirm, so try again once before saying anything is wrong. */
      var verifyPayment = function () {
        return window.MC.premium.verify(premiumRef).catch(function () {
          return new Promise(function (r) { setTimeout(r, 5000); }).then(function () { return window.MC.premium.verify(premiumRef); });
        });
      };
      verifyPayment().then(function () {
        premiumParams.delete("premium"); premiumParams.delete("reference");
        var cleanUrl = window.location.pathname + (premiumParams.toString() ? "?" + premiumParams.toString() : "") + window.location.hash;
        history.replaceState({}, "", cleanUrl);
        window.dispatchEvent(new CustomEvent("mc-premium-updated"));
        toast("Premium is now active. Enjoy your upgraded allowance!");
      }).catch(function () { toast("We could not confirm a payment yet. If you paid, refresh this page in a minute. Do not pay again.", "#111"); });
    }
  } catch (e) {}

  // Tell the app when the learner is logged out (for example when the session expires).
  if (sb) {
    sb.auth.onAuthStateChange(function (event) {
      if (event === "SIGNED_OUT") window.dispatchEvent(new CustomEvent("mc-auth-changed"));
    });
  }

  /* ---------- coming back from the confirmation email ---------- */
  function toast(text, color) {
    var d = document.createElement("div");
    d.textContent = text;
    d.setAttribute("role", "status");
    d.style.cssText = "position:fixed;left:50%;top:16px;transform:translateX(-50%);z-index:99999;max-width:90%;" +
      "background:" + (color || "#16a34a") + ";color:#fff;padding:12px 18px;border-radius:12px;font:600 15px system-ui,sans-serif;" +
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
