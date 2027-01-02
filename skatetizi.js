/* SKATE DROP, GLI SKATER (Luca, 1 gen 2027: "testoni", "in stile diario" di scuola: testa grande, contorno nero, facce storte). Personaggi nostri, mai persone vere.
   Sono pupazzi a pezzi: testa, busto, braccio, gamba, scarpa e la tavola in dodici giri. Li modella /mnt/project-files/jerks/skate/tizi.py, li inchiostra inchiostro.py, foglio.py li mette in un'immagine sola per skater e scrive qui PEZZI: [x, y, largo, alto, perno x, perno y].
   Ogni skater ha quattro facce (testa, testas quando salta, testam quando cade, testav quando vince) e i capelli a parte, che si muovono. Gli altri due, guardia e vecchio, vanno a piedi: altri.py.
   DRPTIZI.disegna(g, chi, posa, t, {gira, faccia, vento, alza, piedi, bastone}): l'origine è tra le ruote, y verso il basso, 60 = un metro */
(() => {
  const PEZZI = {"bologna":{"testa":[0,0,284,255,138.0,128.0],"testas":[288,0,283,255,138.0,128.0],"testam":[575,0,280,255,138.0,128.0],"testav":[859,0,283,255,138.0,128.0],"chioma":[0,259,352,249,193.0,198.0],"busto":[356,259,144,182,78.0,145.0],"braccio":[504,259,81,178,36.0,27.0],"gamba":[589,259,83,120,39.0,27.0],"tavola2":[676,259,378,113,189.0,33.0],"tavola4":[0,512,378,113,189.0,43.0],"tavola10":[382,512,378,113,189.0,30.0],"tavola8":[764,512,377,112,189.0,40.0],"tavola1":[0,629,378,110,189.0,28.0],"tavola7":[382,629,378,110,189.0,42.0],"tavola3":[764,629,378,106,189.0,34.0],"tavola9":[0,743,378,106,189.0,32.0],"tavola11":[382,743,377,106,189.0,28.0],"tavola5":[763,743,378,105,189.0,38.0],"tavola0":[0,853,378,96,189.0,28.0],"tavola6":[382,853,378,96,189.0,29.0],"scarpa":[764,853,127,78,45.0,20.0]},"napoli":{"chioma":[0,0,424,298,216.0,209.0],"testa":[428,0,284,254,138.0,127.0],"testas":[716,0,283,254,138.0,127.0],"testam":[0,302,280,254,138.0,127.0],"testav":[284,302,282,254,138.0,127.0],"busto":[570,302,118,177,59.0,140.0],"braccio":[692,302,81,177,35.0,27.0],"gamba":[777,302,78,121,38.0,27.0],"tavola4":[0,560,378,113,189.0,43.0],"tavola10":[382,560,377,113,188.0,30.0],"tavola2":[763,560,378,112,189.0,33.0],"tavola8":[0,677,378,112,189.0,40.0],"tavola1":[382,677,377,110,189.0,28.0],"tavola7":[763,677,378,109,189.0,42.0],"tavola3":[0,793,378,106,189.0,34.0],"tavola11":[382,793,377,106,189.0,28.0],"tavola5":[763,793,377,105,189.0,38.0],"tavola9":[0,903,377,105,189.0,32.0],"tavola0":[381,903,378,97,189.0,28.0],"tavola6":[763,903,376,96,188.0,29.0],"scarpa":[0,1012,126,77,44.0,19.0]},"modena":{"chioma":[0,0,386,272,203.0,194.0],"testa":[390,0,295,255,138.0,128.0],"testas":[689,0,295,255,138.0,128.0],"testam":[0,276,295,255,138.0,128.0],"testav":[299,276,295,255,138.0,128.0],"braccio":[598,276,81,178,38.0,27.0],"busto":[683,276,118,175,59.0,138.0],"gamba":[805,276,91,121,43.0,27.0],"tavola4":[0,535,378,113,189.0,43.0],"tavola10":[382,535,377,113,188.0,30.0],"tavola2":[763,535,378,112,189.0,33.0],"tavola8":[0,652,378,112,189.0,40.0],"tavola1":[382,652,377,110,189.0,28.0],"tavola7":[763,652,378,109,189.0,42.0],"tavola3":[0,768,378,106,189.0,34.0],"tavola11":[382,768,377,106,189.0,28.0],"tavola5":[763,768,377,105,189.0,38.0],"tavola9":[0,878,377,105,189.0,32.0],"scarpa":[381,878,144,98,52.0,39.0],"tavola0":[529,878,378,97,189.0,28.0],"tavola6":[0,987,376,96,188.0,29.0]},"roma":{"chioma":[0,0,508,322,263.0,259.0],"testa":[512,0,285,254,138.0,127.0],"testas":[801,0,283,254,138.0,127.0],"testam":[0,326,279,254,138.0,127.0],"testav":[283,326,282,254,138.0,127.0],"braccio":[569,326,73,177,34.0,27.0],"busto":[646,326,110,174,55.0,138.0],"gamba":[760,326,72,120,35.0,26.0],"tavola4":[0,584,378,113,189.0,43.0],"tavola10":[382,584,377,113,188.0,30.0],"tavola2":[763,584,378,112,189.0,33.0],"tavola8":[0,701,378,112,189.0,40.0],"tavola1":[382,701,377,110,189.0,28.0],"tavola7":[763,701,378,109,189.0,42.0],"tavola3":[0,817,378,106,189.0,34.0],"tavola11":[382,817,377,106,189.0,28.0],"tavola5":[763,817,377,105,189.0,38.0],"tavola9":[0,927,377,105,189.0,32.0],"tavola0":[381,927,378,97,189.0,28.0],"tavola6":[763,927,376,96,188.0,29.0],"scarpa":[0,1036,126,77,44.0,19.0]},"vecchio":{"testa":[0,0,341,297,167.0,170.0],"bastone":[345,0,67,270,11.0,39.0],"busto":[416,0,135,182,63.0,138.0],"braccio":[555,0,62,148,26.0,27.0],"gamba":[621,0,70,118,35.0,26.0],"scarpa":[695,0,126,77,44.0,19.0]},"guardia":{"testa":[0,0,320,296,157.0,161.0],"busto":[324,0,138,204,69.0,138.0],"braccio":[466,0,66,177,27.0,27.0],"gamba":[536,0,70,118,35.0,26.0],"scarpa":[610,0,126,77,44.0,19.0]},"falco":{"testa":[0,0,322,310,163.0,183.0],"testas":[326,0,307,310,163.0,183.0],"bastone":[637,0,58,396,29.0,104.0],"busto":[699,0,117,179,57.0,138.0],"braccio":[820,0,65,177,26.0,27.0],"gamba":[889,0,70,118,35.0,26.0],"scarpa":[963,0,127,77,44.0,19.0]},"squalo":{"testa":[0,0,330,278,157.0,150.0],"testas":[334,0,330,278,157.0,150.0],"busto":[668,0,106,177,53.0,138.0],"braccio":[778,0,65,177,26.0,27.0],"gamba":[847,0,70,118,35.0,26.0],"scarpa":[921,0,127,77,44.0,19.0]},"capo":{"testa":[0,0,283,297,140.0,141.0],"testas":[287,0,284,297,140.0,141.0],"bastone":[575,0,58,396,29.0,104.0],"busto":[637,0,171,188,81.0,138.0],"braccio":[812,0,65,177,26.0,27.0],"gamba":[881,0,70,118,35.0,26.0],"scarpa":[955,0,127,77,44.0,19.0]},"genova":{"chioma":[0,0,345,278,178.0,174.0],"testa":[349,0,283,255,138.0,128.0],"testas":[636,0,283,255,138.0,128.0],"testam":[0,282,280,255,138.0,128.0],"testav":[284,282,283,255,138.0,128.0],"braccio":[571,282,84,178,40.0,27.0],"busto":[659,282,120,175,60.0,138.0],"tavola2":[783,282,378,113,189.0,33.0],"tavola4":[0,541,378,113,189.0,43.0],"tavola10":[382,541,378,113,189.0,30.0],"tavola8":[764,541,377,112,189.0,40.0],"tavola1":[0,658,378,110,189.0,28.0],"tavola7":[382,658,378,110,189.0,42.0],"gamba":[764,658,85,108,40.0,27.0],"tavola3":[0,772,378,106,189.0,34.0],"tavola9":[382,772,378,106,189.0,32.0],"tavola11":[764,772,377,106,189.0,28.0],"tavola5":[0,882,378,105,189.0,38.0],"tavola0":[382,882,378,96,189.0,28.0],"tavola6":[764,882,378,96,189.0,29.0],"scarpa":[0,991,127,78,45.0,20.0]}}; // foglio.py
  const GATTI = {"napoli":{"siede":[0,0,221,307,89,295],"corre":[225,0,355,271,173,276],"corre2":[584,0,322,282,140,276],"dorme":[910,0,234,173,118,167]},"modena":{"siede":[0,0,221,307,89,295],"corre":[225,0,355,271,173,276],"corre2":[584,0,319,282,137,276],"dorme":[907,0,246,171,130,167]},"roma":{"siede":[0,0,221,307,89,295],"corre":[225,0,355,271,173,276],"corre2":[584,0,319,282,137,276],"dorme":[907,0,234,171,118,167]},"bologna":{"siede":[0,0,221,320,89,308],"corre":[225,0,355,282,173,287],"corre2":[584,0,322,293,140,287],"dorme":[910,0,234,188,118,182]},"genova":{"siede":[0,0,221,306,89,295],"corre":[225,0,355,271,173,276],"corre2":[584,0,319,282,137,276],"dorme":[907,0,234,169,118,166]}}; // guardie/foglio.py
  const gatti = {},
    mettiGatto = (chi, im) => (gatti[chi] = controluce(chi, im, GATTI, /^(siede|corre)/));
  /* T.gatto(chi) dice se c'è; con g lo disegna: posa, dove poggia, grandezza, verso (1 guarda a destra), giro, respiro */
  const gatto = (chi, g, n, x, y, s, verso = 1, a = 0, sy = 1) => {
    const im = gatti[chi];
    if (!g || !im) return !!im;
    const p = GATTI[chi][n];
    g.save();
    g.translate(x, y);
    g.scale((verso * s) / 5, (s / 5) * sy);
    a && g.rotate(-a);
    g.drawImage(im, p[0], p[1], p[2], p[3], -p[4], -p[5], p[2], p[3]);
    g.restore();
  };
  /* gli stessi skater di fronte e mentre si girano: f<gradi>_<pezzo>, 6,6 punti dell'immagine per punto del gioco */
  const DAVANTI = {"bologna":{"f14_testa":[0,0,385,335,194.0,168.0],"f28_testa":[389,0,370,335,185.0,168.0],"f41_testa":[763,0,371,335,185.0,168.0],"f0_testa":[1138,0,394,334,197.0,167.0],"f0_testas":[0,339,394,334,197.0,167.0],"f0_testav":[398,339,394,334,197.0,167.0],"f0_testac":[796,339,394,334,197.0,167.0],"f0_testal":[1194,339,394,334,197.0,167.0],"f0_testar":[0,677,394,334,197.0,167.0],"f41_chioma":[398,677,468,323,259.0,260.0],"f28_chioma":[870,677,464,316,250.0,259.0],"f14_chioma":[1338,677,450,308,229.0,261.0],"f0_chioma":[0,1015,475,299,237.0,263.0],"f18_busto":[479,1015,175,241,89.0,193.0],"f36_busto":[658,1015,180,241,97.0,193.0],"f0_busto":[842,1015,177,240,89.0,193.0],"f0_braccio":[1023,1015,101,240,49.0,35.0],"f0_gamba":[1128,1015,120,159,60.0,35.0],"f22_scarpa":[1252,1015,138,103,53.0,25.0]},"napoli":{"f41_chioma":[0,0,569,389,279.0,277.0],"f28_chioma":[573,0,572,385,280.0,278.0],"f14_chioma":[1149,0,564,379,287.0,279.0],"f0_chioma":[0,393,555,373,286.0,280.0],"f28_testa":[559,393,372,336,185.0,168.0],"f41_testa":[935,393,371,336,185.0,168.0],"f0_testac":[1310,393,398,335,197.0,168.0],"f0_testal":[0,770,398,335,197.0,168.0],"f0_testar":[402,770,398,335,197.0,168.0],"f0_testa":[804,770,398,334,197.0,167.0],"f0_testas":[1206,770,398,334,197.0,167.0],"f0_testav":[0,1109,398,334,197.0,167.0],"f14_testa":[402,1109,393,334,194.0,167.0],"f0_braccio":[799,1109,102,239,49.0,35.0],"f36_busto":[905,1109,166,232,83.0,184.0],"f18_busto":[1075,1109,172,230,86.0,183.0],"f0_busto":[1251,1109,174,229,87.0,182.0],"f0_gamba":[1429,1109,102,160,52.0,35.0],"f22_scarpa":[1535,1109,139,103,53.0,25.0]},"modena":{"f41_chioma":[0,0,569,351,295.0,254.0],"f28_chioma":[573,0,612,340,313.0,251.0],"f28_testa":[1189,0,403,335,194.0,168.0],"f41_testa":[0,355,398,335,185.0,168.0],"f0_testa":[402,355,408,334,204.0,167.0],"f0_testas":[814,355,408,334,204.0,167.0],"f0_testav":[1226,355,408,334,204.0,167.0],"f0_testac":[0,694,408,334,204.0,167.0],"f0_testal":[412,694,408,334,204.0,167.0],"f0_testar":[824,694,408,334,204.0,167.0],"f0_testab":[1236,694,408,334,204.0,167.0],"f14_testa":[0,1032,408,334,204.0,167.0],"f14_chioma":[412,1032,635,327,326.0,246.0],"f0_chioma":[1051,1032,631,314,320.0,241.0],"f0_braccio":[1686,1032,108,239,53.0,35.0],"f36_busto":[0,1370,166,230,83.0,182.0],"f0_busto":[170,1370,174,229,87.0,182.0],"f18_busto":[348,1370,172,229,86.0,182.0],"f0_gamba":[524,1370,118,160,60.0,35.0],"f22_scarpa":[646,1370,160,129,63.0,49.0]},"roma":{"f41_chioma":[0,0,680,419,350.0,344.0],"f28_chioma":[684,0,676,412,352.0,345.0],"f14_chioma":[0,423,699,405,384.0,346.0],"f0_chioma":[703,423,731,397,404.0,346.0],"f0_testac":[1438,423,404,335,202.0,168.0],"f0_testal":[0,832,404,335,202.0,168.0],"f0_testar":[408,832,404,335,202.0,168.0],"f14_testa":[816,832,400,335,200.0,168.0],"f28_testa":[1220,832,376,335,188.0,168.0],"f41_testa":[0,1171,371,335,185.0,168.0],"f0_testa":[375,1171,403,334,202.0,167.0],"f0_testas":[782,1171,403,334,202.0,167.0],"f0_testav":[1189,1171,403,334,202.0,167.0],"f0_braccio":[1596,1171,94,239,46.0,35.0],"f0_busto":[1694,1171,160,229,80.0,182.0],"f18_busto":[0,1510,158,229,79.0,182.0],"f36_busto":[162,1510,152,229,76.0,182.0],"f0_gamba":[318,1510,94,160,48.0,35.0],"f22_scarpa":[416,1510,139,103,53.0,25.0]},"genova":{"f41_chioma":[0,0,459,361,238.0,227.0],"f28_chioma":[463,0,453,356,231.0,226.0],"f14_chioma":[920,0,435,350,214.0,225.0],"f14_testa":[1359,0,394,335,195.0,168.0],"f28_testa":[0,365,370,335,185.0,168.0],"f41_testa":[374,365,370,335,185.0,168.0],"f0_testa":[748,365,403,334,201.0,167.0],"f0_testas":[1155,365,403,334,201.0,167.0],"f0_testav":[0,704,403,334,201.0,167.0],"f0_testac":[407,704,403,334,201.0,167.0],"f0_testal":[814,704,403,334,201.0,167.0],"f0_testar":[1221,704,403,334,201.0,167.0],"f0_chioma":[0,1042,434,288,217.0,226.0],"f0_braccio":[438,1042,110,240,54.0,35.0],"f18_busto":[552,1042,172,230,86.0,182.0],"f36_busto":[728,1042,166,230,83.0,182.0],"f0_busto":[898,1042,174,229,87.0,182.0],"f0_gamba":[1076,1042,111,141,57.0,35.0],"f22_scarpa":[1191,1042,138,103,53.0,25.0]}}; // foglio.py
  const S = 5, // punti dell'immagine per ogni punto del gioco
    SD = 6.6,
    fogli = {},
    fronti = {};
  /* ogni posa: bacino [x, y], schiena e testa (gradi, + = avanti), piedi e mani rispetto a tavola e spalla, tavola [x, y, gradi] */
  const pose = {
    corre: { b: [-3, -57], s: 16, c: 4, pd: [-15, 0], pa: [17, 0], md: [-23, 22], ma: [22, 24], t: [0, 0, 0] },
    spinge: { b: [-2, -55], s: 30, c: -8, pd: [-34, 13], pa: [12, 0], md: [20, 18], ma: [-18, 26], t: [0, 0, 0] },
    stacca: { b: [-4, -62], s: 12, c: 0, pd: [-17, -3], pa: [14, -19], md: [-26, -14], ma: [28, -12], t: [0, -10, -24] },
    aria: { b: [-6, -66], s: 30, c: -10, pd: [-17, -9], pa: [17, -11], md: [-34, -10], ma: [30, 2], t: [0, -8, -3] },
    gira: { b: [-5, -82], s: 24, c: -4, pd: [-19, -23], pa: [18, -26], md: [-36, -16], ma: [32, -14], t: [0, -8, 0] },
    grinda: { b: [-9, -51], s: 28, c: -8, pd: [-18, 0], pa: [18, 0], md: [-36, -6], ma: [33, 0], t: [0, 0, 0] },
    atterra: { b: [-7, -42], s: 46, c: -24, pd: [-18, 0], pa: [18, 0], md: [-30, 12], ma: [30, 10], t: [0, 0, 0] },
    tuffo: { b: [-4, -40], s: 62, c: -34, pd: [-20, 0], pa: [18, 0], md: [-26, 2], ma: [-22, 12], t: [0, 0, 0] },
    cade: { b: [4, -34], s: 74, c: -30, pd: [-34, -10], pa: [-22, -30], md: [26, 16], ma: [34, -8], t: [-44, -26, -130] },
    vola: { b: [-4, -68], s: 8, c: -14, pd: [-18, -12], pa: [20, -18], md: [-22, -34], ma: [26, -36], t: [2, -12, -14] },
    fermo: { b: [-4, -60], s: 5, c: 3, pd: [-15, 0], pa: [15, 0], md: [-9, 32], ma: [13, 31], t: [0, 0, 0] },
    /* le mosse loro: la presa della punk, il grind di punta e di coda, e le tre pose della scelta */
    presa: { b: [-6, -70], s: 58, c: -40, pd: [-15, -20], pa: [17, -25], md: [3, 27], ma: [30, -26], t: [0, -8, -20] },
    punta: { b: [-3, -52], s: 34, c: -14, pd: [-16, -7], pa: [19, 1], md: [-34, -16], ma: [32, 6], t: [0, -4, 13] },
    coda: { b: [-13, -50], s: 14, c: 4, pd: [-19, 1], pa: [16, -8], md: [-36, 4], ma: [30, -20], t: [0, -4, -14] },
    posa0: { b: [-4, -59], s: 2, c: -8, pd: [-15, 0], pa: [15, 0], md: [-10, 30], ma: [22, -36], t: [0, 0, 0] },
    posa1: { b: [-4, -56], s: -6, c: -14, pd: [-18, 0], pa: [18, 0], md: [-28, -30], ma: [28, -32], t: [0, 0, 0] },
    posa2: { b: [-6, -61], s: -2, c: 6, pd: [-15, 0], pa: [15, 0], md: [-20, 20], ma: [16, -30], t: [0, 0, 0] },
    festa: { b: [-2, -58], s: -4, c: -12, pd: [-16, 0], pa: [16, 0], md: [-17, -34], ma: [19, -36], t: [0, 0, 0] }
  };
  /* di fronte. Le mani sono dalla spalla: x verso destra di chi guarda, y in giù */
  const DI_FRONTE = {
    fermo: { b: [0, -58], s: 0, c: 0, pd: [-21, 0], pa: [21, 0], md: [-9, 32], ma: [9, 32], t: [0, 0, 0] },
    carica: { b: [0, -38], s: 0, c: 0, pd: [-22, 0], pa: [22, 0], md: [-22, 22], ma: [22, 22], t: [0, 0, 0] },
    /* napoletano: la mano che chiede "ma che vuò" */
    gesto0: t => ({ b: [0, -58], s: 0, c: 0, pd: [-21, 0], pa: [21, 0], md: [-10, 31], ma: [26, -14 + Math.sin(t * 11) * 7], t: [0, 0, 0] }),
    /* punk: sbadiglia, e intanto si sistema i capelli */
    gesto1: t => ({ b: [0, -57], s: 0, c: 0, pd: [-21, 0], pa: [21, 0], md: [-9, 31], ma: [25, -30 + Math.sin(t * 5) * 5], t: [0, 0, 0] }),
    /* romano: saluta di lato */
    gesto2: t => ({ b: [-1, -57], s: 0, c: 0, pd: [-21, 0], pa: [21, 0], md: [-24 + Math.sin(t * 9) * 5, -26], ma: [13, 30], t: [0, 0, 0] }),
    /* bologna: due dita alla tempia, e via */
    gesto3: t => ({ b: [0, -57], s: 0, c: 0, pd: [-21, 0], pa: [21, 0], md: [-11, 30], ma: [23, -24 + Math.sin(t * 8) * 4], t: [0, 0, 0] }),
    /* genova: le mani sui fianchi, e ride */
    gesto4: t => ({ b: [0, -57 + Math.sin(t * 5)], s: 0, c: 0, pd: [-23, 0], pa: [21, 0], md: [-17, 15], ma: [17, 15], t: [0, 0, 0] })
  };
  const mescola = (a, b, k) => {
    const m = (x, y) => (Array.isArray(x) ? x.map((v, i) => m(v, y[i])) : x + (y - x) * k),
      o = {};
    for (const q in a) o[q] = m(a[q], b[q]);
    return o;
  };
  /* il foglio di uno skater, e la sua copia scura per braccio e gamba dietro */
  /* IL CONTROLUCE: un filo di luce dei lampioni sul bordo in alto di testa e capelli, sennò i capelli neri spariscono sulla strada nera */
  const controluce = (chi, im, M = PEZZI, quali = /^(testa|chioma)/) => {
    const o = document.createElement("canvas"),
      z = o.getContext("2d");
    o.width = im.width;
    o.height = im.height;
    z.drawImage(im, 0, 0);
    for (const n in M[chi]) {
      if (!quali.test(n)) continue;
      const [x, y, w, h] = M[chi][n],
        f = document.createElement("canvas"),
        q = f.getContext("2d");
      f.width = w;
      f.height = h;
      q.drawImage(im, x, y, w, h, 0, 0, w, h);
      q.globalCompositeOperation = "source-in";
      q.fillStyle = "#cfe9ff";
      q.fillRect(0, 0, w, h);
      q.globalCompositeOperation = "destination-out";
      for (const [a, b] of [[3, 5], [5, 3], [0, 6]]) q.drawImage(im, x, y, w, h, a, b, w, h);
      z.globalAlpha = 0.85;
      z.drawImage(f, x, y);
    }
    return o;
  };
  const metti = (chi, im) => {
    const c = document.createElement("canvas"),
      q = c.getContext("2d");
    c.width = im.width;
    c.height = im.height;
    q.drawImage(im, 0, 0);
    q.globalCompositeOperation = "source-atop";
    q.fillStyle = "rgba(8,10,22,.42)";
    q.fillRect(0, 0, c.width, c.height);
    /* i manager sono neri su nero: il filo di luce corre su tutto il corpo */
    fogli[chi] = [controluce(chi, im, PEZZI, /^(falco|squalo|capo)$/.test(chi) ? /./ : undefined), c];
    /* la tavola d'oro di chi sta tra i primi dieci record: le stesse dodici tavole, tinte */
    if (PEZZI[chi].tavola0) {
      const o = document.createElement("canvas"),
        z = o.getContext("2d");
      o.width = im.width;
      o.height = im.height;
      for (const n in PEZZI[chi])
        if (n.startsWith("tavola")) {
          const p = PEZZI[chi][n];
          z.drawImage(im, p[0], p[1], p[2], p[3], p[0], p[1], p[2], p[3]);
        }
      z.globalCompositeOperation = "source-atop";
      z.fillStyle = "rgba(255,190,30,.72)";
      z.fillRect(0, 0, o.width, o.height);
      z.globalCompositeOperation = "source-over";
      fogli[chi].push(o);
    }
  };
  const pronto = chi => !!fogli[chi] && !!fronti[chi];
  const mettiFronte = (chi, im) => (fronti[chi] = im);
  const LARGHI = { modena: 0.3 }; // i pantaloni morbidi sventolano
  const LARGO = { roma: 0.84 };
  const ALTO = { roma: 6 }; // le gambe lunghe del romano
  const pezzo = (g, chi, n, x, y, a = 0, sy = 1, dietro = 0) => {
    const F = fogli[chi],
      p = PEZZI[chi][n];
    if (!F || !p) return;
    /* la tavola vinta nella season prende il posto della sua: dodici giri in griglia, celle da 384 x 120 col perno a 192, 46 (salita/metti.py) */
    const V = window.DRPTIZI.tavola,
      v = V && n.startsWith("tavola") ? +n.slice(6) : -1;
    g.save();
    g.translate(x, y);
    a && g.rotate(a);
    g.scale(1 / S, sy / S);
    if (v >= 0) {
      g.drawImage(V.im, (v % 3) * 384, Math.floor(v / 3) * 120, 384, 120, -192, -46, 384, 120);
      return g.restore();
    }
    g.drawImage(F[dietro], p[0], p[1], p[2], p[3], -p[4], -p[5], p[2], p[3]);
    g.restore();
  };
  /* di fronte: lo stesso pezzo, preso dal giro più vicino (lato: 0 = ti guarda, 1 = di lato). Dice se l'ha disegnato */
  const GIRI = { testa: [0, 14, 28, 41], chioma: [0, 14, 28, 41], busto: [0, 18, 36], braccio: [0], gamba: [0], scarpa: [22], cappuccio: [0, 28] };
  const davanti = (g, chi, n, x, y, a, sy, lato, faccia, spec) => {
    const G = GIRI[n],
      im = fronti[chi];
    if (!G || !im || lato >= 1) return false;
    const fine = n === "busto" ? 58 : 54,
      v = lato * fine;
    let b = fine;
    if (G.length === 1) b = lato < 0.5 ? G[0] : fine;
    else for (const q of G) if (Math.abs(q - v) < Math.abs(b - v)) b = q;
    if (b === fine) return false;
    const M = DAVANTI[chi],
      p = M["f" + b + "_" + n + (b ? "" : faccia || "")] || M["f" + b + "_" + n];
    if (!p) return false;
    g.save();
    g.translate(x, y);
    a && g.rotate(a);
    g.scale((spec ? -1 : 1) / SD, sy / SD);
    g.drawImage(im, p[0], p[1], p[2], p[3], -p[4], -p[5], p[2], p[3]);
    g.restore();
    return true;
  };
  /* le ruote girano: due tacche chiare sul mozzo */
  const ruote = (g, a) => {
    g.lineWidth = 1.1;
    g.lineCap = "round";
    for (const x of [-19.5, 19.5])
      for (let i = 0; i < 3; i++) {
        const q = a + i * 2.094;
        g.strokeStyle = i ? "rgba(20,26,38,.22)" : "rgba(20,26,38,.5)";
        g.beginPath();
        g.moveTo(x + Math.cos(q) * 1.9, 8.6 + Math.sin(q) * 1.9);
        g.lineTo(x + Math.cos(q) * 3.3, 8.6 + Math.sin(q) * 3.3);
        g.stroke();
      }
  };
  const disegna = (g, chi, P, t, x = {}) => {
    if (!fogli[chi]) return;
    const lato = x.lato === undefined || !fronti[chi] ? 1 : x.lato,
      fr = 1 - lato,
      pez = (n, X, Y, a = 0, sy = 1, d = 0, spec = 0) => davanti(g, chi, n, X, Y, a, sy, lato, x.faccia, spec) || pezzo(g, chi, n + (n === "testa" ? ({ c: "", l: "", r: "" }[x.faccia] ?? (x.faccia || "")) : ""), X, Y, a, sy, lato < 0.5 ? 0 : d);
    const rad = Math.PI / 180,
      anca = x.piedi ? P.b : [P.b[0] * 0.7, -39 - (ALTO[chi] || 0) + (P.b[1] + 57) * 0.62],
      /* col testone ci si piega meno; quando cade invece va giù tutto */
      giu = Math.max(0, Math.min(1, (Math.abs(P.s) - 46) / 24)),
      sch = P.s * (0.42 + giu * 0.55) * rad * lato + (x.piega || 0) * rad,
      su = (u, v) => [anca[0] + Math.sin(sch) * v + Math.cos(sch) * u, anca[1] - Math.cos(sch) * v + Math.sin(sch) * u],
      T = P.t,
      suTav = p => x.piedi ? p : (p[1] > 6 ? [p[0] * 0.8, p[1] - 14] : [T[0] + p[0] * 0.66, -14 + p[1] * 0.85]),
      gamba = (p, d) => {
        const f = suTav(p),
          a = [anca[0] + (d ? -3.5 : 3.5) * lato + (d ? 5.5 : -5.5) * fr, anca[1]],
          cav = [f[0] - 1.5, f[1] - 9.5],
          dx = cav[0] - a[0],
          dy = cav[1] - a[1];
        pez("scarpa", cav[0], cav[1], x.piedi ? (p[2] || 0) * rad : p[1] > 6 ? 0.25 : T[2] * 0.6 * rad, 1, d, !d);
        pez("gamba", a[0], a[1], Math.atan2(-dx, Math.max(dy, 2)) + (x.vento || 0) * (LARGHI[chi] || 0) + (LARGHI[chi] ? Math.sin(t * 9 + d) * 0.025 * lato : 0), Math.max(0.5, Math.min(p[1] > 6 ? 2.3 : 1.5, (Math.hypot(dx, dy) + 2) / 17)), d, !d);
      },
      braccio = (m, d) => {
        const a = su((d ? 7 : -8) * lato + (d ? 9.5 : -9.5) * (LARGO[chi] || 1) * fr, 19 + fr);
        pez("braccio", a[0], a[1], Math.atan2(-m[0], m[1]) * 0.86, 1, d, !d);
      },
      testa = () => {
        const c = su(0.5, 24);
        const X = c[0] + Math.sin(sch * 0.7) * 20,
          Y = c[1] - 20 + Math.sin(t * 9) * 0.35,
          R = sch * 0.5 + P.c * 0.5 * rad * lato + (x.testa || 0) * rad;
        pez("testa", X, Y, R);
        PEZZI[chi].chioma && pez("chioma", X, Y, R + (x.vento || 0), 1 + (x.alza || 0));
      };
    if (x.bastone !== undefined) {
      /* la mano davanti tiene il bastone: piantato per terra, o agitato in aria */
      const a = su(7, 19),
        k = Math.atan2(-P.ma[0], P.ma[1]) * 0.86;
      g.save();
      g.translate(a[0] - Math.sin(k) * 20, a[1] + Math.cos(k) * 20);
      g.rotate(x.bastone);
      g.scale(x.lungo || 0.62, x.lungo || 0.62);
      if (x.luce) {
        /* il bastone del manager è quello che si salta: si deve vedere */
        g.fillStyle = x.luce;
        g.beginPath();
        g.roundRect(-8, -14, 16, 78, 8);
        g.fill();
      }
      pezzo(g, chi, "bastone", 0, 0);
      g.restore();
    }
    if (lato >= 0.5) braccio(P.ma, 1);
    if (!x.piedi) {
      const giro = Math.round((x.gira || 0) * 12) % 12;
      g.save();
      g.translate(T[0], T[1] - 14);
      g.rotate(T[2] * rad);
      x.specchio && g.scale(x.specchio, 1);
      if (x.crepe && !giro) asse(g, chi, x.crepe, x.oro);
      else pezzo(g, chi, "tavola" + giro, 0, 0, 0, 1, x.oro ? 2 : 0);
      giro || x.ruote === undefined || ruote(g, x.ruote);
      g.restore();
    }
    gamba(P.pa, 1);
    gamba(P.pd, 0);
    if (PEZZI[chi].cappuccio) {
      const c = su(-5 * lato, 21);
      pez("cappuccio", c[0], c[1], sch + (x.vento || 0) * 1.5);
    }
    const alto = P.md[1] < 2;
    /* di fronte le braccia partono sempre da dietro al busto, anche alzate: davanti alla faccia la manica sembrava staccata dalla spalla */
    if (lato < 0.5) braccio(P.md, 0), braccio(P.ma, 1);
    pez("busto", anca[0], anca[1], sch, 1 + (x.fiato || 0));
    if (lato >= 0.5) alto || braccio(P.md, 0);
    testa();
    lato >= 0.5 && alto && braccio(P.md, 0);
  };
  /* la tavola che si crepa (Luca, 2 gen 2027: "se cadi 4 volte ti si rompe lo skate"): n = quante cadute. A ogni crepa si piega di più nel mezzo, alla quarta sono due pezzi */
  const CREPA = [[-1, -14], [2.5, -5], [-2.5, -2], [1.5, 1], [-1, 14]],
    asse = (g, chi, n, oro) => {
      const rotta = n >= 4;
      for (const d of [-1, 1]) {
        g.save();
        rotta && g.translate(d * 5, 0);
        g.translate(d * 24, 6);
        g.rotate(-d * (rotta ? 0.42 : 0.05 * n));
        g.translate(-d * 24, -6);
        g.beginPath();
        g.moveTo(d * 60, -30);
        for (const [x, y] of CREPA) g.lineTo(x - d * 0.3, y);
        g.lineTo(d * 60, 30);
        g.clip();
        pezzo(g, chi, "tavola0", 0, 0, 0, 1, oro ? 2 : 0);
        g.restore();
      }
      const giu = 24 * Math.sin(0.05 * n);
      g.lineJoin = "round";
      for (const [x, v] of [[0, 1], [-14, -1], [13, 1]].slice(0, rotta ? 0 : n)) {
        const y = giu * (1 - Math.abs(x) / 24);
        for (const [c, w, o] of [["rgba(255,236,200,.9)", 2.6, 0.9], ["#120a06", 1.7, 0]]) {
          g.strokeStyle = c;
          g.lineWidth = w;
          g.beginPath();
          g.moveTo(x - v * 2.5 + o, y - 5);
          g.lineTo(x + v * 1.6 + o, y - 2.2);
          g.lineTo(x - v * 1.6 + o, y + 0.2);
          g.lineTo(x + v * 2 + o, y + 3.4);
          g.stroke();
        }
      }
    };
  /* solo la faccia, per le caselle della scelta: alta h, col centro in x y */
  const faccia = (g, chi, x, y, h) => {

    g.save();
    g.translate(x, y);
    g.scale(h / 52, h / 52);
    pezzo(g, chi, "testa", 0, 0);
    pezzo(g, chi, "chioma", 0, 0);
    g.restore();
  };
  /* solo la testa, di fronte: per chi sta nel letto */
  const testa = (g, chi, f) => {
    davanti(g, chi, "testa", 0, 0, 0, 1, 0, f);
    PEZZI[chi].chioma && davanti(g, chi, "chioma", 0, 0, 0, 1, 0, "");
  };
  window.DRPTIZI = { asse, testa, pronto, pezzo, pose, davanti: DI_FRONTE, mescola, disegna, gatto, mettiGatto, metti, mettiFronte, faccia };
})();
