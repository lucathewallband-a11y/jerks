// Regole del gioco (giocoregole.js), senza pagina: node --test prove/gioco.test.js   Con GIRI=2000 dice anche quanto è difficile.
const { test } = require("node:test"),
  A = require("node:assert"),
  fs = require("fs"),
  path = require("path");
global.window = global;
eval(fs.readFileSync(path.join(__dirname, "../giocoregole.js"), "utf8"));
const G = window.DRPGR,
  gocce = JSON.parse(fs.readFileSync(path.join(__dirname, "../gocce.json"), "utf8")),
  tutte = JSON.parse(fs.readFileSync(path.join(__dirname, "../giococarte.json"), "utf8"));
G.gocce(id => gocce[id.split("|")[1]] || 1);
G.stagioni(JSON.parse(fs.readFileSync(path.join(__dirname, "../stagioni.json"), "utf8")));
/* quante carte su dieci cadono a tempo: chi tocca a caso ne prende circa 4 */
const ATEMPO = +(process.env.ATEMPO ?? 0.4);
/* sempre le stesse partite: un dado suo, non quello del caso */
let lancio = 7;
const dado = () => (lancio = (lancio * 48271) % 2147483647) / 2147483647;
/* un giocatore qualunque: para se stanno per fargli male, sennò colpisce */
const lotta = (P, tipo) => {
  const [B] = G.lotta(P, G.chiC(P, tipo));
  while (!B.fine) {
    A.ok(B.turno < 60, "battaglia infinita");
    if (B.mano.length > 3) G.accendi(B);
    if (B.fine) break;
    for (;;) {
      const V = G.vivi(B),
        arriva = V.reduce((t, n) => { B.forteV = B.forte; const o = G.piano(B, n); return t + (o.a ? o.a[0] * o.a[1] : 0); }, 0),
        C = B.mano.filter(c => G.costo(B, c) <= B.batt);
      if (!C.length || !V.length) break;
      const n = [...V].sort((a, b) => a.vita - b.vita)[0],
        voto = c => {
          const m = G.mossa(c.id, c.su), manca = Math.max(0, arriva - B.io.s);
          return m.e.reduce((t, [o, q, v = 1]) => t + ({ d: q * v, da: q * V.length, s: Math.min(q, manca) * 1.3 + 0.1, h: q * 5, k: 0.35 * q * (q + 1), ka: 0.35 * q * (q + 1) * V.length, w: manca ? 5 : 2, wa: 6, v: 5, va: 6, p: q * 4, b: 6, x: -q, r: B.io.max - B.io.vita > q ? q : 0, Ph: 12, Ps: 14, Pp: 12, Pb: 16 }[o] || 0), 0) / Math.max(0.6, G.costo(B, c));
        },
        c = C.sort((a, b) => voto(b) - voto(a))[0];
      const L = G.gioca(B, c.u, n.i);
      A.ok(Array.isArray(L));
      if (dado() < ATEMPO) G.aTempo(B);
      if (B.fine) break;
    }
    if (!B.fine) G.passa(B);
    for (const x of [B.io, ...B.ne]) A.ok(x.vita >= 0 && Number.isInteger(x.vita) && x.s >= 0 && x.k !== -1);
  }
  return B;
};
const partita = (chi, seme, porta) => {
  let P = G.nuova(chi, tutte, seme, porta);
  A.ok(P.mazzo.length === (porta ? 11 : 10), chi + " " + P.mazzo.length);
  for (;;) {
    P = JSON.parse(JSON.stringify(P)); // si deve poter chiudere e riprendere
    const L = G.aperti(P),
      tipo = L === "boss" ? "boss" : null;
    if (!tipo) {
      A.ok(L.length, "strada senza uscita");
      P.qui = [...L].sort((a, b) => { const v = q => ({ r: P.vita < P.max * 0.5 ? 5 : 1, g: 4, e: P.vita > P.max * 0.7 ? 3 : 0, b: 2, "?": 2.5 })[P.mappa[q[0]][q[1]].t]; return v(b) - v(a); })[0];
    }
    const t = tipo || P.mappa[P.qui[0]][P.qui[1]].t;
    if ("be".includes(t[0])) {
      const B = lotta(P, tipo || t);
      if (B.fine < 0) return { ok: 0, f: P.f, P };
      if (tipo) return { ok: 1, f: P.f, vita: B.io.vita, t: B.turno, P };
      const O = G.vinta(P, B, t, tutte);
      A.equal(new Set(O.carte).size, 3 + P.gad.includes("borsa"));
      G.metti(P, O.gad);
      const s = [...O.carte].sort((a, b) => G.mossa(b).n - G.mossa(a).n)[0];
      if (P.mazzo.length < 17) P.mazzo.push([s, 0]);
    } else if (t === "g") G.metti(P, G.gadget(P));
    else if (t === "r") P.vita < P.max * 0.6 ? (P.vita = Math.min(P.max, P.vita + Math.round(P.max * 0.35))) : (P.mazzo.find(c => !c[1]) || [])[1] === 0 && (P.mazzo.find(c => !c[1])[1] = 1);
    else if (t === "?") {
      /* gli incontri di gioco.js, scelti a caso */
      const alza = q => P.mazzo.filter(c => !c[1] && c[0] !== G.SIL).slice(0, q).forEach(c => (c[1] = 1)),
        prendi = (q, min, al = -1) => { const s = G.offri(P, P, tutte, q, false, min).sort((a, b) => G.mossa(b).n - G.mossa(a).n)[0]; A.ok(s); al < 0 ? P.mazzo.push([s, 0]) : P.mazzo.splice(al, 1, [s, 0]); },
        costa = q => (P.vita = Math.max(1, P.vita - q)),
        S = [() => (alza(2), costa(7)), () => ((P.max += 3), (P.vita = Math.min(P.max, P.vita + 10))), () => (prendi(1, 3), P.mazzo.push([G.SIL, 0])), () => prendi(3, 0), () => (costa(12), G.metti(P, G.gadget(P))), () => ((P.max += 5), (P.vita += 5)), () => alza(1), () => prendi(3, 2, P.mazzo.findIndex(c => !c[1])), () => (costa(8), prendi(1, 3))],
        sani = S.filter((_, i) => P.vita > 25 || ![0, 4, 8].includes(i));
      G.uno(P, sani)();
    }
    P.f++;
  }
};
test("ogni carta fa qualcosa e si legge", () => {
  tutte.forEach(id => [0, 1].forEach(su => { const m = G.mossa(id, su); A.ok(m.e.length && m.c >= 0 && !/undefined|NaN/.test(G.testo(m)), id); }));
  tutte.forEach(id => A.ok(JSON.stringify(G.mossa(id, 1)) !== JSON.stringify({ ...G.mossa(id), su: 1 }), "potenziata uguale: " + id + JSON.stringify(G.mossa(id))));
});
test("partite intere", () => {
  const N = +process.env.GIRI || 150;
  for (const chi in G.CHI) {
    const L = Array.from({ length: N }, (_, i) => partita(chi, i * 7919 + 13)),
      v = L.filter(x => x.ok);
    console.log(chi, "vinte", Math.round((v.length / N) * 100) + "%", "piani persi", [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(f => L.filter(x => !x.ok && x.f === f).length).join(" "), "vita alla fine", Math.round(v.reduce((t, x) => t + x.vita, 0) / (v.length || 1)), "turni boss", Math.round(v.reduce((t, x) => t + x.t, 0) / (v.length || 1)));
    A.ok(v.length / N > 0.2 && v.length / N < 0.97); // Droppina in mano al computer sta tra 94 e 95 su 100: con 150 partite il caso la porta a 96
    A.ok(JSON.stringify(L[0].P).length < 6000, "partita troppo grande per l'account");
  }
});
test("un artista escluso esce anche dalla partita salvata", () => {
  const P = G.nuova("droppino", tutte, 5),
    via = P.mazzo[0][0].split("|")[1],
    fuori = id => id.split("|").slice(1).includes(via),
    n = P.mazzo.length;
  P.pr = { carte: [P.mazzo[0][0]], gad: [] };
  P.gio = { [P.mazzo[0][0]]: 2 };
  G.cambia(P, tutte, fuori);
  A.equal(P.mazzo.length, n);
  A.ok(!JSON.stringify(P).includes("|" + via + '"'));
  A.equal(new Set(P.mazzo.map(c => c[0])).size, n);
});
test("151 carte, una per artista, e il costo torna con quello che fanno", () => {
  A.ok(tutte.length <= 151 && new Set(tutte.map(x => x.split("|")[1])).size === tutte.length);
  const v = (id, su) => G.mossa(id, su).e.reduce((t, x) => t + G.valore(x), 0);
  for (const id of tutte) {
    const m = G.mossa(id), giusto = [4.5, 7, 16.5, 28][m.c] * (1 + 0.11 * (m.n - 1)) * (m.k === "leg" ? 1.1 : 1);
    A.ok(Math.abs(v(id) - giusto) <= Math.max(2, giusto * 0.12), `${id} costa ${m.c}, vale ${v(id)}, dovrebbe ${giusto}: ${G.testo(m)}`);
    A.ok(v(id, 1) > v(id) * 1.15, "potenziata poco: " + id);
  }
  /* più gocce, più valore: la stessa carta da 1 a 7 non scende mai */
  for (const id of tutte.filter(x => !x.startsWith("leg"))) {
    let prima = 0;
    for (let n = 1; n <= 7; n++) { G.gocce(() => n); const m = G.mossa(id), ora = v(id) / [4.5, 7, 16.5, 28][m.c]; A.ok(ora >= prima - 0.16, id + " a " + n + " gocce: " + ora + " dopo " + prima); prima = ora; }
  }
  G.gocce(id => gocce[id.split("|")[1]] || 1);
});
test("vita nuova anche nelle partite aperte, una volta sola", () => {
  const P = G.nuova("droppina", tutte, 3);
  delete P.lv;
  P.max = 58;
  P.vita = 20;
  for (let i = 0; i < 2; i++) G.cambia(P, tutte, () => false);
  A.deepEqual([P.vita, P.max], [30, 68]);
});
test("il turbo: si riempie a tempo, costa un battito in meno, finisce col turno", () => {
  const P = G.nuova("droppino", tutte, 3), [B] = G.lotta(P, ["pausa"]), c = B.mano.find(c => G.costo(B, c) > 0), prima = G.costo(B, c);
  A.ok(!G.accendi(B));
  for (let i = 0; i < G.TURBO.n + 3; i++) G.aTempo(B);
  A.equal(P.tb, G.TURBO.n);
  /* il raggio: 80 note subito, lo scudo ne ferma la sua parte */
  B.ne[0].vita = B.ne[0].max = 100;
  B.ne[0].s = 5;
  const L = G.accendi(B);
  A.deepEqual([L[0].t, L[0].n, L[0].s, B.ne[0].vita], ["raggio", 75, 5, 25]);
  A.deepEqual([P.tb, G.costo(B, c)], [0, prima - 1]);
  A.equal(G.aTempo(B), 0);
  G.passa(B);
  A.equal(G.costo(B, c), prima);
});
test("Skizzo schizza a ogni turno", () => {
  const P = G.nuova("skizzo", tutte, 3), [B] = G.lotta(P, ["pausa"]);
  A.equal(B.ne[0].k, 2);
  G.passa(B);
  A.equal(B.ne[0].k, 2);
});
test("il Silenzio in tre fasi: 6, 8, 10", () => {
  const P = G.nuova("droppino", tutte, 3), [B] = G.lotta(P, ["silenzio"]), n = B.ne[0], F = G.NEMICI.silenzio.fasi;
  const abbatti = () => { const c = { u: B.u(), id: tutte.find(id => G.mossa(id).att && G.mossa(id).c === 1 && id.startsWith("gold")), su: 0 }; B.mano.push(c); B.batt = 3; n.vita = 1; n.s = 0; n.k = 11; return G.gioca(B, c.u, 0); };
  let L = abbatti();
  A.ok(L.some(x => x.t === "meta" && x.f === 1));
  A.deepEqual([n.fa, n.vita <= F[1].vita, n.k, B.voto, B.fine], [1, true, 5, 6, 0]);
  B.io.vita = 40; B.fine = 0;
  /* il genere piu' suonato costa di piu' al turno dopo */
  B.generi = { lava: [2, 2], punk: [1, 3] };
  G.passa(B);
  A.equal(B.muto, "lava");
  const lava = tutte.find(id => id.startsWith("lava") && G.mossa(id).c === 1), punk = tutte.find(id => id.startsWith("punk") && G.mossa(id).c === 1);
  A.deepEqual([G.costo(B, { id: lava }), G.costo(B, { id: punk })], [2, 1]);
  abbatti();
  A.deepEqual([n.fa, B.voto, B.muto], [2, 8, ""]);
  /* ogni carta toglie quattro danni al colpo */
  n.g = 1; B.suonate = 0;
  const a = G.piano(B, n).a[0];
  B.suonate = 3;
  A.equal(G.piano(B, n).a[0], a - 12);
  B.suonate = 99;
  A.equal(G.piano(B, n).a[0], 0);
  /* il danno non cresce mai: a ogni turno uguale o più basso, e si ferma al fondo */
  B.suonate = 0;
  const colpi = [];
  for (let i = 0; i < 6; i++) { B.io.vita = B.io.max; n.g = 1; n.vita = 80; colpi.push(G.piano(B, n).a[0]); G.passa(B); }
  A.deepEqual(colpi, [38, 35, 32, 29, 29, 29]);
  n.g = 1;
  abbatti();
  A.deepEqual([B.voto, B.fine], [10, 1]);
});

test("nessun nemico cresce senza tetto: Buffering, Fischio e Playback si fermano a 2, il Tormentone a 6", () => {
  for (const [t, max] of [["buffering", 2], ["fischio", 2], ["playback", 2], ["tormentone", 6]]) {
    const [B] = G.lotta(G.nuova("droppina", tutte, 5), [t]),
      n = B.ne[0];
    for (let i = 0; i < 40; i++) {
      B.io.vita = B.io.max;
      n.vita = n.max;
      G.passa(B);
    }
    A.equal(n.h, max, t);
    A.ok(!G.piano(B, n).h, t + " non deve più annunciare Hype");
  }
});

/* LA STAGIONE: mazzo da 50, dieci date */
test("stagione: il mazzo è di 50 carte diverse, entro le gocce, mai Platinum e Leggendaria dello stesso artista", () => {
  const S = G.STAG, presto = G.prestito(tutte, "2027-01");
  /* con l'album vuoto le prestate bastano, in ogni mese dell'anno e con chiunque */
  for (let m = 1; m < 13; m++) for (const chi in G.CHI) {
    const L = G.completa([], G.prestito(tutte, "2027-" + String(m).padStart(2, "0")), chi);
    A.ok(G.regolare(L), m + " " + chi + " " + L.length + " carte, " + G.pesa(L) + " gocce");
  }
  A.deepEqual(presto, G.prestito(tutte, "2027-01"));
  A.notDeepEqual(presto, G.prestito(tutte, "2027-02"));
  const leg = tutte.filter(x => x.startsWith("leg|")), pla = leg.map(x => "pla" + x.slice(3)), L = G.completa([], [...pla, ...tutte], "droppino");
  A.ok(G.regolare(L));
  const i = L.findIndex(x => x.startsWith("pla|")), due = L.map((x, j) => (j === (i ? 0 : 1) ? "leg" + L[i].slice(3) : x));
  A.ok(!G.regolare(due), "Platinum e Leggendaria insieme");
  A.ok(!G.regolare(L.slice(1)));
  A.ok(!G.regolare([...tutte].sort((a, b) => G.peso(b) - G.peso(a)).slice(0, S.carte)), "le 50 più forti non ci stanno");
  /* completa tiene quello che hai scelto */
  A.equal(L.filter(G.ePla).length, 1, "una Platinum sola");
  A.ok(!G.regolare(L.map((x, j) => (j === (i ? 0 : 1) ? pla.find(y => y !== L[i]) : x))), "due Platinum");
  const miei = [pla[0], leg[1], presto[0]];
  A.deepEqual(G.completa(miei, [...pla, ...tutte], "skizzo").slice(0, 3), miei);
  for (const id of pla) {
    const m = G.mossa(id, 1);
    /* LUCA, 1 gen 2027: "la Platinum deve essere più forte della leggendaria": fa tutto quello che fa lei, potenziata, e in più la sua mossa */
    const g = G.mossa("leg" + id.slice(3), 1);
    A.ok(m.og && !/undefined|NaN/.test(G.testo(m)), id);
    A.deepEqual([m.c, m.e, m.u], [g.c, g.e, g.u], id);
    /* da quando la giochi le sue carte ne scatenano un'altra */
    const M = G.completa([id], [...pla, ...tutte], "droppino"), [B] = G.lotta(G.stagione("droppino", M, 11, 1), ["pausa"]), p = { u: B.u(), id, su: 1 };
    A.ok(G.regolare(M), id);
    B.mano.push(p);
    A.ok(m.og.q.n || M.filter(x => x !== id && G.fa(m.og.q, G.mossa(x))).length > 5, id + ": mazzo senza carte per lei");
    B.ne[0].vita = B.ne[0].max = 900;
    G.gioca(B, p.u, 0);
    let n = 0;
    for (const x of M.filter(x => x !== id).slice(0, 15)) {
      const u = B.u();
      B.batt = 9;
      B.ne[0].vita = B.ne[0].max = 900;
      B.mano.push({ u, id: x, su: 0 });
      const acceso = G.gioca(B, u, 0).some(y => y.t === "onore");
      A.equal(acceso, !!G.fa(m.og.q, G.mossa(x), B.suonate), id + " " + x);
      n += acceso;
    }
    A.ok(n > 1, id + " non si accende mai");
  }
});
test("stagione: le potenziate escono per prime, le date sono sempre più dure, il Silenzio non si perde in fondo", () => {
  const L = G.completa([], tutte, "droppino"), P = G.stagione("droppino", L, 7, 1);
  A.equal(P.mazzo.length, 50);
  P.mazzo.slice(10, 14).forEach(c => (c[1] = 1));
  const [B] = G.lotta(P, ["skip"]);
  A.equal(B.mano.filter(c => c.su).length, 4);
  let prima = 0;
  for (let g = 1; g <= G.STAG.date; g++) { const [X] = G.lotta(G.stagione("droppino", L, 7, g), ["silenzio"]); A.ok(X.ne[0].vita >= prima); prima = X.ne[0].vita; if (g > 1) A.ok(G.durezza(g) > G.durezza(g - 1)); }
  A.ok(prima > G.lotta(G.stagione("droppino", L, 7, 1), ["silenzio"])[0].ne[0].vita + 4);
  const Q = G.stagione("droppina", L, 7, 1), [X] = G.lotta(Q, ["silenzio"]);
  G.passa(X);
  A.ok([...X.mano, ...X.mazzo.slice(-10)].some(c => c.id === G.SIL));
  const O = G.vinta(P, Object.assign(B, { fine: 1 }), "b", tutte);
  A.deepEqual([O.carte.length, O.su.length, O.su.every(i => !P.mazzo[i][1])], [0, 3, true]);
  A.ok(JSON.stringify(P).length < 6000);
});

test("ogni carta del gioco ha il suo voto in giocoforza.json", () => {
  const F = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "giocoforza.json"), "utf8"));
  const senza = tutte.filter(id => { const m = G.mossa(id); return !F.v[m.k + m.c + JSON.stringify(m.e) + (m.u || 0)]; });
  if (senza.length) console.log("Senza voto, rifare la misura: " + senza.join(", "));
  A.ok(senza.length < 20, senza.length + " carte senza voto: rifare giocoforza.json");
});

