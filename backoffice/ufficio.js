// Il backoffice di DRP: da qui Luca manda avanti l'app dal telefono. Si arriva dal suo Diary.
// Chi può entrare lo decidono le regole di Firestore (firestore.rules, capo()): questa pagina nasconde i tasti agli altri, ma non è lei a proteggere i dati.
// Due modi di agire:
//   subito            proposte, segnalazioni, commenti, articoli: si scrive in Firestore. Dove non si può tornare indietro si aspettano sei secondi, con "Annulla"
//   al giro dopo      tutto quello che sta nei file del repo: qui si scrive un comando in "comandi", lo esegue GitHub (aggiorna/ufficio.py), e dal Registro si annulla
// I testi degli utenti entrano solo come testo (el), mai come html.
const FB = {
  apiKey: "AIzaSyCThqSwZjYQyBq1p1aplv0BVjgebVsIJzk",
  authDomain: "jerks-app.firebaseapp.com",
  projectId: "jerks-app",
  storageBucket: "jerks-app.firebasestorage.app",
  messagingSenderId: "983334589149",
  appId: "1:983334589149:web:d2d0944358dbc3bdb48134"
};
const FOND = "sOysWpSYUITi2WzErwbY1SjX8lC3",
  DB = "https://firestore.googleapis.com/v1/projects/jerks-app/databases/(default)/documents",
  SUBITO = "https://drp-subito.lucathewallband.workers.dev",
  REPO = "lucathewallband-a11y/jerks",
  GENERI = {
    Pop: "Pop",
    Rap: "Rap",
    Indie: "Indie",
    Rock: "Rock",
    "Pop-Punk": "Punk",
    Cantautori: "Cantautori",
    Dance: "Dance",
    Indietano: "Lava Music"
  },
  POSTI = {
    top: "In cima alla Home",
    home: "Tra le file della Home",
    "s-mv": "Pagina Archivio",
    "s-live": "Pagina Archivio live",
    "s-punk": "Punk",
    "s-lava": "Lava Music",
    "s-trap": "Trap Zone",
    "s-mundi": "Drop Mundi",
    "s-bolo": "Bolo Drop",
    "s-liguria": "Drop Liguria",
    "s-story": "Documentari e speciali",
    "s-talk": "Podcast e interviste"
  },
  ATTESA = 6000;

const $ = i => document.getElementById(i);
/* el("p", "classe", figli...): le stringhe diventano testo */
const el = (tag, cls, ...figli) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  e.append(...figli.filter(x => x != null && x !== false));
  return e;
};
const tasto = (testo, fa, cls = "t") => {
  const b = el("button", cls, testo);
  b.type = "button";
  b.addEventListener("click", () => premi(b, fa));
  return b;
};
/* finché il lavoro non è finito il tasto lo fa vedere, e un secondo tocco non lo fa partire due volte */
const premi = async (b, fa) => {
  if (b.ariaBusy === "true") return;
  const r = fa(b);
  if (!(r instanceof Promise)) return;
  b.ariaBusy = "true";
  try {
    await r;
  } finally {
    b.ariaBusy = null;
  }
};
/* l'iPhone accende :active solo se qualcuno ascolta il tocco: senza questo i tasti sembrano fermi */
document.addEventListener("touchstart", () => {}, { passive: true });
/* dopo che l'iPhone ha messo via l'app, il filo col database può restare appeso per sempre: meglio dirlo che stare zitti */
const entro = (p, s = 12) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(Error("troppo tempo")), s * 1000))]);
const porta = (testo, href, cls = "") => {
  const a = el("a", cls, testo);
  a.href = href;
  if (/^https:/.test(href)) {
    a.target = "_blank";
    a.rel = "noopener noreferrer";
  }
  return a;
};
const piano = s =>
  String(s)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
const fa = ms => {
  const m = Math.max(0, Math.round((Date.now() - ms) / 6e4));
  return m < 1
    ? "adesso"
    : m < 60
      ? m + " min fa"
      : m < 1440
        ? Math.round(m / 60) + " h fa"
        : m < 2880
          ? "ieri"
          : Math.round(m / 1440) + " giorni fa";
};
const ms = t => (t && t.toMillis ? t.toMillis() : Date.now());
/* gli orari scritti dagli script sono quelli italiani, senza fuso */
const roma = s => Date.now() - (new Date(new Date().toLocaleString("en-US", { timeZone: "Europe/Rome" })) - new Date(s));
const video = s => (/(?:v=|youtu\.be\/|shorts\/|embed\/|live\/|\/v\/|#v-)([\w-]{11})(?![\w-])/.exec(s) || [])[1] || "";
const canale = s => (/(?:channel\/)?(UC[\w-]{22})(?![\w-])/.exec(s) || [])[1] || (/(@[\p{L}\p{N}_.-]{3,30})/u.exec(s) || [])[1] || video(s);
/* "ARTISTA - Titolo (Official Video)" -> [artista, titolo] */
const legge = (t, di) => {
  const p = t
    .replace(/\s*[([][^)\]]*(official|ufficiale|video|audio|visual|lyric|prod|remaster|\b4k\b|\bhd\b)[^)\]]*[)\]]/gi, "")
    .trim()
    .split(/\s+[-–—|]\s+/);
  return p.length > 1 ? [p[0], p[1]] : [di.replace(/\s*(- Topic|VEVO|Official|Ufficiale)\s*$/i, ""), p[0]];
};
const foto = v => {
  const i = el("img");
  i.alt = "";
  i.loading = "lazy";
  i.src = `https://i.ytimg.com/vi/${v}/mqdefault.jpg`;
  const b = tasto(i, () => guarda(v), "foto");
  b.setAttribute("aria-label", "Guarda il video");
  return b;
};

// ---------- fogli, conferme, annulla ----------
let risposta = null;
const foglio = (...figli) => {
  $("fo").replaceChildren(...figli.filter(Boolean));
  if (!$("foglio").open) $("foglio").showModal();
  $("foglio").scrollTop = 0;
};
const chiudi = () => $("foglio").open && $("foglio").close();
$("foglio").addEventListener("close", () => {
  $("fo").replaceChildren(); /* il video si ferma */
  risposta && risposta(false);
  risposta = null;
});
$("foglio").addEventListener("click", e => e.target === $("foglio") && chiudi());
const chiedi = (titolo, testo, si, rosso) =>
  new Promise(r => {
    foglio(
      el("h2", "", titolo),
      testo && el("p", "", testo),
      el(
        "div",
        "tasti",
        tasto("No", chiudi),
        tasto(
          si,
          () => {
            risposta = null;
            chiudi();
            r(true);
          },
          rosso ? "b no" : "b"
        )
      )
    );
    risposta = r;
  });
