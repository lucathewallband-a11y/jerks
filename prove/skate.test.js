// Skate Drop: la pista si può sempre finire, e quanto è difficile. node --test prove/skate.test.js   (GIRI=500 per più partite)
const test = require("node:test"),
  ok = require("node:assert"),
  R = require("../skategiro.js"),
  N = +process.env.GIRI || 120;
/* gioca da solo: vede l'ostacolo, salta a "tempo" secondi da lui con un errore err, tiene il dito più o meno, e ogni tanto si distrae */
const partita = (luogo, seme, err, dist, sordo, liv, chi, carta) => {
  const liv0 = (liv || 1) + err * 1000;
  const p = R.pista(luogo, seme, liv, chi, carta),
    s = R.nuovo(p),
    /* il caso parte dal seme: la stessa prova dà sempre lo stesso risultato */
    caso = (x => () => ((x = (x * 1664525 + 1013904223) >>> 0), x / 4294967296))(Math.round(seme * 7919 + liv0 * 104729) + 1),
    gauss = () => (caso() + caso() + caso() - 1.5) * 1.6,
    F = [
      ...p.cose,
      /* i gap: si salta vicino al bordo della rampa */
      ...p.buche.map(b => ({ buca: 1, x: b.x, w: b.w, tiene: b.tiene })),
      /* le pozzanghere */
      ...p.bagni.map(b => ({ x: b.x, w: b.w, tiene: b.tiene })),
      /* la carta lungo la strada: un salto lungo */
      ...(p.carta ? [{ x: p.carta.x, w: 0, tiene: R.TANTO }] : []),
      /* i cavi: un salto medio, se sono aperti */
      ...p.vie.filter(v => v.tipo === "cavo").map(v => ({ cavo: 1, x: v.x + 50, w: 0, tiene: R.MEDIO })),
      /* la birra per terra si salta come un ostacolo */
      ...p.birre.filter(b => b.y < 60).map(b => ({ x: b.x - 15, w: 30, b: 1 })),
      ...p.gobbe.filter(g => !g.dolce && !p.gobbe.some(o => !o.dolce && o.x > g.x && o.x < g.x + 480)).map(g => ({ gobba: 1, x: g.x + g.w / 2, w: 0 }))
    ].map(f => {
      const giusto = f.tiene || (f.gobba ? R.MEDIO : R.POCO),
        /* chi non ha capito il vademecum preme sempre uguale */
        premuto = sordo ? 0.2 : Math.max(0.03, giusto + gauss() * err * 0.8);
      return { ...f, e: gauss() * err, no: caso() < dist, tiene: premuto, giusto };
    });
  let giu = 0;
  for (let i = 0; i < 120 * 90 && !s.fine; i++) {
    let tocco = false;
    for (const f of F) {
      if (f.ok) continue;
      const quando = f.buca ? f.x - 0.07 * s.v + f.e * s.v * 0.6 : f.gobba ? f.x : f.x + (f.su ? -s.v * 0.2 : f.w / 2 - s.v * R.cima(f.giusto)) + f.e * s.v;
      if (s.x < quando) continue;
      f.ok = 1;
      /* chi è nel tunnel o sul cavo lascia stare la strada sotto */
      if ((s.su && s.su.via) || (f.cavo && !R.aperta(s))) continue;
      if (!f.no) (tocco = true), (giu = f.tiene);
    }
    giu -= R.DT;
    /* in volo fa un giro o due */
    if (s.alto && !s.gira && s.giri < (s.inEvo ? (err < 0.03 ? 4 : err < 0.08 ? 3 : err < 0.12 ? 2 : 1) : err < 0.08 ? 2 : err < 0.12 ? 1 : i % 2) && (s.inEvo || s.vy < 700 - s.giri * 700) && caso() < 0.2) tocco = true;
    R.passo(s, { tocco, giu: giu > 0 });
    for (const e of s.ev) /^(super|evoluzione|gap|combo|giro|lancio|entra|aggancia|cade)/.test(e) && ((s.conta = s.conta || {})[e.replace(/\d.*/, "")] = (s.conta[e.replace(/\d.*/, "")] || 0) + 1);
    s.passi = (s.passi || 0) + 1;
    s.forte = (s.forte || 0) + (s.v > 470);
    if (s.ev.includes("turbo")) s.scatti = (s.scatti || 0) + 1;
  }
  return s;
};
for (const l of Object.keys(R.LUOGHI)) {
  test(l + ": chi gioca perfetto non cade mai e vince", () => {
    let T = 0;
    const C = {};
    for (let i = 1; i <= N; i++) {
      const s = partita(l, i * 7919, 0, 0),
        p = s.p;
      ok.equal(s.fine, "vinta", `seme ${i}: ${s.prese}/${p.serve}, cadute ${s.cadute}`);
      ok.equal(s.cadute, 0, "seme " + i);
      ok.ok(s.t > (l === "pavia" || l === "milano" ? 27 : 33) && s.t < 70, "dura " + s.t);
      ok.ok(p.gocce.length <= 40 && p.gocce.length >= 34, "lattine " + p.gocce.length);
      ok.ok(s.scatti >= 5, "scatti " + s.scatti);
      ok.ok(p.cose.filter(c => ["vecchio", "falco", "squalo", "capo"].includes(c.c)).length >= 2, "vecchietti");
      ok.ok(p.birre.length >= 2 && p.birre.length <= 11, "birre " + p.birre.length);
      ok.ok(p.buche.length >= 2 && p.vie.length >= 2, "gap e vie " + p.buche.length + " " + p.vie.length);
      for (const k in s.conta) C[k] = (C[k] || 0) + s.conta[k] / N;
      T += s.t;
    }
    console.log(l, "dura in media", (T / N).toFixed(1), JSON.stringify(C, (k, v) => (typeof v === "number" ? +v.toFixed(1) : v)));
  });
  test(l + ": chi gioca normale vince spesso, chi si distrae no", () => {
    const q = (e, d, o) => {
        const S = [...Array(N)].map((_, i) => partita(l, i * 31 + 5, e, d, o));
        return [S.filter(s => s.fine === "vinta").length / N, S.reduce((a, s) => a + (s.scatti || 0), 0) / N, S.reduce((a, s) => a + s.prese / s.p.gocce.length, 0) / N, S.reduce((a, s) => a + s.forte / s.passi, 0) / N, S.reduce((a, s) => a + s.cadute, 0) / N];
      },
      bene = q(0.07, 0.06),
      prima = q(0.1, 0.14), // le prime partite
      male = q(0.13, 0.25),
      sordo = q(0.07, 0.06, 1);
    console.log(l, "normale: vince, scatti, lattine, tempo di corsa forte, cadute", bene.map(x => x.toFixed(2)).join(" "), "| prime partite", prima.map(x => x.toFixed(2)).join(" "), "| distratto", male.map(x => x.toFixed(2)).join(" "), "| preme sempre uguale", sordo.map(x => x.toFixed(2)).join(" "));
    /* chi comincia vince meno di prima: dal 2 gen 2027 alla quarta caduta lo skate si rompe. Era 0.7 */
    /* Pavia è la difficile (Luca: "difficilissima da fare") */
    const dura = l === "pavia" || l === "milano";
    ok.ok(bene[0] > (dura ? 0.75 : 0.9) && prima[0] > (dura ? 0.15 : 0.6) && male[0] >= (dura ? 0 : 0.2) && male[0] < (dura ? 0.5 : 0.65) && sordo[2] < bene[2] - (l === "milano" ? 0 : 0.02) && bene[1] >= 3);
  });
  test(l + ": chi non tocca perde", () => ok.equal(partita(l, 3, 0, 1).fine, "persa"));
}
/* Luca, 2 gen 2027: chi tocca a caso non arriva a casa, e alla quarta caduta lo skate si rompe */
test("chi tocca a caso viene preso, chi gioca bene no", () => {
  for (const l of Object.keys(R.LUOGHI)) {
    let presi = 0;
    for (let k = 1; k <= N; k++) {
      const s = R.nuovo(R.pista(l, k * 97, 4)),
        r = (z => () => (z = (z * 16807) % 2147483647) / 2147483647)(k * 7919);
      let giu = 0;
      for (let i = 0; i < 120 * 90 && !s.fine; i++) {
        const tocco = r() < 5 / 120;
        if (tocco) giu = 4 + r() * 40;
        R.passo(s, { tocco, giu: giu-- > 0 });
      }
      presi += !!s.preso;
    }
    ok.ok(presi / N > 0.9, l + " presi " + presi + "/" + N);
    const bravi = [...Array(N)].filter((_, i) => partita(l, i * 31 + 5, 0.045, 0.025, 0, 1).preso).length;
    ok.ok(bravi / N < 0.05, l + " bravi presi " + bravi);
  }
});
test("alla quarta caduta lo skate si rompe, anche a un passo da casa; con la vita extra è nuovo", () => {
  const p = R.pista("roma", 5, 1),
    s = R.nuovo(p);
  for (let k = 1; k <= 4; k++) {
    s.guai = s.addosso = s.inv = s.cad = 0;
    s.x = p.fine - 400 + k;
    s.y = R.terra(p, s.x)[0];
    s.terra = true;
    s.su = null;
    p.cose.push({ c: "coni", x: s.x - 20, w: 60, h: 60 });
    for (let i = 0; i < 6 && s.crepe < k; i++) R.passo(s, {});
    ok.equal(s.crepe, k);
    ok.equal(s.fine, k < 4 ? "" : "persa");
  }
  ok.equal(s.preso, 1);
  ok.equal(R.rialza(R.pista("roma", 5, 1), s).crepe, 0);
});
test("poco, medio, tanto: tre salti ben diversi, e si sale subito", () => {
  const alto = giu => {
    const s = R.nuovo({ cose: [], birre: [], gocce: [], gobbe: [], fine: 1e6, serve: 1 });
    let m = 0;
    for (let i = 0; i < 120; i++) {
      R.passo(s, { tocco: !i, giu: i * R.DT <= giu });
      if (!i) ok.ok(s.y > 0, "parte nel passo del tocco");
      m = Math.max(m, s.y);
    }
    return m;
  };
  const [a, b, c] = [alto(R.POCO), alto(R.MEDIO), alto(R.TANTO)];
  ok.ok(a > 65 && a < 105 && b > a + 45 && c > b + 45, [a, b, c].join());
});
test("la birra rallenta, cinque lattine fanno correre", () => {
  const giro = (gocce, birre) => {
    const s = R.nuovo({ cose: [], birre, gocce, gobbe: [], fine: 1e6, serve: 1 });
    for (let i = 0; i < 240; i++) R.passo(s, {});
    return s.v;
  };
  const q = giro([], []);
  ok.ok(giro([], [{ x: 200, y: 40 }]) < q * 0.8);
  ok.ok(giro([1, 2, 3, 4, 5].map(i => ({ x: i * 60, y: 50 })), []) > q * 1.15);
});
/* dall'iPhone di chi ha giocato: un salto tenuto proprio prima della rampa la scavalcava e si andava dritti per sempre */
test("il finale arriva sempre, anche premendo a caso e saltando sulla rampa", () => {
  for (const l of Object.keys(R.LUOGHI))
    for (let k = 1; k <= N; k++) {
      const s = R.nuovo(R.pista(l, k * 97));
      let giu = 0,
        fatto = false;
      for (let i = 0; i < 120 * 90 && !s.fine; i++) {
        const tocco = Math.random() < 0.02 || (!fatto && s.x > s.p.fine - 42 - (k % 90) && (fatto = true));
        if (tocco) giu = Math.random() * 40;
        R.passo(s, { tocco, giu: giu-- > 0 });
      }
      ok.ok(s.fine, l + " " + k);
    }
});
test("la spinta: porta avanti, si ricarica, annulla il salto appena partito e in aria allunga", () => {
  const P = { cose: [], birre: [], gocce: [], gobbe: [], fine: 1e6, serve: 1 },
    giro = (f, n = 240) => {
      const s = R.nuovo(P);
      s.alta = 0;
      for (let i = 0; i < n; i++) R.passo(s, f(i)), (s.alta = Math.max(s.alta, s.y));
      return s;
    };
  const nulla = giro(() => ({})),
    una = giro(i => ({ spinta: i === 5 })),
    tante = giro(i => ({ spinta: true }));
  ok.ok(una.x - nulla.x > 60 && una.x - nulla.x < 160, "avanti " + (una.x - nulla.x));
  ok.equal(tante.spinte, 1);
  /* il dito corre a destra dopo 30 millesimi: il salto non si vede */
  const sporco = giro(i => ({ tocco: !i, giu: i < 4, annulla: i === 4, spinta: i === 4 }));
  ok.ok(sporco.alta < 32 && sporco.spinte === 1, "alto " + sporco.alta);
  const lungo = (q, n = 0) => {
    const s = R.nuovo(P);
    for (let i = 0; i < 300; i++) if (R.passo(s, { tocco: !i, giu: i < 54, spinta: q && i === 20 }).ev.includes("terra")) return s.x;
  };
  ok.ok(lungo(1) > lungo(0) * 1.05, "in aria " + lungo(1) + " " + lungo(0));
});

