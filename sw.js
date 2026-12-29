// Offline support. Two caches:
//  - the app (scripts, styles), versioned: served from cache and refreshed in the background,
//    and thrown away when VERSION changes;
//  - the audio clips, kept across updates so a new version doesn't download every sound again.
//    Change AUDIO (and VOICE in js/audio.js) when clips are re-recorded: the old cache is then thrown away whole,
//    so old and new recordings never mix.
// Range requests (iPhone/iPad <audio> asks for parts of a file) go straight to the network:
// a cached whole file can't answer them, and partial responses can't be cached.
const VERSION = "sound-rocket-v21", AUDIO = "sound-rocket-audio-6";
self.addEventListener("install", e => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k !== VERSION && k !== AUDIO) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin || e.request.headers.has("range")) return;
  const audio = url.pathname.includes("/audio/");
  // the page itself: the newest one if the network answers quickly, so an update shows on the first open
  if (e.request.mode === "navigate") return e.respondWith((async () => {
    const c = await caches.open(VERSION), net = fetch(e.request, { cache: "no-cache" }).then(r => { if (r.ok) c.put(url.pathname, r.clone()); return r; });
    return Promise.race([net, new Promise((_, no) => setTimeout(no, 3000))]).catch(async () => await c.match(url.pathname) || net);
  })());
  e.respondWith(caches.open(audio ? AUDIO : VERSION).then(async c => {
    const hit = await c.match(e.request);
    if (audio && hit) return hit;
    const net = fetch(e.request).then(r => { if (r.status === 200) c.put(e.request, r.clone()).catch(() => {}); return r; }).catch(() => hit || Response.error());
    if (hit) { try { e.waitUntil(net); } catch (err) {} return hit; }
    return net;
  }));
});
