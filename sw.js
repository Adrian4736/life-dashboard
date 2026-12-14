const CACHE='life-v16';
const FILES=['./','./index.html','./manifest.json','./icon-192.png','./icon-512.png','./badge-96.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
// Netzwerk zuerst (damit Updates ankommen), Cache als Offline-Fallback
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  // Nur eigene Dateien und die Firebase-Skripte cachen. Datenbank- und API-Verbindungen laufen direkt.
  const u=new URL(e.request.url);
  if(u.origin!==self.location.origin&&u.hostname!=='www.gstatic.com')return;
  e.respondWith(fetch(e.request,u.origin===self.location.origin?{cache:'no-cache'}:{}).then(r=>{const c=r.clone();caches.open(CACHE).then(x=>x.put(e.request,c));return r}).catch(()=>caches.match(e.request).then(r=>r||caches.match('./index.html'))));
});

// Trink-Erinnerung: die Push-Nachricht kommt ohne Inhalt, der Text entsteht hier.
const WATER=['Zeit für ein Glas Wasser.','Kurze Pause: trink etwas.','Hast du in den letzten zwei Stunden getrunken?','Ein Glas Wasser, dann geht es weiter.'];
self.addEventListener('push',e=>{
  let m=null;try{m=e.data&&e.data.json()}catch(_){}
  const n=m||{title:'💧 Wasser trinken',body:WATER[Math.floor(Math.random()*WATER.length)],tag:'water'};
  e.waitUntil(self.registration.showNotification(n.title,{body:n.body,icon:'icon-192.png',badge:'badge-96.png',tag:n.tag,renotify:true}));
});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(self.clients.matchAll({type:'window'}).then(w=>w.length?w[0].focus():self.clients.openWindow('./')))});
