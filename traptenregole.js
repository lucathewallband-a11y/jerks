/* TRAP TEN (Luca, 2 gen 2027), solo le regole: nessuna grafica, si provano con node (prove/trapten.test.js).
   Un muro di casse, nove per fila, un numero da 1 a 9 su ognuna. Se ne spengono due alla volta: uguali, o che insieme fanno 10. Devono vedersi: di fianco, sopra e sotto, in diagonale, o una dopo l'altra leggendo, con in mezzo solo casse già spente. Fila tutta spenta = cade. Il "+" riscrive in fondo i numeri rimasti. Muro vuoto = vinto.
   Un muro è {l livello, n "4126..." i numeri, s "0100..." quali sono spente, a quanti "+", i quanti aiuti, p punti, f quante ce n'erano prima dell'ultimo "+"} */
(radice => {
  const C = 9,
    /* quanto è lungo il muro e quanti "+" ci sono, per livello. I semi sono muri provati uno per uno da un giocatore finto (strumento tara.js): si possono finire tutti, e più si sale meno ci riesce */
    LIV = l => (l < 2 ? { n: 18, a: 5 } : l < 5 ? { n: 27, a: 5 } : l < 13 ? { n: 36, a: 5 } : l < 31 ? { n: 45, a: 4 } : { n: 45, a: 3 }),
    AIUTI = 3,
    SEMI = [[5,40,14,46,31,9],[9,13,89,105,341,190],[65,85,117,185,305,317],[69,129,409,92,196,336],[13,193,217,225,240,328],[69,77,113,129,241,301],[9,29,101,325,389,112],[17,121,165,177,253,377],[21,41,153,397,296,348],[65,81,125,261,289,320],[1,45,185,201,293,333],[169,405,12,116,148,168],[9,41,177,365,24,52],[17,173,185,245,4,12],[369,36,48,104,352,14],[25,76,92,244,268,316],[81,85,125,221,229,265],[269,345,385,124,232,236],[33,53,77,117,169,253],[49,129,133,157,209,233],[61,241,317,329,373,160],[97,113,153,181,389,44],[396,18,78,330,334,358],[5,65,109,205,213,321],[237,261,381,68,128,172],[21,57,197,273,357,56],[1,189,40,180,400,420],[74,298,3,107,307,359],[29,105,293,126,230,262],[37,121,393,64,116,132],[49,81,213,108,184,192],[13,65,189,229,245,289],[92,104,224,352,38,70],[117,177,249,257,345,385],[120,172,244,14,90,170],[221,261,156,216,344,360],[368,78,182,210,334,358],[61,69,269,381,324,42],[74,230,330,195,251,287],[355,391,395,53,153,317],[393,28,68,160,188,54],[374,402,43,199,347,205],[337,389,84,164,110,134],[190,214,215,399,29,185],[265,281,6,122,158,202],[378,267,109,129,301,112],[128,180,208,212,288,304],[66,146,154,178,218,238],[55,87,91,95,139,307],[21,37,121,233,369,132],[236,308,396,412,86,274],[113,377,56,64,88,148],[22,298,159,183,211,197],[373,44,34,263,77,264],[400,126,166,246,414,31],[67,419,1,5,133,273],[417,176,292,262,51,107],[111,123,383,97,241,341],[40,116,408,18,46,242],[254,231,271,194,71,349]];
  const caso = s => () => ((s = (s + 0x6d2b79f5) | 0), ((t => ((t = Math.imul(t ^ (t >>> 15), t | 1)), (t ^= t + Math.imul(t ^ (t >>> 7), t | 61)), ((t ^ (t >>> 14)) >>> 0) / 4294967296))(s)));
  /* due numeri uguali di fila non nascono quasi mai: si parte da un muro che non si svuota da solo */
  const scrivi = (seme, n) => {
    const r = caso(seme),
      o = [];
    while (o.length < n) {
      const d = 1 + Math.floor(r() * 9),
        v = o[o.length - 1],
        u = o[o.length - C];
      if ((v && va(v, d) && r() < 0.7) || (u && va(u, d) && r() < 0.6)) continue;
      o.push(d);
    }
    return o.join("");
  };
  const va = (a, b) => +a === +b || +a + +b === 10;
  /* le casse accese che una cassa vede: otto strade, la prima accesa di ognuna */
  const vede = (M, i) => {
    const T = M.n.length,
      o = [],
      r = Math.floor(i / C),
      c = i % C,
      giu = (dr, dc) => {
        for (let y = r + dr, x = c + dc; y >= 0 && x >= 0 && x < C && y * C + x < T; y += dr, x += dc) if (M.s[y * C + x] === "0") return o.push(y * C + x);
      };
    for (let j = i + 1; j < T; j++) if (M.s[j] === "0") { o.push(j); break; }
    for (let j = i - 1; j >= 0; j--) if (M.s[j] === "0") { o.push(j); break; }
    [[1, 0], [-1, 0], [1, 1], [-1, -1], [1, -1], [-1, 1]].forEach(d => giu(...d));
    return [...new Set(o)];
  };
  const coppia = (M, i, j) => i !== j && M.s[i] === "0" && M.s[j] === "0" && va(M.n[i], M.n[j]) && vede(M, i).includes(j);
  const mosse = M => {
    const o = [];
    for (let i = 0; i < M.n.length; i++) if (M.s[i] === "0") for (const j of vede(M, i)) if (j > i && va(M.n[i], M.n[j])) o.push([i, j]);
    return o;
  };
  const accese = M => M.s.split("0").length - 1;
  /* la strada tra le due: le casse spente in mezzo, per i punti e per la riga che le unisce. giro = leggendo si va a capo */
  const strada = (i, j) => {
    if (i > j) [i, j] = [j, i];
    const dr = Math.floor(j / C) - Math.floor(i / C),
      dc = (j % C) - (i % C);
    return dr === 0 ? { q: dc - 1 } : dc === 0 || Math.abs(dc) === dr ? { q: dr - 1 } : { q: j - i - 1, giro: 1 };
  };
  /* spegne una coppia. Torna il muro nuovo e cosa è successo: file cadute, numeri finiti, punti */
  const spegni = (M, i, j) => {
    if (!coppia(M, i, j)) return null;
    const s = [...M.s];
    s[i] = s[j] = "1";
    const q = strada(i, j).q,
      file = [];
    for (let r = 0; r * C < s.length; r++) {
      const R = s.slice(r * C, r * C + C);
      if (!R.includes("0")) file.push(r);
    }
    const tiene = k => !file.includes(Math.floor(k / C)),
      n = [...M.n].filter((_, k) => tiene(k)).join(""),
      s2 = s.filter((_, k) => tiene(k)).join(""),
      su = (q ? 40 : 10) + file.length * 100,
      vuoto = !s2.includes("0"),
      N = { ...M, n: n, s: s2, f: Math.max(0, M.f - file.filter(r => r * C < M.f).length * C), p: M.p + su + (vuoto ? 500 + 100 * M.a : 0) };
    return { M: N, file, su, q, vuoto, finiti: [...new Set([M.n[i], M.n[j]])].filter(d => ![...n].some((x, k) => x === d && s2[k] === "0")) };
  };
  const aggiungi = M => {
    if (!M.a || !accese(M)) return null;
    const r = [...M.n].filter((_, k) => M.s[k] === "0").join("");
    return { ...M, n: M.n + r, s: M.s + "0".repeat(r.length), a: M.a - 1, f: M.n.length };
  };
  const perso = M => !M.a && accese(M) > 0 && !mosse(M).length;
  /* quali numeri ci sono ancora */
  const restano = M => "123456789".split("").map(d => [...M.n].some((x, k) => x === d && M.s[k] === "0"));
  const nuovo = (l, t = 0, seme) => {
    const L = LIV(l),
      S = SEMI[Math.min(l, SEMI.length) - 1],
      x = seme ?? (S ? S[(l > SEMI.length ? t + l : t) % S.length] : l * 7919 + t * 104729);
    return { l, n: scrivi(x, L.n), s: "0".repeat(L.n), a: L.a, i: AIUTI, p: 0, f: 0 };
  };
  /* un muro salvato: se non torna, si riparte */
  const buono = M => !!M && typeof M.n === "string" && typeof M.s === "string" && /^[1-9]{1,2000}$/.test(M.n) && /^[01]+$/.test(M.s) && M.n.length === M.s.length && M.s.includes("0") && [M.l, M.a, M.i, M.p, M.f].every(x => Number.isInteger(x) && x >= 0) && M.l > 0;
  const R = { C, LIV, AIUTI, SEMI, caso, va, vede, coppia, mosse, accese, strada, spegni, aggiungi, perso, restano, nuovo, buono, scrivi };
  typeof module === "object" && module.exports ? (module.exports = R) : (radice.DRPTENR = R);
})(typeof window === "object" ? window : globalThis);
