// Trap Ten: le regole, e i muri che si possono finire davvero. node --test prove/trapten.test.js
const test = require("node:test"),
  ok = require("node:assert"),
  R = require("../traptenregole.js");
const muro = (n, s, x = {}) => ({ l: 1, n, s: s || "0".repeat(n.length), a: 0, i: 0, p: 0, f: 0, ...x });
test("si uniscono uguali o che fanno 10, solo se si vedono", () => {
  const M = muro("552837419" + "641298375");
  ok.ok(R.coppia(M, 0, 1), "uguali accanto");
  ok.ok(R.coppia(M, 6, 9) === false, "4 e 6 lontani non si vedono");
  ok.ok(!R.coppia(M, 0, 2) && !R.coppia(M, 0, 0));
  ok.ok(R.coppia(muro("123456789" + "987654321"), 0, 9), "1 sopra 9");
  ok.ok(R.coppia(muro("123456789" + "311111111"), 1, 9) === false, "2 e 3 non fanno 10");
  ok.ok(R.coppia(muro("123456789" + "381111111"), 1, 10), "2 sopra 8");
  ok.ok(R.coppia(muro("3" + "1".repeat(8) + "17" + "1".repeat(7)), 0, 10), "in diagonale");
});
test("si passa sopra alle spente, e leggendo si va a capo", () => {
  ok.ok(R.coppia(muro("411162222", "011100000"), 0, 4));
  ok.ok(!R.coppia(muro("411162222", "011000000"), 0, 4));
  ok.ok(R.coppia(muro("123123124" + "112212121", "000000000" + "110000000"), 8, 9) === false);
  ok.ok(R.coppia(muro("123123124" + "126212121", "000000000" + "110000000"), 8, 11), "dalla fine di una fila all'inizio dell'altra");
  /* in diagonale non si esce da un lato per rientrare dall'altro */
  ok.ok(!R.vede(muro("111111114" + "111111111" + "611111111"), 8).includes(18));
});
test("fila spenta cade, muro vuoto vince", () => {
  const e = R.spegni(muro("555555555" + "123", "001111111" + "000"), 0, 1);
  ok.deepEqual([e.M.n, e.M.s, e.file, e.vuoto], ["123", "000", [0], false]);
  ok.ok(R.spegni(muro("46"), 0, 1).vuoto);
  ok.equal(R.spegni(muro("47"), 0, 1), null);
});
test("il + riscrive i rimasti nell'ordine, e finiti i + senza coppie è persa", () => {
  const M = R.aggiungi(muro("12345", "01010", { a: 1 }));
  ok.deepEqual([M.n, M.s, M.a, M.f], ["12345135", "01010000", 0, 5]);
  ok.ok(R.perso(muro("12")) && !R.perso(muro("12", "", { a: 1 })) && !R.perso(muro("19")));
});
test("ogni muro dei 200 livelli si può finire", () => {
  for (let l = 1; l <= R.SEMI.length; l++)
    for (let t = 0; t < R.SEMI[l - 1].length; t++) {
      const r = R.caso(l * 97 + t),
        N = R.nuovo(l, t);
      ok.ok(R.buono(N));
      let vinto = false;
      for (let g = 0; g < 400 && !vinto; g++)
        for (let M = N; ; ) {
          const m = R.mosse(M);
          if (!m.length) {
            if (!M.a) break;
            M = R.aggiungi(M);
            continue;
          }
          const e = R.spegni(M, ...m[Math.floor(r() * m.length)]);
          if ((vinto = e.vuoto)) break;
          M = e.M;
        }
      ok.ok(vinto, `livello ${l}, muro ${t}`);
    }
  ok.ok(R.buono(R.nuovo(275, 3)) && R.buono(R.nuovo(1, 99)));
});
test("un muro salvato rotto non entra", () => {
  for (const x of [null, {}, muro("12a"), muro("12", "0"), muro("12", "11"), { ...muro("12"), a: -1 }, { ...muro("12"), n: "<b>" }]) ok.ok(!R.buono(x));
});

test("la mappa: venti gocce diverse, strade che si dividono, quattro carte in cima", () => {
  for (let g = 0; g < 20; g++) {
    const M = R.mappa(g);
    ok.equal(M.length, 10);
    ok.ok(M[9].every(Boolean), "quattro carte");
    M.forEach((L, r) =>
      L.forEach((q, c) => {
        if (!q) return;
        ok.ok(r === 9 ? !q.v.length : q.v.length && q.v.every(d => M[r + 1][d] && Math.abs(d - c) < 2), "ogni tappa porta da qualche parte");
        ok.ok(!r || M[r - 1].some(p => p && p.v.includes(c)), "e ci si arriva");
      })
    );
    M[0].forEach((q, c) => q && ok.ok(R.porta(M, 0, c).length > 1, "all'inizio non è già deciso"));
  }
  ok.notDeepEqual(R.mappa(0), R.mappa(1));
});

test("la mappa: si va solo dove porta la strada presa", () => {
  const M = R.mappa(0),
    a = R.aperte(0, "");
  ok.deepEqual(a, [0, 1, 2, 3].filter(c => M[0][c]));
  ok.deepEqual(R.aperte(1, String(a[0])), M[0][a[0]].v);
  ok.deepEqual(R.aperte(17, ""), [0, 1, 2, 3].filter(c => R.mappa(1)[7][c]), "chi c'era già sceglie adesso");
  ok.equal(R.segue(7, "01"), "-------", "la strada della mappa di prima non vale più");
  ok.ok(R.duro(0, 5, M[5].findLastIndex(Boolean)) >= R.duro(0, 0, a[0]));
});

