// app shell only - live data (ntfy feed, Solana balance) is never cached
const C = "sts-v31", SHELL = ["./", "index.html", "manifest.webmanifest", "icon-192.png", "icon-512.png", "nice_win.wav", "epic_win_cash.wav", "loss_piano.wav", "hold_chime.wav"];
self.addEventListener("install", e => { e.waitUntil(caches.open(C).then(c => c.addAll(SHELL))); self.skipWaiting(); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (u.origin !== location.origin) return;            // ntfy + Solana: always live
  if (u.pathname.endsWith("/version.txt")) return;   // v23: version check is never cached
  const fresh = e.request.mode === "navigate" || /(\/|\.html|\.js|\.txt|\.webmanifest)$/.test(u.pathname);   // v23: the page itself always checks GitHub (no 10-min stale copy)
  e.respondWith((fresh && e.request.method === "GET" ? fetch(e.request.url, { cache: "no-cache" }) : fetch(e.request)).then(r => { const cp = r.clone(); caches.open(C).then(c => c.put(e.request, cp)); return r; }).catch(() => caches.match(e.request)));
});
