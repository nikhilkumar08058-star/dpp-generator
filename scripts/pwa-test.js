// Install app (PWA) jaanch: manifest, icon, offline niyam, Install button.
const fs = require("fs");
const assert = require("assert");

const manifest = JSON.parse(fs.readFileSync("public/manifest.webmanifest", "utf8"));
assert.strictEqual(manifest.name, "Study Point DPP");
assert.strictEqual(manifest.short_name, "Study Point DPP");
assert.strictEqual(manifest.display, "standalone");
assert.strictEqual(manifest.start_url, "/");
assert.strictEqual(manifest.scope, "/");
const sizes = manifest.icons.map((i) => `${i.sizes}:${i.purpose}:${i.type}`);
assert.ok(sizes.includes("192x192:any:image/png"), sizes.join(","));
assert.ok(sizes.includes("512x512:any:image/png"), sizes.join(","));
assert.ok(sizes.includes("512x512:maskable:image/png"), sizes.join(","));

const sw = fs.readFileSync("public/sw.js", "utf8");
assert.ok(sw.includes('url.pathname.startsWith("/api/")'), "api cache nahi hona chahiye");
assert.ok(sw.includes('event.request.mode === "navigate"'), "page network-first");
assert.ok(sw.includes("caches.match"), "offline fallback");

const install = fs.readFileSync("components/InstallApp.tsx", "utf8");
assert.ok(install.includes("beforeinstallprompt"));
assert.ok(install.includes('register("/sw.js", { updateViaCache: "none" })'), "SW cache bypass karke check ho");
assert.ok(install.includes("reg.update()"), "naya version turant check ho");
// Batch 4: naya version bina poochhe refresh NAHI karega — banner
// aayega, teacher Refresh dabayega tabhi page taaza khulega.
assert.ok(install.includes("Naya version taiyaar hai"), "update banner saaf dikhe");
assert.ok(install.includes("applyUpdate"), "refresh sirf dabane par");
assert.ok(install.includes("Baad me"), "baad me wala option");
assert.ok(!install.includes("dpp-version-refreshed"), "khud refresh wala purana rasta band");
assert.ok(!install.includes("dpp-sw-refreshed"), "SW khud refresh band");
// Install EK hi jagah: header. Neeche floating dusra button nahi.
assert.ok(!install.includes("floating"), "dusra floating install button nahi");
assert.ok(install.includes("Install app"));
// Button hamesha dikhe: shuru me chhupa nahi, prompt ka wait nahi,
// band-karke-gayab wala session niyam nahi. Prompt na aaye to step.
assert.ok(install.includes("useState(false)"), "button shuru se dikhe");
assert.ok(!install.includes("if (hidden || !promptEvent)"), "prompt bina button gayab na ho");
assert.ok(!install.includes("dpp-install-dismissed"), "band karke hamesha gayab na ho");
assert.ok(install.includes("setShowSteps(true)"), "prompt na ho to step dikhen");
assert.ok(install.includes("⋮ menu"), "menu wala step saaf likha");
assert.ok(install.includes("Add to Home screen"), "Add to Home screen step");
assert.ok(install.includes("bottom-[160px]"), "update banner bottom-nav aur Talk Me ke upar, takraav nahi (Batch C point 23)");
assert.ok(install.includes("whiteSpace: \"nowrap\""), "button text kata na ho");
assert.ok(install.includes("132"), "button poora chauda dikhe");

const page = fs.readFileSync("app/page.tsx", "utf8");
assert.ok(page.includes("<InstallApp lang={lang} />"), "header me ek hi install button");
assert.strictEqual((page.match(/<InstallApp/g) || []).length, 1, "install sirf ek jagah");
assert.ok(sw.includes("study-point-dpp-v5"), "cache version naya");
assert.ok(sw.includes('"SKIP_WAITING"'), "SW sirf teacher ke refresh par control le");
assert.ok(!sw.includes(".then(() => self.skipWaiting())"), "install par khud control nahi");
assert.ok(sw.includes('cache: "no-store"'), "page hamesha taaza");
const config = fs.readFileSync("next.config.mjs", "utf8");
assert.ok(config.includes('source: "/sw.js"'), "sw.js purane cache se na aaye");
assert.ok(config.includes("no-store, must-revalidate"), "HTML purana cache na ho");

const layout = fs.readFileSync("app/layout.tsx", "utf8");
assert.ok(layout.includes('manifest: "/manifest.webmanifest"'));
assert.ok(!layout.includes("<InstallApp"), "layout me dusra install button nahi");
assert.ok(layout.includes("appleWebApp"));

const icon = fs.readFileSync("app/pwa-icon/[size]/route.tsx", "utf8");
assert.ok(icon.includes("DEFAULT_LOGO_DATA_URL"), "icon Study Point logo se");
assert.ok(icon.includes("ImageResponse"));

assert.ok(install.includes("checkForNewVersion"), "naya version pehchano, banner dikhao");
assert.ok(install.includes("pageshow"), "bfcache se wapas aane par version jaanch");
assert.ok(install.includes("visibilitychange"), "wapas saamne aane par version jaanch");
const health = fs.readFileSync("app/api/health/route.ts", "utf8");
assert.ok(health.includes("APP_VERSION"), "health taaza version de");
assert.ok(health.includes("force-dynamic"), "health cache na ho");
console.log("pwa-test pass: manifest Study Point DPP, 192/512/maskable PNG icon, offline network-first, Install button");
