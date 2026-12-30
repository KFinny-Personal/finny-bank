const cacheName = "finny-bank-demo-" + self.registration.scope + "-18";
const files = [
  "./",
  "portfolio.css",
  "index.html",
  "app.css",
  "lato-400.woff2",
  "lato-600.woff2",
  "lato-700.woff2",

  "app.js",
  "icons.js",
  "landscape.svg",
  "finny-bank.svg",
  "manifest.webmanifest",
  "icon-180.png",
  "icon-192.png",
  "icon-512.png",
];
self.addEventListener("install", (e) =>
  e.waitUntil(
    caches
      .open(cacheName)
      .then((c) => c.addAll(files))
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
