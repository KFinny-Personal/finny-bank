const cacheName = "finny-bank-demo-" + self.registration.scope + "-36";
const files = [
  "./",
  "positions-data.js?r=34","positions.js?r=36","positions.css?r=36",
  "breakdown.js?r=35", "breakdown.css?r=36",
  "overview.js?r=35","overview.css?r=36","subaccounts.css?r=34",
  "portfolio.css", "scenario.js?r=34", "scenario-editor.js?r=34", "scenario.css",
  "index.html",
  "app.css?r=36",
  "fonts/wellsfargosans-lt.woff2",
  "fonts/wellsfargosans-rg.woff2",
  "fonts/wellsfargosans-sbd.woff2",
  "fonts/wellsfargosans-bd.woff2",

  "app.js?r=36",
  "broker.js?r=34", "broker.css",
  "services.js", "services.css",
  "security.js", "security.css",
  "worth.js?r=34", "worth.css",
  "market.js", "market.css", "explore.js", "explore.css?r=36", "checking.js", "support.js?r=33", "support.css", "motion.js",
  "icons.js", "appearance.js?r=36", "finny-preview-wordmark.svg?r=34", "deposit.js?r=32", "menu.js?r=36", "menu.css?r=36", "deposit.css?r=36", "launch.css?r=36",
  "landscape.svg",
  "manifest.webmanifest?r=34",
  "finny-preview-180.png",
  "finny-preview-192.png",
  "finny-preview-512.png",
];
self.addEventListener("install", (e) =>
  e.waitUntil(
    caches
      .open(cacheName)
      .then((c) => c.addAll(files.map(f=>new Request(new URL(f,self.location),{cache:"reload"}))))
      .then(() => self.skipWaiting()),
  ),
);
self.addEventListener("activate", (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter(
              (k) =>
                ["finny-bank-demo-", "tarn-demo-"].some((prefix) =>
                  k.startsWith(prefix + self.registration.scope + "-"),
                ) && k !== cacheName,
            )
            .map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  ),
);
self.addEventListener("fetch", (e) => {
  const u=new URL(e.request.url);
  if(e.request.mode==="navigate" && ["./","index.html"].some(f=>new URL(f,self.location).pathname===u.pathname) && u.origin===self.location.origin){
    e.respondWith(fetch(e.request,{cache:"no-cache"}).then(r=>{
      if(!r.ok)throw Error();
      return r;
    }).catch(()=>caches.open(cacheName).then(c=>c.match("./"))));
    return;
  }
  if (
    e.request.method === "GET" &&
    files.some((f) => new URL(f, self.location).href === e.request.url)
  )
    e.respondWith(
      caches
        .open(cacheName)
        .then((c) => c.match(e.request))
        .then((r) => r || fetch(e.request)),
    );
});
