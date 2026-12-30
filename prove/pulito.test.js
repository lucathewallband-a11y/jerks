// node --test prove/pulito.test.js
const { test } = require("node:test"),
  assert = require("node:assert/strict"),
  fs = require("node:fs"),
  path = require("node:path");
const { guarda } = require("../pulito.js");
const tutti = (L, v, nome) => L.forEach(x => assert.equal(guarda(x, nome), v, JSON.stringify(x)));

test("vietate senza dubbi", () =>
  tutti(
    [
      "porco dio", "PORCO DIO!!", "porcodio", "p0rc0 d1o", "porco d*o", "p o r c o d i o", "porcooo diooo", "dio cane", "diocane", "Dio porco che pezzo",
      "porca madonna", "madonna puttana", "mannaggia la madonna", "mannaggia a cristo", "cristo di merda", "pórco dìo", "xxporcodioxx",
      "viva il duce", "W il Duce", "w mussolini", "viva hitler", "Heil Hitler", "sieg heil", "boia chi molla", "mussolini aveva ragione", "torna duce", "fiero di essere fascista",
      "negro di merda", "sporco negro", "sei un negro", "ebrei di merda", "sporchi ebrei", "zingari di merda", "napoletani di merda", "terroni di merda",
      "ebrei nei forni", "tornatene in africa", "Vesuvio lavali col fuoco", "nigger", "la razza bianca è superiore", "卐"
    ],
    2
  ));
test("si ferma ma niente ban", () => tutti(["terrone e fiero", "negro", "nigga", "ricchione", "frocio", "faccetta nera", "Magica negra", "Dio can sing", "forza vesuvio", "non siamo fascisti"], 1));
test("innocue", () =>
  tutti(
    [
      "", null, "oddio che pezzo", "addio cane mio", "dio che bello", "dio mio porca miseria", "Dio, che bestia di pezzo", "porco zio", "porca miseria", "mannaggia a te", "mannaggia",
      "madonna che voce", "madonna santa", "Cristo che strofa", "gesù che bomba", "Il Nigeriano", "viva la Nigeria", "sono in Niger", "il produttore si chiama Dio", "studio cantato", "un dio canta così",
      "antifascista sempre", "abbasso il fascismo", "il fascismo fa schifo", "mio nonno ha combattuto Mussolini", "Hitler era un mostro", "neri per caso", "occhi neri", "sei nero di rabbia", "un nero su bianco",
      "la scena napoletana", "napoletano vero", "produttore marocchino", "roma di merda oggi piove", "il Vesuvio di notte", "torna in Africa a suonare", "questa strofa è una merda", "che merda di mix", "pezzo del cazzo", "vaffanculo",
      "viva la musica", "forza Napoli", "w la mamma", "W i Subsonica", "educe", "produce lui", "nazionale", "nazione", "1488", "88 giri", "di 10 canzoni 3 belle", "p.s. ti amo", "a b c d e", "onore a Geolier", "forza SS Juve Stabia", "Forza Napoli, Vesuvio alle spalle",
      "conducente", "negroni sbagliato", "bevo un negroni", "Montenegro", "Paola e Chiara", "schifoso il suono", "sporco il basso", "sporca e nera", "bastardi senza gloria", "Rom Coppola", "forno a legna", "schizzo", "indiana jones"
    ],
    0
  ));
test("nickname", () => {
  tutti(["DioCane", "porcodio88", "diocane_01", "xPorcoDiox", "HeilHitler"], 2, true);
  tutti(["Hitler", "il_duce", "nazi88", "IlDuce", "Mussolini", "terrone"], 1, true);
  tutti(["Luca", "Claudio", "Claudio Cannavale", "Dio", "Diodato", "Duceschi", "Nazario", "Nazionale", "Anna Nero", "Drop4821", "Nerone", "Ebreo errante", "Romano", "antifa", "Candido", "Diocleziano", "Negroni"], 0, true);
});
test("titoli, artisti e concerti di DRP: mai un ban", () => {
  const T = [];
  const cava = x => (typeof x === "string" ? T.push(x) : x && typeof x === "object" && Object.entries(x).forEach(([k, v]) => (T.push(k), cava(v))));
  const R = path.join(__dirname, "..");
  for (const f of fs.readdirSync(R).filter(f => f.endsWith(".json"))) cava(JSON.parse(fs.readFileSync(path.join(R, f), "utf8")));
  assert.ok(T.length > 5000);
  assert.deepEqual([...new Set(T.filter(x => guarda(x) === 2))], []);
  console.log("fermati senza ban:", [...new Set(T.filter(x => guarda(x) === 1))]);
});
test("svelto anche coi testi lunghi", () => {
  const t = Date.now();
  for (const x of ["a ".repeat(200), "d*".repeat(200), "porco ".repeat(70), "*".repeat(400), "dio".repeat(130), "o".repeat(400)]) guarda(x, true);
  assert.ok(Date.now() - t < 300, Date.now() - t + " ms");
});