const guarda = v => {
  const i = el("iframe");
  i.src = `https://www.youtube-nocookie.com/embed/${v}?autoplay=1&playsinline=1`;
  i.allow = "autoplay; encrypted-media; fullscreen";
  i.title = "Video";
  foglio(i, el("div", "tasti", porta("Apri su YouTube", "https://www.youtube.com/watch?v=" + v, "t"), tasto("Chiudi", chiudi)));
};
let dT = 0;
const detto = (testo, annulla) => {
  clearTimeout(dT);
  const D = $("detto"),
    b = D.querySelector("button");
  D.querySelector("span").textContent = testo;
  b.hidden = !annulla;
  b.onclick = () => {
    D.hidden = true;
    annulla();
  };
  D.hidden = false;
  dT = setTimeout(() => (D.hidden = true), annulla ? ATTESA : 3500);
};
/* Quello che in Firestore non si può rimettere parte dopo sei secondi: fino ad allora "Annulla" lo ferma. Se si esce dalla pagina parte subito. */
let sospeso = null;
const parte = async () => {
  const s = sospeso;
  sospeso = null;
  if (!s) return;
  clearTimeout(s.t);
  try {
    await entro(s.fa());
  } catch (e) {
    console.warn("backoffice", e);
    s.riga.hidden = false;
    conta();
    detto("Non è andata. Riprova.");
  }
};
/* anche = cos'altro disfare se si annulla */
const traPoco = (testo, riga, fa, anche) => {
  parte();
  riga.hidden = true;
  conta();
  sospeso = { fa, riga, t: setTimeout(parte, ATTESA) };
  detto(testo, () => {
    clearTimeout(sospeso && sospeso.t);
    sospeso = null;
    riga.hidden = false;
    conta();
    anche && anche().catch(() => detto("Non si annulla da qui. Guarda nel Registro."));
  });
};
document.addEventListener("visibilitychange", () => document.hidden && parte());
addEventListener("pagehide", parte);

// ---------- Firebase ----------
const FV = "https://www.gstatic.com/firebasejs/13.5.1/firebase-";
const caduta = () => {
  $("pm").textContent = "Non c'è rete.";
  $("entra").textContent = "Riprova";
  $("entra").hidden = false;
  $("entra").onclick = () => location.reload();
};
const [mApp, mAuth, F] = await Promise.all(["app.js", "auth.js", "firestore.js"].map(f => import(FV + f))).catch(e => {
  caduta();
  throw e;
});
const app = mApp.initializeApp(FB),
  auth = mAuth.getAuth(app),
  /* col motore di Safari il filo normale può restare appeso senza dire niente, in lettura e in scrittura (visto il 2 gen 2027): richieste brevi, che arrivano sempre */
  db = F.initializeFirestore(app, { experimentalForceLongPolling: true }),
  G = new mAuth.GoogleAuthProvider();
G.setCustomParameters({ prompt: "select_account" });
const capo = () => !!auth.currentUser && auth.currentUser.uid === FOND;
/* sempre dal server: con poca rete Firestore risponde "vuoto" dalla memoria, e qui sembrerebbe che non aspetta niente */
const leggi = async (raccolta, ...w) =>
  (await entro(F.getDocsFromServer(F.query(F.collection(db, raccolta), ...w)))).docs.map(d => ({ id: d.id, ref: d.ref, ...d.data() }));
const quanti = async (raccolta, ...w) => (await entro(F.getCountFromServer(F.query(F.collection(db, raccolta), ...w)))).data().count;
const gettone = async () => ({ Authorization: "Bearer " + (await auth.currentUser.getIdToken()), "Content-Type": "application/json" });
/* solo i nickname: i profili interi si portano dietro le foto */
const NOMI = new Map();
const nomi = async L => {
  const V = [...new Set(L)].filter(u => u && !NOMI.has(u)).slice(0, 100);
  if (V.length)
    try {
      const R = DB.slice(DB.indexOf("projects/")),
        r = await fetch(DB + ":batchGet", {
          method: "POST",
          headers: await gettone(),
          body: JSON.stringify({ documents: V.map(u => `${R}/profiles/${u}`), mask: { fieldPaths: ["n"] } })
        });
      for (const x of r.ok ? await r.json() : []) {
        const d = x.found;
        if (d) NOMI.set(d.name.split("/").pop(), (d.fields && d.fields.n && d.fields.n.stringValue) || "Senza nome");
      }
    } catch (e) {
      console.warn("backoffice", e);
    }
  return u => NOMI.get(u) || "Senza profilo";
};
const subito = async corpo => {
  const r = await fetch(SUBITO + "/fermi", { method: "POST", headers: await gettone(), body: JSON.stringify(corpo || {}) });
  if (!r.ok) throw Error("subito " + r.status);
  return r.json();
};
/* i file del repo: ?t= passa oltre alla copia sul telefono (sw.js) */
const file = async f => {
  const r = await entro(fetch("../" + f + "?t=" + Date.now(), { cache: "no-store" }), 20);
  if (!r.ok) throw Error(f + " " + r.status);
  return r.json();
};

/* mi piace e visualizzazioni: stanno solo in Firestore (aggiorna/numeri.py) */
const numeri = async () => {
  const r = await entro(fetch(DB + "/pubblico/numeri", { cache: "no-store" }), 20);
  if (!r.ok) throw Error("numeri " + r.status);
  return Object.fromEntries(Object.entries((await r.json()).fields).map(([k, v]) => [k, v.stringValue || v.integerValue || ""]));
};

