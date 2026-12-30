// node --test prove/gusti.test.js
const { test } = require("node:test"),
  assert = require("node:assert/strict"),
  fs = require("node:fs"),
  path = require("node:path");
const { PESI, nomi, voto, impara, ritratto, punti, ordina } = require("../gusti.js");

const video = (id, artista, genere) => Object.assign([], { 0: id, 2: artista, 10: genere });
const mai = () => false;

// Il catalogo vero del DROP.
const CATALOGO = JSON.parse(fs.readFileSync(path.join(__dirname, "../contenuti.json"), "utf8"))
  .filter(x => x.drop || x.sezione === "short")
  .map((x, i) => video(String(i), x.artista, x.genere));
const POSTI = CATALOGO.map((_, i) => i);

/** Uno che guarda 80 video: resta su quelli che gli piacciono e salta gli altri. Restituisce i posti usciti. */
const guarda80 = (piace, riferimento = mai) => {
  let gusti = {};
  const usciti = [],
    visti = new Set();
  for (let i = 0; i < 80; i++) {
    const recenti = new Set(usciti.slice(-60));
    const [posto] = ordina(
      POSTI.filter(p => !recenti.has(p)),
      { catalogo: CATALOGO, gusti, visto: id => visti.has(id), riferimento, passati: usciti }
    );
    const v = CATALOGO[posto];
    usciti.push(posto);
    visti.add(v[0]);
    gusti = impara(gusti, v, voto({ secondi: piace(v) ? 40 : 1.5 }));
  }
  return usciti;
};
const quota = (posti, piace) => posti.filter(p => piace(CATALOGO[p])).length / posti.length;
const media = (volte, f) => Array.from({ length: volte }, f).reduce((a, b) => a + b, 0) / volte;

test("nomi: separa i feat e toglie accenti e doppioni", () => {
  assert.deepEqual(nomi("Sfera Ebbasta, ANNA feat. Olly"), ["sfera ebbasta", "anna", "olly"]);
  assert.deepEqual(nomi("Mahmood & MAHMOOD"), ["mahmood"]);
  assert.deepEqual(nomi("Sick Luke x Niccolò"), ["sick luke x niccolo"]);
  assert.deepEqual(nomi(undefined), []);
});

test("voto: più resti, più vale", () => {
  const voti = [1, 4, 10, 20, 45, 90].map(secondi => voto({ secondi }));
  assert.deepEqual(voti, [-1, -0.4, 0, 0.35, 0.65, 1]);
});

test("voto: pubblicità saltata, ritorni e salvati", () => {
  assert.equal(voto({ secondi: 1, partito: false }), null);
  assert.equal(voto({ secondi: 1, ritorno: true }), null);
  assert.equal(voto({ secondi: 10, ritorno: true }), PESI.ritorno);
  assert.equal(voto({ secondi: 1, salvato: true }), 1);
});

test("impara: resta fra -3 e 3 e sa cambiare idea", () => {
  const v = video("1", "Olly", "Pop");
  let g = {};
  for (let i = 0; i < 50; i++) g = impara(g, v, 1);
  assert.ok(g["a:olly"] > 2.9 && g["a:olly"] <= 3);
  for (let i = 0; i < 4; i++) g = impara(g, v, -1);
  assert.ok(g["a:olly"] < 0);
});

test("impara: legge i gusti vecchi e quelli rotti, e resta sotto le 300 voci", () => {
  const g = impara({ "a:Sfera Ebbasta, ANNA": 2, "g:Rap": "boh", altro: 1 }, video("1", "Olly", "Pop"), 1);
  assert.deepEqual(Object.keys(g).sort(), ["a:anna", "a:olly", "a:sfera ebbasta", "g:Pop"]);
  const tanti = Object.fromEntries(Array.from({ length: 900 }, (_, i) => ["a:artista" + i, 1]));
  assert.equal(Object.keys(impara(tanti, video("1", "Olly", "Pop"), 1)).length, PESI.vociMassime);
});

test("punti: sale chi ti piace, chi ci canta insieme e chi ha lo stesso umore", () => {
  const catalogo = [video("1", "Olly", "Pop"), video("2", "Olly, Juli", "Pop"), video("3", "Juli", "Rock"), video("4", "Altro", "Rock")];
  const chi = ritratto({ preferiti: ["Olly"], catalogo, umoriDi: a => ({ olly: "A", simile: "A", diverso: "C" })[a] || "" });
  const p = catalogo.map(v => punti(v, chi));
  assert.ok(p[0] > p[3] && p[2] > p[3]);
  assert.equal(p[3], 0);
  assert.ok(punti(video("5", "Simile", "Rock"), chi) > punti(video("6", "Diverso", "Rock"), chi));
});

