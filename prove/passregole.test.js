// I consigli del Drop Pass (passregole.js): mosse sempre permesse, numeri veri, e chi li segue vince di più.   node --test prove/passregole.test.js   GIRI=40 per misurare meglio
const { test } = require("node:test"),
  A = require("node:assert"),
  fs = require("fs"),
  path = require("path"),
  Q = path.join(__dirname, ".."),
  PR = require("../passregole.js"),
  T = require("../traptenregole.js"),
  K = require("../skategiro.js"),
  GIRI = +process.env.GIRI || 6;
global.window = global;
(0, eval)(fs.readFileSync(Q + "/giocoregole.js", "utf8"));
const G = window.DRPGR,
  J = f => JSON.parse(fs.readFileSync(Q + "/" + f, "utf8")),
  gocce = J("gocce.json"),
  tutte = J("giococarte.json");
G.gocce(id => gocce[id.split("|")[1]] || 1);
G.stagioni(J("stagioni.json"));
const pulito = t => A.ok(t && !/undefined|NaN|null|Dropp/.test(t), t);
test("Drop the silence: battaglie intere seguendo i consigli", () => {
  const S = PR.silenzio(G);
  let vinte = 0,
    tot = 0,
    sbagli = 0;
  for (const chi in G.CHI)
    for (let i = 0; i < GIRI; i++)
      for (const N of [["skip"], ["ronzio", "skip"], ["buffering"], ["muto", "fischio"], ["tormentone"], ["playback"], ["silenzio"]]) {
        const P = G.nuova(chi, tutte, i * 77 + 5);
        P.tipo = N[0] === "silenzio" ? "boss" : "b";
        for (let k = 0; k < 6; k++) P.mazzo.push([G.offri(P, P, tutte, 3, false)[0], k % 2]);
        const [B] = G.lotta(P, N);
        while (!B.fine) {
          A.ok(B.turno < 60);
          const inizio = S.copia(B);
          for (;;) {
            const c = S.consiglio(B);
            if (!c) break;
            pulito(c.t + c.p);
            if (c.turbo) {
              A.ok(G.accendi(B));
              continue;
            }
            if (!c.L.length) break;
            /* quello che promette: se dice quanta vita si perde, è così */
            const m = /Perdi (\d+) di vita invece di (\d+)/.exec(c.p);
            if (m) {
              const X = S.copia(B);
              A.equal(S.perde(X), +m[2]);
              c.L.forEach(x => A.ok(G.gioca(X, x.u, x.a)));
              A.equal(S.perde(X), +m[1]);
            }
            A.ok(G.gioca(B, c.L[0].u, c.L[0].a), "mossa non permessa");
            G.aTempo(B);
            if (B.fine) break;
          }
          if (B.fine) break;
          const s = S.sbaglio(inizio, B);
          if (s) sbagli++, A.ok(s.c || s.p - s.q > 5);
          G.passa(B);
        }
        tot++;
        vinte += B.fine > 0;
      }
  console.log(`battaglie vinte ${vinte} su ${tot}, turni segnati come sbagliati ${sbagli}`);
  A.ok(vinte / tot > 0.85);
});
test("Drop the silence: lo sbaglio è vero", () => {
  const S = PR.silenzio(G);
  let n = 0;
  for (let i = 0; i < 60; i++) {
    const P = G.nuova("droppino", tutte, i + 1),
      [B] = G.lotta(P, ["skip", "muto"]),
      I = S.copia(B),
      s = S.sbaglio(I, B); // non ha giocato niente
    if (!s) continue;
    n++;
    const X = S.copia(I);
    s.L.forEach(id => {
      const c = X.mano.find(c => c.id === id);
      A.ok(c && G.gioca(X, c.u, 0));
    });
    A.ok(s.c ? X.fine > 0 : S.perde(X) === s.q);
  }
  A.ok(n > 5);
});
test("Trap Ten: muri interi seguendo i consigli", () => {
  const C = PR.trapten(T);
  let vinti = 0,
    tot = 0;
  for (const l of [6, 60, 140])
    for (let b = 0; b < 4; b++)
      for (let i = 0; i < Math.ceil(GIRI / 3); i++) {
        let M = T.nuovo(l, i, undefined, 0, b);
        C.azzera();
        for (let g = 0; ; g++) {
          A.ok(g < 600);
          const c = C.consiglio(M, 15);
          if (!c) break;
          pulito(c.t + c.p);
          const d = /DROP va a (\d+) su (\d+)/.exec(c.p),
            N = c.m ? T.spegni(M, ...c.m) : c.drop ? T.drop(M, c.drop) : c.piu ? { M: T.aggiungi(M) } : T.spacca(M, c.lava);
          A.ok(N && N.M, "mossa non permessa");
          if (d) A.equal(N.M.d, +d[1]);
          M = N.M;
        }
        tot++;
        vinti += !T.accese(M);
      }
  console.log(`muri finiti ${vinti} su ${tot}`);
  A.ok(vinti / tot > 0.7);
});
test("Skate Drop: il motivo della caduta è vero", () => {
  const S = PR.skate(K),
    R = T.caso(9),
    o = {};
  let giusti = 0,
    tot = 0;
  for (let i = 0; i < GIRI * 6; i++) {
    const p = K.pista("napoli", i + 1, 1 + (i % 10), "napoli");
    let s = K.nuovo(p),
      fino = -1,
      salto = null,
      foto = null,
      fatto = null;
    const futuro = () => [...p.cose, ...p.buche].filter(c => !c.su && c.tiene && c !== fatto && c.x > s.x).sort((a, b) => a.x - b.x)[0];
    for (let g = 0; g < 20000 && !s.fine; g++) {
      const c = futuro();
      let tocco = false;
      if (c && s.terra && !s.su && s.cad <= 0) {
        const x0 = (c.nome ? c.x - s.v * 0.05 : c.x + c.w / 2 - s.v * K.cima(c.tiene)) + (i % 3 ? 0 : (R() - 0.5) * 0.5 * s.v);
        if (s.x >= x0) {
          fatto = c;
          tocco = true;
          fino = s.t + c.tiene * (i % 3 === 1 ? R() : 1);
          foto = structuredClone({ ...s, p });
        }
      }
      K.passo(s, { tocco, giu: s.t <= fino });
      if (s.ev.includes("salto")) salto = { x0: s.x0, t: 0, v: s.v, da: s.t };
      if (salto && s.tiene) salto.t = s.t - salto.da;
      if (s.ev.includes("cade") && s.colpa && s.colpa.tiene) {
        const q = S.colpa(s.colpa, salto && s.t - salto.da < 1.6 ? salto : { v: s.v });
        o[q] = (o[q] || 0) + 1;
        if (q === "poco" && foto && fatto === s.colpa) {
          /* stesso salto, dito giù il giusto: deve passare */
          const z = foto,
            f = z.t + s.colpa.tiene,
            n = z.cadute;
          for (let k = 0, t = true; k < 400 && z.x < s.colpa.x + s.colpa.w + 10; k++, t = false) K.passo(z, { tocco: t, giu: z.t <= f });
          tot++;
          giusti += z.cadute === n;
        }
      }
    }
  }
  console.log("cadute", JSON.stringify(o), `"tieni giù di più" vero ${giusti} su ${tot}`);
  A.ok(tot > 3 && giusti / tot > 0.9);
  for (const c of [0.05, 0.1, 0.19, 0.45]) for (const k of [{ c: "onda" }, { nome: "x" }, {}, { c: "capo" }, { c: "cassa" }]) pulito(S.consiglio({ ...k, tiene: c }).join(" "));
});
