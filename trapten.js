/* TRAP TEN, il gioco di Trap Zone (Luca, 2 gen 2027: "un gioco simile a questo però in stile drop dove vinci carte trapzone"). Le regole stanno in traptenregole.js, i suoni sono quelli di Drop the silence (giocosuoni.js): ogni coppia è la nota dopo della melodia, col suono trap.
   Duecento livelli su una mappa a goccia: ogni goccia ha dieci tappe e strade che si dividono, in cima quattro carte Trap coperte; dove vai decide quale vinci. Passa da DRPGIO.premi / prendi come quella degli altri giochi: sta nell'album di chi la vince.
   Salvataggio in "jerks-gi", voce tt = {l livelli vinti, r record, t tentativi, x strada presa, gn e gc le carte in cima alla goccia, p muro lasciato a metà}; nell'account va quando si esce, si aggiungono numeri o si finisce. A ogni mossa resta solo sul telefono ("jerks-ttp") */
(() => {
  /* pagina di prima coi file di adesso (DRP era aperta durante una pubblicazione): si prende quella nuova e si torna qui, una volta per versione */
  if (!window.DRPTENS)
    return void fetch("version.json?t=" + Date.now(), { cache: "no-store" })
      .then(r => r.json())
      .then(({ v }) => {
        if (sessionStorage.getItem("jerks-ttv") === v) return;
        sessionStorage.setItem("jerks-ttv", v);
        location.replace(location.pathname + "?v=" + v + ".t#trapten");
      })
      .catch(() => {});
  const R = window.DRPTENR,
    D = window.DRPGIO,
    C = R.C,
    MUTO = "jerks-ttm",
    QUI = "jerks-ttp",
    QUIS = "jerks-ttq", // lo stesso, per il muro della season
    GOC = "M12 1.6c3.5 4.9 7.6 9.2 7.6 14a7.6 7.6 0 0 1-15.2 0c0-4.800 4.100-9.100 7.600-14z",
    q = (s, e = el) => e.querySelector(s),
    num = n => n.toLocaleString("it-IT", { useGrouping: "always" }),
    leggi = (k, v) => {
      try {
        return JSON.parse(localStorage.getItem(k)) ?? v;
      } catch (_) {
        return v;
      }
    },
    tieni = (k, v) => {
      try {
        v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v));
      } catch (_) {}
    },
    piano = () => matchMedia("(prefers-reduced-motion: reduce)").matches,
    vibra = n => navigator.vibrate && navigator.vibrate(n);
  /* dove si sta giocando: i 200 livelli (S) o la season (ST.z, in traptenstagione.js). Il muro aperto è sempre sua.p */
  let ST = null,
    inSt = false;
  const sua = () => (inSt ? ST.z() : S);
  let el = null,
    vivo = false,
    muto = leggi(MUTO, 0),
    S = {}, // {l, r, t, p}
    M = null, // il muro
    K = [], // le caselle in pagina, nell'ordine del muro
    su = -1, // quella scelta
    blocco = false, // mentre una fila cade
    fila = 0, // coppie una dietro l'altra, per la melodia
    sc0 = 0,
    cane = 0,
    tappa = undefined, // l'ultima toccata sulla mappa: "Riprova" riparte da lì
    vinta = null;
  const SU = window.DRPSU(() => !!muto),
    VD = "#21e27c",
    LAVA = "#ff5a1f";
  let VR = null, // la vernice
    ALL = null, // i consigli del Drop Pass (passcoach.js), solo per chi ce l'ha
    AIU = null; // i due assistenti (aiutanti.js): ogni aggancio è solo un avviso, il gioco va uguale anche senza

  /* ---------- salvataggio ---------- */
  const carica = () => {
      const o = D.leggi().tt || {},
        x = leggi(QUI, null);
      S = { x: /^[-0-3]{0,10}$/.test(o.x) ? o.x : "", gn: Number.isInteger(o.gn) ? o.gn : -1, gc: Array.isArray(o.gc) ? o.gc.filter(a => typeof a === "string").slice(0, 4) : [], l: Math.max(0, o.l | 0), r: Math.max(0, o.r | 0), t: Math.max(0, o.t | 0), se: o.se, vs: o.vs || {}, u: Math.max(0, o.u | 0), p: R.buono(o.p) ? o.p : null };
      /* il telefono sa le ultime mosse, l'account sa se si è andati avanti altrove */
      if (x && x.w >= (o.w || 0) && R.buono(x.p)) S.p = x.p;
      ST.carica(leggi(QUIS, null), o.w || 0);
      if (S.p && (S.p.l !== Math.min(S.l + 1, R.TANTI) || (S.p.b >= 0 && !aperte().includes(S.p.b)))) S.p = null;
    },
    sulTel = m => (inSt ? tieni(QUIS, { w: Date.now(), m: S.se.m, g: S.se.g, p: m }) : tieni(QUI, { w: Date.now(), p: m })),
    salva = () => {
      const w = Date.now();
      tieni(QUI, S.p ? { w, p: S.p } : null);
      tieni(QUIS, S.se && S.se.p ? { w, m: S.se.m, g: S.se.g, p: S.se.p } : null);
      D.salva({ ...D.leggi(), t: w, tt: { l: S.l, r: S.r, t: S.t, w, x: S.x, ...(S.u ? { u: S.u } : {}), ...(S.gn >= 0 ? { gn: S.gn, gc: S.gc } : {}), ...(S.p ? { p: S.p } : {}), ...(S.se ? { se: S.se } : {}), ...(Object.keys(S.vs).length ? { vs: S.vs } : {}) } });
    },
    /* in fondo a ogni goccia una carta sola: il biglietto è della goccia. Quelli di prima ("tt-7", uno per livello) restano nell'album di chi li ha */
    biglietto = g => "tt-g" + (g + 1),
    presa = g => (D.leggi().c || []).some(x => x[0] === biglietto(g)),
    finita = () => S.l >= R.TANTI,
    duri = () => +(localStorage.getItem("jerks-ttd") === "1"),
    soglia = () => R.soglia(duri()),
    /* I PUNTI RESTANO (Luca, 2 gen 2027: "i punti che hai accumulato te li prendi per sbloccare le varie città"): a muro perso, lasciato o ricominciato si mettono da parte in S.u, e arrivati alla soglia aprono la tappa. In cima no: la carta è di chi finisce il muro. m.k = quelli già presi prima della vita extra. Torna quanti, e se la tappa si è aperta */
    incassa = m => {
      const su = Math.max(0, m.p - (m.k || 0)),
        r = (m.l - 1) % R.PASSO;
      S.u = Math.min(soglia(), S.u + su);
      const apre = su > 0 && S.u >= soglia() && r < R.PASSO - 1 && !finita() && m.l === S.l + 1;
      if (apre) S = { ...S, x: R.segue(S.l, S.x) + (m.b ?? aperte()[0]), l: m.l, t: 0, u: 0 };
      return { su, apre };
    },
    /* in fondo a tutto si rigioca l'ultima tappa */
    aperte = () => (finita() ? [0, 1, 2, 3].filter(c => !(S.x[9] >= 0) || c === +S.x[9]) : R.aperte(S.l, S.x)),
    gocciaOra = () => Math.min(R.goccia(S.l), R.goccia(R.TANTI) - 1),
    /* le quattro carte in fondo alla goccia: scelte quando ci si arriva e poi ferme, dalla meno alla più ricca di gocce. Chi le guarda vede solo le gocce, mai il nome */
    carte = () => {
      const g = gocciaOra();
      if (presa(g)) return [];
      const L = D.premi("trap", R.POTENZIATE).map(c => ({ ...c, g: c.g || D.gocce(c.a) })),
        ha = S.gn === g ? S.gc : [],
        ora = ha.map(a => L.find(c => c.a === a)).filter(Boolean);
      let o = ora;
      /* una goccia in più a ogni città, 1 2 3 4 (Luca, 2 gen 2027). Quelle già in palio che vanno bene restano */
      if (o.length < 4 || o.some((c, i) => i && c.g <= o[i - 1].g)) {
        const M = [...ora, ...L.filter(c => !ora.includes(c)).sort(() => Math.random() - 0.5)];
        o = R.scala(L.map(c => c.g)).map(g => M.splice(M.findIndex(c => c.g === g), 1)[0]);
      }
      S.gn = g;
      S.gc = o.map(c => c.a);
      return o;
    };

  /* ---------- pezzi ---------- */
  const scena = (n, h) => {
      AIU && AIU.chiudi();
      ALL && ALL.chiudi();
      AIU = ALL = null;
      el.dataset.s = n;
      q(".tt-s").innerHTML = h;
      q(".tt-s").scrollTop = 0;
      const a = q(".hbtn[href]");
      a.textContent = n === "titolo" ? "← Home" : n === "mappa" || n === "stagione" ? "← Trap Ten" : inSt ? "← Season" : "← Mappa";
      a.setAttribute("href", n === "titolo" ? "#home" : "#trapten");
    },
    /* la carta in palio resta coperta fino a quando la vinci (Luca, 2 gen 2027: "non spoilerarla", poi "falla un po' meglio a livello grafico"): è la carta Trap vera senza nessuno dentro. Al posto del volto una goccia di vetro che si riempie mentre il muro si svuota; sotto, le dieci tappe che la aprono. n = le sue gocce, 0 se non si sa ancora; r = tappe già fatte */
    coperta = (n, r, chi = "trap|?", pz) =>
      `<span class="tt-pr" aria-hidden="true">${D.faccia(chi)
        .replace(/<div class="r2 go">.*?<\/div>/, '<div class="tt-gv"><i></i></div>')
        .replace('<div class="n">?</div>', `<div class="tt-di">${Array.from({ length: R.PASSO }, (_, i) => `<svg class="${i < r ? "si" : i === r ? "qui" : ""}" viewBox="0 0 24 25"><path d="${GOC}"/></svg>`).join("")}</div>`)
        .replace(/<div class="gcc7".*?<\/div>/, n ? `<div class="gcc7${pz ? " pz7" : ""}" style="--g:${n}"></div>` : '<div class="tt-bo">?</div>')}</span>`,
    /* la carta di questa strada: finché ci si può ancora dividere non si sa quale */
    sulla = (r, c) => {
      const L = carte(),
        k = R.porta(R.mappa(gocciaOra()), r, c);
      return !L.length ? null : k.length > 1 ? { g: 0 } : L[Math.min(k[0], L.length - 1)];
    },
    titolo = () => {
      inSt = false;
      M = null;
      vinta = null;
      carica();
      SU.musica("mappa");
      scena(
        "titolo",
        `<div class="tt-ti">${ST.scelta(0)}<h1><img src="ten/titolo.webp?v=1" width="856" height="533" alt="Trap Ten"></h1><div class="tt-mu" aria-hidden="true"><img src="ten/muro.webp?v=1" alt=""></div><div class="tt-gi"><p><b>Livello ${Math.min(S.l + 1, R.TANTI)}</b>Uguali, o che fanno 10</p><div class="tt-ta">${S.p ? '<button type="button" class="tt-x" data-ricomincia>Ricomincia</button>' : "<span></span>"}<button type="button" class="btn tt-go" ${S.p ? "data-gioca" : "data-mappa"}>${S.p ? "Riprendi" : "Gioca"}</button><button type="button" class="tt-x" data-mappa>Mappa</button></div></div></div>`
      );
    };

  /* ---------- la mappa: quella di Drop the silence (Luca, 2 gen 2027: "mi piace di più graficamente"). La goccia cade nell'acqua, gli schizzi sono le strade, si sale fino alle carte ---------- */
  const GC = window.DRPGC({ raf: f => requestAnimationFrame(f) }),
    OCCHI = "M-23-11Q-16-14-4-14L15-15Q25-15 24-6Q22 6 14 11Q-2 18-15 12Q-25 5-23-11z",
    /* ogni strada è una città (Luca, 2 gen 2027), le stesse di Skate Drop: disegni e colori sono i suoi */
    CITTA = [
      ["napoli", "Napoli", "Lava", "Cancella un numero"],
      ["roma", "Roma", "Marmo", "Si apre spegnendo accanto"],
      ["bologna", "Bologna", "Portici", "Ci si vede attraverso"],
      ["pavia", "Pavia", "Ticino", "Ogni 5 coppie porta 3 numeri"]
    ],
    PASSI = 74, // da una tappa all'altra
    BASE = 200; // l'acqua sotto alla prima
  let RIV = null, // la mappa aperta
    vista = -1; // l'ultima goccia vista cadere
  const mappa = () => {
    M = null;
    vinta = null;
    blocco = false;
    SU.musica("mappa");
    const g = gocciaOra(),
      L = carte(),
      r0 = S.l - g * R.PASSO, // tappe fatte in questa goccia
      rOra = Math.min(r0, R.PASSO - 1),
      N = R.mappa(g),
      V = finita() ? S.x : R.segue(S.l, S.x),
      ap = aperte(),
      cad = !r0 && vista !== g && !piano(),
      vive = new Set(ap.flatMap(c => R.porta(N, rOra, c))),
      alt = (R.PASSO - 1) * PASSI + 60 + BASE + 290,
      y = r => alt - 60 - BASE - r * PASSI,
      fatta = (r, c) => r < r0 && V[r] === String(c),
      ora = (r, c) => r === rOra && ap.includes(c);
    vista = g;
    salva();
    scena("mappa", `<div class="tt-ma${cad ? " cade" : ""}" style="height:${alt}px"><i class="tt-fo" aria-hidden="true"></i><i class="tt-cer" aria-hidden="true"><i></i><i></i></i><div class="tt-ci">${CITTA.map(([k, n, t], c) => `<span class="ci-${k}${vive.has(c) ? "" : " no"}"><b>${n}<small>${t}</small></b></span>`).join("")}</div><canvas class="tt-ac" aria-hidden="true"></canvas></div><p class="tt-le"><span><b>${num(Math.min(S.l + 1, R.TANTI))}</b> di ${R.TANTI}</span><span><img src="ten/n-e.webp?v=1" alt="">Tosti</span>${S.u ? `<span class="tt-pu2"><svg viewBox="0 0 24 25" aria-hidden="true"><path d="${GOC}"/></svg>${num(S.u)}/${num(soglia())}</span>` : ""}<span>${ICO.coppa}${num(S.r)}</span></p>`);
    const s = q(".tt-s"),
      ma = q(".tt-ma"),
      W = ma.clientWidth,
      X = v => (W * (8 + v * 84)) / 100,
      base = { x: W / 2, y: y(0) + 156 },
      fili = [],
      nodi = [],
      filo = (da, a, x0, y0, x1, y1, st, t, r0 = 9, r1 = 9) => {
        const d = x1 - x0,
          h = y0 - y1;
        fili.push({ da, a, b: [x0, y0, x0 + d * 0.12, y0 - h * 0.48, x1 - d * 0.22, y1 + h * 0.42, x1, y1], s: st, r0, r1, t0: t, t1: t + 1 });
      },
      cY = y(R.PASSO - 1) - 128;
    let h = "";
    N.forEach((riga, r) =>
      riga.forEach((n, c) => {
        if (!n) return;
        const st = fatta(r, c) ? "fa" : ora(r, c) ? "ora" : "",
          x = X(n.x),
          l = g * R.PASSO + r + 1,
          qui = r === r0 - 1 && fatta(r, c);
        nodi.push({ n: r + "." + c, x, y: y(r), r: 21, s: st, t: r + 1 });
        h += `<button type="button" class="tt-no ci-${CITTA[c][0]} ${st}${n.t === "e" ? " to" : ""}" data-tappa="${c}" style="left:${x}px;top:${y(r)}px;--r:${r}" ${st === "ora" ? "" : "disabled"} aria-label="${CITTA[c][1]}, livello ${l}${n.t === "e" ? ", tosto" : ""}${st === "fa" ? ", fatto" : ""}"><img src="ten/${n.t === "e" ? "n-e" : "n-b"}.webp?v=1" alt=""><b>${l}</b></button>`;
        if (!r) filo("giu", "0." + c, base.x + (x - base.x) * 0.34, base.y - 4, x, y(0), st, 0, 11, 9);
        if (r === R.PASSO - 1) filo(r + "." + c, "carta" + c, x, y(r), X((c + 0.5) / 4), cY + 40, fatta(r, c) ? "fa" : "", r + 1);
        else n.v.forEach(d => filo(r + "." + c, r + 1 + "." + d, x, y(r), X(N[r + 1][d].x), y(r + 1), fatta(r, c) && fatta(r + 1, d) ? "fa" : qui && ora(r + 1, d) ? "ora" : "", r + 1));
        if (qui) h += `<span class="tt-io" style="left:${x}px;top:${y(r)}px" aria-hidden="true"><img src="goccia/felpa-verde.webp?v=96" alt=""><svg viewBox="0 0 460 552"><g transform="translate(186 280) scale(-1 1)"><path d="${OCCHI}"/></g><g transform="translate(273 280)"><path d="${OCCHI}"/></g></svg></span>`;
      })
    );
    for (let c = 0; c < 4 && L.length; c++) h += `<span class="tt-me ci-${CITTA[c][0]}${vive.has(c) ? "" : " no"}" style="left:${X((c + 0.5) / 4)}px;top:${cY}px;--su:${Math.min(1, r0 / R.PASSO)}">${(x => coperta(x.g, r0, undefined, x.pz))(L[Math.min(c, L.length - 1)])}</span>`;
    ma.insertAdjacentHTML("beforeend", h);
    ma.style.setProperty("--by", base.y + "px");
    const fo = q(".tt-fo"),
      src = getComputedStyle(fo).backgroundImage.match(/url\("?([^")]*mondo[^")]*)"?\)/),
      Q = { W, H: alt, LW: fo.clientWidth, LH: fo.clientHeight, src: src ? src[1] : "mondo/tel.webp?v=3", col: VD };
    RIV = { Q, fili, nodi, da: r0 && V[r0 - 1] >= 0 ? r0 - 1 + "." + V[r0 - 1] : "giu" };
    s.scrollTop = r0 ? y(r0) - s.clientHeight * 0.5 : s.scrollHeight;
    if (!r0) s.scrollTop = Math.min(s.scrollTop, y(0) - q(".tt-ci").offsetHeight - 50); // col telefono sdraiato si vede anche la prima fila
    GC.disegna(q(".tt-ac"), { ...Q, fili, nodi, base, seme: 11 + g, vista: [s.scrollTop, s.scrollTop + s.clientHeight], dura: 1150, cade: cad ? () => cade(ma, base) : null });
    if (piano()) return;
    if (cad) return void setTimeout(() => ma.classList.remove("cade"), 6000); // qualunque cosa succeda, le tappe si toccano
    fili.filter(f => f.s === "ora" && r0).forEach((f, i) => {
      const e = document.createElement("i"),
        [a, b, c, d, u, v, x, k] = f.b;
      e.className = "tt-sc";
      ma.append(e);
      e.animate(
        Array.from({ length: 13 }, (_, j, t = j / 12, z = 1 - t) => ({ transform: `translate(${z * z * z * a + 3 * z * z * t * c + 3 * z * t * t * u + t * t * t * x}px,${z * z * z * b + 3 * z * z * t * d + 3 * z * t * t * v + t * t * t * k}px)`, opacity: t < 0.2 || t > 0.75 ? 0 : 1 })),
        { duration: 1700, delay: 500 + i * 340, iterations: Infinity, fill: "backwards" }
      );
    });
  };
  /* all'inizio di ogni goccia: cade, tocca l'acqua, e gli schizzi diventano le strade */
  const cade = async (ma, base) => {
    const g = document.createElement("canvas");
    g.className = "tt-goc";
    g.style.left = base.x - 32 + "px";
    GC.goccia(g, RIV.Q);
    ma.append(g);
    SU.fai("via");
    await g.animate([{ transform: `translateY(${q(".tt-s").scrollTop - 92}px) scale(1.1,.9)` }, { transform: `translateY(${base.y - 74}px) scale(.86,1.16)` }], { duration: 560, easing: "cubic-bezier(.5,0,.9,.6)", fill: "both" }).finished;
    g.remove();
    if (!ma.isConnected) return;
    SU.fai("colata");
    const r = ma.getBoundingClientRect();
    VR.schizza([r.left + base.x, r.top + base.y - 8], VD, 26, 1.25);
    ma.classList.add("toccata");
    setTimeout(() => ma.classList.remove("cade"), 1500);
  };
  /* la strada scelta si riempie di vernice, Droppino ci salta sopra e si apre il muro */
  const vai = b => {
    const c = +b.dataset.tappa;
    if (blocco) return;
    blocco = true;
    SU.fai("via");
    const mid = e => (r => [r.left + r.width / 2, r.top + r.height / 2])(e.getBoundingClientRect()),
      { Q, nodi, fili, da } = RIV,
      r = (Math.min(S.l + 1, R.TANTI) - 1) % R.PASSO,
      n = nodi.find(n => n.n === r + "." + c),
      f = fili.find(f => f.a === n.n && f.da === da),
      io = q(".tt-io"),
      z = mid(b);
    VR.schizza(z, VD, 16, 0.8);
    if (!piano()) {
      if (f) {
        const t = document.createElement("canvas");
        t.className = "tt-ri";
        q(".tt-ac").after(t);
        GC.rivolo(t, f, n, { ...Q, dura: 300 });
      }
      b.animate([{ transform: "none" }, { transform: "scale(.8)" }, { transform: "scale(1.25)" }, { transform: "none" }], { duration: 300 });
      if (io && f) {
        const dx = f.b[6] - f.b[0],
          dy = f.b[7] - f.b[1];
        io.animate([{ transform: "none" }, { transform: "scale(1.15,.8)", offset: 0.15 }, { transform: `translate(${dx * 0.5}px,${dy * 0.5 - 46}px) scale(.94,1.12)`, offset: 0.55 }, { transform: `translate(${dx}px,${dy}px) scale(1.12,.86)`, offset: 0.9 }, { transform: `translate(${dx}px,${dy}px)` }], { duration: 380, fill: "forwards", easing: "ease-in-out" });
      }
    }
    setTimeout(() => vivo && el.dataset.s === "mappa" && gioca(0, c), piano() ? 0 : 460);
  };

  /* ---------- il muro ---------- */
  const ICO = {
      piu: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v16M4 12h16"/></svg>',
      luce: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 17.500h6M10 21h4M8.300 14.500a6.500 6.500 0 1 1 7.400 0c-.5.5-.7 1.200-.7 3H9c0-1.800-.2-2.500-.7-3z"/></svg>',
      lava: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.500c.6 4.300 6.500 6.400 6.500 12a6.500 6.500 0 0 1-13 0c0-2.600 1.400-4 2.400-5.400.5 1.300 1 1.900 1.900 2.400C9.600 8.300 10.400 5 12 2.500z"/></svg>',
      onda: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 9c2.500-2.600 5-2.600 7.500 0s5 2.600 7.500 0 3.500-2.300 5-1.300M2 16c2.500-2.600 5-2.600 7.500 0s5 2.600 7.500 0 3.500-2.300 5-1.300"/></svg>',
      coppa: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3M12 14v3.500M8.500 20h7"/></svg>'
    },
    /* c = la tappa toccata sulla mappa. Lo stesso muro lasciato a metà si riprende, su un'altra strada se ne fa uno nuovo */
    gioca = (nuovo, c) => {
      if (inSt) return apri(ST.muro(nuovo), nuovo);
      const l = Math.min(S.l + 1, R.TANTI),
        r = (l - 1) % R.PASSO;
      if (c === undefined) c = S.p && S.p.b >= 0 ? S.p.b : tappa;
      if (c === undefined) return mappa();
      tappa = c;
      if (nuovo || !S.p || (S.p.b !== undefined && S.p.b !== c)) {
        const v = S.p && S.p.p ? incassa(S.p) : 0;
        if (v && v.apre) {
          S.p = null;
          tappa = undefined;
          salva();
          return mappa();
        }
        nuovo && S.t++;
        S.p = { ...R.nuovo(l, S.t, undefined, R.duro(gocciaOra(), r, c), c, duri()), b: c };
        salva();
      }
      if (S.p.b === undefined) S.p.b = c; // un muro di prima della mappa: prende la strada toccata
      const pr = sulla(r, c);
      apri(S.p, nuovo, pr ? coperta(pr.g, r, undefined, pr.pz) : "");
    },
    /* il muro in pagina. Nella season in alto c'è la carta del mese, e le goccine sono le date */
    apri = (m, nuovo, k = ST.coperta()) => {
      const c = m.b,
        z = ICO.lava,
        lava = m.z >= 0 ? `<button type="button" class="tt-to lava" data-lava>${z}<b></b></button>` : "",
        fiume = m.g >= 0 ? `<span class="tt-fiume" role="img">${ICO.onda}<b></b></span>` : "";
      M = m;
      arma = "";
      su = -1;
      fila = 0;
      blocco = false;
      vinta = null;
      SU.capo();
      SU.musica("lotta");
      scena(
        "muro",
        `<div class="tt-ca${k ? "" : " senza"}"><span><strong aria-live="polite">${num(M.p)}</strong>${inSt ? "Data" : CITTA[c][1]} ${M.l}</span>${k}<span class="de">${inSt ? `<b>${ST.nome()}</b>Season` : `<b data-rec>${ICO.coppa}${num(S.r)}</b>Record`}</span></div><ol class="tt-nu" aria-label="Numeri rimasti">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<li data-d="${n}"><svg viewBox="0 0 24 25" aria-hidden="true"><path d="${GOC}"/></svg><b>${n}</b></li>`).join("")}</ol><div class="tt-vi"><div class="tt-gr"></div></div><div class="tt-ba${lava && fiume ? " cinque" : ""}">${lava + fiume || "<span></span>"}<button type="button" class="tt-dp" data-drop><span class="tt-gv"><i></i></span><b></b></button><button type="button" class="tt-to" data-piu>${ICO.piu}<b></b></button><button type="button" class="tt-to" data-luce>${ICO.luce}<b></b></button><button type="button" class="tt-ar" data-arresa>Mi arrendo</button></div>`
      );
      /* si gioca dentro alla città scelta */
      q(".tt-s").insertAdjacentHTML("afterbegin", `<i class="tt-dove ci-${CITTA[c][0]}" aria-hidden="true"></i>`);
      K = [...M.n].map((n, i) => casella(n, M.s[i] === "1", i >= M.f && M.f, R.tipo(M, i)));
      q(".tt-gr").append(...K);
      posa();
      stato();
      assistenti();
      allena();
      M.p || (inSt ? avviso("s" + M.l, ...ST.regola()) : avviso(c));
      if (R.perso(M)) return fine();
      /* la prima volta di sempre: una coppia si accende da sola, così si capisce senza leggere */
      if (!S.l && !M.p && !inSt) setTimeout(() => vivo && M && !M.p && su < 0 && accendi(), 900);
    },
    /* l'aiuto vero (la goccia su una cassa) solo nei muri che hanno gli aiuti: mai in quelli duri né in "Senza rete" */
    assistenti = () => {
      AIU && AIU.chiudi();
      AIU = null;
      if (!window.DRPAIU || !q(".tt-ca .tt-pr")) return;
      AIU = window.DRPAIU.trap({
        dove: q(".tt-ca"),
        aiuta: inSt ? (R.DATE[M.l - 1].i ?? 2) > 0 && localStorage.getItem("jerks-ttd") !== "1" : localStorage.getItem("jerks-ttd") !== "1",
        vivo: () => vivo && !!M && el.dataset.s === "muro",
        stato: () => {
          const n = R.mosse(M).length;
          return { fermo: blocco || !!q(".tt-re") || !!arma || !!q(".tt-c.ai") || !!q(".tt-av"), mosse: n, sola: n === 1, piu: M.a > 0, lava: M.z > 0, drop: R.pieno(M) };
        },
        cassa: () => (migliore() || [-1])[0],
        casella: i => K[i],
        /* dove guardare; una cassa fuori dalla vista si va a cercarla */
        centro: i => {
          const v = q(".tt-vi"),
            y = Math.floor(i / C) * (v.clientWidth / C);
          if (y < v.scrollTop || y + 40 > v.scrollTop + v.clientHeight) v.scrollTop = Math.max(0, y - v.clientHeight * 0.4);
          return centro(i);
        },
        tasto: k => (r => [r.left + r.width / 2, r.top + r.height * 0.45])(q(`[data-${k}]`).getBoundingClientRect()),
        goccia: (a, b, c) => (piano() ? Promise.resolve() : Promise.resolve(VR.lancia(a, b, c, 420, 15, 60)).then(() => vivo && (VR.schizza(b, c, 14, 0.55), VR.onda(b, c, 46, 7, 1))))
      });
    },
    /* i consigli del Drop Pass: mai nella season. Il muro in cui ne arriva uno (M.co) non fa record */
    allena = () => {
      if (!window.DRPALL || !window.DRPALL.acceso() || inSt) return;
      ALL = window.DRPALL.trap({
        el,
        R,
        dove: q(".tt-ca"),
        M: () => M,
        libero: () => vivo && !!M && !blocco && !arma && !q(".tt-re") && el.dataset.s === "muro",
        casella: i => K[i],
        tasto: k => q(`[data-${k}]`),
        mostra: (L, sotto) => {
          const v = q(".tt-vi"),
            lato = v.clientWidth / C,
            Y = L.map(i => Math.floor(i / C) * lato),
            a = Math.min(...Y),
            b = Math.max(...Y) + lato;
          if (a < v.scrollTop || b > v.scrollTop + v.clientHeight - sotto) {
            q(".tt-gr").style.marginBottom = sotto + "px"; // le ultime file devono poter salire sopra al fumetto
            v.scrollTo({ top: Math.max(0, Math.min(a - 20, b - v.clientHeight + sotto + 20)), behavior: piano() ? "auto" : "smooth" });
          }
        },
        segna: () => {
          scegli(-1);
          spegniLuce();
          M = sua().p = { ...M, co: 1 };
          sulTel(M);
          stato();
        }
      });
    },
    /* il carattere della città, le prime volte che ci si gioca; poi lo ripete il "?" */
    avviso = (c, titolo = CITTA[c][2], testo = CITTA[c][3], volte = 3) => {
      let V = {};
      try {
        V = JSON.parse(localStorage.getItem("jerks-ttc")) || {};
      } catch (_) {}
      if (V[c] >= volte) return;
      V[c] = (V[c] || 0) + 1;
      try {
        localStorage.setItem("jerks-ttc", JSON.stringify(V));
      } catch (_) {}
      q(".tt-av") && q(".tt-av").remove();
      q(".tt-vi").insertAdjacentHTML("beforeend", `<p class="tt-av ci-${CITTA[c] ? CITTA[c][0] : inSt && c[0] === "s" && c !== "serie" ? CITTA[M.b][0] : "drop"}"><b>${titolo}</b>${testo}</p>`);
      const a = q(".tt-av");
      setTimeout(() => a.remove(), 6000);
    },
    casella = (n, sp, nu, k) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "tt-c" + (sp ? " sp" : "") + (nu ? " nu" : "") + (k === "1" ? " marmo" : k === "2" ? " arco" : "");
      b.disabled = !!sp;
      b.innerHTML = `<b>${n}</b>`;
      return b;
    },
    /* ogni cassa al suo posto: quando una fila cade scorrono da sole */
    posa = () => {
      K.forEach((b, i) => {
        const r = Math.floor(i / C),
          c = i % C;
        b.style.transform = `translate(${c * 100}%, ${r * 100}%)`;
        b.setAttribute("aria-label", `${M.n[i]}, fila ${r + 1}, posto ${c + 1}`);
      });
      const v = q(".tt-vi"),
        lato = v.clientWidth / C;
      q(".tt-gr").style.height = Math.max(Math.ceil(K.length / C) + 1, Math.floor(v.clientHeight / lato)) * lato + "px";
    },
    stato = () => {
      sola();
      const T = R.restano(M);
      el.querySelectorAll(".tt-nu li").forEach((e, i) => {
        e.classList.toggle("ok", !T[i]);
      });
      const pr = q(".tt-pr");
      /* quanto è piena la goccia sulla carta: il "+" non la svuota */
      M.v = Math.max(+M.v || 0, 1 - R.accese(M) / (M.m || R.LIV(M.l).n));
      pr && pr.style.setProperty("--su", Math.min(1, M.v));
      q(".tt-ca strong").textContent = num(M.p);
      if (!inSt && M.p > S.r && !M.e && !M.co) q("[data-rec]").innerHTML = ICO.coppa + num(M.p);
      const fermo = !R.mosse(M).length;
      [["piu", M.a, "Aggiungi i numeri rimasti"], ["luce", M.i, "Mostra una coppia"]].forEach(([k, n, t]) => {
        const b = q(`[data-${k}]`);
        q("b", b).textContent = n;
        b.setAttribute("aria-label", `${t}: ${n}`);
        b.disabled = !n || (k === "luce" && fermo);
      });
      q("[data-piu]").classList.toggle("qui", fermo && M.a > 0 && !R.pieno(M));
      const la = q("[data-lava]"),
        fi = q(".tt-fiume");
      const dr = q("[data-drop]"),
        d = M.d || 0,
        pi = R.pieno(M);
      dr.style.setProperty("--su", d / R.carica(M));
      q("b", dr).textContent = pi ? "DROP" : d + "/" + R.carica(M);
      dr.classList.toggle("pieno", pi);
      dr.style.visibility = R.carica(M) > 20 ? "hidden" : "";
      dr.disabled = !pi;
      dr.setAttribute("aria-label", pi ? "DROP: scegli un numero, spariscono tutti" : `DROP: ${d} coppie da 10 di fila su ${R.carica(M)}`);
      if (pi) avviso("pieno", "DROP", "Scegli un numero: spariscono tutti");
      else if (d === 2 && R.carica(M) < 20) avviso("serie", "DROP", R.carica(M) + " coppie da 10 di fila", 2);
      if (la) {
        q("b", la).textContent = M.z;
        la.setAttribute("aria-label", `Lava, cancella un numero: ${M.z}`);
        la.disabled = !M.z;
        la.classList.toggle("qui", fermo && !M.a && !pi && M.z > 0);
      }
      if (fi) {
        const k = R.FIUME - (M.h || 0);
        q("b", fi).textContent = M.g ? k : "";
        fi.setAttribute("aria-label", M.g ? `Il Ticino sale tra ${k} coppie` : "Il Ticino è calmo");
        fi.style.setProperty("--h", M.g ? (M.h || 0) / R.FIUME : 0);
        fi.classList.toggle("via", !M.g);
      }
    },
    scegli = i => {
      if (su >= 0 && K[su]) K[su].classList.remove("su");
      su = i;
      if (i >= 0) K[i].classList.add("su");
    },
    spegniLuce = () => {
      el.querySelectorAll(".tt-c.ai").forEach(b => b.classList.remove("ai", "sola"));
      q(".tt-ul") && q(".tt-ul").remove();
    };
  /* L'ULTIMA COPPIA (Luca, 2 gen 2027: "sono rimasti bloccati sull'ultima mossa un sacco di tempo"): quando ne resta una sola, dopo qualche secondo si accende da sé, con la strada che la unisce, a capo compreso */
  let solaT = 0;
  const sola = () => {
    clearTimeout(solaT);
    const io = M;
    if (!io || blocco) return;
    const m = R.mosse(io);
    if (m.length !== 1) return;
    solaT = setTimeout(() => {
      if (!vivo || M !== io || blocco || arma || el.dataset.s !== "muro") return;
      if (q(".tt-re") || q(".tt-c.ai")) return sola();
      accendi(m[0], 1);
      SU.fai("mira");
    }, R.carica(io) === 8 ? 9000 : 5000);
  };
  let arma = ""; // il prossimo tocco: "lava" cancella una cassa, "drop" tutte quelle col suo numero
  const punta = che => {
      arma = che;
      ["lava", "drop"].forEach(k => {
        const b = q(`[data-${k}]`);
        b && b.classList.toggle("armata", che === k);
        q(".tt-gr") && q(".tt-gr").classList.toggle(k, che === k);
      });
    },
    /* il DROP: dalla goccia piena parte un getto per ogni cassa con quel numero */
    sgancia = i => {
      const e = R.drop(M, M.n[i]);
      punta("");
      if (!e) return;
      const z = q("[data-drop]").getBoundingClientRect(),
        a = [z.left + z.width / 2, z.top + z.height * 0.4],
        ms = piano() ? 0 : 300;
      q(".tt-av") && q(".tt-av").remove();
      if (ms) {
        VR.schizza(a, VD, 30, 0.9);
        e.L.forEach((k, n) => {
          const p = centro(k);
          setTimeout(() => vivo && VR.lancia(a, p, VD, ms - 60, 17, (n % 2 ? 1 : -1) * (30 + n * 9)).then(() => vivo && (VR.schizza(p, VD, 16, 0.7), VR.onda(p, VD, 44, 8, 1))), Math.min(160, n * 26));
        });
      }
      const g = document.createElement("b");
      g.className = "tt-gd";
      g.textContent = "DROP " + M.n[i];
      q(".tt-vi").append(g);
      setTimeout(() => g.remove(), 1000);
      SU.fai("colata");
      vibra([20, 30, 40]);
      spente(e, e.L, ms && ms + Math.min(160, e.L.length * 26));
    },
    versa = i => {
      punta("");
      const e = R.spacca(M, i);
      if (!e) return;
      const z = q("[data-lava]").getBoundingClientRect(),
        p = centro(i);
      if (!piano()) VR.lancia([z.left + z.width / 2, z.top], p, LAVA, 240, 15, 50).then(() => vivo && VR.schizza(p, LAVA, 26, 0.75));
      spente(e, [i], piano() ? 0 : 240);
      SU.fai("carta", "trap", ++fila);
    };
  const tocca = b => {
    const i = K.indexOf(b);
    if (blocco || i < 0 || M.s[i] !== "0") return;
    spegniLuce();
    AIU && AIU.tocca(centro(i));
    sola();
    if (arma) return arma === "lava" ? versa(i) : sgancia(i);
    /* il marmo è chiuso: trema e dice da solo che non è ora */
    if (R.tipo(M, i) === "1") return SU.fai("no"), b.classList.remove("no"), void b.offsetWidth, b.classList.add("no");
    if (su === i) return scegli(-1), SU.fai("tocco");
    if (su < 0) return scegli(i), SU.fai("presa", i % 3), vibra(6);
    const e = R.spegni(M, su, i);
    if (!e) {
      /* non va: si riparte da quella appena toccata, e se i numeri andavano bene ma non si vedono lo dice la scossa */
      const a = K[su],
        vanno = R.va(M.n[su], M.n[i]);
      scegli(i);
      SU.fai(vanno ? "no" : "presa", i % 3);
      if (vanno && AIU) AIU.sbaglia();
      if (vanno) for (const x of [a, b]) x.classList.remove("no"), void x.offsetWidth, x.classList.add("no");
      return;
    }
    ALL && ALL.coppia(M, [su, i]);
    coppia(e, su, i);
  };
  /* LA VERNICE (Luca, 2 gen 2027: "più droppiana"), la stessa di Drop the silence: parte dalla prima cassa, vola all'altra, scoppia all'arrivo e la scia resta appesa e cola. Passa per la strada vera, a capo compreso. Il gioco non la aspetta mai */
  const centro = i => {
      const r = q(".tt-gr").getBoundingClientRect(),
        c = r.width / C;
      return [r.left + ((i % C) + 0.5) * c, r.top + (Math.floor(i / C) + 0.5) * c];
    },
    strade = (i, j) => {
      const a = centro(i),
        b = centro(j);
      if (!R.strada(i, j).giro) return [[a, b]];
      const r = q(".tt-gr").getBoundingClientRect(),
        su = i < j,
        fuori = su ? r.right + 10 : r.left - 10,
        dentro = su ? r.left - 10 : r.right + 10;
      return [[a, [fuori, a[1]]], [[dentro, b[1]], b]];
    },
    getto = (i, j) => {
      const c = q(".tt-gr").clientWidth / C,
        L = strade(i, j),
        D = L.map(([a, b]) => Math.hypot(b[0] - a[0], b[1] - a[1])),
        ms = Math.min(210, 90 + (D[0] + (D[1] || 0)) * 0.34),
        tot = D[0] + (D[1] || 0) || 1;
      if (piano()) return segno(L), 0;
      VR.schizza(L[0][0], VD, 7, 0.42, 1);
      let t = 0;
      L.forEach(([a, b], k) => {
        const m = Math.max(60, (ms * D[k]) / tot);
        setTimeout(() => {
          if (!vivo) return;
          VR.lancia(a, b, VD, m, c * 0.3, Math.min(20, D[k] * 0.12));
          setTimeout(() => vivo && VR.corda(a, b, VD, c * 0.15), m * 0.55);
        }, t);
        t += m * 0.9;
      });
      setTimeout(() => {
        if (!vivo) return;
        const p = L[L.length - 1][1];
        VR.schizza(p, VD, 20, 0.62);
        VR.onda(p, VD, c * 1.25, c * 0.17, 1);
      }, t);
      return t;
    },
    /* chi vuole meno movimento vede solo il segno, fermo */
    segno = L => {
      const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      s.setAttribute("class", "tt-fi");
      s.innerHTML = L.map(([a, b]) => `<path d="M${a}L${b}"/>`).join("");
      el.append(s);
      setTimeout(() => s.remove(), 500);
    };
  const volano = (n, i) => {
    const b = document.createElement("b");
    b.className = "tt-pu";
    b.textContent = "+" + n;
    b.style.left = ((i % C) + 0.5) * (100 / C) + "%";
    b.style.top = Math.floor(i / C) * (q(".tt-gr").clientWidth / C) + "px";
    q(".tt-gr").append(b);
    setTimeout(() => b.remove(), 900);
  };
  const coppia = (e, i, j) => {
    scegli(-1);
    const arriva = getto(i, j);
    volano(e.su, j);
    SU.bene(e.q ? 0.5 : 0.25);
    SU.fai("carta", "trap", ++fila);
    spente(e, [i, j], arriva);
  };
  /* casse che si spengono: due con la vernice, una con la lava */
  const spente = (e, L, arriva) => {
    L.map(i => K[i]).forEach((b, k) => {
      b.disabled = true;
      b.style.setProperty("--a", (k || L.length !== 2 ? arriva : 0) + "ms");
      b.classList.add("sp", "va");
      setTimeout(() => b.classList.remove("va"), 520 + arriva);
    });
    vibra(e.file.length ? [12, 40, 26] : 12);
    /* il marmo accanto si spacca e sotto c'è una cassa come le altre */
    e.aperti.forEach(i => {
      const b = K[i],
        p = centro(i);
      setTimeout(() => {
        b.classList.remove("marmo");
        b.classList.add("rotto");
        vivo && !piano() && VR.schizza(p, "#efe7d8", 12, 0.5, 1);
        setTimeout(() => b.classList.remove("rotto"), 400);
      }, arriva);
    });
    const prima = M.n.length - e.file.length * C;
    const serie = M.d || 0;
    ALL && ALL.mossa();
    M = sua().p = e.M;
    sulTel(e.vuoto ? null : M);
    AIU && !e.vuoto && AIU.unite({ file: e.file.length, pieno: R.pieno(M) && serie < R.carica(M), serie: serie > 2 && !M.d && L.length === 2 });
    /* la piena: l'onda passa e lascia tre numeri in fondo */
    const piena = () => {
      if (!e.porta) return;
      const N = [...M.n.slice(prima)].map((n, k) => {
        const b = casella(n);
        b.style.setProperty("--n", k * 6);
        b.classList.add("arr", "bagnata");
        setTimeout(() => b.classList.remove("arr", "bagnata"), 1800);
        return b;
      });
      K.push(...N);
      q(".tt-gr").append(...N);
      posa();
      SU.fai("colata");
      if (!piano()) VR.onda(centro(prima + 1), "#4fb7ff", 90, 16, 1), VR.schizza(centro(prima + 1), "#4fb7ff", 22, 0.7);
    };
    if (!e.file.length) return piena(), dopo(e);
    /* la fila si accende di cromo e cade */
    blocco = true;
    const via = K.filter((_, k) => e.file.includes(Math.floor(k / C)));
    setTimeout(() => {
      if (!vivo || sua().p !== M) return;
      SU.fai("giu");
      /* la fila caduta va a riempire la goccia sulla carta */
      const pr = q(".tt-pr"),
        v = via[4];
      if (pr && v) {
        const a = v.getBoundingClientRect(),
          z = pr.getBoundingClientRect(),
          p = [z.left + z.width / 2, z.top + z.height * 0.6];
        VR.lancia([a.left + a.width / 2, a.top + a.height / 2], p, VD, 300, 15, 40).then(() => vivo && VR.schizza(p, VD, 14, 0.5, 1));
      }
      via.forEach((b, k) => {
        b.style.setProperty("--n", k % C);
        b.classList.add("giu");
      });
    }, arriva + 110);
    setTimeout(() => {
      if (!vivo || sua().p !== M) return;
      via.forEach(b => b.remove());
      K = K.filter(b => !via.includes(b));
      blocco = false;
      posa();
      piena();
      dopo(e);
    }, piano() ? 300 : arriva + 510);
    stato();
  };
  const dopo = e => {
    if (e.vuoto) return vittoria();
    stato();
    if (R.perso(M)) return fine();
    if (!R.mosse(M).length) SU.calmo();
  };
  const aggiungi = () => {
    punta("");
    const N = R.aggiungi(M);
    if (!N || blocco) return;
    spegniLuce();
    scegli(-1);
    const da = M.n.length;
    ALL && (ALL.piu(M, N), ALL.mossa());
    M = sua().p = N;
    K.forEach(b => b.classList.remove("nu"));
    const L = [...N.n.slice(da)].map((n, k) => {
      const b = casella(n, 0, 1);
      b.style.setProperty("--n", Math.min(k, 40));
      b.classList.add("arr");
      setTimeout(() => b.classList.remove("arr"), 1200);
      return b;
    });
    K.push(...L);
    q(".tt-gr").append(...L);
    posa();
    AIU && AIU.aggiunti();
    SU.bene(-1);
    SU.fai("pesca", 5);
    fila = 0;
    salva();
    stato();
    /* se sono nati sotto al bordo si va a vederli */
    const v = q(".tt-vi"),
      y = Math.floor(da / C) * (v.clientWidth / C);
    if (y + 60 > v.scrollTop + v.clientHeight) v.scrollTo({ top: y - v.clientHeight * 0.5, behavior: piano() ? "auto" : "smooth" });
    if (R.perso(M)) fine();
  };
  /* la coppia che lascia più strade aperte */
  const migliore = () => {
    let b = -1,
      m = null;
    for (const x of R.mosse(M).slice(0, 40)) {
      const e = R.spegni(M, ...x),
        v = (e.vuoto ? 1e6 : 0) + e.file.length * 3 + R.mosse(e.M).length + e.finiti.length * 1.5;
      if (v > b) (b = v), (m = x);
    }
    return m;
  };
  const accendi = (m = migliore(), via) => {
      if (!m) return;
      spegniLuce();
      scegli(-1);
      m.forEach(i => K[i].classList.add("ai", ...(via ? ["sola"] : [])));
      if (via) {
        /* in caselle: il centro di ognuna, e a capo si esce da un fianco e si rientra dall'altro */
        const [a, b] = m.map(i => [(i % C) + 0.5, Math.floor(i / C) + 0.5]),
          L = R.strada(...m).giro ? [[a, [C, a[1]]], [[0, b[1]], b]] : [[a, b]],
          D = L.map(([a, b]) => `M${a}L${b}`).join(""),
          h = Math.ceil(K.length / C);
        q(".tt-gr").insertAdjacentHTML("beforeend", `<svg class="tt-ul" viewBox="0 0 ${C} ${h}" aria-hidden="true"><path d="${D}"/><path class="lu" d="${D}"/></svg>`);
      }
      const v = q(".tt-vi"),
        y = Math.floor(m[0] / C) * (v.clientWidth / C);
      if (y < v.scrollTop || y + 50 > v.scrollTop + v.clientHeight) v.scrollTo({ top: y - 80, behavior: piano() ? "auto" : "smooth" });
    },
    aiuto = () => {
      if (blocco || !M.i || !R.mosse(M).length || q(".tt-c.ai")) return;
      M = sua().p = { ...M, i: M.i - 1 };
      sulTel(M);
      accendi();
      SU.fai("mira");
      stato();
    };

  /* ---------- finali ---------- */
  const vittoria = () => {
    blocco = true;
    AIU && AIU.vinto();
    if (inSt) {
      const ultima = ST.fatta();
      salva();
      stato();
      return scopre(ultima, () => (SU.fai("vinta"), ST.casa(1)));
    }
    const l = M.l,
      p = M.p,
      rec = p > S.r && !M.e && !M.co, // con la vita extra o coi consigli niente record
      fin = finita(), // già arrivati in fondo: si rigioca per il record
      r = (l - 1) % R.PASSO,
      b = M.b ?? aperte()[0],
      g = gocciaOra(),
      w = biglietto(g),
      /* in cima la carta coperta, che è sempre nuova (un doppione solo a chi le ha tutte). Le tappe rosse danno un doppione: la strada dura serve a qualcosa */
      c = fin ? null : r === R.PASSO - 1 ? sulla(r, b) || D.doppia(["trap"]) : R.mappa(g)[r][b].t === "e" ? D.doppia(["trap"]) : null;
    S = { ...S, l: Math.max(S.l, l), x: fin ? S.x : r === R.PASSO - 1 && l < R.TANTI ? "" : R.segue(S.l, S.x) + b, r: rec ? p : S.r, t: 0, p: null };
    tappa = undefined;
    salva();
    /* scritta subito: chiudere a metà non la cambia */
    if (c) D.prendi(w, c);
    vinta = c;
    stato();
    scopre(c, () => {
      SU.fai("vinta");
      /* senza carta si torna subito sulla mappa, con la tappa nuova accesa */
      if (!c && l < R.TANTI) return mappa();
      scena(
        "vinta",
        `<div class="tt-fn">${c ? `<div class="tt-carta">${D.faccia(c.k + "|" + c.a, c.pz)}${D.segno(c)}</div>` : ""}<div class="tt-pt"><b>${num(p)}</b>${rec ? "<span>Record</span>" : ""}</div><div class="tt-bt">${c ? (D.ospite() ? '<button type="button" class="btn" data-entra>Entra e tienila</button>' : c.dp ? "" : '<button type="button" class="btn" data-album>Mettila nell\'album</button>') : ""}<button type="button" class="btn${c && (!c.dp || D.ospite()) ? " k" : ""}" data-mappa>${l < R.TANTI ? "Livello " + (l + 1) : "Mappa"}</button></div></div>`
      );
    });
  };
  /* LA STORIA (Luca, 2 gen 2027, "Sì, parti"): i numeri erano i lucchetti che il Silenzio aveva messo sulle casse. Finito il muro le casse tornano su una fila alla volta, dal basso, si accendono e con loro il quartiere. Solo immagine, luce che sale piano e mai lampi */
  const accendono = poi => {
    const v = q(".tt-vi");
    if (piano() || !v) return poi();
    v.scrollTop = 0;
    const lato = v.clientWidth / C,
      h = v.clientHeight,
      /* alte come palazzi: sopra si vede il quartiere che si accende */
      su = [0.5, 0.64, 0.42, 0.72, 0.56, 0.84, 0.48, 0.66, 0.54].map(a => Math.max(1, Math.round((h * a) / lato))),
      n = Math.max(...su),
      ogni = Math.min(50, 480 / n),
      io = M;
    v.insertAdjacentHTML("beforeend", `<div class="tt-lu ci-${CITTA[M.b >= 0 ? M.b : 0][0]}" style="--l:${lato}px;--o:${ogni}ms;height:${n * lato}px;clip-path:polygon(0 100%,${su.map((a, c) => `${c * lato}px ${(n - a) * lato}px,${(c + 1) * lato}px ${(n - a) * lato}px`).join()},100% 100%)" aria-hidden="true">${Array.from({ length: n }, (_, r) => `<i style="--y:${r};--r:${n - 1 - r}"><i></i></i>`).join("")}</div>`);
    q(".tt-dove").classList.add("viva");
    v.classList.add("viva");
    q(".tt-ba").classList.add("via");
    q(".tt-av") && q(".tt-av").remove();
    for (let k = 0; k < 4; k++) setTimeout(() => vivo && M === io && SU.fai("carta", "trap", ++fila), 60 + (k * n * ogni) / 4);
    setTimeout(() => vivo && M === io && poi(), n * ogni + 620);
  };
  /* la goccia è piena: se è la decima tappa la carta si apre, se no si accende la sua goccina */
  const scopre = (c, poi) => accendono(() => apreCarta(c, poi));
  const apreCarta = (c, poi) => {
    const pr = q(".tt-pr");
    if (pr && !piano()) {
      const z = pr.getBoundingClientRect(),
        m = [z.left + z.width / 2, z.top + z.height * 0.35];
      pr.classList.add(c ? "apre" : "fatta");
      const qui = q(".qui", pr);
      qui && qui.classList.add("si");
      SU.bene(1);
      setTimeout(() => vivo && (VR.schizza(m, VD, c ? 40 : 18, c ? 1.2 : 0.6), c && VR.onda(m, VD, 130, 20, 1)), c ? 620 : 200);
    }
    setTimeout(() => vivo && colata(poi), pr && !piano() ? (c ? 820 : 480) : 0);
  };
  const fine = arreso => {
    blocco = true;
    AIU && AIU.perso();
    const n = R.accese(M),
      prima = S.u,
      { su, apre } = inSt ? {} : incassa(M);
    if (inSt) ST.persa();
    else S = { ...S, r: M.e || M.co ? S.r : Math.max(S.r, M.p), t: apre ? 0 : S.t + 1, p: null };
    if (apre) tappa = undefined;
    salva();
    spegniLuce();
    const io = M;
    setTimeout(() => {
      if (!vivo || M !== io) return;
      SU.fai(apre ? "vinta" : "persa");
      el.dataset.s = "persa";
      const vi = io.e || arreso || apre ? "" : window.DRPDOP.tasto(),
        s = soglia(),
        cima = (io.l - 1) % R.PASSO === R.PASSO - 1;
      const sb = ALL ? ALL.fine(io) : "";
      q(".tt-ba").innerHTML = `<div class="tt-ko">${sb}<p>${apre ? `Livello ${io.l + 1} aperto` : n === 1 ? "Ne restava 1" : "Ne restavano " + n}</p>${inSt || finita() ? "" : `<div class="tt-so" style="--da:${prima / s};--a:${apre ? 1 : S.u / s}"><i></i><b>+${num(su)}</b><span>${num(apre ? s : S.u)} / ${num(s)}</span></div>${cima ? "<small>La carta si vince finendo il muro</small>" : ""}`}${vi}${apre ? '<button type="button" class="btn" data-mappa>Avanti</button>' : `<button type="button" class="btn${vi ? " k" : ""}" data-gioca>Riprova</button><button type="button" class="tt-x" data-mappa>${inSt ? "Season" : "Mappa"}</button>`}</div>`;
      if (apre && !piano()) {
        const z = q(".tt-so").getBoundingClientRect();
        setTimeout(() => vivo && M === io && VR.schizza([z.right - 20, z.top + z.height / 2], VD, 34, 1), 700);
      }
      q(".tt-ko .btn").focus({ preventScroll: true });
    }, 700);
  };
  /* LA VITA EXTRA (Luca, 2 gen 2027): si brucia un doppione e si va avanti sullo stesso muro, con due "+" in più. Una volta sola (M.e): quel muro vale per il livello e per la carta, non per il record. Con due "+" chi guarda bene lo finisce 6 volte su 10, con uno solo 3 */
  const vita = async () => {
    const io = M;
    if (!io || io.e || !R.perso(io)) return;
    const c = await window.DRPDOP.chiedi(el, x => SU.fai(x === "fuoco" ? "colata" : "presa", 1));
    if (!c || !vivo || M !== io) return;
    M = sua().p = { ...io, a: 2, e: 1, k: io.p };
    salva();
    SU.fai("via");
    gioca();
  };
  /* ci si può fermare quando si vuole (Luca, 2 gen 2027: "mi arrendo"): si chiede una volta, e i punti restano */
  const arresa = () => {
    if (blocco) return;
    const d = document.createElement("div");
    d.className = "tt-re";
    d.setAttribute("role", "dialog");
    d.setAttribute("aria-label", "Ti arrendi?");
    d.innerHTML = `<div class="tt-sn"><b>Ti arrendi?</b>${inSt || finita() || !M.p ? "" : `<p>I tuoi ${num(M.p - (M.k || 0))} punti restano</p>`}<button type="button" class="btn" data-ok>Continuo</button><button type="button" class="btn k" data-basta>Mi arrendo</button></div>`;
    el.append(d);
    q("[data-ok]", d).focus({ preventScroll: true });
  };
  /* la vernice d'argento che copre il muro vuoto e scopre la carta */
  const colata = poi => {
    const c = q(".tt-co");
    if (piano()) return poi();
    c.innerHTML = Array.from({ length: 9 }, (_, i) => `<i style="left:${i * 11.1 - 0.5}%;--h:${[16, 30, 12, 24, 36, 14, 27, 18, 22][i]}vh"></i>`).join("");
    c.classList.add("giu");
    SU.fai("colata");
    clearTimeout(cane);
    cane = setTimeout(() => vivo && poi(), 560);
    setTimeout(() => c.classList.remove("giu"), 1400);
  };

  /* ---------- come si gioca: tre disegni ---------- */
  const mini = (n, acc, w, giro) =>
      `<div class="tt-mi" style="--w:${w}" aria-hidden="true">${[...n].map((x, i) => `<i class="tt-c${x === "." ? " sp" : ""}${acc.includes(i) ? " ai" : ""}"><b>${x === "." ? "" : x}</b></i>`).join("")}<svg viewBox="0 0 ${w} ${n.length / w}">${(a => a.map(d => `<path d="${d}"/>`).join(""))(giro || [`M${(acc[0] % w) + 0.5} ${Math.floor(acc[0] / w) + 0.5}L${(acc[1] % w) + 0.5} ${Math.floor(acc[1] / w) + 0.5}`])}</svg></div>`,
    come = () => {
      if (q(".tt-re")) return q(".tt-re").remove();
      const d = document.createElement("div");
      d.className = "tt-re";
      d.setAttribute("role", "dialog");
      d.setAttribute("aria-label", "Come si gioca");
      d.innerHTML = `<div><section>${mini("77", [0, 1], 2)}${mini("46", [0, 1], 2)}<p>Uguali, o che fanno 10</p></section><section>${mini("3..7", [0, 3], 4)}${mini("8.5.2.419", [0, 4], 3, ["M.5 .5L1.5 1.5"])}<p>Anche da lontano, se in mezzo è spento</p></section><section>${mini("5279.16", [3, 5], 4, ["M3.5 .5H4.2", "M-.2 1.5H1.5"])}<p>Anche a capo, sulla fila sotto</p></section>${M && M.b >= 0 && (M.q || M.z >= 0 || M.g >= 0) ? `<section class="ci-${CITTA[M.b][0]}"><b class="tt-ca2">${inSt ? ST.regola()[0] : CITTA[M.b][2]}</b><p>${inSt ? ST.regola()[1] : CITTA[M.b][3]}</p></section>` : ""}${M && R.carica(M) > 20 ? "" : `<section>${mini("3782", [0, 1], 2)}<span class="tt-gv pie"><i></i></span><p>${M ? R.carica(M) : R.CARICA} coppie da 10 di fila caricano il DROP: scegli un numero e spariscono tutti</p></section>`}<section><span class="tt-to">${ICO.piu}</span><p>Riscrive in fondo i numeri rimasti</p></section><button type="button" class="btn" data-ok>Ok</button>${window.DRPAIU ? `<button type="button" class="aiu-sp" data-aiu>${window.DRPAIU.acceso() ? "Spegni gli assistenti" : "Accendi gli assistenti"}</button>` : ""}</div>`;
      window.DRPAIU && window.DRPAIU.stile();
      el.append(d);
      q("[data-ok]", d).focus({ preventScroll: true });
    };

  ST = window.DRPTENS({ R, D, q, S: () => S, salva, scena, coperta, mia: v => (inSt = v), ferma: () => ((M = null), (vinta = null)), carica, gioca: n => gioca(n), SU, schizza: (...a) => VR.schizza(...a), onda: (...a) => VR.onda(...a), VD, piano, vivo: () => vivo, occhi: OCCHI, buono: R.buono });
  const clicca = e => {
    SU.sveglia();
    const b = e.target.closest("button, a"),
      d = b && b.dataset;
    if (!b) return e.target.classList.contains("tt-re") && come();
    if (b.classList.contains("tt-c")) return tocca(b);
    if (b.getAttribute("href") === "#trapten") {
      /* dal muro al menu: il muro resta lì, lo si riprende */
      e.preventDefault();
      if (sua().p) salva();
      SU.fai("tocco");
      return ["mappa", "stagione"].includes(el.dataset.s) ? titolo() : inSt ? ST.casa() : mappa();
    }
    if ("muto" in d) {
      muto = muto ? 0 : 1;
      tieni(MUTO, muto);
      b.setAttribute("aria-pressed", !!muto);
      return muto ? SU.zitti() : SU.accendi();
    }
    if ("come" in d || "ok" in d) return SU.fai("tocco"), come();
    if ("aiu" in d) {
      const si = !window.DRPAIU.acceso();
      window.DRPAIU.accendi(si);
      b.textContent = si ? "Spegni gli assistenti" : "Accendi gli assistenti";
      return SU.fai("tocco"), void (el.dataset.s === "muro" && !blocco && assistenti());
    }
    if ("arresa" in d) return SU.fai("tocco"), arresa();
    if ("basta" in d) return q(".tt-re").remove(), blocco || fine(1);
    if ("lava" in d) return blocco || (scegli(-1), spegniLuce(), SU.fai("mira"), punta(arma === "lava" ? "" : "lava"));
    if ("drop" in d) return blocco || !R.pieno(M) || (scegli(-1), spegniLuce(), SU.fai("mira"), punta(arma === "drop" ? "" : "drop"));
    if ("tappa" in d) return vai(b);
    if ("livelli" in d) return SU.fai("tocco"), titolo();
    if (ST.tocca(b, d)) return;
    if ("mappa" in d) return SU.fai("tocco"), inSt ? ST.casa() : mappa();
    if ("vita" in d) return vita();
    if ("gioca" in d) return SU.fai("via"), gioca();
    if ("ricomincia" in d) return SU.fai("via"), gioca(1);
    if ("piu" in d) return aggiungi();
    if ("luce" in d) return aiuto();
    if ("entra" in d) return D.entra();
    if ("album" in d && vinta) D.album(vinta, q(".tt-carta").getBoundingClientRect());
  };
  const tasti = e => {
      if (e.key !== "Escape") return;
      if (q(".tt-re")) come();
      else if (el.dataset.s === "titolo") location.hash = "#home";
      else q(".hbtn[href]").click();
    },
    misura = () => (VR.misura(), el.dataset.s === "mappa" ? !blocco && mappa() : ["stagione", "premio"].includes(el.dataset.s) ? ST.misura() : M && q(".tt-gr") && posa()),
    nascosta = () => document.hidden && vivo && M && sua().p && salva();

  window.DRPTEN = {
    apri: () => {
      if (vivo) return;
      vivo = true;
      sc0 = scrollY;
      if (!el) {
        el = document.createElement("div");
        el.id = "ttp";
        el.innerHTML = `<div class="tt-bg" aria-hidden="true"><i></i><i></i></div><div class="mvtop"><a href="#home" class="hbtn">← Home</a><span class="tt-dr" role="img" aria-label="DRP">DRP<svg viewBox="0 0 16 40" aria-hidden="true"><path d="M2.6 0h10.8l-2.100 21.500h-6.600z"/><g transform="translate(-1.360 22.300) scale(.78)"><path d="M12 1.800c3.600 4.600 7.400 8.600 7.400 13a7.400 7.400 0 0 1-14.800 0c0-4.400 3.800-8.400 7.400-13z"/><path d="M10 11.200l5.200 3.200-5.200 3.200z" fill="#05080d"/></g></svg></span><button type="button" class="hbtn tt-ic" data-come aria-label="Come si gioca">?</button><button type="button" class="hbtn tt-ic" data-muto aria-label="Suoni spenti" aria-pressed="${!!muto}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.500h3.600L12.500 5v14l-4.900-4.500H4z" fill="currentColor"/><path class="on" d="M15.600 9a4.400 4.400 0 0 1 0 6M18.200 6.600a8 8 0 0 1 0 10.800"/><path class="of" d="M16 9.500l5 5M21 9.500l-5 5"/></svg></button></div><div class="tt-s"></div><div class="tt-co" aria-hidden="true"></div><canvas class="tt-tv" aria-hidden="true"></canvas>`;
        VR = window.DRPVE(q(".tt-tv"), f => requestAnimationFrame(f), matchMedia("(prefers-reduced-motion: reduce)"));
        el.addEventListener("click", clicca);
      }
      document.body.append(el);
      document.body.classList.add("gio-on", "tt-on");
      addEventListener("keydown", tasti);
      addEventListener("resize", misura);
      document.addEventListener("visibilitychange", nascosta);
      SU.apri();
      VR.apri();
      titolo();
    },
    chiudi: () => {
      if (!vivo) return;
      if (M && sua().p) salva();
      vivo = false;
      clearTimeout(cane);
      SU.chiudi();
      VR.chiudi();
      removeEventListener("keydown", tasti);
      removeEventListener("resize", misura);
      document.removeEventListener("visibilitychange", nascosta);
      document.body.classList.remove("gio-on", "tt-on");
      q(".tt-re") && q(".tt-re").remove();
      AIU && AIU.chiudi();
      ALL && ALL.chiudi();
      AIU = ALL = null;
      el.remove();
      M = null;
      K = [];
      scrollTo(0, sc0);
    },
    /* solo per le prove */
    stato: () => ({ M, S, blocco }),
    migliore: () => M && migliore()
  };
})();
