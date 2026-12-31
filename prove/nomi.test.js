// node --test prove/nomi.test.js
const { test } = require("node:test"),
  assert = require("node:assert/strict"),
  fs = require("node:fs"),
  path = require("node:path");
const { cerca, piano } = require("../nomi.js");
const T = " " + piano(["catalogo", "curiosity", "concerti", "registi", "produttori", "nascite", "magazine", "album", "trap", "punk", "napoli", "indietano", "under25", "gocce"].map(f => fs.readFileSync(path.join(__dirname, "..", f + ".json"), "utf8")).join(" ")) + " ";
const quali = async L => {
  const R = [];
  for (const x of L) R.push([x, await cerca(x, "", async () => T)]);
  return R;
};
test("persone private: fermate", async () =>
  assert.deepEqual((await quali(["Marco Esposito è un bravo ragazzo", "ciao luca bianchi", "marco rossi abita vicino a me", "Quella è Giulia Cannavacci della terza B", "Francesca De Luca ti amo", "Rossi Marco", "ho visto Giovanni Lo Presti ieri", "la mia ex si chiama Martina Colombo", "GIULIA ESPOSITO TI AMO", "Paolo D'Amico canta meglio", "mi chiamo Simone Ferraro", "Maria Grazia Lombardi", "Chiara Marino guarda qui", "anna esposito", "Andrea_Russo", "Matteo Zangrillini era con me"])).filter(x => !x[1]), []));
test("artisti e frasi normali: passano", async () =>
  assert.deepEqual((await quali(["Sfera Ebbasta spacca", "Samurai Jay numero uno", "Marco Mengoni che voce", "vasco rossi è vasco rossi", "Vasco Rossi", "Laura Pausini", "Tiziano Ferro torna", "Gionata Boschetti detto Sfera", "Lucio Dalla e Lucio Battisti", "Pino Daniele per sempre", "Fabrizio De André", "Carlo Conti ha sbagliato", "Luca Sei Un Grande", "Marco Bravissimo", "ciao Luca", "Luca e Marco", "Luca, Rossi è forte", "chiara voce", "rosa bianca", "viola scuro", "Anna numero uno", "Anna Grande Artista", "anna bella", "ti amo Giulia", "Giulia Marco Sofia siete fantastici", "Napoli Milano", "Franco grande pezzo", "Luca di Milano", "Marco da Roma", "Giulia di Napoli presente", "stella marina", "Rosa Chemical", "Tony Effe", "Baby Gang", "Alessandra Amoroso a San Siro", "Emma Marrone", "Geolier", "Olly", "Domani Marco Suona", "Matteo Ti Amo", "Natale felice", "Serena notte", "Vittoria Totale", "Maria Santa", "che bella voce Annalisa", "Annalisa Regina", "Luca Carboni", "Luca lupi", "Gigi D'Agostino", "Francesca Michielin", "Bresh", "costa troppo", "Santa Maria", "Salvo complicazioni"])).filter(x => x[1]), []));
test("tutti gli artisti, registi e produttori di DRP passano, e anche i titoli", async () => {
  const c = require("../catalogo.json"),
    L = [...new Set([...c.artista, ...c.titolo, ...require("../registi.json").map(x => x.nome), ...require("../produttori.json").map(x => x.nome), ...require("../concerti.json").map(x => x.artista), ...require("../curiosity.json").flatMap(x => [x.artista, x.titolo])])];
  assert.deepEqual((await quali(L)).filter(x => x[1]), []);
});
test("l'artista di cui si parla va sempre bene", async () => assert.equal(await cerca("Gino Zangrillini live è un'altra cosa", "Gino Zangrillini", async () => T), ""));
