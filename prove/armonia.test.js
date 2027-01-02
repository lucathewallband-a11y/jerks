// Ogni suono dei giochi sta nella tonalità e nell'accordo che suona sotto (Luca, 2 gen 2027: "deve essere armonica"): node --test prove/armonia.test.js
// Tonalità: Mi maggiore / Do diesis minore, le stesse sette note. 0 = Do. Un suono nuovo va aggiunto a NOTE con le sue note, la più bassa per prima.
const { test } = require("node:test"),
  A = require("node:assert"),
  fs = require("fs"),
  path = require("path"),
  leggi = f => fs.readFileSync(path.join(__dirname, "..", f), "utf8"),
  SCALA = [1, 3, 4, 6, 8, 9, 11],
  /* una nota sta bene se è dell'accordo o almeno non è a mezzo tono da una sua */
  stride = (x, N) => !N.includes(x) && N.some(y => [1, 11].includes((x - y + 12) % 12)),
  oggetto = (s, nome) => Function("return " + s.match(new RegExp(nome + " = (\\{[^}]*\\})"))[1])();

test("Skate Drop: ogni suono su ogni accordo dei brani", () => {
  const s = leggi("skate.js"),
    NOTE = oggetto(s, "NOTE"),
    DOVE = oggetto(s, "DOVE"),
    BRANI = JSON.parse(s.match(/BRANI = (\{.*?\}),\n/)[1]),
    altezza = Function("return (() => { const " + s.slice(s.indexOf("NOTE = {"), s.indexOf("/* la ringhiera fischia")).trim().replace(/,$/, "") + "; return altezza })()")();
  Object.keys(DOVE).forEach(k => ["goccia", "vinta", "persa"].includes(k) || A.ok(NOTE[k], "senza note: " + k));
  for (const [l, [, , L]] of Object.entries(BRANI))
    for (const N of L) {
      for (const k in NOTE) {
        const Q = NOTE[k].map(x => (x + altezza(k, 0, N) + 12) % 12);
        A.ok(Q.every(x => SCALA.includes(x)), `${l} ${k} esce dalla scala su ${N}: ${Q}`);
        A.ok(Q.some(x => N.includes(x)) && !Q.some(x => stride(x, N)), `${l} ${k} stride su ${N}: ${Q}`);
      }
      for (let n = 0; n < 12; n++) A.ok(N.includes((4 + altezza("goccia", n, N)) % 12), "goccia fuori dall'accordo");
    }
});

test("Drop the silence e Trap Ten: ogni suono su ogni accordo di ogni brano", async () => {
  const LOG = [],
    par = () => ({ value: 0, setValueAtTime() {}, setTargetAtTime() {}, cancelScheduledValues() {}, exponentialRampToValueAtTime() {} }),
    nodo = () => ({ gain: par(), frequency: par(), Q: par(), threshold: par(), ratio: par(), attack: par(), release: par(), knee: par(), playbackRate: par(), connect: x => x, stop() {} });
  let io;
  global.window = global;
  global.document = { hidden: false, addEventListener() {} };
  global.fetch = async () => ({ ok: true, arrayBuffer: async () => 0 });
  global.AudioContext = class {
    constructor() {
      io = this;
      this.currentTime = 0;
      this.state = "running";
      for (const k of ["DynamicsCompressor", "Gain", "BiquadFilter"]) this["create" + k] = nodo;
    }
    createBufferSource() {
      const n = nodo();
      n.start = (t, d, l) => l && LOG.push([d, n.playbackRate.value, t]);
      return n;
    }
    decodeAudioData(b, si) {
      si({});
    }
  };
  const s = leggi("giocosuoni.js");
  (0, eval)(s);
  const NOTE = oggetto(s, "NOTE"),
    POSTI = Object.entries({ ...oggetto(s, "DOVE"), ...oggetto(s, "TOC") }),
    /* le voci della melodia: una nota sola, tranne punk e leggendarie che hanno la quinta */
    VOCI = k => (/^(punk|leg)\d/.test(k) ? [1, 8] : /^(gold|trap|lava|cur|mel)\d/.test(k) ? [1] : null),
    BAR = 240 / 140,
    GIRI = { mappa: [32, 4], marea: [16, 2], lotta: [16, 2], boss: [16, 4] },
    SUONI = [["tocco"], ["presa", 0], ["presa", 1], ["presa", 2], ["mira"], ["via"], ["fine"], ["no"], ["batte"], ["spezza"], ["colpo", 3], ["colpo", 9], ["colpo", 20], ["subito", 9], ["parato"], ["scudo"], ["colata"], ["su"], ["male"], ["giu"], ["premio"], ["perfetto"], ["atempo"], ["turbo"], ...["gold", "trap", "punk", "lava", "cur", "leg"].flatMap(k => [0, 1, 2, 3, 4, 5, 6, 7, 8].map(n => ["carta", k, n]))],
    ACC = Function("return " + s.match(/ACC = (\{[\s\S]*?\n {4}\})/)[1])();
  ACC.marea = ACC.lotta;
  A.ok(POSTI.filter(([k]) => !NOTE[k] && !VOCI(k)).every(([k]) => ["pesca", "piatto", "cassa"].includes(k)), "un suono senza note");
  const giro = () => new Promise(f => setImmediate(f));
  for (const b in GIRI) {
    const S = window.DRPSU(() => false);
    S.apri();
    S.musica(b);
    while (!S.stato().ora) await giro();
    S.bene(3);
    for (let a = 0; a < GIRI[b][0]; a += GIRI[b][1])
      for (const f of SUONI) {
        LOG.length = 0;
        io.currentTime = S.stato().ora.T + (a + 0.25) * BAR;
        S.tra(0, ...f);
        await giro();
        for (const [d, r, t] of LOG) {
          const k = POSTI.find(([, p]) => p[0] === d)[0],
            L = NOTE[k] || VOCI(k);
          if (!L) continue;
          const [q, G] = ACC[b],
            N = G[Math.floor((Math.max(t, io.currentTime) - S.stato().ora.T + 0.01) / BAR / q) % G.length],
            m = Math.round(12 * Math.log2(r)),
            Q = L.map(x => (((x + m) % 12) + 12) % 12);
          A.ok(Math.abs(12 * Math.log2(r) - m) < 1e-6);
          A.ok(Q.every(x => SCALA.includes(x)), `${b} ${f} (${k}) esce dalla scala su ${N}: ${Q}`);
          A.ok(Q.some(x => N.includes(x)), `${b} ${f} (${k}) lontano da ${N}: ${Q}`);
          /* batte è un accordo di settima: la tensione è scritta */
          A.ok(k === "batte" || !Q.some(x => stride(x, N)), `${b} ${f} (${k}) stride su ${N}: ${Q}`);
        }
      }
  }
});
