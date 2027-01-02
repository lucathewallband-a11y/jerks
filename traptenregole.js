/* TRAP TEN (Luca, 2 gen 2027), solo le regole: nessuna grafica, si provano con node (prove/trapten.test.js).
   Un muro di casse, nove per fila, un numero da 1 a 9 su ognuna. Se ne spengono due alla volta: uguali, o che insieme fanno 10. Devono vedersi: di fianco, sopra e sotto, in diagonale, o una dopo l'altra leggendo, con in mezzo solo casse già spente. Fila tutta spenta = cade. Il "+" riscrive in fondo i numeri rimasti. Muro vuoto = vinto.
   Un muro è {l livello, n "4126..." i numeri, s "0100..." quali sono spente, a quanti "+", i quanti aiuti, p punti, f quante ce n'erano prima dell'ultimo "+"} */
(radice => {
  const C = 9,
    /* quanto è lungo il muro e quanti "+" ci sono, per livello. I semi sono muri provati uno per uno da giocatori finti (strumento tara.js): si possono finire tutti, chi tocca a caso perde quasi sempre e chi guarda bene vince (Luca, 2 gen 2027: "alza lo skill gap") */
    LIV = l => (l < 2 ? { n: 18, a: 3 } : l < 5 ? { n: 27, a: 3 } : l < 13 ? { n: 36, a: 3 } : l < 31 ? { n: 45, a: 3 } : { n: 45, a: 2 }),
    AIUTI = 2,
    SEMI = [[2101,205,2934,2226,1778,1596],[913,284,156,2813,2608,812],[793,2327,23,1035,714,1087],[492,2159,2366,1592,973,2377],[1206,1153,2459,2245,81,867],[174,376,1567,999,2334,571],[2084,1578,2311,1976,2536,1261],[1992,1342,2012,931,372,2131],[1185,980,2918,843,1326,1012],[2516,2252,1473,476,1366,2656],[2717,865,1360,1406,1566,545],[2926,429,71,1738,2314,1343],[23010,817,27575,13270,18234,6012],[7758,15147,11440,18709,4763,18440],[18582,13932,16497,1176,10271,28326],[5455,12083,17738,21651,29472,6648],[2880,13848,3986,12469,123,22690],[24480,7413,5488,23768,28281,21130],[7418,15306,14141,6824,10421,2430],[10780,9886,13736,25786,23701,8397],[20372,23328,25848,26060,1082,13748],[29863,14928,1323,9627,27028,10459],[13083,14486,5868,21876,22587,3547],[11459,3356,9468,782,14391,10289],[10900,14106,29986,4788,17144,27833],[24509,23121,21378,17036,10317,1261],[26960,2452,5998,11405,20846,28504],[16087,20559,5567,21818,16372,20082],[13954,14395,19481,4844,22536,29547],[1371,12810,9870,865,10685,720],[255,23975,7248,1293,12815,26917],[16730,27081,24504,28724,23390,8896],[23019,13404,7979,24093,428,22704],[8161,26535,14065,27001,25337,24512],[29083,28968,13064,5962,21970,29316],[5963,10271,21048,19093,15317,20294],[14101,26426,23581,26784,25206,22293],[2141,8003,7047,18860,23876,22904],[11615,7323,554,24910,28867,22429],[14090,21374,19742,24864,19261,10526],[10048,433,8776,5577,13262,15161],[10700,643,20088,23258,7847,14761],[24897,11533,1788,23830,6781,14959],[3376,5748,15961,29472,4521,9602],[10561,12965,22912,1326,11457,16251],[25907,23184,12973,26247,12077,6647],[5595,26980,18834,10093,25027,6027],[27122,22864,15086,5216,4985,22411],[3268,9886,28109,24337,6636,18417],[19588,18755,3045,7029,7997,7812],[24920,21651,6942,21174,20750,24891],[1218,22913,6477,11242,16709,1082],[10806,24332,12873,29408,16054,12637],[20254,29008,16152,10335,2430,17874],[13954,4714,2907,6824,24613,17465],[10421,4317,23681,11048,1114,23328],[13989,14529,8414,22970,10289,13346],[11443,12868,15672,14391,13195,19673],[14106,24530,17036,2840,21630,20942],[23702,27742,9919,5998,9468,1185]];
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
