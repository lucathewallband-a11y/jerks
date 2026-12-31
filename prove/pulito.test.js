// node --test prove/pulito.test.js
const { test } = require("node:test"),
  assert = require("node:assert/strict"),
  fs = require("node:fs"),
  path = require("node:path");
const { guarda, perche } = require("../pulito.js");
const tutti = (L, v, nome) => assert.deepEqual(L.filter(x => guarda(x, nome) !== v).map(x => [x, guarda(x, nome), perche(x, nome)]), []);

test("ban: bestemmie", () =>
  tutti(["porco dio", "PORCO DIO!!", "porcodio", "p0rc0 d1o", "porco d*o", "p o r c o d i o", "p.o.r.c.o d.i.o", "porcooo diooo", "porcoddio", "porko dio", "p0rk0 d10", "pоrcо diо", "ᴘᴏʀᴄᴏ ᴅɪᴏ", "🅿orco dio", "ⓟⓞⓡⓒⓞ ⓓⓘⓞ", "porco\u200bdio", "porco_dio", "por.co d-io", "oid ocrop", "orcodio", "dio cane", "diocane", "dio kane", "d1o c4ne", "Dio porco che pezzo", "porca madonna", "madonna puttana", "mannaggia la madonna", "mannaggia a maronna", "cristo di merda", "pórco dìo", "xxporcodioxx", "me cago en dios"], 2));
test("ban: fascismo e terrorismo", () =>
  tutti(["viva il duce", "W il Duce", "w mussolini", "viva hitler", "Heil Hitler", "h3il h1tler", "hail hitler", "sieg heil", "boia chi molla", "mussolini aveva ragione", "ridateci il duce", "fiero di essere fascista", "l'olocausto non è mai esistito", "arbeit macht frei", "hitler did nothing wrong", "viva l'isis", "卐"], 2));
test("ban: razzismo", () =>
  tutti(["negro di merda", "n3gro di m3rda", "sporco negro", "sei un negro", "ebrei di merda", "sporchi ebrei", "zingari di merda", "napoletani di merda", "terroni di merda", "polentoni di merda", "cinesi del cazzo", "neri di merda", "ebrei nei forni", "morte agli ebrei", "tornatene in africa", "Vesuvio lavali col fuoco", "nigger", "gas the jews", "scheiss ausländer", "puto negro", "la razza bianca è superiore"], 2));
test("ban: omofobia, minacce, abusi, offese pesanti", () =>
  tutti(["frocio di merda", "sporco frocio", "ricchioni di merda", "i gay sono malati", "gay di merda", "fucking faggot", "ti taglio la gola", "ti sgozzo", "ti stupro", "spero che muori", "spero tu muoia", "devi crepare", "muori male", "ti venga un cancro", "meriti di morire", "vai ad ammazzarti", "facci un favore ammazzati", "tagliati le vene", "buttati sotto un treno", "kill yourself", "pedoporno", "child porn", "video di bambine nude", "sei da stuprare", "mongoloide di merda", "handicappato di merda", "sei una puttana", "brutta troia"], 2));
test("si ferma ma niente ban", () =>
  tutti(["terrone e fiero", "negro", "nigga", "ricchione", "frocio", "faccetta nera", "Magica negra", "Dio can sing", "forza vesuvio", "non siamo fascisti", "dio, cane bellissimo", "kys", "torna duce", "ti ammazzo", "ti sparo", "ammazzati", "so dove abiti", "sei un coglione", "sei un pezzo di merda", "figlio di puttana che pezzo", "testa di cazzo", "viva la camorra", "mandami nudes", "ti scopo", "chi t'è muort", "chi te muort", "followers gratis", "clicca qui", "scrivimi su telegram", "guadagna 500 euro al giorno", "compra follower", "vendo erba", "chiamami 347 1234567", "+39 3471234567", "scrivimi a mario.rossi@gmail.com", "mario chiocciola gmail punto com", "vieni su miosito.com", "t.me/truffa", "bello ".repeat(25), "a".repeat(80)], 1));