test("stagione: la Platinum esce a caso, non sempre nella prima mano", () => {
  const M = G.completa(["pla|Olly"], tutte, "droppino");
  let n = 0;
  for (let i = 0; i < 400; i++) n += G.lotta(G.stagione("droppino", M, i * 31 + 1, 1), ["pausa"])[0].mano.some(c => G.ePla(c.id));
  A.ok(n > 15 && n < 80, n + " volte su 400");
});
test("carte della stagione: tre a mese, tutte diverse, e crescono solo giocandole", () => {
  const L = Object.values(G.STAGIONI).flat(), nomi = new Set(tutte.filter(x => !x.startsWith("leg|")).map(G.artista));
  for (const m in G.STAGIONI) A.equal(G.STAGIONI[m].length, 3, m);
  A.ok(L.length >= 3);
  A.equal(new Set(L).size, L.length);
  for (const a of L) {
    A.ok(nomi.has(a), a + " non è nel gioco");
    A.ok(!/undefined|NaN/.test(G.testo(G.mossa("sta|" + a, 1))), a);
    A.equal(G.peso("sta|" + a), gocce[a] || 1);
  }
  const id = "sta|" + L[0], M = G.completa([id], tutte, "droppino"), P = G.stagione("droppino", M, 11, 1), [B] = G.lotta(P, ["pausa"]), c = { u: B.u(), id, su: 0 };
  A.ok(G.regolare(M));
  const prima = G.mossa(id, 0).e[0][1];
  B.ne[0].vita = B.ne[0].max = 900;
  for (let i = 1; i < 4; i++) {
    B.mano.push(c);
    B.batt = 3;
    G.gioca(B, c.u, 0);
    A.equal(G.mossa(id, c.su).e[0][1], prima + i * G.mossa(id).cr);
  }
  G.vinta(P, B, "b", tutte);
  A.equal(P.mazzo.find(x => x[0] === id)[1], 6, "resta cresciuta nella battaglia dopo");
  A.equal(G.stagione("droppino", M, 12, 2).mazzo.find(x => x[0] === id)[1], 0, "alla data dopo riparte");
});

