/* =========================================================
   Mastercommerce - copy-web.js
   Copies your website files into a folder called "www".
   The mobile app reads its pages from "www".

   - It only COPIES. Your original files are never changed.
   - It only deletes and rebuilds the "www" folder, which is
     a generated copy (it is safe to rebuild at any time).
   - Run it with:  node copy-web.js
   ========================================================= */

const fs = require("fs");
const path = require("path");

const root = __dirname;
const out = path.join(root, "www");

/* Files the app needs. If one is missing the script stops. */
const files = [
  "index.html",
  "style.css",
  "script.js",
  "business.js",
  "mc-api.js",
  "community.js",
  "community.css",
  "menu.js",
  "mc-screens.js",
  "mc-levels.js",
  "mc-screens.css",
  "menu.css",
  "inbox.js",
  "inbox.css",
  "mc-hub.js",
  "mc-practice.js",
  "mc-tools.js",
  "mc-themes.js",
  "logo-192.webp",
  "whatsapp-promo.js",
  "whatsapp-promo.css",
  "mc-install.js",
  "mc-install.css",
  "mc-clean.js",
  "mc-clean.css",
  "privacy.html",
  "terms.html",
  "manifest.json",
  "icon.PNG"
];

/* Optional folders, copied only if they exist (for example "libs"). */
const optionalFolders = ["libs"];

const missing = files.filter(f => !fs.existsSync(path.join(root, f)));
if (missing.length) {
  console.error("\nStopped. These files were not found next to this script:");
  missing.forEach(f => console.error("  - " + f));
  console.error("\nNothing was copied. Put copy-web.js in the same folder as index.html and try again.\n");
  process.exit(1);
}

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });

files.forEach(f => {
  fs.copyFileSync(path.join(root, f), path.join(out, f));
  console.log("Copied " + f);
});

optionalFolders.forEach(d => {
  const from = path.join(root, d);
  if (fs.existsSync(from)) {
    fs.cpSync(from, path.join(out, d), { recursive: true });
    console.log("Copied folder " + d + "/");
  }
});

/* App-only changes, made to the copy in www, never to your website. */
function patch(file, from, to) {
  const p = path.join(out, file);
  const text = fs.readFileSync(p, "utf8");
  if (!text.includes(from)) throw new Error("Could not find in " + file + ": " + from);
  fs.writeFileSync(p, text.split(from).join(to));
}
/* Bundle Supabase inside the app instead of loading it from the internet. */
fs.copyFileSync(path.join(root, "node_modules/@supabase/supabase-js/dist/umd/supabase.js"), path.join(out, "supabase.js"));
patch("index.html", "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4", "supabase.js");
/* Email links must open the real website, not the app's internal address. */
patch("mc-api.js", "window.location.origin + window.location.pathname", '"https://mastercommerce.site/"');
patch("mc-api.js", "redirectTo: window.location.origin", 'redirectTo: "https://mastercommerce.site/"');

console.log("\nDone. The app copy of your website is now in the \"www\" folder.\n");
