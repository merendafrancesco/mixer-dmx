// Prova a scaricare la versione nuova; se internet manca o è lento, usa la copia salvata.
const CACHE = "mixer-dmx";
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.add(new Request("./", { cache: "reload" })))); });
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  if (e.request.mode !== "navigate") return;
  const fresh = fetch(e.request, { cache: "no-cache" }).then(async r => {
    if (r.ok) await (await caches.open(CACHE)).put("./", r.clone());
    return r;
  });
  e.waitUntil(fresh.catch(() => {}));
  e.respondWith((async () => {
    const copy = await (await caches.open(CACHE)).match("./");
    if (!copy) return fresh;
    const slow = new Promise(done => setTimeout(done, 3000, copy));
    return Promise.race([fresh.then(r => r.ok ? r : copy).catch(() => copy), slow]);
  })());
});
