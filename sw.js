// DRP: tiene sul telefono pagina, dati, carattere e immagini dell'app, così si riapre subito e anche senza rete.
// Non tocca mai YouTube, Google o altri siti, e nemmeno version.json (dice sempre la verità su quale versione è online) o le pagine dei link condivisi (v/).
// Per spegnerlo: sostituire il file con  self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.map(x=>caches.delete(x)))).then(()=>self.registration.unregister())))
const C="drp-1",HOME=new URL("./",self.registration.scope).href;
const buona=r=>r&&r.ok&&r.type==="basic"&&!r.redirected;
// Una sola copia per file: arrivata una versione nuova, la vecchia si butta.
// La pagina si tiene solo dopo i suoi .js e .css, e i vecchi si buttano solo dopo di lei: così sul telefono pagina, codice e stile sono sempre della stessa versione.
// L'impronta nell'indirizzo (?v=8 cifre) è lo sha256 del file: con poca rete, o a metà pubblicazione, può arrivare il file di un'altra versione. In quel caso non si tiene.
const giusto=async(k,r)=>{const v=(new URL(k).searchParams.get("v")||"").match(/^[0-9a-f]{8}$/);if(!v)return true;const h=new Uint8Array(await crypto.subtle.digest("SHA-256",await r.clone().arrayBuffer()));return [...h.slice(0,4)].map(x=>x.toString(16).padStart(2,"0")).join("")===v[0]};
const sfoltisci=async(c,k)=>{for(const q of await c.keys(k,{ignoreSearch:true}))if(q.url!==k)await c.delete(q)};
// Ogni quanto si ricontrolla un file che c'è già: con l'impronta mai, con un numero (?v=3) dopo tre giorni, senza niente dopo sei ore. Prima si richiedevano tutti a ogni apertura (66 file solo in Home) e sull'iPhone le immagini della Home restavano in coda (2 gen 2027).
const vecchia=(u,c)=>{const q=u.search;if(/^\?v=[0-9a-f]{8}$/.test(q))return false;const d=Date.parse(c.headers.get("date")||"");return !d||Date.now()-d>(q?72:6)*36e5};
const pezzi=async(c,r)=>{const L=[...(await r.text()).matchAll(/(?:src|href)="([\w-]+\.(?:js|css)\?v=\w+)"/g)].map(m=>new URL(m[1],HOME).href);
  await Promise.all(L.map(async u=>{const g=await c.match(u);if(g&&await giusto(u,g))return;const p=await fetch(u,{cache:"no-cache"});if(!buona(p)||!await giusto(u,p))throw Error(u);await c.put(u,p)}));return L};
const tieni=async(k,r)=>{if(!buona(r)||!await giusto(k,r))return;const c=await caches.open(C),L=k===HOME?await pezzi(c,r.clone()):[];await c.put(k,r);for(const u of [k,...L])await sfoltisci(c,u)};
const salta=u=>u.origin!==location.origin||!u.href.startsWith(HOME)||u.pathname.endsWith("/version.json")||u.pathname.endsWith("/sw.js")||u.href.startsWith(HOME+"v/")||u.searchParams.has("t");
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(fetch(HOME,{cache:"no-cache"}).then(r=>tieni(HOME,r)).catch(()=>{}))});
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("drp-")&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
// La prima volta la pagina manda l'elenco di quello che ha già scaricato.
self.addEventListener("message",e=>{if(Array.isArray(e.data))e.waitUntil(Promise.all(e.data.slice(0,80).filter(u=>!salta(new URL(u))).map(u=>fetch(u).then(r=>tieni(u,r)).catch(()=>{}))))});
self.addEventListener("fetch",e=>{const q=e.request,u=new URL(q.url);if(q.method!=="GET"||salta(u)||q.headers.has("range"))return;
  if(q.mode==="navigate"){const casa=u.pathname===new URL(HOME).pathname||u.pathname.endsWith("/index.html"),k=casa?HOME:u.origin+u.pathname;
    const rete=fetch(q.url,{cache:"no-cache"}).then(r=>{e.waitUntil(tieni(k,r.clone()));return r.redirected?Response.redirect(r.url):r});/* su drpitalia.it privacy.html porta a privacy: il browser rifiuta una pagina già deviata, vuole il rimando */
    // Pagina nuova se arriva in fretta, sennò quella tenuta; con ?v= si sta aggiornando, quindi si aspetta la nuova.
    const attesa=casa&&!u.searchParams.has("v")?400:4000;
    e.waitUntil(rete.catch(()=>{}));
    e.respondWith((async()=>{const c=await caches.match(k);if(!c)return rete;return Promise.race([rete.catch(()=>c),new Promise(f=>setTimeout(()=>f(c),attesa))])})());return}
  e.respondWith((async()=>{const c=await caches.match(q.url);/* con l'impronta non cambia mai: chiederlo di nuovo vorrebbe dire scriverci sopra la versione dopo */if(c&&!vecchia(u,c))return c;const rete=fetch(q).then(r=>{e.waitUntil(tieni(q.url,r.clone()));return r});
    if(c){e.waitUntil(rete.catch(()=>{}));return c}
    return rete.catch(async x=>{const v=await caches.match(q.url,{ignoreSearch:true});if(v)return v;throw x})})())});
// Avvisi personali (aggiorna/avvisi.py): si mostrano sempre, altrimenti iPhone toglie il permesso. Al tocco si apre il punto giusto dell'app.
self.addEventListener("push",e=>{let d={};try{d=e.data.json()}catch(_){}e.waitUntil(self.registration.showNotification(d.t||"DRP",{body:d.b||"C'è qualcosa di nuovo per te.",icon:"drop-192.png",lang:"it",data:/^#[\w\/-]+$/.test(d.u||"")?d.u:""}))});
// L'iPhone spesso ignora l'indirizzo, rifiuta focus() e perde il messaggio: dove andare resta anche scritto nella copia "dove", app.js lo legge appena DRP è davanti. focus e openWindow non aspettano: valgono solo subito dopo il tocco.
self.addEventListener("notificationclick",e=>{e.notification.close();const h=e.notification.data||"",t=Date.now();e.waitUntil(Promise.all([h&&caches.open("dove").then(c=>c.put("dove",new Response(JSON.stringify({h,t})))).catch(()=>{}),(async()=>{const L=(await self.clients.matchAll({type:"window",includeUncontrolled:true})).filter(c=>c.url.startsWith(HOME)&&!c.url.startsWith(HOME+"v/")&&!c.url.includes("privacy"));
  if(L.length){if(h)L[0].postMessage({vai:h,t});try{await L[0].focus()}catch(_){}return}
  return self.clients.openWindow(HOME+h)})()]))});
