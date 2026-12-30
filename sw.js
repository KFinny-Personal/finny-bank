const cacheName='tarn-demo-01'
const files=['./','index.html','app.css','app.js','icons.js','landscape.svg','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png']
self.addEventListener('install',e=>e.waitUntil(caches.open(cacheName).then(c=>c.addAll(files)).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
self.addEventListener('fetch',e=>{
 if(e.request.method==='GET'&&files.some(f=>new URL(f,self.location).href===e.request.url))
 e.respondWith(caches.open(cacheName).then(c=>c.match(e.request)).then(r=>r||fetch(e.request)))
})
