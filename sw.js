// Lobby : la page est toujours revérifiée auprès du serveur (mise à jour dès publication) ; cache de secours hors ligne.
const C='lobby-v1';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);if(u.origin!==location.origin||r.mode!=='navigate')return;
  e.respondWith(fetch(r.url,{cache:'no-cache',credentials:'same-origin'}).then(res=>{
    if(res.ok&&/\/(index\.html)?$/.test(u.pathname)){const c=res.clone();caches.open(C).then(k=>k.put('./',c))}
    return res;
  }).catch(()=>caches.match('./').then(m=>m||Response.error())));
});
self.addEventListener('push',e=>{
  let d={};try{d=e.data?e.data.json():{}}catch(x){d={body:e.data&&e.data.text()}}
  e.waitUntil(self.registration.showNotification(d.title||'Lobby',{body:d.body||'',icon:'icon-192.png',badge:'icon-192.png',tag:d.tag||'lobby',renotify:true,vibrate:[120,60,120],data:{url:d.url||'./'}}));
});
self.addEventListener('notificationclick',e=>{
  e.notification.close();const url=(e.notification.data&&e.notification.data.url)||'./';
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>{
    const c=l.find(x=>'focus' in x);if(!c)return self.clients.openWindow(url);
    if(url!=='./'&&'navigate' in c)return c.navigate(url).then(w=>(w||c).focus()).catch(()=>c.focus());return c.focus();
  }));
});
