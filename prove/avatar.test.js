// node --test prove/avatar.test.js
const { test } = require("node:test"),
  assert = require("node:assert/strict"),
  { CHI, scegli } = require("../avatar.js");

// posto -> [artisti, uscita, visto]
const V = [
    [["geolier"], "2026-05-01", 1],
    [["geolier", "anna"], "2026-06-01", 0],
    [["luche"], "2026-07-01", 1],
    [["olly"], "2026-12-20", 1],
    [["sayf"], "2026-11-01", 0],
    [["nuovo"], "2026-03-01", 0],
    [["geolier"], "2026-02-01", 0]
  ],
  mondo = (fila, passati, noti = []) => ({ fila, passati, nomi: i => V[i][0], uscita: i => V[i][1], visto: i => !!V[i][2], noti: new Set(noti) });

test("Riky toglie l'artista di adesso, feat compresi", () => {
  assert.deepEqual(scegli("napoli", mondo([1, 2, 3, 4, 5, 6], [0])), { i: 2, via: ["geolier"] });
});
test("Riky non svuota il DROP", () => assert.equal(scegli("napoli", mondo([1, 2, 3, 4], [0])), null));
test("Gaia va al più nuovo non visto", () => assert.deepEqual(scegli("modena", mondo([1, 2, 3, 4, 5], [0])), { i: 4 }));
test("Gab resta sull'artista, prima i non visti, mai due volte lo stesso", () => {
  assert.deepEqual(scegli("roma", mondo([2, 1, 6], [0])), { i: 1 });
  assert.deepEqual(scegli("roma", mondo([2, 1, 6], [1, 0])), { i: 6 });
  assert.equal(scegli("roma", mondo([3, 4], [2])), null);
  assert.deepEqual(scegli("roma", { ...mondo([3, 4], [0]), larga: [0, 2, 6] }), { i: 6 });
});
test("Emilio trova chi non si è mai incontrato", () => {
  assert.deepEqual(scegli("bologna", mondo([1, 4, 5], [0], ["geolier", "sayf"])), { i: 5 });
  assert.equal(scegli("bologna", mondo([1, 4], [0], ["geolier", "sayf"])), null);
});
test("Max va a un pezzo fatto insieme, prima con chi sta cantando, mai uno già uscito", () => {
  assert.deepEqual(scegli("genova", mondo([2, 1, 3], [0])), { i: 1 });
  assert.equal(scegli("genova", mondo([2, 3], [1, 0])), null);
  assert.deepEqual(scegli("genova", { ...mondo([3, 2, 1], [5]), insieme: i => i < 3 }), { i: 1 });
});
test("ogni skater ha un DROP diverso", () => assert.equal(new Set(Object.values(CHI).map(c => c.z)).size, 5));
test("fila vuota o DROP appena aperto: nessun errore", () => Object.keys(CHI).forEach(c => assert.equal(scegli(c, mondo([], [])), null)));