test("il punteggio: un milione è il tetto, e chi gioca bene fa molto di più di chi si distrae", () => {
  const med = (e, d, v) => [...Array(40)].map((_, i) => partita(["napoli", "roma"][i % 2], i * 31 + 5, e, d, 0, v, ["napoli", "modena", "roma"][i % 3]).punti).sort((a, b) => a - b);
  const A = med(0, 0, 1),
    B = med(0.07, 0.06, 1),
    C = med(0.13, 0.25, 1),
    Z = med(0, 0, 30);
  console.log("punti: perfetto", A[20], "normale", B[20], "distratto", C[20], "perfetto ai livelli alti", Z[20], Z[39]);
  ok.ok(Math.max(...A, ...Z) <= R.MILIONE && A[20] > B[20] && B[20] > C[20] * 2);
});
test("le evoluzioni: solo col super bonus, e cadere lo spegne", () => {
  let fatte = 0;
  for (let i = 1; i < 30; i++) {
    const s = partita("napoli", i * 77, 0.02, 0, 0, 1, "roma");
    fatte += s.evoluzioni;
  }
  ok.ok(fatte > 30, "evoluzioni " + fatte);
  const p = R.pista("napoli", 9, 1, "napoli"),
    s = R.nuovo(p),
    g = p.evo[0];
  s.x = g.x - 50;
  for (let i = 0; i < 300; i++) R.passo(s, { tocco: false, giu: false });
  ok.equal(s.evoluzioni, 0);
  ok.equal(s.inEvo || false, false);
});
test("le skill: LAVA spacca con lo scatto, PUNK salta due volte", () => {
  const prova = chi => {
    const s = R.nuovo({ chi, sk: R.SKILL[chi], cose: [{ c: "onda", x: 200, w: 140, h: 90, su: 0 }], birre: [], gocce: [], gobbe: [], rampe: [], buche: [], vie: [], evo: [], fine: 1e6, serve: 1, q: 0 });
    s.turbo = 2;
    for (let i = 0; i < 90; i++) R.passo(s, { tocco: false, giu: false });
    return s.cadute;
  };
  ok.equal(prova("napoli"), 0);
  ok.equal(prova("roma"), 1);
  const alto = chi => {
    const s = R.nuovo({ chi, sk: R.SKILL[chi], cose: [], birre: [], gocce: [], gobbe: [], fine: 1e6, serve: 1 });
    let m = 0;
    for (let i = 0; i < 120; i++) R.passo(s, { tocco: i === 0 || i === 30, giu: i < 60 }), (m = Math.max(m, s.y));
    return m;
  };
  ok.ok(alto("modena") > alto("napoli") + 40);
});

