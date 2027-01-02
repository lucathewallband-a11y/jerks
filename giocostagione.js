/* DROP THE SILENCE, LA STAGIONE (Luca, 2 gen 2027: "rendessi la versione seasonal uguale alla versione classica, rendendo la classica quella dominante").
   La partita è quella classica (giocoregole.js, gioco.js): una modifica là vale anche qui. Di suo la stagione ha solo quello che sta in questo file: il mese, le dieci date, il viale con le dieci porte e le tre carte in palio.
   Una stagione è un mese: dieci date, ogni data è una partita intera, un po' più dura della prima (STAG). Perdi e riprovi la stessa data. A fine mese si riparte dalla prima.
   Dall'album si può portare una carta, come nella classica: qui anche quelle vinte nelle stagioni, le Platinum e le Fusioni.
   S.mo = 1 se si sta giocando la stagione, S.pa = la partita dell'altro modo, messa da parte. S.se = {m "2027-01", g la prossima data}. S.vs = le carte vinte. S.mz = il mazzo da 50 di chi giocava prima del 2 gennaio 2027: non si usa più, resta salvato */
window.DRPST = X => {
  "use strict";
  const { G, D, q, SC, B0, esc } = X,
    T = G.STAG,
    oggi = () => new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Rome" }),
    mese = () => oggi().slice(0, 7),
    nome = m => new Date(m + "-15T12:00").toLocaleDateString("it-IT", { month: "long" }),
    restano = () => {
      const [a, m, g] = oggi().split("-").map(Number);
      return new Date(a, m, 0).getDate() - g + 1;
    },
    se = () => {
      const S = X.S();
      if (!S.se || S.se.m !== mese()) S.se = { m: mese(), g: 1 };
      return S.se;
    };
  /* LE CARTE DELLA STAGIONE: S.vs = {mese: artista}, 0 = vinto e ancora da scegliere */
  const vinte = () => Object.values(X.S().vs || {}).filter(Boolean).map(a => "sta|" + a),
    attesa = () => Object.keys(X.S().vs || {}).find(m => !X.S().vs[m] && G.STAGIONI[m]) || "",
    premio = m => (G.STAGIONI[m] || []).map(a => "sta|" + a);
  let presa = "";
  /* IL PREMIO: le tre carte in fondo al viale, con tutte e dieci le porte accese. Una sta davanti, si tocca un'altra e passa avanti lei. v = si sceglie davvero */
  const trio = (m, v) => {
    const a = (X.S().vs || {})[m],
      L = a ? ["sta|" + a] : premio(m);
    presa = L[a ? 0 : 1] || L[0];
    return `<div class="sea pre"><div class="sea-w" aria-hidden="true"><canvas></canvas><canvas class="sea-l"></canvas><i></i><i></i></div><div class="sea-a"><h2>${v ? `Hai vinto ${nome(m)}` : a ? `La tua carta di ${nome(m)}` : `Vinci ${nome(m)}, una è tua`}</h2></div><div class="pre-c">${L.map(id => X.cartaH(id, 0, { at: `data-stella="${esc(id)}"` })).join("")}</div><div class="sea-b"><p class="pre-d"></p><button type="button" class="btn" ${v ? "data-tieni" : "data-via"}></button></div></div>`;
  };
  const davanti = E => {
    const C = [...E.querySelectorAll(".pre-c .gx-c")],
      k = C.findIndex(e => e.dataset.stella === presa);
    C.forEach((e, i) => {
      const d = C.length < 2 ? 0 : ((i - k + 1 + C.length) % C.length) - 1;
      e.dataset.po = d;
      e.setAttribute("aria-pressed", !d);
    });
    q(".pre-d", E).textContent = G.testo(G.mossa(presa, 0));
    q(".sea-b .btn", E).textContent = "tieni" in q(".sea-b .btn", E).dataset ? "Prendi " + G.artista(presa) : "Ok";
  };
  const lucePremio = E => {
    davanti(E);
    accendi(T.date + 1, 0, q(".sea-w", E), 1);
  };
  const scegli = () => {
    const m = attesa();
    if (!m) return X.titolo();
    X.scena("premio", trio(m, 1));
    lucePremio(SC);
    X.SU.fai("vinta");
  };
  /* le carte tra cui scegliere quella da portare: tutte quelle vinte nelle stagioni, una Platinum e una Fusione se le hai, e le altre del tuo album fino a tre */
  const mie = () => {
    const L = D.mieS().sort(() => Math.random() - 0.5),
      di = k => L.filter(id => id.startsWith(k + "|")),
      V = [...vinte(), ...di("pla").slice(0, 1), ...di("fus").slice(0, 1)];
    return [...V, ...L.filter(id => !/^(pla|fus|leg)\|/.test(id)).slice(0, Math.max(0, 3 - V.length))];
  };
  const scelta = st => `<div class="st-sc" role="group">${["Salita", "Stagione"].map((t, i) => `<button type="button" data-modo="${i}" aria-pressed="${i === st}">${t}</button>`).join("")}</div>`;
  /* L'INGRESSO (Luca, 1 gen 2027: "la season deve essere la cosa più figa del mondo"). Un luogo solo: il viale della città di casse sotto la pioggia, dieci porte d'acciaio grandi come palazzi, una per data, e in fondo il Silenzio.
     Le porte fatte restano verdi, quella di stasera batte in rosa, le altre sono spente. Immagini in gioco/season/ (pioggia/season.py e posa.py della cartella del progetto): la città, e per ogni porta la sola luce, in grigio, da colorare qui */
  const casa = p => {
    const s = se(),
      g = p ? p.st.g : Math.min(s.g, T.date),
      tutte = s.g > T.date && !p,
      vinta = (X.S().vs || {})[s.m],
      pr = premio(s.m),
      pronta = attesa();
    setTimeout(accendi, 0, Math.min(s.g, T.date + 1), g);
    return {
      fondo: '<canvas></canvas><canvas class="sea-l"></canvas>',
      testa: `<h1>${nome(s.m)}</h1><p>${tutte ? "Tutte e dieci fatte" : `Data ${g} di ${T.date}, ` + (restano() === 1 ? "ultimo giorno" : `ancora ${restano()} giorni`)}</p>`,
      premio: pr.length || pronta ? `<button type="button" class="sea-c${pronta ? " pronta" : ""}" ${pronta ? "data-scelgo" : `data-bando="${s.m}"`}><span>${(pronta ? premio(pronta) : vinta ? ["sta|" + vinta] : pr).map(id => X.cartaH(id, 0, { tag: "span" })).join("")}</span><b>${pronta ? "Scegli" : vinta ? "Tua" : "Premio"}</b></button>` : "<span></span>"
    };
  };
  const foto = {},
    prendi = n => (foto[n] = foto[n] || new Promise(f => { const i = new Image(); i.onload = () => f(i); i.onerror = () => f(null); i.src = `gioco/season/${n}.webp?v=2`; }));
  /* la luce di una porta: il grigio diventa trasparenza, il colore è uno solo. [r, g, b] e quanto è bianca al centro */
  const tinta = (im, [r, g, b], bi = 0.75) => {
    const c = document.createElement("canvas"),
      x = ((c.width = im.width), (c.height = im.height), c.getContext("2d", { willReadFrequently: true }));
    x.drawImage(im, 0, 0);
    const D = x.getImageData(0, 0, c.width, c.height),
      d = D.data;
    for (let i = 0; i < d.length; i += 4) {
      const a = d[i] / 255,
        w = a * a * a * bi;
      d[i] = r + (255 - r) * w;
      d[i + 1] = g + (255 - g) * w;
      d[i + 2] = b + (255 - b) * w;
      d[i + 3] = Math.min(255, a * 290);
    }
    x.putImageData(D, 0, 0);
    return c;
  };
  const accendi = async (fatte, ora, W = q(".sea-w", SC), festa) => {
    if (!W) return;
    const [A, B] = W.querySelectorAll("canvas"),
      v = innerWidth > innerHeight ? "pc" : "tel",
      base = await prendi(v);
    if (!base || !W.isConnected) return;
    for (const c of [A, B]) (c.width = base.width), (c.height = base.height);
    const a = A.getContext("2d"),
      b = B.getContext("2d");
    a.drawImage(base, 0, 0);
    W.classList.add("su");
    const luci = await Promise.all(Array.from({ length: Math.min(T.date, Math.max(fatte - 1, ora)) }, (_, i) => prendi(v + "-" + i)));
    if (!W.isConnected) return;
    a.globalCompositeOperation = "lighter";
    a.globalAlpha = festa ? 0.4 : Math.min(0.26, 1.8 / fatte);
    luci.forEach((im, i) => im && i + 1 < fatte && i + 1 !== ora && a.drawImage(tinta(im, festa ? [[255, 176, 60], [255, 60, 160], [140, 90, 255], [60, 170, 255]][i % 4] : [20, 226, 112], 0.1), 0, 0, A.width, A.height));
    if (luci[ora - 1]) {
      a.globalAlpha = 1;
      a.drawImage(tinta(luci[ora - 1], [255, 24, 128], 0.12), 0, 0, A.width, A.height);
      b.globalAlpha = 0.6;
      b.drawImage(tinta(luci[ora - 1], [255, 50, 150], 0.5), 0, 0, B.width, B.height);
    }
    W.classList.add("ac");
  };
  /* si parte: si passa attraverso la porta */
  const entra = () =>
    new Promise(f => {
      const E = q(".sea", SC);
      if (!E || matchMedia("(prefers-reduced-motion: reduce)").matches) return f();
      E.classList.add("via");
      X.SU.fai("su");
      setTimeout(f, 820);
    });
  return {
    scelta,
    casa,
    mie,
    entra,
    attesa,
    scegli,
    /* data fatta: si passa alla prossima. Solo nella stagione in cui è cominciata */
    fatta: p => {
      const s = se();
      if (p.ok && p.st.m === s.m && p.st.g === s.g) s.g++;
      /* vinta la decima: il mese è tuo. Vale anche se il mese è finito mentre giocavi */
      const S = X.S();
      if (p.ok && p.st.g >= T.date && !(p.st.m in (S.vs ||= {}))) S.vs[p.st.m] = 0;
    },
    parti: (chi, tutte, seme, porta) => G.stagione(chi, tutte, seme, porta, Math.min(se().g, T.date), se().m),
    /* i tocchi che sono della stagione: true = ci ha pensato lei */
    tocca: async (b, d) => {
      const S = X.S();
      if (d.modo) {
        if (+d.modo !== (S.mo || 0)) {
          [S.p, S.pa] = [S.pa || null, S.p || null];
          S.mo = +d.modo;
          X.salva();
        }
        X.titolo();
      } else if ("scelgo" in d) scegli();
      else if (d.bando) {
        X.foglio(trio(d.bando), "pieno");
        lucePremio(q(".pre", B0));
      } else if (d.stella) {
        presa = d.stella;
        davanti(b.closest(".pre"));
        X.SU.fai("presa", 2);
      } else if ("tieni" in d) {
        const m = attesa(),
          e = presa && q('.pre-c [data-po="0"]', SC);
        if (!m || !e) return true;
        S.vs[m] = G.artista(presa);
        X.salva();
        b.disabled = true;
        const r = e.getBoundingClientRect(),
          p = [r.left + r.width / 2, r.top + r.height * 0.4];
        ["#f5b23a", "#ff3f9d", "#38b8ff", "#21e27c"].forEach((c, i) => setTimeout(() => X.schizza(p, c, 26, 1.7), i * 110));
        X.SU.fai("su");
        SC.querySelectorAll('.pre-c :not([data-po="0"])').forEach(x => x.classList.contains("gx-c") && X.muovi(x, [{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: "forwards" }));
        X.muovi(e, [{ transform: "none" }, { transform: "scale(1.16) rotate(-3deg)" }, { transform: "scale(1.06)" }], { duration: 700, fill: "forwards" });
        setTimeout(() => X.titolo(), 1300);
      } else return false;
      return true;
    }
  };
};
