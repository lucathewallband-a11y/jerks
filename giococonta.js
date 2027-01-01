/* IL CONTEGGIO DI DROP THE SILENCE (Luca, 1 gen 2027: "tenere conto delle partite... le carte che vengono più utilizzate... i personaggi... le combo... tipo Futbin").
   Ogni partita finita manda UNA riga anonima: niente nome, account, telefono o data di nascita, solo cosa si è giocato. Vale anche per chi gioca senza account.
   Mentre si gioca il conto sta in "jerks-gist"; a partita finita passa in "jerks-gisp", la fila di quelle da mandare: se manca la rete o le regole non sono ancora pubblicate aspetta lì e riprova.
   Arriva in Firestore, "silence/{ora}-{posto}" = {x testo, t quando}. Le somme le fa aggiorna/silence.py, la pagina è giocostat.js.
   x = {v 1, c personaggio, e esito (v vinta, p persa, a abbandonata), f piano (11 = il Silenzio), o voto preso dal Silenzio (0, 6, 8, 10), i 1 se il conto è partito a metà, n versione, g gadget, b battaglie come in S.di,
        r 1 partita vecchia, recuperata dal registro: di solito senza carte,
       k carte [[carta, offerta, presa, giocata, nel mazzo di partenza, nel mazzo alla fine, potenziata]], w combo [[posto in k, posto in k, turni insieme]], t turno più forte [danni, [posti in k]]} */
