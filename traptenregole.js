/* TRAP TEN (Luca, 2 gen 2027), solo le regole: nessuna grafica, si provano con node (prove/trapten.test.js).
   Un muro di casse, nove per fila, un numero da 1 a 9 su ognuna. Se ne spengono due alla volta: uguali, o che insieme fanno 10. Devono vedersi: di fianco, sopra e sotto, in diagonale, o una dopo l'altra leggendo, con in mezzo solo casse già spente. Fila tutta spenta = cade. Il "+" riscrive in fondo i numeri rimasti. Muro vuoto = vinto.
   Un muro è {l livello, n "4126..." i numeri, s "0100..." quali sono spente, a quanti "+", i quanti aiuti, p punti, f quante ce n'erano prima dell'ultimo "+"} */
(radice => {
  const C = 9,
    /* quanto è lungo il muro e quanti "+" ci sono, per livello. I semi sono muri provati uno per uno da giocatori finti (strumento tara.js): si possono finire tutti, chi tocca a caso perde quasi sempre e chi guarda bene vince (Luca, 2 gen 2027: "alza lo skill gap") */
    LIV = l => (l < 2 ? { n: 18, a: 3 } : l < 5 ? { n: 27, a: 3 } : l < 13 ? { n: 36, a: 3 } : l < 31 ? { n: 45, a: 3 } : { n: l > 60 && l % 2 === 0 ? 54 : 45, a: 2 }),
    AIUTI = 2,
    SEMI = [[2101,205,2934,2226,1778,1596],[913,284,156,2813,2608,812],[793,2327,23,1035,714,1087],[492,2159,2366,1592,973,2377],[1206,1153,2459,2245,81,867],[174,376,1567,999,2334,571],[2084,1578,2311,1976,2536,1261],[1992,1342,2012,931,372,2131],[1185,980,2918,843,1326,1012],[2516,2252,1473,476,1366,2656],[2717,865,1360,1406,1566,545],[2926,429,71,1738,2314,1343],[23010,817,27575,13270,18234,6012],[7758,15147,11440,18709,4763,18440],[18582,13932,16497,1176,10271,28326],[5455,12083,17738,21651,29472,6648],[2880,13848,3986,12469,123,22690],[24480,7413,5488,23768,28281,21130],[7418,15306,14141,6824,10421,2430],[10780,9886,13736,25786,23701,8397],[20372,23328,25848,26060,1082,13748],[29863,14928,1323,9627,27028,10459],[13083,14486,5868,21876,22587,3547],[11459,3356,9468,782,14391,10289],[10900,14106,29986,4788,17144,27833],[24509,23121,21378,17036,10317,1261],[26960,2452,5998,11405,20846,28504],[16087,20559,5567,21818,16372,20082],[13954,14395,19481,4844,22536,29547],[1371,12810,9870,865,10685,720],[255,23975,7248,1293,12815,26917],[16730,27081,24504,28724,23390,8896],[23019,13404,7979,24093,428,22704],[8161,26535,14065,27001,25337,24512],[29083,28968,13064,5962,21970,29316],[5963,10271,21048,19093,15317,20294],[14101,26426,23581,26784,25206,22293],[2141,8003,7047,18860,23876,22904],[11615,7323,554,24910,28867,22429],[14090,21374,19742,24864,19261,10526],[10048,433,8776,5577,13262,15161],[10700,643,20088,23258,7847,14761],[24897,11533,1788,23830,6781,14959],[3376,5748,15961,29472,4521,9602],[10561,12965,22912,1326,11457,16251],[25907,23184,12973,26247,12077,6647],[5595,26980,18834,10093,25027,6027],[27122,22864,15086,5216,4985,22411],[3268,9886,28109,24337,6636,18417],[19588,18755,3045,7029,7997,7812],[24920,21651,6942,21174,20750,24891],[1218,22913,6477,11242,16709,1082],[10806,24332,12873,29408,16054,12637],[20254,29008,16152,10335,2430,17874],[13954,4714,2907,6824,24613,17465],[10421,4317,23681,11048,1114,23328],[13989,14529,8414,22970,10289,13346],[11443,12868,15672,14391,13195,19673],[14106,24530,17036,2840,21630,20942],[23702,27742,9919,5998,9468,1185],[115574,153204,127048,169046,40021,42323],[121347,68937,52922,104754,107428,101988],[110485,94023,58131,101477,41572,126653],[77618,41060,108852,116709,127417,168901],[130137,100392,87920,89803,109548,123839],[119935,64818,127404,71095,146176,137660],[72060,117861,71337,49575,138563,103975],[90050,93117,63160,94759,100144,143270],[73461,116490,46483,153177,71421,149344],[103313,68719,164228,137890,90963,43653],[110467,70361,96631,117634,163804,116343],[79038,63745,140558,65355,127716,43848],[111927,136045,169596,160082,91275,59488],[159739,151901,100000,103589,60555,94992],[120112,135775,61702,62168,121568,149952],[94769,79793,104475,45146,58245,154595],[59677,107660,158195,137638,81085,115448],[59921,80706,126331,122352,44334,63560],[127026,96420,57754,161896,99713,168487],[139657,58253,89038,52482,147170,169843],[161306,136934,151343,164336,159912,150342],[148817,95126,127761,141421,114063,168077],[133598,103443,98158,144520,122971,146944],[88459,108378,157311,106897,70848,65257],[61869,54639,99799,105445,71146,135022],[112550,127714,123414,157939,138937,43902],[89038,64728,130972,80439,91990,44257],[122700,148430,120138,60505,59590,117672],[58150,47031,63776,102185,121693,42354],[43034,163220,159682,57702,96682,83360],[76865,99425,115777,55045,81575,81566],[61318,156345,98662,150463,72406,164857],[90323,156345,144261,95380,84269,50233],[113714,133622,55692,155457,90389,115515],[132044,130219,42150,87027,115687,117393],[61389,131718,120685,109210,69207,158673],[118079,90851,115310,131540,71539,54417],[130064,85041,68030,101897,52808,57776],[114623,89914,133556,45015,116707,41747],[153656,43330,140905,161905,147125,115162],[125735,131305,120410,89857,50965,144712],[116600,53908,79811,74833,87145,152356],[61037,111584,42795,133499,57912,92602],[143874,63082,101507,146138,93678,40060],[144730,94039,54594,71061,76442,92061],[123781,49397,55291,126892,92299,65017],[138287,140558,136094,92573,58194,123216],[56234,125734,159321,124028,42791,140507],[106714,90887,160265,94259,71127,47044],[86554,80475,60987,90727,160874,151790],[78091,150144,161874,150720,62953,167442],[105723,66713,82675,148118,90323,50252],[61887,93923,52274,63842,62563,130904],[84038,70773,108399,123307,88676,97897],[106984,63160,125793,147338,115163,155555],[137872,91577,169283,128247,76728,131697],[88475,168835,129782,91001,61064,53370],[161306,153454,144905,59253,48016,135775],[48757,79811,89866,55347,169045,63641],[48757,77429,166955,104690,74428,118491],[77945,76807,86986,44156,85176,145662],[77528,94528,131199,42255,135141,113830],[44829,139866,137111,160936,156528,155505],[50119,150342,143101,70495,65225,74265],[117990,60991,106188,67208,161471,156100],[99929,157427,67745,169443,162112,79878],[83074,67720,50194,162483,134482,60064],[75805,163442,92568,89754,116258,121246],[113027,137466,156670,109040,124184,138754],[41816,87814,137385,147537,140188,93792],[41513,68039,153100,62243,43709,97951],[121386,102810,90762,94918,118071,71561],[44493,164101,112642,51446,69737,79437],[140249,162574,123676,91332,144696,96584],[68484,90762,47464,146604,122182,110710],[41348,93452,121423,108269,114500,160118],[125340,123995,57827,83322,75550,62366],[60815,73463,42897,120101,110380,141140],[89691,137261,86174,65329,121249,44073],[77386,56989,80081,136954,139866,124762],[159404,168546,46404,149652,155452,49250],[58695,149298,81589,100392,144745,105593],[59018,51815,114638,79913,85800,56471],[79026,103745,152671,130588,103816,64814],[43088,150014,52668,129450,112091,102773],[140497,62109,46140,159850,157361,74916],[78137,157427,162882,109511,100982,169790],[94222,55043,147381,135022,112828,144028],[73633,159348,64640,154934,78607,70773],[83713,40641,94140,150227,112255,154633],[116424,54617,59752,71291,48481,103223],[80398,110359,149074,95422,139808,121153],[146176,62577,130526,136915,85669,128105],[127673,64033,135014,145726,54808,64324],[85872,155443,124412,53579,96196,123467],[40955,139294,166901,144181,61599,100293],[141421,120689,45146,160091,66623,140031],[114004,41276,42046,92644,112264,88100],[101455,97444,90715,100084,105945,85354],[102033,120018,91343,147958,99791,161767],[128048,124486,156079,100453,155327,58556],[88622,125561,64694,158190,77692,125181],[41806,77454,137642,99376,128890,169230],[48390,137863,83056,144302,107635,160265],[118331,140522,159260,153196,136027,109289],[66608,136805,112091,154181,64791,166568],[151280,55201,58668,79373,146871,140249],[156216,163519,44201,61276,124476,41428],[58944,155885,56858,90809,82536,112595],[116362,63864,44105,69781,101520,80929],[123800,43034,122661,117691,59215,84492],[93433,154874,133719,113027,74092,124187],[62735,105723,107471,156774,159763,40244],[119875,47956,134857,165619,149100,96267],[160059,127687,110472,107749,105138,104819],[146388,107509,104327,93475,134391,108760],[150796,86856,158451,133389,166555,109529],[73793,81201,134901,65888,83469,137600],[112311,40278,41853,76003,105804,72631],[138563,124291,80774,130271,154444,70887],[84479,151708,113624,135077,134152,134387],[74318,154481,100226,46886,115215,65952],[122716,125317,118696,153500,49693,41737],[161056,99282,159684,141594,125185,132064],[61599,65238,154994,151661,105420,136954],[78441,103247,57721,164104,44281,161240],[160319,71599,75963,166322,87982,50915],[86577,154586,63760,156700,78703,43525],[109530,93678,125298,98263,70382,119328],[92040,60617,114116,69702,168512,60919],[87587,123307,91721,146864,159503,162112],[41266,100888,142587,63661,138935,80862],[44540,60555,56599,42372,54633,120158],[48373,48772,117278,54040,168730,117695],[76195,157693,135096,124187,44666,64033],[61703,112102,80710,59172,148465,83865],[41892,139712,80862,101327,79878,112126],[142617,168487,120112,94308,52359,143558],[51249,128803,58695,146603,86316,159684],[91448,85966,52115,99376,77865,121925]];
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
  /* IL CARATTERE DELLE CITTÀ (Luca, 2 gen 2027: "differenziale anche per caratteristiche come le abbiamo fatte su Skate Drop"). I numeri vanno sempre a due a due allo stesso modo, cambia il muro:
     0 Napoli, lava: una volta a muro si cancella un numero a scelta (z). 1 Roma, marmo: alcune casse sono chiuse (q "1") e si aprono quando se ne spegne una accanto. 2 Bologna, portici: attraverso alcune casse (q "2") si vede anche da accese. 3 Pavia, il Ticino: ogni FIUME coppie (h) la piena porta tre numeri in fondo, g volte */
  const FIUME = 5,
    tipo = (M, i) => (M.q && M.q[i]) || "0",
    lati = i => [i - C, i + C, ...(i % C ? [i - 1] : []), ...(i % C < C - 1 ? [i + 1] : [])];
  /* le casse accese che una cassa vede: otto strade, la prima accesa di ognuna; sotto a un portico si vede anche quella dopo */
  const vede = (M, i) => {
    const T = M.n.length,
      o = new Set(),
      r = Math.floor(i / C),
      c = i % C,
      ferma = j => M.s[j] === "0" && (o.add(j), tipo(M, j) !== "2"),
      giu = (dr, dc) => {
        for (let y = r + dr, x = c + dc; y >= 0 && x >= 0 && x < C && y * C + x < T; y += dr, x += dc) if (ferma(y * C + x)) return;
      };
    for (let j = i + 1; j < T; j++) if (ferma(j)) break;
    for (let j = i - 1; j >= 0; j--) if (ferma(j)) break;
    [[1, 0], [-1, 0], [1, 1], [-1, -1], [1, -1], [-1, 1]].forEach(d => giu(...d));
    return [...o];
  };
  const libera = (M, i) => M.s[i] === "0" && tipo(M, i) !== "1";
  const coppia = (M, i, j) => i !== j && libera(M, i) && libera(M, j) && va(M.n[i], M.n[j]) && vede(M, i).includes(j);
  const mosse = M => {
    const o = [];
    for (let i = 0; i < M.n.length; i++) if (libera(M, i)) for (const j of vede(M, i)) if (j > i && libera(M, j) && va(M.n[i], M.n[j])) o.push([i, j]);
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
  /* casse spente: cadono le file vuote, si aprono i marmi accanto, a Pavia sale il fiume. Torna il muro nuovo e cosa è successo: file cadute, numeri finiti, punti, marmi aperti (posti di prima), numeri portati dal fiume */
  /* IL DROP (Luca, 2 gen 2027: "migliora soprattutto la meccanica"). CARICA coppie da 10 di fila e il DROP è pieno: si sceglie un numero e spariscono tutti i suoi. Una coppia di numeri uguali rompe la serie; pieno, resta pieno finché non si usa. Chi tocca a caso non ci arriva quasi mai, chi guarda e mette in ordine sì */
  const CARICA = 6,
    carica = M => M.c || CARICA,
    pieno = M => (M.d || 0) >= carica(M);
  const via = (M, L, q, come) => {
    const s = [...M.s],
      t = M.q && [...M.q],
      aperti = [],
      file = [];
    L.forEach(i => (s[i] = "1"));
    if (t) for (const i of L) for (const j of lati(i)) if (t[j] === "1") (t[j] = "0"), s[j] === "0" && aperti.push(j);
    for (let r = 0; r * C < s.length; r++) {
      const R = s.slice(r * C, r * C + C);
      if (!R.includes("0")) file.push(r);
    }
    const tiene = (_, k) => !file.includes(Math.floor(k / C)),
      n = [...M.n].filter(tiene).join(""),
      s2 = s.filter(tiene).join(""),
      su = (come === "lava" ? 0 : come ? L.length * 20 : q ? 40 : 10) + file.length * 100,
      vuoto = !s2.includes("0"),
      N = { ...M, n: n, s: s2, f: Math.max(0, M.f - file.filter(r => r * C < M.f).length * C), p: M.p + su + (vuoto ? 500 + 100 * M.a : 0) };
    if (t) N.q = t.filter(tiene).join("");
    if (!come) N.d = pieno(M) ? carica(M) : +M.n[L[0]] + +M.n[L[1]] === 10 ? (M.d || 0) + 1 : 0;
    let porta = 0;
    if (M.g && !come) {
      N.h = (M.h || 0) + 1;
      if (N.h >= FIUME && !vuoto) {
        const r = caso(M.p * 31 + M.n.length * 7 + M.l),
          d = () => 1 + Math.floor(r() * 9),
          a = d();
        let b = d();
        while (va(a, b)) b = d();
        porta = 3;
        Object.assign(N, { n: n + a + b + d(), s: s2 + "000", h: 0, g: M.g - 1 });
        if (N.q) N.q += "000";
      }
    }
    return { M: N, file, su, q, vuoto, aperti, porta, finiti: [...new Set(L.map(i => M.n[i]))].filter(d => ![...N.n].some((x, k) => x === d && N.s[k] === "0")) };
  };
  const spegni = (M, i, j) => (coppia(M, i, j) ? via(M, [i, j], strada(i, j).q) : null);
  /* la lava cancella un numero solo, qualunque sia */
  const spacca = (M, i) => (M.z && M.s[i] === "0" ? via({ ...M, z: M.z - 1 }, [i], 0, "lava") : null);
  /* il DROP: via tutte le casse accese con quel numero, marmo compreso */
  const drop = (M, d) => {
    const L = [...M.n].map((x, i) => i).filter(i => M.n[i] === String(d) && M.s[i] === "0");
    return pieno(M) && L.length ? { ...via({ ...M, d: 0 }, L, 0, "drop"), L } : null;
  };
  const aggiungi = M => {
    if (!M.a || !accese(M)) return null;
    const r = [...M.n].filter((_, k) => M.s[k] === "0").join("");
    return { ...M, n: M.n + r, s: M.s + "0".repeat(r.length), ...(M.q ? { q: M.q + "0".repeat(r.length) } : {}), a: M.a - 1, f: M.n.length };
  };
  const perso = M => !M.a && !M.z && !pieno(M) && accese(M) > 0 && !mosse(M).length;
  /* quali numeri ci sono ancora */
  const restano = M => "123456789".split("").map(d => [...M.n].some((x, k) => x === d && M.s[k] === "0"));
  /* LA MAPPA A GOCCIA (Luca, 2 gen 2027): duecento livelli, venti gocce da dieci. Dalla punta la strada si divide due volte e in fondo ci sono quattro carte: dove si va decide quale si vince. Una tappa è "riga.posto", la strada fatta è una fila di 0 e 1 (sinistra, destra). Più a destra = muri più duri, e carte con più gocce */
  const TANTI = 200,
    PASSO = 10,
    goccia = l => Math.floor(l / PASSO), // dai livelli vinti
    /* la mappa di ogni goccia: stesse strade a rivoli di Drop the silence (giocoregole.js), sempre uguale per tutti. righe[r][c] = {x posto 0-1, v [colonne dove porta], t "e" se è tosto}. In cima quattro strade, una carta per una */
    disegni = {},
    mappa = g => {
      for (let s = 1; !disegni[g]; s++) {
        const R = caso(g * 7001 + s * 131),
          tra = (a, b) => a + Math.floor(R() * (b - a + 1)),
          M = Array.from({ length: PASSO }, () => Array(4).fill(null)),
          passi = [];
        for (let w = 0; w < 6; w++) {
          let c = w < 4 ? [0, 3, 1, 2][w] : tra(0, 3);
          for (let r = 0; r < PASSO; r++) {
            M[r][c] ||= { v: [] };
            if (r === PASSO - 1) break;
            let n = Math.max(0, Math.min(3, c + tra(-1, 1)));
            if (n !== c && passi.some(([q, a, b]) => q === r && ((a > c && b < n) || (a < c && b > n) || (a === n && b === c)))) n = c; // le strade non si incrociano
            passi.push([r, c, n]);
            if (!M[r][c].v.includes(n)) M[r][c].v.push(n);
            c = n;
          }
        }
        M.forEach((L, r) =>
          L.forEach((q, c) => {
            if (!q) return;
            q.v.sort();
            q.x = +((c + 0.5) / 4 + (R() - 0.5) * 0.09).toFixed(3);
            q.t = r && R() < 0.1 + c * 0.1 ? "e" : "b";
          })
        );
        /* tutte e quattro le carte, e da ogni partenza si arriva almeno a due */
        if (M[PASSO - 1].every(Boolean) && M[0].every((q, c) => !q || porta(M, 0, c).length > 1) && M.slice(1, -1).filter(L => L.some(q => !q)).length > 3) disegni[g] = M;
      }
      return disegni[g];
    },
    /* a quali carte si può ancora arrivare da una tappa */
    porta = (M, r, c) => {
      let K = [c];
      for (; r < PASSO - 1; r++) K = [...new Set(K.flatMap(k => M[r][k].v))];
      return K.sort();
    },
    /* dove si può andare. x = le colonne prese, una cifra a tappa ("021"); chi arriva dai livelli di prima non ha una strada, "-": le ha tutte aperte */
    segue = (l, x) => ((x || "").length === l % PASSO ? x || "" : "-".repeat(l % PASSO)),
    aperte = (l, x) => {
      const M = mappa(goccia(l)),
        r = l % PASSO,
        d = segue(l, x)[r - 1],
        q = r && M[r - 1][d];
      return q ? q.v : [0, 1, 2, 3].filter(c => M[r][c]);
    },
    /* di quanti livelli è più duro: più a destra di più, e i tosti ancora di più */
    duro = (g, r, c) => c * 4 + (mappa(g)[r][c].t === "e" ? 10 : 0);
  /* quanto pesa il carattere di ogni città, tarato coi giocatori finti (strumento citta.js) */
  const CARATTERE = [
    (n, r, a) => ({ z: 2, a: Math.min(a, 2) - (a < 3) }),
    (n, r) => ({ q: sparge(n, r, "1", Math.round(n / 7)) }),
    (n, r) => ({ q: sparge(n, r, "2", Math.round(n / 13)) }),
    (n, r, a) => ({ g: 4, h: 0, a: a - 1 })
  ];
  /* casse speciali sparse, mai due attaccate */
  const sparge = (n, r, k, quante) => {
    const q = Array(n).fill("0");
    for (let g = 0; quante && g < 400; g++) {
      const i = Math.floor(r() * n);
      if (q[i] === "0" && !lati(i).some(j => q[j] === k)) (q[i] = k), quante--;
    }
    return q.join("");
  };
  /* duro = per chi è già esperto (Luca, 2 gen 2027: "aumentare lo skill gap considerevolmente, bello grosso"): muri di 60 livelli più avanti e due file più lunghi, un "+" in meno (a Napoli una lava), il DROP con 8 coppie, nessun aiuto */
  const nuovo = (l, t = 0, seme, piu = 0, b = -1, tosto = 0) => {
    const e = Math.min(l + piu + (tosto ? 60 : 0), Math.max(l, TANTI)),
      L = LIV(e),
      S = SEMI[Math.min(e, SEMI.length) - 1],
      x = seme ?? (S ? S[(l > SEMI.length ? t + l : t) % S.length] : l * 7919 + t * 104729),
      n = L.n + (b === 3 ? C : 0) + (tosto ? C * 2 : 0), // Pavia è una fila più lunga
      M = { l, m: n, n: scrivi(x, n), s: "0".repeat(n), a: L.a, i: tosto ? 0 : AIUTI, p: 0, f: 0, ...(CARATTERE[b] ? { b, ...CARATTERE[b](n, caso(x * 31 + b), L.a) } : {}) };
    if (tosto) {
      M.c = 8;
      if (M.z) M.z = 1;
      if (M.g) M.g = 5;
      if (b !== 0 && b !== 3) M.a--;
    }
    return M;
  };
  /* LA SEASON (Luca, 2 gen 2027: "anche sugli altri due fai le season in stile Drop the silence"). Dura un mese: dieci date, una fila della gradinata a testa, e ogni data ha la sua regola. I muri sono uguali per tutti e cambiano ogni mese; chi perde ne trova un altro della stessa data.
     b = la città, f = file da nove, a = quanti "+", z lava, q = [una cassa di marmo ogni tot, un portico ogni tot], g = quante volte sale il Ticino, c = coppie per il DROP, i = aiuti. Tarate coi giocatori finti (citta.js STAG=1) */
  const DATE = [
      { n: "Lava", d: "Cancella due numeri", b: 0, f: 5, a: 1, z: 2 },
      { n: "Portici", d: "Ci si vede attraverso", b: 2, f: 4, a: 2, q: [0, 9] },
      { n: "Marmo", d: "Si apre spegnendo accanto", b: 1, f: 4, a: 2, q: [6, 0] },
      { n: "Ticino", d: "Ogni 5 coppie porta 3 numeri", b: 3, f: 5, a: 2, g: 4 },
      { n: "Senza rete", d: "Niente aiuti e niente DROP", b: 0, f: 5, a: 2, c: 99, i: 0 },
      { n: "Due gocce", d: "DROP con 4 coppie, ma un + solo", b: 0, f: 6, a: 1, c: 4 },
      { n: "Marmo sotto i portici", d: "Il marmo si apre, i portici si attraversano", b: 2, f: 5, a: 1, q: [7, 11] },
      { n: "Cava", d: "Marmo ovunque, e una lava", b: 1, f: 6, a: 1, q: [4, 0], z: 1 },
      { n: "Piena", d: "Il Ticino sale sette volte", b: 3, f: 6, a: 2, g: 7 },
      { n: "Tutto insieme", d: "Lava, marmo, portici e Ticino", b: 1, f: 6, a: 0, q: [6, 12], g: 5, z: 1, i: 0 }
    ],
    /* le tre carte di ogni mese, chi vince ne tiene una. Mai toccare un mese già cominciato. Non ci sono le sette Leggendarie né le carte della season di Drop the silence (stagioni.json, aggiorna/stagioni.py le salta) */
    PREMI = {
      "01": ["Kid Yugi", "Shiva", "Tony Boy"],
      "02": ["Simba La Rue", "Artie 5ive", "Nerissima Serpe"],
      "03": ["Tony Effe", "Marracash", "Diss Gacha"],
      "04": ["Baby Gang", "Guè", "Astro"],
      "05": ["Rondodasosa", "Tedua", "Pyrex"],
      "06": ["Nayt", "Madame", "Flaco G"],
      "07": ["Vegas Jones", "Salmo", "Tokyo"],
      "08": ["VillaBanks", "G.Mineiro", "Enzo Benz"],
      "09": ["NABI", "DrefGold", "Disme"],
      10: ["Skinny", "LILCR", "Lito"],
      11: ["twentyone21", "Faneto", "KETA"],
      12: ["GionnyScandal", "Latrelle", "Khodi"]
    },
    parola = t => [...t].reduce((a, c) => Math.imul(a ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261),
    /* mese "2027-01", g da 1 a 10, t = quante volte si è già perso */
    data = (mese, g, t = 0, tosto = 0) => {
      const o = DATE[g - 1],
        x = parola(mese + "/" + g + "/" + t),
        r = caso(x ^ 0x5bd1e995),
        n = (o.f + (tosto ? 1 : 0)) * C,
        M = { l: g, se: 1, b: o.b, m: n, n: scrivi(x, n), s: "0".repeat(n), a: o.a, i: tosto ? 0 : (o.i ?? AIUTI), p: 0, f: 0 };
      if (o.z) M.z = o.z;
      if (o.g) (M.g = o.g), (M.h = 0);
      if (o.c || tosto) M.c = o.c ? o.c + (tosto && o.c < 20 ? 2 : 0) : 8;
      if (o.q) {
        const a = sparge(n, r, "1", o.q[0] ? Math.round(n / o.q[0]) : 0),
          b = sparge(n, r, "2", o.q[1] ? Math.round(n / o.q[1]) : 0);
        M.q = [...a].map((k, i) => (k === "0" ? b[i] : k)).join("");
      }
      return M;
    };
  /* le gocce delle quattro carte in palio, da sinistra a destra: i quattro numeri più bassi tra le carte che mancano, uno diverso per città. Finite quelle da 4 si sale a 5, 6, 7. Se di numeri diversi ne restano meno di quattro si ripete il più alto che c'è. L = le gocce di ogni carta che manca */
  const scala = L => {
    const R = [...L].sort((a, b) => a - b),
      o = [...new Set(R)].slice(0, 4);
    o.forEach(g => R.splice(R.indexOf(g), 1));
    while (o.length < 4 && R.length) o.push(R.pop());
    return o.sort((a, b) => a - b);
  };
  /* le quindici carte Trap che qui si vincono potenziate, a 4 gocce (Luca, 2 gen 2027): con le cinque che ne hanno 4 davvero fanno venti, una per mappa. Artisti da 2 gocce che non stanno tra i premi della season. Chi arriva a 4 coi suoi dischi esce da solo */
  const POTENZIATE = ["Fashion Forty", "Vaz Tè", "Macello", "Enny P", "MBOSS", "Yung Pips", "Praci", "Over Lapa", "YD Frost", "6occia", "Abby 6ix", "Young Hash", "UNK", "Tramo", "Marte"];
  /* i punti messi da parte che aprono una tappa senza finire il muro. Un muro perso ne fa circa 1.300 (strumento punti.js): ci vogliono quattro partite, sei per chi ha i muri duri */
  const soglia = tosto => (tosto ? 8000 : 5000);
  /* un muro salvato: se non torna, si riparte */
  const buono = M => !!M && typeof M.n === "string" && typeof M.s === "string" && /^[1-9]{1,2000}$/.test(M.n) && /^[01]+$/.test(M.s) && M.n.length === M.s.length && M.s.includes("0") && [M.l, M.a, M.i, M.p, M.f].every(x => Number.isInteger(x) && x >= 0) && M.l > 0 && (M.q === undefined || (typeof M.q === "string" && /^[012]+$/.test(M.q) && M.q.length === M.n.length)) && [M.z, M.g, M.h, M.d, M.c, M.m].every(x => x === undefined || (Number.isInteger(x) && x >= 0));
  const R = { C, LIV, AIUTI, SEMI, caso, va, vede, coppia, mosse, accese, strada, spegni, spacca, drop, pieno, carica, CARICA, tipo, libera, FIUME, CARATTERE, aggiungi, perso, restano, TANTI, PASSO, goccia, mappa, porta, segue, aperte, duro, nuovo, DATE, PREMI, data, soglia, scala, POTENZIATE, buono, scrivi };
  typeof module === "object" && module.exports ? (module.exports = R) : (radice.DRPTENR = R);
})(typeof window === "object" ? window : globalThis);