test("Fusioni: un effetto solo, una carta per due artisti, ognuna fa quello che dice", () => {
  const nomi = G.DUETTI.map((_, k) => { for (let i = 0; ; i++) { const id = `fus|A${i}|B${i}`; if (G.mossa(id).fu === G.DUETTI[k].fu) return id; } });
  for (const id of nomi) A.ok(!/undefined|NaN/.test(G.testo(G.mossa(id, 1))), id);
  const di = fu => nomi.find(id => G.mossa(id).fu === fu),
    prova = (fu, prima = [], f = () => {}) => {
      const P = G.nuova("droppina", tutte, 5), [B] = G.lotta(P, ["muto"]), io = B.io, n = B.ne[0];
      n.vita = n.max = 900; B.batt = 99; io.h = 0;
      B.mano = [...prima, di(fu)].map((id, i) => ({ u: 900 + i, id, su: 0 }));
      f(B, n);
      prima.forEach((_, i) => G.gioca(B, 900 + i, 0));
      const v = n.vita, s = io.s, L = G.gioca(B, 900 + prima.length, 0);
      return { B, n, io, L, tolti: v - n.vita, scudo: io.s - s, m: G.mossa(di(fu)) };
    },
    oro = tutte.find(id => id.startsWith("gold|") && G.mossa(id).e.length === 1 && G.mossa(id).e[0][0] === "d");
  let r = prova("giro", [oro, oro]);
  A.equal(r.tolti, r.m.e[0][1] * 3);
  r = prova("scatta", [], (B, n) => (n.k = 10));
  A.equal(r.tolti, 10 + r.m.e[0][1]);
  A.equal(r.n.k, 10 + r.m.e[0][1]);
  r = prova("sete", [], B => (B.io.vita = 10));
  A.equal(r.io.vita, 10 + Math.floor(r.m.e[0][1] / 2));
  r = prova("grazia", [], (B, n) => (n.vita = 400));
  A.equal(r.tolti, r.m.e[0][1] * 2);
  r = prova("eco");
  A.equal(r.scudo, r.m.e[0][1]);
  r = prova("ultima", [], (B, n) => (n.vita = 1, B.ne.push({ ...n, i: 1, vita: 50 })));
  A.ok(r.L.some(x => x.k === "b"));
  r = prova("resta", [], B => (B.io.s = 500));
  G.passa(r.B);
  A.ok(r.io.s > 300, "lo scudo resta");
  G.passa(r.B);
  A.equal(r.io.s, r.io.Ps);
  /* la prossima fa tutto due volte, una volta sola */
  r = prova("bis");
  r.B.mano.push({ u: 990, id: oro, su: 0 }, { u: 991, id: oro, su: 0 });
  const q = G.mossa(oro).e[0][1], v = r.n.vita;
  G.gioca(r.B, 990, 0);
  A.equal(v - r.n.vita, q * 2);
  G.gioca(r.B, 991, 0);
  A.equal(v - r.n.vita, q * 3);
  /* nel mazzo tiene il posto di tutti e due */
  const nn = tutte.map(G.artista), fu = `fus|${nn[3]}|${nn[9]}`, M = G.completa([fu], tutte, "droppino");
  A.ok(G.regolare(M));
  A.ok(M.every(id => id === fu || ![nn[3], nn[9]].includes(G.artista(id))));
  A.ok(!G.regolare([...M.slice(0, 49), tutte[3]]) || M.length !== 50);
  /* album pieno, con tante Fusioni: il mazzo si completa sempre */
  const tante = nn.flatMap((a, i) => [1, 2, 5].map(d => `fus|${a}|${nn[(i + d) % nn.length]}`)).filter(x => new Set(G.artisti(x)).size === 2);
  for (const chi in G.CHI) A.ok(G.regolare(G.completa([], [...tante, ...tutte, "pla|ANNA", "pla|Olly"], chi)), chi);
});

