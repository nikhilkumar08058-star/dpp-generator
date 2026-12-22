// Study Point DPP — install app ki halki offline taiyaari.
// Niyam: hamesha pehle internet se taaza page/file; internet na ho
// tabhi rakha hua page khule, taaki purana cached roop phone par
// atka na rahe. /api/ kabhi cache nahi hota.
const CACHE = "study-point-dpp-v5";
const SHELL = ["/", "/manifest.webmanifest", "/pwa-icon/192", "/pwa-icon/512"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) =>
        Promise.all(
          SHELL.map((url) => cache.add(new Request(url, { cache: "reload" })).catch(() => {})),
        ),
      )
      // Bina poochhe control mat lo (Batch 4, Problem 23): naya
      // version intezaar karega, teacher Refresh dabayega tab
      // SKIP_WAITING khabar aayegi aur page taaza khulega.
  );
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== "GET" || url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/")) return;

  if (event.request.mode === "navigate") {
    // Page: hamesha taaza (network, HTTP cache bypass), na mile to
    // rakha hua khule. Purana page kabhi pehle nahi dikhega.
    event.respondWith(
      fetch(event.request, { cache: "no-store" })
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((cache) => cache.put("/", copy));
          return res;
        })
        .catch(() => caches.match("/")),
    );
    return;
  }

  if (url.pathname.startsWith("/_next/static/")) {
    // JS/CSS chunk ke naam har version me badalte hain; taaza HTML
    // taaza chunk hi maangega. Network pehle, offline par rakha hua.
    event.respondWith(
      fetch(event.request)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((cache) => cache.put(event.request, copy));
          }
          return res;
        })
        .catch(() => caches.match(event.request)),
    );
    return;
  }

  // Baaki file (icon/manifest): rakhi hui mile to wahi, peeche taaza
  // bhi le aao.
  event.respondWith(
    caches.match(event.request).then((cached) => {
      const fresh = fetch(event.request)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((cache) => cache.put(event.request, copy));
          }
          return res;
        })
        .catch(() => cached);
      return cached || fresh;
    }),
  );
});
