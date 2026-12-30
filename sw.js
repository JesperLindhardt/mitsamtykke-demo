const CACHE='mitsamtykke-1120';
const FILES=['./','./index.html','./style.css','./app.js','./supabase-config.js','./supabase-auth.js','./manifest.webmanifest','./icon.svg','./assets/sofie.jpg','./assets/mikkel.jpg'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method==='GET')e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request))) });