test("Stagione: le carte non giocate restano in mano e si torna a cinque; nella Salita si scartano", () => {
  const M = G.completa([], tutte, "droppino");
  for (const st of [1, 0]) {
    const P = st ? G.stagione("droppino", M, 7, 1) : G.nuova("droppino", tutte, 7), [B] = G.lotta(P, ["muto"]);
    B.io.vita = B.io.max = 999; B.ne[0].vita = B.ne[0].max = 999;
    const c = B.mano.find(c => G.costo(B, c) <= B.batt && !G.mossa(c.id).e.some(e => e[0] === "p"));
    G.gioca(B, c.u, 0);
    B.mano.push({ u: 999, id: G.SIL, su: 0 });
    const restano = B.mano.filter(c => c.id !== G.SIL).map(c => c.u);
    G.passa(B);
    A.equal(B.mano.length, 5 - 0);
    A.equal(restano.every(u => B.mano.some(c => c.u === u)), !!st);
    A.ok(!B.mano.some(c => c.u === 999));
  }
});

test("Stagione: dieci regole per dieci date, ogni mese tutte e in un ordine suo, e ognuna fa quello che dice", () => {
  const ord = m => Array.from({ length: 10 }, (_, i) => G.serataDi(m, i + 1));
  A.equal(new Set(ord("2027-01")).size, 10);
  A.notDeepEqual(ord("2027-01"), ord("2027-02"));
  A.equal(G.stagione("droppino", [], 1, 3, "2027-01").st.r, ord("2027-01")[2]);
  const M = G.completa([], tutte, "droppino"),
    apri = r => { const P = G.stagione("droppino", M, 7, 1); P.st.r = r; const [B] = G.lotta(P, ["muto"]); B.io.vita = B.io.max = 999; B.ne[0].vita = B.ne[0].max = 999; return B; },
    mano = (B, ...ids) => (B.mano = ids.map(id => ({ u: B.u(), id, su: 0 })));
  A.deepEqual([apri("").batt, apri("prima").batt, apri("fretta").batt, apri("piena").mano.length, apri("grosse").mano.length], [3, 2, 4, 7, 4]);
  let B = apri("prima");
  A.ok(B.mano.every(c => G.costo(B, c) === 0));
  B = apri("piena"); B.ne[0].g = 1; G.passa(B); A.equal(999 - B.io.vita, 7); B = apri(""); B.ne[0].g = 1; G.passa(B); A.equal(B.io.vita, 999);
  B = apri("muro"); B.io.s = 500; G.passa(B); A.ok(B.io.s > 400); A.equal(B.io.w, 1);
  B = apri("colata"); B.ne[0].k = 5; G.passa(B); A.equal(B.ne[0].k, 5);
  B = apri("nudi"); G.passa(B); A.deepEqual([B.io.v, B.ne[0].v], [1, 1]);
  B = apri("fretta"); B.ne[0].g = 0; const h = B.ne[0].h; for (let i = 0; i < 3; i++) G.passa(B); A.equal(B.ne[0].h, h + 3);
  const col = tutte.filter(i => i.startsWith("cur|") && G.mossa(i).e.length === 1 && G.mossa(i).e[0][0] === "d" && !G.mossa(i).e[0][2]).slice(0, 3);
  A.equal(col.length, 3);
  B = apri("misto"); mano(B, ...col); G.gioca(B, B.mano[0].u, 0); A.equal(G.costo(B, B.mano[0]), G.mossa(col[1]).c + 1);
  B = apri("pogo"); B.ne[0].s = 0; mano(B, col[0]); let v = B.ne[0].vita; G.gioca(B, B.mano[0].u, 0); A.equal(v - B.ne[0].vita, G.mossa(col[0]).e[0][1] + 1 + 2); A.equal(B.io.vita, 998);
  B = apri("bis"); B.ne[0].s = 0; B.batt = 9; mano(B, ...col); G.gioca(B, B.mano[0].u, 0); G.gioca(B, B.mano[0].u, 0); v = B.ne[0].vita; G.gioca(B, B.mano[0].u, 0); A.equal(v - B.ne[0].vita, 2 * (G.mossa(col[2]).e[0][1] + 1));
});

