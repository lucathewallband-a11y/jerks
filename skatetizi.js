/* DROP IN, GLI SKATER (Luca, 1 gen 2027: "più Funko Pop", "in stile diario" di scuola: testa grande, contorno nero, facce storte). Personaggi nostri, mai persone vere.
   Sono pupazzi a pezzi: testa, busto, braccio, gamba, scarpa e la tavola in dodici giri. Li modella /mnt/project-files/jerks/skate/tizi.py, li inchiostra inchiostro.py, foglio.py li mette in un'immagine sola per skater e scrive qui PEZZI: [x, y, largo, alto, perno x, perno y].
   DRPTIZI.disegna(g, chi, posa, t): l'origine è tra le ruote, y verso il basso, 60 = un metro */
(() => {
  const PEZZI = {"napoli":{"testa":[0,0,367,307,194.0,180.0],"busto":[371,0,112,160,56.0,138.0],"braccio":[487,0,63,147,27.0,27.0],"gamba":[554,0,70,119,35.0,27.0],"tavola4":[628,0,378,113,189.0,43.0],"tavola10":[0,311,377,113,188.0,30.0],"tavola2":[381,311,378,112,189.0,33.0],"tavola8":[763,311,378,112,189.0,40.0],"tavola1":[0,428,377,110,189.0,28.0],"tavola7":[381,428,378,109,189.0,42.0],"tavola3":[763,428,378,106,189.0,34.0],"tavola11":[0,542,377,106,189.0,28.0],"tavola5":[381,542,377,105,189.0,38.0],"tavola9":[762,542,377,105,189.0,32.0],"tavola0":[0,652,378,97,189.0,28.0],"tavola6":[382,652,376,96,188.0,29.0],"scarpa":[762,652,127,78,45.0,20.0]},"modena":{"testa":[0,0,324,381,179.0,254.0],"busto":[328,0,112,160,56.0,138.0],"braccio":[444,0,63,147,27.0,27.0],"gamba":[511,0,70,119,35.0,27.0],"tavola4":[585,0,378,113,189.0,43.0],"tavola10":[0,385,377,113,188.0,30.0],"tavola2":[381,385,378,112,189.0,33.0],"tavola8":[763,385,378,112,189.0,40.0],"tavola1":[0,502,377,110,189.0,28.0],"tavola7":[381,502,378,109,189.0,42.0],"tavola3":[763,502,378,106,189.0,34.0],"tavola11":[0,616,377,106,189.0,28.0],"tavola5":[381,616,377,105,189.0,38.0],"tavola9":[762,616,377,105,189.0,32.0],"tavola0":[0,726,378,97,189.0,28.0],"tavola6":[382,726,376,96,188.0,29.0],"scarpa":[762,726,127,78,45.0,20.0]},"roma":{"testa":[0,0,330,302,168.0,154.0],"busto":[334,0,112,160,56.0,138.0],"braccio":[450,0,63,147,27.0,27.0],"gamba":[517,0,70,119,35.0,27.0],"tavola4":[591,0,378,113,189.0,43.0],"tavola10":[0,306,377,113,188.0,30.0],"tavola2":[381,306,378,112,189.0,33.0],"tavola8":[763,306,378,112,189.0,40.0],"tavola1":[0,423,377,110,189.0,28.0],"tavola7":[381,423,378,109,189.0,42.0],"tavola3":[763,423,378,106,189.0,34.0],"tavola11":[0,537,377,106,189.0,28.0],"tavola5":[381,537,377,105,189.0,38.0],"tavola9":[762,537,377,105,189.0,32.0],"tavola0":[0,647,378,97,189.0,28.0],"tavola6":[382,647,376,96,188.0,29.0],"scarpa":[762,647,127,78,45.0,20.0]}}; // foglio.py
  const S = 5, // punti dell'immagine per ogni punto del gioco
    fogli = {};
  /* ogni posa: bacino [x, y], schiena e testa (gradi, + = avanti), piedi e mani rispetto a tavola e spalla, tavola [x, y, gradi] */
  const pose = {
    corre: { b: [-3, -57], s: 16, c: 4, pd: [-15, 0], pa: [17, 0], md: [-23, 22], ma: [22, 24], t: [0, 0, 0] },
    spinge: { b: [-2, -55], s: 30, c: -8, pd: [-34, 13], pa: [12, 0], md: [20, 18], ma: [-18, 26], t: [0, 0, 0] },
    stacca: { b: [-4, -62], s: 12, c: 0, pd: [-17, -3], pa: [14, -19], md: [-26, -14], ma: [28, -12], t: [0, -10, -24] },
    aria: { b: [-6, -66], s: 30, c: -10, pd: [-17, -9], pa: [17, -11], md: [-34, -10], ma: [30, 2], t: [0, -8, -3] },
    gira: { b: [-5, -82], s: 24, c: -4, pd: [-19, -23], pa: [18, -26], md: [-36, -16], ma: [32, -14], t: [0, -8, 0] },
    grinda: { b: [-9, -51], s: 28, c: -8, pd: [-18, 0], pa: [18, 0], md: [-36, -6], ma: [33, 0], t: [0, 0, 0] },
    atterra: { b: [-7, -42], s: 46, c: -24, pd: [-18, 0], pa: [18, 0], md: [-30, 12], ma: [30, 10], t: [0, 0, 0] },
    cade: { b: [4, -34], s: 74, c: -30, pd: [-34, -10], pa: [-22, -30], md: [26, 16], ma: [34, -8], t: [-44, -26, -130] },
    vola: { b: [-4, -68], s: 8, c: -14, pd: [-18, -12], pa: [20, -18], md: [-22, -34], ma: [26, -36], t: [2, -12, -14] },
    fermo: { b: [-4, -60], s: 5, c: 3, pd: [-15, 0], pa: [15, 0], md: [-9, 32], ma: [13, 31], t: [0, 0, 0] },
    festa: { b: [-2, -58], s: -4, c: -12, pd: [-16, 0], pa: [16, 0], md: [-17, -34], ma: [19, -36], t: [0, 0, 0] }
  };
  const mescola = (a, b, k) => {
    const m = (x, y) => (Array.isArray(x) ? x.map((v, i) => m(v, y[i])) : x + (y - x) * k),
      o = {};
    for (const q in a) o[q] = m(a[q], b[q]);
    return o;
  };
  /* il foglio di uno skater, e la sua copia scura per braccio e gamba dietro */
  const metti = (chi, im) => {
    const c = document.createElement("canvas"),
      q = c.getContext("2d");
    c.width = im.width;
    c.height = im.height;
    q.drawImage(im, 0, 0);
    q.globalCompositeOperation = "source-atop";
    q.fillStyle = "rgba(8,10,22,.42)";
    q.fillRect(0, 0, c.width, c.height);
    fogli[chi] = [im, c];
  };
  const pezzo = (g, chi, n, x, y, a = 0, sy = 1, dietro = 0) => {
    const F = fogli[chi],
      p = PEZZI[chi][n];
    if (!F || !p) return;
    g.save();
    g.translate(x, y);
    a && g.rotate(a);
    g.scale(1 / S, sy / S);
    g.drawImage(F[dietro], p[0], p[1], p[2], p[3], -p[4], -p[5], p[2], p[3]);
    g.restore();
  };
  const disegna = (g, chi, P, t, x = {}) => {
    if (!fogli[chi]) return;
    const rad = Math.PI / 180,
      anca = [P.b[0] * 0.7, -39 + (P.b[1] + 57) * 0.62],
      /* col testone ci si piega meno; quando cade invece va giù tutto */
      giu = Math.max(0, Math.min(1, (Math.abs(P.s) - 46) / 24)),
      sch = P.s * (0.42 + giu * 0.55) * rad,
      su = (u, v) => [anca[0] + Math.sin(sch) * v + Math.cos(sch) * u, anca[1] - Math.cos(sch) * v + Math.sin(sch) * u],
      T = P.t,
      suTav = p => (p[1] > 6 ? [p[0] * 0.8, p[1] - 14] : [T[0] + p[0] * 0.66, -14 + p[1] * 0.85]),
      gamba = (p, d) => {
        const f = suTav(p),
          a = [anca[0] + (d ? -3.5 : 3.5), anca[1]],
          cav = [f[0] - 1.5, f[1] - 9.5],
          dx = cav[0] - a[0],
          dy = cav[1] - a[1];
        pezzo(g, chi, "scarpa", cav[0], cav[1], p[1] > 6 ? 0.25 : T[2] * 0.6 * rad, 1, d);
        pezzo(g, chi, "gamba", a[0], a[1], Math.atan2(-dx, Math.max(dy, 2)), Math.max(0.5, Math.min(p[1] > 6 ? 2.3 : 1.5, (Math.hypot(dx, dy) + 2) / 17)), d);
      },
      braccio = (m, d) => {
        const a = su(d ? 7 : -8, 19);
        pezzo(g, chi, "braccio", a[0], a[1], Math.atan2(-m[0], m[1]) * 0.86, 1, d);
      },
      testa = () => {
        const c = su(0.5, 24);
        pezzo(g, chi, "testa", c[0] + Math.sin(sch * 0.7) * 20, c[1] - 20 + Math.sin(t * 9) * 0.35, sch * 0.5 + P.c * 0.5 * rad);
      };
    braccio(P.ma, 1);
    pezzo(g, chi, "tavola" + (Math.round((x.gira || 0) * 12) % 12), T[0], T[1] - 14, T[2] * rad);
    gamba(P.pa, 1);
    gamba(P.pd, 0);
    pezzo(g, chi, "busto", anca[0], anca[1], sch);
    const alto = P.md[1] < 2;
    alto || braccio(P.md, 0);
    testa();
    alto && braccio(P.md, 0);
  };
  /* solo la faccia, per le caselle della scelta: alta h, col centro in x y */
  const faccia = (g, chi, x, y, h) => {
    g.save();
    g.translate(x, y);
    g.scale(h / 52, h / 52);
    pezzo(g, chi, "testa", 0, 0);
    g.restore();
  };
  window.DRPTIZI = { pose, mescola, disegna, metti, faccia };
})();
