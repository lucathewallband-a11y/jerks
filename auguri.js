/* BANNER DI BUON ANNO (Luca, 31 dic 2026): in cima alla Home al posto del singolo in vetrina, fino a tutto il 1° gennaio 2027 in Italia. Poi torna da solo il banner di sempre.
   L'augurio è di DRP. Le tre foto sono quelle ufficiali dei canali YouTube degli artisti e si caricano da lì: nel repo (anno/) ci sono solo le sagome, con dentro la luce di bordo, e i botti di vernice.
   Passata la festa si possono togliere questo file, auguri.css, la cartella anno/ e le righe "auguri" in app.js e index.html. */
(() => {
  const FINE = Date.parse("2027-01-02T00:00:00+01:00"),
    L = 1440,
    H = 1180,
    yt = i => `https://yt3.googleusercontent.com/${i}=s1024-c-k-c0x00ffffff-no-rj`;
  /* dal più lontano al più vicino. x, y, l = posto e lato nella scena; s = quanto si spengono i colori della foto, per stare nella stessa luce; da, a, buio = dove comincia e finisce l'ombra in basso, e quanto è scura */
  const CHI = [
    { n: "Olly", f: "olly", x: 40, y: 62, l: 1370, s: 0.38, b: 0, da: 0.28, a: 0.385, buio: "#0d1513", yt: "u9-TsF9Uyy6GTy84qClTtntx9ws4d9-j-S2HycyEfpN9sx1j9i06TiVK6--M2m9xJERz3cHa-Wc" },
    { n: "ANNA", f: "anna", x: -40, y: 330, l: 850, s: 0.08, da: 0.6, a: 1, buio: "#55625f", yt: "DxmCUtAFGeyEOmPHdzuWHNucbbKv10LRHtdUfILU1MiGse2mbwaThOKlYLzxjRFHBSAc2t0s" },
    { n: "22simba", f: "22simba", x: 590, y: 318, l: 862, s: 0.08, da: 0.55, a: 1, buio: "#55625f", yt: "86dZkpWUTfA9xGE5AOHhPSbOrlIYPvOt0WTxRrNcCvWtspHYvILLFvvmpwNrjhFI-Z5nVdHLAg" }
  ];
  const prendi = u =>
    new Promise((ok, no) => {
      const i = new Image();
      i.referrerPolicy = "no-referrer";
      i.onload = () => ok(i);
      i.onerror = no;
      i.src = u;
    });
  const tenace = (u, n = 0) => prendi(u).catch(e => (n > 3 ? Promise.reject(e) : new Promise(k => setTimeout(k, 900 * 2 ** n)).then(() => tenace(u, n + 1))));

  /* un artista nella luce della scena: ritaglio, toni, bordo verde e oro */
  const uno = (a, foto, sag, k) => {
    const c = document.createElement("canvas"),
      l = (c.width = c.height = Math.round(a.l * k)),
      x = c.getContext("2d"),
      op = (o, al, f) => {
        x.globalCompositeOperation = o;
        x.globalAlpha = al;
        x.fillStyle = f;
        x.fillRect(0, 0, l, l);
      };
    x.drawImage(foto, 0, 0, l, l);
    op("saturation", a.s, "#808080");
    op("soft-light", 0.18, "#1d3a4a");
    const g = x.createLinearGradient(0, 0, 0, l);
    g.addColorStop(a.da, "#fff");
    g.addColorStop(a.a, a.buio);
    op("multiply", 1, g);
    x.globalAlpha = 1;
    x.globalCompositeOperation = "screen";
    x.drawImage(sag, 0, 0, l, l);
    x.globalCompositeOperation = "destination-in";
    x.drawImage(sag, 0, 0, l, l);
    return c;
  };

  const scena = async t => {
    const F = await Promise.all(CHI.flatMap(a => [tenace(yt(a.yt)), tenace("anno/" + a.f + ".webp?v=1")])),
      k = Math.min(1, Math.max(0.6, (t.clientWidth * Math.min(3, devicePixelRatio || 1)) / L)),
      x = t.getContext("2d");
    t.width = L * k;
    t.height = H * k;
    CHI.forEach((a, i) => {
      const p = uno(a, F[i * 2], F[i * 2 + 1], k);
      /* l'ombra di chi sta davanti su chi sta dietro: è quella che li mette insieme */
      x.shadowColor = i ? "rgba(3,8,7,.8)" : "transparent";
      x.shadowBlur = 60 * k;
      x.drawImage(p, a.x * k, a.y * k);
      p.width = 0;
    });
    t.classList.add("si");
  };

  /* la scritta è vernice che cola (Luca: "facciamo colare qualcosa"). L'immagine è fissa, si muovono solo le gocce che si staccano dalle punte: [x, y] in percentuale */
  const parola = (f, l, h, P) =>
    `<span class="ng-${f === "buon" ? "b" : "n"}" style="--l:${l};--a:${l}/${h}"><img src="anno/${f}.webp?v=1" alt="" width="${l}" height="${h}">${P.map(([x, y], i) => `<i${(f === "buon" ? x > 30 : x < 80) ? ' class="m"' : ""} style="left:${x}%;top:${y}%;--t:${-(i * 1.7 + (f === "buon" ? 0 : 0.9))}s"></i>`).join("")}</span>`;

  window.auguri = {
    ora: via => Date.now() < FINE && !CHI.some(a => via(a.n)),
    html: () =>
      `<div class="ngy" role="img" aria-label="Buon 2027 a tutti quanti da DRP"><div class="ngb" aria-hidden="true">${["verde", "oro", "bianco", "oro", "verde"].map((c, i) => `<i class="b${i}"><img src="anno/${c}.webp?v=1" alt="" decoding="async"></i>`).join("")}</div><canvas class="ngs" aria-hidden="true"></canvas><div class="ngt" aria-hidden="true"><b>${parola("buon", 1419, 604, [[7.7, 92.7], [39.7, 83.1], [78.1, 81.8]])}${parola("2027", 1163, 627, [[19.0, 80.7], [56.7, 78.5], [83.5, 92.8]])}</b><span>A tutti quanti, da DRP</span></div></div>`,
    monta: q => {
      const n = q.querySelector(".ngy");
      if (!n) return;
      scena(n.querySelector("canvas")).catch(e => console.warn("auguri", e));
      /* i botti si fermano quando il banner non si vede */
      if ("IntersectionObserver" in window) new IntersectionObserver(v => n.classList.toggle("fuori", !v[v.length - 1].isIntersecting)).observe(n);
    }
  };
})();