test("ordina: escono tutti una volta sola, anche con un video solo o nessuno", () => {
  const o = { catalogo: CATALOGO, visto: mai, riferimento: mai };
  assert.deepEqual([...ordina(POSTI, o)].sort((a, b) => a - b), POSTI);
  assert.deepEqual(ordina([], { ...o, apertura: true }), []);
  assert.deepEqual(ordina([7], { ...o, apertura: true }), [7]);
});

test("ordina: apre con un riferimento di DRP, qualunque siano i gusti", () => {
  const gusti = { "g:Pop": 3, "g:Rap": -3 },
    riferimento = p => /22simba/i.test(CATALOGO[p][2]);
  for (let i = 0; i < 20; i++)
    assert.ok(riferimento(ordina(POSTI, { catalogo: CATALOGO, gusti, visto: mai, riferimento, apertura: true })[0]));
});

test("ordina: mai lo stesso artista due volte di fila, nemmeno se è l'unico che ami", () => {
  const usciti = guarda80(v => /geolier/i.test(v[2]));
  usciti.slice(1).forEach((p, i) => {
    const prima = nomi(CATALOGO[usciti[i]][2]);
    assert.ok(!nomi(CATALOGO[p][2]).some(a => prima.includes(a)));
  });
});

for (const [nome, piace] of [
  ["pop", v => v[10] === "Pop"],
  ["indie", v => /^(Indie|Cantautori)$/.test(v[10])],
  ["punk", v => /^(Pop-Punk|Rock)$/.test(v[10])]
])
  test(`chi ama il ${nome} ne vede almeno il doppio, ma non solo quello`, () => {
    const catalogo = quota(POSTI, piace),
      dopo = media(5, () => quota(guarda80(piace).slice(40), piace));
    assert.ok(dopo > catalogo * 2, `${dopo} contro ${catalogo}`);
    assert.ok(dopo < 0.9, `troppo chiuso: ${dopo}`);
  });

test("risposte d'ingresso: spingono piano, restano, e non fanno sparire nessuno", () => {
  const rap = video("1", "Uno", "Rap"),
    rock = video("2", "Due", "Rock"),
    g = { "q:0": 1, "q:1": 1, "q:4": 0 };
  const chi = ritratto({ gusti: g });
  assert.ok(punti(rap, chi) > punti(rock, chi));
  assert.equal(chi.ognunQuanti, 6);
  assert.equal(ritratto({}).ognunQuanti, PESI.ognunQuanti);
  assert.equal(ritratto({ gusti: { "q:0": 3, "q:4": 2 } }).ognunQuanti, 2);
  assert.ok(chi.umori.get("C") > 0);
  // chi dice rap e poi guarda solo rock finisce col rock
  let nuovi = g;
  for (let i = 0; i < 12; i++) nuovi = impara(impara(nuovi, rock, 1), rap, -1);
  assert.equal(nuovi["q:1"], 1);
  const dopo = ritratto({ gusti: nuovi });
  assert.ok(punti(rock, dopo) > punti(rap, dopo));
  const fila = ordina(POSTI, { catalogo: CATALOGO, gusti: g, visto: mai, riferimento: mai });
  assert.equal(new Set(fila).size, POSTI.length);
  // con le risposte il rap esce prima più spesso
  const primi = q => media(12, () => quota(ordina(POSTI, { catalogo: CATALOGO, gusti: q, visto: mai, riferimento: mai }).slice(0, 30), v => v[10] === "Rock" || v[10] === "Pop-Punk"));
  assert.ok(primi({ "q:1": 3, "q:3": 2 }) > primi({}));
});

test("risposte d'ingresso: tante quante le domande", () => {
  const { RISPOSTE } = require("../gusti.js"),
    s = fs.readFileSync(path.join(__dirname, "../benvenuto.js"), "utf8"),
    quante = [...s.slice(s.indexOf("const DOMANDE"), s.indexOf("const OCCHI")).matchAll(/^ {4}\["[^\n]*(\[\[.*\]\])\],?$/gm)].map(m => m[1].split("], [").length);
  assert.deepEqual(quante, RISPOSTE.map(r => r.length));
});