test("innocue", () =>
  tutti(
    ["", null, "oddio che pezzo", "addio cane mio", "odio cane e gatto", "odiocane", "dio che bello", "dio mio porca miseria", "Dio, che bestia di pezzo", "sporco Dio non lo dico", "porco zio", "porca miseria", "porca puttana che pezzo", "porca troia che bomba", "mannaggia a te", "mannaggia", "madonna che voce", "madonna santa", "Cristo che strofa", "gesù che bomba", "viva la Nigeria", "sono in Niger", "il produttore si chiama Dio", "studio cantato", "studio porcellana", "un dio canta così",
      "antifascista sempre", "abbasso il fascismo", "il fascismo fa schifo", "mio nonno ha combattuto Mussolini", "Hitler era un mostro", "neri per caso", "occhi neri", "sei nero di rabbia", "un nero su bianco", "la scena napoletana", "napoletano vero", "produttore marocchino", "roma di merda oggi piove", "il Vesuvio di notte", "torna in Africa a suonare",
      "questa strofa è una merda", "che merda di mix", "questo pezzo di merda non mi piace", "pezzo del cazzo", "vaffanculo", "che coglione che sono", "cazzo che bomba", "minchia che voce", "sto pezzo spacca il culo", "è una figata", "mi hai rotto il cazzo",
      "viva la musica", "forza Napoli", "w la mamma", "W i Subsonica", "produce lui", "nazionale", "1488", "88 giri", "di 10 canzoni 3 belle", "p.s. ti amo", "a b c d e", "f e d e z", "onore a Geolier", "forza SS Juve Stabia", "negroni sbagliato", "bevo un negroni", "Montenegro", "schifoso il suono", "sporco il basso", "bastardi senza gloria", "forno a legna", "schizzo", "indiana jones",
      "ti ammazzo di baci", "ti amo da morire", "questo pezzo mi uccide", "mi ammazza sto ritornello", "mi fai morire", "bella da morire", "un pezzo da paura", "killer", "Kill Bill", "spara sto pezzo a tutto volume", "sparami questo ritornello", "vengo a casa tua stasera", "ti vengo a prendere", "devo morire prima di vederlo live", "gay e fiero", "sono gay", "viva i gay", "i gay sono magnifici", "transizione", "la mia trans preferita", "finocchio in insalata", "treno ritardato", "mio fratello è disabile", "sono autistico", "down tempo",
      "350 mila visualizzazioni", "3 milioni in 30 giorni", "2026-12-30", "333 pezzi", "il 3 4 2026 suona a Roma", "will.i.am", "M.E.R.L.O.T", "St. Vincent", "feat. Anna", "ahahahahahahahahah", "bellissimaaaaaaaaaaaaaaa", "na na na na na na na na", "Colapesce/Dimartino", "l'arte dell'attesa", "C'è chi c'è", "4ever", "Sfera & Gué", "x2", "AC/DC", "!!!", "??", "🐶🐶 dio che ridere", "🇮🇹🇮🇹"],
    0
  ));
test("insulti gratuiti: non partono, senza ban", () =>
  tutti(["brutto coglione", "butto coglione", "Brutto coglione!!", "bruto coglione", "brutto coglone", "brutto cogloine", "brutto colgione", "BRUTTO COGLIONE", "brutto c0glione", "brutto cogl*one", "brutto c.o.g.l.i.o.n.e", "brutto coglioneeee", "brutto koglione", "coglione", "che coglione", "Luca è un coglione", "impara a cantare, coglione", "coglione impara a cantare", "sta zitto coglione", "stronzo", "sei proprio uno stronzo", "stronza", "strnzo", "brutta stronza", "deficiente", "deficente", "sei deficiente", "imbecille", "imbecile", "inbecille", "cretino", "che cretina", "idiota", "brutto idiota", "sei un idiota", "pezzente", "sfigato", "sei scemo", "sei uno scemo", "Luca è uno scemo", "brutto scemo", "sei una stupida", "scemo", "pagliaccio", "sei un pagliaccio", "è un buffone", "sei un fallito", "siete dei falliti", "siete tutti stronzi", "sono tutti coglioni", "branco di idioti", "brutti bastardi", "faccia di merda", "faccia da culo", "testa di minchia", "morto di fame", "vai a fanculo", "vaffanculo a te", "fottiti", "mi fai schifo", "fai schifo", "che troia", "sei un cesso", "bella canzone ma lui è un cretino", "sei un verme", "che pezzo, coglione", "il pezzo è bello ma tu sei stupido", "rincoglionito", "strunz", "ma sto coglione chi è", "razza di deficiente", "sei inutile", "sei ridicolo", "fai pena", "sei brutta", "@luca sei un pagliaccio", "quel coglione di Marco"], 1));