// ---------- quello che sa la pagina ----------
let S = {}; // C catalogo (righe), su = Map id -> riga, talenti, proposti, fatti, banner, comandi, accettati, acceso
const carica = async () => {
  const [cat, talenti, proposti, fatti, banner, comandi, accettati, num] = await Promise.all([
    file("catalogo.json"),
    file("aggiorna/talenti.json"),
    file("aggiorna/proposti.json"),
    file("aggiorna/ufficio.json").catch(() => []),
    file("banner.json"),
    leggi("comandi", F.orderBy("t", "desc"), F.limit(100)).catch(e => {
      if (e.code === "permission-denied") return null;
      throw e;
    }),
    leggi("accettati", F.orderBy("t", "desc"), F.limit(40)),
    numeri().catch(() => ({ x: "" }))
  ]);
  const viste = new Map(num.x.split(" ").map(r => [r.slice(0, 11), parseInt(r.split(":")[2], 36) || 0]));
  const C = cat.id.map((id, k) => ({
    id,
    a: cat.artista[k],
    b: cat.titolo[k],
    g: cat.generi[cat.genere[k]],
    s: cat.sezioni[cat.sezione[k]],
    q: cat.quando[k],
    v: viste.get(id) || 0
  }));
  const gia = new Set(fatti.map(r => r.id));
  S = {
    C,
    su: new Map(C.map(x => [x.id, x])),
    talenti,
    proposti,
    fatti,
    banner,
    accettati,
    acceso: !!comandi,
    comandi: (comandi || []).filter(c => !gia.has(c.id))
  };
  /* i comandi già eseguiti si tolgono da qui: GitHub li ricorda in ufficio.json */
  for (const c of comandi || []) if (gia.has(c.id) && Date.now() - +c.id > 15 * 864e5) F.deleteDoc(c.ref).catch(() => {});
  $("spento").hidden = S.acceso;
  $("spento").replaceChildren(
    "Togliere, correggere, seguire ed escludere si accendono quando incolli le regole nuove nel database. ",
    porta("Apri le regole", "https://console.firebase.google.com/project/jerks-app/firestore/databases/-default-/security/rules")
  );
};
let ultimo = 0;
const comanda = async (c, testo, torna) => {
  const id = String((ultimo = Math.max(Date.now(), ultimo + 1))),
    ref = F.doc(db, "comandi", id);
  try {
    await entro(F.setDoc(ref, { ...c, t: F.serverTimestamp() }));
  } catch (e) {
    F.deleteDoc(ref).catch(() => {}); /* se era solo in ritardo non deve partire lo stesso */
    throw e;
  }
  const r = { id, ref, ...c };
  S.comandi.unshift(r);
  const disegna = () => ({ musica: lista, registro })[dove()]?.();
  disegna();
  detto(testo, async () => {
    try {
      await ritira(r);
      torna && torna();
      disegna();
    } catch (_) {
      detto("Non si annulla da qui. Guarda nel Registro.");
    }
  });
  return r;
};
const ritira = async c => {
  await entro(F.deleteDoc(c.ref));
  S.comandi = S.comandi.filter(x => x.id !== c.id);
};
const inFila = v => S.comandi.find(c => c.v === v && /togli|correggi/.test(c.c));
const scelta = (opzioni, valore) => {
  const s = el("select");
  for (const [k, t] of Object.entries(opzioni)) s.append(new Option(t, k));
  s.value = valore || "";
  return s;
};
const campo = (testo, x, prop = {}) => {
  Object.assign(x, prop);
  return el("label", "", testo, x);
};
const pulito = i => i.value.trim().replace(/\s+/g, " ");
/* un modulo in un foglio: fa() torna una frase se manca qualcosa, sennò si chiude */
const modulo = (titolo, campi, si, fa, sotto) => {
  const m = el("p", "male"),
    b = tasto(
      si,
      async () => {
        b.disabled = true;
        m.textContent = "";
        try {
          const no = await fa();
          if (!no) return chiudi();
          m.textContent = no;
        } catch (e) {
          console.warn("backoffice", e);
          m.textContent = "Non è andata. Riprova.";
        }
        b.disabled = false;
      },
      "b"
    );
  foglio(el("h2", "", titolo), ...campi, sotto, m, el("div", "tasti", tasto("Chiudi", chiudi), b));
  return m;
};

