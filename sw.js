// Scope-relative cache for the public game.
const CACHE='neko-life-v0.5.1';
const paths=['./','./index.html','./style.css?v=0.5.1','./studio.css?v=0.5.1','./gameplay.js?v=0.5.1','./src/main.mjs?v=0.5.1','./src/play.mjs','./src/life.mjs','./src/room.mjs','./src/cat-portrait.mjs','./src/cat-play-presentation.mjs','./src/cat-portrait-data.mjs','./src/room-ambience.mjs?v=0.4.1','./src/cat-motion.mjs?v=0.4.1','./src/environment.mjs','./src/audio.mjs','./src/storage.mjs','./assets/cat-portrait-poses.png?v=0.5.1','./manifest.webmanifest','./assets/icon.svg','./assets/icon-maskable.svg','./assets/icon-192.png','./assets/icon-512.png','./vendor/gsap-3.13.0.min.js'];
const urls=paths.map(p=>new URL(p,self.registration.scope).href),allowed=new Set(urls);
// Bypass stale HTTP-cache entries when installing a consistent release.
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(urls.map(url=>new Request(url,{cache:'reload'}))))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>/^neko-life-v[0-9]/.test(k)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const req=e.request;if(req.method!=='GET'||!req.url.startsWith(self.registration.scope))return;
 if(req.mode==='navigate'){e.respondWith(caches.open(CACHE).then(c=>c.match(urls[1])).then(v=>v||fetch(req)));return}
 if(allowed.has(req.url))e.respondWith(caches.open(CACHE).then(c=>c.match(req)).then(v=>v||fetch(req)));
});
