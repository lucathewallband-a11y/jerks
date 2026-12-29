// DRP: tiene sul telefono pagina, dati, carattere e immagini dell'app, così si riapre subito e anche senza rete.
// Non tocca mai YouTube, Google o altri siti, e nemmeno version.json (dice sempre la verità su quale versione è online) o le pagine dei link condivisi (v/).
// Per spegnerlo: sostituire il file con  self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.map(x=>caches.delete(x)))).then(()=>self.registration.unregister())))
const C="drp-1",HOME=new URL("./",self.registration.scope).href;
const buona=r=>r&&r.ok&&r.type==="basic"&&!r.redirected;
// Una sola copia per file: arrivata contenuti.json?v=116, la 115 si butta.
// La pagina si tiene solo dopo i suoi .js e .css: così sul telefono non resta mai una pagina nuova col codice vecchio.
const pezzi=async r=>{for(const [,f] of (await r.text()).matchAll(/(?:src|href)="([\w-]+\.(?:js|css)\?v=\w+)"/g)){const u=new URL(f,HOME).href;if(await caches.match(u))continue;const p=await fetch(u);if(!buona(p))throw Error(f);await tieni(u,p)}};
const tieni=async(k,r)=>{if(!buona(r))return;if(k===HOME)await pezzi(r.clone());const c=await caches.open(C),p=new URL(k).pathname;await c.put(k,r);for(const q of await c.keys())if(q.url!==k&&new URL(q.url).pathname===p)await c.delete(q)};
const salta=u=>u.origin!==location.origin||!u.href.startsWith(HOME)||u.pathname.endsWith("/version.json")||u.pathname.endsWith("/sw.js")||u.href.startsWith(HOME+"v/")||u.searchParams.has("t");
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(fetch(HOME,{cache:"no-cache"}).then(r=>tieni(HOME,r)).catch(()=>{}))});
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("drp-")&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
// La prima volta la pagina manda l'elenco di quello che ha già scaricato.
self.addEventListener("message",e=>{if(Array.isArray(e.data))e.waitUntil(Promise.all(e.data.slice(0,80).filter(u=>!salta(new URL(u))).map(u=>fetch(u).then(r=>tieni(u,r)).catch(()=>{}))))});
self.addEventListener("fetch",e=>{const q=e.request,u=new URL(q.url);if(q.method!=="GET"||salta(u)||q.headers.has("range"))return;
  if(q.mode==="navigate"){const casa=u.pathname===new URL(HOME).pathname||u.pathname.endsWith("/index.html"),k=casa?HOME:u.origin+u.pathname;
    const rete=fetch(q.url,{cache:"no-cache"}).then(r=>{e.waitUntil(tieni(k,r.clone()));return r});
    // Pagina nuova se arriva in fretta, sennò quella tenuta; con ?v= si sta aggiornando, quindi si aspetta la nuova.
    const attesa=casa&&!u.searchParams.has("v")?400:4000;
    e.waitUntil(rete.catch(()=>{}));
    e.respondWith((async()=>{const c=await caches.match(k);if(!c)return rete;return Promise.race([rete.catch(()=>c),new Promise(f=>setTimeout(()=>f(c),attesa))])})());return}
  e.respondWith((async()=>{const c=await caches.match(q.url);const rete=fetch(q).then(r=>{e.waitUntil(tieni(q.url,r.clone()));return r});
    if(c){e.waitUntil(rete.catch(()=>{}));return c}
    return rete.catch(async x=>{const v=await caches.match(q.url,{ignoreSearch:true});if(v)return v;throw x})})())});
// Avvisi personali (aggiorna/avvisi.py): si mostrano sempre, altrimenti iPhone toglie il permesso. Al tocco si apre il punto giusto dell'app.
self.addEventListener("push",e=>{let d={};try{d=e.data.json()}catch(_){}e.waitUntil(self.registration.showNotification(d.t||"DRP",{body:d.b||"C'è qualcosa di nuovo per te.",icon:"drop-192.png",lang:"it",data:/^#[\w\/-]+$/.test(d.u||"")?d.u:""}))});
self.addEventListener("notificationclick",e=>{e.notification.close();const h=e.notification.data||"";e.waitUntil((async()=>{const L=(await self.clients.matchAll({type:"window",includeUncontrolled:true})).filter(c=>c.url.startsWith(HOME)&&!c.url.startsWith(HOME+"v/")&&!c.url.includes("privacy"));
  if(L.length){try{await L[0].focus()}catch(_){}if(h)L[0].postMessage({vai:h});return}
  return self.clients.openWindow(HOME+h)})())});