(() => {
  "use strict";
  const DOVE = window.DRPSTURL || "https://firestore.googleapis.com/v1/projects/jerks-app/databases/(default)/documents",
    VIA = DOVE.slice(DOVE.indexOf("projects/")),
    PROVA = /^(localhost|127\.)/.test(location.hostname) && !window.DRPSTURL, // le prove non contano
    POSTI = 100, // righe che il database accetta in un'ora (firestore.rules): tiene a bada chi volesse riempirlo
    leggi = (k, v) => {
      try {
        return JSON.parse(localStorage.getItem(k)) || v;
      } catch (_) {
        return v;
      }
    },
    scrivi = (k, v) => {
      try {
        v ? localStorage.setItem(k, JSON.stringify(v)) : localStorage.removeItem(k);
      } catch (_) {}
    };
  let R = null, // la partita
    L = null, // la battaglia in corso: entra nel conto solo quando finisce, così chi la ricomincia non la conta due volte
    T = null; // il turno in corso
  const carta = id => (R.k[id] ||= [0, 0, 0, 0, 0, 0]),
    tieni = () => scrivi("jerks-gist", R),
    mazzo = p => p.mazzo.filter(c => !c[0].startsWith("sil")),
    danni = E => E.reduce((t, x) => t + ((x.t === "colpo" || x.t === "cola") && x.a >= 0 ? x.n : 0), 0),
    chiudiT = () => {
      if (!T || !L) return;
      const C = [...new Set(T.c)].sort();
      C.forEach((a, i) => C.slice(i + 1).forEach(b => (L.w[a + "\n" + b] = (L.w[a + "\n" + b] || 0) + 1)));
      if (T.d > L.t[0]) L.t = [T.d, C];
      T = { c: [], d: 0 };
    };
  const apri = p => {
    p.rid ||= Date.now().toString(36);
    if (R && R.id === p.rid) return;
    R = leggi("jerks-gist", null);
    if (R && R.id === p.rid) return;
    R = { id: p.rid, i: (p.di || []).length ? 1 : 0, k: {}, w: {}, t: [0, []] };
    mazzo(p).forEach(c => (carta(c[0])[3] = 1));
    /* cominciata prima del conteggio: quante volte ha giocato ogni carta lo sa già la partita (p.cal) */
    if (R.i) Object.entries(p.cal || {}).forEach(([id, n]) => n && (carta(id)[2] = n));
  };
  const coda = L => scrivi("jerks-gisp", [...leggi("jerks-gisp", []), ...L.map(x => JSON.stringify(x))].slice(-60));
  /* il conto non deve mai fermare il gioco */
  const calmo =
    f =>
    (...x) => {
      try {
        return f(...x);
      } catch (e) {
        console.warn("conto", e);
      }
    };
  let manda = false;
  const spedisci = async () => {
    if (manda || PROVA) return;
    manda = true;
    try {
      for (let n = 0; n < 12; n++) {
        const F = leggi("jerks-gisp", []);
        if (!F.length) break;
        const r = await fetch(DOVE + ":commit", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            writes: [
              {
                update: { name: `${VIA}/silence/${Math.floor(Date.now() / 36e5)}-${Math.floor(Math.random() * POSTI)}`, fields: { x: { stringValue: F[0] } } },
                updateTransforms: [{ fieldPath: "t", setToServerValue: "REQUEST_TIME" }],
                currentDocument: { exists: false }
              }
            ]
          })
        });
        /* 403 o 409: posto già preso, o regole non ancora pubblicate. Qualche altro posto, poi alla prossima apertura */
        if (r.ok) scrivi("jerks-gisp", leggi("jerks-gisp", []).filter(x => x !== F[0])), (n = 0);
        else if (![403, 409].includes(r.status) || n > 3) break;
      }
    } catch (_) {}
    manda = false;
  };
  window.DRPCONTA = {
    battaglia: calmo(p => {
      apri(p);
      L = { k: {}, w: {}, t: [0, []] };
      T = { c: [], d: 0 };
    }),
    gioca: calmo((id, E) => {
      if (!L) return;
      L.k[id] = (L.k[id] || 0) + 1;
      T.c.push(id);
      T.d += danni(E);
    }),
    turno: calmo(E => {
      if (!L) return;
      T.d += danni(E);
      chiudiT();
    }),
    chiusa: calmo(() => {
      if (!L || !R) return;
      chiudiT();
      Object.entries(L.k).forEach(([id, n]) => (carta(id)[2] += n));
      Object.entries(L.w).forEach(([k, n]) => (R.w[k] = (R.w[k] || 0) + n));
      if (L.t[0] > R.t[0]) R.t = L.t;
      L = T = null;
      tieni();
    }),
    offerte: calmo((p, C) => {
      apri(p);
      C.forEach(id => carta(id)[0]++);
      tieni();
    }),
    presa: calmo((p, id) => {
      apri(p);
      carta(id)[1]++;
      tieni();
    }),
    fine: calmo((p, esito, piano) => {
      if (!R || R.id !== p.rid) apri(p);
      L = T = null;
      mazzo(p).forEach(([id, su]) => {
        carta(id)[4] = 1;
        if (su) carta(id)[5] = 1;
      });
      const K = Object.keys(R.k),
        n = new Map(K.map((id, i) => [id, i])),
        x = {
          v: 1,
          c: p.chi,
          e: esito,
          f: piano,
          i: R.i,
          o: p.voto,
          n: document.documentElement.dataset.v || "",
          g: p.gad,
          b: (p.di || []).join("/"),
          k: K.map(id => [id, ...R.k[id]]),
          w: Object.entries(R.w)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 150)
            .map(([k, q]) => [...k.split("\n").map(id => n.get(id)), q]),
          t: [R.t[0], R.t[1].map(id => n.get(id))]
        };
      coda([x]);
      R = null;
      scrivi("jerks-gist", null);
      spedisci();
    }),
    /* LE PARTITE DI PRIMA (Luca, 1 gen 2027: vuole anche quelle già fatte). Una volta sola: quelle nel registro S.di, che sanno personaggio, esito, piano e battaglie ma non le carte (r 1), e quante ce n'erano ancora prima (r 2).
       Le carte le ha solo l'ultima, se è ancora lì. I doppioni (stesso account su due telefoni, o partite già contate) li toglie silence.py */
    vecchie: calmo((S, salva) => {
      if (S.rec || leggi("jerks-gisr", 0) || !(S.g || (S.di || []).length)) return;
      const D = (S.di || []).map(y => y[1].split(";")),
        p = S.p;
      const F = D.filter(d => d[1] !== "a"),
        L = D.map(([c, e, f, , , b, o]) => {
          const x = { v: 1, r: 1, c, e, f: +f, o: o === undefined ? undefined : +o, g: [], b, k: [], w: [], t: [0, []] };
          if (p && p.segnata && p.cal && p.chi === c && (p.di || []).join("/") === b) {
            const M = new Map(mazzo(p));
            x.g = p.gad;
            x.k = [...new Set([...Object.keys(p.cal), ...M.keys()])].map(id => [id, 0, 0, p.cal[id] || 0, 0, M.has(id) ? 1 : 0, M.get(id) ? 1 : 0]);
          }
          return x;
        }),
        n = (S.g || 0) - F.length,
        v = (S.v || 0) - F.filter(d => d[1] === "v").length;
      if (n > 0) L.push({ v: 1, r: 2, n, w: Math.max(0, v), nota: "finite prima del registro" });
      coda(L);
      scrivi("jerks-gisr", 1);
      S.rec = 1;
      S.t = Date.now();
      salva(S);
      spedisci();
    }),
    spedisci
  };
  spedisci();
})();
