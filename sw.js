// Scope-relative assets support GitHub Pages project URLs.
const CACHE='neko-life-v0.4.0',PREFIX='neko-life-';
const paths=['./','./index.html','./style.css?v=0.4','./src/main.mjs?v=0.4','./src/life.mjs?v=0.4','./src/room.mjs?v=0.4','./src/environment.mjs?v=0.4','./src/audio.mjs?v=0.4','./src/storage.mjs?v=0.4','./manifest.webmanifest','./assets/icon.svg','./assets/icon-maskable.svg','./assets/icon-192.png','./assets/icon-512.png'];
const urls=paths.map(x=>new URL(x,self.registration.scope).href),allowed=new Set(urls);
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(urls))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET'||!r.url.startsWith(self.registration.scope))return;
 // Keep an internally consistent release; navigation uses the cached app shell.
 if(r.mode==='navigate'){e.respondWith(caches.open(CACHE).then(c=>c.match(urls[1])).then(v=>v||fetch(r)));return}
 if(allowed.has(r.url))e.respondWith(caches.open(CACHE).then(c=>c.match(r)).then(v=>v||fetch(r)));
});
