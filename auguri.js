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

  /* le tre zone da toccare, in percentuale della scena, dal più lontano al più vicino; g = dove sta la goccia col play */
  const ZONE = {
    Olly: ["30% 60%, 30% 34%, 41% 28%, 43% 6%, 60% 6%, 61% 28%, 74% 34%, 74% 60%", [51.5, 45.5]],
    ANNA: ["0 100%, 0 72%, 5% 66%, 6% 42%, 14% 32%, 28% 31%, 38% 38%, 46% 54%, 46% 72%, 50% 100%", [10.5, 62]],
    "22simba": ["46% 100%, 47% 58%, 60% 54%, 60% 42%, 63% 32%, 78% 31%, 84% 40%, 84% 60%, 97% 74%, 100% 100%", [88.5, 66]]
  };
  const GOCCIA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 .8c3.900 4.900 7.900 9.200 7.900 13.900a7.900 7.900 0 0 1-15.800 0C4.100 10 8.100 5.700 12 .8z"/><path d="M9.800 11.200v7l5.600-3.500z"/></svg>';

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
      k = Math.min(1, Math.max(0.6, (t.clientWidth * Math.min(3, devicePixelRatio || 1)) / L));
    /* una tela a testa, così si accende solo chi si tocca */
    CHI.forEach((a, i) => {
      const q = t.children[i],
        x = q.getContext("2d");
      q.width = L * k;
      q.height = H * k;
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
      `<div class="ngy" role="group" aria-label="Buon 2027 a tutti quanti da DRP"><div class="ngb" aria-hidden="true">${["verde", "oro", "bianco", "oro", "verde"].map((c, i) => `<i class="b${i}"><img src="anno/${c}.webp?v=1" alt="" decoding="async"></i>`).join("")}</div><div class="ngs">${CHI.map(() => '<canvas aria-hidden="true"></canvas>').join("")}${CHI.map(a => `<button type="button" data-a="${a.n}" aria-label="Apri il DROP di ${a.n}" style="clip-path:polygon(${ZONE[a.n][0]})"></button>`).join("")}${CHI.map(a => `<i aria-hidden="true" style="left:${ZONE[a.n][1][0]}%;top:${ZONE[a.n][1][1]}%">${GOCCIA}</i>`).join("")}</div><div class="ngt" aria-hidden="true"><b>${parola("buon", 1419, 604, [[7.7, 92.7], [39.7, 83.1], [78.1, 81.8]])}${parola("2027", 1163, 627, [[19.0, 80.7], [56.7, 78.5], [83.5, 92.8]])}</b><span>A tutti quanti, da DRP</span></div></div>`,
    monta: (q, apri) => {
      const n = q.querySelector(".ngy");
      if (!n) return;
      n.addEventListener("click", e => {
        const b = e.target.closest("[data-a]");
        if (!b) return;
        const r = b.getBoundingClientRect(),
          [x, y] = ZONE[b.dataset.a][1];
        /* da tastiera non c'è un punto: si parte dalla goccia */
        e.detail ? apri(b.dataset.a, e.clientX, e.clientY) : apri(b.dataset.a, r.left + (r.width * x) / 100, r.top + (r.height * y) / 100);
      });
      scena(n.querySelector(".ngs")).catch(e => console.warn("auguri", e));
      /* i botti si fermano quando il banner non si vede */
      if ("IntersectionObserver" in window) new IntersectionObserver(v => n.classList.toggle("fuori", !v[v.length - 1].isIntersecting)).observe(n);
    }
  };
})();
