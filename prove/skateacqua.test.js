// L'acquedotto di Skate Drop: i labirinti si finiscono tutti, e chi non tocca lo schermo sbaglia. node --test prove/skateacqua.test.js
const test = require("node:test"),
  ok = require("node:assert");
global.window = global;
require("../skateacquaregole.js");
const R = global.DRPSKACQR;
/* un giocatore che salta al momento giusto */
const gioca = (n, seme, bravo) => {
  const s = R.nuova(R.fai(n, seme)),
    visti = new Set();
  let su = -1;
  while (!s.fine && s.t < 120) {
    const e = s.e,
      k = e.M0 + "-" + s.volta;
    if (bravo && s.modo === "va" && e.buona) {
      for (const c of e.cose) if (!visti.has(k + c.s) && c.s > s.s && (c.s - c.w / 2 - s.s) / s.v < 0.12) visti.add(k + c.s), R.giu(s), (su = s.t + 0.11);
      const q = e.nodo;
      if (q && !visti.has(k)) {
        const v = q.vie[q.giusta];
        if (v.dove !== "giu" && (e.len - s.s) / s.v < (v.q > 80 ? 0.28 : v.q ? 0.22 : 0.12)) visti.add(k), R.giu(s), (su = s.t + (v.q > 80 ? 0.36 : v.q ? 0.2 : q.tipo === "tre" ? 0.05 : 0.12));
      }
    }
    if (su > 0 && s.t >= su) R.su(s), (su = -1);
    R.passo(s);
  }
  return s;
};
for (let n = 1; n <= 5; n++)
  test("acquedotto " + n, () => {
    let fermi = 0;
    for (let i = 0; i < 12; i++) {
      const p = R.fai(n, i);
      ok.ok(R.libero(p), "tubi che si toccano " + i);
      ok.equal(p.nodi.length, R.LAB[n].b);
      const s = gioca(n, i, true);
      ok.ok(s.fine, "bloccato " + i);
      ok.equal(s.fine.sbagli, 0, "sbaglia " + i);
      ok.ok(s.fine.tempo < 32, "troppo lungo " + i);
      const f = gioca(n, i, false);
      ok.ok(f.fine, "chi sta fermo resta dentro " + i);
      fermi += f.fine.sbagli;
    }
    ok.ok(fermi >= 12);
  });