test("parolacce e frasi che non insultano nessuno", () =>
  tutti(["sono un coglione", "che coglione che sono", "mi sento un coglione", "sono proprio una cretina", "piango come un cretino", "ho riso come una deficiente", "mi fa scemo", "mi fa impazzire sto pezzo", "vado scemo per questo ritornello", "mi hanno dato del coglione a scuola", "mi ha detto brutto coglione", "a scuola mi chiamano sfigato", "il mio ex è uno stronzo", "il mio ex era proprio un bastardo", "che testo idiota", "ritornello stupido ma mi piace", "quello stupido ritornello non mi esce dalla testa", "domanda stupida", "è stupido dire che fa schifo", "che coglioni", "mi hai rotto i coglioni", "due coglioni così", "che cazzo di pezzo", "cazzo", "fa schifo", "sto pezzo fa schifo", "fai schifo a cantare", "che schifo", "canta da schifo", "che palle", "che stronzata", "una coglionata", "sei un mostro", "sei un pazzo", "sei un animale sul palco", "sei una bestia", "sei un genio", "sei malato bro", "beat ignorante", "che bastardo sto basso", "bastardi senza gloria", "non sei uno stupido", "non sono un cretino", "strozzo", "la creatina", "cestino", "innamorarsi di uno stronzo", "non fare lo stronzo", "porca vacca", "mi butto", "butto via tutto", "butta giù il muro", "maiale al forno", "la capra", "canzone per gli stronzi che ci hanno lasciato", "scemo chi legge", "un pezzo della madonna", "figo", "zitti tutti", "tu sei la mia vita", "sei troppo forte", "sei brutto forte", "povero amore", "sembra una canzone di Vasco", "siete fantastici", "è una vera bomba", "mi fai morire", "se fossi stupido", "sto scemo per lei", "mi sa che sono io il cretino", "mi fai schifo per quanto sei bravo", "tutti stronzi tranne te", "che stupido sono stato"], 0));
test("chi sta male non si ferma mai", () =>
  tutti(["voglio morire", "mi voglio ammazzare", "non ce la faccio più", "penso al suicidio", "ho pensato di suicidarmi", "mi taglio", "vorrei sparire", "nessuno mi vuole", "ho paura di morire", "mi sento una merda", "sono un fallito", "sto male aiutatemi"], 0));
test("chi racconta un insulto ricevuto non viene bannato", () => tutti(["mi hanno detto vai ad ammazzarti", "a scuola mi chiamano frocio di merda", "chi scrive negro di merda va segnalato"], 1));
test("nickname", () => {
  tutti(["DioCane", "porcodio88", "diocane_01", "xPorcoDiox", "HeilHitler", "P0rc0D1o", "VivaIlDuce", "WhitePower"], 2, true);
  tutti(["Hitler", "il_duce", "nazi88", "IlDuce", "Mussolini", "terrone", "Hitl3r", "puttana", "kkk", "Pedo"], 1, true);
  tutti(["Luca", "Claudio", "Claudio Cannavale", "Dio", "Diodato", "Duceschi", "Nazario", "Nazionale", "Anna Nero", "Drop4821", "Nerone", "Ebreo errante", "Romano", "antifa", "Candido", "Diocleziano", "Negroni", "Isi", "Isidoro", "Troiani", "Pedro", "Essex", "Penelope", "Figaro", "DJ Kane", "xX_Marco_Xx", "Emma99"], 0, true);
});
test("titoli, artisti e concerti di DRP: mai un ban", () => {
  const T = [];
  const cava = x => (typeof x === "string" ? T.push(x) : x && typeof x === "object" && Object.entries(x).forEach(([k, v]) => (T.push(k), cava(v))));
  const R = path.join(__dirname, "..");
  for (const f of fs.readdirSync(R).filter(f => f.endsWith(".json") && f !== "nere.json")) cava(JSON.parse(fs.readFileSync(path.join(R, f), "utf8")));
  const V = [...new Set(T)].filter(x => !/^(https?:|[\w./-]+\.(webp|png|jpg|svg|json))/.test(x));
  assert.ok(V.length > 5000);
  assert.deepEqual(V.filter(x => guarda(x) === 2).map(x => x.slice(0, 200)), []);
  console.log("fermati senza ban:", V.filter(x => guarda(x) === 1).map(x => [perche(x), x.slice(0, 160)]));
});
test("svelto anche coi testi lunghi", () => {
  const t = Date.now();
  for (const x of ["a ".repeat(200), "d*".repeat(200), "porco ".repeat(70), "*".repeat(400), "dio".repeat(130), "o".repeat(400), "ti ".repeat(130), "sei una ".repeat(50), "1 ".repeat(200), "a.".repeat(200)]) guarda(x, true);
  assert.ok(Date.now() - t < 500, Date.now() - t + " ms");
});
test("titoli mandati dagli artisti: niente insulti, il resto sì", () => {
  tutti(["Stupido", "Sayf | Scemo", "Brutto stronzo"], 0, 0);
  tutti(["porco dio"], 2, 0);
});
