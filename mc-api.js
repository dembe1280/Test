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

  var sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

  function showLogin(message) {
    if (document.getElementById("mc-login")) return;
    var box = document.createElement("div");
    box.id = "mc-login";
    box.style.cssText =
      "position:fixed;inset:0;background:rgba(0,0,0,.5);display:flex;align-items:center;justify-content:center;z-index:99999;padding:16px;font-family:sans-serif";
    box.innerHTML =
      '<div style="background:#fff;color:#111;border-radius:12px;padding:20px;width:100%;max-width:340px">' +
      '<h3 style="margin:0 0 6px">Log in to continue</h3>' +
      '<p id="mc-msg" style="margin:0 0 12px;font-size:14px;color:#555"></p>' +
      '<input id="mc-email" type="email" placeholder="Email" style="width:100%;padding:10px;margin-bottom:8px;box-sizing:border-box;font-size:16px">' +
      '<input id="mc-pass" type="password" placeholder="Password (min 6 characters)" style="width:100%;padding:10px;margin-bottom:12px;box-sizing:border-box;font-size:16px">' +
      '<button id="mc-in" style="width:100%;padding:10px;margin-bottom:8px;font-size:16px">Log in</button>' +
      '<button id="mc-up" style="width:100%;padding:10px;margin-bottom:8px;font-size:16px">Create account</button>' +
      '<button id="mc-x" style="width:100%;padding:8px;font-size:14px;background:none;border:none;color:#666">Cancel</button>' +
      "</div>";
    document.body.appendChild(box);

    var msg = document.getElementById("mc-msg");
    msg.textContent = message || "";
    function val(id) { return document.getElementById(id).value.trim(); }

    document.getElementById("mc-in").onclick = async function () {
      var r = await sb.auth.signInWithPassword({ email: val("mc-email"), password: val("mc-pass") });
      if (r.error) { msg.textContent = r.error.message; return; }
      box.remove();
    };
    document.getElementById("mc-up").onclick = async function () {
      var r = await sb.auth.signUp({ email: val("mc-email"), password: val("mc-pass") });
      msg.textContent = r.error
        ? r.error.message
        : "Account created. Check your email to confirm, then log in.";
    };
    document.getElementById("mc-x").onclick = function () { box.remove(); };
  }

  async function getToken() {
    var r = await sb.auth.getSession();
    return r.data && r.data.session ? r.data.session.access_token : null;
  }

  // messages: [{ role: "user" | "assistant", content: "text" }, ...]  (last one must be "user")
  // attachments (optional): [{ mimeType: "image/png", data: "<base64>" }]
  async function ask(messages, attachments, system) {
    var token = await getToken();
    if (!token) {
      showLogin("Please log in to use the chat.");
      throw new Error("Please log in.");
    }
    var res = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + token },
      body: JSON.stringify({ messages: messages, attachments: attachments || [], system: system || undefined }),
    });
    var out = await res.json().catch(function () { return {}; });
    if (res.status === 401) { showLogin("Your session expired. Please log in again."); }
    if (!res.ok) throw new Error(out.error || "Request failed");
    return out.reply;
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

  window.MC = {
    ask: ask,
    showLogin: showLogin,
    logOut: function () { return sb.auth.signOut(); },
    fileToAttachment: fileToAttachment,
    isLoggedIn: async function () { return !!(await getToken()); },
  };
})();