// ---------- i moduli ----------
/* si = va su DRP al prossimo giro (aggiorna/proposti.py). richiesta = la proposta di un utente, che viene a sapere del sì */
const accetta = async (v, a, b, g, richiesta) => {
  const w = F.writeBatch(db),
    ref = F.doc(db, "accettati", v);
  if (richiesta) w.update(richiesta, { s: 1 });
  w.set(ref, { a, b, g, t: F.serverTimestamp() });
  await entro(w.commit());
  S.accettati = [{ id: v, ref, a, b, g }, ...S.accettati.filter(x => x.id !== v)];
  return ref;
};
const mettiVideo = (o = {}, poi) => {
  const l = el("input"),
    a = el("input"),
    b = el("input"),
    g = scelta({ "": "Scegli", ...GENERI }, o.g);
  a.value = o.a || "";
  b.value = o.b || "";
  const cerca = async () => {
    const v = video(l.value);
    if (!v) return;
    try {
      const r = await (await fetch("https://www.youtube.com/oembed?format=json&url=https://www.youtube.com/watch?v=" + v)).json();
      if (video(l.value) === v) [a.value, b.value] = legge(r.title || "", r.author_name || "");
    } catch (_) {}
  };
  l.addEventListener("input", cerca);
  modulo(
    o.v ? "Approva" : "Metti un video",
    [
      !o.v && campo("Link YouTube", l, { inputMode: "url", autocomplete: "off" }),
      campo("Artista", a, { maxLength: 60 }),
      campo("Titolo", b, { maxLength: 80 }),
      campo("Genere", g)
    ],
    o.v ? "Approva" : "Mettilo su DRP",
    async () => {
      const v = o.v || video(l.value),
        A = pulito(a),
        B = pulito(b);
      if (!v) return "Questo non è il link di un video YouTube.";
      if (S.su.has(v)) return "Questo video è già su DRP.";
      if (A.length < 2 || !B) return "Servono artista e titolo.";
      if (!g.value) return "Scegli il genere.";
      await accetta(v, A, B, g.value, o.ref);
      poi && poi();
      detto("Entra al prossimo giro. Si annulla dal Registro.");
    }
  );
};
const segui = (nome = "", poi) => {
  const a = el("input"),
    l = el("input"),
    g = scelta({ "": "Scegli", ...GENERI });
  a.value = nome;
  modulo(
    "Segui un artista",
    [
      campo("Artista", a, { maxLength: 60 }),
      campo("Link del suo canale o di un suo video", l, { inputMode: "url", autocomplete: "off" }),
      nome && porta("Cercalo su YouTube", "https://www.youtube.com/results?search_query=" + encodeURIComponent(nome)),
      campo("Genere", g)
    ],
    "Segui",
    async () => {
      const A = pulito(a),
        v = canale(l.value);
      if (A.length < 2) return "Manca il nome.";
      if (!v) return "Serve il link del canale o di un video.";
      if (!g.value) return "Scegli il genere.";
      const r = await comanda({ c: "segui", a: A, v, g: g.value }, "In fila: segui " + A);
      poi && poi(r);
    }
  );
};
const escludi = () => {
  const a = el("input"),
    n = el("p"),
    suoi = () => {
      const k = piano(a.value);
      return k.length < 2 ? [] : S.C.filter(x => ` ${piano(x.a + " " + x.b)} `.includes(` ${k} `));
    };
  a.addEventListener("input", () => {
    const L = suoi();
    n.textContent = L.length
      ? `Spariscono ${L.length === 1 ? "1 video" : L.length + " video"}: ${[...new Set(L.map(x => x.a))].slice(0, 6).join("; ")}`
      : pulito(a).length > 1
        ? "Adesso su DRP non c'è."
        : "";
  });
  modulo("Escludi un artista", [campo("Artista", a, { maxLength: 60 }), n], "Escludi da tutta DRP", async () => {
    const A = pulito(a);
    if (piano(A).length < 2) return "Manca il nome.";
    await comanda({ c: "escludi", a: A }, "In fila: escludi " + A);
  });
};
const correggi = x => {
  const a = el("input"),
    b = el("input"),
    g = scelta(GENERI, x.g);
  a.value = x.a;
  b.value = x.b;
  modulo(
    "Correggi",
    [campo("Artista", a, { maxLength: 80 }), campo("Titolo", b, { maxLength: 120 }), campo("Genere", g)],
    "Correggi",
    async () => {
      const A = pulito(a),
        B = pulito(b);
      if (A.length < 2 || !B) return "Servono artista e titolo.";
      if (A === x.a && B === x.b && g.value === x.g) return "Non è cambiato niente.";
      await comanda({ c: "correggi", v: x.id, a: A, b: B, g: g.value }, "In fila: correggi " + B);
    }
  );
};
const nuovoBanner = () => {
  const n = el("input"),
    l = el("input"),
    i = el("input"),
    p = scelta(POSTI, "home"),
    d = el("input"),
    e = el("input"),
    im = el("img", "ban");
  im.hidden = true;
  im.alt = "";
  i.addEventListener("input", () => {
    im.hidden = !/^https:\/\/\S+$/.test(i.value.trim());
    if (!im.hidden) im.src = i.value.trim();
  });
  im.addEventListener("error", () => (im.hidden = true));
  const url = s => /^https:\/\/[^\s"<>]+$/.test(s);
  modulo(
    "Nuovo banner",
    [
      campo("Nome dello sponsor", n, { maxLength: 60 }),
      campo("Dove porta", l, { inputMode: "url", placeholder: "https://" }),
      campo("Link dell'immagine", i, { inputMode: "url", placeholder: "https://" }),
      im,
      campo("Posto", p),
      el("div", "due", campo("Dal", d, { type: "date" }), campo("Al", e, { type: "date" }))
    ],
    "Metti il banner",
    async () => {
      const L = l.value.trim(),
        I = i.value.trim();
      if (!pulito(n)) return "Manca il nome.";
      if (!url(L)) return "Il link deve cominciare con https.";
      if (I && !url(I)) return "Il link dell'immagine deve cominciare con https.";
      if (d.value && e.value && e.value < d.value) return "Finisce prima di cominciare.";
      const o = { c: "banner", a: pulito(n), l: L, i: I, p: p.value, d: d.value, e: e.value };
      await comanda(Object.fromEntries(Object.entries(o).filter(x => x[1])), "In fila: banner " + o.a);
    }
  );
};

// ---------- Da fare ----------
const conta = () => {
  let t = 0;
  for (const b of $("fare").querySelectorAll(".blocco")) {
    const n = b.querySelectorAll(".riga:not([hidden])").length;
    b.hidden = !n && !b.querySelector(".male");
    b.querySelector("h2 small").textContent = n || "";
    t += n;
  }
  const v = $("fare").querySelector(".grande");
  if (v) v.hidden = !!$("fare").querySelector(".blocco:not([hidden])");
  $("nf").textContent = t;
  $("nf").hidden = !t;
};
/* un blocco legge le sue cose da solo: se uno non risponde gli altri si vedono lo stesso */
const blocco = async (titolo, prendi) => {
  const b = el("div", "blocco", el("h2", "", titolo + " ", el("small")));
  try {
    b.append(...(await prendi()));
  } catch (e) {
    console.warn("backoffice", titolo, e);
    b.append(el("p", "male", "Non si legge. Tocca Aggiorna."));
  }
  return b;
};
const sotto = k =>
  k.startsWith("v:")
    ? (x => (x ? `${x.a} - ${x.b}` : "Un video"))(S.su.get(k.slice(2)))
    : k.startsWith("m:")
      ? "Drop Magazine"
      : "Una recensione";

const segnalazioni = async () => {
  const M = new Map();
  for (const r of await leggi("reports", F.limit(200))) M.set(r.u, [...(M.get(r.u) || []), r.ref]);
  const L = await Promise.all(
    [...M].map(async ([u, R]) => {
      const commento = u.startsWith("k:"),
        recensione = /_\d{4}-\d\d-\d\d_[a-z0-9-]+$/.test(u),
        ref = commento ? F.doc(db, "commenti", u.slice(2)) : recensione ? F.doc(db, "vostri", u) : null,
        s = ref && (await F.getDocFromServer(ref));
      return { u, R, commento, ref, d: s ? (s.exists() ? s.data() : null) : { u } };
    })
  );
  const via = R => Promise.all(R.map(F.deleteDoc));
  /* già tolto da chi l'ha scritto: la segnalazione si chiude da sola */
  L.filter(s => !s.d).forEach(s => via(s.R).catch(() => {}));
  const V = L.filter(s => s.d),
    N = await nomi(V.map(s => s.d.u));
  return V.map(s => {
    const n = s.R.length === 1 ? "1 segnalazione" : s.R.length + " segnalazioni",
      r = el("div", "riga", el("b", "", N(s.d.u)));
    if (s.ref) {
      r.append(el("q", "", s.d.x || s.d.r || "Solo stelle"), el("p", "", `${s.commento ? sotto(s.d.k) : "Concerto di " + s.d.a} · ${n}`));
    } else r.append(el("p", "", "Il suo profilo · " + n));
    r.append(
      el(
        "div",
        "tasti",
        s.ref &&
          tasto("Togli", async () => {
            if (await chiedi("Lo togli?", s.d.x || s.d.r || "", "Togli", true))
              traPoco("Tolto", r, async () => {
                await F.deleteDoc(s.ref);
                await via(s.R);
              });
          }),
        tasto("Va bene così", () => traPoco("Segnalazione chiusa", r, () => via(s.R))),
        s.commento && porta("Vedilo", "../#c-" + s.u.slice(2), "t")
      )
    );
    return r;
  });
};
const candidati = async () => {
  const L = (await leggi("candidati", F.orderBy("t", "desc"), F.limit(300))).filter(x => !x.s),
    N = await nomi(L.map(x => x.u));
  return L.map(x => {
    const r = el("div", "riga", foto(x.v), el("b", "", `${x.a} - ${x.b}`), el("p", "", `Da ${N(x.u)} · ${fa(ms(x.t))}`));
    r.append(
      el(
        "div",
        "tasti",
        tasto(
          "Approva",
          () =>
            mettiVideo(x, () => {
              r.hidden = true;
              conta();
            }),
          "b"
        ),
        tasto(
          "No",
          async () =>
            (await chiedi("Gli dici di no?", `${x.a} - ${x.b}`, "No", true)) && traPoco("Detto no", r, () => F.updateDoc(x.ref, { s: 2 }))
        )
      )
    );
    return r;
  });
};
const dubbi = async () => {
  const presi = new Set([...S.accettati.map(x => x.id), ...S.comandi.filter(c => c.c === "scarta").map(c => c.v)]);
  return S.talenti.dubbi
    .map(d => ({ ...d, v: d.link.slice(-11) }))
    .filter(d => !S.su.has(d.v) && !presi.has(d.v))
    .reverse()
    .map(d => {
      const [di, ...t] = d.titolo.split(" | "),
        r = el(
          "div",
          "riga",
          foto(d.v),
          el("b", "", t.join(" | ") || di),
          el("p", "", [`Canale ${di}`, d.grazie, d.durata].filter(Boolean).join(" · ")),
          el("p", "forse", d.perche[0].toUpperCase() + d.perche.slice(1))
        ),
        L = legge(t.join(" | ") || di, di),
        a = d.a || L[0],
        b = d.b || L[1],
        chiaro = !!(d.a && d.b && d.g),
        via = () => {
          r.hidden = true;
          conta();
        },
        modifica = () => mettiVideo({ v: d.v, a, b, g: d.g }, via),
        si = tasto(
          "Approva",
          async () => {
            if (!chiaro) return modifica();
            try {
              const ref = await accetta(d.v, d.a, d.b, d.g);
              via();
              detto("Approvato. Entra al prossimo giro.", async () => {
                try {
                  await entro(F.deleteDoc(ref));
                  S.accettati = S.accettati.filter(x => x.id !== d.v);
                  r.hidden = false;
                  conta();
                } catch (_) {
                  detto("Non si annulla da qui. Guarda nel Registro.");
                }
              });
            } catch (e) {
              console.warn("backoffice", e);
              detto("Non è andata. Riprova.");
            }
          },
          "b"
        ),
        no = tasto("Scarta", async () => {
          if (!(await chiedi("Lo scarti?", `${a} - ${b}`, "Scarta", true))) return;
          try {
            await comanda({ c: "scarta", v: d.v, a: a.slice(0, 80) }, "Scartato", () => {
              r.hidden = false;
              conta();
            });
            via();
          } catch (e) {
            console.warn("backoffice", e);
            detto("Non è andata. Riprova.");
          }
        });
      no.disabled = !S.acceso;
      if (chiaro) r.append(el("p", "entra", `Entra come: ${d.a} - ${d.b} · ${GENERI[d.g]}`));
      r.append(el("div", "tasti", si, no, chiaro && tasto("Correggi", modifica)));
      return r;
    });
};
const articoli = async () => {
  const L = (await leggi("articoli", F.limit(200))).filter(x => !x.s).sort((a, b) => ms(b.t) - ms(a.t));
  return L.map(x => {
    /* le recensioni dei contest portano voti e data in coda al titolo (MGV in app.js) */
    const gara = /^(.{2,24}) ([1-5])([1-5])([1-5]) \d{4}-\d\d-\d\d/.exec(x.i),
      r = el(
        "div",
        "riga",
        x.v === "___________" ? null : foto(x.v),
        el("b", "", gara ? gara[1] : x.i),
        el("p", "", `Di ${x.n}, su ${x.a} · ${fa(ms(x.t))}${gara ? ` · Contest, voti ${gara.slice(2, 5).join(", ")} su 5` : ""}`),
        el("q", "", x.x)
      );
    r.append(
      el(
        "div",
        "tasti",
        tasto(
          "Pubblica",
          async () => (await chiedi("Lo pubblichi?", x.i, "Pubblica")) && traPoco("Pubblicato", r, () => F.updateDoc(x.ref, { s: 1 })),
          "b"
        ),
        tasto("Scarta", async () => (await chiedi("Lo scarti?", x.i, "Scarta", true)) && traPoco("Scartato", r, () => F.deleteDoc(x.ref)))
      )
    );
    return r;
  });
};
const proposte = async () => {
  const M = new Map();
  for (const x of await leggi("proposte", F.orderBy("t", "desc"), F.limit(500))) {
    const k = piano(x.a) || x.a,
      g = M.get(k) || { a: x.a, t: x.t, R: [], U: new Set() };
    g.R.push(x.ref);
    g.U.add(x.u);
    M.set(k, g);
  }
  const L = [...M.entries()].sort((a, b) => b[1].U.size - a[1].U.size),
    N = await nomi(L.flatMap(([, g]) => [...g.U].slice(0, 3)));
  return L.map(([k, g]) => {
    const U = [...g.U],
      suoi = S.C.filter(x => ` ${piano(x.a)} `.includes(` ${k} `)).length,
      r = el(
        "div",
        "riga",
        el("b", "", g.a),
        el(
          "p",
          "",
          (U.length > 1 ? U.length + " persone: " : "Da ") +
            U.slice(0, 3).map(N).join(", ") +
            (U.length > 3 ? " e altri" : "") +
            " · " +
            fa(ms(g.t))
        ),
        suoi ? el("p", "bene", "È già su DRP") : null
      ),
      via = () => Promise.all(g.R.map(F.deleteDoc)),
      s = tasto("Segui", () => segui(g.a.slice(0, 60), c => traPoco("In fila: segui " + g.a, r, via, () => ritira(c))), "b");
    s.disabled = !S.acceso;
    r.append(
      el(
        "div",
        "tasti",
        !suoi && s,
        porta("YouTube", "https://www.youtube.com/results?search_query=" + encodeURIComponent(g.a), "t"),
        tasto("Togli", async () => (await chiedi("La togli?", g.a, "Togli", true)) && traPoco("Tolta", r, via))
      )
    );
    return r;
  });
};
let giro = 0;
const fare = async () => {
  const io = ++giro,
    attimo = el("p", "vuoto", "Un attimo…"),
    P = [
      ["Da approvare", dubbi],
      ["Segnalazioni", segnalazioni],
      ["Si propongono", candidati],
      ["Articoli da leggere", articoli],
      ["Artisti richiesti", proposte]
    ].map(x => [el("div"), ...x]);
  $("fare").replaceChildren(attimo, ...P.map(x => x[0]));
  /* ogni blocco si vede appena arriva, al suo posto */
  await Promise.all(
    P.map(async ([posto, titolo, prendi]) => {
      const b = await blocco(titolo, prendi);
      if (io !== giro) return;
      posto.replaceWith(b);
      conta();
    })
  );
  if (io !== giro) return;
  attimo.replaceWith(el("p", "grande", "Niente che ti aspetta."));
  conta();
};

// ---------- Musica ----------
let cerca = null;
const rigaVideo = x => {
  const yt = /^[\w-]{11}$/.test(x.id),
    f = inFila(x.id),
    c = tasto("Correggi", () => correggi(x)),
    t = tasto("Togli", async () => {
      if (!(await chiedi("Lo togli da DRP?", `${x.a} - ${x.b}`, "Togli", true))) return;
      try {
        await comanda({ c: "togli", v: x.id, a: x.a.slice(0, 80), b: x.b.slice(0, 120) }, "In fila: togli " + x.b);
      } catch (e) {
        console.warn("backoffice", e);
        detto("Non è andata. Riprova.");
      }
    });
  c.disabled = t.disabled = !S.acceso || !yt;
  return el(
    "div",
    "riga",
    yt ? foto(x.id) : null,
    el("b", "", x.b),
    el("p", "", `${x.a} · ${GENERI[x.g] || x.g}`),
    el(
      "p",
      f ? "forse" : "",
      f ? "In fila: " + f.c : `${x.q.slice(0, 10).split("-").reverse().join("/")} · ${x.v.toLocaleString("it-IT")} visualizzazioni`
    ),
    f ? null : el("div", "tasti", c, t)
  );
};
const lista = () => {
  const k = piano(cerca.value),
    L = k ? S.C.filter(x => piano(x.a + " " + x.b).includes(k)) : S.C.filter(x => Date.now() - Date.parse(x.q) < 4 * 864e5);
  L.sort((a, b) => (a.q < b.q ? 1 : -1));
  $("ml").replaceChildren(
    el("h2", "", k ? "Trovati" : "Appena entrati"),
    ...L.slice(0, 40).map(rigaVideo),
    ...(L.length ? [] : [el("p", "vuoto", k ? "Su DRP non c'è." : "Niente negli ultimi giorni.")])
  );
};
const musica = () => {
  const spento = (t, f) => {
      const b = tasto(t, () => f());
      b.disabled = !S.acceso;
      return b;
    },
    prima = cerca ? cerca.value : "",
    l = el("div");
  l.id = "ml";
  cerca = el("input");
  let t = 0;
  cerca.addEventListener("input", () => {
    clearTimeout(t);
    t = setTimeout(lista, 200);
  });
  const c = campo("Cerca in DRP", cerca, { type: "search", autocomplete: "off" });
  c.classList.add("cerca");
  cerca.value = prima;
  $("musica").replaceChildren(
    el(
      "div",
      "fai",
      tasto("Metti un video", () => mettiVideo()),
      spento("Segui", segui),
      spento("Escludi", escludi),
      spento("Nuovo banner", nuovoBanner)
    ),
    ...(S.banner.length ? [el("h2", "", "Banner")] : []),
    ...S.banner.map(b => {
      const via = tasto("Togli", async () => {
        if (!(await chiedi("Togli il banner?", b.nome, "Togli", true))) return;
        try {
          await comanda({ c: "sbanner", a: b.nome, l: b.link }, "In fila: togli banner " + b.nome);
        } catch (_) {
          detto("Non è andata. Riprova.");
        }
      });
      via.disabled = !S.acceso;
      return el(
        "div",
        "riga",
        el("b", "", b.nome),
        el("p", "", [POSTI[b.posto || "home"] || b.posto, b.dal && "dal " + b.dal, b.al && "al " + b.al].filter(Boolean).join(" · ")),
        el("div", "tasti", via)
      );
    }),
    c,
    l
  );
  lista();
};

// ---------- Persone ----------
const numero = (t, n) =>
  el("div", "", el("dt", "", t), el("dd", "", n == null ? "?" : typeof n === "number" ? n.toLocaleString("it-IT") : n));
const settimana = () => {
  const d = new Date();
  d.setDate(d.getDate() - ((d.getDay() + 2) % 7));
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
};
const persone = async () => {
  const P = $("persone"),
    zitto = p =>
      p.catch(e => {
        console.warn("backoffice", e);
        return null;
      }),
    giorni = F.Timestamp.fromMillis(Date.now() - 7 * 864e5);
  if (!P.childElementCount) P.append(el("p", "vuoto", "Un attimo…"));
  const [tutti, amici, gold, com, gioco, ult, sz, ai] = await Promise.all([
    zitto(quanti("profiles")),
    /* chi si iscrive diventa subito amico dell'account di DRP: quella riga dice quando */
    zitto(leggi("follow", F.where("o", "==", FOND), F.limit(1000))),
    zitto(quanti("gold", F.where("w", "==", settimana()))),
    zitto(quanti("commenti", F.where("t", ">", giorni), F.limit(300))),
    zitto(F.getDocFromServer(F.doc(db, "silence", "tot"))),
    zitto(leggi("commenti", F.orderBy(F.documentId()), F.limit(30))),
    zitto(leggi("schizzo", F.orderBy("t", "desc"), F.limit(50))),
    zitto(subito())
  ]);
  const g = gioco && gioco.exists() ? gioco.data() : null,
    A = (ai && ai.L) || [],
    Z = (sz || []).filter(z => z.x && (z.n === 2 || Date.now() - ms(z.t) < 864e5)),
    N = await nomi([...(ult || []).map(c => c.u), ...Z.map(z => z.id), ...A.map(z => z.u)]),
    titolo = (t, L) => (L.length ? [el("h2", "", t)] : []);
  P.replaceChildren(
    el("h2", "", "I numeri"),
    el(
      "dl",
      "num",
      numero("Iscritti in tutto", tutti),
      numero("Nuovi in 7 giorni", amici && amici.filter(x => ms(x.t) > giorni.toMillis()).length),
      numero("Con un Gold Drop messo", gold),
      numero("Commenti in 7 giorni", com === 300 ? "300+" : com),
      numero("Partite a Drop the silence", g && g.n),
      numero("Vinte, su tutte", g && g.n ? Math.round((100 * g.v) / g.n) + "%" : null)
    ),
    ...titolo("Fermati da Skizzo", Z),
    ...Z.map(z => {
      const r = el(
        "div",
        "riga",
        el("b", "", N(z.id)),
        el("q", "", z.x),
        el("p", "male", (z.n === 2 ? "Account eliminato" : "Fermo 24 ore") + " · " + fa(ms(z.t)))
      );
      r.append(
        el(
          "div",
          "tasti",
          tasto(
            "Riammetti",
            async () => (await chiedi("Lo riammetti?", z.x, "Riammetti")) && traPoco("Riammesso", r, () => F.deleteDoc(z.ref))
          )
        )
      );
      return r;
    }),
    ...titolo("Fermati dall'AI, senza ban", A),
    ...A.map(z => {
      const r = el("div", "riga", el("b", "", N(z.u)), el("q", "", z.x), el("p", "", fa(z.t)));
      r.append(
        el(
          "div",
          "tasti",
          tasto("Visto", () => traPoco("Visto", r, () => subito({ via: z.id })))
        )
      );
      return r;
    }),
    el("h2", "", "Ultimi commenti"),
    ...(ult ? [] : [el("p", "male", "Non si leggono. Tocca Aggiorna.")]),
    ...(ult && !ult.length ? [el("p", "vuoto", "Ancora nessuno.")] : []),
    ...(ult || []).map(c => {
      const r = el("div", "riga", el("b", "", N(c.u)), el("q", "", c.x), el("p", "", `${sotto(c.k)} · ${fa(ms(c.t))}`));
      r.append(
        el(
          "div",
          "tasti",
          porta("Vedilo", "../#c-" + c.id, "t"),
          tasto("Togli", async () => (await chiedi("Lo togli?", c.x, "Togli", true)) && traPoco("Tolto", r, () => F.deleteDoc(c.ref)))
        )
      );
      return r;
    })
  );
};

// ---------- Registro: tutto quello che è stato fatto da qui, e come si torna indietro ----------
const VERBO = {
  togli: "Togli",
  correggi: "Correggi",
  segui: "Segui",
  escludi: "Escludi",
  scarta: "Scarta",
  banner: "Banner",
  sbanner: "Togli banner",
  annulla: "Annulla"
};
const registro = () => {
  const R = S.fatti,
    disfa = new Set(S.comandi.filter(c => c.c === "annulla").map(c => c.r)),
    prova = async (f, t) => {
      try {
        await f();
        registro();
      } catch (e) {
        console.warn("backoffice", e);
        detto(t || "Non è andata. Riprova.");
      }
    };
  const fila = S.comandi.map(c => {
    const suo = c.c === "annulla" && R.find(x => x.id === c.r);
    return [
      +c.id,
      el(
        "div",
        "riga",
        el("b", "", `${VERBO[c.c]}: ${suo ? suo.testo : [c.a, c.b].filter(Boolean).join(" - ") || c.v}`),
        el("p", "forse", "In fila · " + fa(+c.id)),
        el(
          "div",
          "tasti",
          tasto("Annulla", () => prova(() => ritira(c)))
        )
      )
    ];
  });
  const fatti = R.filter(r => r.c !== "annulla" || !r.ok).map(r => {
    const b = tasto("Annulla", async () => {
      if (await chiedi("Torni indietro?", r.testo, "Annulla la mossa")) prova(() => comanda({ c: "annulla", r: r.id }, "In fila: annulla"));
    });
    b.disabled = !S.acceso;
    const su = r.ok && !r.annullato && r.prima && !disfa.has(r.id);
    return [
      +r.id,
      el(
        "div",
        "riga",
        el("b", "", r.testo),
        el(
          "p",
          r.ok ? "" : "male",
          r.ok
            ? r.annullato
              ? "Annullato"
              : disfa.has(r.id)
                ? "Sta tornando indietro"
                : "Fatto · " + fa(Date.parse(r.quando))
            : "Non fatto: " + r.perche
        ),
        su ? el("div", "tasti", b) : null
      )
    ];
  });
  const messi = S.accettati
    .filter(x => !R.some(r => r.c === "togli" && r.ok && !r.annullato && r.prima && r.prima.link.endsWith(x.id)))
    .map(x => {
      const su = S.su.has(x.id),
        no = (S.proposti[x.id] || [])[1],
        b = tasto("Annulla", async () => {
          if (!(await chiedi("Torni indietro?", `${x.a} - ${x.b}`, su ? "Togli da DRP" : "Non metterlo", true))) return;
          prova(async () => {
            if (su) return comanda({ c: "togli", v: x.id, a: x.a, b: x.b }, "In fila: togli " + x.b);
            await F.deleteDoc(x.ref);
            S.accettati = S.accettati.filter(y => y.id !== x.id);
          });
        });
      b.disabled = su && !S.acceso;
      return [
        ms(x.t),
        el(
          "div",
          "riga",
          el("b", "", `Metti: ${x.a} - ${x.b}`),
          el("p", su ? "bene" : no ? "male" : "forse", su ? "È su DRP" : no ? "Non è entrato: " + no : "In fila"),
          no || inFila(x.id) ? null : el("div", "tasti", b)
        )
      ];
    });
  const T = [...fila, ...fatti, ...messi].sort((a, b) => b[0] - a[0]).map(x => x[1]);
  $("registro").replaceChildren(el("h2", "", "Le tue mosse"), ...(T.length ? T : [el("p", "vuoto", "Ancora nessuna.")]));
};

// ---------- Stato ----------
const stato = async () => {
  const P = $("stato");
  if (!P.childElementCount) P.append(el("p", "vuoto", "Un attimo…"));
  const [M, ver, git] = await Promise.all([
    numeri().catch(() => null),
    file("version.json").catch(() => null),
    fetch(`https://api.github.com/repos/${REPO}/actions/runs?per_page=60`)
      .then(r => (r.ok ? r.json() : null))
      .catch(() => null)
  ]);
  const quando = (t, s, ore) => {
      const q = s ? roma(s) : NaN,
        male = !(Date.now() - q < ore * 36e5);
      return el("div", "riga", el("b", "", t), el("p", male ? "male" : "bene", isNaN(q) ? "Non si sa" : fa(q)));
    },
    piu = (a, b) => ((a || "") > (b || "") ? a : b),
    W = git ? git.workflow_runs.filter(r => r.head_branch === "main" && r.status === "completed") : [],
    giri = [
      ["aggiorna.yml", "Musica e comandi"],
      ["avvisi.yml", "Avvisi sul telefono"],
      ["tour.yml", "Pagine dei concerti"]
    ].map(([f, t]) => {
      const r = W.find(r => r.path.endsWith(f));
      return (
        r &&
        el(
          "div",
          "riga",
          el("b", "", t),
          el(
            "p",
            r.conclusion === "success" ? "bene" : "male",
            (r.conclusion === "success" ? "Riuscito · " : "Fallito · ") + fa(Date.parse(r.updated_at))
          ),
          r.conclusion === "success" ? null : porta("Guarda perché", r.html_url)
        )
      );
    }),
    rossi = W.filter(r => r.conclusion === "failure" && Date.now() - Date.parse(r.updated_at) < 864e5);
  const A = `https://github.com/${REPO}/actions/workflows/`;
  P.replaceChildren(
    el("h2", "", "La musica"),
    ...(M
      ? [
          quando("Canali YouTube letti", piu(M.feed, M.riserva), 24),
          quando("Giro totale", M.totale, 48),
          quando("Talent scout", S.talenti.data && S.talenti.data + "T09:05", 50)
        ]
      : [el("p", "male", "Non si legge. Tocca Aggiorna.")]),
    el("h2", "", "I giri su GitHub"),
    ...(git ? giri.filter(Boolean) : [el("p", "vuoto", "GitHub adesso non risponde.")]),
    ...(rossi.length
      ? [
          el(
            "div",
            "riga",
            el("b", "", "Falliti nelle ultime 24 ore"),
            el("p", "male", String(rossi.length)),
            porta("Guardali", `https://github.com/${REPO}/actions?query=is%3Afailure`)
          )
        ]
      : []),
    el("h2", "", "L'app"),
    el("div", "riga", el("b", "", "Versione online"), el("p", "", ver ? "v" + ver.v : "Non si sa")),
    el(
      "div",
      "riga",
      el("b", "", "Comandi del backoffice"),
      el("p", S.acceso ? "bene" : "forse", S.acceso ? "Accesi" : "Da accendere con le regole nuove")
    ),
    el("h2", "", "Fuori da qui"),
    el(
      "div",
      "tasti",
      porta("Fai un giro adesso", A + "aggiorna.yml", "t"),
      porta("Artista che chiede di uscire", A + "amano.yml", "t"),
      porta("Concerti", `https://github.com/${REPO}/edit/main/aggiorna/concerti.txt`, "t"),
      porta("Database", "https://console.firebase.google.com/project/jerks-app/firestore", "t")
    )
  );
};

// ---------- pagine e accesso ----------
const PAGINE = { fare, musica, persone, registro, stato };
const dove = () => (Object.hasOwn(PAGINE, location.hash.slice(1)) ? location.hash.slice(1) : "fare");
const fresche = new Set();
const mostra = () => {
  if (!capo() || !S.C) return;
  const q = dove();
  for (const k in PAGINE) $(k).hidden = k !== q;
  for (const a of $("nav").children) a.hash === "#" + q ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current");
  scrollTo(0, 0);
  /* musica e registro sono già in casa: si ridisegnano sempre. Le altre leggono il database, quindi una volta sola finché non si tocca Aggiorna */
  if (q === "musica" || q === "registro") PAGINE[q]();
  else if (!fresche.has(q)) {
    fresche.add(q);
    PAGINE[q]();
  }
};
addEventListener("hashchange", () => {
  chiudi();
  mostra();
});
const apri = async io => {
  try {
    await parte();
    await carica();
    if (!capo()) return;
    fresche.clear();
    $("porta").hidden = true;
    $("dentro").hidden = $("nav").hidden = $("agg").hidden = false;
    mostra();
    if (dove() !== "fare") {
      fresche.add("fare");
      fare(); /* il numero in basso serve da ogni pagina */
    }
    if (io) detto("Aggiornato adesso");
  } catch (e) {
    console.warn("backoffice", e);
    if ($("dentro").hidden) caduta();
    else detto("Non c'è rete. Riprova.");
  }
};
$("agg").addEventListener("click", () =>
  premi($("agg"), async b => {
    b.textContent = "Aggiorno…";
    await apri(true);
    b.textContent = "Aggiorna";
  })
);
/* l'app ci mette un attimo ad aprirsi: il tasto dice subito che ha sentito */
$("casa").addEventListener("click", () => ($("casa").textContent = "Apro…"));
addEventListener("pageshow", () => ($("casa").textContent = "← DRP"));
/* toccare la pagina in cui si è già riporta in cima */
$("nav").addEventListener("click", e => {
  const a = e.target.closest("a");
  if (a && a.hash === "#" + dove()) scrollTo({ top: 0, behavior: "smooth" });
});
mAuth.getRedirectResult(auth).catch(() => {});
mAuth.onAuthStateChanged(auth, u => {
  if (capo()) return apri();
  /* nessun altro vede niente, nemmeno quello che c'era prima */
  S = {};
  for (const k in PAGINE) $(k).replaceChildren();
  chiudi();
  $("porta").hidden = false;
  $("dentro").hidden = $("nav").hidden = $("agg").hidden = true;
  $("pm").textContent = u ? "Qui entra solo chi fa DRP." : "Entra con l'account di DRP.";
  $("entra").hidden = false;
  $("entra").textContent = u ? "Cambia account" : "Entra con Google";
  $("entra").onclick = async () => {
    try {
      await mAuth.signInWithPopup(auth, G);
    } catch (e) {
      if (/popup|cancelled|operation-not-supported/i.test(e.code || "") && !/closed-by-user/.test(e.code || ""))
        mAuth.signInWithRedirect(auth, G);
      else $("pm").textContent = "Non è andata. Riprova.";
    }
  };
});
