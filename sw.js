// Works with no signal. Pages: the fresh copy when the network answers within 4 s, otherwise the saved copy.
// Other files: the saved copy. Change CACHE on each release so phones pick up the update.
const CACHE = "trip2-v6";
const CORE = ["./", "./index.html", "./manifest.webmanifest", "./icon.svg", "./icon-192.png", "./icon-512.png"];
// The free Sinhala voice (1.8 MB) is saved separately, so a slow download can't hold up an update
const EXTRA = ["./espeak/espeak-ng.js", "./espeak/espeak-ng.wasm", "./espeak/data/phontab", "./espeak/data/phonindex", "./espeak/data/phondata",
  "./espeak/data/intonations", "./espeak/data/si_dict", "./espeak/data/si", "./espeak/data/f3"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE.map(f => new Request(f, {cache: "reload"})))));
  self.skipWaiting();
});

self.addEventListener("activate", e => e.waitUntil(
  // Only this app's old copies: the train demo on the same site keeps its own
  caches.keys().then(keys => Promise.all(keys.filter(k => /^trip2-/.test(k) && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim())
    .then(() => caches.open(CACHE)).then(c => Promise.all(EXTRA.map(f => c.match(f).then(hit => hit || fetch(f).then(r => r.ok && c.put(f, r)).catch(() => {})))))
));

function saved(req){ return caches.match(req, {ignoreSearch: true}).then(hit => hit || caches.match("./index.html")); }

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  if (req.mode === "navigate") {
    e.respondWith(new Promise(resolve => {
      let done = false;
      const give = r => { if (!done && r) { done = true; resolve(r); } };
      const slow = setTimeout(() => saved(req).then(give), 4000);
      fetch(req, {cache: "no-cache"}).then(res => {   // ask GitHub every time (a tiny "not changed" reply when nothing is new)
        clearTimeout(slow);
        if (res.ok && !/[?&]fresh\b/.test(req.url)) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
        give(res);
      }).catch(() => { clearTimeout(slow); saved(req).then(r => give(r || Response.error())); });
    }));
    return;
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
    return res;
  })));
});

// Tapping a notification brings the ride screen back
self.addEventListener("notificationclick", e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({type: "window", includeUncontrolled: true}).then(cs => {
    for (const c of cs) if ("focus" in c) return c.focus();
    return self.clients.openWindow("./#ride");
  }));
});