test("Stagione: la parata toglie un quarto o metà del colpo e carica il Drop; la Salita non si ferma mai", () => {
  const M = G.completa([], tutte, "droppino"),
    apri = (chi, st = 1) => { const P = st ? G.stagione(chi, M, 7, 1) : G.nuova(chi, tutte, 7), [B] = G.lotta(P, ["muto"]); B.ne[0].g = 0; B.io.vita = B.io.max = 999; return [P, B]; },
    dopo = (q, st) => { const [P, B] = apri("droppino", st); let n = 0; const d = G.piano(B, B.ne[0]).a[0]; G.passa(B, () => (n++, q)); return [999 - B.io.vita, n, P.dr || 0, d]; };
  const [v0, n0, , d] = dopo(0);
  A.deepEqual([v0, n0], [d, 1]);
  A.deepEqual(dopo(1).slice(0, 3), [Math.ceil(d * 0.75), 1, 1]);
  A.deepEqual(dopo(2).slice(0, 3), [Math.ceil(d * 0.5), 1, 2]);
  A.equal(dopo(2, 0)[1], 0);
  let [P, B] = apri("droppino");
  A.equal(G.sgancia(B), null, "vuoto non parte");
  const fa = (chi, f) => { [P, B] = apri(chi); P.dr = G.DROP.pieno; B.ne[0].vita = B.ne[0].max = 500; B.ne[0].s = 0; f(); const L = G.sgancia(B); A.ok(L); A.equal(P.dr, 0); };
  fa("droppino", () => (B.suonate = 3)); A.equal(B.ne[0].vita, 500 - 24);
  let mano, batt; fa("droppina", () => ((mano = B.mano.map(c => c.u)), (batt = B.batt))); A.equal(B.batt, batt + 1); A.equal(B.mano.length, 5); A.ok(!B.mano.some(c => mano.includes(c.u)));
  fa("skizzo", () => (B.ne[0].k = 4)); A.deepEqual([B.ne[0].vita, B.ne[0].k], [493, 7]);
});

