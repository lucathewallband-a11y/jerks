/* Drop, la goccia assistente (idea di Luca, 25 dic 2026: "a forma di goccia, stile graffetta, che ti aiuta a esplorare l'app"; poi: "fallo un figo").
   Non è un'intelligenza artificiale: capisce parole chiave e nomi (anche scritti male) e risponde coi dati dell'app. Tutto
   resta sul telefono, niente viene inviato. Gli elenchi di video sono sempre per numero di mi piace (regola di Luca) e i
   numeri dei contenuti non si dicono mai. L'app le passa i dati con window.DRPX, in fondo a index.html. */
(()=>{"use strict";
const X=window.DRPX;if(!X||document.getElementById("gc"))return;
const LS="jerks-gc";let M={};try{M=JSON.parse(localStorage.getItem(LS)||"{}")||{}}catch(_){}
const salva=()=>{try{localStorage.setItem(LS,JSON.stringify(M))}catch(_){}};
const fermo=matchMedia("(prefers-reduced-motion:reduce)").matches,esc=X.esc;
const nz=t=>String(t||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/ø/g,"o").replace(/[^a-z0-9$]+/g," ").trim();
const scegli=a=>a[Math.random()*a.length|0];

/* ---------- il personaggio ---------- */
const gc=document.createElement("div");gc.id="gc";
/* Un tizio col cappuccio, e il cappuccio è la goccia (scelto da Luca il 25 dic 2026 tra tre). La felpa è un'immagine 3D (goccia/felpa-*.webp, fatta con Blender), gli occhi sono disegnati qui sopra, così si muovono. */
const VV=new URLSearchParams((document.currentScript||{}).src?.split("?")[1]||"").get("v")||"";
const OC={"":"M-23-11Q-16-14-4-14L15-15Q25-15 24-6Q22 6 14 11Q-2 18-15 12Q-25 5-23-11z",felice:"M-24 7Q-16-14 1-14Q18-14 24 7Q12-2 0-2Q-13-2-24 7z",boh:"M-23-3Q-10-5 0-5L17-6Q25-6 23 1Q18 11 5 12Q-10 13-18 9Q-24 5-23-3z",dorme:"M-22 5Q0 12 22 5Q23 9 20 11Q0 17-20 11Q-23 9-22 5z"};
gc.innerHTML=`<button type="button" id="gcb" aria-label="Drop, l'assistente" aria-expanded="false"><span class="gc-w"><span class="gc-c"><span class="gc-j"><img class="gc-s" alt="" draggable="false"><svg class="gc-s" viewBox="0 0 460 552" aria-hidden="true"><g class="gc-pu"><g transform="translate(186 280) scale(-1 1)"><path class="gc-o"/></g><g transform="translate(273 280)"><path class="gc-o"/></g></g></svg></span></span></span><span class="gc-zz" aria-hidden="true"><i>z</i><i>z</i></span></button>`;
/* Sta nella barra in basso, accanto a Home e Cerca: così è sempre lì da toccare e non copre mai le scritte (Luca, 25 dic 2026). */
document.querySelector(".dock").prepend(gc);
const q=s=>gc.querySelector(s),btn=q("#gcb"),PU=q(".gc-pu").style,OO=[...gc.querySelectorAll(".gc-o")];
const felpa=n=>{const i=q("img.gc-s"),u="goccia/felpa-"+n+".webp?v="+VV;if(i.dataset.u===u)return;i.dataset.u=u;const p=new Image();p.onload=()=>{if(i.dataset.u===u)i.src=u};p.src=u};
const sguardo=(x,y)=>{PU.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`};
/* Il corpo è una molla: si inclina e si schiaccia con un attimo di ritardo, come un liquido. */
let px=0,py=0,vx=0,vy=0,gira=false;const J=q(".gc-j").style;
const forma=()=>{J.transform=px||py?`skewX(${(-px*.55).toFixed(2)}deg) scale(${(1+py*.008).toFixed(3)},${(1-py*.011).toFixed(3)})`:""};
const passo=()=>{vx+=-px*.09;vy+=-py*.09;vx*=.9;vy*=.9;px+=vx;py+=vy;if(Math.abs(px)+Math.abs(py)+Math.abs(vx)+Math.abs(vy)<.12){px=py=vx=vy=0;gira=false;forma();return}forma();requestAnimationFrame(passo)};
const spinta=(x,y)=>{if(fermo)return;vx=Math.max(-7,Math.min(7,vx+x));vy=Math.max(-3,Math.min(3,vy+(y||0)));if(!gira){gira=true;requestAnimationFrame(passo)}};
let umT=0;const umore=(u,ms)=>{clearTimeout(umT);["pensa","felice","boh","dorme"].forEach(k=>gc.classList.toggle(k,k===u));sguardo(0,0);OO.forEach((o,i)=>o.setAttribute("d",u==="boh"&&i?OC[""]:OC[u]||OC[""]));if(ms)umT=setTimeout(()=>umore(""),ms)};
const salta=()=>{gc.classList.remove("salta");void gc.offsetWidth;gc.classList.add("salta");spinta((Math.random()<.5?-1:1)*4,-2);setTimeout(()=>gc.classList.remove("salta"),760)};
const schizzi=()=>{if(fermo)return;for(let i=0;i<9;i++){const s=document.createElement("i");s.className="gc-sp";const a=Math.PI*(.08+.84*i/8);s.style.setProperty("--x",Math.cos(a)*(40+Math.random()*26)+"px");s.style.setProperty("--y",-Math.sin(a)*(26+Math.random()*34)+"px");gc.appendChild(s);setTimeout(()=>s.remove(),640)}};
/* dà un'occhiata in giro, poi torna su di te */
const sbircia=()=>{sguardo(scegli([-15,15]),scegli([-5,0,4]));setTimeout(()=>{if(!gc.classList.contains("pensa"))sguardo(0,0)},1100)};
umore("");
let acceso=false;
/* sbatte gli occhi, ogni tanto si guarda intorno, dopo un po' si addormenta */
let viva=Date.now();
const visibile=()=>acceso&&!document.hidden&&!document.body.classList.contains("zapping")&&!document.getElementById("modal").classList.contains("on");
setInterval(()=>{if(!visibile()||fermo)return;const d=Date.now()-viva;if(d>5e4&&!aperto&&!gc.classList.contains("dorme")){umore("dorme");return}if(gc.classList.contains("dorme"))return;gc.classList.add("batte");setTimeout(()=>gc.classList.remove("batte"),190);if(!aperto&&Math.random()<.4)sbircia()},4200);
const sveglia=()=>{viva=Date.now();if(gc.classList.contains("dorme"))umore("")};
/* col mouse ti segue con gli occhi */
addEventListener("pointermove",e=>{if(e.pointerType!=="mouse")return;sveglia();if(gc.classList.contains("pensa"))return;const r=btn.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2,l=Math.hypot(x,y)||1,k=Math.min(1,l/160);sguardo(x/l*k*17,y/l*k*13)},{passive:true});
addEventListener("pointerdown",sveglia,{passive:true});
let scY=new WeakMap();addEventListener("scroll",e=>{const t=e.target===document?document.scrollingElement:e.target;if(!t||gc.contains(t))return;const y=t.scrollTop,d=y-(scY.get(t)??y);scY.set(t,y);if(!d)return;spinta(d*.02,-d*.03);},{capture:true,passive:true});

/* ---------- il fumetto ---------- */
let aperto=false,resto=null,ulArt=null,tacT=0;
const chiudi=()=>{clearTimeout(tacT);aperto=false;gc.classList.remove("ap");btn.setAttribute("aria-expanded","false");q("#gcf")?.remove();giroVia()};
const riga=v=>`<a class="gcv" href="${X.yt(v[0])}" data-id="${v[0]}"><span class="hi">${X.thumb(v[0])}</span><span class="ht"><b>${esc(v[1])}</b><small>${esc(v[2])}</small><span class="m">${X.conti(v).join(" · ")}</span></span></a>`;
/* r = {t: testo, v: video, b: [[scritta, azione o domanda, secondario]], u: umore, min: senza casella} */
const parla=r=>{clearTimeout(tacT);let f=q("#gcf");if(!f){f=document.createElement("div");f.id="gcf";f.setAttribute("role","dialog");f.setAttribute("aria-label","Drop");f.innerHTML=`<button type="button" id="gco"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 3v9M6.600 6.800a8 8 0 1 0 10.800 0" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round"/></svg>Spegni</button><button type="button" id="gcx" aria-label="Chiudi"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.600" stroke-linecap="round"/></svg></button><p id="gct" aria-live="polite"></p><div id="gcl"></div><div id="gcc"></div><form id="gcm"><input id="gcq" maxlength="120" autocomplete="off" enterkeyhint="send" placeholder="Chiedi a Drop" aria-label="Chiedi a Drop"><button type="submit" aria-label="Manda"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M12 19V5M5.500 11.500L12 5l6.500 6.500" fill="none" stroke="currentColor" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round"/></svg></button></form>`;gc.prepend(f);
f.querySelector("#gcx").addEventListener("click",chiudi);f.querySelector("#gco").addEventListener("click",()=>congeda());f.querySelector("#gcm").addEventListener("submit",e=>{e.preventDefault();const i=q("#gcq"),t=i.value.trim();if(!t)return;i.value="";/* sul telefono si chiude la tastiera, così la risposta ha spazio */if(matchMedia("(pointer:coarse)").matches)i.blur();chiedi(t)})}
aperto=true;gc.classList.add("ap");btn.setAttribute("aria-expanded","true");f.classList.toggle("min",!!r.min);
q("#gct").textContent=r.t;q("#gct").classList.toggle("lu",r.t.length>140);q("#gcl").innerHTML=(r.v||[]).map(riga).join("");q("#gcl").scrollLeft=0;const c=q("#gcc");c.innerHTML="";(r.b||[]).forEach(([t,a,s])=>{const b=document.createElement("button");b.type="button";b.textContent=t;if(s)b.className="s";b.addEventListener("click",()=>typeof a==="function"?a():chiedi(a));c.appendChild(b)});
posto();umore(r.u||"",r.u==="felice"?2600:0);if(r.u==="felice")salta();if(r.tac)tacT=setTimeout(()=>{if(!gc.matches(":hover")&&!q("#gcq")?.value)chiudi()},r.tac)};
/* il fumetto sta sopra alla barra, con la punta verso di lui */
const posto=()=>{const f=q("#gcf");if(!f)return;const r=btn.getBoundingClientRect(),w=f.offsetWidth,c=r.left+r.width/2,l=Math.max(12,Math.min(innerWidth-w-12,c-44));f.style.left=l+"px";f.style.setProperty("--tx",Math.max(24,c-l)+"px")};
addEventListener("resize",posto);
const chiedi=t=>{sveglia();giroVia();umore("pensa");const r=rispondi(t);setTimeout(()=>{if(r.fai){const f=r.fai;if(!r.t)chiudi();f()}if(r.t)parla(r);if(r.via)setTimeout(congeda,1100)},r.subito||fermo?0:380)};

/* ---------- dove può portarti ---------- */
const vai=h=>{if(location.hash!==h)location.hash=h};
const casa=(id,poi)=>{const w=location.hash&&location.hash!=="#home";vai("#home");setTimeout(()=>{const e=document.getElementById(id);if(e&&!e.hidden){const y=e.getBoundingClientRect().top+scrollY-84;scrollTo({top:y,behavior:fermo?"auto":"smooth"})}poi&&poi(e)},w?120:0)};
const POSTI=[ /* [come lo chiamano, dove, cosa dice Drop] */
[/^(a |il |la )?home$|pagina iniziale|torna (a casa|all? inizio)/,()=>vai("#home"),"Casa."],
[/top ?(10|ten|dieci)|classifica/,()=>casa("t10"),"I dieci più amati del momento."],
[/top ?(5|cinque) regist|regist[ai]|videomaker/,()=>vai("#registi"),"Quelli dietro la camera. Finalmente un nome."],
[/artisti piu droppati|piu droppat|in crescita|esploden/,()=>vai("#droppati"),"Eccoli, i più amati."],
[/recension|\bvot[oi]\b|critica/,()=>vai("#recensioni"),"Dischi e concerti, coi voti."],
[/under ?(30|trenta)|sotto i (30|trenta)/,()=>vai("#under30"),"Sotto i trenta e già certificati."],
[/nuove proposte|emergent|sconosciut|esordient/,()=>vai("#nuove"),"Segnati i nomi adesso, poi dici che li conoscevi prima."],
[/\b(uscit[aeio]|uscite|esce|escono|novita|droppat[aeio]?)\b.*\b(oggi|ieri|stanotte)\b|\boggi\b.*\b(uscit[aeio]|esce|novita)\b|\b(uscit[aeio]|esce|escono|novita)\b.*\bsettimana\b|\bsettimana\b.*\b(uscit[aeio]|esce|novita)\b|36 ore|ultime ore|ultimi (7|sette) giorni/,()=>vai("#s-settimana"),"Usciti negli ultimi sette giorni."],
[/(\blive\b|concert|dal vivo).*\bmese\b|\bmese\b.*(\blive\b|concert|dal vivo)/,()=>vai("#s-livemese"),"Sudore fresco di questo mese."],
[/questo mese|ultimo mese|ultimi 30/,()=>vai("#s-mese"),"Freschi di questo mese."],
[/chi ha piu (gold|carte)|classifica (gold|carte)/,()=>casa("scout"),"I più svegli in circolazione."],
[/documentar|speciali|dietro le quinte/,()=>vai("#s-story"),"Mettiti comodo, qui si va lunghi."],
[/podcast|intervist|chiacchier/,()=>vai("#s-talk"),"Microfoni accesi."],
[/archivio (drop|personale)|(miei|mio) drop|drop(pat[oi])? (che ho|da me)/,()=>vai("#mieidrop"),"Tutto quello che hai droppato."],
[/\blive\b|concert|dal vivo/,()=>vai("#s-live"),"Senza trucco e senza autotune. Quasi."],
[/archivio|tutti i video/,()=>vai("#s-mv"),"Tutto l'anno, in fila."],
[/\budg\b|underground|(musica|roba) di nicchia/,()=>casa("udg"),"Quella che non passa in radio."],
[/drop (indietan|lava)|drp (indietan|lava)|^lava$/,()=>X.enterDrop("#indietano"),""],
[/indietan|indie (napoletan|di napoli)|medaglie d ?oro|discomoneta|psicologi|tripolare|thru collected|scumma ?do ?mar|specchio ?paura|lucky lapolo/,()=>vai("#s-indietano"),"Una birra a Medaglie d'Oro, idealmente."],
[/pop ?punk italy|sezione (pop )?punk/,()=>vai("#s-punk"),"Qui si poga."],
[/drop ?punk|drp ?punk/,()=>X.enterDrop("#punk"),""],
[/appena droppat|novita|nuov[ei] uscit|appena uscit|ultime uscite|\bnuov[aie]\b|cosa c e di nuovo|freschi/,()=>vai("#s-new"),"Ancora caldi."],
[/felpa|cappell|calz|vostr[oa] (merch|magliett)|merch (di |della |del )?(drp|drop|app)/,()=>vai("#merch"),"La roba nostra. Io ci sto benissimo."],
[/shop|negozio|merch|magliett|vinil|compr/,()=>vai("#negozio"),"Dritto dai negozi degli artisti."],
[/sponsor|pubblicit|banner|collabor|contatt|scriver?vi/,()=>vai("#sponsor"),"Qui trovi come farti vedere, e il tasto per scriverci."],
[/album (delle )?(gold|carte)|le (mie )?(gold|carte)|gold card/,()=>vai("#gold"),"L'album. Riempilo."],
[/\bdiary\b|profilo|il mio (diario|account)/,()=>vai("#diary"),"Casa tua."],
[/^(drp|drop|il drop|il drp|apri (il )?(drp|drop))$/,()=>X.enterDrop("#drop"),""],
[/a caso|casual|sorpren|stupisc|random|non so (cosa|che)|decidi tu|fai tu|annoi/,()=>X.enterDrop("#drop"),""]];
const COME=[ /* domande su come si fa: [riconosci, risposta, tasti] */
[/gold drop|(vinc|funzion|prend).*cart|carta d oro|carte d oro|\bgold\b|puntat|puntar|scommett/,()=>({t:"Droppa un pezzo, poi nel Diary tocca Gold Drop e punta su chi sta per esplodere. Hai 20 minuti per ripensarci. Se in settimana ci credono in tanti, la carta è tua.",b:[["Vai al Diary",()=>vai("#diary")],["Vedi l'album",()=>vai("#gold"),1]],look:"oro"})],
[/(come|cosa|che).*(dropp)|tasto droppa|droppare/,()=>({t:"Apri DRP e tocca la goccia su un pezzo che ti gasa. Finisce nel tuo drop della settimana, nel Diary.",b:[["Apri DRP",()=>dentro("#drop")]]})],
[/figurin|artisti preferit/,()=>({t:"Gli artisti preferiti stanno nel Diary. Tocca Modifica e scegli i tuoi.",b:[["Vai al Diary",()=>vai("#diary")]]})],
[/mi piace|cuore|preferit|salvat|salvar|salvo/,()=>({t:"Tocca Salva sotto a un video, o il cuore dentro DRP. Li ritrovi nel Diary.",b:[["I miei mi piace",()=>vai("#diary")]]})],
[/install|icona|scaric.*app|app.*(telefono|store)|schermata/,()=>({t:/iP(hone|ad|od)/.test(navigator.userAgent)?"In Safari tocca Condividi, poi Aggiungi alla schermata Home.":"Apri il menu del browser e tocca Installa app, o Aggiungi a schermata Home."})],
[/audio|volume|non si sente|\bmuto\b/,()=>({t:"Se parte muto, tocca il tasto dell'audio in alto. Poi controlla che il telefono non sia in silenzioso."})],
[/non (parte|funziona|va|carica)|\bbug\b|rotto|si blocca|errore/,()=>({t:"Chiudi e riapri l'app, di solito si sistema. Se è un video, prova Apri su YouTube.",u:"boh",b:[["Segnalalo a noi",()=>vai("#sponsor"),1]]})],
[/cancell.*(account|dati|profilo)|elimin.*(account|dati|profilo)|privacy/,()=>({t:"Trovi tutto nella pagina della privacy, anche come farti cancellare.",b:[["Apri la privacy",()=>{location.href="privacy.html"}]]})],
[/\b(login|loggar|accedere|accesso|registrar|iscriver|account)|come entro|entrare/,()=>({t:"Si entra con Google, dal Diary. Così i tuoi video ti seguono su ogni telefono.",b:[["Vai al Diary",()=>vai("#diary")]]})],
[/nickname|foto profilo|cambi.*(foto|faccia|nome|colore)/,()=>({t:"Nel Diary: tocca la faccia per cambiarla. Nome e colore sono più in basso.",b:[["Vai al Diary",()=>vai("#diary")]]})],
[/condivid|mandar.*(amic|a un)/,()=>({t:"Apri il video e tocca Condividi. Chi riceve il link lo vede partire qui."})],
[/scad|365|un anno|quanto (resta|dura)|pezzi vecchi|perche non c e/,()=>({t:"Qui vive solo la musica dell'ultimo anno. Al giorno 366 un pezzo esce, e fa spazio."})],
[/quant[ie] (video|pezzi|canzoni|contenuti|artisti)/,()=>({t:"Abbastanza da farti fare tardi stasera.",u:"felice"})],
[/chi (ha (fatto|creato|inventato)|ti ha)|di chi e (l app|drp)|chi c e dietro/,()=>({t:"Luca. Io sono caduto qui dentro e ci sono rimasto."})],
[/(cos e|cosa e|che cos e|a cosa serve|come funziona) (drp|drop|quest app|l app|questa app|qui)|come funziona$|che musica c e|cosa c e qui/,()=>({t:"Un anno di musica italiana, da guardare. Scorri, droppi quello che ti gasa e ti fai il tuo Diary.",b:[["Fammi fare un giro",giro],["Apri DRP",()=>dentro("#drop"),1]]})]];
const CHIAC=[
[/sei (una |un )?(vera )?(ai|ia|intelligenza|robot|bot|chatgpt|umana|vera)|intelligenza artificiale/,()=>({t:"Sono una goccia. Conosco DRP a memoria, ma non sono una vera intelligenza artificiale. Per ora."})],
[/graffett|clippy|\bword\b/,()=>({t:"La graffetta? Una leggenda. Io però ho il cappuccio.",u:"felice"})],
[/chi sei|come ti chiami|cosa sei|presentati/,()=>({t:"Drop. Quello col cappuccio. Dimmi cosa cerchi, ti ci porto.",b:BASE()})],
[/cosa (sai|puoi) fare|che sai fare|aiut|\bhelp\b|non capisco|come si usa/,()=>({t:"Trovo pezzi, artisti e registi, ti porto dove vuoi e ti dico come si fa. Prova.",b:[["Fammi fare un giro",giro],["Consigliami un pezzo","consigliami un pezzo"],["Cosa sono le Gold Drop?","cosa sono le gold drop"]]})],
[/barzellett|fammi ridere|battuta/,()=>({t:scegli(["Una goccia entra in un bar. Il barista: liscia o gassata? Gasata, sempre.","Ho provato a fare il cantante. Dicevano che ero troppo liquido.","Il mio genere preferito? La trap, ma solo se non perde."]),u:"felice",b:[["Un'altra","barzelletta",1]]})],
[/ti amo|ti voglio bene|sei (bell|carin|simpatic|fort|grand|brav|un mito)/,()=>({t:"Lo so. Mettiti in fila.",u:"felice"})],
[/fai schifo|stupid|scem|inutile|idiot|cretin|stronz|vaffan|coglion|merda/,()=>({t:"Scivola via. Sono liquido. Che ascoltiamo?",u:"boh",b:BASE()})],
[/^(grazie|thx|thanks|top|grande|perfetto|bella|ok|okay|va bene)\b/,()=>({t:scegli(["Quando vuoi.","Dovere di goccia.","Sono qui."]),u:"felice"})],
[/che (fai|combini)/,()=>({t:"Gocciolo. Tu?",b:BASE()})],
[/^(ciao|ehi|hey|hei|ue|yo|salve|buongiorno|buonasera|buonanotte|come (stai|va))\b/,()=>({t:scegli(["Ehi. Che cerchiamo?","Eccomi. Dimmi un nome o un umore.","Ciao. Ti serve un pezzo?"]),u:"felice",b:BASE()})]];
const BASE=()=>[["Fammi fare un giro",giro],["Consigliami un pezzo","consigliami un pezzo"],["Sorprendimi",()=>dentro("#drop"),1]];
const dentro=h=>{chiudi();X.enterDrop(h)};

/* ---------- capire cosa cerca ---------- */
const GEN=[[/pop ?punk|\bpunk\b|pogare|\bemo\b/,"Pop-Punk","rosa"],[/\brap\b|\btrap\b|\bdrill\b|hip ?hop|cattiv|caric|palestra|allenar/,"Rap"],[/\bdance\b|ballar|discoteca|\bfesta\b|elettronic|\bhouse\b/,"Dance"],[/\bindie\b|tranquill|rilass|chill|studiare/,"Indie"],[/cantautor|\btrist|piangere|malincon|\bpoetic/,"Cantautori"],[/\brock\b|chitarr/,"Rock"],[/\bpop\b|allegr|estiv/,"Pop"]];
const MES=["gennaio","febbraio","marzo","aprile","maggio","giugno","luglio","agosto","settembre","ottobre","novembre","dicembre"];
const VUOTE=new Set("il lo la i gli le l un uno una di del dello della dei degli delle da dal dalla in nel nella su con per a ad al alla e o che chi cosa mi me ti ci si c d s è sono ho hai vorrei voglio cerco cerca cercami trova trovami fammi dammi dimmi metti mettimi suona apri vai portami porta mostrami mostra vedere sentire ascoltare senti ascolta guardare guarda qualcosa qualche pezzo pezzi canzone canzoni video videoclip clip musica brano brani artista artisti roba tutto tutti tutte altro ancora simile simili tipo come piu meglio miglior migliori migliore bello bella belle belli forte forti genere consigli consiglia consigliami consiglio quale quali quando uscito uscita esce girato gira regista diretto anno mese questo questa quello c'è ce puoi per favore pls bro drop goccia intervista live ultimo ultima famoso famosi solo".split(" "));
const dist=(a,b)=>{if(Math.abs(a.length-b.length)>2)return 9;let p=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const c=[i];for(let j=1;j<=b.length;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=c}return p[b.length]};
const quasi=(a,b)=>a.length>4&&b.length>3&&a[0]===b[0]&&dist(a,b)<=(a.length>7?2:1);
/* nomi che sono anche parole di tutti i giorni: valgono solo se scritti da soli o dopo "di" */
const COMUNI=new Set("alfa ultimo settembre promessa madame cosmo petit clara emma settimana luna blanco astro gaia plant".split(" "));
let nomi=null,nomiN=-1;const NOMI=()=>{const L=tutti();if(nomi&&nomiN===L.length)return nomi;nomiN=L.length;const m=new Map();L.forEach(v=>v[2].split(/\s*(?:,|&|\+|\bfeat\.?)\s*/).forEach(a=>{const k=nz(a);if(k.length>1){if(!m.has(k))m.set(k,{n:a,v:[]});m.get(k).v.push(v)}}));return nomi=m};
const tutti=()=>X.V().concat(X.VA()),perMi=L=>[...new Set(L)].sort(X.piu),veri=L=>X.girati(L).filter(v=>v[5]!=="short");
const artisti=n=>{const s=" "+n+" ",out=[];/* "22 simba", "kidyugi" */const u=n.replace(/ /g,"");if(u.length>4&&!NOMI().has(n))for(const [k,o] of NOMI())if(k.replace(/ /g,"")===u)return [o];
/* "usciti a settembre" è il mese, non il cantante */if(MESE.test(n))return [];let r=s;[...NOMI().entries()].sort((a,b)=>b[0].length-a[0].length).forEach(([k,o])=>{const i=r.indexOf(" "+k+" ");if(i<0)return;if((COMUNI.has(k)||VUOTE.has(k))&&n!==k&&!new RegExp("(^| )(di|da|con|artista|cantante|metti|apri|cerca) "+k+"( |$)").test(n))return;out.push(o);r=r.slice(0,i)+" | "+r.slice(i+k.length+2)});if(out.length)return out;
const W=n.split(" ").filter(w=>!VUOTE.has(w)),c=W.join(" ");if(c.length<4)return [];let best=null,bd=9;NOMI().forEach((o,k)=>{for(const p of new Set([c,...W])){if(!quasi(p,k))continue;const d=dist(p,k);if(d<bd||(d===bd&&o.v.length>best.v.length)){bd=d;best=o}}});return best?[Object.assign({quasi:true},best)]:[]};
const MESE=new RegExp("(usci|nov|video|pezz|canzon|music|\\b(a|ad|in)\\b).*\\b("+MES.join("|")+")\\b");const PAG=4;
const elenco=(t,L,x={})=>{L=perMi(L);const f=(da,t)=>{const o={t,v:L.slice(da,da+PAG),b:[...(x.b||[])],look:x.look||"musica",u:da?"":x.u};resto=L.length>da+PAG?()=>f(da+PAG,"Altri."):null;if(resto)o.b.push(["Altri",()=>{const r=resto&&resto();if(r)mostra(r)},1]);return o};return f(0,t)};
const mostra=r=>{look(r.look);parla(r)};
const uscita=v=>{const p=v[15].split("-");return (+p[2]===1?"primo":+p[2])+" "+MES[+p[1]-1]+" "+p[0]},il=v=>/^(8|11) /.test(uscita(v))?"l'":"il ";
const gusti=()=>{const t={},g={},visti=window.zapSeenHas||(()=>false),miei=[...X.fav(),...X.dr().map(x=>String(x).slice(11))];miei.map(X.byId).filter(Boolean).forEach(v=>{t[v[2]]=(t[v[2]]||0)+1;g[v[10]]=(g[v[10]]||0)+1});const ha=Object.keys(t).length>0,top=Object.keys(g).sort((a,b)=>g[b]-g[a])[0],S=new Set(miei);
const L=veri(X.V()).filter(v=>(v[5]==="mv"||v[5]==="sanremo")&&!S.has(v[0])&&!visti(v[0])&&!X.NODROP.test(v[2]));let R=ha?L.filter(v=>t[v[2]]):[];if(ha&&R.length<8)R=R.concat(L.filter(v=>v[10]===top));if(!R.length)R=L.filter(v=>X.CUORE.test(v[2]));return [ha,R.length?R:L]};
const AIUTO=/suicid|uccider(mi|e me)|ammazzar(mi|e me)|m ammazzo|mi ammazzo|mi uccido|farla finita|togliermi la vita|(voglio|vorrei) morire|non voglio (piu )?vivere|farmi (del )?male|autolesion|mi taglio/;
const rispondi=t0=>{const n=nz(t0);let m;const con=(r,l)=>{look(r.look||l);return r};
/* qualcuno potrebbe star male davvero: niente battute, i numeri giusti (controllati il 25 dic 2026) */
if(AIUTO.test(n))return con({t:"Se stai male davvero, non restare in silenzio. Telefono Azzurro risponde sempre al 19696, Telefono Amico allo 02 2327 2327. In pericolo chiama il 112. Parlane anche con qualcuno di cui ti fidi.",v:tutti().filter(v=>nz(v[1])===n),u:"boh",b:[["Chiama 19696",()=>{location.href="tel:19696"}],["Chiama 112",()=>{location.href="tel:112"},1]]});
if(!n)return {t:"Dimmi un nome, o un umore.",b:BASE()};
if(/^(vattene|vai via|sparisci|nasconditi|sciò|scio|basta|chiudi|levati|togliti|lasciami)/.test(n))return {t:"A posto. Se ti servo, mi riaccendi in Home.",u:"boh",via:1};
if(/^(altr[io]|ancora|altre|di piu|un altr[oa])$/.test(n)){const r=resto&&resto();return con(r||{t:"Finiti. Cambiamo giro?",u:"boh",b:BASE()})}
if(/\b(fammi fare un )?giro\b|\btour\b|mostrami l app|esplor/.test(n))return {fai:giro};
/* titolo esatto: è di sicuro quello che cerca */
const core=n.split(" ").filter(w=>!VUOTE.has(w)).join(" "),T=tutti(),esatto=k=>k?T.filter(v=>nz(v[1])===k||nz(v[1].split(/[(,]/)[0])===k):[];
const A=artisti(n),intero=A.some(a=>nz(a.n)===n);
let E=!intero&&n.length>3&&!/^(ciao|grazie|drop|drp|basta|home|novita)$/.test(n)?esatto(n):[];
/* titolo di più parole dentro la frase: "chi ha girato Tu mi piaci tanto" */
if(!E.length&&!intero){let k="";T.forEach(v=>{const t=nz(v[1].split(/[(,]/)[0]);if(t.length>7&&t.includes(" ")&&t.length>k.length&&(" "+n+" ").includes(" "+t+" "))k=t});if(k){E=esatto(k);const c=E.filter(v=>A.some(a=>!a.quasi&&v[2].includes(a.n)));if(c.length)E=c}}
if(!E.length&&A.length)E=esatto(core.split(" ").filter(w=>!A.some(a=>nz(a.n).split(" ").includes(w))).join(" ")).filter(v=>A.some(a=>v[2].includes(a.n)));
if(!E.length&&core.length>3&&core!==n&&!A.length&&!GEN.some(g=>g[0].test(core))&&/^(metti|mettimi|suona|apri|cerca|cerco|cercami|trova|trovami|fammi|voglio|vorrei|quando|chi|il video|la canzone|canzone)/.test(n))E=esatto(core);
if(!A.length&&/regist|girato|diretto|chi gira/.test(n)&&!E.length)E=T.filter(v=>core&&nz(v[1]).includes(core));
/* registi */
const rg=X.RG().find(g=>n.includes(nz(g.nome)));if(rg)return con(elenco("Girati da "+rg.nome+".",rg.video.map(X.byId).filter(Boolean),{b:[["Tutti i registi",()=>vai("#registi"),1]]}));
if(/regist|girato|diretto/.test(n)&&(E.length||A.length)){const L=perMi(E.length?E:A[0].v),D=L.map(v=>[v,X.RG().find(g=>g.video.includes(v[0]))]).filter(x=>x[1]);if(D.length){const nn=[...new Set(D.map(x=>x[1].nome))];return con(elenco(E.length?"Regia di "+nn.join(" e ")+".":"Per "+A[0].n+(nn.length>1?" hanno girato ":" ha girato ")+nn.join(" e ")+".",D.map(x=>x[0]),{b:[["Tutti i registi",()=>vai("#registi"),1]]}))}return con({t:"Chi l'ha girato non lo so, e non mi invento nomi.",u:"boh",v:L.slice(0,1),b:[["I registi che conosco",()=>vai("#registi")]]})}
if(E.length){E=perMi(E);if(/quando|data|uscit/.test(n))return con({t:"È uscito "+il(E[0])+uscita(E[0])+".",v:E.slice(0,1),look:"musica"});return con(elenco(E.length>1?"Questi si chiamano così.":scegli(["Eccolo.","Trovato.","Questo spacca."]),E,{b:[["Altro di "+X.primo(E[0]),"pezzi di "+X.primo(E[0]),1]],u:"felice"}))}
if(X.FUORI.frase(t0))return con({t:"Qui non c'è. DRP è scelto a mano, uno per uno.",u:"boh",b:BASE()});
/* artisti */
if(A.length){const a=A[0];ulArt=a;let L=a.v,x={},t;if(A.length>1){const due=T.filter(v=>A.every(k=>v[2].includes(k.n)));if(due.length)return con(elenco(A.map(k=>k.n).join(" e ")+", insieme.",due,{u:"felice"}));L=A.flatMap(k=>k.v);return con(elenco(A.map(k=>k.n).join(" e ")+": insieme no, ma ho questi.",L))}
if(/simil|tipo |come /.test(n)){const g={};a.v.forEach(v=>g[v[10]]=(g[v[10]]||0)+1);const G=Object.keys(g).sort((p,q)=>g[q]-g[p])[0];return con(elenco("Se ti piace "+a.n+", prova qui.",veri(X.V()).filter(v=>v[10]===G&&!v[2].includes(a.n)&&!X.NODROP.test(v[2])).filter(v=>v[5]==="mv"||v[5]==="sanremo")))}
if(/shop|merch|magliett|felp|vinil/.test(n))return {t:"Se ha un negozio, è qui dentro.",fai:()=>vai("#negozio"),min:1,tac:5000};
if(/intervist|podcast|parla|documentar/.test(n)){const p=L.filter(v=>v[5]==="talk"||v[5]==="story");if(p.length)return con(elenco(a.n+", a parole sue.",p));t="Interviste non ne ho, ma pezzi sì."}
if(/\blive\b|dal vivo|concert/.test(n)){const p=L.filter(v=>v[5]==="live");if(p.length)return con(elenco(a.n+" dal vivo.",p));t="Live non ne ho, ma questi sì."}
if(/quando|ultim[oa]|nuov[oa]|recent/.test(n)&&nz(a.n)!=="ultimo"){const v=[...L].filter(v=>v[5]!=="talk"&&v[5]!=="story"&&v[5]!=="short").sort((p,q)=>q[15].localeCompare(p[15]))[0];if(v)return con({t:"L'ultimo che ho è uscito "+il(v)+uscita(v)+".",v:[v],b:[["Altro di "+a.n,"pezzi di "+a.n,1]],look:"musica"})}
const punk=L.every(v=>v[10]==="Pop-Punk"),az=L.every(X.ind);return con(elenco(t||(a.quasi?"Intendevi "+a.n+"?":scegli([a.n+". Buona scelta.","Ecco "+a.n+".",a.n+", si vola."])),L,{u:a.quasi?"":"felice",look:punk?"rosa":az?"azzurra":"musica",b:[["Simili","simili a "+a.n,1]]}))}
/* mesi: "usciti a novembre" */
if(!/questo mese/.test(n)&&(m=MES.findIndex(x=>n.split(" ").includes(x)))>-1){const L=veri(X.V()).filter(v=>+v[15].slice(5,7)===m+1&&(v[5]==="mv"||v[5]==="sanremo"));if(L.length)return con(elenco("Usciti a "+MES[m]+".",L))}
if(/chi ha piu (gold|cart)/.test(n))return {t:"I più svegli in circolazione.",fai:()=>casa("scout"),min:1,tac:4500};
if(/cassett|suggeriment|propo(rre|rvi|ngo|sta di un)|(suggerir|segnalar|consigliar)(e|vi) (un |una )?(artist|cantant|band|grupp|nom)/.test(n))return {t:"Scrivi il nome e imbuca.",fai:()=>casa("sug"),min:1,tac:4500};
for(const L of [COME.slice(0,2),CHIAC.slice(0,4)])for(const [r,f] of L)if(r.test(n))return con(f());
if(/consigli|sugger|cosa (ascolto|guardo|metto)|cosa mi (fai|dai)|qualcosa di bello|per me/.test(n)&&!GEN.some(g=>g[0].test(n))){const [ha,L]=gusti();return con(elenco(ha?"Dai tuoi gusti, direi questi.":"Parti da qui, poi mi dici.",L))}
if(/poche views|nascost|nicchia|poco conosciut|underground|chicc/.test(n))return con(elenco("Poche views, tanta roba.",veri(X.V()).filter(v=>v[5]==="mv"&&v[11]>0&&v[11]<5e4&&!X.NODROP.test(v[2]))));
if(/piu (vist|piaciut|amat|ascoltat|famos|bell|fort)|migliori/.test(n)&&!GEN.some(g=>g[0].test(n)))return con(elenco("I più amati di tutto l'anno.",veri(X.V()).filter(v=>v[5]==="mv"||v[5]==="sanremo")));
for(const [r,f,t] of POSTI)if(r.test(n)){const h=f;return {t,fai:h,min:1,tac:4500,subito:!t,u:""}}
for(const [r,g,l] of GEN)if(r.test(n)){const L=veri(X.V()).filter(v=>v[10]===g&&(v[5]==="mv"||v[5]==="sanremo")&&!X.NODROP.test(v[2]));if(L.length)return con(elenco(g==="Pop-Punk"?"Qui si poga.":g==="Cantautori"?"Luci basse.":g==="Rap"?"Alza.":g==="Dance"?"Sposta il tavolo.":g==="Indie"?"Tranquilli, ma non troppo.":g==="Rock"?"Chitarre vere.":"Da cantare in macchina.",L,{look:l||"musica",b:g==="Pop-Punk"?[["DROP PUNK",()=>dentro("#punk")]]:[]}))}
for(const L of [COME.slice(2),CHIAC.slice(4)])for(const [r,f] of L)if(r.test(n))return con(f());
if(/testo|parole|lyrics|accordi/.test(n))return con({t:"I testi non li ho. Io la musica la guardo.",u:"boh"});
/* tutto il resto: come la ricerca dell'app, poi i titoli scritti male */
const W=core.split(" ").filter(Boolean);if(W.length&&core.length>2){let L=T.filter(v=>{const s=" "+nz(v[1]+" "+v[2])+" ";return W.every(w=>s.includes(w.length<4?" "+w+" ":" "+w))});if(!L.length&&core.length>4)L=T.filter(v=>quasi(core,nz(v[1])));if(L.length)return con(elenco("Forse cerchi questo.",L))}
return con({t:scegli(["Non ce l'ho, o non l'ho capita. Dimmi un artista, un titolo o un umore.","Niente, qui mi perdo. Prova con un altro nome o un genere."]),u:"boh",b:BASE()})};
const look=l=>{const p=lookPagina(),c=l==="oro"||l==="rosa"||l==="azzurra"?l:p||"verde";gc.classList.toggle("oro",c==="oro");gc.classList.toggle("rosa",c==="rosa");gc.classList.toggle("azzurra",c==="azzurra");gc.classList.toggle("musica",l==="musica"||l==="rosa"||l==="azzurra");felpa(c)};
const lookPagina=()=>location.hash==="#gold"?"oro":location.hash.startsWith("#s-punk")?"rosa":location.hash.startsWith("#s-indietano")?"azzurra":"";

/* ---------- il giro dell'app ---------- */
let giroN=0,luce=null;const spegni=()=>{if(luce){luce.classList.remove("gc-luce");luce=null}};const giroVia=()=>{spegni();giroN=0};
const GIRO=[[".dropgo","Il cuore è qui. Tocchi, parte un pezzo. Non ti gasa? Scorri.",".dropgo"],["#t10","I dieci del momento. Se ti manca uno, recupera."],["#apd","I più amati. Tienili d'occhio."],["#feat","Usciti da poco, coi videoclip fatti bene."],["#shop","Il merch vero, dai negozi degli artisti."],['nav.tab a[href="#diary"]',"E questo è il Diary. Mi piace, artisti preferiti, Gold Drop: tutta roba tua."]];
const giro=()=>{vai("#home");setTimeout(()=>tappa(1),location.hash==="#home"?80:200)};
const tappa=k=>{spegni();while(k<=GIRO.length){const e=document.querySelector(GIRO[k-1][0]);if(e&&!e.hidden&&e.offsetHeight)break;k++}if(k>GIRO.length)return fine();giroN=k;const [s,t]=GIRO[k-1],e=document.querySelector(s);luce=e;e.classList.add("gc-luce");if(!e.closest(".dock")){scrollTo({top:e.getBoundingClientRect().top+scrollY-84,behavior:fermo?"auto":"smooth"})}look("");const u=k===GIRO.length;parla({t,min:1,b:[[u?"Fatto":"Avanti",()=>u?fine():tappa(k+1)],...(u?[["Apri il Diary",()=>{chiudi();vai("#diary")},1]]:[["Basta così",chiudi,1]])]});giroN=k;spinta(4,-1)};
const fine=()=>{giroVia();scrollTo({top:0,behavior:fermo?"auto":"smooth"});parla({t:"Il resto scoprilo tu. Se ti perdi, toccami.",u:"felice",b:[["Apri DRP",()=>dentro("#drop")],["Consigliami un pezzo","consigliami un pezzo",1]]})};

/* ---------- si accende solo col tasto in Home (Luca: "non fallo partire in automatico"), resta finché l'app è aperta ---------- */
const QUI={"#gold":["Ti mancano delle carte? Ti dico come si vincono.",[["Come si vincono?","cosa sono le gold drop"]]],"#diary":["Casa tua. Ti spiego dove metto le cose?",[["Gli artisti preferiti","artisti preferiti"],["Le Gold Drop","cosa sono le gold drop",1]]],"#registi":["Qui c'è chi sta dietro la camera. Dimmi un artista e ti dico chi lo gira.",[]],"#s-mv":["Cerchi un pezzo? Ti do una mano.",[["Consigliami un pezzo","consigliami un pezzo"],["Poche views","poche views",1]]]};
addEventListener("hashchange",()=>{if(!acceso)return;look("");if(giroN)giroVia();if(aperto&&!q("#gcf.min")&&!q("#gcq")?.value)chiudi()});
const SS="jerks-gc-on",tasto=document.getElementById("gcon");
const stato=on=>{acceso=on;gc.classList.toggle("su",on);try{on?sessionStorage.setItem(SS,"1"):sessionStorage.removeItem(SS)}catch(_){}if(!tasto)return;tasto.classList.toggle("su",on);tasto.querySelector("b").textContent=on?"Drop è con te":"Hai bisogno di aiuto?";tasto.querySelector(".gn-p").textContent=on?"Spegni Drop":"Attiva Drop"};
/* il palco dell'entrata e dell'uscita: buio, scritta grande, pozza, goccia e lui in grande */
let scena=null;const VOLA="cubic-bezier(.5,0,.3,1)";
const palco=t=>{const o=document.createElement("div");scena=o;o.id="gcs";o.setAttribute("aria-hidden","true");o.innerHTML=`<div class="gs-b"></div><div class="gs-t">${[...t].map((l,i)=>`<i style="--i:${i}">${l}</i>`).join("")}</div><div class="gs-p"><i></i><i></i><i></i></div><svg class="gs-g" viewBox="0 0 24 24"><path d="M12 1.800c3.600 4.600 7.400 8.600 7.400 13a7.400 7.400 0 0 1-14.800 0c0-4.400 3.800-8.400 7.400-13z" fill="#21e27c"/></svg><div class="gs-m"><div class="gs-f"><img src="${tasto?.querySelector("img")?.src||"goccia/felpa-verde.webp?v="+VV}" alt=""><svg viewBox="0 0 460 552"><g transform="translate(186 280) scale(-1 1)"><path/></g><g transform="translate(273 280)"><path/></g></svg></div></div>`;
document.body.appendChild(o);const O=[...o.querySelectorAll(".gs-f path")],T=[];return {o,f:o.querySelector(".gs-f"),occhi:u=>O.forEach(e=>e.setAttribute("d",OC[u])),fra:(ms,f)=>T.push(setTimeout(f,ms)),via:()=>{T.forEach(clearTimeout);o.remove();scena=null;gc.style.visibility=""}}};
/* da dove sta in grande a dove sta nella barra */
const versoBarra=f=>{const a=f.getBoundingClientRect(),b=q("img.gc-s").getBoundingClientRect();return `translate(${b.left+b.width/2-a.left-a.width/2}px,${b.top+b.height/2-a.top-a.height/2}px) scale(${b.width/a.width})`};
/* Uscita di scena: salta dalla barra al centro, saluta, si tuffa nella pozza, la pozza torna goccia e vola via. Un tocco la salta. */
const congeda=()=>{if(scena||!acceso)return;chiudi();umore("");if(fermo||!btn.animate)return stato(false);navigator.vibrate&&navigator.vibrate(8);
const {o,f,occhi,fra,via}=palco("CIAO");let finita=false;const fine_=()=>{if(finita)return;finita=true;via();stato(false)};o.classList.add("esce");occhi("");
const da=versoBarra(f);gc.style.visibility="hidden";f.animate([{transform:da},{transform:"translateY(-30px) scale(1.03)",offset:.8,easing:"ease-in-out"},{transform:"none"}],{duration:620,easing:VOLA});
fra(630,()=>o.classList.add("qui"));fra(760,()=>occhi("felice"));fra(1380,()=>occhi("dorme"));
fra(1500,()=>{f.animate([{transform:"none"},{transform:"translateY(-5%) scale(.97,1.04)",offset:.32,easing:"cubic-bezier(.6,0,.9,.5)"},{transform:"translateY(108%) scale(.88,1.1)"}],{duration:560,easing:"ease-out",fill:"forwards"})});
fra(1960,()=>{navigator.vibrate&&navigator.vibrate([12,40,22]);o.classList.add("tuffo")});fra(2720,fine_);fra(4200,fine_);
o.addEventListener("pointerdown",e=>{e.preventDefault();fine_()})};
const saluta=()=>{const primo=!M.ok;M.ok=1;salva();sveglia();parla({t:primo?"Bella, sono Drop. Che ti serve?":scegli(["Rieccomi. Che ti serve?","Eccomi. Che cerchiamo?"]),u:"felice",b:BASE()})};
/* Entrata in scena: la goccia cade, si apre una pozza, dalla pozza esce lui, apre gli occhi e va a sedersi nella barra. Un tocco la salta. */
const entra=()=>{if(scena||acceso)return;navigator.vibrate&&navigator.vibrate(8);look("");if(fermo||!Element.prototype.animate){stato(true);return saluta()}
const {o,f,occhi,fra,via:togli}=palco("DROP");occhi("dorme");let finita=false;
const via=()=>{if(finita)return;finita=true;togli();stato(true);schizzi();salta();saluta()};
const vola=()=>{stato(true);gc.style.visibility="hidden";const a=versoBarra(f);o.classList.add("va");f.animate([{transform:"none"},{transform:"translateY(-26px) scale(1.04,.98)",offset:.22,easing:VOLA},{transform:a}],{duration:620,easing:"ease-out",fill:"forwards"}).onfinish=via};
fra(470,()=>{o.classList.add("ton");navigator.vibrate&&navigator.vibrate([22,40,12])});fra(1450,()=>{occhi("");o.classList.add("apre")});fra(1880,()=>occhi("felice"));fra(2420,()=>occhi(""));fra(2560,vola);
/* se la pagina resta indietro, entra lo stesso */
fra(4200,via);
o.addEventListener("pointerdown",e=>{e.preventDefault();via()})};
tasto?.addEventListener("click",()=>acceso?congeda():entra());
const apri=()=>{sveglia();look("");const h=QUI[location.hash];parla({t:h?h[0]:scegli(["Che cerchiamo?","Dimmi un artista, un titolo o un umore.","Parla, ti ascolto."]),u:"felice",b:h?h[1]:BASE()});if(matchMedia("(hover:hover) and (pointer:fine)").matches)q("#gcq").focus()};
btn.addEventListener("click",()=>{navigator.vibrate&&navigator.vibrate(8);aperto?chiudi():apri()});
document.addEventListener("pointerdown",e=>{if(aperto&&!giroN&&!gc.contains(e.target)&&!e.target.closest(".modal,#gcs"))chiudi()});
/* se scorri la pagina il fumetto si toglie di mezzo */
addEventListener("wheel",e=>{if(aperto&&!giroN&&!gc.contains(e.target)&&!q("#gcq")?.value)chiudi()},{passive:true});
addEventListener("keydown",e=>{if(e.key==="Escape"&&aperto&&visibile()){chiudi();btn.focus()}});
look("");try{if(sessionStorage.getItem(SS))stato(true)}catch(_){}
window.zapGoccia={rispondi,parla,umore,look,chiudi,entra,congeda};
/* tasto toccato prima che arrivasse questo file */
if(window.DRPA){window.DRPA=0;entra()}
})();
