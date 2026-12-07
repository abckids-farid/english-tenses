const PREFIX='abc-kids-';
const CACHE=PREFIX+'v9';
const CORE=["./", "index.html", "manifest.json", "icon-180.png", "icon-192.png", "icon-512.png", "audio/q1_ar.mp3", "audio/q2_ar.mp3", "audio/praise.mp3", "audio/retry.mp3", "audio/done.mp3"];
const LETTERS=["icons/a_letter.png", "icons/b_letter.png", "icons/c_letter.png", "icons/d_letter.png", "icons/e_letter.png", "icons/f_letter.png", "icons/g_letter.png", "icons/h_letter.png", "icons/i_letter.png", "icons/j_letter.png", "icons/k_letter.png", "icons/l_letter.png", "icons/m_letter.png", "icons/n_letter.png", "icons/o_letter.png", "icons/p_letter.png", "icons/q_letter.png", "icons/r_letter.png", "icons/s_letter.png", "icons/t_letter.png", "icons/u_letter.png", "icons/v_letter.png", "icons/w_letter.png", "icons/x_letter.png", "icons/y_letter.png", "icons/z_letter.png"];
const SCOPE=self.registration.scope;
const INDEX=SCOPE+'index.html';
const keyOf=u=>{const x=new URL(u,location.href);return x.origin+x.pathname};
self.addEventListener('install',e=>{
 e.waitUntil(caches.open(CACHE).then(c=>Promise.all(CORE.concat(LETTERS).map(u=>c.add(u).catch(()=>{}))))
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