test("Stagione: l'attacco a tempo fa un quarto o metà in più, e il rumore abbassa l'ultimo colpo del Silenzio fino a 12", () => {
  const M = G.completa([], tutte, "droppino"), id = tutte.find(i => i.startsWith("cur|") && G.mossa(i).e.length === 1 && G.mossa(i).e[0][0] === "d" && !G.mossa(i).e[0][2]), d = G.mossa(id).e[0][1] + 1;
  const fa = (q, st) => { const P = st ? G.stagione("droppino", M, 7, 1) : G.nuova("droppino", tutte, 7), [B] = G.lotta(P, ["muto"]); B.ne[0].vita = B.ne[0].max = 500; B.ne[0].s = 0; B.mano = [{ u: 900, id, su: 0 }]; G.gioca(B, 900, 0, q); return 500 - B.ne[0].vita; };
  A.deepEqual([fa(0, 1), fa(1, 1), fa(2, 1), fa(2, 0)], [d, Math.round(d * 1.25), Math.round(d * 1.5), d]);
  const ru = q => { const [B] = G.lotta(G.stagione("droppino", M, 7, 1), ["silenzio"]), n = B.ne[0]; B.io.vita = B.io.max = 999; n.fa = 2; n.g = 1; let r; const x = G.piano(B, n).a[0]; G.passa(B, y => ((r = y.r), q)); return [r, x - (999 - B.io.vita)]; };
  A.deepEqual([ru(0), ru(7), ru(40)], [["rumore", 0], ["rumore", 7], ["rumore", 12]]);
  for (const t in G.NEMICI) if (G.NEMICI[t].ri) A.ok(["salta", "ferma", "buio", "svelto", "tacche"].includes(G.NEMICI[t].ri));
});