test("le città: ognuna ha il suo carattere, i numeri vanno sempre a due a due", () => {
  const [na, ro, bo, pa] = [0, 1, 2, 3].map(b => R.nuovo(20, 0, undefined, 0, b));
  ok.equal(na.z, 2);
  ok.ok(ro.q.includes("1") && !ro.q.includes("2"));
  ok.ok(bo.q.includes("2") && !bo.q.includes("1"));
  ok.ok(pa.g > 0 && pa.n.length === na.n.length + 9);
  /* marmo: chiuso, poi si apre */
  let M = { l: 1, n: "557557123", s: "000000000", q: "001000000", a: 0, i: 0, p: 0, f: 0 };
  ok.ok(!R.coppia(M, 2, 5));
  let e = R.spegni(M, 0, 1);
  ok.deepEqual(e.aperti, [2]);
  ok.equal(e.M.q[2], "0");
  /* portici: il 3 vede il 7 attraverso l'arco */
  M = { l: 1, n: "317", s: "000", q: "020", a: 0, i: 0, p: 0, f: 0 };
  ok.ok(R.coppia(M, 0, 2));
  ok.ok(!R.coppia({ ...M, q: "000" }, 0, 2));
  /* lava: un numero solo, e chi ce l'ha non ha ancora perso */
  M = { l: 1, n: "3", s: "0", a: 0, i: 0, p: 0, f: 0, z: 1 };
  ok.ok(!R.perso(M));
  ok.ok(R.spacca(M, 0).vuoto);
  ok.equal(R.spacca({ ...M, z: 0 }, 0), null);
  /* il fiume: dopo FIUME coppie porta tre numeri */
  e = R.spegni({ l: 1, n: "551234678", s: "000000000", a: 0, i: 0, p: 0, f: 0, g: 1, h: R.FIUME - 1 }, 0, 1);
  ok.equal(e.porta, 3);
  ok.equal(e.M.n.length, 12);
  ok.equal(e.M.g, 0);
  ok.ok([na, ro, bo, pa, e.M].every(R.buono));
});
test("il DROP: sei coppie da 10 di fila, poi un numero sparisce tutto", () => {
  let M = muro("1928374655771", undefined, { d: 0 });
  for (let k = 0; k < 4; k++) M = R.spegni(M, M.s.indexOf("0"), M.s.indexOf("0") + 1).M;
  ok.equal(M.d, 4);
  /* il 5 col 5 fa 10: conta */
  ok.equal(R.spegni(muro("551", undefined, { d: 4 }), 0, 1).M.d, 5);
  /* due uguali che non fanno 10 rompono la serie, ma non un DROP già pieno */
  ok.equal(R.spegni(muro("771", undefined, { d: 4 }), 0, 1).M.d, 0);
  ok.equal(R.spegni(muro("771", undefined, { d: R.CARICA }), 0, 1).M.d, R.CARICA);
  ok.equal(R.drop(muro("7137", undefined, { d: R.CARICA - 1 }), "7"), null);
  const P = muro("7137", undefined, { d: R.CARICA, q: "0001" });
  ok.ok(!R.perso(P));
  const e = R.drop(P, "7");
  ok.deepEqual(e.L, [0, 3]);
  ok.equal(e.M.d, 0);
  ok.equal(e.M.s, "1001");
  ok.ok(R.perso(e.M));
});
test("i muri duri: più lunghi, senza aiuti, e si finiscono", () => {
  for (const b of [0, 1, 2, 3]) {
    const a = R.nuovo(40, 0, undefined, 0, b),
      d = R.nuovo(40, 0, undefined, 0, b, 1);
    ok.ok(d.n.length >= a.n.length + 18 && d.i === 0 && R.carica(d) > R.carica(a) && R.buono(d));
  }
});
test("la season: dieci date, muri uguali per tutti, tre carte diverse ogni mese", () => {
  ok.equal(R.DATE.length, 10);
  for (let g = 1; g <= 10; g++) {
    const M = R.data("2027-03", g);
    ok.deepEqual(M, R.data("2027-03", g));
    ok.ok(R.buono(M) && M.l === g && M.se === 1 && !R.perso(M), "data " + g);
    ok.notEqual(M.n, R.data("2027-04", g).n);
    ok.notEqual(M.n, R.data("2027-03", g, 1).n);
    ok.ok(R.data("2027-03", g, 0, 1).n.length > M.n.length);
  }
  const L = Object.values(R.PREMI).flat();
  ok.equal(L.length, 36);
  ok.equal(new Set(L).size, 36);
  /* le carte della season di Drop the silence sono altre */
  const S = new Set(Object.values(require("../stagioni.json")).flat());
  ok.deepEqual(L.filter(a => S.has(a)), []);
});

test("i punti aprono una tappa: cinquemila, di più coi muri duri", () => {
  ok.equal(R.soglia(0), 5000);
  ok.equal(R.soglia(1), 8000);
});

test("le carte in palio: una goccia in più a ogni città, finché ce ne sono", () => {
  ok.deepEqual(R.scala([2, 2, 3, 1, 7, 4, 2]), [1, 2, 3, 4]);
  ok.deepEqual(R.scala([5, 2, 3, 1, 1, 7]), [1, 2, 3, 5], "finite quelle da 4");
  ok.deepEqual(R.scala([2, 2, 3, 3]), [2, 2, 3, 3].sort());
  ok.deepEqual(R.scala([6, 1]), [1, 6]);
  ok.deepEqual(R.scala([]), []);
});

test("le potenziate: quindici, mai tra i premi della season", () => {
  const S = Object.values(R.PREMI).flat();
  ok.equal(new Set(R.POTENZIATE).size, 15);
  ok.ok(!R.POTENZIATE.some(a => S.includes(a)));
});