test("ogni città ha 10 livelli: la prima è per tutti, l'ultima per pochi e mai impossibile", () => {
  const vince = (l, liv, e, d) => {
    let w = 0;
    const n = Math.max(24, N >> 1);
    for (let i = 0; i < n; i++) w += partita(l, i * 31 + 5, e, d, 0, liv, ["napoli", "modena", "roma"][i % 3]).fine === "vinta";
    return w / n;
  };
  for (const l of Object.keys(R.LUOGHI)) {
    const [a, b, c] = [1, 6, 10].map(n => vince(l, n, 0.045, 0.025));
    ok.ok(a > 0.9 && b > 0.5 && c < 0.75 && c < a - 0.25, l + " " + [a, b, c]);
    ok.ok(vince(l, 10, 0, 0) > 0.08, l + ": l'ultimo si può vincere");
  }
});
test("la carta lungo la strada: solo se chiesta, e si può prendere arrivando a casa", () => {
  ok.equal(R.pista("roma", 5, 10, "roma").carta, null);
  for (const l of Object.keys(R.LUOGHI))
    for (const q of [5, 8, 10]) {
      let presa = 0,
        casa = 0;
      for (let i = 1; i <= 24; i++) {
        const s = partita(l, i * 97, 0, 0, 0, q, ["napoli", "modena", "roma"][i % 3], true);
        ok.ok(s.p.carta, "c'è sempre");
        presa += s.carta;
        casa += s.carta && s.fine === "vinta";
      }
      console.log(`# carta ${l} ${q}: presa ${presa}/24, a casa ${casa}/24`);
      ok.ok(casa > 0, l + " " + q);
    }
});

