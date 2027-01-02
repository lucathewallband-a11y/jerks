// Configurazione pubblica del progetto Firebase di JERKS (non quello di Zap). I dati li proteggono le regole Firestore.
const FB = {
  apiKey: "AIzaSyCThqSwZjYQyBq1p1aplv0BVjgebVsIJzk",
  authDomain: "jerks-app.firebaseapp.com",
  projectId: "jerks-app",
  storageBucket: "jerks-app.firebasestorage.app",
  messagingSenderId: "983334589149",
  appId: "1:983334589149:web:d2d0944358dbc3bdb48134"
};
if (!FB) {
  document.getElementById("gin").addEventListener("click", () => {
    document.getElementById("accm").textContent = "Il login arriva presto. Intanto i tuoi video restano salvati su questo telefono.";
  });
} else {
  const FV = "https://www.gstatic.com/firebasejs/13.5.1/firebase-";
  /* prima la Home, poi l'account: con poca rete Firebase le rubava la banda proprio all'apertura. I tre pezzi insieme, non uno dopo l'altro */
  /* chi tocca "Entra" o apre il Diary prima ancora che l'account ci sia: si parte subito, e il tasto dice che sta arrivando (la finestra di Google su iPhone si apre solo col tocco, quindi non la si può aprire dopo da sola) */
  const gin = document.getElementById("gin"),
    ginT = gin.textContent,
    ginS = t => (gin.textContent = document.getElementById("invg").textContent = t);
  let presto = null;
  const attimo = () => {
    ginS("Un attimo…");
    presto && presto();
  };
  gin.addEventListener("click", attimo);
  await new Promise(ok => {
    presto = ok;
    if (window.DRPDATI || location.hash === "#diary") return ok();
    addEventListener("hashchange", () => location.hash === "#diary" && ok());
    addEventListener("jerks-dati", ok, { once: true });
    addEventListener("drpentra", ok, { once: true });
    setTimeout(ok, 6000);
  });
  const [mApp, mAuth, mFs] = await Promise.all(["app.js", "auth.js", "firestore.js"].map(f => import(FV + f))).catch(e => {
    /* senza rete il tasto non resta su "Un attimo…" */
    window.DRPROTTO = true;
    dispatchEvent(new Event("drprotto"));
    ginS(ginT);
    gin.addEventListener("click", () => location.reload(), { once: true });
    gin.removeEventListener("click", attimo);
    throw e;
  });
  const { initializeApp } = mApp;
  const { getAuth, GoogleAuthProvider, signInWithPopup, signInWithRedirect, getRedirectResult, onAuthStateChanged, signOut, reauthenticateWithPopup, deleteUser } = mAuth;
  const {
    getFirestore,
    initializeFirestore,
    doc,
    getDoc,
    setDoc,
    updateDoc,
    increment,
    addDoc,
    collection,
    query,
    orderBy,
    limit,
    getDocs,
    getDocsFromServer,
    getDocFromServer,
    documentId,
    startAfter,
    where,
    serverTimestamp,
    getCountFromServer,
    deleteDoc,
    deleteField,
    arrayUnion,
    onSnapshot,
    writeBatch,
    runTransaction,
    startAt,
    endAt
  } = mFs;
  const app = initializeApp(FB);
  const auth = getAuth(app),
    /* col motore di Safari (ogni browser su iPhone) il filo normale col database si appende dopo la prima lettura, provato sul database vero il 2 gen 2027: lì richieste brevi, veloci uguale */
    db = /AppleWebKit/.test(navigator.userAgent) && !/Chrome|Chromium|Android/.test(navigator.userAgent) ? initializeFirestore(app, { experimentalForceLongPolling: true }) : getFirestore(app),
    G = new GoogleAuthProvider();
  G.setCustomParameters({ prompt: "select_account" });
  const $ = i => document.getElementById(i);
  /* quello che è già stato scritto e non deve stare su DRP non si vede: nickname e stato di un profilo */ const puP = p => {
    const n = p.n && window.PULITO.guarda(p.n, true),
      m = p.m && window.PULITO.guarda(p.m);
    /* gli elenchi li scrive il telefono dell'altro: se dentro c'è roba che non è testo si toglie, sennò il suo Diary non si apre */ const righe = L =>
      Array.isArray(L) ? L.filter(x => typeof x === "string") : [];
    const o = { ...p, n: n ? "Drop" : p.n, m: m ? "" : p.m };
    if (p.dr) o.dr = righe(p.dr);
    if (p.al) o.al = righe(p.al);
    if (p.ap) o.ap = Object.fromEntries(Object.entries(p.ap).map(([k, L]) => [k, righe(L)]));
    return o;
  };
  let me = null,
    tm = 0,
    soG = [],
    prof = null,
    ws = 0,
    pend = 0,
    ft = 0,
    bt = 0,
    sz = null /* Skizzo: l'ultima volta che ha fermato chi è entrato */,
    szO = false,
    pick = null;
  const push = a => {
    if (!me) return;
    clearTimeout(tm);
    tm = setTimeout(
      () =>
        setDoc(doc(db, "users", me.uid), { fav: a.slice(0, 1000), updated: serverTimestamp() }, { merge: true })
          .then(() => {
            if (JSON.stringify(window.zapFav.get()) === JSON.stringify(a.slice(0, 1000))) localStorage.removeItem("jerks-dirty");
          })
          .catch(e => console.warn("jerks sync", e)),
      600
    );
  };
  window.zapPush = push;
  // Selezione della settimana: tutta in users (privata), solo la settimana in corso nel profilo. Scritture a parte: se le regole non la accettano, cuori e profilo si salvano lo stesso e si riprova alla prossima apertura.
  let dt = 0,
    drOk = false;
  /* Chi droppa lo fa sapere subito agli amici (Luca, 30 dic 2026). Si aspettano 20 secondi dall'ultimo drop, così una raffica è un avviso solo e chi ci ripensa non disturba; chiudendo DRP parte subito. */ const drN =
    new Set();
  let drNT = 0,
    drSal = false;
  const drVia = () => {
    clearTimeout(drNT);
    drNT = 0;
    if (!me || !drN.size || drSal) return;
    const ids = [...drN].filter(i => /^[\w-]{11}$/.test(i)).slice(0, 8);
    drN.clear();
    if (ids.length) avDi("drop", { ids });
  };
  window.zapDrNuovo = (id, su) => {
    clearTimeout(drNT);
    drNT = 0;
    if (!me) return;
    su ? drN.add(id) : drN.delete(id);
    if (drN.size) drNT = setTimeout(drVia, 2e4);
  };
  document.addEventListener("visibilitychange", () => document.hidden && drVia());
  const pushDr = () => {
    if (!me || !prof || !drOk) return;
    clearTimeout(dt);
    drSal = true;
    dt = setTimeout(async () => {
      if (!me || !drOk) return;
      const u = me.uid,
        a = window.zapDr.get();
      try {
        await setDoc(doc(db, "users", u), { fav: window.zapFav.get().slice(0, 1000), dr: a, updated: serverTimestamp() }, { merge: true });
        await setDoc(doc(db, "profiles", u), { dr: window.zapDr.pub(a) }, { merge: true });
        drSal = false;
        if (document.hidden || !drNT) drVia();
        if (JSON.stringify(window.zapDr.get()) === JSON.stringify(a)) localStorage.removeItem("jerks-drd");
      } catch (e) {
        drSal = false;
        console.warn("jerks dr", e);
      }
    }, 600);
  };
  window.zapDrPush = () => {
    pushDr();
    pushOro();
    boDraw();
  };
  // Puntate della settimana in corso, visibili a chi è entrato. A parte: se le regole non ci sono ancora, il resto si salva lo stesso e si riprova alla prossima apertura.
  let ot = 0;
  const pushOro = () => {
    if (!me) return;
    clearTimeout(ot);
    ot = setTimeout(() => {
      puntate("gold", "*", "jerks-gdk");
    }, 700);
  };
  /* c = raccolta, z = segno dentro a dr, m = ultima già salvata. Fino al 31 dic 2026 anche "curio": oggi le carte base si prendono droppando */
  const puntate = async (c, z, m) => {
    if (!me || !drOk) return;
    const u = me.uid,
      w = window.zapOro.sett(),
      v = window.zapOro.ids(z),
      k = u + w + v.join(),
      old = localStorage.getItem(m) || "";
    if (old === k || (!v.length && !old.startsWith(u + w))) return;
    const D = doc(db, c, w + "_" + u);
    try {
      const x = await getDoc(D),
        q0 = (x.exists() && x.data().q) || {},
        q = {};
      v.forEach(i => (q[i] = q0[i] || serverTimestamp()));
      try {
        await setDoc(D, { u, w, v, q, t: serverTimestamp() });
      } catch (e) {
        /* tolta dopo i 20 minuti: vale quella salvata */ if (e.code !== "permission-denied" || !x.exists() || !x.data().q) throw e;
        window.zapOro.fissa(x.data().v, z);
        pushDr();
        localStorage.setItem(m, u + w + x.data().v.join());
        return;
      }
      localStorage.setItem(m, k);
    } catch (e) {
      console.warn("jerks " + c, e);
    }
  };
  // Vincitori: di ogni settimana chiusa si leggono le puntate di tutti, una volta sola per telefono, in ordine (serve la settimana prima). Se una lettura fallisce ci si ferma lì e si riprova alla prossima apertura.
  // FOND = l'account di chi ha fatto DRP: sul suo telefono ha tutto l'album (Luca, 25 dic 2026). In classifica parte con tre carte, il massimo di una settimana: le puntate della prima settimana valgono vinte, se mancano si completano con le più piaciute. Poi vale come per tutti e chi ne ha di più lo supera.
  const FOND = "sOysWpSYUITi2WzErwbY1SjX8lC3",
    prime = async () => {
      const T = window.zapOro.tutte();
      let v = [];
      try {
        const x = await getDoc(doc(db, "gold", "2026-12-25_" + FOND));
        if (x.exists()) v = x.data().v || [];
      } catch (_) {}
      const m = new Map();
      v.map(window.zapOro.di)
        .filter(Boolean)
        .concat(T)
        .forEach(c => {
          const k = window.zapOro.chiave(c);
          if (m.size < 3 && !m.has(k)) m.set(k, c);
        });
      return [...m.values()];
    };
  let oroU = new Map(),
    scO = false,
    scR = false; /* da rifare appena finisce */
  /* Le puntate di tutti in una settimana chiusa. GitHub le mette in una riga sola (aggiorna/chiuse.py): una lettura invece di una per utente. Finché non c'è, se sono poche si leggono qui; se sono tante si aspetta, al massimo un giorno: null = riprova alla prossima apertura */
  const tutteDi = async (c, s) => {
    const r = await getDoc(doc(db, c, "chiusa_" + s));
    if (r.exists()) return r.data().r || [];
    const q = query(collection(db, c), where("w", "==", s));
    if (Date.now() - Date.parse(s) < 8.1 * 864e5 && (await getCountFromServer(q)).data().count > 40) return null;
    return (await getDocs(q)).docs.map(d => d.data());
  };
  /* Gold Top: gtL = [[utente, carte]] in ordine. In Home i primi tre, nella pagina #goldtop i primi cinquanta (Luca, 1 gen 2027: "la top 50... poi vedi tutti"): i profili si leggono solo per quelli che si vedono */
  /* fzM = le righe "forza" (gara.js), null finché le regole non ci sono: allora l'ordine è quello delle sole carte, come prima */
  let gtL = null,
    gtKo = false,
    gtN = 0,
    fzM = null,
    fzT = 0,
    fzQ = 0 /* quante righe si sono lette, e quando */,
    fzD = 0,
    fzA = "",
    fzU = "";
  const GA = window.DRPGARA,
    fzCarte = u => {
      const c = [...(oroU.get(u) || [])],
        k = new Set(c.map(window.zapOro.chiave)),
        r = fzM && fzM.get(u);
      return r && Array.isArray(r.c) ? [...c, ...window.zapOro.daGiochi(r.c.filter(x => typeof x === "string")).filter(x => !k.has(window.zapOro.chiave(x)))] : c;
    },
    gtConta = () => {
      if (!fzM) {
        const forza = c => c.reduce((n, x) => n + (+x.x || 0), 0);
        gtL = [...oroU].filter(x => x[1].length).sort((a, b) => b[1].length - a[1].length || forza(b[1]) - forza(a[1]));
        return;
      }
      gtL = [...new Set([...fzM.keys(), ...oroU.keys()])]
        .filter(u => !(fzM.get(u) || {}).x)
        .map(u => {
          const c = fzCarte(u),
            r = fzM.get(u) || GA.nuova();
          return [u, c, GA.forza(r, c.length), r.v || 0];
        })
        .filter(x => x[2] > 0)
        .sort((a, b) => b[2] - a[2] || b[3] - a[3] || b[1].length - a[1].length);
    },
    gtMia = () => {
      if (!fzM || !me) return null;
      const r = fzM.get(me.uid) || GA.nuova();
      return [r.s / 100, r.k / 100, GA.carte(fzCarte(me.uid).length)];
    },
    /* i primi ai giochi, più la mia riga. Chi ha solo carte arriva da oroU. In Home si vedono in tre e ne bastano venti, gli ottanta servono alla pagina: ogni riga è una lettura, e sono 50.000 al giorno per tutta l'app. Per dieci minuti non si rilegge */
    fzLeggi = async (n = 20) => {
      const u = me.uid;
      if (fzM && fzA === u && fzQ >= n && Date.now() - fzD < 6e5) return fzPrima();
      try {
        const [L, io] = await Promise.all([getDocs(query(collection(db, "forza"), orderBy("f", "desc"), limit(n))), getDoc(doc(db, "forza", u))]);
        if (!me || me.uid !== u) return;
        fzQ = n;
        fzA = u;
        fzD = Date.now();
        fzM = new Map(L.docs.map(d => [d.id, d.data()]));
        if (io.exists()) fzM.set(u, io.data());
        fzPrima();
      } catch (e) {
        fzM = null;
        console.warn("jerks forza", e);
      }
    },
    /* chi non ha ancora la riga parte dalle partite già fatte: si aspetta la memoria dell'account, che porta anche quelle degli altri telefoni */
    fzPrima = () => {
      if (!me || !fzM) return;
      if (!fzM.has(me.uid) && fzU !== me.uid) {
        if (memOk !== me.uid) return;
        fzU = me.uid;
        GA.prima(window.DRPGIO.leggi().di);
      }
      fzManda();
    },
    /* una partita alla volta, coi tempi delle regole. Se manca la rete aspettano in fila */
    fzManda = async () => {
      clearTimeout(fzT);
      if (!me || !fzM || fzO || (!fzM.has(me.uid) && fzU !== me.uid)) return;
      const u = me.uid,
        r = { ...GA.nuova(), ...fzM.get(u) },
        ms = t => (r["t" + t] ? (r["t" + t].toMillis ? r["t" + t].toMillis() : 0) + GA.ATTESA[t] - Date.now() : 0),
        F = GA.fila(),
        x = F.find(x => ms(x[0]) <= 0);
      if (!F.length) return;
      if (!x) return void (fzT = setTimeout(fzManda, Math.min(9e4, Math.max(1e3, Math.min(...F.map(x => ms(x[0])))))));
      fzO = true;
      try {
        const d = GA.dopo(
          r,
          x,
          (window.DRPGIO.leggi().c || []).filter(c => c[1] !== "cur" && !/^k\./.test(c[0])).map(c => c[2] + "|" + c[1])
        );
        const t = x[0],
          n = { [t]: d[t], [t + "n"]: d[t + "n"], v: d.v, c: d.c, f: d.f, ["t" + t]: serverTimestamp() };
        await (fzM.has(u) ? updateDoc(doc(db, "forza", u), n) : setDoc(doc(db, "forza", u), { ...GA.nuova(), ...n }));
        GA.via(x);
        if (me && me.uid === u && fzM) {
          fzM.set(u, { ...d, ["t" + x[0]]: { toMillis: () => Date.now() } });
          gtConta();
          await gtFai($("scr"), 3);
          gtPag();
        }
        fzO = false;
        fzManda();
      } catch (e) {
        /* fermo da Skizzo, un altro telefono ha scritto prima, niente rete: si riparte dalla riga vera alla prossima apertura */
        fzO = false;
        console.warn("jerks forza", e);
      }
    };
  let fzO = false;
  addEventListener("drpgara", () => fzManda());
  const gtFai = async (R, quanti) => {
    const X = [],
      n = ++gtN,
      L = gtL.slice(0, quanti + 20);
    R.gtn = n;
    /* chi non ha più un profilo si salta: gli altri si leggono solo se ne manca qualcuno */
    for (let i = 0; i < L.length && X.length < quanti; ) {
      const Q = L.slice(i, (i += quanti - X.length));
      X.push(...(await Promise.all(Q.map(async ([u, c, f, v]) => ({ u, c, f, v, p: await avOf(u) })))).filter(x => x.p));
    }
    if (!me || R.gtn !== n) return;
    window.zapOro.top(R, X.map(x => ({ n: x.p.n || "Drop", c: x.c, f: x.f, v: x.v, mio: x.u === me.uid })), quanti > 3, gtMia());
    R.querySelectorAll("[data-gp]").forEach(b => {
      const { u, p } = X[+b.dataset.gp];
      face(b.querySelector(".gta"), p.a, p.n);
      b.addEventListener("click", () => soApri(u, p));
    });
  };
  const gtPag = () => {
    if (location.hash !== "#goldtop") return;
    if (!me) window.zapOspite ? ($("gtbox").innerHTML = '<a class="btn" href="#diary">Entra</a>') : window.DRPATT($("gtbox"));
    else if (!gtL) window.DRPATT($("gtbox"), gtKo);
    else {
      const fai = () => gtFai($("gtbox"), 50).catch(e => console.warn("jerks goldtop", e));
      if (!fzM || fzQ >= 80) return void fai();
      fzLeggi(80).then(() => {
        if (!me || !gtL) return;
        gtConta();
        fai();
      });
    }
  };
  window.zapGoldTop = gtPag;
  const scout = async () => {
    if (!me) return;
    if (scO) {
      scR = true;
      return;
    }
    scO = true;
    try {
      const G = await window.zapOro.voti();
      for (const s of window.zapOro.chiuse()) {
        if (G[s]) continue;
        const D = await tutteDi("gold", s);
        if (!D) break;
        window.zapOro.chiudi(
          s,
          D.filter(x => Array.isArray(x.v) && typeof x.u === "string")
        );
      }
      localStorage.removeItem("jerks-gdc");
      const W = await window.zapOro.vinti(),
        S = Object.keys(W).sort();
      const U = new Map([[FOND, new Map((await prime()).map(c => [window.zapOro.chiave(c), c]))]]);
      S.forEach(s =>
        Object.entries(G[s].u).forEach(([u, I]) =>
          I.forEach(i => {
            const q = window.zapOro.carta(s, i);
            if (!q) return;
            const k = window.zapOro.chiave(q);
            if (!U.has(u)) U.set(u, new Map());
            if (!U.get(u).has(k)) U.get(u).set(k, q);
          })
        )
      );
      const O = new Map([...U].map(([u, m]) => [u, [...m.values()].reverse()]));
      /* Le carte donate da Luca valgono come quelle vinte (Luca, 30 dic 2026: "quando io regalo una carta gold mettilo comunque in classifica"). La stessa carta conta una volta sola; due versioni dello stesso artista (Gold e Lava) sono due carte. */
      const doni = await getDocs(collection(db, "doni")).catch(e => (console.warn("jerks doni", e), []));
      doni.forEach(d => {
        const x = d.data();
        if (!O.has(x.u)) O.set(x.u, []);
        const c = O.get(x.u),
          q = window.zapOro.dono(x),
          k = window.zapOro.chiave(q);
        if (!c.some(y => window.zapOro.chiave(y) === k)) c.push(q);
      });
      oroU = O;
      await fzLeggi();
      if (!me) return;
      gtKo = false;
      gtConta();
      await gtFai($("scr"), 3);
      if (!me) return;
      $("scout").hidden = false;
      gtPag();
    } catch (e) {
      console.warn("jerks scout", e);
      gtKo = true;
      gtPag();
    } finally {
      scO = false;
      if (scR) {
        scR = false;
        scout();
      }
    }
  };
  // Un artista come immagine si salva per nome ("fig:Olly" dopo il prefisso che le regole Firestore chiedono): la copertina resta su YouTube, qui non si copia. Se l'artista esce dall'app torna l'iniziale.
  const FIG = "data:image/jpeg;base64,fig:",
    figDi = a => (typeof a === "string" && a.startsWith(FIG) ? a.slice(FIG.length) : null);
  const face = (el, a, n) => {
    el.innerHTML = "";
    const g = figDi(a);
    if (g !== null) {
      const h = window.zapFig ? window.zapFig(g) : "";
      el.dataset.fig = a;
      el.dataset.n = n || "";
      if (h) el.innerHTML = h;
      else el.textContent = (n || "?")[0].toUpperCase();
      return;
    }
    delete el.dataset.fig;
    if (a) {
      const im = document.createElement("img");
      im.src = a;
      im.alt = "";
      el.appendChild(im);
    } else el.textContent = (n || "?")[0].toUpperCase();
  };
  /* Il nome grande del Diary: si misura quanto è largo davvero (la M non è la I), così una parola non va mai a capo a metà. --n = nome intero, --l = parola più lunga, in em */
  const nomone = (h, t) => {
    h.textContent = t;
    const misura = () => {
      if (h.textContent !== t) return;
      const s = document.createElement("span"),
        largo = x => ((s.textContent = x), s.getBoundingClientRect().width / 100);
      s.className = "nmis";
      s.setAttribute("aria-hidden", "true");
      document.body.append(s);
      const n = largo(t),
        l = Math.max(...t.split(/\s+/).map(largo));
      s.remove();
      if (!n || !l) return;
      h.style.setProperty("--n", (n * 1.02).toFixed(3));
      h.style.setProperty("--l", (l * 1.02).toFixed(3));
    };
    misura();
    document.fonts && document.fonts.ready.then(misura);
  };
  const paint = () => {
    if (!prof) return;
    if (prof.song) localStorage.setItem("jerks-song", prof.song);
    else {
      const ls = localStorage.getItem("jerks-song");
      if (ls) {
        prof.song = ls;
        saveSoon();
      }
    }
    window.zapSongDraw && window.zapSongDraw();
    face($("tav"), prof.a, prof.n);
    face($("login"), prof.a, prof.n);
    window.DRPAV && window.DRPAV.sono(figDi(prof.a));
    nomone($("tname"), prof.n);
    $("nick").value = prof.n;
    skin($("tu"), prof.sk || 0);
    document.querySelectorAll("#sks button").forEach(b => b.classList.toggle("on", +b.dataset.k === (prof.sk || 0)));
    $("avb").disabled = false;
    $("svis").hidden = false;
    $("svis").textContent = (prof.v || 0) + (prof.v === 1 ? " visita" : " visite");
  };
  window.zapSong = id => {
    if (!prof) return;
    if (id) prof.song = id;
    else delete prof.song;
    saveSoon();
  };
  let pt = 0;
  const saveOra = () => {
    clearTimeout(pt);
    pt = 0;
    if (me && prof) saveProf().catch(e => console.warn("jerks prof", e));
  };
  const saveSoon = () => {
    clearTimeout(pt);
    pt = setTimeout(saveOra, 1200);
  };
  /* si chiude DRP: quello che aspetta parte subito */ document.addEventListener("visibilitychange", () => {
    if (!document.hidden) return;
    if (pt) saveOra();
    if (mt) memOra();
  });
  // Memoria (raccolta "memoria", la legge solo il proprietario): g gusti, v video visti, c "Riprendi", p Droppino, o carte già scoperte.
  // I concerti del Diary (k), la città (ci) e i segreti trovati (uo) viaggiano dentro p, alle voci "kc", "ci" e "uo": così le regole Firestore restano quelle.
  // "jerks-mu" = account di cui questo telefono ha già la memoria. Finché non si è letta quella online non si scrive niente. Se le regole
  // non ci sono ancora resta tutto sul telefono e il resto dell'app non se ne accorge.
  let mt = 0,
    memOk = "",
    memC = false,
    memV = new Set();
  const memOra = async () => {
    clearTimeout(mt);
    mt = 0;
    if (!me || memOk !== me.uid) return;
    const u = me.uid,
      M = window.zapMem.get(),
      md = localStorage.getItem("jerks-md"),
      nv = M.v.filter(x => !memV.has(x)).slice(-5000);
    if (!md && !nv.length) return;
    const d = {
        g: M.g,
        c: M.c,
        /* Firestore non vuole elenchi dentro elenchi */ p: JSON.stringify({ ...M.p, kc: M.k, ci: M.ci, uo: M.uo, gi: M.gi, ...memGr({ ...M.p, kc: M.k, ci: M.ci, uo: M.uo, gi: M.gi }) }),
        o: M.o,
        t: serverTimestamp()
      },
      pieno = memV.size + nv.length > 5000;
    if (pieno) d.v = M.v.slice(-4000);
    else if (nv.length) d.v = arrayUnion(...nv);
    try {
      /* updateDoc e non mergeFields: con mergeFields arrayUnion prima svuota l'elenco */ await (memC ? updateDoc : setDoc)(
        doc(db, "memoria", u),
        d
      );
      memC = true;
      if (memOk !== u) return;
      /* oltre 5000 si tengono online gli ultimi 4000: gli altri valgono come già mandati */ if (pieno) memV = new Set(M.v);
      else nv.forEach(x => memV.add(x));
      if (localStorage.getItem("jerks-md") === md) localStorage.removeItem("jerks-md");
    } catch (e) {
      console.warn("jerks memoria", e);
    }
  };
  /* le partite registrate del gioco (#registra): le più nuove che ci stanno. p regge 20.000 caratteri e il resto viene prima. Chi non registra rimanda quelle che ha trovato */
  let grO = null;
  const memGr = p => {
    let L = null;
    try {
      L = JSON.parse(localStorage.getItem("jerks-gir") || "null");
    } catch (_) {}
    L = Array.isArray(L) && L.length ? L : grO;
    if (!L) return {};
    const o = [];
    let q = 19400 - JSON.stringify(p).length;
    for (const x of [...L].reverse()) {
      q -= JSON.stringify(x).length + 1;
      if (q < 0) break;
      o.unshift(x);
    }
    return o.length ? { gr: o } : {};
  };
  window.zapMemPush = () => {
    if (me && memOk === me.uid && !mt) mt = setTimeout(memOra, 20000);
  };
  const memVia = () => {
    window.zapMem.set({ g: {}, c: null, p: {}, o: [], v: [], k: [], ci: {}, uo: {}, gi: {} });
    grO = null;
    ["jerks-md", "jerks-mu", "jerks-gir", "jerks-fz"].forEach(k => localStorage.removeItem(k));
  };
  const memEntra = async u => {
    const mu = localStorage.getItem("jerks-mu");
    if (mu && mu !== u.uid) memVia();
    try {
      const s = await getDoc(doc(db, "memoria", u.uid));
      if (me !== u) return;
      const r = { g: {}, c: null, p: {}, o: [], v: [], ...(s.exists() ? s.data() : {}) },
        l = window.zapMem.get(),
        { kc = [], ci = {}, uo = {}, gi = {}, gr, ...rp } = typeof r.p === "string" ? JSON.parse(r.p) || {} : {},
        noto = mu === u.uid,
        _gr = (grO = Array.isArray(gr) ? gr : null),
        mio = noto && !!localStorage.getItem("jerks-md"),
        unisci = (a, b) => [...new Set([...a, ...b])],
        m = {
          v: unisci(r.v, l.v),
          o: unisci(r.o, l.o).slice(-400),
          k: window.zapMem.unisciK(kc, l.k),
          ci: (l.ci.t || 0) > (ci.t || 0) ? l.ci : ci,
          gi: window.zapMem.unisciG(gi, l.gi),
          uo: window.zapMem.unisciU(uo, l.uo)
        };
      if (noto) Object.assign(m, mio ? { g: { ...r.g, ...l.g }, c: l.c, p: l.p } : { g: r.g, c: r.c, p: rp });
      else {
        /* primo accesso da questo telefono: quello che c'era si somma a quello dell'account */ m.g = { ...r.g };
        Object.entries(l.g).forEach(([k, x]) => (m.g[k] = k.startsWith("q:") ? x : Math.max(-3, Math.min(3, (m.g[k] || 0) + x))));
        m.c = l.c || r.c;
        const K = x => JSON.stringify(x),
          due = (a, b, via) => {
            const V = new Set((via || []).map(K));
            return unisci(
              (a || []).map(K).filter(x => !V.has(x)),
              (b || []).map(K)
            ).map(x => JSON.parse(x));
          };
        m.p = { ...rp, ...l.p };
        const si = due(rp.si, l.p.si, l.p.no),
          no = due(rp.no, l.p.no, l.p.si);
        if (si.length) m.p.si = si;
        if (no.length) m.p.no = no;
      }
      window.zapMem.set(m);
      localStorage.setItem("jerks-mu", u.uid);
      if (!noto || m.ci !== ci || JSON.stringify(m.gi) !== JSON.stringify(gi) || JSON.stringify(m.k) !== JSON.stringify(window.zapMem.unisciK(kc)) || JSON.stringify(m.uo) !== JSON.stringify(window.zapMem.unisciU(uo))) localStorage.setItem("jerks-md", "1");
      memV = new Set(r.v.length >= 4000 ? m.v : r.v);
      memC = s.exists();
      memOk = u.uid;
      memOra();
      fzPrima();
    } catch (e) {
      console.warn("jerks memoria", e);
    }
  };
  document.querySelectorAll("#sks button").forEach(b =>
    b.addEventListener("click", () => {
      if (!prof) return;
      prof.sk = +b.dataset.k;
      paint();
      saveSoon();
    })
  );
  $("mood").addEventListener("input", () => {
    if (!prof || szFermo() || window.PULITO.guarda($("mood").textContent)) return;
    prof.m = $("mood").textContent.slice(0, 80);
    saveSoon();
  });
  let mood0 = "";
  $("mood").addEventListener("focus", () => (mood0 = $("mood").textContent));
  $("mood").addEventListener("blur", async () => {
    const t = $("mood").textContent;
    if (!prof) return;
    if (t === (prof.m || "") || !(szFermo() || window.PULITO.guarda(t))) {
      /* nome e cognome: torna la frase di prima */ const no = t !== mood0 && !szFermo() && (await szNomi(t));
      if (!no || !prof || $("mood").textContent !== t) return;
      prof.m = $("mood").textContent = mood0;
      localStorage.setItem("jerks-mood", mood0);
      saveSoon();
      return void szFoglio(0, no);
    }
    $("mood").textContent = prof.m || "";
    localStorage.setItem("jerks-mood", prof.m || "");
    const no = await schizzo([t]);
    if (no && $("schizzo").hidden) szFoglio(0, no);
  });
  window.zapFavChanged = () => {};
  window.zapApChanged = o => {
    if (!prof || !me) return;
    prof.ap = o;
    saveSoon();
  };
  window.zapAlbumChanged = a => {
    if (!prof || !me) return;
    prof.al = a.slice(0, 20);
    saveSoon();
  };
  const bref = () => doc(db, "board", "all", "z", me.uid);
  const flush = async () => {
    ft = 0;
    if (!me || !pend || !prof) return;
    const sent = pend,
      nw = ws + sent;
    try {
      await setDoc(bref(), { n: prof.n, ws: nw, t: serverTimestamp() });
      ws = nw;
      pend -= sent;
    } catch (e) {
      ft = setTimeout(flush, 15000);
    }
  };
  window.zapCount = () => {
    if (!me) return;
    pend++;
    if (!ft) ft = setTimeout(flush, 10000);
  };
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && pend) {
      clearTimeout(ft);
      flush();
    }
  });
  const riga = (id, p, k, t, ws, apri) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "zu" + (me && id === me.uid ? " mine" : "");
    const av = document.createElement("div");
    av.className = "zav";
    face(av, p.a, p.n);
    const rk = document.createElement("span");
    rk.className = "rk";
    rk.textContent = k;
    av.appendChild(rk);
    const n = document.createElement("span");
    n.className = "zn";
    n.textContent = p.n || "Drop";
    const sc = document.createElement("span");
    sc.className = "zs";
    sc.textContent = t;
    b.append(av, n, sc);
    b.addEventListener("click", apri || (() => openPub(id, p, ws)));
    return b;
  };
  // "Chi droppa di più": brani droppati questa settimana, tra gli ultimi 40 passati di qui. Mai i video visti: YouTube vieta di premiare chi guarda.
  // Costa fino a 80 letture e il piano gratuito ne dà 50.000 al giorno a tutta l'app: si legge solo quando la fila sta per vedersi (o serve a
  // "Trova gente") e non più di una volta ogni dieci minuti. I propri drop invece si vedono subito, perché si contano da qui.
  let boL = [],
    boT = 0,
    boC = null;
  const boDraw = () => {
    if (!me) return;
    const w = window.zapOro.sett() + ":",
      quanti = dr => new Set((Array.isArray(dr) ? dr : []).filter(d => String(d).startsWith(w))).size,
      L = boL
        .map(x => (x.id === me.uid && prof ? { ...x, p: prof, k: quanti(window.zapDr.ora(window.zapDr.get())) } : { ...x, k: quanti(x.p.dr) }))
        .filter(x => x.k)
        .sort((a, b) => b.k - a.k)
        .slice(0, 20);
    $("zrail").replaceChildren(...L.map((x, i) => riga(x.id, x.p, i + 1, x.k + (x.k === 1 ? " droppato" : " droppati"), x.ws)));
    $("zappers").hidden = !L.length;
  };
  const board = () => {
    if (!me) return;
    if (boC) return boC;
    if (Date.now() - boT < 6e5) return boDraw();
    const u = me;
    return (boC = (async () => {
      try {
        const q = await getDocs(query(collection(db, "board", "all", "z"), orderBy("t", "desc"), limit(40)));
        if (boT) q.docs.forEach(d => delete avc[d.id]);
        const L = await Promise.all(q.docs.map(async d => ({ id: d.id, ws: d.data().ws, p: (await avOf(d.id)) || {} })));
        if (me !== u) return;
        boL = L;
        boT = Date.now();
        soG = L.map(x => [x.id, x.p]).filter(x => x[1].n);
        boDraw();
      } catch (e) {
        console.warn("jerks board", e);
      } finally {
        boC = null;
      }
    })());
  };
  /* la fila sta in fondo alla Home: ci si pensa due schermi prima */ let boV = false;
  new IntersectionObserver(
    E => {
      boV = E[E.length - 1].isIntersecting;
      if (boV) board();
    },
    { rootMargin: "1600px 0px" }
  ).observe(document.querySelector("footer"));
  const boSu = () => boV && !document.hidden && board();
  const pad = n => String(n || 0);
  const avc = {};
  const avOf = async u => {
    if (u in avc) return avc[u];
    try {
      const s = await getDoc(doc(db, "profiles", u));
      avc[u] = s.exists() ? puP(s.data()) : null;
    } catch (_) {
      /* rete assente: non è detto che non ci sia, si richiede la prossima volta */ return undefined;
    }
    return avc[u];
  };
  const ago = t => {
    if (!t || !t.toDate) return "ora";
    const d = (Date.now() - t.toDate().getTime()) / 1000;
    if (d < 60) return "ora";
    if (d < 3600) return Math.floor(d / 60) + " min";
    if (d < 86400) return Math.floor(d / 3600) + " h";
    if (d < 86400 * 30) return Math.floor(d / 86400) + " g";
    return t.toDate().toLocaleDateString("it-IT");
  };
  // Commenti (Luca, 29 dic 2026): "commenti/{id}" = {u chi, k sotto a cosa, x testo, t quando, r il commento a cui risponde, a a chi arriva}. L'id comincia col tempo
  // al contrario: cercando per k, u o a arrivano prima i più nuovi, senza indici da creare. "ritmo/{utente}" = {t,i,q,c,l} è il freno contro lo spam e
  // l = l'ultima volta che uno ha guardato chi gli ha scritto. Qui solo i dati: la grafica sta in commenti.js.
  // I cuori: "cuori/{commento}_{utente}" = {u,c il commento,k,t}, uno a testa; il totale è h dentro al commento.
  const cmPezzo = 40,
    cmCol = collection(db, "commenti"),
    cmQ = (campo, v, n) => query(cmCol, where(campo, "==", v), limit(n)),
    cmL = q => q.docs.map(d => ({ id: d.id, ...d.data() })).filter(d => !d.x || !window.PULITO.guarda(d.x)),
    cmVivo = (q, f) =>
      onSnapshot(
        q,
        { includeMetadataChanges: true },
        s => !s.metadata.fromCache && !s.metadata.hasPendingWrites && f(cmL(s)),
        e => {
          console.warn("jerks commenti", e);
          f(null);
        }
      ),
    cmLeggi = async (campo, v, n) => {
      try {
        // Solo dal server: con la rete che va e viene getDocs risponde "niente" dalla memoria, e i commenti sembravano spariti (Luca, 29 dic 2026).
        return cmL(await getDocsFromServer(cmQ(campo, v, n))).filter(d => !soB.has(d.u));
      } catch (e) {
        console.warn("jerks commenti", e);
        return null;
      }
    },
    // L'orologio del telefono può essere sbagliato: scarto = quanto manca all'ora vera, chiesta al sito solo quando serve.
    cmOra = () => Date.now() + (cmS || 0),
    cmSincro = async () => {
      try {
        const t = Date.parse((await fetch("version.json?t=" + Date.now(), { method: "HEAD", cache: "no-store" })).headers.get("date"));
        /* la data arriva senza i millesimi */ const s = t + 900 - Date.now();
        if (!t) return false;
        const cambia = Math.abs(s - (cmS || 0)) > 3000;
        cmS = Math.abs(s) > 3000 ? s : 0;
        return cambia;
      } catch (_) {
        return false;
      }
    },
    cmSuo = k => /^c:([^_]+)_/.exec(k) || /^m:u-([^_]+)_/.exec(k);
  let cmV = 0,
    cmN = 0,
    cmS = null,
    cmR = null /* chi mi ha scritto, dal vivo */,
    cmU = null;
  /* il numero sul Diary in basso: richieste di seguirsi e commenti nuovi */ let sobR = 0,
    scN = 0;
  const sobDraw = () => {
    const n = sobR + cmN + scN,
      T = [];
    if (scN) T.push(scN === 1 ? "1 scambio" : scN + " scambi");
    if (sobR) T.push(sobR === 1 ? "1 richiesta" : sobR + " richieste");
    if (cmN) T.push(cmN === 1 ? "1 commento nuovo" : cmN + " commenti nuovi");
    $("sob").hidden = !n;
    $("sob").textContent = n > 9 ? "9+" : n || "";
    $("sob").setAttribute("aria-label", T.join(", "));
  };
  /* La conferma dipinta di ogni invio (inviato.js): si chiama solo dopo il sì di Firestore */ const inviato = t =>
      window.zapInviato && window.zapInviato(t),
    segnalata = ok => (ok && inviato("Segnalazione inviata"), ok);
  window.zapCm = {
    io: () => (me ? me.uid : ""),
    capo: () => !!me && me.uid === FOND,
    ago,
    chi: u => (me && u === me.uid && prof ? Promise.resolve(prof) : avOf(u)),
    faccia: (el, p) => face(el, p && p.a, (p && p.n) || "Drop"),
    apri: u => (me && u === me.uid ? (location.hash = "#diary") : window.zapVos.apri(u)),
    bloccato: u => soB.has(u),
    /* h = quanti cuori ha. Dal vivo: f riceve la lista ogni volta che cambia, null se il server ha chiuso. Torna come smettere.
       La memoria del telefono e quello che sta ancora partendo non contano: solo quello che dice il server */ ascolta: (k, f) =>
      cmVivo(cmQ("k", k, 300), f),
    uno: async id => {
      try {
        const s = await getDocFromServer(doc(db, "commenti", id));
        return s.exists() ? { id: s.id, ...s.data() } : null;
      } catch (e) {
        console.warn("jerks commenti", e);
        return undefined;
      }
    },
    /* i commenti di k a cui ho messo il cuore. A parte, così i commenti non aspettano */ miei: async k => {
      try {
        const S = await getDocsFromServer(query(collection(db, "cuori"), where("u", "==", me.uid), where("k", "==", k), limit(300)));
        return new Set(S.docs.map(d => d.data().c));
      } catch (e) {
        console.warn("jerks cuori", e);
        return null;
      }
    },
    /* il cuore e il numero sul commento partono insieme: le regole accettano solo tutti e due */ cuore: async (d, si) => {
      if (!me || !navigator.onLine) return false;
      const b = writeBatch(db),
        R = doc(db, "cuori", d.id + "_" + me.uid);
      if (si) b.set(R, { u: me.uid, c: d.id, k: d.k, t: serverTimestamp() });
      else b.delete(R);
      b.update(doc(db, "commenti", d.id), { h: increment(si ? 1 : -1) });
      return arV(b.commit());
    },
    /* gli ultimi a cui ho messo il cuore; quelli tolti nel frattempo non tornano */ piaciuti: async () => {
      try {
        const S = await getDocsFromServer(query(collection(db, "cuori"), where("u", "==", me.uid), limit(30))),
          L = await Promise.all(
            S.docs.map(c => getDoc(doc(db, "commenti", c.data().c)).then(s => s.exists() && { id: s.id, ...s.data(), q: c.data().t }))
          );
        return L.filter(Boolean).sort((a, b) => b.q.toMillis() - a.q.toMillis());
      } catch (e) {
        console.warn("jerks cuori", e);
        return null;
      }
    },
    conta: async k => {
      try {
        return (await getCountFromServer(cmQ("k", k, 300))).data().count;
      } catch (_) {
        return null;
      }
    },
    /* un pezzo d'archivio: campo u = scritti da me, a = arrivati a me; dopo = l'ultimo id già letto */ archivio: async (campo, dopo) => {
      try {
        const S = await getDocsFromServer(
          query(cmCol, where(campo, "==", me.uid), orderBy(documentId()), ...(dopo ? [startAfter(dopo)] : []), limit(cmPezzo))
        );
        return { L: cmL(S), fine: S.size < cmPezzo };
      } catch (e) {
        console.warn("jerks commenti", e);
        return null;
      }
    },
    scritti: () => cmLeggi("u", me.uid, 30),
    visto: () => {
      if (!me || !cmN) return;
      cmN = 0;
      cmV = Math.max(cmOra(), ...(cmR || []).map(d => (d.t ? d.t.toMillis() : 0)));
      sobDraw();
      setDoc(doc(db, "ritmo", me.uid), { l: serverTimestamp() }, { merge: true }).catch(e => console.warn("jerks commenti", e));
    },
    /* p = il commento a cui si risponde. Torna il commento, o la frase da mostrare */ manda: async (k, x, p) => {
      if (!me) return "Entra col tuo account.";
      if (!navigator.onLine) return "Sei senza rete. Riprova tra poco.";
      const u = me.uid,
        suo = p ? p.u : (cmSuo(k) || [])[1],
        R = doc(db, "ritmo", u),
        prova = async () => {
          const s = await getDocFromServer(R),
            v = (s.exists() && s.data()) || {},
            svelto = () => v.t && cmOra() - v.t.toMillis() < 5000;
          /* sembra di corsa: prima di dirlo si controlla che l'orologio del telefono sia giusto */ if (
            svelto() &&
            (cmS === null || cmOra() < v.t.toMillis())
          )
            await cmSincro();
          if (svelto()) return "Piano, uno alla volta. Riprova tra qualche secondo.";
          const oggi = v.i && cmOra() - v.i.toMillis() < 864e5;
          if (oggi && v.q >= 100) return "Per oggi hai scritto tanto. Ci rivediamo domani.";
          const id =
              9999999999999 - cmOra() + "-" + Array.from(crypto.getRandomValues(new Uint8Array(8)), n => (n % 36).toString(36)).join(""),
            d = { u, k, x, t: serverTimestamp() },
            b = writeBatch(db);
          if (p) d.r = p.id;
          if (suo && suo !== u) d.a = suo;
          b.set(doc(db, "commenti", id), d);
          b.set(R, { t: serverTimestamp(), c: id, i: oggi ? v.i : serverTimestamp(), q: oggi ? v.q + 1 : 1 }, { merge: true });
          await b.commit();
          return { id, ...d, t: null };
        };
      try {
        let d;
        try {
          d = await prova();
        } catch (e) {
          if (e.code !== "permission-denied" || !(await cmSincro())) throw e;
          d = await prova();
        }
        /* avviso immediato a chi viene risposto, o a chi ha scritto la recensione o l'articolo; se non parte ci pensa GitHub più tardi */ if (
          d.r ||
          d.a
        )
          avDi("risposta", { id: d.id });
        if (typeof d !== "string") inviato(d.r ? "Risposta inviata" : "Commento inviato");
        return d;
      } catch (e) {
        console.warn("jerks commenti", e);
        return e.code === "permission-denied" && (p || suo)
          ? "Non è partito. Forse quello a cui rispondi non c'è più."
          : "Non è partito. Riprova.";
      }
    },
    togli: id => arV(deleteDoc(doc(db, "commenti", id))),
    segnala: id => arV(addDoc(collection(db, "reports"), { u: "k:" + id, by: me.uid, t: serverTimestamp() })).then(segnalata),
    schizzo: t => schizzo([t], false, t),
    /* La casellina di Skizzo (Luca, 31 dic 2026): legge un testo PRIMA che parta, con la stessa lista e la stessa AI di quando parte davvero. Non banna mai e non conta come ban.
       Torna {no: 0 va bene, 1 non partirebbe, 2 sarebbe un ban, -1 adesso non si sa, -2 per oggi basta, frase} */ prova: async t => {
      const x = t.trim().slice(0, 1500),
        g = window.PULITO.guarda(x);
      if (g) return { no: g, frase: (g === 2 && SZPER[window.PULITO.perche(x)]) || window.PULITO.no(x) };
      const n = await szNomi(x);
      if (n) return { no: 1, frase: n };
      if ((x.match(/\p{L}/gu) || []).length < 4) return { no: 0 };
      if (!szVisti.has(x)) {
        /* 20 letture al giorno a testa: quelle gratis dell'AI servono anche ai commenti di tutti */ const [g0, n0] = (localStorage.getItem("jerks-szp") || "").split(":"),
          oggi = new Date().toDateString(),
          n = g0 === oggi ? +n0 : 0;
        if (n >= 20) return { no: -2 };
        const r = await Promise.race([avChiedi("schizzo", { x }), new Promise(r => setTimeout(r, 7000))]);
        if (!r) return { no: -1 };
        localStorage.setItem("jerks-szp", oggi + ":" + (n + 1));
        szVisti.set(x, r.no);
      }
      return szVisti.get(x) ? { no: 1, frase: "Così offendi qualcuno." } : { no: 0 };
    },
    /* i commenti degli altri scritti proprio così, per segnalarli dalla casellina. null = non si sa */ uguali: async t => {
      try {
        return cmL(await getDocsFromServer(query(collection(db, "commenti"), where("x", "==", t), limit(8)))).filter(d => d.u !== me.uid && !soB.has(d.u));
      } catch (e) {
        console.warn("jerks commenti", e);
        return null;
      }
    },
    /* solo per l'account di DRP: chi ha fermato Skizzo, [{id, n 1 = fermo 24 ore, 2 = eliminato, x cosa ha scritto, t}], e come rimetterlo dentro */ fermati: async () => {
      try {
        return (await getDocs(query(collection(db, "schizzo"), orderBy("t", "desc"), limit(50)))).docs
          .map(d => ({ id: d.id, ...d.data() }))
          .filter(d => d.x && (d.n === 2 || szFino(d) > cmOra()));
      } catch (e) {
        console.warn("jerks schizzo", e);
        return [];
      }
    },
    riammetti: id => arV(deleteDoc(szR(id))),
    /* solo per l'account di DRP: i testi fermati dall'AI negli ultimi 30 giorni, [{id, u, x, m motivo, t}] */ fermiAI: async () => ((await avChiedi("fermi")) || {}).L || [],
    viaAI: id => avDi("fermi", { via: id }),
    /* solo per l'account di DRP: i commenti segnalati, [{id, n quante volte, R le segnalazioni, d il commento}] */ segnalati: async () => {
      try {
        const m = new Map();
        cmL(await getDocs(query(collection(db, "reports"), where("u", ">=", "k:"), where("u", "<", "k;"), limit(100)))).forEach(r => {
          const i = r.u.slice(2);
          m.has(i) ? m.get(i).push(r.id) : m.set(i, [r.id]);
        });
        return await Promise.all(
          [...m].map(async ([id, R]) => {
            const s = await getDoc(doc(db, "commenti", id));
            return { id, R, n: R.length, d: s.exists() ? { id, ...s.data() } : null };
          })
        );
      } catch (e) {
        console.warn("jerks commenti", e);
        return [];
      }
    },
    chiudi: R => arV(Promise.all(R.map(i => deleteDoc(doc(db, "reports", i)))))
  };
  const cmRic = () => {
    if (!cmR) return;
    cmN = cmR.filter(d => d.t && d.t.toMillis() > cmV && !soB.has(d.u)).length;
    sobDraw();
    window.DRPC && window.DRPC.ricevuti({ L: cmR, v: cmV });
  };
  const cmEntra = u => {
    cmV = cmN = 0;
    cmR = null;
    if (cmU) cmU();
    cmU = null;
    sobDraw();
    window.DRPC && window.DRPC.entrato(!!u);
    if (!u) return;
    /* chi mi ha scritto, dal vivo; cmV = l'ultima volta che ho guardato */ (async () => {
      for (let s = 0; me === u && !cmU; s = Math.min(60, s * 2 || 3)) {
        if (s) await new Promise(r => setTimeout(r, s * 1000));
        if (me !== u) return;
        const x = await getDoc(doc(db, "ritmo", u.uid)).catch(() => null);
        if (me !== u || cmU) return;
        if (!x) continue;
        const l = x.exists() && x.data().l;
        cmV = Math.max(cmV, l ? l.toMillis() : 0);
        cmU = cmVivo(cmQ("a", u.uid, 30), L => {
          if (!L || me !== u) return;
          cmR = L;
          cmRic();
        });
      }
    })();
  };
  const skin = (el, k) => {
    for (let i = 1; i < 5; i++) el.classList.remove("sk" + i);
    if (k) el.classList.add("sk" + k);
  };
  const openPub = async (id, p, sc) => {
    $("prep").hidden = !me;
    if (me && id === me.uid) {
      location.hash = "#diary";
      return;
    }
    pick = id;
    soM = "";
    $("psg").dataset.s = "";
    soPub();
    face($("pav"), p.a, p.n);
    nomone($("pname"), p.n || "Drop");
    window.zapFondo($("php"), p);
    $("pmood").textContent = p.m || "";
    {
      const v = p.song && window.zapV ? window.zapV(p.song) : null;
      $("psongw").hidden = !v;
      if (v) {
        $("psongt").textContent = v[2] + " – " + v[1];
        $("psongc").innerHTML = window.zapCov(p.song);
        $("psong").onclick = () => window.zapOpen(p.song);
      }
    }
    $("pch").textContent = pad(sc);
    $("pvis").textContent = (p.v || 0) + 1 + (p.v ? " visite" : " visita");
    $("pdrl").innerHTML = window.zapDr ? window.zapDr.carte(p.dr) : "";
    doPub = [];
    scPub = null;
    window.zapOro.mostra(oroU.get(id));
    window.zapOro.cuMostra(p.dr);
    /* il registro dice cosa ha ceduto e cosa ha preso con gli scambi */
    Promise.all([getDocs(query(collection(db, "doni"), where("u", "==", id))), getDoc(doc(db, "carte", id)).catch(() => null)])
      .then(([s, r]) => {
        if (pick !== id) return;
        doPub = s.docs.map(d => d.data());
        scPub = r && r.exists() ? r.data() : null;
        window.zapOro.mostra(oroU.get(id), doPub, scPub);
      })
      .catch(() => {});
    window.zapAlbumPub && window.zapAlbumPub(p.al, $("palbum"), p.ap);
    window.zapAff.scheda(p);
    skin($("pub"), p.sk || 0);
    $("prep").textContent = "Segnala";
    $("pub").classList.add("on");
    $("pub").scrollTop = 0;
    document.body.classList.add("tuing");
    if (location.hash !== "#u") location.hash = "#u";
    updateDoc(doc(db, "profiles", id), { v: increment(1) }).catch(() => {});
  };
  /* Dona una carta (Luca, 29 dic 2026): solo l'account di DRP, solo a chi è tra i suoi amici, quante ne vuole. "doni/{chi riceve}_{video}" = {u,a,i,t}, col materiale in coda al video ("id__lava"). Le regole Firestore controllano le stesse cose. */
  let doPub = [],
    doC = null,
    doU = null /* a chi: null = si sta scegliendo l'amico */,
    doHa = [] /* le carte donate che ha già */,
    doAm = [];
  const doPrep = t => {
    doC = null;
    $("dov").hidden = true;
    $("dot").textContent = t;
    $("doq").value = "";
    $("doq").placeholder = doU ? "Cerca una carta" : "Cerca un amico";
    $("doq").setAttribute("aria-label", $("doq").placeholder);
    $("dob").hidden = !doU || !doAm.length;
  };
  const doDraw = () => {
    const q = $("doq").value.trim().toLowerCase();
    doC = null;
    $("dov").hidden = true;
    $("dol").classList.toggle("am", !doU);
    if (!doU) {
      const L = doAm.filter(([, p]) => (p.n || "Drop").toLowerCase().includes(q));
      $("dol").replaceChildren(
        ...L.map(([i, p]) => {
          const r = soRiga(i, p),
            b = r.querySelector("button").cloneNode(true);
          b.addEventListener("click", () => doCarte(i, p.n || "Drop"));
          r.replaceChildren(b);
          return r;
        })
      );
      if (!L.length) $("dol").innerHTML = '<p class="mvno">Nessun amico con questo nome.</p>';
      return;
    }
    const ha = new Set([...(oroU.get(doU) || []), ...doHa.map(window.zapOro.dono)].map(window.zapOro.chiave));
    const k = doU + ":" + [...ha].sort().join();
    if ($("dol").dataset.k !== k || !$("dol").querySelector("[data-dona]")) {
      $("dol").innerHTML = window.zapOro.scelta(ha) + '<p class="mvno">Nessuna carta con questo nome.</p>';
      $("dol").dataset.k = k;
      doRecB();
    }
    $("dol").querySelector(".mvno").hidden = !!window.zapOro.filtra($("dol"), $("doq").value);
  };
  /* la carta di Tor Vergata si dona due volte e poi basta, a chiunque sia (Luca, 1 gen 2027: "ho solo 2 doni per quella carta specifica"): finché il conto non è arrivato resta chiusa */
  const doRecN = async () => (await getDocs(query(collection(db, "doni"), where("i", "==", window.zapOro.rec)))).size;
  let doRecSi = false;
  const doRecB = () => {
    const b = $("dol").querySelector(`[data-dona="${window.zapOro.rec}"]`);
    if (b && !doRecSi) b.disabled = true;
    if (b) b.classList.toggle("fin", !doRecSi);
    return b;
  };
  const doRec = async () => {
    const u = doU,
      n = await doRecN();
    doRecSi = n < 2;
    const b = doRecB();
    if (b && doU === u && doRecSi) b.disabled = doHa.some(x => x.i === window.zapOro.rec);
  };
  const doCarte = async (u, n) => {
    doU = u;
    doHa = [];
    doPrep("Dona una carta a " + n);
    doDraw();
    $("dona").hidden = false;
    try {
      const D = (await getDocs(query(collection(db, "doni"), where("u", "==", u)))).docs.map(d => d.data());
      if (doU !== u) return;
      doHa = D;
      if (!doC) doDraw();
      await doRec();
    } catch (_) {}
  };
  const doAmici = async () => {
    doU = null;
    doAm = await soProf(soLista(soAmico));
    doAm.sort((a, b) => (a[1].n || "").localeCompare(b[1].n || ""));
    doPrep("A chi la doni?");
    doDraw();
    $("dona").hidden = false;
  };
  $("dog").addEventListener("click", doAmici);
  $("dob").addEventListener("click", doAmici);
  $("doq").addEventListener("input", doDraw);
  $("dol").addEventListener("click", e => {
    const b = e.target.closest("[data-dona]");
    if (!b || b.disabled) return;
    $("dol")
      .querySelectorAll(".si")
      .forEach(x => x.classList.remove("si"));
    b.classList.add("si");
    doC = { i: b.dataset.dona, a: b.dataset.a };
    $("dov").textContent = "Dona " + b.dataset.n;
    $("dov").hidden = false;
  });
  $("dov").addEventListener("click", async () => {
    const c = doC,
      u = doU;
    if (!c || !me || !u) return;
    const b = $("dov");
    b.disabled = true;
    b.textContent = "Un attimo…";
    try {
      if (c.i === window.zapOro.rec && (await doRecN()) > 1) {
        doRecSi = false;
        doRecB();
        doC = null;
        b.textContent = "I due doni sono finiti";
        setTimeout(() => {
          b.disabled = false;
          b.hidden = !doC;
        }, 1600);
        return;
      }
      await setDoc(doc(db, "doni", u + "_" + c.i), { u, a: c.a, i: c.i, t: serverTimestamp() });
      navigator.vibrate && navigator.vibrate([20, 60, 60]);
      if (doU === u) doHa = [...doHa, c];
      if (pick === u && $("pub").classList.contains("on")) {
        doPub = [...doPub, c];
        window.zapOro.mostra(oroU.get(u), doPub, scPub);
      }
      const x = [...$("dol").querySelectorAll("[data-dona]")].find(x => x.dataset.dona === c.i);
      if (x) {
        x.disabled = true;
        x.classList.remove("si");
      }
      doC = null;
      b.textContent = c.a + " donata";
      inviato("Carta donata");
      scout();
      setTimeout(() => {
        if (!doC) b.hidden = true;
      }, 1600);
    } catch (e) {
      console.warn("jerks doni", e);
      b.textContent = "Non è andata. Riprova";
    }
    b.disabled = false;
  });
  const closePub = () => {
    $("pub").classList.remove("on");
    document.body.classList.remove("tuing");
    if (location.hash === "#u") history.back();
  };
  $("pubx").addEventListener("click", closePub);
  $("prep").addEventListener("click", async () => {
    if (!me || !pick) return;
    try {
      await addDoc(collection(db, "reports"), { u: pick, by: me.uid, t: serverTimestamp() });
      $("prep").textContent = "Segnalato, grazie";
      segnalata(true);
    } catch (e) {
      $("prep").textContent = "Riprova";
    }
  });
  // Nickname unici (Luca, 30 dic 2026): "nomi/{nomeK(nickname)}" = {u di chi è, t}, scritto insieme al profilo. Lo garantiscono le regole Firestore.
  // Stesso nome = cambiano solo maiuscole, accenti, spazi, punti, trattini o segni invisibili. La stessa regola sta in firestore.rules (chiaveNome) e in aggiorna/avvisi.py (nome_k): cambiarle insieme.
  // Se le regole nuove non ci sono ancora la lettura è vietata (vecchie = true) e si salva come prima.
  const PRESO = "Questo nome è già utilizzato. Scegline un altro.",
    nomeP = n =>
      n
        .normalize("NFC")
        .replace(/[\p{Cc}\p{Cf}]/gu, "")
        .replace(/\s+/g, " ")
        .trim(),
    PIEGA = Object.entries({
      a: "àáâãäåăąāÀÁÂÃÄÅĂĄĀ",
      c: "çćčÇĆČ",
      d: "đďĐĎ",
      e: "èéêëęěēėÈÉÊËĘĚĒĖ",
      g: "ğĞ",
      i: "ìíîïīıÌÍÎÏĪİ",
      l: "łŁ",
      n: "ñńňÑŃŇ",
      o: "òóôõöøőōÒÓÔÕÖØŐŌ",
      r: "řŘ",
      s: "šśşșŠŚŞȘ",
      t: "ťțţŤȚŢ",
      u: "ùúûüůűūÙÚÛÜŮŰŪ",
      y: "ýÿÝŸ",
      z: "žźżŽŹŻ"
    }).map(([k, v]) => [k, RegExp("[" + v + "]", "g")]),
    nomeK = n =>
      "n:" +
      PIEGA.reduce(
        (t, [k, r]) => t.replace(r, k),
        n.replace(/[A-Z]/g, x => x.toLowerCase()).replace(/[\s\p{Z}\p{Cc}\p{Cf}\p{M}._/-]/gu, "")
      ),
    /* le regole accettano solo lettere latine */ nomeNo = n =>
      nomeK(n).length < 4 ? "Almeno 2 lettere." : /^n:[a-z\P{L}]+$/u.test(nomeK(n)) ? "" : "Usa le lettere del nostro alfabeto.",
    nomeR = n => doc(db, "nomi", nomeK(n)),
    negato = e => e && e.code === "permission-denied";
  /* di chi è un nome: {vecchie} oppure {c'è, mio, altri} */ const nomeDi = async (n, u) => {
    try {
      const s = await getDocFromServer(nomeR(n));
      if (!s.exists()) return {};
      if (s.data().u === u) return { ce: true, mio: true };
      const p = await getDocFromServer(doc(db, "profiles", s.data().u));
      return { ce: true, altri: p.exists() && nomeK(p.data().n) === nomeK(n) };
    } catch (e) {
      if (negato(e)) return { vecchie: true };
      throw e;
    }
  };
  /* mette il nickname n a u (era = quello di prima). false = è di un altro */ const nomeMetti = async (u, n, era) => {
    const d = await nomeDi(n, u);
    if (d.altri) return false;
    const w = writeBatch(db);
    w.set(doc(db, "profiles", u), { n }, { merge: true });
    if (!d.vecchie) {
      if (!d.mio) w.set(nomeR(n), { u, t: serverTimestamp() });
      if (era && nomeK(era) !== nomeK(n) && (await nomeDi(era, u)).mio) w.delete(nomeR(era));
    }
    try {
      await w.commit();
    } catch (e) {
      /* preso da un altro proprio adesso */ if (negato(e) && !d.vecchie && (await nomeDi(n, u)).altri) return false;
      throw e;
    }
    return true;
  };
  /* ACCOUNT DI PROVA RIPORTATO A ZERO (Luca, 1 gen 2027: "come il primo utente che entra"). aggiorna/azzera.py lo svuota online; quando questo telefono vede che il profilo non c'è più butta anche le copie che ha, prima che risalgano, e DRP riparte dall'iscrizione. Solo per questi account (impronta di "zero:" + codice utente): a chiunque altro non si cancella mai niente */
  const RIPARTE = ["cc8bdd859453ddb6"],
    /* chi può essere rimesso com'era in una copia ("riporta" in azzera.py): online c'è un segno, regali.r, che cambia ogni volta. Il telefono che ha ancora le cose di dopo le butta e rilegge quelle online */
    TORNA = ["c4f0c557511e8e62"];
  const daCapo = async u => {
    const io = await avImp("zero:" + u.uid),
      qui = localStorage.getItem("jerks-us") === u.uid;
    let segno = "";
    if (TORNA.includes(io)) {
      try {
        const g = await getDocFromServer(doc(db, "regali", u.uid));
        segno = (g.exists() && g.data().r) || "";
      } catch (_) {
        return false; // senza rete non si sincronizza niente: si riprova alla prossima apertura
      }
      if (segno === (localStorage.getItem("jerks-rip") || "")) return false;
      if (!qui) return localStorage.setItem("jerks-rip", segno), false;
    } else {
      if (!qui || !RIPARTE.includes(io)) return false;
      try {
        if ((await getDocFromServer(doc(db, "profiles", u.uid))).exists()) return false;
      } catch (_) {
        return true; // senza rete non si sa: meglio non salvare niente
      }
    }
    [localStorage, sessionStorage].forEach(s => Object.keys(s).forEach(k => k.startsWith("jerks-") && s.removeItem(k)));
    if (segno) localStorage.setItem("jerks-rip", segno);
    location.reload();
    return true;
  };
  const GIOCO = ["796451b8f05ac574"],
    /* chi, droppando, prende subito la carta (prende in app.js): impronta di "carte:" + nickname */ PRESTO = ["e039e84083435f6b"],
    /* chi a Trap Ten è già esperto e trova muri più duri: impronta di "ten:" + nickname */ TOSTO = ["a4043cfe332190db"],
    /* chi vede la simulazione del Drop Pass, oltre a chi ha fatto DRP: impronta di "pass:" + nickname */ PASS = ["0e9966cf0da14719", "3430f9ddce4253d5"];
  /* chi aveva già un nickname lo prenota entrando; se è di un altro glielo si dice nel Diary */ const nomeEntra = async (u, n) => {
    try {
      const d = await nomeDi(n, u);
      if (!d.vecchie && !d.mio && !d.altri) await setDoc(nomeR(n), { u, t: serverTimestamp() });
      if (me && me.uid === u && prof && prof.n === n) $("pmsg").textContent = d.altri ? PRESO : "";
      /* a chi Luca ha dato il gioco prima degli altri: solo se il nickname è davvero suo. Qui c'è l'impronta, mai il nome */
      if (!d.vecchie && !d.altri && me && me.uid === u && (u === FOND || GIOCO.includes(await avImp("gioco:" + nomeK(n))))) window.zapGioco(true);
      if (!d.vecchie && !d.altri && me && me.uid === u && PRESTO.includes(await avImp("carte:" + nomeK(n)))) window.zapPresto(true);
      if (!d.vecchie && !d.altri && me && me.uid === u) window.zapTen(TOSTO.includes(await avImp("ten:" + nomeK(n))));
      if (!d.vecchie && me && me.uid === u) window.zapPass(u === FOND || (!d.altri && PASS.includes(await avImp("pass:" + nomeK(n)))));
    } catch (e) {
      console.warn("jerks nome", e);
    }
  };
  const saveProf = async () => {
    /* il nickname qui non si tocca: lo cambia solo nomeMetti, sennò un altro telefono rimetterebbe quello vecchio */ const o = {};
    for (const k of ["a", "m", "sk", "al", "ap", "song"]) if (prof[k] != null) o[k] = prof[k];
    if (!prof.a) o.a = deleteField();
    const pd = localStorage.getItem("jerks-pd");
    await setDoc(doc(db, "profiles", me.uid), o, { mergeFields: Object.keys(o) });
    if (localStorage.getItem("jerks-pd") === pd) localStorage.removeItem("jerks-pd");
    voNick(prof.n);
    paint();
    setDoc(bref(), { n: prof.n, ws, t: serverTimestamp() }).catch(() => {});
    boDraw();
  };
  $("nsave").addEventListener("click", async () => {
    const n = nomeP($("nick").value).slice(0, 20).trim(),
      u = me,
      p = prof,
      b = $("nsave");
    if (!u || !p || b.disabled) return;
    if (nomeNo(n)) {
      $("pmsg").textContent = nomeNo(n);
      return;
    }
    b.disabled = true;
    $("pmsg").textContent = "Controllo…";
    let t = await schizzo([n], true);
    if (t) {
      b.disabled = false;
      if (me === u) $("pmsg").textContent = t;
      return;
    }
    t = "Salvato.";
    try {
      if (!(await nomeMetti(u.uid, n, p.n))) t = PRESO;
      else {
        p.n = n;
        if (me === u && prof === p) {
          voNick(n);
          paint();
          setDoc(bref(), { n, ws, t: serverTimestamp() }).catch(() => {});
          boDraw();
        }
      }
    } catch (e) {
      console.warn("jerks nome", e);
      t = "Non è andata. Riprova.";
    }
    b.disabled = false;
    if (me === u) $("pmsg").textContent = t;
  });
  // Immagine del profilo: si tocca, e si mette una foto o la faccia di un artista.
  addEventListener("jerks-dati", () =>
    document.querySelectorAll("[data-fig]").forEach(e => {
      const k = e.querySelector(".rk");
      face(e, e.dataset.fig, e.dataset.n);
      if (k) e.appendChild(k);
    })
  );
  const fDraw = () => {
    face($("fav0"), prof.a, prof.n);
    $("fvia").hidden = !prof.a;
    $("flist").innerHTML = ($("fq").value.trim() || !window.DRPAV ? "" : window.DRPAV.scelte(figDi(prof.a))) + window.zapFigL($("fq").value, figDi(prof.a)) || '<p class="empty">Niente. Prova un altro nome.</p>';
  };
  $("avb").addEventListener("click", () => {
    if (!prof) return;
    $("fq").value = "";
    $("fmsg").textContent = "";
    fDraw();
    $("fpick").hidden = false;
    $("flist").scrollTop = 0;
  });
  $("fq").addEventListener("input", () => {
    if (prof) {
      fDraw();
      $("flist").scrollTop = 0;
    }
  });
  let fOcc = false;
  const setFace = async a => {
    if (!prof || !me || fOcc) return false;
    fOcc = true;
    const p = prof,
      old = p.a;
    if (a) p.a = a;
    else delete p.a;
    try {
      await Promise.race([saveProf(), new Promise(r => setTimeout(r, 8000))]);
      if (prof === p) paint();
      fOcc = false;
      return true;
    } catch (e) {
      console.warn("jerks foto", e);
      if (old) p.a = old;
      else delete p.a;
      if (prof === p) {
        paint();
        fDraw();
      }
      $("fmsg").textContent = "Non è andata. Riprova.";
      fOcc = false;
      return false;
    }
  };
  $("flist").addEventListener("click", async e => {
    const b = e.target.closest("[data-face]");
    if (!b) return;
    b.classList.add("own");
    if (await setFace(FIG + b.dataset.face)) $("fpick").hidden = true;
  });
  $("fvia").addEventListener("click", async () => {
    if (await setFace(null)) $("fpick").hidden = true;
  });
  $("fpic").addEventListener("click", () => $("pic").click());
  // La foto si ritaglia quadrata (un po' verso l'alto, dove stanno le facce) e si ridisegna: dentro non resta il luogo dello scatto.
  $("pic").addEventListener("change", async e => {
    const f = e.target.files[0];
    e.target.value = "";
    if (!f || !me || !prof) return;
    $("fmsg").textContent = "Carico…";
    const u = URL.createObjectURL(f);
    let d = "";
    try {
      const im = new Image();
      im.src = u;
      await im.decode();
      const w = im.naturalWidth,
        h = im.naturalHeight,
        k = Math.min(w, h),
        S = 256,
        c = document.createElement("canvas");
      c.width = c.height = S;
      const x = c.getContext("2d");
      x.fillStyle = "#141414";
      x.fillRect(0, 0, S, S);
      x.drawImage(im, (w - k) / 2, (h - k) * 0.35, k, k, 0, 0, S, S);
      let q = 0.8;
      d = c.toDataURL("image/jpeg", q);
      while (d.length > 78000 && q > 0.3) {
        q -= 0.1;
        d = c.toDataURL("image/jpeg", q);
      }
    } catch (err) {
      d = "";
    }
    URL.revokeObjectURL(u);
    if (!d.startsWith("data:image/jpeg")) {
      $("fmsg").textContent = "Questa foto non va, provane un'altra.";
      return;
    }
    if (await setFace(d)) $("fpick").hidden = true;
  });
  // Cassetta dei suggerimenti: tre proposte al giorno a testa (lo impongono le regole). Le legge solo l'account FOND.
  let sgO = false,
    sgT = 0;
  const sgM = (t, ok) => {
      clearTimeout(sgT);
      const m = $("sgm");
      m.textContent = t;
      m.classList.toggle("ok", !!ok);
    },
    sgK = "jerks-sug",
    sgCalmo = () => matchMedia("(prefers-reduced-motion:reduce)").matches;
  window.zapSug = async () => {
    if (sgO) return;
    const a = $("sga").value.trim().replace(/\s+/g, " ").slice(0, 60);
    if (a.length < 2) {
      sgM("Scrivi il nome dell'artista.");
      $("sga").focus();
      return;
    }
    if (!me) {
      try {
        sessionStorage.setItem(sgK, JSON.stringify([a, Date.now()]));
      } catch (_) {}
      $("sgb").hidden = true;
      $("sge").hidden = false;
      sgM("");
      return;
    }
    /* qui niente autoban: è il nome di un artista, non una frase */ const no = szFermo() || (window.PULITO.guarda(a, 0) && window.PULITO.no(a, 0));
    if (no) return void sgM(no);
    sgO = true;
    $("sgb").disabled = true;
    sgM("Imbuco…");
    const u = me.uid;
    try {
      const g = new Date().toISOString().slice(0, 10);
      let D = null;
      for (let i = 1; i < 4 && !D; i++) {
        const d = doc(db, "proposte", u + "_" + g + "_" + i);
        if (!(await getDoc(d)).exists()) D = d;
      }
      if (!D) sgM("Per oggi basta così. Torna domani.");
      else {
        await setDoc(D, { u, a, t: serverTimestamp() });
        try {
          sessionStorage.removeItem(sgK);
        } catch (_) {}
        document.activeElement && $("sgf").contains(document.activeElement) && document.activeElement.blur();
        $("sgf").reset();
        sgM("Imbucata!", 1);
        inviato("Proposta inviata");
        if (!sgCalmo())
          $("sgw").animate([{ filter: "none" }, { filter: "brightness(1.9)", offset: 0.25 }, { filter: "none" }], {
            duration: 1100,
            easing: "ease-out"
          });
        sgT = setTimeout(() => sgM(""), 4500);
        if (u === FOND) sgLeggi();
      }
    } catch (e) {
      console.warn("jerks sug", e);
      sgM("Non è partita. Riprova.");
    }
    sgO = false;
    $("sgb").disabled = false;
  };
  $("gdin").addEventListener("click", () => $("gin").click());
  $("sgg").addEventListener("click", () => $("gin").click());
  const sgEntra = u => {
    $("sge").hidden = true;
    $("sgb").hidden = false;
    $("sgr").hidden = !u || u.uid !== FOND;
    if (!u) $("sgi").innerHTML = "";
    else if (u.uid === FOND) sgLeggi();
    if (!u) return;
    let p = null;
    try {
      p = JSON.parse(sessionStorage.getItem(sgK));
      sessionStorage.removeItem(sgK);
    } catch (_) {}
    if (!Array.isArray(p)) return;
    if (!$("sga").value) $("sga").value = p[0];
    if (Date.now() - p[1] < 6e5) window.zapSug();
  };
  const sgN = x =>
    x
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, " ")
      .trim() || x;
  const sgLeggi = async () => {
    const L = $("sgi");
    try {
      const q = await getDocs(query(collection(db, "proposte"), orderBy("t", "desc"), limit(500)));
      if (!me || me.uid !== FOND) return;
      const M = new Map();
      q.docs.forEach(d => {
        const x = d.data(),
          k = sgN(x.a);
        if (!M.has(k)) M.set(k, { a: x.a, t: x.t, d: [], u: new Set() });
        const g = M.get(k);
        g.d.push(d.ref);
        g.u.add(x.u);
      });
      const G = [...M.values()].sort((a, b) => b.u.size - a.u.size);
      $("sgr").textContent = G.length ? "Leggi le proposte (" + G.length + ")" : "Leggi le proposte";
      L.innerHTML = G.length ? "" : '<p class="empty">Ancora nessuna proposta.</p>';
      G.forEach(g => {
        const r = document.createElement("div"),
          n = document.createElement("b"),
          p = document.createElement("p"),
          U = [...g.u];
        r.className = "sgx";
        n.textContent = g.a;
        const da = N =>
          (U.length > 1 ? U.length + " persone: " : "Da ") + N.join(", ") + (U.length > 3 ? " e altri" : "") + " · " + ago(g.t);
        p.textContent = ago(g.t);
        Promise.all(U.slice(0, 3).map(avOf)).then(P => {
          p.textContent = da(P.map(x => (x && x.n) || "Drop"));
        });
        r.append(n, p);
        const y = document.createElement("a");
        y.href = "https://www.youtube.com/results?search_query=" + encodeURIComponent(g.a);
        y.target = "_blank";
        y.rel = "noopener noreferrer";
        y.textContent = "Cerca su YouTube ›";
        r.appendChild(y);
        const x = document.createElement("button");
        x.type = "button";
        x.textContent = "Togli";
        x.addEventListener("click", async () => {
          if (x.dataset.s !== "1") {
            x.dataset.s = "1";
            x.textContent = "Tocca ancora per togliere";
            setTimeout(() => {
              if (x.dataset.s === "1") {
                x.dataset.s = "";
                x.textContent = "Togli";
              }
            }, 4000);
            return;
          }
          x.dataset.s = "2";
          x.disabled = true;
          try {
            await Promise.all(g.d.map(deleteDoc));
            sgLeggi();
          } catch (_) {
            x.disabled = false;
            x.dataset.s = "";
            x.textContent = "Riprova";
          }
        });
        r.appendChild(x);
        L.appendChild(r);
      });
    } catch (e) {
      console.warn("jerks sug", e);
      L.innerHTML = '<p class="empty">Non si leggono. Riprova tra poco.</p>';
    }
  };
  $("sgr").addEventListener("click", () => {
    $("sgl").hidden = false;
    sgLeggi();
  });
  // Proponiti a DRP (Luca, 29 dic 2026): "candidati/{utente_AAAA-MM-GG_1..3}" = {u,v,a,b,s,t}, v = id YouTube, a = artista, b = titolo, s 0 = da guardare, 1 = sì, 2 = no.
  // Il sì di FOND scrive anche "accettati/{v}" = {a,b,g,t}, che è pubblico e senza nomi di utenti: lo legge aggiorna/proposti.py, che mette il video nell'app da solo.
  // Com'è andata a finire sta in aggiorna/proposti.json = {v: [t, motivo]}, motivo vuoto = è entrato.
  const prK = "jerks-pro",
    prGen = ["Pop", "Rap", "Indie", "Rock", "Pop-Punk", "Cantautori", "Dance", "Indietano"];
  let prO = false;
  const prM = (t, ok) => {
      $("prm").textContent = t;
      $("prm").classList.toggle("ok", !!ok);
    },
    prEl = (tag, cls, txt) => {
      const e = document.createElement(tag);
      if (cls) e.className = cls;
      if (txt != null) e.textContent = txt;
      return e;
    },
    prEsiti = async () => {
      try {
        return await (await fetch("aggiorna/proposti.json?t=" + Date.now(), { cache: "no-store" })).json();
      } catch (_) {
        return {};
      }
    },
    prSec = x => (x.t && x.t.seconds) || 9e12,
    prSu = v => !!window.DRPX.byId(v),
    prStato = (x, E) =>
      x.s === 2
        ? "Stavolta no"
        : !x.s
          ? "La stiamo guardando"
          : prSu(x.v)
            ? "È su DRP"
            : E[x.v] && E[x.v][1]
              ? "Non è entrato: " + E[x.v][1]
              : "Accettato, sta entrando",
    prFoto = v => {
      const i = prEl("img");
      i.alt = "";
      i.loading = "lazy";
      i.src = `https://i.ytimg.com/vi/${v}/mqdefault.jpg`;
      return i;
    };
  /* IL FASCICOLO DI SKIZZO (schede.js): cosa c'è su di me, e lo leggo solo io. da = quando mi sono iscritto, fermo = l'ultima volta che Skizzo mi ha fermato.
     null = nessun account. Se il server non risponde dà errore: meglio non giudicare che giudicare a caso */
  window.zapFascicolo = async () => {
    await auth.authStateReady();
    const u = auth.currentUser;
    if (!u) return null;
    const [s, k] = await Promise.all([getDocFromServer(szR(u.uid)), cmLeggi("u", u.uid, 30)]),
      d = s.exists() ? s.data() : null;
    if (cmS === null) await cmSincro();
    return {
      nome: (prof && prof.n) || "Tu",
      capo: u.uid === FOND,
      ora: cmOra(),
      da: Date.parse(u.metadata.creationTime),
      fermo: d && d.t ? d.t.toMillis() : 0,
      commenti: k && k.length
    };
  };
  /* quante partite di Drop the silence: solo per l'account di DRP (firestore.rules) */
  window.zapSilence = async () => {
    if (!me || me.uid !== FOND) return null;
    const x = await getDoc(doc(db, "silence", "tot"));
    return x.exists() ? x.data() : null;
  };
  window.zapPro = {
    manda: async o => {
      if (prO) return;
      if (!me) {
        try {
          sessionStorage.setItem(prK, JSON.stringify([o, Date.now()]));
        } catch (_) {}
        $("prs").hidden = true;
        $("pre").hidden = false;
        prM("");
        return;
      }
      const no = szFermo() || (window.PULITO.guarda(o.a + " | " + o.b, 0) && window.PULITO.no(o.a + " | " + o.b, 0));
      if (no) return void prM(no);
      prO = true;
      $("prs").disabled = true;
      prM("Mando…");
      const u = me.uid;
      let esito = "";
      try {
        const mie = await getDocs(query(collection(db, "candidati"), where("u", "==", u), limit(200)));
        if (mie.docs.some(d => d.data().v === o.v)) prM("Questo video ce l'hai già mandato.");
        else {
          const g = new Date().toISOString().slice(0, 10),
            presi = new Set(mie.docs.map(d => d.id)),
            id = [1, 2, 3].map(i => u + "_" + g + "_" + i).find(i => !presi.has(i));
          if (!id) prM("Per oggi basta così. Torna domani.");
          else {
            await setDoc(doc(db, "candidati", id), { u, v: o.v, a: o.a, b: o.b, s: 0, t: serverTimestamp() });
            esito = "ok";
            prM("Ricevuto! Ora tocca a noi.", 1);
            inviato("Video inviato");
            prMie();
            if (u === FOND) prLeggi();
          }
        }
      } catch (e) {
        console.warn("jerks pro", e);
        prM("Non è partito. Riprova.");
      }
      prO = false;
      $("prs").disabled = false;
      return esito;
    }
  };
  $("prg").addEventListener("click", () => $("gin").click());
  // Sotto al modulo: com'è messo quello che hai mandato
  const prMie = async () => {
    const u = me && me.uid;
    if (!u) return;
    try {
      const q = await getDocs(query(collection(db, "candidati"), where("u", "==", u), limit(200))),
        L = q.docs.map(d => d.data()).sort((a, b) => prSec(b) - prSec(a)),
        E = L.some(x => x.s === 1 && !prSu(x.v)) ? await prEsiti() : {};
      if (!me || me.uid !== u) return;
      $("pri").replaceChildren(
        ...L.slice(0, 3).map(x => {
          const r = prEl("div", "prx"),
            t = prEl("div");
          t.append(prEl("b", "", x.b), prEl("span", x.s === 1 && prSu(x.v) ? "si" : "", prStato(x, E)));
          r.append(prFoto(x.v), t);
          return r;
        })
      );
    } catch (e) {
      console.warn("jerks pro", e);
    }
  };
  // Solo FOND: guarda, corregge nome e titolo, sceglie il genere e decide
  const prLeggi = async () => {
    const Z = $("prz");
    try {
      const [q, E] = await Promise.all([getDocs(query(collection(db, "candidati"), orderBy("t", "desc"), limit(300))), prEsiti()]);
      if (!me || me.uid !== FOND) return;
      const L = q.docs.map(d => ({ ref: d.ref, ...d.data() })),
        N = L.filter(x => !x.s),
        F = L.filter(x => x.s).slice(0, 30);
      $("prq").textContent = "Guarda chi si propone" + (N.length ? " (" + N.length + ")" : "");
      Z.replaceChildren(...(N.length ? N.map(prCarta) : [prEl("p", "empty", "Nessuno da guardare.")]));
      if (F.length) Z.append(prEl("h3", "", "Già decisi"));
      F.forEach(x => {
        const r = prEl("div", "prx"),
          t = prEl("div");
        t.append(
          prEl("b", "", x.a + " - " + x.b),
          prEl("span", x.s === 1 && prSu(x.v) ? "si" : "", x.s === 2 ? "Hai detto no" : prStato(x, E))
        );
        r.append(prFoto(x.v), t);
        Z.append(r);
      });
    } catch (e) {
      console.warn("jerks pro", e);
      Z.replaceChildren(prEl("p", "empty", "Non si leggono. Riprova tra poco."));
    }
  };
  const prCarta = x => {
    const r = prEl("div", "pry"),
      f = prEl("button", "prp"),
      a = prEl("input"),
      b = prEl("input"),
      g = prEl("select"),
      chi = prEl("p", "", ago(x.t)),
      m = prEl("p", "prer"),
      si = prEl("button", "btn", "Mettilo su DRP"),
      no = prEl("button", "btn k", "No"),
      due = prEl("div", "prdue");
    f.type = si.type = no.type = "button";
    f.setAttribute("aria-label", "Guarda il video");
    f.append(prFoto(x.v));
    f.addEventListener("click", () => {
      const i = prEl("iframe", "prp");
      i.src = `https://www.youtube-nocookie.com/embed/${x.v}?autoplay=1&playsinline=1`;
      i.allow = "autoplay; encrypted-media; fullscreen";
      i.title = "Video";
      f.replaceWith(i);
    });
    a.value = x.a;
    b.value = x.b;
    a.maxLength = 60;
    b.maxLength = 80;
    a.setAttribute("aria-label", "Artista");
    b.setAttribute("aria-label", "Titolo");
    g.setAttribute("aria-label", "Genere");
    g.append(new Option("Scegli il genere", ""), ...prGen.map(k => new Option({ Indietano: "Lava Music", "Pop-Punk": "Punk" }[k] || k, k)));
    avOf(x.u).then(p => {
      chi.textContent = "Da " + ((p && p.n) || "Drop") + " · " + ago(x.t);
    });
    const decidi = async s => {
      const A = a.value.trim().replace(/\s+/g, " "),
        B = b.value.trim().replace(/\s+/g, " ");
      if (s === 1 && (A.length < 2 || !B)) return (m.textContent = "Servono nome e titolo.");
      if (s === 1 && !g.value) {
        m.textContent = "Scegli prima il genere.";
        return g.focus();
      }
      si.disabled = no.disabled = true;
      m.textContent = "";
      try {
        const w = writeBatch(db);
        w.update(x.ref, { s });
        if (s === 1) w.set(doc(db, "accettati", x.v), { a: A, b: B, g: g.value, t: serverTimestamp() });
        await w.commit();
        prLeggi();
        prMie();
      } catch (e) {
        console.warn("jerks pro", e);
        m.textContent = "Non è andata. Riprova.";
        si.disabled = no.disabled = false;
      }
    };
    si.addEventListener("click", () => decidi(1));
    no.addEventListener("click", () => decidi(2));
    due.append(si, no);
    r.append(f, a, b, g, chi, m, due);
    return r;
  };
  // Chiusa la finestra, il video che si stava guardando si ferma
  new MutationObserver(() => {
    if ($("prw").hidden) for (const i of $("prz").querySelectorAll("iframe")) i.remove();
  }).observe($("prw"), { attributes: true, attributeFilter: ["hidden"] });
  $("prq").addEventListener("click", () => {
    $("prw").hidden = false;
    prLeggi();
  });
  const prEntra = u => {
    $("pre").hidden = true;
    $("prs").hidden = false;
    $("prq").hidden = !u || u.uid !== FOND;
    $("pri").replaceChildren();
    if (!u) {
      $("prz").replaceChildren();
      $("prw").hidden = true;
      return;
    }
    prMie();
    if (u.uid === FOND) prLeggi();
    let p = null;
    try {
      p = JSON.parse(sessionStorage.getItem(prK));
      sessionStorage.removeItem(prK);
    } catch (_) {}
    if (!Array.isArray(p) || Date.now() - p[1] > 6e5) return;
    window.zapPro.manda(p[0]).then(ok => {
      if (ok === "ok") window.zapProVuoto();
    });
  };
  // Drop Magazine, "Invia il tuo articolo": "articoli/{utente_AAAA-MM-GG_1..3}" = {u,n,v,p,z,c,a,i,x,s,t}. s 0 = in redazione, 1 = online (lo mette solo FOND). Quelli online li legge chiunque, gli altri solo chi li ha scritti e FOND. Se le regole Firestore non ci sono ancora, non si vede niente e l'invio dice di riprovare.
  let arT = 0;
  const arL = q =>
      q.docs.map(d => ({ id: d.id, ...d.data() })).sort((a, b) => ((b.t && b.t.seconds) || 9e12) - ((a.t && a.t.seconds) || 9e12)),
    arV = p =>
      p.then(
        () => true,
        e => {
          console.warn("jerks art", e);
          return false;
        }
      ),
    arQ = async (...w) => {
      try {
        return arL(await getDocs(query(collection(db, "articoli"), ...w, limit(200))));
      } catch (e) {
        console.warn("jerks art", e);
        return null;
      }
    };
  window.zapArt = {
    io: () => !!me,
    capo: () => !!me && me.uid === FOND,
    leggi: async forza => {
      if (!forza && Date.now() - arT < 3e5) return;
      arT = Date.now();
      const L = await arQ(where("s", "==", 1));
      if (L) window.DRPM && window.DRPM.scritti(L);
      else arT = 0;
    },
    miei: () => arQ(where("u", "==", me.uid)),
    tutti: () => arQ(),
    pubblica: id => arV(updateDoc(doc(db, "articoli", id), { s: 1 })),
    togli: id => arV(deleteDoc(doc(db, "articoli", id))),
    // quanto è attivo chi partecipa a un contest: Gold Drop messi e droppati della settimana (li legge già chi ha fatto l'accesso)
    attivo: async u => {
      try {
        const [G, p] = await Promise.all([getDocs(query(collection(db, "gold"), where("u", "==", u))), avOf(u)]);
        return { g: G.docs.reduce((n, d) => n + d.data().v.length, 0), d: ((p && p.dr) || []).filter(x => String(x)[10] === ":").length };
      } catch (_) {
        return null;
      }
    },
    invia: async (o, detto = "Articolo inviato") => {
      const u = me.uid,
        g = new Date().toISOString().slice(0, 10),
        no = await schizzo([o.a, o.i, o.x]);
      if (no) return no;
      try {
        const n = ((await avOf(u)) || {}).n || (prof && prof.n);
        if (!n) return "Prima scegli il tuo nickname nel Diary.";
        for (let i = 1; i < 4; i++) {
          const d = doc(db, "articoli", u + "_" + g + "_" + i);
          if ((await getDoc(d)).exists()) continue;
          await setDoc(d, {
            u,
            n,
            v: o.v,
            p: Math.round(o.p),
            z: Math.round(o.z),
            c: o.c,
            a: o.a,
            i: o.i,
            x: o.x,
            s: 0,
            t: serverTimestamp()
          });
          inviato(detto);
          return "ok";
        }
        return "Per oggi basta così. Torna domani.";
      } catch (e) {
        console.warn("jerks art", e);
        return "Non è partito. Riprova.";
      }
    }
  };
  if (location.hash.startsWith("#magazine")) window.zapArt.leggi();
  // "I vostri concerti" (Luca, 29 dic 2026): "vostri/{utente_giorno_artista}" = {u,a,s,g,c,l,t} e, se è una recensione, anche {n nickname, v voti, r testo}.
  // C'è solo quello che uno ha scelto di mostrare; il resto rimane in "memoria". Se le regole Firestore non ci sono ancora non si vede niente.
  let voU = null,
    voM = null;
  const voCol = collection(db, "vostri"),
    voL = q => q.docs.map(d => ({ id: d.id, ...d.data() })),
    voEntra = u => {
      if (voU) voU();
      voU = voM = null;
      window.DRPV && window.DRPV.entrato(!!u, null);
      if (!u) return;
      voU = onSnapshot(
        query(voCol, where("u", "==", u.uid), limit(300)),
        s => {
          if (me !== u) return;
          const primo = !voM;
          voM = new Map(voL(s).map(d => [d.id, d]));
          window.DRPV && window.DRPV.entrato(true, voM, primo);
        },
        e => console.warn("jerks vostri", e)
      );
    };
  window.zapVos = {
    io: () => (me ? me.uid : ""),
    capo: () => !!me && me.uid === FOND,
    miei: () => voM,
    bloccato: u => soB.has(u),
    leggi: async (s, n) => {
      try {
        return voL(await getDocs(s ? query(voCol, where("s", "==", s), limit(300)) : query(voCol, orderBy("t", "desc"), limit(n))))
          .filter(d => ![d.a, d.r, d.c, d.l].some(x => x && window.PULITO.guarda(x)))
          .map(puP);
      } catch (e) {
        console.warn("jerks vostri", e);
        return null;
      }
    },
    metti: async d => {
      const u = me && me.uid;
      if (!u) return "Entra col tuo account.";
      const no = await schizzo([d.a, d.r, d.c, d.l], false, d.r, d.a);
      if (no) return no;
      const id = u + "_" + d.g + "_" + d.s,
        c = voM && voM.get(id),
        o = { u, a: d.a, s: d.s, g: d.g, /* chi corregge non torna in cima */ t: c && c.t && !c.v === !d.v ? c.t : serverTimestamp() };
      if (d.c) o.c = d.c;
      if (d.l) o.l = d.l;
      try {
        if (d.v) {
          /* il nickname si rilegge: la regola vuole quello salvato adesso */ const p = await getDoc(doc(db, "profiles", u));
          o.n = p.exists() && p.data().n;
          if (!o.n) return "Prima scegli il tuo nickname nel Diary.";
          o.v = d.v;
          if (d.r) o.r = d.r;
        }
        await setDoc(doc(db, "vostri", id), o);
        inviato(d.v ? "Recensione inviata" : "Concerto condiviso");
        return "ok";
      } catch (e) {
        console.warn("jerks vostri", e);
        return "Non è partito. Riprova.";
      }
    },
    togli: id => arV(deleteDoc(doc(db, "vostri", id))),
    segnala: id => arV(addDoc(collection(db, "reports"), { u: id, by: me.uid, t: serverTimestamp() })).then(segnalata),
    apri: async u => {
      const p = await avOf(u);
      if (p) openPub(u, p, 0);
    }
  };
  /* cambia il nickname: si aggiorna anche sulle recensioni già mostrate */ const voNick = n =>
    voM && voM.forEach((d, id) => d.v && d.n !== n && updateDoc(doc(db, "vostri", id), { n }).catch(e => console.warn("jerks vostri", e)));
  // Seguirsi: chi vuole seguire manda una richiesta, l'altro accetta o rifiuta. "follow/{chi_segue}_{seguito}" = {f,o,s,t}, s 0 = in attesa, 1 = accettata. Il legame vale nei due sensi (Luca, 28 dic 2026: "biunivoca"): basta una riga accettata, in una direzione qualsiasi, e i due si seguono a vicenda. Se si sono chiesti a vicenda, è come accettato. "blocchi/{chi_blocca}_{bloccato}" = {u,b,t}, lo vede solo chi blocca.
  // Se le regole Firestore non ci sono ancora la prima lettura fallisce e di tutto questo non si vede niente.
  const soF = new Map(),
    soD = new Map(),
    soB = new Map(),
    SOMAX = 500;
  let soOn = false,
    soU = [],
    soM = "",
    soN = 0,
    geM = "cerca",
    geN = 0,
    geT = 0;
  const soId = (a, b) => doc(db, "follow", a + "_" + b),
    soBl = b => doc(db, "blocchi", me.uid + "_" + b);
  const soVia = () => {
    soU.forEach(f => f());
    soU = [];
    [soF, soD, soB].forEach(m => m.clear());
    soOn = false;
    soG = [];
    siL = [];
    siK = "";
    $("gente").hidden = $("scs").hidden = $("dona").hidden = true;
    scVia();
    window.zapOro.doni([]);
    soDraw();
  };
  /* SCAMBI DI CARTE (Luca, 31 dic 2026: "in base a come fanno gli scambi in NBA... sempre bilanciati"). "scambi/{chi propone}_{chi riceve}" = {a, b, d: carte che a dà, r: carte che chiede, s: 0 in attesa 1 fatto 2 no, t, q}.
     "carte/{utente}" = il registro, vedi REG in app.js. Accettare sposta le carte dei due insieme, o niente: il conto lo rifà Firestore (firestore.rules). Il tavolo è scambi.js. L'account di DRP non scambia: lui dona. */
  let scPub = null,
    scOk = false /* le regole nuove ci sono */,
    scU = [];
  const scM = { a: new Map(), b: new Map() },
    SCT = 3 * 864e5,
    scRif = x => doc(db, "scambi", x.a + "_" + x.b),
    scViva = x => x.s === 0 && Date.now() - soSec(x.t) < SCT;
  const scVia = () => {
    scU.forEach(f => f());
    scU = [];
    scM.a.clear();
    scM.b.clear();
    scOk = false;
    clearTimeout(scBT);
    scDraw();
  };
  /* Carte base e Fusioni: si prendono senza limite, quindi nel registro ce le mette l'app. Solo quelle che esistono ("pubblico/basi", lo scrive GitHub) */
  let scBT = 0,
    scBL = null;
  const scBasi = async () => {
    const u = me;
    if (!scOk || !u || u.uid === FOND) return;
    try {
      const { n, rip } = await window.zapOro.scNuove();
      if (me !== u || !Object.keys(n).length) return;
      if (!scBL || !scBL.size) scBL = new Set(((await getDoc(doc(db, "pubblico", "basi"))).data() || {}).n || []);
      const K = Object.keys(n).filter(k => scBL.has(k));
      if (!K.length || me !== u) return;
      await runTransaction(db, async T => {
        const r = doc(db, "carte", u.uid),
          s = await T.get(r),
          d = s.data() || {},
          c = { ...d.c },
          h = { ...d.h },
          t = serverTimestamp();
        let q = 0;
        K.forEach(k => {
          if (c[k] || (h[k] && !rip[k])) return;
          c[k] = n[k];
          h[k] = Date.now();
          q++;
        });
        if (q) s.exists() ? T.update(r, { c, h, t }) : T.set(r, { c, h, t });
      });
      window.zapOro.scFatte(rip);
    } catch (e) {
      console.warn("jerks scambi", e);
    }
  };
  window.zapScBasi = () => {
    clearTimeout(scBT);
    scBT = setTimeout(scBasi, 1500);
  };
  const scEntra = u => {
    if (u.uid === FOND) return;
    const vivo = f => s => me && me.uid === u.uid && f(s),
      no = e => console.warn("jerks scambi", e);
    scU.push(
      onSnapshot(
        doc(db, "carte", u.uid),
        vivo(s => {
          scOk = true;
          window.zapOro.registro(s.exists() ? s.data() : null);
          window.zapScBasi();
          if ($("pub").classList.contains("on")) soPub();
        }),
        no
      ),
      ...["a", "b"].map(k =>
        onSnapshot(
          query(collection(db, "scambi"), where(k, "==", u.uid), limit(100)),
          vivo(s => {
            scM[k].clear();
            s.docs.forEach(d => scM[k].set(d.id, d.data()));
            scDraw();
          }),
          no
        )
      )
    );
  };
  const scApri = async (fa, ...x) => {
    try {
      (await window.zapOro.scambi())[fa](...x);
    } catch (e) {
      console.warn("jerks scambi", e);
    }
  };
  /* IL TASTO NELL'ALBUM (Luca, 1 gen 2027: "quando entri in album, in alto a destra metti... scambia carte"). Le proposte aperte, poi gli amici. Chi non è entrato entra, chi non ha amici li cerca; l'account di DRP, che non scambia, apre il profilo */
  const scT = (testo, si, f) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "sos" + (si ? " si" : "");
    b.textContent = testo;
    b.addEventListener("click", f);
    return b;
  };
  const scChi = async () => {
    if (!me) return $("gin").click();
    const capo = me.uid === FOND,
      io = ++scCh;
    $("scsl").innerHTML = '<p class="empty">Un attimo…</p>';
    $("scs").hidden = false;
    const L = await soProf([...new Set([...soF.keys(), ...soD.keys()])].filter(i => soAmico(i) && i !== FOND).slice(0, 60));
    if (io !== scCh || $("scs").hidden) return;
    const A = L.map(([i, p]) =>
        soRiga(
          i,
          p,
          ...(capo
            ? []
            : [
                scT("Scambia", 1, () => {
                  $("scs").hidden = true;
                  scApri("nuovo", i, p.n || "Drop");
                })
              ])
        )
      ),
      P = [...scM.b.values()].filter(x => scViva(x) && !soB.has(x.a)).length;
    $("scsl").replaceChildren(...A);
    if (P) {
      const b = scT(P > 1 ? P + " proposte per te" : "Una proposta per te", 1, () => {
        $("scs").hidden = true;
        location.hash = "#diary/te";
        setTimeout(() => $("sca").scrollIntoView({ block: "center" }), 500);
      });
      b.classList.add("scpr");
      $("scsl").prepend(b);
    }
    if (!A.length) {
      const b = scT("Trova gente", 1, () => {
        $("scs").hidden = true;
        geApri("cerca");
      });
      $("scsl").insertAdjacentHTML("beforeend", '<p class="empty">Si scambia tra amici.</p>');
      $("scsl").append(b);
    }
  };
  $("alsc").addEventListener("click", scChi);
  /* il nome di uno apre il suo Diary: il foglio si toglie */
  $("scsl").addEventListener("click", e => e.target.closest(".sop") && ($("scs").hidden = true));
  /* nel Diary: le proposte ricevute, quelle fatte e com'è andata */
  let scG = 0,
    scCh = 0;
  const scDraw = async () => {
    const io = ++scG,
      R = [...scM.b.values()].filter(x => scViva(x) && !soB.has(x.a)),
      M = [...scM.a.values()];
    scN = R.length;
    sobDraw();
    const L = await Promise.all([...R.map(async x => [x, 0, await avOf(x.a)]), ...M.map(async x => [x, 1, await avOf(x.b)])]);
    if (io !== scG) return;
    $("scal").replaceChildren(
      ...L.filter(([, , p]) => p).map(([x, mia, p]) => {
        const n = p.n || "Drop",
          via = () => deleteDoc(scRif(x)).catch(e => console.warn("jerks scambi", e)),
          r = soRiga(
            mia ? x.b : x.a,
            p,
            !mia
              ? scT("Guarda", 1, () => scApri("guarda", x, n, false))
              : scViva(x)
                ? scT("Guarda", 0, () => scApri("guarda", x, n, true))
                : scT("Ok", 0, via)
          );
        r.querySelector(".sot span").textContent = !mia
          ? "Ti propone uno scambio"
          : x.s === 1
            ? "Ha accettato: scambio fatto"
            : x.s === 2
              ? "Ha detto di no"
              : scViva(x)
                ? "Non ha ancora risposto"
                : "Proposta scaduta";
        return r;
      })
    );
    $("sca").hidden = !$("scal").children.length;
  };
  const scFermo = e => e && e.code === "permission-denied";
  window.DRPSCD = {
    io: () => (me ? me.uid : ""),
    registro: async u => {
      const s = await getDocFromServer(doc(db, "carte", u));
      return s.exists() ? s.data() : { c: {} };
    },
    gocce: async () => {
      const s = await getDocFromServer(doc(db, "pubblico", "gocce"));
      return (s.exists() && s.data().g) || {};
    },
    /* tornano "" se è andata, o la frase da mostrare */
    proponi: async (b, d, r) => {
      const x = { a: me.uid, b, d, r, s: 0, t: serverTimestamp() };
      try {
        const s = await getDocFromServer(scRif({ a: b, b: me.uid }));
        if (s.exists() && scViva(s.data())) return "Ti ha già proposto uno scambio: rispondi prima a quello, è nel tuo Diary.";
        await setDoc(scRif(x), x);
      } catch (e) {
        if (scFermo(e)) return "Non si può proporre questo scambio. Chiudi e riprova.";
        throw e;
      }
      inviato("Scambio proposto");
      return "";
    },
    accetta: async x => {
      const cambiato = "Le carte o le gocce sono cambiate: questo scambio non si può più fare.";
      try {
        const m = await runTransaction(db, async T => {
          const [s, A, B] = await Promise.all([T.get(scRif(x)), T.get(doc(db, "carte", x.a)), T.get(doc(db, "carte", x.b))]),
            v = s.exists() && s.data();
          if (!v || v.s || v.d.join() !== x.d.join() || v.r.join() !== x.r.join()) return "Questa proposta non c'è più.";
          if (!scViva(v)) return "La proposta è scaduta.";
          const a = { ...((A.data() || {}).c || {}) },
            b = { ...((B.data() || {}).c || {}) };
          if (v.d.some(k => !a[k] || b[k]) || v.r.some(k => !b[k] || a[k])) return cambiato;
          const passa = (L, da, verso) =>
            L.forEach(k => {
              verso[k] = da[k];
              delete da[k];
            });
          passa(v.d, a, b);
          passa(v.r, b, a);
          const t = serverTimestamp(),
            id = x.a + "_" + x.b;
          T.update(scRif(x), { s: 1, q: t });
          T.update(A.ref, { c: a, x: id, t });
          T.update(B.ref, { c: b, x: id, t });
          return "";
        });
        if (m) return m;
      } catch (e) {
        if (scFermo(e)) return cambiato;
        throw e;
      }
      navigator.vibrate && navigator.vibrate([20, 60, 60]);
      inviato("Scambio fatto");
      return "";
    },
    rifiuta: async x => (await updateDoc(scRif(x), { s: 2, q: serverTimestamp() }), ""),
    via: async x => (await deleteDoc(scRif(x)), "")
  };
  /* La carta in regalo per il 2027 (Luca, 31 dic 2026): "regali/{utente}" = {i: ""} è il biglietto di chi si è iscritto prima di mezzanotte (aggiorna/regalo.py). Si usa una volta sola, insieme alla carta in "doni": lo controllano le regole Firestore. Dal 1° al 6 gennaio, ora italiana */
  const RGDA = 1798758000000,
    RGA = 1799276400000;
  let rgT = 0,
    rgN = 0;
  const rgEntra = u => {
    clearTimeout(rgT);
    rgN = 0;
    window.zapOro.regalo.via();
    if (u && u.uid !== FOND) rgVai(u);
  };
  const rgVai = async u => {
    clearTimeout(rgT);
    const ora = window.zapOro.regalo.ora();
    if (me !== u || rgN < 0 || ora >= RGA) return;
    /* app aperta a mezzanotte: qualche secondo a caso, così non bussano tutti insieme */
    if (ora < RGDA) return void (rgT = RGDA - ora < 864e5 ? setTimeout(() => rgVai(u), RGDA - ora + 2000 + Math.random() * 6000) : 0);
    try {
      const r = doc(db, "regali", u.uid),
        x = await getDoc(r);
      if (me !== u) return;
      /* il biglietto di chi si è iscritto all'ultimo arriva pochi minuti dopo mezzanotte */
      if (!x.exists()) return void (rgT = ora < RGDA + 36e5 && ++rgN < 8 ? setTimeout(() => rgVai(u), 24e4) : 0);
      rgN = -1;
      if (x.data().i) return;
      window.zapOro.regalo.apri(async c => {
        /* in una transazione: senza rete si ferma subito, e non lascia in giro mezza carta */
        const gia = await Promise.race([
          runTransaction(db, async b => {
            const y = (await b.get(r)).data().i;
            if (y) return y;
            b.update(r, { i: c.i, t: serverTimestamp() });
            b.set(doc(db, "doni", u.uid + "_" + c.i), { u: u.uid, a: c.a, i: c.i, t: serverTimestamp() });
          }),
          new Promise((_, no) => setTimeout(() => no(Error("rete")), 15e3))
        ]);
        if (gia && gia !== c.i) return "La tua carta l'hai già scelta da un altro telefono.";
        scout();
        return "";
      });
    } catch (e) {
      console.warn("jerks regalo", e);
    }
  };
  /* il telefono addormentato a mezzanotte non fa partire il conto: si riguarda quando si torna sull'app */
  document.addEventListener("visibilitychange", () => !document.hidden && me && me.uid !== FOND && rgN >= 0 && rgVai(me));
  const soEntra = u => {
    soVia();
    if (!u) return void window.zapOro.registro(null);
    scEntra(u);
    const P = new Set(),
      ascolta = (M, col, mio, altro) =>
        soU.push(
          onSnapshot(
            query(collection(db, col), where(mio, "==", u.uid), limit(SOMAX)),
            s => {
              if (!me || me.uid !== u.uid) return;
              M.clear();
              s.docs.forEach(d => {
                const x = d.data();
                M.set(x[altro], x);
              });
              P.add(M);
              if (M === soB && window.DRPC) {
                window.DRPC.blocchi();
                cmRic();
              }
              if (P.size === 3) {
                soOn = true;
                soDraw();
              }
            },
            e => console.warn("jerks segui", e)
          )
        );
    let doVis = null;
    soU.push(
      onSnapshot(
        query(collection(db, "doni"), where("u", "==", u.uid)),
        s => {
          if (!me || me.uid !== u.uid) return;
          window.zapOro.doni(s.docs.map(d => d.data()));
          /* carta arrivata o tolta ad app aperta: Gold Top si rifà subito */
          if (doVis !== null && doVis !== s.size) scout();
          doVis = s.size;
        },
        e => console.warn("jerks doni", e)
      )
    );
    ascolta(soF, "follow", "f", "o");
    ascolta(soD, "follow", "o", "f");
    ascolta(soB, "blocchi", "u", "b");
  };
  const soAmico = id => {
      const a = soF.get(id),
        b = soD.get(id);
      return !soB.has(id) && !!((a && a.s) || (b && b.s) || (a && b));
    },
    soChiede = id => !soB.has(id) && !soF.has(id) && soD.has(id) && !soD.get(id).s;
  const soLeva = (b, id) => {
    if (soF.has(id)) b.delete(soId(me.uid, id));
    if (soD.has(id)) b.delete(soId(id, me.uid));
    return b;
  };
  const soFa = {
    segui: id => setDoc(soId(me.uid, id), { f: me.uid, o: id, s: 0, t: serverTimestamp() }),
    smetti: id => soLeva(writeBatch(db), id).commit(),
    accetta: id => updateDoc(soId(id, me.uid), { s: 1 }),
    /* avDi("io"): il servizio degli avvisi tiene nota di chi ho bloccato */ sblocca: id => deleteDoc(soBl(id)).then(() => void avDi("io")),
    blocca: id => {
      const b = writeBatch(db);
      b.set(soBl(id), { u: me.uid, b: id, t: serverTimestamp() });
      return soLeva(b, id)
        .commit()
        .then(() => void avDi("io"));
    }
  };
  // Un tasto. Con "chiedi" serve un secondo tocco entro 4 secondi.
  const soTasto = (testo, fa, id, si, chiedi) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "sos" + (si ? " si" : "");
    b.textContent = testo;
    soTocca(b, fa, id, chiedi);
    return b;
  };
  const soTocca = (b, fa, id, chiedi) => {
    const testo = b.textContent;
    let t = 0;
    b.onclick = async () => {
      if (!me || !soOn) return;
      if (chiedi && !t) {
        b.textContent = chiedi;
        t = setTimeout(() => {
          t = 0;
          b.textContent = testo;
        }, 4000);
        return;
      }
      clearTimeout(t);
      t = 0;
      b.disabled = true;
      soM = "";
      try {
        if (fa === "segui" && soF.size >= SOMAX) throw 0;
        await soFa[fa](id);
        if (fa === "segui") inviato("Richiesta inviata");
        if (fa === "accetta") inviato("Richiesta accettata");
        if (fa === "segui") avDi("nuova", { id: me.uid + "_" + id });
        if (fa === "accetta") avDi("nuova", { id: id + "_" + me.uid });
      } catch (e) {
        console.warn("jerks segui", fa, e);
        soM = "Non è andata. Riprova.";
        b.textContent = "Riprova";
        if (pick === id) soPub();
      }
      b.disabled = false;
    };
  };
  const soStato = id => {
    if (soB.has(id)) return soTasto("Sblocca", "sblocca", id);
    return soAmico(id)
      ? soTasto("Vi seguite", "smetti", id, 0, "Smettete di seguirvi?")
      : soD.has(id)
        ? soTasto("Accetta", "accetta", id, 1)
        : !soF.has(id)
          ? soTasto("Segui", "segui", id, 1)
          : soTasto("Richiesta inviata", "smetti", id, 0, "Annulla richiesta?");
  };
  const soPub = () => {
    const D = $("psg"),
      id = pick,
      ok = !!(me && soOn && id && id !== me.uid);
    const x = [ok, id, scOk, soB.has(id), (soF.get(id) || {}).s, (soD.get(id) || {}).s, soM].join();
    /* stesso stato: non si ridisegna, così non si perde un tocco a metà */ if (D.dataset.s === x && !soM) return;
    D.dataset.s = x;
    D.hidden = !ok;
    $("pbl").hidden = !ok || soB.has(id);
    D.innerHTML = "";
    if (!ok) return;
    const p = document.createElement("p"),
      d = soChiede(id);
    D.appendChild(soStato(id));
    if (d) D.appendChild(soTasto("Rifiuta", "smetti", id));
    if (me.uid === FOND && soAmico(id)) {
      const g = document.createElement("button");
      g.type = "button";
      g.className = "sos dono";
      g.textContent = "Dona una carta";
      g.addEventListener("click", () => {
        doAm = [];
        doCarte(id, $("pname").textContent);
      });
      D.appendChild(g);
    }
    if (scOk && me.uid !== FOND && id !== FOND && soAmico(id)) {
      const g = document.createElement("button");
      g.type = "button";
      g.className = "sos";
      g.textContent = "Scambia carte";
      g.addEventListener("click", () => scApri("nuovo", id, $("pname").textContent));
      D.appendChild(g);
    }
    p.setAttribute("role", "status");
    p.textContent = soM || (soB.has(id) ? "Non può più chiederti di seguirti." : d ? "Vuole seguirti" : "");
    D[d ? "prepend" : "append"](p);
    p.style.width = d ? "100%" : "";
    $("pbl").textContent = "Blocca";
    soTocca($("pbl"), "blocca", id, "Blocca davvero?");
  };
  const soApri = (id, p) => {
    $("gente").hidden = true;
    openPub(id, p, 0);
    getDoc(doc(db, "board", "all", "z", id))
      .then(s => {
        if (s.exists() && pick === id) $("pch").textContent = pad(s.data().ws);
      })
      .catch(() => {});
  };
  const soDrop = p => {
      const w = window.zapOro.sett() + ":";
      return new Set((Array.isArray(p.dr) ? p.dr : []).filter(d => String(d).startsWith(w))).size;
    },
    soDt = k => (k ? k + (k === 1 ? " droppato" : " droppati") : "");
  const soRiga = (id, p, ...T) => {
    const r = document.createElement("div"),
      b = document.createElement("button"),
      a = document.createElement("div"),
      c = document.createElement("div"),
      n = document.createElement("b"),
      s = document.createElement("span");
    r.className = "sor";
    b.type = "button";
    b.className = "sop";
    a.className = "soa";
    c.className = "sot";
    face(a, p.a, p.n);
    n.textContent = p.n || "Drop";
    s.textContent = soDt(soDrop(p)) || p.m || "";
    c.append(n, s);
    b.append(a, c);
    b.addEventListener("click", () => soApri(id, p));
    r.append(b, ...T);
    return r;
  };
  const soProf = async I => (await Promise.all(I.map(async i => [i, await avOf(i)]))).filter(x => x[1]);
  const soSec = t => (t && t.toMillis ? t.toMillis() : Date.now()),
    soLista = f => {
      const T = i => Math.max(...[soF, soD].filter(M => M.has(i)).map(M => soSec(M.get(i).t)));
      return [...new Set([...soF.keys(), ...soD.keys()])].filter(f).sort((a, b) => T(b) - T(a));
    };
  const soDraw = async () => {
    const n = ++soN,
      R = soLista(soChiede),
      S = soLista(soAmico);
    $("sow").hidden = !soOn;
    if (!soOn) window.zapAmici(null);
    sobR = R.length;
    sobDraw();
    if (!R.length) $("sor").hidden = true;
    $("sov").hidden = !soB.size;
    $("dog").hidden = !me || me.uid !== FOND || !S.length;
    if ($("pub").classList.contains("on")) soPub();
    if (!$("gente").hidden) geDraw();
    if (!soOn) return;
    const [r, s] = await Promise.all([soProf(R.slice(0, 20)), soProf(S.slice(0, 60))]);
    if (n !== soN) return;
    $("sorl").replaceChildren(...r.map(([i, p]) => soRiga(i, p, soTasto("Accetta", "accetta", i, 1), soTasto("Rifiuta", "smetti", i))));
    $("sor").hidden = !r.length;
    const L = s.map(([i, p]) => ({ i, p, k: soDrop(p) })).sort((a, b) => b.k - a.k);
    $("sol").replaceChildren(
      ...L.map(({ i, p, k }) => {
        const b = riga(i, p, k, soDt(k), 0, () => soApri(i, p));
        if (!k) b.querySelector(".rk").remove();
        return b;
      })
    );
    window.zapAmici(L.map(({ i, p }) => ({ id: i, p })));
    if (!L.length) $("sol").innerHTML = '<p class="empty">Trova i tuoi amici e guarda cosa droppano.</p>';
  };
  // Chi riapre il Diary dopo qualche minuto vede i drop di adesso, non quelli di quando è entrato.
  let soQ = Date.now();
  window.zapAmiciRileggi = () => {
    if (!me || !soOn || Date.now() - soQ < 3e5) return;
    soQ = Date.now();
    [...soF.keys(), ...soD.keys()].forEach(i => delete avc[i]);
    soDraw();
  };
  // "Chi ti somiglia" (Luca, 29 dic 2026): chi ha almeno un artista preferito in comune con te, dal più affine. I conti li fa affinita.js.
  // Si legge solo col Diary aperto, e di nuovo quando cambiano i tuoi artisti o dopo dieci minuti: al massimo SIMAX profili a volta.
  // Fuori chi hai bloccato e chi segui già: qui si trova gente nuova. Con tanti iscritti SIMAX andrà ripensato, Firestore ne dà i primi e non i migliori.
  const SIMAX = 60,
    SIMIN = 3;
  let siL = [],
    siK = "",
    siQ = 0,
    siT = 0;
  const siDraw = () => {
    const alb = window.zapAlbum.get(),
      box = $("sil"),
      vuoto = t => {
        const p = document.createElement("p");
        p.className = "empty";
        p.textContent = t;
        box.replaceChildren(p);
      };
    $("siw").hidden = !me || !soOn;
    if (!me || !soOn) return;
    if (alb.length < SIMIN) {
      vuoto("Scegli almeno tre artisti preferiti e ti diciamo chi ha i tuoi gusti.");
      const b = document.createElement("button");
      b.type = "button";
      b.className = "sos si";
      b.dataset.add = "1";
      b.textContent = "Scegli i tuoi artisti";
      box.append(b);
      return;
    }
    if (siK !== me.uid + alb.join("|")) return siL.length ? undefined : vuoto("Cerco…");
    const L = siL
      .filter(([i]) => i !== me.uid && !soB.has(i) && !soF.has(i) && !soAmico(i))
      .map(([i, p]) => [i, p, window.zapAff.di(p)])
      .filter(x => x[2].artisti.length)
      .sort((a, b) => b[2].perc - a[2].perc)
      .slice(0, 8);
    if (!L.length) return vuoto("Per ora nessun altro ha i tuoi artisti. Più gente arriva, più è facile.");
    box.replaceChildren(
      ...L.map(([i, p, r]) => {
        const n = document.createElement("b");
        n.className = "afp";
        n.textContent = r.perc + "%";
        n.setAttribute("aria-label", "Affinità " + r.perc + "%");
        const x = soRiga(i, p, n);
        x.querySelector(".sot span").textContent = "In comune: " + window.zapAff.nomi(r.artisti, 2);
        return x;
      })
    );
  };
  const siLeggi = async () => {
    siT = 0;
    if (!me || !soOn || !$("tu").classList.contains("on")) return;
    /* sta ancora scegliendo: si aspetta che chiuda */ if (!$("apick").hidden) return (siT = setTimeout(siLeggi, 1000));
    const u = me.uid,
      alb = window.zapAlbum.get(),
      k = u + alb.join("|");
    if (alb.length < SIMIN || (siK === k && Date.now() - siQ < 6e5)) return;
    try {
      const q = await getDocs(query(collection(db, "profiles"), where("al", "array-contains-any", alb), limit(SIMAX)));
      if (!me || me.uid !== u) return;
      siL = q.docs.map(d => [d.id, puP(d.data())]);
      siK = k;
      siQ = Date.now();
      siDraw();
    } catch (e) {
      console.warn("jerks simili", e);
      if (me && me.uid === u && !siL.length) $("siw").hidden = true;
    }
  };
  window.zapSimili = () => {
    siDraw();
    if (!siT) siT = setTimeout(siLeggi, 400);
  };
  // Link al proprio Diary: "#u-CODICE". Lo apre solo chi è entrato, come tutti i Diary; chi non lo è trova prima l'accesso.
  let uAtt = "";
  const uLink = async () => {
    const m = /^#u-([\w-]{6,128})$/.exec(location.hash);
    if (m) {
      uAtt = m[1];
      /* così "Indietro" torna in Home e non riapre il link */ history.replaceState(null, "", "#home");
      if (!me) {
        location.hash = "#diary";
        if (auth.currentUser === null) $("accm").textContent = "Entra per vedere il Diary del tuo amico e seguirlo.";
      }
    }
    if (!uAtt || !me) return;
    const id = uAtt;
    uAtt = "";
    try {
      const s = await getDoc(doc(db, "profiles", id));
      if (s.exists() && me) soApri(id, puP(s.data()));
    } catch (e) {
      console.warn("jerks link", e);
    }
  };
  addEventListener("hashchange", uLink);
  $("dsh").addEventListener("click", async e => {
    if (!me) return;
    const b = e.currentTarget,
      url = new URL("./#u-" + me.uid, location.href).href,
      text = "Il mio Diary su DRP. Seguimi e vedi cosa droppo.";
    if (navigator.share) {
      try {
        await navigator.share({ title: "DRP", text, url });
      } catch (_) {}
      return;
    }
    try {
      await navigator.clipboard.writeText(text + " " + url);
      b.textContent = "Link copiato";
      setTimeout(() => (b.textContent = "Condividi"), 1800);
    } catch (_) {
      prompt("Copia il link", url);
    }
  });
  // Finestra: cerca per nickname (Firestore distingue le maiuscole, quindi si provano le grafie più comuni), oppure chi hai bloccato.
  const geCerca = async q => {
    const c = x => x.charAt(0).toUpperCase() + x.slice(1),
      l = q.toLowerCase(),
      Q = [...new Set([q, l, c(l), q.toUpperCase(), l.split(" ").map(c).join(" ")])],
      M = new Map();
    (
      await Promise.all(Q.map(v => getDocs(query(collection(db, "profiles"), orderBy("n"), startAt(v), endAt(v + "\uf8ff"), limit(10)))))
    ).forEach(s => s.docs.forEach(d => M.set(d.id, puP(d.data()))));
    return [...M];
  };
  const geDraw = async () => {
    const n = ++geN,
      L = $("gel"),
      vuoto = t => {
        const p = document.createElement("p");
        p.className = "empty";
        p.textContent = t;
        L.replaceChildren(p);
      },
      tit = t => {
        const h = document.createElement("h4");
        h.textContent = t;
        return h;
      };
    if (!me || !soOn) return;
    if (geM === "bloccati") {
      const B = await soProf([...soB.keys()]);
      if (n !== geN) return;
      L.replaceChildren(...B.map(([i, p]) => soRiga(i, p, soStato(i))));
      if (!B.length) vuoto("Nessuno.");
      return;
    }
    const q = $("geq").value.trim().replace(/\s+/g, " ");
    let P;
    if (q.length < 2) {
      await board();
      P = soG;
    }
    else
      try {
        P = await geCerca(q);
      } catch (e) {
        console.warn("jerks cerca", e);
        if (n === geN) vuoto("La ricerca non va. Riprova tra poco.");
        return;
      }
    if (n !== geN || !me) return;
    P = P.filter(x => x[0] !== me.uid && (q.length > 1 || (!soF.has(x[0]) && !soB.has(x[0]) && !soAmico(x[0]))));
    if (!P.length) return vuoto(q.length < 2 ? "Scrivi il nickname di chi cerchi." : "Nessuno con questo nickname.");
    L.replaceChildren(...(q.length < 2 ? [tit("Passati da poco")] : []), ...P.slice(0, 30).map(([i, p]) => soRiga(i, p, soStato(i))));
  };
  const geApri = m => {
    geM = m;
    $("get").textContent = m === "cerca" ? "Trova gente" : "Bloccati";
    $("geq").hidden = m !== "cerca";
    $("geq").value = "";
    $("gel").replaceChildren();
    $("gente").hidden = false;
    geDraw();
  };
  $("sog").addEventListener("click", () => geApri("cerca"));
  $("sov").addEventListener("click", () => geApri("bloccati"));
  $("geq").addEventListener("input", () => {
    clearTimeout(geT);
    geT = setTimeout(geDraw, 350);
  });
  if (location.hash.startsWith("#u-")) uLink();
  // Skizzo, il guardiano (Luca, 30 dic 2026): chi scrive una frase vietata (pulito.js, livello 2) non la vede partire e per 24 ore non può scrivere.
  // Se ci ricasca entro 48 ore dalla prima volta l'account viene eliminato. "schizzo/{utente}" = {n 1 o 2, t quando, x cosa ha scritto}: lo legge lui e chi fa DRP,
  // e le regole Firestore non lasciano scrivere chi è fermo. Il resto dei dati lo toglie aggiorna/schizzo.py dopo 7 giorni: fino ad allora Luca può rimediare a uno sbaglio.
  // Se le regole non ci sono ancora il testo si ferma lo stesso, ma nessun autoban.
  const SZORE = 864e5;
  const szQuando = t =>
      new Date(t).toLocaleString("it-IT", { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" }),
    szFrase = () => "Skizzo ti ha fermato. Torni a scrivere " + szQuando(szFino(sz)) + ".";
  function szR(u) {
    return doc(db, "schizzo", u);
  }
  function szFino(d) {
    return d && d.n === 1 && d.t ? d.t.toMillis() + SZORE : 0;
  }
  function szFermo() {
    return szFino(sz) > cmOra() ? szFrase() : "";
  }
  const SZPER = {
    bestemmie: "Le bestemmie su DRP non passano.",
    fascismo: "Fascismo e terrorismo su DRP non passano.",
    razzismo: "Il razzismo su DRP non passa.",
    omofobia: "L'omofobia su DRP non passa.",
    minacce: "Minacce e auguri di morte su DRP non passano.",
    abusi: "Questa roba non passa da nessuna parte.",
    offese: "Umiliare una persona su DRP non passa."
  };
  /* k: 0 = solo una frase, 1 = fermo per 24 ore, 2 = account eliminato. perche = il motivo (pulito.js). Per 1 e 2 arriva la scena di Skizzo (schizzo.js); si aspetta al massimo un secondo, sennò resta il foglio semplice */ async function szFoglio(k, t, perche) {
    if (k) await Promise.race([window.zapFuria && window.zapFuria(), new Promise(r => setTimeout(r, 1000))]);
    const f = szFino(sz) || cmOra() + SZORE;
    $("szt").textContent = ["Così no", "Skizzo ti ha fermato", "Account eliminato"][k];
    $("szp").textContent = [
      t,
      `${SZPER[perche] || "Questa frase su DRP non passa."} Per 24 ore guardi e basta: torni a scrivere ${szQuando(f)}. Se ci ricaschi entro ${szQuando(f + SZORE)}, il tuo account viene eliminato.`,
      "Due volte in 48 ore. Il tuo account su DRP non c'è più."
    ][k];
    $("sze").hidden = !k;
    $("szo").classList.toggle("due", k === 2);
    $("schizzo").hidden = false;
    if (k && window.zapSchizzo) window.zapSchizzo(k, perche);
  }
  function szEntra(u) {
    sz = null;
    if (u)
      getDoc(szR(u.uid)).then(
        s => {
          if (me === u && s.exists()) sz = s.data();
        },
        () => {}
      );
  }
  /* Quello che la lista lascia passare lo legge un'AI (POST /schizzo in subito/subito.js). Ferma, ma non banna mai. Si aspetta al massimo 2 secondi e mezzo: se tace o non c'è, il testo parte */ const szVisti =
    new Map();
  const szAI = async x => {
    x = x.trim().slice(0, 1500);
    if (!avW || !me || (x.match(/\p{L}/gu) || []).length < 4) return "";
    if (!szVisti.has(x)) {
      const r = await Promise.race([avChiedi("schizzo", { x }), new Promise(r => setTimeout(r, 2500))]);
      if (!r) return "";
      szVisti.set(x, r.no);
    }
    return szVisti.get(x) ? "Skizzo dice che così offendi qualcuno. Dillo in un altro modo." : "";
  };
  /* Nome e cognome di persone private (nomi.js, si scarica la prima volta che serve). Ferma senza ban. noti = artista di cui si parla, che va sempre bene. Se entro 2 secondi e mezzo non si sa, il testo parte */ const szNomi = async (x, noti) => {
    try {
      return (await Promise.race([window.zapPersone(x, noti), new Promise(r => setTimeout(r, 2500))]))
        ? window.PULITO.NOMI
        : "";
    } catch (e) {
      return "";
    }
  };
  /* testi = quello che sta per partire, persone = la parte dove cercare nome e cognome. Torna "" se va bene, sennò la frase da mostrare */ async function schizzo(testi, nome, persone, noti) {
    const fermo = szFermo();
    if (!me || fermo) return fermo;
    const x = testi.filter(Boolean).map(String),
      /* la frase peggiore */ x0 = x.reduce((a, t) => (window.PULITO.guarda(t, nome) > window.PULITO.guarda(a, nome) ? t : a), ""),
      g = window.PULITO.guarda(x0, nome),
      perche = window.PULITO.perche(x0, nome),
      no = window.PULITO.no(x0, nome);
    if (!g) return nome ? "" : (persone && (await szNomi(persone, noti))) || szAI(x.join("\n"));
    if (g < 2 || szO) return no;
    if (window.zapFuria) window.zapFuria();
    /* chi fa DRP lo può provare senza conseguenze */ if (me.uid === FOND) {
      szFoglio(1, "", perche);
      return no;
    }
    const u = me;
    szO = true;
    try {
      if (cmS === null) await cmSincro();
      const s = await getDocFromServer(szR(u.uid)),
        v = s.exists() ? s.data() : null;
      if (me !== u) return no;
      sz = v;
      if (szFermo()) /* fermato poco fa da un altro telefono: non conta due volte */ return szFermo();
      const n = v && v.n === 1 && cmOra() < v.t.toMillis() + 2 * SZORE ? 2 : 1;
      await setDoc(szR(u.uid), { n, t: serverTimestamp(), x: x0.slice(0, 365) });
      const ora = cmOra();
      sz = { n, t: { toMillis: () => ora } };
      if (n === 2) {
        await szElimina(u, perche);
        return "Il tuo account è stato eliminato.";
      }
      szFoglio(1, "", perche);
      return szFrase();
    } catch (e) {
      console.warn("jerks schizzo", e);
      return no;
    } finally {
      szO = false;
    }
  }
  /* via subito tutto quello che vedono gli altri; il resto lo fa GitHub. Torna gli errori */ const viaPubblico = async u => {
    const n = prof && prof.n;
    prof = null;
    clearTimeout(pt);
    clearTimeout(tm);
    clearTimeout(dt);
    clearTimeout(mt);
    pt = mt = 0;
    drOk = false;
    const via = async c => {
      for (let q; (q = await getDocsFromServer(query(collection(db, c), where("u", "==", u.uid), limit(200)))).size; ) {
        const b = writeBatch(db);
        q.docs.forEach(d => b.delete(d.ref));
        await b.commit();
      }
    };
    const p = async () => {
      const b = writeBatch(db);
      b.delete(doc(db, "profiles", u.uid));
      b.delete(bref());
      await b.commit();
      if (n) await deleteDoc(nomeR(n));
    };
    const no = (
      await Promise.allSettled([p(), via("commenti"), via("vostri"), via("articoli"), Promise.race([avSpegni(), new Promise(r => setTimeout(r, 2500))])])
    ).filter(x => x.reason);
    no.forEach(x => console.warn("jerks via", x.reason));
    return no;
  };
  const szElimina = async (u, perche) => {
    szFoglio(2, "", perche);
    await viaPubblico(u);
    ["jerks-us", "jerks-dirty", "jerks-drd", "jerks-pd", "jerks-mood"].forEach(k => localStorage.removeItem(k));
    memVia();
    if (auth.currentUser === u) await signOut(auth);
  };
  $("szo").addEventListener("click", () => ($("schizzo").hidden = true));
  /* CANCELLA L'ACCOUNT, da soli. Prima Google conferma chi è, poi la richiesta ("addii/{utente}"), poi sparisce quello che vedono gli altri e infine l'accesso.
     Il resto dei dati lo toglie aggiorna/schizzo.py al primo giro. Se la richiesta non si riesce a scrivere non si tocca niente. */
  $("addb").addEventListener("click", () => {
    $("addk").disabled = false;
    $("addm").textContent = "Google ti chiede di confermare che sei tu.";
    $("addf").hidden = false;
  });
  $("addk").addEventListener("click", async () => {
    const u = auth.currentUser;
    if (!u || u.uid === FOND) return;
    const M = $("addm");
    $("addk").disabled = true;
    let chiesto = false;
    try {
      await reauthenticateWithPopup(u, G);
      M.textContent = "Un attimo…";
      await setDoc(doc(db, "addii", u.uid), { t: serverTimestamp() });
      chiesto = true;
      await viaPubblico(u);
      await deleteUser(u);
    } catch (e) {
      console.warn("jerks addio", e);
      if (!chiesto) {
        $("addk").disabled = false;
        M.textContent = /closed-by-user|cancelled/.test(e.code || "") ? "Non hai confermato. È tutto come prima." : "Non è andata. Scrivi a drp.italia.app@gmail.com e lo facciamo noi.";
        return;
      }
      await signOut(auth).catch(() => {});
    }
    [localStorage, sessionStorage].forEach(s => Object.keys(s).forEach(k => k.startsWith("jerks-") && s.removeItem(k)));
    location.replace("./");
  });
  // Codice di condotta (Luca, 30 dic 2026: "quando ti iscrivi"): chi non ha ancora un profilo lo accetta prima che l'account nasca. Chi dice no esce, e non resta niente.
  // Il profilo che esiste è la prova del sì. Torna true = dentro, false = fuori, null = non si sa (senza rete).
  let paSi = null;
  const paVia = si => {
    $("patto").hidden = true;
    if (paSi) paSi(si);
    paSi = null;
  };
  const ammesso = async u => {
    try {
      if ((await getDoc(doc(db, "profiles", u.uid))).exists()) return true;
    } catch (_) {
      return null;
    }
    const s = await getDoc(szR(u.uid)).catch(() => null);
    if (auth.currentUser !== u) return false;
    let si = false;
    if (s && s.exists() && s.data().n === 2) szFoglio(2);
    else {
      paVia(false);
      document.querySelectorAll(".sheet").forEach(x => (x.hidden = true));
      $("patto").hidden = false;
      $("patto").querySelector(".sbox").scrollTop = 0;
      si = await new Promise(r => (paSi = r));
    }
    if (auth.currentUser !== u) return false;
    if (!si) await signOut(auth);
    return si;
  };
  $("pasi").addEventListener("click", () => paVia(true));
  $("pano").addEventListener("click", () => paVia(false));
  getRedirectResult(auth).catch(() => {});
  gin.removeEventListener("click", attimo);
  if (gin.textContent !== ginT) ginS(ginT);
  $("gin").addEventListener("click", async () => {
    try {
      await signInWithPopup(auth, G);
    } catch (e) {
      const c = e.code || "";
      /* due tocchi di fila: la finestra di Google è già aperta */
      if (/cancelled-popup/.test(c)) return;
      /* il giro senza finestra non torna indietro su Safari, Chrome e Firefox di oggi (il login sta su un altro dominio): si usa solo dove le finestre non esistono */
      if (/operation-not-supported/.test(c)) return void signInWithRedirect(auth, G);
      $("accm").textContent = $("invm").textContent = /popup-blocked/.test(c)
        ? "Il browser ha bloccato la finestra di Google. Tocca di nuovo, o consenti le finestre a comparsa per DRP."
        : "Non è andata. Riprova.";
    }
  });
  // Avvisi personali: "avvisi/{utente}" = {k tipi accesi: u uscite, a amici e risposte ai commenti, c concerti; c città; d telefoni {impronta: {e,p,a,t}}; t}. Li manda GitHub due volte al giorno (aggiorna/avvisi.py).
  // Il permesso si chiede solo toccando "Accendi". Finché "pubblico/avvisi" non c'è, qui non si vede niente. Su iPhone vanno solo con DRP nella schermata Home.
  const AVCITTA =
    "Alessandria,Ancona,Arezzo,Avellino,Bari,Benevento,Bergamo,Bologna,Bolzano,Brescia,Cagliari,Campobasso,Caserta,Catania,Catanzaro,Como,Cosenza,Cremona,Ferrara,Firenze,Foggia,Forlì,Genova,La Spezia,L'Aquila,Lecce,Livorno,Lucca,Messina,Milano,Modena,Monza,Napoli,Novara,Padova,Palermo,Parma,Pavia,Perugia,Pesaro,Pescara,Piacenza,Pisa,Potenza,Prato,Ravenna,Reggio Calabria,Reggio Emilia,Rimini,Roma,Salerno,Sassari,Siena,Siracusa,Taranto,Terni,Torino,Trento,Treviso,Trieste,Udine,Varese,Venezia,Verona,Vicenza".split(
      ","
    );
  const AVK = "jerks-avv",
    AVOK = "serviceWorker" in navigator && "PushManager" in window && "Notification" in window,
    AVIOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  let avKey = "",
    avW = "",
    avReg = null,
    avD = null,
    avId = "",
    avOcc = false;
  const avRef = () => doc(db, "avvisi", me.uid),
    avCalmo = t => {
      $("avt").textContent = t || "";
    };
  const avImp = async e =>
    [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(e)))]
      .slice(0, 8)
      .map(x => x.toString(16).padStart(2, "0"))
      .join("");
  const avDraw = t => {
    const si = !!(me && avKey && (AVOK || AVIOS));
    $("avw").hidden = !si;
    if (!si) return;
    const on = !!(avD && avId && avD.d && avD.d[avId]),
      no = AVOK && Notification.permission === "denied";
    $("avb1").hidden = on || no || !AVOK;
    $("avo").hidden = !on;
    $("avb1").disabled = avOcc;
    document.querySelectorAll("[data-av]").forEach(b => {
      b.setAttribute("aria-checked", !!on && avD.k.includes(b.dataset.av));
      b.disabled = avOcc;
    });
    const s = $("avc"),
      c = (on && avD.c) || "";
    s.hidden = !on || !avD.k.includes("c");
    if (!s.hidden) {
      const L = [...new Set([...AVCITTA, ...window.zapCitta(), ...(c ? [c] : [])])].sort((a, b) => a.localeCompare(b, "it"));
      s.replaceChildren(new Option("Scegli la città", ""), ...L.map(x => new Option(x, x)));
      s.value = c;
    }
    avCalmo(
      t ||
        (!AVOK
          ? "Su iPhone: tocca Condividi, poi Aggiungi alla schermata Home. Apri DRP da lì e li accendi."
          : no
            ? "Sono bloccati nelle impostazioni del telefono. Riattivali da lì."
            : on
              ? avD.k.some(x => x !== "a") && prof && !(prof.al || []).length
                ? "Scegli i tuoi artisti preferiti qui sopra, così sappiamo di chi avvisarti."
                : ""
              : me && localStorage.getItem(AVK) === me.uid
                ? "Su questo telefono si sono spenti. Tocca Accendi."
                : "Drop degli amici e risposte subito, uscite e concerti al massimo due volte al giorno. Mai nel cuore della notte.")
    );
  };
  // Servizio immediato (subito/subito.js): "nuova" = ho appena chiesto o accettato, avvisa l'altro; "risposta" = ho risposto a un commento; "io" = rileggi i miei avvisi. Se non risponde ci pensa GitHub più tardi.
  const avChiedi = async (via, c) => {
    if (!avW || !me) return null;
    try {
      const r = await fetch(avW + "/" + via, {
        method: "POST",
        keepalive: true,
        headers: { Authorization: "Bearer " + (await me.getIdToken()), "Content-Type": "application/json" },
        body: JSON.stringify(c || {})
      });
      return r.ok ? await r.json() : null;
    } catch (_) {
      return null;
    }
  };
  const avDi = async (via, c) => !!(await avChiedi(via, c));
  const avIo = async () => {
    if (!avW || !me) return;
    const s = [
      /* cambiando questo numero ogni telefono si fa rileggere una volta */ 2,
      me.uid,
      avW,
      avD
        ? avD.k.join("") +
          Object.keys(avD.d || {})
            .sort()
            .join()
        : "",
      Math.floor(Date.now() / 17280e5)
    ].join("|");
    if (localStorage.getItem("jerks-avw") === s) return;
    if (await avDi("io")) localStorage.setItem("jerks-avw", s);
  };
  const avSub = () =>
    avReg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: Uint8Array.from(atob(avKey.replace(/-/g, "+").replace(/_/g, "/")), x => x.charCodeAt(0))
    });
  const avMetti = async (s, k) => {
    const j = s.toJSON(),
      id = await avImp(j.endpoint),
      u = me.uid,
      x = { e: j.endpoint, p: j.keys.p256dh, a: j.keys.auth, t: Date.now() },
      d = { ...((avD && avD.d) || {}) };
    for (const v of Object.keys(d)
      .sort((a, b) => (d[a].t || 0) - (d[b].t || 0))
      .slice(0, Math.max(0, Object.keys(d).filter(y => y !== id).length - 4)))
      delete d[v];
    d[id] = x;
    const n = { k: k || ["u", "a"], d, t: serverTimestamp() };
    if (avD && avD.c) n.c = avD.c;
    await setDoc(avRef(), n);
    if (!me || me.uid !== u) return;
    avD = n;
    avId = id;
    localStorage.setItem(AVK, u);
    /* se il servizio aveva scartato questo telefono, la copia va rifatta anche se per noi non è cambiato niente */ localStorage.removeItem(
      "jerks-avw"
    );
    avIo();
  };
  /* questo telefono era stato scartato: il suo indirizzo può essere morto, se ne chiede uno nuovo. Su iPhone si tiene: lì rifarlo può volere un tocco */ const avNuovo =
    async s => {
      if (AVIOS && s) return s;
      if (s) await s.unsubscribe().catch(() => {});
      return avSub();
    };
  let avQ = 0;
  const avEntra = async u => {
    avQ = Date.now();
    avD = null;
    avId = "";
    avDraw();
    if (!u) {
      /* uscito: questo telefono non riceve più gli avvisi di quell'account */ if (AVOK && localStorage.getItem(AVK)) {
        localStorage.removeItem(AVK);
        try {
          const s = await (await navigator.serviceWorker.ready).pushManager.getSubscription();
          if (s && !me) await s.unsubscribe();
        } catch (_) {}
      }
      return;
    }
    try {
      const [k, x] = await Promise.all([getDoc(doc(db, "pubblico", "avvisi")), getDoc(doc(db, "avvisi", u.uid))]);
      if (me !== u || !k.exists()) return;
      avKey = k.data().k;
      avW = /^https:\/\/[\w.-]+\.workers\.dev$|^http:\/\/127\.0\.0\.1:\d+$/.test(k.data().w || "") ? k.data().w : "";
      avD = x.exists() ? x.data() : null;
      avDraw();
      if (avD || localStorage.getItem("jerks-avw")) avIo();
      if (!AVOK) return;
      avReg = await navigator.serviceWorker.ready;
      let s = await avReg.pushManager.getSubscription();
      if (me !== u) return;
      const mio = localStorage.getItem(AVK) === u.uid,
        era = s;
      if (!s && mio && Notification.permission === "granted") s = await avSub();
      if (!s || me !== u) return;
      const id = await avImp(s.endpoint);
      if (avD && avD.d && avD.d[id]) avId = id;
      else if (mio && Notification.permission === "granted") {
        if (era) s = await avNuovo(era);
        if (me === u) await avMetti(s, avD && avD.k);
      }
      if (me === u) avDraw();
    } catch (e) {
      console.warn("jerks avvisi", e);
    }
  };
  /* DRP resta aperta per giorni: tornandoci si controlla che gli avvisi di questo telefono siano ancora accesi */ document.addEventListener(
    "visibilitychange",
    () => {
      if (document.hidden || !me || avOcc || !AVOK || Date.now() - avQ < 6e5 || localStorage.getItem(AVK) !== me.uid) return;
      avQ = Date.now();
      const u = me;
      getDocFromServer(doc(db, "avvisi", u.uid))
        .then(x => {
          const d = x.exists() && x.data().d;
          if (me === u && !(avId && d && d[avId])) return avEntra(u);
        })
        .catch(() => {});
    }
  );
  const avSpegni = async () => {
    if (!me || !avId || !avD) return;
    const d = { ...avD.d };
    delete d[avId];
    const n = { ...avD, d, t: serverTimestamp() };
    await (Object.keys(d).length ? setDoc(avRef(), n) : deleteDoc(avRef()));
    avD = Object.keys(d).length ? n : null;
    avId = "";
    localStorage.removeItem(AVK);
    await avIo();
    const s = await avReg.pushManager.getSubscription();
    if (s) await s.unsubscribe();
  };
  const avFa = async f => {
    if (avOcc || !me) return;
    avOcc = true;
    avDraw();
    let t = "";
    try {
      t = (await f()) || "";
    } catch (e) {
      console.warn("jerks avvisi", e);
      t = "Non è andata. Riprova.";
    }
    avOcc = false;
    avDraw(t);
  };
  $("avb1").addEventListener("click", () => {
    if (avOcc || !avReg) return;
    /* il permesso va chiesto dentro il tocco, sennò iPhone lo rifiuta */ const p = Notification.requestPermission();
    avFa(async () => {
      if ((await p) !== "granted") return "";
      const u = me,
        era = await avReg.pushManager.getSubscription(),
        s = era && localStorage.getItem(AVK) !== u.uid ? era : await avNuovo(era);
      if (me !== u) return "";
      await avMetti(s, avD && avD.k);
    });
  });
  $("avo").addEventListener("click", e => {
    const b = e.target.closest("[data-av]");
    if (!b || !avD) return;
    const v = b.dataset.av;
    avFa(async () => {
      const n = { ...avD, k: avD.k.includes(v) ? avD.k.filter(x => x !== v) : [...avD.k, v], t: serverTimestamp() };
      if (!n.k.includes("c")) delete n.c;
      await setDoc(avRef(), n);
      avD = n;
      avIo();
    });
  });
  $("avc").addEventListener("change", () => {
    const c = $("avc").value;
    if (avD)
      avFa(async () => {
        const n = { ...avD, t: serverTimestamp() };
        if (c) n.c = c;
        else delete n.c;
        await setDoc(avRef(), n);
        avD = n;
      });
  });
  $("avx").addEventListener("click", () => avFa(avSpegni));
  $("gout").addEventListener("click", async () => {
    await Promise.race([avSpegni().catch(() => {}), new Promise(r => setTimeout(r, 2500))]);
    signOut(auth);
  });
  onAuthStateChanged(auth, async u => {
    if (!u) paVia(false), window.zapPass(false), window.DRPBV && window.DRPBV.via();
    /* chi è già stato dentro da questo telefono entra subito */ const amm = u && localStorage.getItem("jerks-us") !== u.uid ? await ammesso(u) : null;
    if (amm === false || (u && (await daCapo(u))) || auth.currentUser !== u) return;
    me = u;
    drN.clear();
    window.zapOspite = !u;
    if (u) $("inv").hidden = true;
    sgEntra(u);
    prEntra(u);
    window.DRPM && window.DRPM.entrato();
    soEntra(u);
    rgEntra(u);
    voEntra(u);
    cmEntra(u);
    szEntra(u);
    avEntra(u);
    drOk = false;
    memOk = "";
    clearTimeout(mt);
    mt = 0;
    clearTimeout(dt);
    /* anche chi non è entrato ritrova qui quello che droppa (sta sul suo telefono); le puntate restano per chi ha l'account */ $("drw").hidden = false;
    $("drw").classList.toggle("osp", !u);
    window.zapDiary(u);
    const L = $("login");
    $("acc").hidden = !!u;
    $("gdin").hidden = !!u;
    $("gout").hidden = !u;
    $("addb").hidden = !u || u.uid === FOND;
    /* il backoffice lo vede solo chi fa DRP; i dati li difendono le regole, non questo tasto */ $("bof").hidden = !u || u.uid !== FOND;
    $("pedit").hidden = !u;
    $("avb").disabled = true;
    if (!u) $("fpick").hidden = true;
    $("cust").hidden = !u;
    clearInterval(bt);
    boL = [];
    boT = 0;
    // "jerks-us" = ultimo account sincronizzato qui, "jerks-dirty" = cuori cambiati e non ancora arrivati al server.
    if (u) {
      const us = localStorage.getItem("jerks-us"),
        altro = !!us && us !== u.uid;
      if (altro) {
        window.zapFav.set([]);
        window.zapDr.set([]);
        window.zapZeroVia();
        window.zapGioco(false);
        window.zapPresto(false);
        window.zapTen(false);
        window.zapPass(false);
        window.zapOro.via();
        localStorage.removeItem("jerks-drd");
        window.zapAlbum.set([]);
        window.zapAp.set({});
        memVia();
        ["jerks-song", "jerks-mood", "jerks-dirty", "jerks-pd"].forEach(k => localStorage.removeItem(k));
        $("mood").textContent = "";
      }
      memEntra(u);
      if (u.uid === FOND) window.zapOro.accendi();
      scout();
      L.setAttribute("aria-label", "Diary");
      $("accm").textContent = "Dentro. I preferiti ora ti seguono ovunque.";
      try {
        const ps = await getDoc(doc(db, "profiles", u.uid));
        if (ps.exists()) {
          prof = ps.data();
          /* scritti prima di Skizzo */ if (prof.m && window.PULITO.guarda(prof.m)) {
            prof.m = "";
            saveSoon();
          }
          if (u.uid !== FOND && window.PULITO.guarda(prof.n, true)) {
            const n = "Drop" + Math.floor(1000 + Math.random() * 9000);
            if (await nomeMetti(u.uid, n, prof.n).catch(() => false)) prof.n = n;
          }
        } else {
          if (!amm && !(await ammesso(u))) return;
          let n = (u.displayName || "")
            .split(" ")[0]
            .replace(/[^\p{L}\p{N} ._-]/gu, "")
            .slice(0, 20);
          const caso = () => Math.floor(1000 + Math.random() * 9000);
          n = nomeP(n);
          if (nomeNo(n) || window.PULITO.guarda(n, true)) n = "Drop" + caso();
          /* il nome di Google è spesso già di un altro: si aggiunge un numero, poi lo cambia quando vuole */
          for (let k = 0, base = n.slice(0, 16).trim(); !(await nomeMetti(u.uid, n)); k++) {
            if (k > 5) throw Error("nessun nome libero");
            n = base + caso();
          }
          prof = { n };
          window.zapBenvenuto();
          /* chi si iscrive diventa subito amico di Luca (Luca, 29 dic 2026); può smettere quando vuole */
          if (u.uid !== FOND) setDoc(soId(u.uid, FOND), { f: u.uid, o: FOND, s: 1, t: serverTimestamp() }).catch(() => {});
        }
        const pd = us === u.uid ? (localStorage.getItem("jerks-pd") || "").split(",").map(x => x.split(":")[0]) : [];
        if (pd.includes("al")) prof.al = window.zapAlbum.get();
        if (pd.includes("ap")) prof.ap = window.zapAp.get();
        if (pd.includes("m")) prof.m = (localStorage.getItem("jerks-mood") || "").slice(0, 80);
        if (pd.includes("song") && localStorage.getItem("jerks-song")) prof.song = localStorage.getItem("jerks-song");
        if (pd[0]) saveSoon();
        if (prof.m != null) $("mood").textContent = prof.m;
        else if ($("mood").textContent) {
          prof.m = $("mood").textContent.slice(0, 80);
          saveSoon();
        }
        paint();
        nomeEntra(u.uid, prof.n);
        uLink();
        if (window.zapAp) {
          if (prof.ap && typeof prof.ap === "object") window.zapAp.set(prof.ap);
          else {
            const la = window.zapAp.get();
            if (Object.keys(la).length) {
              prof.ap = la;
              saveSoon();
            }
          }
        }
        if (window.zapAlbum) {
          if (Array.isArray(prof.al)) window.zapAlbum.set(prof.al);
          else {
            const la = window.zapAlbum.get();
            if (la.length) {
              prof.al = la;
              saveSoon();
            }
          }
        }
        const bs = await getDoc(bref());
        if (bs.exists()) ws = bs.data().ws || 0;
        else await setDoc(bref(), { n: prof.n, ws: 0, t: serverTimestamp() });
        boSu();
        bt = setInterval(boSu, 60000);
      } catch (e) {
        console.warn("jerks prof", e);
      }
      try {
        const s = await getDoc(doc(db, "users", u.uid));
        const r = s.exists() ? s.data().fav || [] : [];
        const loc = window.zapFav ? window.zapFav.get() : [];
        const m = us === u.uid && s.exists() && !localStorage.getItem("jerks-dirty") ? r : [...new Set([...loc, ...r])];
        window.zapFav && window.zapFav.set(m);
        localStorage.setItem("jerks-us", u.uid);
        if (m.length !== r.length || m.some((x, i) => x !== r[i])) push(m);
        if (me !== u) return;
        const rd = s.exists() && Array.isArray(s.data().dr) ? s.data().dr : null,
          ld = window.zapDr.get(),
          sp = !!localStorage.getItem("jerks-drd");
        const md =
          rd && us === u.uid && !sp
            ? rd
            : [...new Set([...ld, ...(rd || [])])].sort((a, b) =>
                a.slice(0, 10) < b.slice(0, 10) ? 1 : a.slice(0, 10) > b.slice(0, 10) ? -1 : 0
              );
        window.zapDr.set(md);
        drOk = true;
        pushOro();
        if (sp || md.length !== (rd || []).length) pushDr();
      } catch (e) {
        console.warn("jerks load", e);
      }
    } else {
      prof = null;
      window.DRPAV && window.DRPAV.sono(null);
      ws = 0;
      pend = 0;
      $("zappers").hidden = true;
      $("scout").hidden = true;
      $("scr").innerHTML = "";
      gtL = null;
      gtKo = false;
      gtPag();
      $("svis").hidden = true;
      skin($("tu"), 0);
      $("tav").textContent = "?";
      nomone($("tname"), "Diary");
      L.textContent = "Entra";
      L.setAttribute("aria-label", "Accedi");
    }
  });
}
