const cacheName = "finny-bank-demo-" + self.registration.scope + "-33";
const files = [
  "./",
  "portfolio.css", "scenario.js?r=33", "scenario-editor.js?r=33", "scenario.css",
  "index.html",
  "app.css?r=32",
  "lato-400.woff2",
  "lato-600.woff2",
  "lato-700.woff2",

  "app.js?r=33",
  "broker.js?r=32", "broker.css",
  "services.js", "services.css",
  "security.js", "security.css",
  "worth.js?r=32", "worth.css",
  "market.js", "market.css", "explore.js", "explore.css", "checking.js", "support.js?r=33", "support.css", "motion.js",
  "icons.js", "appearance.js?r=33", "finny-wordmark.svg?r=32", "deposit.js?r=32", "menu.js?r=32", "menu.css", "deposit.css?r=32", "launch.css?r=32",
  "landscape.svg",
  "manifest.webmanifest?r=32",
  "finny-180.png",
  "finny-192.png",
  "finny-512.png",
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