test("la mappa di ogni città sale di dieci piani, e a ogni bivio c'è una strada normale", () => {
  for (const q of ["napoli", "roma", "pavia", "bologna", "milano", "genova"]) {
    const M = R.mappa(q);
    ok.equal(M.length, R.PROVE);
    ok.equal(M[9].filter(Boolean).length, 1);
    ok.deepEqual(R.aperte(q, 0, ""), [0, 1, 2]);
    M.forEach((L, r) =>
      L.forEach((n, c) => {
        if (!n) return;
        if (r < 9) ok.ok(n.v.length && n.v.every(d => M[r + 1][d]) && n.v.some(d => !M[r + 1][d].t));
        if (r) ok.ok(M[r - 1].some(m => m && m.v.includes(c)));
        if (!r || r > 7) ok.ok(!n.t);
      })
    );
    /* chi aveva già vinto prima della mappa va dappertutto, chi ha finito non ha altro da aprire */
    ok.equal(R.aperte(q, 4, "").length, M[4].filter(Boolean).length);
    ok.deepEqual(R.aperte(q, 10, ""), []);
  }
});
test("la vita extra riparte prima, su strada libera, e si può ancora vincere", () => {
  for (const q of Object.keys(R.LUOGHI))
    for (let i = 1; i <= 12; i++) {
      const p = R.pista(q, i * 31, 1 + (i % 10), "napoli"),
        s = R.nuovo(p);
      while (!s.fine) R.passo(s, {}); // non tocca mai: persa
      const p2 = R.pista(q, i * 31, 1 + (i % 10), "napoli"),
        n = R.rialza(p2, s);
      ok(n.x < s.x && n.x <= p2.fine / 2 && n.fine === "" && n.guai === 0, q + i);
      /* chi raccoglie dopo quanto chiede il livello ce la fa */
      ok(n.prese + (p2.gocce.filter(g => g.x > n.x).length * p2.serve) / p2.gocce.length >= p2.serve, "lattine " + q + i);
      ok(n.vita && n.gara, "non conta per Gold Top");
      ok(n.y <= R.terra(p2, n.x)[0] + 1);
    }
});
test("chi tiene viva la combo il doppio fa combo più lunghe, e le lattine in regalo gli arrivano mentre cresce", () => {
  const medie = ["napoli", "genova"].map(chi => {
    let n = 0;
    for (let i = 0; i < 12; i++) n += partita("genova", i * 31 + 5, 0.045, 0.025, 0, 3, chi).meglio;
    return n / 12;
  });
  console.log("# combo più lunga, in media: " + medie);
  ok.ok(medie[1] > medie[0] * 1.15);
});
