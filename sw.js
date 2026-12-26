// Στατιστικά Ποδοσφαίρου: opens the page without internet. Always the network first, the saved copy only if it fails.
// Match data is not kept here; the page keeps it by itself.
const C="pf-1",PAGE="./";
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll([PAGE,"icon.png"])))});
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("pf-")&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{
  const r=e.request,u=new URL(r.url);if(r.method!=="GET")return;
  if(r.mode==="navigate"){
    const net=fetch(r).then(async x=>{if(x.ok)await (await caches.open(C)).put(PAGE,x.clone());return x});
    e.waitUntil(net.catch(()=>{}));
    // very slow connection: the saved copy after 6 seconds
    const slow=new Promise(ok=>setTimeout(ok,6000)).then(()=>caches.match(PAGE)).then(x=>x||net);
    e.respondWith(Promise.race([net,slow]).catch(()=>caches.match(PAGE).then(x=>x||Response.error())));
  }else if(u.origin===location.origin||/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))
    e.respondWith(fetch(r).then(async x=>{if(x.ok)(await caches.open(C)).put(r,x.clone());return x}).catch(()=>caches.match(r).then(x=>x||Response.error())));
});
