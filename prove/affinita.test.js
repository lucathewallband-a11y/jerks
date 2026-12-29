// node --test prove/affinita.test.js
const { test } = require("node:test"),
  assert = require("node:assert/strict");
const { confronta, generi } = require("../affinita.js");

const GEN = { Olly: "Pop", ANNA: "Rap", Sayf: "Rap", "22simba": "Rap", Geolier: "Rap", Ultimo: "Pop" },
  gen = a => GEN[a] || "",
  p = (artisti, drop = []) => ({ artisti, drop }),
  perc = (a, b) => confronta(a, b, gen).perc;

test("stessi gusti: 100, con o senza drop", () => {
  const a = p(["Olly", "ANNA", "Sayf", "Geolier", "Ultimo"], ["1", "2", "3"]);
  assert.equal(perc(a, a), 100);
  assert.equal(perc(p(a.artisti), p(a.artisti)), 100);
});

test("niente in comune: zero", () => assert.equal(perc(p(["Olly", "Ultimo"]), p(["ANNA", "Sayf"])), 0));

test("un solo artista in comune non basta", () => assert.ok(perc(p(["Olly"]), p(["Olly"])) < 45));

test("vale uguale nei due sensi", () => {
  const a = p(["Olly", "ANNA", "Sayf", "Geolier"], ["1", "2"]),
    b = p(["ANNA", "Ultimo", "Geolier"], ["2", "5", "6"]);
  assert.equal(perc(a, b), perc(b, a));
});

test("più artisti in comune, più affinità; anche i drop aiutano", () => {
  const io = p(["Olly", "ANNA", "Sayf", "Geolier"], ["1", "2", "3"]);
  assert.ok(perc(io, p(["Olly", "ANNA", "Sayf"])) > perc(io, p(["Olly", "ANNA", "Ultimo"])));
  assert.ok(perc(io, p(["Olly", "ANNA", "Ultimo"], ["1", "2", "3"])) > perc(io, p(["Olly", "ANNA", "Ultimo"], ["7", "8", "9"])));
});

test("dice cosa c'è in comune e cosa c'è da scoprire", () => {
  const r = confronta(p(["Olly", "ANNA"], ["1"]), p(["ANNA", "Sayf", "Sayf"], ["1", "4"]), gen);
  assert.deepEqual([r.artisti, r.drop, r.nuovi], [["ANNA"], ["1"], ["Sayf"]]);
});

test("elenchi vuoti e artisti usciti dal catalogo non rompono niente", () => {
  assert.equal(perc(p([]), p([])), 0);
  assert.equal(generi([], ["Pop"]), 0);
  assert.ok(perc(p(["Boh", "Mah", "Beh"]), p(["Boh", "Mah", "Beh"])) > 0);
});
