self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('push',e=>{let d={};try{d=e.data.json()}catch{}e.waitUntil(self.registration.showNotification(d.titulo||'Soy Dueño',{body:d.cuerpo||'',icon:'/icono.png',badge:'/icono.png',data:'/panel/'}))});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(c=>{const w=c.find(x=>x.url.includes('/panel'));return w?w.focus():self.clients.openWindow('/panel/')}))});