test("Stagione: chi perde una data ritrova i nemici più deboli del 3% a volta, fino al 15%", () => {
  const M = G.completa([], tutte, "droppino"), v = k => G.lotta(G.stagione("droppino", M, 7, 5, "2027-01", k), ["silenzio"])[0].ne[0].vita;
  A.deepEqual([0, 1, 5, 9].map(k => +G.spinte(k).toFixed(2)), [0, 0.03, 0.15, 0.15]);
  A.ok(v(0) > v(1) && v(1) > v(5)); A.equal(v(5), v(9));
});

/* gli artisti cantano, non fanno danni (Luca, 1 gen 2027) */
test("nei testi del gioco nessuno fa danni", () => {
  const NO = /\b(dann[oi]|colp(o|i|isce|isci|irti|ire)|attacc(a|hi|are) a tempo|abbattut\w+|butti giù)\b/i,
    fogli = JSON.stringify([G.PAROLE, G.CHI, G.GADGET, G.DROP, G.SERATE, G.PLATINO, G.DUETTI]);
  A.equal((fogli.replace(/"(t|fu)":"[^"]*"/g, "").match(NO) || [""])[0], "");
  for (const [o, n, t] of [["d", 1], ["d", 7], ["d", 3, 2], ["da", 5]]) A.match(G.testo({ k: "gold", e: [[o, n, t]] }), /^Canta \d+ not[ae]/);
});
