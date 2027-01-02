// Gold Top: i voti delle partite e il divario tra chi è forte e chi no. node --test prove/gara.test.js
const test = require("node:test"),
  ok = require("node:assert"),
  M = new Map();
globalThis.localStorage = { getItem: k => M.get(k) ?? null, setItem: (k, v) => M.set(k, v), removeItem: k => M.delete(k) };
globalThis.dispatchEvent = () => {};
const A = require("../gara.js"),
  B = (vita, rip = 0) => `3,ron,4,5,60,9,1,40,0/11,sil,8,20,${vita},30,2,200,${rip}`;
test("i voti stanno in fila: chi arriva più lontano prende di più", () => {
  const V = ["skizzo;p;2;12;0;" + B(0) + ";0", "skizzo;p;10;12;0;" + B(0) + ";0", "skizzo;p;11;12;0;" + B(0) + ";0", "skizzo;p;11;12;0;" + B(0) + ";6", "skizzo;p;11;12;0;" + B(0) + ";8", "skizzo;v;11;12;0;" + B(1) + ";10", "skizzo;v;11;12;0;" + B(60) + ";10"].map(A.salita);
  ok.deepEqual(V, [4, 20, 22, 30, 50, 85, 100]);
  ok.equal(A.salita("skizzo;v;11;12;0;" + B(60, 2) + ";10"), 90);
  ok.ok(A.data(10, true, 0) > A.data(1, true, 0) && A.data(3, true, 2) < A.data(3, true, 0) && A.data(10, false) < A.data(1, true));
  ok.deepEqual([A.pista(0, 30, 50, false), A.pista(30, 30, 50, true), A.pista(50, 30, 50, true)], [0, 40, 100]);
});
const livello = (q, n, t = "s") => {
  let r = null;
  for (let i = 0; i < n; i++) r = A.dopo(r, [t, q(i), 0], []);
  return r;
};
test("chi gioca tanto e perde resta sotto a chi gioca meno e vince", () => {
  ok.ok(livello(() => 20, 500).s < livello(i => (i % 2 ? 90 : 50), 12).s);
  ok.ok(livello(() => 95, 2).s < livello(() => 95, 10).s); // due vittorie non bastano
  const r = livello(() => 90, 40);
  ok.ok(A.dopo(r, ["s", 10, 0], []).s < r.s); // perdere costa
});
test("le carte da sole non bastano, e la forza sta tra 0 e 100", () => {
  ok.ok(A.forza(null, 400) < 25 && A.forza(null, 0) === 0);
  ok.ok(A.forza({ f: 30000 }, 1e9) <= 100);
});
test("la fila: le partite già fatte entrano una volta sola", () => {
  const p = { di: ["11,sil,8,20,30,30,2,200,0"], boss: 1 };
  A.silenzio(p, "v", "skizzo;v;11;12;0;" + B(30) + ";10");
  A.silenzio(p, "v", "");
  A.silenzio({ di: ["1,ron,3,0,70,9,0,40,0"], st: { g: 4 } }, "v", "");
  A.silenzio({ di: [] }, "a", "");
  ok.equal(A.fila().length, 2);
  A.prima([["x", "skizzo;v;11;12;0;" + B(30) + ";10"]]);
  ok.deepEqual(A.fila().map(x => x[3]), [1, 0]);
  A.via(A.fila()[0]);
  ok.deepEqual(A.fila(), [["s", 76, 1, 0]]);
  A.via(A.fila()[0]);
});
test("Skate Drop: chi molla a metà perde, chi esce subito no", () => {
  const s = (t, prese, fine) => ({ t, prese, fine, p: { serve: 30, gocce: Array(50) } });
  A.skate(s(2, 0, ""));
  A.skate(s(9, 15, ""));
  A.skate(s(30, 40, "vinta"));
  ok.deepEqual(A.fila().map(x => x.slice(0, 3)), [["k", 10, 0], ["k", 70, 1]]);
});
test("Skate Drop a livelli: più su si arriva, più vale, e Pavia vale di più", () => {
  const v = (l, p, w, c) => A.livello(l, p, 30, 45, w, c);
  ok.deepEqual([v(1, 30, true), v(5, 30, true), v(10, 30, true), v(10, 45, true), v(1, 0, false)], [12, 46, 71, 79, 0]);
  ok.deepEqual([v(1, 30, true, "pavia"), v(10, 30, true, "pavia"), v(10, 99, true, "pavia")], [17, 92, 100]);
  for (const c of ["napoli", "pavia", undefined])
    for (let l = 1; l <= 10; l++) {
      ok.ok(v(l, 29, false, c) < v(l, 30, true, c) && v(l, 0, false, c) <= v(l, 29, false, c));
      if (l < 10) ok.ok(v(l + 1, 30, true, c) > v(l, 30, true, c));
    }
  const n = A.fila().length;
  A.skate({ t: 40, prese: 30, fine: "vinta", liv: 1, p: { luogo: "pavia", serve: 30, gocce: Array(45) } });
  ok.deepEqual(A.fila()[n].slice(0, 3), ["k", 17, 1]);
});
test("Skate Drop: vincere un livello facile non abbassa, perderlo sì", () => {
  const r = { ...A.nuova(), k: 6000, kn: 9 };
  ok.equal(A.dopo(r, ["k", 11, 1]).k, 6000);
  ok.equal(A.dopo(r, ["k", 80, 1]).k, 6100);
  ok.equal(A.dopo(r, ["k", 0, 0]).k, 5700);
});
