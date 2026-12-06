const PREFIX='tenses-';
const CACHE=PREFIX+'v13';
const CORE=["./","index.html","data.js","vo.js","manifest.json","icon-180.png","icon-192.png","icon-512.png",
 "fonts/cairo-arabic.woff2","fonts/cairo-latin.woff2","fonts/inter-latin.woff2","fonts/midate.ttf",
 "audio/sfx/sfx_correct.mp3","audio/sfx/sfx_wrong.mp3","audio/sfx/tryagain_soft.mp3",
 "audio/ui_done.mp3","audio/ui_welcome.mp3"];
const ICONS=["icons/01.png","icons/02.png","icons/03.png","icons/04.png","icons/05.png","icons/06.png","icons/07.png","icons/08.png","icons/09.png","icons/10.png","icons/11.png","icons/12.png"];
const SCOPE=self.registration.scope;
const INDEX=SCOPE+'index.html';
/* مفتاح ثابت لكل مسار: بيشيل الـquery عشان الكاش ميتكررش */
const keyOf=u=>{const x=new URL(u,location.href);return x.origin+x.pathname};
self.addEventListener('install',e=>{
 e.waitUntil(caches.open(CACHE).then(c=>Promise.all(CORE.concat(ICONS).map(u=>c.add(u).catch(()=>{}))))
  .then(()=>self.skipWaiting()));
});
/* بيمسح كاشات التطبيق ده بس، مش كاشات أي تطبيق تاني على نفس الدومين */
self.addEventListener('activate',e=>{
 e.waitUntil(caches.keys()
  .then(ks=>Promise.all(ks.filter(k=>k.indexOf(PREFIX)===0&&k!==CACHE).map(k=>caches.delete(k))))
  .then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
 const req=e.request;
 if(req.method!=='GET')return;
 const url=new URL(req.url);
 if(url.origin!==location.origin)return;
 const isDoc=req.mode==='navigate'||url.pathname.endsWith('/')||url.pathname.endsWith('.html');
 const k=keyOf(req.url);
 if(isDoc){
  e.respondWith(fetch(req).then(r=>{
   if(r&&r.ok){const c=r.clone();caches.open(CACHE).then(x=>x.put(k,c)).catch(()=>{});}
   return r;
  }).catch(()=>caches.match(k).then(m=>m||caches.match(INDEX)).then(m=>m||caches.match(SCOPE))));
  return;
 }
 e.respondWith(caches.match(k).then(m=>{
  if(m)return m;
  return fetch(req).then(r=>{
   if(r&&r.ok&&r.type==='basic'){const c=r.clone();caches.open(CACHE).then(x=>x.put(k,c)).catch(()=>{});}
   return r;
  });
 }));
});
