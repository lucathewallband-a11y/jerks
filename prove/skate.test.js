// Drop in: la pista si può sempre finire, e quanto è difficile. node --test prove/skate.test.js   (GIRI=500 per più partite)
const test = require("node:test"),
  ok = require("node:assert"),
  R = require("../skategiro.js"),
  N = +process.env.GIRI || 120;
/* gioca da solo: vede l'ostacolo, salta a "tempo" secondi da lui con un errore err, e ogni tanto si distrae */
const partita = (luogo, seme, err, dist) => {
  const p = R.pista(luogo, seme),
    s = R.nuovo(p),
    casi = p.cose.map(() => [(Math.random() + Math.random() + Math.random() - 1.5) * 1.6 * err, Math.random() < dist]),
    gob = p.gobbe.map(g => g.x + g.w / 2);
  const fatti = new Set();
  for (let i = 0; i < 120 * 60 && !s.fine; i++) {
    let tocco = false;
    p.cose.forEach((c, k) => {
      if (fatti.has(k)) return;
      const q = p.cose[k - 1],
        sopra = q && q.su && !c.su && c.x - q.x - q.w < s.v * 0.3;
      const quando = sopra ? q.x + q.w - 26 + casi[k][0] * s.v * 0.6 : c.x + (c.su ? -s.v * 0.2 : c.w / 2 - s.v * 0.335) + casi[k][0] * s.v;
      if (s.x >= quando) {
        fatti.add(k);
        if (!casi[k][1]) tocco = true;
      }
    });
    gob.forEach((x, k) => {
      if (fatti.has("g" + k) || s.x < x) return;
      fatti.add("g" + k);
      if (!gob.some(y => y > x && y < x + 400)) tocco = true;
    });
    R.passo(s, { tocco, giu: tocco });
  }
  return s;
};
for (const l of Object.keys(R.LUOGHI)) {
  test(l + ": chi gioca perfetto non cade mai e vince", () => {
    for (let i = 1; i <= N; i++) {
      const s = partita(l, i * 7919, 0, 0);
      ok.equal(s.fine, "vinta", `seme ${i}: ${s.prese}/${s.p.serve}, cadute ${s.cadute}`);
      ok.equal(s.cadute, 0, "seme " + i);
      ok.ok(s.t > 25 && s.t < 38, "dura " + s.t);
    }
  });
  test(l + ": chi gioca normale vince spesso, chi si distrae no", () => {
    const q = (e, d) => [...Array(N)].filter((_, i) => partita(l, i * 31 + 5, e, d).fine === "vinta").length / N,
      bene = q(0.07, 0.06),
      male = q(0.13, 0.25);
    console.log(l, "normale", bene.toFixed(2), "distratto", male.toFixed(2));
    ok.ok(bene > 0.5 && male < 0.5);
  });
  test(l + ": chi non tocca perde", () => ok.equal(partita(l, 3, 0, 1).fine, "persa"));
}
/* dall'iPhone di chi ha giocato: un salto tenuto proprio prima della rampa la scavalcava e si andava dritti per sempre */
test("il finale arriva sempre, anche premendo a caso e saltando sulla rampa", () => {
  for (const l of Object.keys(R.LUOGHI))
    for (let k = 1; k <= N; k++) {
      const s = R.nuovo(R.pista(l, k * 97));
      let giu = 0;
      for (let i = 0; i < 120 * 60 && !s.fine; i++) {
        const tocco = Math.random() < 0.02 || (!s.saltato && s.x > s.p.fine - 42 - (k % 90) && (s.saltato = true));
        if (tocco) giu = Math.random() * 40;
        R.passo(s, { tocco, giu: giu-- > 0 });
      }
      ok.ok(s.fine, l + " " + k);
    }
});
