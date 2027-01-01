/* DROP THE SILENCE: la scena del gioco (regole in giocoregole.js, stile in gioco.css, disegni in gioco/). Si scarica solo quando si apre #gioco.
   Le carte sono quelle vere dell'app, disegnate da app.js (DRPGIO.faccia): chi chiede di uscire sparisce anche da qui.
   Nessuno colpisce mai un artista: la carta diventa vernice, è la vernice che colpisce.
   Si gioca toccando la carta e poi il nemico, oppure trascinandola. Il dito non aspetta mai le animazioni: il conto è già fatto, la scena lo racconta. */
(() => {
  "use strict";
  const G = window.DRPGR,
    D = window.DRPGIO,
    /* il conteggio anonimo delle partite (giococonta.js). La stagione ha regole sue: non entra nei numeri della salita */
    CO = Object.fromEntries(Object.entries(window.DRPCONTA).map(([k, f]) => [k, (...x) => (k !== "vecchie" && S.p && S.p.st ? undefined : f(...x))])),
    esc = D.esc,
    piano = matchMedia("(prefers-reduced-motion:reduce)"),
    B0 = document.createElement("div");
  B0.id = "gio";
  B0.hidden = true;
  B0.innerHTML = '<div class="gx-bg" aria-hidden="true"><i></i><i></i></div><div class="gx-top"></div><div class="gx-sc"></div><canvas class="gx-ve" aria-hidden="true"></canvas><b class="gx-rec">REC</b><div class="gx-fo" hidden></div>';
  document.body.append(B0);
  const q = (s, e = B0) => e.querySelector(s),
    TOP = q(".gx-top"),
    SC = q(".gx-sc"),
    BG = q(".gx-bg"),
    FO = q(".gx-fo");
  let S = D.leggi(), // {p partita in corso, v vinte, g giocate, m piano più alto, zi suoni spenti, tu prima battaglia già spiegata, t quando}
    tutte = [],
    B = null, // la battaglia
    sel = 0,
    ferma = false,
    aperto = false;
  /* IL TELEFONO È TUTTO DEL GIOCO: chi anima la Home (vernici, banner, tasti) chiede un fotogramma dopo l'altro anche se non si vede. Finché si gioca le sue richieste restano in attesa, e ripartono all'uscita. Il gioco usa raf, quello vero */
  const raf = window.requestAnimationFrame.bind(window),
    caf = window.cancelAnimationFrame.bind(window);
  let attesa = null,
    nAt = 0;
  const addormenta = si => {
    if (si && !attesa) {
      attesa = new Map();
      window.requestAnimationFrame = f => (attesa.set(--nAt, f), nAt);
      window.cancelAnimationFrame = n => (n < 0 ? attesa && attesa.delete(n) : caf(n));
    } else if (!si && attesa) {
      const L = [...attesa.values()];
      attesa = null;
      window.requestAnimationFrame = raf;
      window.cancelAnimationFrame = n => n > 0 && caf(n);
      L.forEach(f => raf(f));
    }
  };
  const P = () => S.p,
    salva = () => {
      S.t = Date.now();
      D.salva(S);
    },
    dormi = ms => new Promise(f => setTimeout(f, piano.matches ? Math.min(ms, 60) : ms));

  /* ---------- segni ---------- */
  /* piccoli oggetti di vernice in 3D (gioco/segni/, rifatti da segni.py): colpo, scudo, Hype, Colata... Sfondo di un svg vuoto, così ogni misura del foglio di stile resta quella */
  const SEGNO = { d: "canto", togli: "d", x: "r", sp: "d", bm: "b", Ph: "h", Ps: "s", Pp: "p", Pb: "b" },
    segno = (n, c = "") => `<svg class="${c}" viewBox="0 0 24 24" aria-hidden="true" style="background:url(gioco/segni/${n}.webp?v=1) 50%/contain no-repeat"></svg>`;
  const ico = (k, c = "") => segno(SEGNO[k] || k, `i-${k} ${c}`),
    GOC = "M12 1.500c3.900 4.900 7.700 9 7.700 13.500a7.700 7.700 0 0 1-15.400 0C4.300 10.500 8.100 6.400 12 1.500z";
  const TINTA = { gold: "#f5b23a", trap: "#d5dde6", punk: "#ff3f9d", lava: "#38b8ff", cur: "#21e27c", fus: "#ffffff", leg: "#ffe9b0", pla: "#bfe9ff", sta: "#a77bff", sil: "#050607" };
  const OCCHI = "M-23-11Q-16-14-4-14L15-15Q25-15 24-6Q22 6 14 11Q-2 18-15 12Q-25 5-23-11z",
    OCCHIA = "M-24-1C-21-13-9-19 4-18C16-17 24-12 33-9C28-4 26 0 24 4C19 13 10 17 0 17C-14 17-24 10-24-1z";
  const figura = c =>
    c === "skizzo"
      ? '<span class="gx-fi"><img src="skizzo/intero.webp?v=1" alt=""></span>'
      : `<span class="gx-fi"><img src="goccia/${c === "droppina" ? "droppina.webp?v=1" : "felpa-verde.webp?v=96"}" alt=""><svg viewBox="0 0 460 552" aria-hidden="true"><g transform="translate(${c === "droppina" ? 187 : 186} 280) scale(-1 1)"><path d="${c === "droppina" ? OCCHIA : OCCHI}"/></g><g transform="translate(273 280)"><path d="${c === "droppina" ? OCCHIA : OCCHI}"/></g></svg></span>`;

  /* ---------- la carta ---------- */
  /* i numeri sono quelli veri: se hai Hype o sei Stonato la carta lo sa già */
  const vera = (m, n) => (B && !B.fine ? { ...m, e: m.e.map(([o, q, t]) => (o[0] === "d" ? [o, G.colpo(q, B.io, n), t] : [o, q, t])) } : m);
  const effetti = m => {
    const v = vera(m),
      /* la Platinum scrive anche cosa aggiunge a ogni altra carta: "Ogni Trap, 4 note" */
      og = m.og && vera({ e: m.og.e });
    return m.k === "sil" ? "<i>Non si gioca</i>" : righe(v.e, m.e) + (og ? `<span class="e-og"><em>${m.og.n}</em>${og.e.map(([o, n]) => `<b>${ico(o[0])}${"bp".includes(o[0]) ? "+" : ""}${n}</b>`).join("")}</span>` : "") + (m.fu ? `<span class="e-og e-fu"><em>${m.di.n}</em><b>${ico(m.di.i)}</b></span>` : "") + (m.cr ? `<span class="e-og e-cr"><em>Ogni volta</em><b>${ico(m.e[0][0][0])}+${m.cr}</b></span>` : "");
  };
  const righe = (E, E0) =>
        E
          .map(([o, n, t], j) => {
            const s = o.length > 1 && o[1] === "a" ? o[0] : o,
              k = o[0] === "P" ? o[1] : s,
              d = n - E0[j][1],
              uno = n === 1;
            /* scritto come si dice: "+1 carta, ogni turno" (Luca, 31 dic 2026: "banalmente fai 1 più una carta") */
            const F = { d: uno ? "nota" : "note", s: "scudo", h: "Hype", k: "Colata", w: "Stonato", v: "Scoperto", p: uno ? "carta" : "carte", b: uno ? "battito" : "battiti", x: "vita", r: "vita" }[k];
            return `<span class="e-${s}${d > 0 ? " su" : d < 0 ? " giu" : ""}">${ico(s)}${"wv".includes(k) ? "" : `<b${t && n > 9 ? ' class="st"' : ""}>${o === "x" ? "-" : "hpbr".includes(k) || (o[0] === "P" && k === "s") ? "+" : ""}${n}${t ? "×" + t : ""}</b>`}<em>${F}${"wv".includes(k) ? `<u>${o.length > 1 ? "tutti, " : ""}${n} ${uno ? "turno" : "turni"}</u>` : o.length > 1 && o[1] === "a" ? "<u>a tutti</u>" : o[0] === "P" ? "<u>ogni turno</u>" : ""}</em></span>`;
          })
          .join("");
  const cartaH = (id, su = 0, x = {}) => {
    const m = G.mossa(id, su),
      c = x.c ?? m.c;
    return `<${x.tag || "button type=button"} class="gx-c c-${m.k}${su & 1 ? " pot" : ""}${x.cl ? " " + x.cl : ""}" ${x.at || ""} aria-label="${esc(D.nome(id))}, costa ${Math.max(0, c)}. ${esc(G.testo(vera(m)))}"><span class="gx-fa">${m.k === "sil" ? '<span class="gx-sil"><img src="gioco/silenzio.webp?v=2" alt=""><b>SILENZIO</b></span>' : D.faccia(id)}</span><span class="gx-ef">${effetti(m)}</span><i class="gx-lv" aria-hidden="true"></i>${m.c >= 0 ? `<span class="gx-co${c < m.c ? " meno" : c > m.c ? " piu" : ""}">${segno("batt")}<b>${c}</b></span>` : ""}${su & 1 ? '<span class="gx-pi" aria-hidden="true">+</span>' : ""}</${(x.tag || "button").split(" ")[0]}>`;
  };

  /* sotto alla carta, cosa fa, a parole e subito */
  const conTesto = (id, su, at) => `<div class="gx-ca2">${cartaH(id, su, { at: at || "tabindex=-1", tag: at ? "" : "div" })}<${at ? `button type="button" tabindex="-1" ${at}` : "p"} class="gx-tx">${G.testo(G.mossa(id, su))}</${at ? "button" : "p"}></div>`;
  /* le parole nostre che compaiono in quelle carte, una riga a testa */
  const parole = K => `<ul class="gx-pa2">${K.map(k => `<li>${ico(k)}<span><b>${G.PAROLE[k][0]}.</b> ${G.PAROLE[k][1]}</span></li>`).join("")}</ul>`,
    paroleDi = L => {
      const K = [...new Set(L.flatMap(([id, su]) => G.termini(G.mossa(id, su))))];
      return K.length ? parole(K) : "";
    };

  /* ---------- la vernice ---------- */
  /* tutto in giocovernice.js */
  const VER = window.DRPVE(q(".gx-ve"), raf, piano),
    { schizza, lancia, onda } = VER,
    misura = VER.misura;
  let tR = 0;
  addEventListener("resize", () => {
    clearTimeout(tR);
    tR = setTimeout(() => aperto && (misura(), terra()), 120);
  });
  const centro = (e, su = 0.5) => {
    const r = e.getBoundingClientRect();
    return [r.left + r.width / 2, r.top + r.height * su];
  };
  /* IL PALCO SI DIPINGE: parte spento, e ogni colpo ci lascia il colore di quella carta. Le macchie si posano su una tela ferma dietro a chi combatte: disegnate una volta, non costano più niente */
  let MAC = null;
  const terra = () => {
    const c = q(".gx-mac"),
      g = B && q(".gx-ga");
    if (!c || !g || piano.matches) return VER.suolo(0);
    const r = SC.getBoundingClientRect(),
      y = g.getBoundingClientRect().bottom - 66,
      z = Math.min(1.5, devicePixelRatio || 1);
    if (!MAC || MAC.c !== c || MAC.w !== r.width) {
      c.width = r.width * z;
      c.height = r.height * z;
      MAC = { c, x: c.getContext("2d"), w: r.width };
      MAC.x.scale(z, z);
    }
    Object.assign(MAC, { l: r.left, t: r.top, y });
    /* sotto ai piedi la vernice si spegne: lì si leggono le scritte e i contatori (Luca, 1 gen 2027, dalla foto: non si leggevano) */
    MAC.giu = q(".gx-di").getBoundingClientRect().top;
    VER.suolo(y, (X, Y, R, k) => macchia(X, Y, R, k, 0.36));
  };
  /* piatta = quanto è schiacciata: a terra 0.36, sulla parete 1 */
  const macchia = (X, Y, R, k, piatta) => {
    if (!MAC || typeof k !== "string") return; // chi si è sciolto è nero: non sporca
    const x = MAC.x,
      t = VER.timbro(k, Math.floor(Math.random() * 4));
    x.save();
    x.translate(X - MAC.l, Y - MAC.t);
    x.scale(1, piatta);
    x.rotate(Math.random() * 6.28);
    x.globalAlpha = (piatta < 1 ? 0.8 : 0.5) * (Y + R * piatta > MAC.giu ? 0.14 : 1);
    x.drawImage(t, -R * 2, -R * 2, R * 4, R * 4);
    x.restore();
  };
  const muovi = (e, k, o) => e && !piano.matches && e.animate(k, { duration: 300, easing: "cubic-bezier(.2,.8,.3,1)", ...o });
  const accende = (c, k = 0.5) => {
    const e = q(".gx-la");
    if (!e || piano.matches) return;
    /* un lampo non è mai bianco: chi è chiaro (Trap, Leggendarie, il Silenzio) accende il palco di un acciaio scuro */
    const [r, g, b] = c.length === 7 ? [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)) : [255, 255, 255];
    e.style.setProperty("--l", c === "#050607" ? "#ff2447" : Math.min(r, g, b) > 150 ? "#3d5570" : c);
    muovi(e, [{ opacity: k }, { opacity: 0 }], { duration: 420, easing: "ease-out" });
  };
  /* la camera: un colpo di zoom verso chi lo prende, e il fondo si muove meno di chi sta davanti */
  const forte = (f = 1, v = -1) => {
    const o = { duration: 380 + f * 120, easing: "cubic-bezier(.15,.8,.3,1)" },
      k = (z, x) => `scale(${1 + z * f}) translate(${x * v * f}%,${(x / 3) * f}%)`;
    muovi(q(".gx-ar"), [{ transform: "none" }, { transform: k(0.07, 2.2), offset: 0.12 }, { transform: k(0.05, -1.2), offset: 0.26 }, { transform: k(0.045, 0.7), offset: 0.42 }, { transform: "none" }], o);
    muovi(BG, [{ transform: "none" }, { transform: k(0.035, 1), offset: 0.12 }, { transform: k(0.025, -0.5), offset: 0.28 }, { transform: "none" }], o);
  };
  const numero = (e, t, cl) => {
    if (!e) return;
    const n = document.createElement("b"),
      [x, y] = centro(e, 0.35);
    n.className = "gx-nu " + cl;
    n.textContent = t;
    n.style.left = x + (Math.random() - 0.5) * 34 + "px";
    n.style.top = y + "px";
    B0.append(n);
    n.style.setProperty("--dv", (Math.random() - 0.5) * 60 + "px");
    setTimeout(() => n.remove(), 900);
  };

  /* ---------- i suoni ---------- */
  /* musica e suoni stanno in giocosuoni.js. Si spengono dal tasto in alto (S.zi, va nell'account col resto) */
  const SU = window.DRPSU(() => !!S.zi);
  /* Safari sblocca l'audio solo a dito alzato, gli altri già quando si appoggia */
  ["pointerdown", "touchend", "click"].forEach(t => B0.addEventListener(t, SU.sveglia, true));
  /* A TEMPO: quanto manca alla riga giusta della musica, da min in poi. La carta risponde subito al dito; è l'impatto che aspetta la riga, mentre la vernice vola. Senza musica vale min */
  const riga = (min, g = 0) => (piano.matches ? min : SU.griglia(min, g) ?? min),
    sulTempo = (min, g) => dormi(riga(min, g));
  /* chi balla, balla col brano: ogni movimento riparte dalla battuta */
  const balla = () => {
    const f = SU.fase();
    if (f === null || piano.matches) return;
    SC.querySelectorAll(".gx-fi, .gx-cr img, .gx-in, .gx-hy, .gx-ba b, .gx-spa b").forEach(e =>
      e.getAnimations().forEach(a => {
        if (!a.animationName) return;
        const d = a.effect.getTiming().duration;
        a.currentTime = d * 4 + (f % d);
      })
    );
  };
  /* il maxischermo (giocoschermo.js) è SPENTO: Luca, 1 gen 2027, sul tasto play accanto a "Fine turno": "completamente inutile". Niente lo accende più, il codice resta se lo rivuole.
     Mai da solo ("leva queste pubblicità"): YouTube ci mette le sue, e toglierle dal suo player non si può */
  const MAX = window.DRPMAX(B0, SU, { casa: D.casa, pezzo: id => (S.zi ? null : ((p, k) => p && { ...p, c: TINTA[k] })(D.pezzo(id), id.split("|")[0])) });
  /* la partita in video, solo da computer (giocovideo.js) */
  const RIP = window.DRPRIP(B0, SU, () => {
    RIP.acceso() && MAX.spegni();
    B0.classList.toggle("ripresa", RIP.acceso());
    if (!aperto) return;
    alto();
    if (B && B0.dataset.s === "lotta") mano();
  });
  const VOCE = { 1: '<path d="M3 9h4l5-4.500v15L7 15H3z"/><path d="M15 8.500c2 1.800 2 5.200 0 7M17.600 6c3.400 3.200 3.400 8.800 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>', 0: '<path d="M3 9h4l5-4.500v15L7 15H3z"/><path d="M15.500 9.500l5 5m0-5l-5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' };

  /* ---------- in alto ---------- */
  const alto = () => {
    const p = P();
    const dove = B0.dataset.s;
    scrivi(TOP, `<a class="hbtn" href="#home">← Home</a>${
      p && p.fase !== "fine" && dove !== "titolo"
        ? `<span class="gx-vi" >${ico("r")}<b></b></span><span class="gx-pn">${p.boss && p.fase !== "mappa" ? "Finale" : "Piano " + (p.qui && p.fase !== "mappa" ? p.qui[0] + 1 : Math.min(G.PIANI, p.f) || "terra")}</span><span class="gx-gd">${p.gad.map(g => `<button type="button" data-gad="${g}" aria-label="${esc(G.GADGET[g].n + ": " + G.GADGET[g].d)}"><img src="${G.GADGET[g].i}" alt=""></button>`).join("")}</span><button type="button" class="hbtn gx-mz" data-mazzo aria-label="Il tuo mazzo, ${p.mazzo.length} carte">${ico("p")}${p.mazzo.length}</button>`
        : ""
    }${RIP.puo ? `<button type="button" class="hbtn gx-vo gx-rb" data-ripresa aria-label="${RIP.acceso() ? "Ferma la registrazione" : "Registra la partita in video"}">${RIP.acceso() ? `<i></i>Ferma <b>${RIP.tempo()}</b>` : "<i></i>Registra"}</button>` : ""}<button type="button" class="hbtn gx-vo gx-ai" data-come aria-label="Come si gioca">?</button><button type="button" class="hbtn gx-vo" data-voce aria-pressed="${!S.zi}" aria-label="Suoni"><svg viewBox="0 0 24 24" aria-hidden="true">${VOCE[S.zi ? 0 : 1]}</svg></button>`);
    const v = q(".gx-vi b", TOP);
    if (v) {
      v.textContent = B ? Math.max(0, B.io.vita) : p.vita;
      v.parentNode.setAttribute("aria-label", `Vita ${v.textContent} su ${p.max}`);
    }
  };
  /* la storia d'amore (giocoamore.js): riga arriva dopo, per questo passa da una funzione */
  const AM = window.DRPAM({ q, figura, muovi, schizza, onda, centro, SU, riga: (...a) => riga(...a), B0, piano, P });
  /* che musica fa una scena: Mi maggiore dove è tranquillo, Do diesis minore in battaglia e quando l'acqua è quasi in cima */
  const letto = s => {
    const p = P();
    if (s === "lotta") SU.musica(p.tipo === "boss" ? "boss" : "lotta", 19000, AM.atto(p));
    else if (s !== "fine" && s !== "strappo") SU.musica(p && s !== "titolo" && pieno25(p) >= 0.8 ? "marea" : "mappa", s === "titolo" || s === "mappa" ? 19000 : 1500);
  };
  const scena = (s, h) => {
    B0.dataset.s = s;
    if (s !== "lotta") delete B0.dataset.fa;
    B0.dataset.at = s === "lotta" ? AM.atto(P()) : 0;
    B0.dataset.p = s === "lotta" ? (P().tipo === "boss" ? "vetta" : P().f > 5 ? "loggia" : "") : s === "fine" ? (P().ok ? "vinta" : "vetta") : "";
    MAX.spegni();
    VER.mira(null);
    B0.classList.remove("loro");
    if (s !== "lotta") VER.suolo(0), (MAC = null);
    letto(s);
    SC.innerHTML = h;
    SC.scrollTop = 0;
    mare(s);
    alto();
    muovi(SC, [{ opacity: 0 }, { opacity: 1 }], { duration: 260 });
  };
  /* ---------- il tempo: venticinque minuti d'acqua (giocoacqua.js) ---------- */
  /* p.te = millisecondi giocati. Il conto va solo col gioco aperto davanti: chiamata, schermo spento, titolo e app chiusa lo fermano. Il tempo passato dentro a una battaglia si scrive a parte ("jerks-gite"), così chiudere non lo riavvolge */
  const AQ = window.DRPAQ({ piano }),
    VEL = () => window.DRPACQUA || 1; // solo nella partita di prova: l'acqua veloce
  let oraT = 0,
    gocT = 0,
    scrT = 0,
    affoga = false;
  const inGioco = () => aperto && !document.hidden && P() && !["fine", undefined].includes(P().fase) && ["mappa", "lotta", "premio", "backstage", "incontro"].includes(B0.dataset.s),
    pieno25 = p => Math.min(1, (p.te || 0) / G.TEMPO),
    mare = s => {
      const p = P(),
        M = q(".ma-mare", SC);
      AQ.el.classList.remove("sopra");
      AQ.el.hidden = !p || (s === "fine" ? !p.an : !["mappa", "lotta", "premio", "backstage", "incontro"].includes(s));
      if (M) {
        M.style.height = SC.clientHeight + "px";
        M.parentNode.style.bottom = M.closest(".gx-ma").getBoundingClientRect().bottom - SC.getBoundingClientRect().top + SC.scrollTop - SC.scrollHeight + "px"; // fino in fondo, sotto alla legenda
      }
      M ? M.append(AQ.el) : BG.after(AQ.el);
      if (!p || AQ.el.hidden) return SU.sotto(0);
      AQ.livello(s === "fine" ? 1.12 : pieno25(p), 0);
      segni(p);
    },
    /* negli ultimi cinque minuti cade più fitta e la musica va sott'acqua; nell'ultimo ancora di più */
    segni = p => {
      const v = pieno25(p);
      if (v >= 0.8 && !p.an && !AQ.el.classList.contains("poco") && B0.dataset.s !== "lotta") letto(B0.dataset.s);
      AQ.el.classList.toggle("poco", v >= 0.8 && !p.an);
      AQ.el.classList.toggle("pochissimo", v >= 0.96 && !p.an);
      SU.sotto(p.an ? 0.8 : Math.max(0, (v - 0.8) / 0.2));
    },
    scriviT = p => {
      try {
        localStorage.setItem("jerks-gite", JSON.stringify([p.tid, Math.round(p.te)]));
      } catch (_) {}
    },
    leggiT = p => {
      try {
        const [id, t] = JSON.parse(localStorage.getItem("jerks-gite") || "[]");
        if (p && p.tid && id === p.tid) p.te = Math.max(p.te || 0, t || 0);
      } catch (_) {}
    };
  setInterval(() => {
    const t = performance.now(),
      d = Math.min(1500, t - oraT);
    oraT = t;
    if (!inGioco() || affoga) return;
    const p = P();
    if (!p.tid) (p.tid = Date.now().toString(36)), salva(); // subito nella partita salvata: è da qui che si ritrova il suo tempo
    p.te = (p.te || 0) + d * VEL();
    const v = pieno25(p);
    if (t - scrT > 5000) (scrT = t), scriviT(p);
    /* una battaglia già vinta o persa finisce prima lei */
    if (v >= 1 && !(B && B.fine) && !B0.classList.contains("cambio")) return annega();
    if (t - gocT > (v < 0.8 ? 6000 : v < 0.96 ? 2400 : 900) / Math.min(8, VEL())) {
      gocT = t;
      AQ.goccia(v);
      segni(p);
    }
  }, 250);
  document.addEventListener("visibilitychange", () => document.hidden && P() && P().te && scriviT(P()));
  addEventListener("pagehide", () => P() && P().te && scriviT(P()));
  const annega = async () => {
    const p = P();
    affoga = true;
    ferma = true;
    MAX.spegni();
    if (B) segnaB(B);
    rec("Ep");
    fissa();
    if (!p.st) S.g = (S.g || 0) + 1;
    p.fase = "fine";
    p.ok = 0;
    p.an = 1;
    p.te = G.TEMPO;
    if (p.st) ST.fatta(p);
    segnaP(p, "p");
    B = null;
    foChiudi = null;
    viaFoglio();
    salva();
    B0.classList.add("cambio");
    SU.fai("giu");
    SU.sotto(1);
    /* dalla mappa l'acqua torna davanti a tutta la scena */
    BG.after(AQ.el);
    AQ.livello(0.97, 0);
    AQ.el.offsetHeight;
    AQ.sale(1100);
    await new Promise(f => setTimeout(f, piano.matches ? 60 : 1500));
    affoga = false;
    B0.classList.remove("cambio");
    if (aperto && P() === p) finale();
  };
  /* il fascio di un faro, disegnato una volta: la scheda grafica poi lo gira e basta */
  const faro = (c => {
    const t = document.createElement("canvas"),
      x = t.getContext("2d");
    t.width = 96;
    t.height = 192;
    for (let y = 0; y < 192; y += 2) {
      const l = 3 + y * 0.235,
        g = x.createLinearGradient(48 - l, 0, 48 + l, 0),
        a = (1 - y / 192) ** 1.5;
      [[0, 0], [0.3, 0.45], [0.5, 1], [0.7, 0.45], [1, 0]].forEach(([k, v]) => g.addColorStop(k, `rgba(${c},${v * a})`));
      x.fillStyle = g;
      x.fillRect(48 - l, y, l * 2, 2);
    }
    return `url(${t.toDataURL()})`;
  });
  BG.style.setProperty("--fb", faro("255,255,255"));
  BG.style.setProperty("--fr", faro("255,36,71"));
  /* si cambia scena dietro a una colata di vernice. Mentre copre non si tocca niente */
  const passaggio = (f, d) => {
    if (VER.coperto()) return void f();
    MAX.spegni();
    SU.fai("colata");
    B0.classList.add("cambio");
    /* SEMPRE NERO (Luca, 1 gen 2027: "mai fare transizioni in bianco, tienila in nero"): il colore di chi gioca resta solo sul bordo, e mai chiaro */
    VER.sipario("#050607", d || { droppino: "#18c76c", droppina: "#f4b41c", skizzo: "#21a866" }[P() && P().chi] || "#18c76c", () => {
      B0.classList.remove("cambio");
      aperto && f();
    });
  };
  /* foglio sopra a tutto: mazzo, spiegazioni, scelta di una carta */
  let foChiudi = null;
  const foglio = (h, cl = "") => {
    MAX.spegni(); // mai niente sopra a un player che suona
    FO.className = "gx-fo " + cl;
    FO.innerHTML = `<div>${h}</div>`;
    FO.hidden = false;
    FO.scrollTop = 0;
  };
  const viaFoglio = () => {
    FO.hidden = true;
    FO.innerHTML = "";
    const f = foChiudi;
    foChiudi = null;
    f && f();
  };
  const griglia = (L, at) => `<div class="gx-gr">${L.map(([id, su], i) => conTesto(id, su, at && `data-${at}="${i}"`)).join("")}</div>`;
  const vediMazzo = () => foglio(`<h2>Il tuo mazzo</h2>${griglia(P().st ? [...P().mazzo].sort((a, b) => b[1] - a[1]) : P().mazzo)}${paroleDi(P().mazzo)}<button type="button" class="btn k" data-via>Chiudi</button>`);
  /* COME SI GIOCA, sempre a un tocco dal "?" in alto */
  const come = () => {
    const p = P(),
      gad = p && p.fase !== "fine" ? p.gad : [],
      riga = (k, b, t) => `<li>${k}<span><b>${b}</b> ${t}</span></li>`;
    foglio(
      `<h2>Come si gioca</h2><ul class="gx-pa2">${[
        ["b", "Hai 3 battiti a turno.", "La goccia verde sulla carta dice quanti ne costa."],
        ["p", "Tocca una carta e leggi cosa canta.", "Poi tocca il nemico a cui cantarla. Quando è pieno di musica se ne va. Se non è per lui, tocca ancora la carta."],
        ["togli", "Guarda sopra al nemico.", "Lì c'è cosa sta per farti. Toccalo per leggerlo a parole."],
        ["s", "Poi tocca Fine turno.", p && p.st ? "Tocca a lui. Le carte che non hai giocato restano, e ne peschi fino a riempire la mano." : "Tocca a lui. Le carte rimaste si scartano e ne peschi 5 nuove."],
        ...(p && p.st ? [["d", "Canta a tempo.", "Il cerchio verde si stringe sul nemico. Tocca quando si chiude: arriva un quarto di note in più, metà se è perfetto."], ["s", "Tieni il tempo.", "Quando tocca a lui, il cerchio rosa si stringe su di te: perdi un quarto di vita in meno, metà se è perfetto. Ogni nemico ha il suo ritmo."], ["h", "Sgancia il Drop.", "Si carica con le carte e con i cerchi presi a tempo, e resta carico da una battaglia all'altra."]] : []),
        p && p.st ? ["h", "Vinci e alza una delle tue.", "Diventa più forte fino in cima, e da lì in poi esce per prima."] : ["h", "Vinci e scegli una carta.", "Più gocce ha sotto al nome, più è forte. Il mazzo resta tuo fino in cima."],
        ...(p && p.st ? [] : [["b", "Attiva DROP.", "Gioca le carte a tempo, quando la goccia pulsa: il canale d'acqua sul lato si riempie. Quando è pieno attivalo: parte un raggio da 80 note, e per 10 secondi ogni carta costa un battito in meno."]]),
        ["lava", "Hai 25 minuti.", "L'acqua sale una goccia alla volta: quando è piena hai perso. Se esci dal gioco si ferma."],
        ["r", "La vita non torna da sola.", "La recuperi nel Backstage. In cima, al decimo piano, c'è il Silenzio."]
      ]
        .map(([k, b, t]) => riga(ico(k), b, t))
        .join("")}</ul><h2>I segni</h2>${parole(Object.keys(G.PAROLE))}${
        gad.length ? `<h2>I tuoi gadget</h2><ul class="gx-pa2">${gad.map(g => riga(`<img src="${G.GADGET[g].i}" alt="">`, G.GADGET[g].n + ".", G.GADGET[g].d)).join("")}</ul>` : ""
      }${regOn() ? '<button type="button" class="btn k" data-smetti>Smetti di registrare</button>' : ""}<div class="gx-bt"><button type="button" class="btn k gx-sv" data-voce>${S.zi ? "Accendi i suoni" : "Spegni i suoni"}</button><button type="button" class="btn" data-via>Ho capito</button></div>`,
      "come"
    );
  };
  /* scegli una carta del mazzo per potenziarla o darla in cambio */
  const scegliCarta = (titolo, f, filtro = () => true) =>
    new Promise(ok => {
      const L = P()
        .mazzo.map((c, i) => [c, i])
        .filter(([c]) => filtro(c));
      foglio(`<h2>${titolo}</h2>${griglia(L.map(([c]) => (f === "su" ? [c[0], 1] : c)), "sc")}<button type="button" class="btn k" data-via>Torna indietro</button>`);
      foChiudi = () => ok(-1);
      FO.onclick = e => {
        const b = e.target.closest("[data-sc]");
        if (!b) return;
        FO.onclick = null;
        foChiudi = null;
        viaFoglio();
        ok(L[+b.dataset.sc][1]);
      };
    });

  /* ---------- titolo ---------- */
  let dov = 0,
    chi = "droppino",
    porta = "",
    mie = [];
  /* chi gioca lo sa prima di cominciare */
  const cartello = () => (regOn() ? `<div class="gx-rtx"><b>Questa partita si registra</b><span>Solo le mosse e i tempi. Niente schermo, niente audio.</span>${D.ospite() ? '<button type="button" class="btn" data-entra>Entra, così arriva da sola</button>' : ""}</div>` : "");
  const titolo = () => {
    B = null;
    const p = P(),
      vivo = p && p.fase !== "fine";
    if (S.mo && D.stag()) return scena("titolo", ST.casa(vivo ? p : null));
    if (!mie.length) mie = D.mie().filter(id => !id.startsWith("leg")).sort(() => Math.random() - 0.5).slice(0, 3);
    /* UN LUOGO SOLO (Luca, 1 gen 2027: "un bel tasto dove c'è scritto gioca", "un po' più di amalgama nel menu"): la strada della città, il Silenzio in fondo, chi canta sull'asfalto bagnato. Stesse posizioni della Stagione (giocostagione.js, casa): cambiando modo cambia solo la luce */
    const gold = tutte.find(id => id.startsWith("gold|")),
      vt = S.v ? `Silenzio riempito ${S.v === 1 ? "una volta" : S.v + " volte"}` : S.vo ? `Voto più alto: ${S.vo}` : S.m ? `Record: piano ${S.m}` : "";
    scena(
      "titolo",
      `<div class="sea sal"><div class="sea-w" aria-hidden="true"><img class="sal-si" src="gioco/silenzio.webp?v=1" alt=""><i></i><i></i></div>
      <div class="sea-a">${D.stag() ? ST.scelta(0) : ""}<h1><img src="gioco/titolo-m.webp?v=1" alt="Drop the silence"></h1>${vt ? `<p>${vt}</p>` : ""}</div>
      <div class="sea-b">${cartello()}<div class="sea-chi">${
        vivo ? `<span class="ch-${p.chi}">${figura(p.chi)}</span>` : Object.entries(G.CHI).map(([k, c]) => `<button type="button" data-chi="${k}" class="ch-${k}" aria-label="${c.n}, ${c.vita} di vita. ${esc(c.d)}" aria-pressed="${k === chi}">${figura(k)}</button>`).join("")
      }</div><p class="sea-d" data-dchi>${vivo ? `<b>Piano ${Math.max(1, Math.min(G.PIANI, p.f + (p.fase === "mappa" ? 1 : 0)))}</b>` : diChi()}</p>
      <div class="sea-t">${
        vivo ? '<button type="button" class="sea-x" data-abbandona>Ricomincia</button>' : mie.length ? `<button type="button" class="sea-c" data-miacarta>${miaCarta()}</button>` : "<span></span>"
      }<button type="button" class="btn sal-g" ${vivo ? "data-riprendi>Riprendi" : "data-comincia>Gioca"}</button>${
        daPrendere() ? `<button type="button" class="sea-c pronta" data-scegli><span>${cartaH(gold, 0, { tag: "span" })}</span><b>Aprila</b></button>` : gold ? `<button type="button" class="sea-c sal-pr" data-palio><span>${cartaH(gold, 0, { tag: "span" })}</span><b>Premio</b></button>` : "<span></span>"
      }</div></div></div>`
    );
  };
  const diChi = () => `<b>${G.CHI[chi].n}</b> <i>${ico("r")}${G.CHI[chi].vita}</i><br>${G.CHI[chi].d}`,
    miaCarta = () => `<span>${(porta ? [porta] : mie).map(id => cartaH(id, 0, { tag: "span" })).join("")}</span><b>${porta ? esc(D.nome(porta)) : "Tua carta"}</b>`;

  /* la stagione: la sua schermata e il mazzo da 50 (giocostagione.js) */
  const ST = window.DRPST({ G, D, q, SC, B0, esc, S: () => S, tutte: () => tutte, chi: () => chi, scena: (...a) => scena(...a), titolo: () => titolo(), salva, conTesto, cartaH, figura, ico, muovi, schizza, centro, TINTA, SU, foglio, GOC });

  /* ---------- la mappa ---------- */
  const NODO = Object.fromEntries(Object.entries({ b: "n-b", e: "n-e", "?": "n-q", r: "n-r", g: "n-g" }).map(([k, f]) => [k, segno(f)]));
  const NOMI = { b: "Battaglia", e: "Battaglia tosta, con un gadget in palio", "?": "Incontro", r: "Backstage", g: "Gadget" };
  const mappa = () => {
    const p = P();
    if (!p || p.an) return;
    B = null;
    p.fase = "mappa";
    p.boss = 0;
    salva();
    const A = G.aperti(p),
      boss = A === "boss",
      ok = (r, c) => !boss && A.some(a => a[0] === r && a[1] === c),
      H = 74,
      goc = !p.st, // la partita normale è uno schizzo d'acqua (giocogoccia.js); la stagione tiene il suo viale
      BASE = goc ? 200 : 0, // l'acqua sotto al primo piano, dove cade la goccia
      alt = (G.PIANI + 2) * H + 40 + BASE,
      y = r => alt - 60 - BASE - r * H,
      x = v => 8 + v * 84,
      fatti = p.via || [];
    let L = "";
    p.mappa.forEach((R, r) =>
      R.forEach((n, c) => {
        if (!n) return;
        const T = r === G.PIANI - 1 ? [[50, y(G.PIANI) - 10, "b"]] : n.v.map(d => [x(p.mappa[r + 1][d].x), y(r + 1), d]);
        T.forEach(([X2, Y2, d]) => {
          const pass = fatti.includes(r + "." + c) && (d === "b" ? p.boss : fatti.includes(r + 1 + "." + d)),
            pr = !boss && p.qui && p.qui[0] === r && p.qui[1] === c;
          L += `<path class="${pass ? "fa" : pr || (boss && p.qui[1] === c && r === p.qui[0]) ? "ora" : ""}" d="M${x(n.x)} ${y(r)}C${x(n.x)} ${y(r) - H * 0.5} ${X2} ${Y2 + H * 0.5} ${X2} ${Y2}"/>`;
        });
      })
    );
    scena(
      "mappa",
      `<div class="gx-ma ch-${p.chi}${p.st ? " ma-st" : ` ma-go${p.qui ? "" : " cade"}`}" style="height:${alt}px"><i class="gx-to" aria-hidden="true"></i><div class="ma-tanica" aria-hidden="true"><div class="ma-mare"></div></div>${p.st ? '<i class="ma-pi" aria-hidden="true"><i></i><i></i></i>' : ""}${goc ? '<i class="gx-onde" aria-hidden="true"><i></i><i></i></i><canvas class="gx-acq" aria-hidden="true"></canvas>' : `<svg viewBox="0 0 100 ${alt}" preserveAspectRatio="none" aria-hidden="true"><g class="so">${L}</g><g class="tu">${L}</g><g class="lu">${L}</g></svg>`}<button type="button" class="gx-nb${boss ? " ok" : ""}" data-n="boss" ${boss ? "" : "disabled"} style="top:${y(G.PIANI) - 44}px" aria-label="Il Silenzio"><img src="gioco/silenzio.webp?v=2" alt=""></button>${p.mappa
        .map((R, r) =>
          R.map((n, c) =>
            n
              ? `<button type="button" class="gx-n n-${{ "?": "q" }[n.t] || n.t}${ok(r, c) ? " ok" : ""}${fatti.includes(r + "." + c) ? " fa" : ""}${p.qui && p.qui[0] === r && p.qui[1] === c ? " qui" : ""}" ${ok(r, c) ? "" : "disabled"} data-n="${r}.${c}" style="left:${x(n.x)}%;top:${y(r)}px;--r:${r}" aria-label="Piano ${r + 1}: ${NOMI[n.t]}">${NODO[n.t]}</button>`
              : ""
          ).join("")
        )
        .join("")}${p.qui ? `<span class="gx-io" style="left:${x(p.mappa[p.qui[0]][p.qui[1]].x)}%;top:${y(p.qui[0])}px">${figura(p.chi)}</span>` : ""}${AM.mappa(p, p.qui && x(p.mappa[p.qui[0]][p.qui[1]].x), y(p.qui ? p.qui[0] : 0), boss, H, y(G.PIANI) - 44)}</div>${p.qui ? "" : '<p class="gx-gu">Scegli da dove salire</p>'}<div class="gx-le"><span class="n-b">${NODO.b}Nemici</span><span class="n-e">${NODO.e}Tosti</span><span class="n-q">${NODO["?"]}Incontro</span><span class="n-r">${NODO.r}Backstage</span><span class="n-g">${NODO.g}Gadget</span></div>`
    );
    SC.scrollTop = Math.max(0, y(p.qui ? p.qui[0] + 1 : 0) - SC.clientHeight * 0.55);
    if (goc && !p.qui) SC.scrollTop = SC.scrollHeight; // si parte dall'acqua
    if (goc) acqua(p, { A, boss, ok, H, alt, x, y, fatti, BASE });
  };
  /* le strade come rivoli: stesse tappe e stessi bivi della mappa, più i rivoli che dalla corona portano al primo piano */
  const GC = window.DRPGC({ raf });
  const COLG = { droppino: "#21e27c", droppina: "#ffb01f", skizzo: "#21e27c" };
  const acqua = (p, { boss, ok, H, alt, x, y, fatti, BASE }) => {
    const ma = q(".gx-ma", SC),
      W = ma.clientWidth,
      X = v => (x(v) * W) / 100,
      Y = r => Math.round(y(r)),
      base = { x: W / 2, y: Y(0) + 156 },
      fili = [],
      nodi = [],
      qui = (r, c) => p.qui && p.qui[0] === r && p.qui[1] === c,
      filo = (da, a, x0, y0, x1, y1, s, r, r0 = 9, r1 = 9) => {
        const d = x1 - x0,
          h = y0 - y1;
        fili.push({ da, a, b: [x0, y0, x0 + d * 0.12, y0 - h * 0.48, x1 - d * 0.22, y1 + h * 0.42, x1, y1], s, r0, r1, t0: r, t1: r + 1 });
      };
    p.mappa.forEach((R, r) =>
      R.forEach((n, c) => {
        if (!n) return;
        const fa = fatti.includes(r + "." + c);
        nodi.push({ n: r + "." + c, x: X(n.x), y: Y(r), r: 21, s: fa ? "fa" : ok(r, c) ? "ora" : "", t: r + 1 });
        if (r === 0) filo("giu", "0." + c, base.x + (X(n.x) - base.x) * 0.34, base.y - 4, X(n.x), Y(0), fa ? "fa" : ok(0, c) ? "ora" : "", 0, 11, 9);
        if (r === G.PIANI - 1) filo(r + "." + c, "boss", X(n.x), Y(r), W / 2, Y(G.PIANI) - 10, fa && p.boss ? "fa" : boss && qui(r, c) ? "ora" : "", r + 1);
        else n.v.forEach(d => filo(r + "." + c, r + 1 + "." + d, X(n.x), Y(r), X(p.mappa[r + 1][d].x), Y(r + 1), fa && fatti.includes(r + 1 + "." + d) ? "fa" : qui(r, c) ? "ora" : "", r + 1));
      })
    );
    const { clientWidth: LW, clientHeight: LH } = q(".gx-to", ma),
      M = { W, H: alt, LW, LH, src: "mondo/tel.webp?v=2", col: COLG[p.chi] },
      v = SC.scrollTop - ma.offsetTop;
    ma.style.setProperty("--by", base.y + "px");
    RIV = { M, fili, nodi, base };
    ACQ = GC.disegna(q(".gx-acq", ma), { ...M, fili, nodi, base, vista: [v, v + SC.clientHeight], seme: 7 + Math.round(p.mappa[0].reduce((a, n) => a + (n ? n.x * 1e4 : 0), 0)), dura: 1150, cade: p.qui || piano.matches ? null : () => cade(ma, M, base) });
    if (piano.matches) return ma.classList.remove("cade");
    setTimeout(() => ma.classList.remove("cade"), 6000); // qualunque cosa succeda, le tappe si toccano
    /* sulle strade aperte sale ogni tanto una goccia chiara: dice da che parte si va */
    if (p.qui)
      fili.filter(f => f.s === "ora").forEach((f, i) => {
        const e = document.createElement("i"),
          [a, b, c, d, g, h, k, l] = f.b;
        e.className = "gx-sale";
        ma.append(e);
        e.animate(
          Array.from({ length: 13 }, (_, j) => {
            const t = j / 12,
              u = 1 - t;
            return { transform: `translate(${u * u * u * a + 3 * u * u * t * c + 3 * u * t * t * g + t * t * t * k}px,${u * u * u * b + 3 * u * u * t * d + 3 * u * t * t * h + t * t * t * l}px)`, opacity: t < 0.2 || t > 0.75 ? 0 : 1 };
          }),
          { duration: 1700, delay: 500 + i * 340, iterations: Infinity, fill: "backwards" }
        );
      });
  };
  let RIV = null,
    ACQ = null;
  /* la prima volta: la goccia cade, tocca l'acqua, e gli schizzi diventano le strade. Le tappe arrivano con l'acqua */
  const cade = async (ma, M, base) => {
    const g = document.createElement("canvas");
    g.className = "gx-goc";
    g.style.left = base.x - 32 + "px";
    GC.goccia(g, M);
    ma.append(g);
    const su = Math.max(0, SC.scrollTop - ma.offsetTop) - 92,
      giu = base.y - 74;
    SU.fai("via");
    await g.animate([{ transform: `translateY(${su}px) scale(1.1,.9)` }, { transform: `translateY(${giu}px) scale(.86,1.16)` }], { duration: 560, easing: "cubic-bezier(.5,0,.9,.6)", fill: "both" }).finished;
    g.remove();
    if (!ma.isConnected) return;
    SU.fai("colata");
    const r = ma.getBoundingClientRect(),
      c = [r.left + base.x, r.top + base.y - 8];
    schizza(c, M.col, 26, 1.25);
    ma.classList.add("toccata");
    setTimeout(() => ma.classList.remove("cade"), 1500);
  };
  /* la strada scelta si riempie del colore di chi gioca */
  const colora = n => {
    if (P().st || !RIV || !q(".ma-go", SC)) return 0;
    const { M, fili, nodi } = RIV,
      t = n === "boss" ? null : nodi.find(z => z.n === n),
      f = fili.find(f => f.a === n && f.da === (P().qui ? P().qui.join(".") : "giu"));
    if (!f) return 0;
    const c = document.createElement("canvas");
    c.className = "gx-riv";
    q(".gx-acq", SC).after(c);
    GC.rivolo(c, f, t, { ...M, dura: P().qui ? 300 : 380 });
    return 1;
  };
  /* il personaggio salta sul nodo, poi la vernice copre tutto */
  const sali = n => {
    if (B0.classList.contains("cambio")) return;
    const io = q(".gx-io", SC),
      a = q(`[data-n="${n}"]`, SC);
    if (!a || piano.matches) return entra(n);
    B0.classList.add("cambio");
    const t = n === "boss" ? "b" : P().mappa[+n.split(".")[0]][+n.split(".")[1]].t,
      lotta = "be".includes(t) || n === "boss",
      va = () => aperto && !affoga && passaggio(() => entra(n), lotta ? (t === "b" && n !== "boss" ? "#ff2447" : "#ff3f9d") : "");
    schizza(centro(a), lotta ? "#ff3f9d" : "#21e27c", 14, 0.8);
    muovi(a, [{ transform: "none" }, { transform: "scale(.8)" }, { transform: "scale(1.25)" }, { transform: "none" }], { duration: 300 });
    if (!io) return void setTimeout(va, colora(n) ? 430 : 140);
    colora(n);
    const p = centro(io),
      z = centro(a, 0.2),
      dx = z[0] - p[0],
      dy = z[1] - p[1];
    muovi(io, [{ transform: "none" }, { transform: "scale(1.15,.8)", offset: 0.15 }, { transform: `translate(${dx * 0.5}px,${dy * 0.5 - 46}px) scale(.94,1.12)`, offset: 0.55 }, { transform: `translate(${dx}px,${dy}px) scale(1.12,.86)`, offset: 0.9 }, { transform: `translate(${dx}px,${dy}px)` }], { duration: 380, fill: "forwards", easing: "ease-in-out" });
    setTimeout(va, 330);
  };
  const entra = n => {
    const p = P();
    if (!p || p.an) return;
    rec("n" + n);
    p.via = p.via || [];
    if (n === "boss") {
      p.boss = 1;
      return combatti("boss");
    }
    p.qui = n.split(".").map(Number);
    p.via.push(n);
    p.f = p.qui[0] + 1;
    if (!p.st) S.m = Math.max(S.m || 0, p.f);
    const t = p.mappa[p.qui[0]][p.qui[1]].t;
    if (t === "b" || t === "e") combatti(t);
    else if (t === "?") {
      const L = Object.keys(INCONTRI).filter(k => !(p.inv || []).includes(k));
      p.inc = G.uno(p, L.length ? L : Object.keys(INCONTRI));
      p.inv = [...(p.inv || []), p.inc];
      incontro();
    } else if (t === "r") backstage();
    else {
      p.pr = { gad: G.gadget(p), carte: [] };
      premio();
    }
  };

  /* ---------- IL REGISTRO DELLE PARTITE ---------- */
  /* (Luca, 1 gen 2027: misurare la bravura di chi gioca). Una riga a battaglia in S.p.di, e a partita finita in S.di = [[quando, "testo"]].
     testo = chi;esito;piano;carte nel mazzo;gadget;battaglie ; una battaglia = piano,nemici,turni,vita persa,vita rimasta,carte giocate,battiti buttati,secondi,volte ricominciata. Esito: v vinta, p persa, a abbandonata. Resta a chi gioca: lo copia lui dal "?" */
  const SEC = 30000, // oltre, sei andato a fare altro
    tic = () => {
      if (!B || !B.reg) return;
      const t = Date.now();
      B.reg.ms += Math.min(SEC, t - B.reg.t);
      B.reg.t = t;
    },
    segnaB = b => {
      const p = P(),
        r = b.reg;
      if (!r) return;
      tic();
      (p.di ||= []).push([p.boss ? G.PIANI + 1 : p.f, b.ne.map(n => n.t.slice(0, 3)).join("+"), b.turno, r.vita - Math.max(0, b.io.vita), Math.max(0, b.io.vita), r.carte, r.persi, Math.round(r.ms / 1000), p.rip || 0].join());
      delete p.rip;
      b.reg = null;
      CO.chiusa();
    },
    segnaP = (p, esito) => {
      if (!p || p.st || p.segnata || !(p.di || []).length) return;
      p.segnata = 1;
      S.di = [...(S.di || []), [Date.now().toString(36), [p.chi, esito, p.boss ? G.PIANI + 1 : p.f, p.mazzo.length, p.gad.length, p.di.join("/"), p.voto || 0].join(";")]];
      CO.fine(p, esito, p.boss ? G.PIANI + 1 : p.f);
    };
  /* ---------- LA REGISTRAZIONE (#registra) ---------- */
  /* ogni mossa col suo tempo: con il seme della battaglia basta a rifarla identica (replay). Solo dati del gioco. Una partita = una riga di testo in "jerks-gir", che va nell'account (memGr in account.js).
     Pezzi separati da spazi, "cosa,decimi di secondo dal pezzo prima" in base 36: D carta (numerate nell'ordine), n nodo, B battaglia (piano|tipo|nemici|seme|vita|massimo|gadget|mazzo), c carta guardata, g carta.nemico giocata, f fine turno, l nemico letto, O offerte, p scelta (- nessuna), k backstage, i incontro, m mazzo, h aiuto, E fine */
  let REC = null,
    rT = 0;
  const regOn = () => localStorage.getItem("jerks-gire") === "1",
    leggiR = () => {
      try {
        const L = JSON.parse(localStorage.getItem("jerks-gir") || "[]");
        return Array.isArray(L) ? L : [];
      } catch (_) {
        return [];
      }
    },
    fissa = () => {
      if (!REC) return;
      const L = leggiR().filter(x => !x.startsWith(REC.id + " "));
      L.push(REC.id + " " + REC.e.join(" "));
      while (L.length > 1 && L.join("").length > 60000) L.shift();
      try {
        localStorage.setItem("jerks-gir", JSON.stringify(L));
      } catch (_) {}
      window.zapMemo && window.zapMemo(); // parte verso l'account entro venti secondi
    },
    rec = x => {
      const p = P();
      if (!p || !regOn()) return;
      p.rid ||= Date.now().toString(36);
      if (!REC || REC.p !== p.rid) {
        const g = leggiR().find(y => y.startsWith("R1;" + p.rid + ";"));
        REC = g ? { p: p.rid, id: g.split(" ")[0], e: g.split(" ").slice(1) } : { p: p.rid, id: `R1;${p.rid};${document.documentElement.dataset.v || ""};${p.chi}`, e: [] };
        REC.d = new Map(REC.e.filter(y => y[0] === "D").map((y, i) => [y.slice(1, y.lastIndexOf(",")).replace(/_/g, " "), i]));
        rT = Date.now();
      }
      const t = Date.now();
      REC.e.push(x + "," + Math.round((t - rT) / 100).toString(36));
      rT = t;
    },
    /* il numero di una carta nella registrazione */
    recC = id => {
      if (!regOn()) return 0;
      if (!REC || REC.p !== P().rid) rec("r");
      if (!REC.d.has(id)) {
        REC.d.set(id, REC.d.size);
        rec("D" + id.replace(/ /g, "_"));
      }
      return REC.d.get(id);
    };
  const registro = () => {
    const nemico = c => (Object.entries(G.NEMICI).find(([k]) => k.startsWith(c)) || [, { n: c }])[1].n,
      una = (testo, quando) => {
        const [c, e, f, m, g, bt, vt] = testo.split(";"),
          L = (bt || "").split("/").filter(Boolean).map(x => x.split(","));
        return `${quando}: ${(G.CHI[c] || { n: c }).n}, ${{ v: "VINTA", p: "persa", a: "abbandonata", c: "in corso" }[e]} ${f > G.PIANI ? "al boss" + (+vt ? ", voto " + vt : "") : "al piano " + f}, ${m} carte, ${g} gadget, ${Math.round(L.reduce((t, x) => t + +x[7], 0) / 60)} minuti di battaglia\n${L.map(x => `  ${x[0] > G.PIANI ? "Boss" : "Piano " + x[0]}, ${x[1].split("+").map(nemico).join(" e ")}: ${x[2]} turni, ${x[3]} vita persa (${x[4]} rimasta), ${x[5]} carte, ${x[6]} battiti buttati, ${x[7]} secondi${+x[8] ? `, ricominciata ${x[8]} volte` : ""}`).join("\n")}`;
      },
      p = P(),
      L = (S.di || []).map(([t, x]) => una(x, new Date(parseInt(t, 36)).toLocaleString("it-IT", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })));
    if (p && !p.segnata && p.fase !== "fine") L.push(una([p.chi, "c", p.f, p.mazzo.length, p.gad.length, (p.di || []).join("/")].join(";"), "Adesso"));
    return `DROP THE SILENCE, le mie partite\nFinite ${S.g || 0}, vinte ${S.v || 0}, piano più alto ${S.m || 0}\n\n${L.join("\n\n") || "Ancora nessuna battaglia nel registro"}`;
  };

  /* ---------- la battaglia ---------- */
  const combatti = tipo => {
    const p = P();
    /* chi chiude a metà ritrova la stessa battaglia, dall'inizio */
    if (p.fase !== "lotta") {
      p.fase = "lotta";
      p.tipo = tipo;
      p.ch = G.chiC(p, tipo);
      p.sl = p.s;
      salva();
    } else {
      p.s = p.sl;
      p.rip = (p.rip || 0) + 1;
      salva();
    }
    let L;
    [B, L] = G.lotta(p, p.ch);
    if (regOn()) {
      const M = p.mazzo.map(([id, su]) => recC(id) + (su ? "+" : "")).join(".");
      rec(`B${p.boss ? G.PIANI + 1 : p.f}|${tipo}|${p.ch.join(".")}|${p.sl}|${p.vita}|${p.max}|${p.gad.join(".")}|${M}`);
      fissa();
    }
    CO.battaglia(p);
    /* ricominciata da capo: anche il turbo torna com'era all'inizio della battaglia */
    if (p.rip && p.tb0 !== undefined && p.tb0r === p.sl) p.tb = p.tb0;
    (p.tb0 = p.tb || 0), (p.tb0r = p.sl);
    B.reg = { t: Date.now(), ms: 0, vita: B.io.vita, carte: 0, persi: 0 };
    sel = 0;
    ferma = false;
    const uno = B.ne.length;
    scena(
      "lotta",
      `<canvas class="gx-mac" aria-hidden="true"></canvas><i class="gx-la" aria-hidden="true"></i><div class="gx-ar${uno > 2 ? " a3" : ""}${p.st ? "" : " con-tub"}">${p.st && p.st.r ? `<button type="button" class="st-rg" data-regola="${p.st.r}">${G.SERATE[p.st.r].n}<i></i></button>` : ""}${AM.lei(p)}<div class="gx-ga ch-${p.chi}" data-a="-1"><i class="gx-hy" aria-hidden="true"></i>${figura(p.chi)}<i class="gx-scu" aria-hidden="true"></i><div class="gx-pz"></div></div>${p.st ? "" : `<button type="button" class="gx-tub" data-turbo aria-label="DROP"><i><u><s></s></u><em></em><em></em><em></em></i></button><button type="button" class="gx-spa" data-turbo><b><small>Attiva</small>DROP</b></button>`}<div class="gx-ne q${uno}">${B.ne
        .map(n => `<div class="gx-nm m-${n.t}" data-a="${n.i}" role="button" tabindex="0" style="--c:${G.NEMICI[n.t].col}"><div class="gx-in"></div><div class="gx-cr"><img src="gioco/${n.t}.webp?v=2" alt="" draggable="false"></div><i class="gx-scu" aria-hidden="true"></i><div class="gx-pz"></div></div>`)
        .join("")}</div></div><p class="gx-di" role="status"></p><div class="gx-cm"><div class="gx-ba" role="img"><svg viewBox="0 0 24 24" aria-hidden="true"><defs><clipPath id="gxg"><path d="${GOC}"/></clipPath></defs><path class="fo" d="${GOC}"/><g clip-path="url(#gxg)"><path class="li" d="M-24 0q3-1.200 6 0t6 0 6 0 6 0 6 0 6 0 6 0 6 0V26H-24z"/></g><path class="bo" d="${GOC}"/></svg><b></b></div><div class="gx-pi2"><span data-pila="mazzo">${ico("p")}<b></b></span><span data-pila="scarti">${ico("p")}<b></b></span></div>${p.st ? `<button type="button" class="dr-op" data-drop><b>DROP</b></button>` : ""}<button type="button" class="btn gx-pa" data-passa>Fine turno</button></div><div class="gx-mn"></div>`
    );
    V = { "-1": { vita: B.io.vita, s: 0 } };
    B.ne.forEach(n => (V[n.i] = { vita: n.vita, s: n.s, max: n.max }));
    V[-1].s = B.io.s;
    allinea();
    terra();
    arrivano(tipo);
    AM.entra(B, b => b === B && aperto);
    mano(true);
    if (S.g || S.v || p.f > 1) S.tu = 1;
    if (!S.tu) guida();
    else if (tipo === "boss") regola(B.ne[0]);
    else dici(tipo === "e" ? "Se lo riempi di musica prendi un <b>gadget</b>." : "");
  };
  /* si entra in scena: loro cadono dall'alto e fanno schizzare l'acqua nera, tu salti dentro. Si può già giocare */
  const arrivano = tipo => {
    if (piano.matches) return;
    const b = B,
      boss = tipo === "boss";
    muovi(corpo(-1), [{ transform: "translate(-120%,-30%) rotate(-12deg)", opacity: 0 }, { opacity: 1, offset: 0.3 }, { transform: "translate(0,0) scale(1.16,.8)", offset: 0.62 }, { transform: "scale(.95,1.07)", offset: 0.8 }, { transform: "none" }], { duration: 560, delay: 160, fill: "backwards" });
    B.ne.forEach((n, i) => {
      const t = 200 + i * 110,
        c = corpo(n.i),
        z = q(".gx-pz", el(n.i)).getBoundingClientRect(),
        pie = [z.left + z.width / 2, z.top - 6]; // dove tocca terra
      if (boss) {
        /* il Silenzio sale dal nero, e il palco si spegne con lui */
        muovi(c, [{ transform: "translateY(70%) scale(1.25,.1)", opacity: 0 }, { opacity: 1, offset: 0.2 }, { transform: "translateY(0) scale(.86,1.2)", offset: 0.66 }, { transform: "scale(1.08,.94)", offset: 0.82 }, { transform: "none" }], { duration: 1100, delay: 250, fill: "backwards" });
        muovi(BG, [{ filter: "none" }, { filter: "brightness(.1) saturate(0)", offset: 0.25 }, { filter: "brightness(.1) saturate(0)", offset: 0.6 }, { filter: "brightness(1.1)", offset: 0.72 }, { filter: "none" }], { duration: 1500, fill: "backwards" });
        const ms = riga(960, 3);
        SU.tra(ms, "giu");
        setTimeout(() => b === B && (schizza(pie, "#050607", 44, 1.7), onda(pie, "#ff3f9d", 190, 12, 0.34), forte(1.2, 1)), ms);
      } else {
        muovi(c, [{ transform: "translateY(-150%) scale(.8,1.25)", opacity: 0 }, { opacity: 1, offset: 0.2 }, { transform: "scale(1.22,.7)", offset: 0.58 }, { transform: "scale(.93,1.1)", offset: 0.78 }, { transform: "none" }], { duration: 520, delay: t, fill: "backwards", easing: "cubic-bezier(.4,0,.5,1)" });
        setTimeout(() => b === B && (schizza(pie, "#050607", 12, 0.8), onda(pie, G.NEMICI[n.t].col, 80, 7, 0.3), navigator.vibrate && navigator.vibrate(6)), t + 300);
      }
      muovi(q(".gx-pz", el(n.i)), [{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "none" }], { duration: 260, delay: t + (boss ? 1000 : 420), fill: "backwards" });
      muovi(q(".gx-in", el(n.i)), [{ opacity: 0, scale: 0.2 }, { opacity: 1, scale: 1.25, offset: 0.7 }, { opacity: 1, scale: 1 }], { duration: 320, delay: t + (boss ? 1100 : 500), fill: "backwards" });
    });
    setTimeout(() => b === B && balla(), 1500);
    setTimeout(() => b === B && balla(), 3500); // la prima volta il brano può arrivare dopo
    if (tipo !== "b") insegna(G.NEMICI[B.ne[0].t].n, boss);
    setTimeout(() => b === B && aperto && ingresso(), tipo === "b" ? 750 : boss ? 2000 : 1350);
  };
  /* LA CARTA DELL'ANNO (Luca, 1 gen 2027: "la Platinum, mettila in testa... la carta fondamentale"): la prima volta che la peschi si presenta al centro del palco, poi va in mano. Non ferma niente: si può già giocare */
  const ingresso = () => {
    const c = B.mano.find(c => G.ePla(c.id)),
      m = c && q(`.gx-mn [data-u="${c.u}"]`);
    if (!m || sel || B.visto) return;
    B.visto = 1;
    const e = document.createElement("div"),
      r = q(".gx-ar").getBoundingClientRect(),
      w = Math.min(230, r.height * 0.52, innerWidth * 0.46),
      y = r.top + r.height * 0.5,
      [x1, y1] = centro(m, 0.4),
      b = B,
      col = TINTA.pla;
    e.className = "gx-aso gx-re";
    e.setAttribute("aria-hidden", "true");
    e.style.cssText = `--t:${col};--aw:${w}px;--ad:1.15s;--x:${x1 - innerWidth / 2}px;--y:${y1 - y}px;top:${y}px`;
    e.innerHTML = `<i></i><span>${D.faccia(c.id)}</span>`;
    B0.append(e);
    m.style.visibility = "hidden";
    SU.fai("su");
    setTimeout(() => b === B && (schizza([innerWidth / 2, y], col, 30, 1.5), onda([innerWidth / 2, y], col, 170, 9), accende(col, 0.7)), 330);
    setTimeout(() => {
      e.remove();
      m.style.visibility = "";
      if (b === B && aperto) schizza([x1, y1], col, 18, 0.9), muovi(m, [{ scale: "1.16" }, { scale: "1" }], { duration: 260 });
    }, 1150);
  };
  /* il nome di chi conta, grande, di cromo: passa e se ne va */
  const insegna = (t, boss, voto) => {
    const e = document.createElement("div");
    e.className = "gx-ins" + (boss ? " boss" : "");
    e.setAttribute("aria-hidden", "true");
    e.innerHTML = `${voto ? `<i style="--t:${VOTO[voto]}"><svg viewBox="0 0 24 24"><path d="${GOC}"/></svg><s>${voto}</s></i>` : ""}<b>${t}</b>`;
    B0.append(e);
    const b = e.lastChild;
    b.style.fontSize = Math.min(boss ? 150 : 96, (100 * Math.min(innerWidth * 0.9, 900)) / Math.max(1, b.offsetWidth)) + "px";
    setTimeout(() => e.remove(), boss ? 1700 : 1250);
  };
  let V = {}, // quello che si vede: insegue il conto vero mentre la scena lo racconta
    coda = Promise.resolve(),
    inCoda = 0;
  const el = a => q(`.gx-ar [data-a="${a}"]`),
    corpo = a => q(a < 0 ? ".gx-fi" : ".gx-cr", el(a) || B0);
  const dici = t => {
    const e = q(".gx-di");
    if (e) e.innerHTML = t;
  };
  const barra = (a, via = 0) => {
    const e = el(a);
    if (!e) return;
    const x = a < 0 ? B.io : B.ne[a],
      v = V[a],
      M = v.max || x.max, // la vita della fase che si vede, non di quella che arriva
      /* la tua scende, la sua è la musica che sale: piena, se ne va */
      ha = a < 0 ? v.vita : M - v.vita,
      w = Math.max(0, (ha / M) * 100),
      p = a < 0 ? 0 : Math.min(100 - w, (Math.max(0, via - v.s) / M) * 100);
    let b = q(".gx-bv", e);
    if (!b) {
      q(".gx-pz", e).innerHTML = '<div class="gx-bv"><u></u><i></i><s></s><b></b></div><div class="gx-st"></div>';
      b = q(".gx-bv", e);
    }
    b.classList.toggle("sc", v.s > 0);
    const bo = q(".gx-scu", e);
    if (bo && bo.classList.contains("su") && !v.s && v.vita > 0) schizza(centro(bo), "#9fd8ff", 16, 1.1);
    bo && bo.classList.toggle("su", v.s > 0);
    q("u", b).style.width = w + p + "%";
    q("i", b).style.width = w + "%";
    const sc = q("s", b);
    scrivi(sc, v.s > 0 ? ico("s") + "<em></em>" : "");
    if (v.s > 0) q("em", sc).textContent = v.s;
    q("b", b).textContent = ha + "/" + M;
  };
  const stati = a => {
    const e = el(a);
    if (!e) return;
    const x = a < 0 ? B.io : B.ne[a];
    e.classList.toggle("hyp", x.h > 0);
    e.style.setProperty("--h", Math.min(1, 0.45 + x.h * 0.09));
    scrivi(q(".gx-st", e), ["h", "k", "w", "v", "sp", "Ph", "Ps", "Pp", "Pb"]
      .filter(k => x[k] > 0)
      .map(k => `<span class="i-${k}" data-k="${k}">${ico(k)}${k[0] === "P" ? "+" : ""}${x[k]}${k[0] === "P" ? "<u>/turno</u>" : ""}</span>`)
      .join("") + (a < 0 && x === B.io && B.og ? `<span class="i-og" data-k="og"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${GOC}"/></svg>${esc(D.nome(B.ogId))}${B.og.q.n ? `<u>${B.suonate % B.og.q.n}/${B.og.q.n}</u>` : ""}</span>` : "") + (a < 0 && x === B.io && B.bis ? `<span class="i-og i-fu">Prossima ×2</span>` : "") + (a < 0 && x === B.io && B.resta ? `<span class="i-og i-fu">Lo scudo resta</span>` : ""));
  };
  const DICE = { q: "Al prossimo turno peschi una carta in meno", b: "Al prossimo turno hai un battito in meno", z: "Ti infila nel mazzo carte Silenzio, che non si giocano", w: "Ti rende Stonato: quando canti arriva un quarto di note in meno", v: "Ti lascia Scoperto: perdi metà vita in più", h: "Si carica di Hype: da ora ti toglie più vita", s: "Si mette lo scudo", c: "Sta caricando. Il silenzio grosso arriva dopo" };
  /* si riscrive solo se cambia: Safari ricarica le immagini a ogni riscrittura e i segni sfarfallano */
  const scrivi = (e, h) => e._h !== h && ((e._h = h), (e.innerHTML = h));
  /* le tre fasi del Silenzio: il voto è quella che hai battuto (Luca, 1 gen 2027: "voto 6, voto 8 e voto 10 a livello di gameplay") */
  const GENERE = { gold: "Gold", trap: "Trap", punk: "Punk", lava: "Lava", cur: "Base", leg: "Leggendarie", fus: "Fusioni", sta: "Stagione" },
    VOTO = { 6: "#21e27c", 8: "#ffd023", 10: "#ff3f9d" },
    REGOLA = {
      6: "Quando carica, dopo ti toglie tanta vita. Tieni lo scudo per quello.",
      8: "Il genere che suoni di più, al turno dopo costa <b>1 battito in più</b>.",
      10: "Ogni carta che giochi lo indebolisce di <b>4</b>, e a ogni turno ti toglie meno vita."
    },
    fase = n => G.faseDi(n),
    muta = n => n.vita > 0 && fase(n) && fase(n).muta,
    fasi = () => {
      const n = B && B.ne.find(n => fase(n)),
        e = n && el(n.i);
      if (!e) return;
      const fa = n.fa || 0,
        F = G.NEMICI[n.t].fasi;
      B0.dataset.fa = F[fa].voto;
      e.style.setProperty("--c", fa ? VOTO[F[fa].voto] : G.NEMICI[n.t].col);
      let d = q(".gx-fs", e);
      if (!d) {
        d = document.createElement("div");
        d.className = "gx-fs";
        q(".gx-pz", e).append(d);
      }
      d.setAttribute("aria-label", `Fase ${fa + 1} di ${F.length}`);
      scrivi(d, F.map((f, i) => `<span class="${i < fa || n.vita <= 0 ? "fa" : i === fa ? "ora" : ""}" style="--t:${VOTO[f.voto]}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${GOC}"/></svg><b>${f.voto}</b></span>`).join(""));
    },
    regola = n => dici(`<b>${fase(n).n}.</b> ${REGOLA[fase(n).voto]}`);
  const intento = n => {
    const e = el(n.i);
    if (!e) return;
    B.forteV = B.forte;
    const o = G.piano(B, n);
    scrivi(
      q(".gx-in", e),
      n.vita <= 0
        ? ""
        : (o.a && o.tace ? `<span class="i-ta">${ico("p")}<b>-${o.tace}</b></span>` : "") +
          (o.a ? `<span class="i-d${o.a[0] * o.a[1] >= 15 ? " gr" : ""}">${ico(o.copia ? "copia" : "togli")}<b>${o.a[0]}${o.a[1] > 1 ? "×" + o.a[1] : ""}</b></span>` : "") +
          ["s", "h", "w", "v", "q", "b", "z", "c"].filter(k => o[k]).map(k => `<span class="i-${k}">${ico(k)}${k === "s" ? "<b>" + o.s + "</b>" : ""}</span>`).join("") +
          (muta(n) ? `<span class="i-mu" style="--t:${TINTA[G.sente(B)] || "#8a939f"}">${ico("z")}<b>${GENERE[G.sente(B)] || "?"}</b></span>` : "")
    );
  };
  const spiega = n => {
    B.forteV = B.forte;
    const o = G.piano(B, n),
      N = G.NEMICI[n.t],
      f = [];
    if (o.a) f.push(o.copia ? `Ti rifà contro la tua voce più forte di questo turno: per ora ${o.a[0]}` : `Sta per toglierti vita: ${o.a[0]}${o.a[1] > 1 ? " per " + o.a[1] + " volte" : ""}`);
    for (const k in DICE) if (o[k]) f.push(DICE[k]);
    if (fase(n)) f.push(fase(n).n + ": " + REGOLA[fase(n).voto].replace(/\.$/, ""));
    if (muta(n)) f.push(B.muto ? `Adesso è muto: ${GENERE[B.muto]}` : "Adesso nessun genere è muto");
    if (N.cresce) f.push(`A ogni turno ti toglie più vita, di ${N.cresce}, fino a ${N.tetto} in più`);
    else if (N.tetto) f.push(`Il suo Hype si ferma a ${N.tetto}`);
    if (N.sp) f.push(`Punge: ogni volta che canti per lui perdi ${N.sp} di vita`);
    return `<b>${N.n}.</b> ${f.join(". ")}.`;
  };
  const allinea = () => {
    if (!B) return;
    V[-1] = { vita: B.io.vita, s: B.io.s };
    B.ne.forEach(n => (V[n.i] = { vita: n.vita, s: n.s, max: n.max }));
    [-1, ...B.ne.map(n => n.i)].forEach(a => (barra(a), stati(a)));
    fasi();
    B.ne.forEach(intento);
    alto();
  };
  const bat = () => {
    const e = q(".gx-ba");
    if (!e) return;
    q("b", e).textContent = B.batt;
    e.setAttribute("aria-label", B.batt + " battiti");
    e.style.setProperty("--l", Math.min(1, B.batt / 3));
    e.classList.toggle("zero", !B.batt);
    q('[data-pila="mazzo"] b').textContent = B.mazzo.length;
    q('[data-pila="scarti"] b').textContent = B.scarti.length;
    const dr = q(".dr-op");
    if (dr) {
      const v = Math.min(1, (P().dr || 0) / G.DROP.pieno);
      dr.style.setProperty("--p", v);
      if (v === 1 && !dr.classList.contains("pieno") && dr.dataset.v) SU.fai("su"), onda(centro(dr), "#ff3f9d", 120, 9);
      dr.dataset.v = v;
      dr.classList.toggle("pieno", v === 1);
      dr.setAttribute("aria-label", `Drop, ${G.DROP[P().chi].n}: ${v === 1 ? "pronto" : Math.round(v * 100) + " per cento"}`);
    }
    if (B.sera === "bis") q(".st-rg i").innerHTML = [1, 2, 3].map(n => `<u${n <= B.suonate ? " class=\"si\"" : ""}></u>`).join("");
    q(".gx-pa").classList.toggle("ora", !B.mano.some(c => G.costo(B, c) <= B.batt));
  };
  /* le carte in mano a ventaglio: ognuna si riconosce dal suo numero, così chi resta scivola e chi arriva entra dal mazzo */
  const mano = nuova => {
    const M = q(".gx-mn");
    if (!M) return;
    const W = Math.min(M.clientWidth, 940),
      n = B.mano.length,
      w = Math.min(M.clientHeight * 0.48, W * 0.262, 150),
      passo = n > 1 ? Math.min(w * 0.98, (W - w - 22) / (n - 1)) : 0,
      vecchie = new Map([...M.children].map(e => [+e.dataset.u, e]));
    M.style.setProperty("--w", w + "px");
    let ent = 0;
    B.mano.forEach((c, i) => {
      let e = vecchie.get(c.u);
      const co = G.costo(B, c),
        k = [co, B.io.h, B.io.w, c.su].join();
      if (!e || e.dataset.k !== k) {
        const t = document.createElement("template");
        t.innerHTML = cartaH(c.id, c.su, { at: `data-u="${c.u}"`, c: co > 90 ? 0 : co });
        const f = t.content.firstChild;
        if (e) {
          /* cambiano solo i numeri: la foto resta dov'è, senza sfarfallio */
          q(".gx-ef", e).innerHTML = q(".gx-ef", f).innerHTML;
          const a = q(".gx-co", e),
            b = q(".gx-co", f);
          a && b && a.replaceWith(b);
          e.setAttribute("aria-label", f.getAttribute("aria-label"));
        } else {
          e = f;
          e.style.setProperty("--x", W * 0.1 + "px");
          e.style.setProperty("--y", "120px");
          e.style.setProperty("--r", "-25deg");
          e.style.opacity = 0;
          M.append(e);
          void e.offsetWidth;
          e.style.transitionDelay = ent++ * 55 + "ms";
          setTimeout(() => (e.style.transitionDelay = ""), 500);
        }
        e.dataset.k = k;
      }
      vecchie.delete(c.u);
      const m = i - (n - 1) / 2;
      e.style.opacity = "";
      e.style.setProperty("--x", (M.clientWidth - w) / 2 + 4 + m * passo + "px");
      e.style.setProperty("--y", Math.abs(m) ** 1.7 * 3.2 + "px");
      e.style.setProperty("--r", m * (n > 6 ? 2.4 : 3.4) + "deg");
      e.style.zIndex = i + 1;
      e.classList.toggle("no", co > B.batt);
      e.classList.toggle("zit", !!B.muto && c.id.startsWith(B.muto + "|"));
      e.classList.toggle("sel", c.u === sel);
    });
    vecchie.forEach(e => {
      e.style.setProperty("--x", M.clientWidth + "px");
      e.style.setProperty("--y", "90px");
      e.style.setProperty("--r", "30deg");
      e.style.opacity = 0;
      e.style.pointerEvents = "none";
      e.dataset.u = 0;
      setTimeout(() => e.remove(), 320);
    });
    M.classList.toggle("scelta", !!sel);
    bat();
    tubo();
    if (B.turno > 1 && !B.visto && B.mano.some(c => G.ePla(c.id))) setTimeout(() => B && aperto && ingresso(), 480);
  };
  /* la prima battaglia si spiega da sola: un passo alla volta, e solo quando serve */
  const guida = () => {
    if (!B || B.fine) return dici("");
    if (S.tu) {
      /* il turbo si spiega due volte: quando si carica e quando è pieno */
      if (P().st || B.turbo || (S.tq || 0) > 4) return dici("");
      if ((P().tb || 0) >= G.TURBO.n) return dici("<b>Attiva DROP</b>: un raggio da 80 note, e per 10 secondi le carte costano un battito in meno.");
      return dici("Gioca la carta quando la goccia <b>pulsa</b>: si carica il DROP.");
    }
    const n = G.vivi(B)[0],
      o = n && G.piano(B, n),
      usate = B.scarti.length + B.via.length > 0;
    if (B.turno > 1) {
      dici(usate && B.batt < 3 ? "" : `Ogni turno hai ${["", "un battito", "due battiti", "tre battiti", "quattro battiti"][Math.min(4, B.batt)]} e carte nuove. Lo scudo invece dura un turno solo.`);
      if (B.batt < 3) {
        S.tu = 1;
        dici("");
      }
    } else if (!B.mano.some(c => G.costo(B, c) <= B.batt)) dici("Battiti finiti. Tocca <b>Fine turno</b>: ora tocca a lui.");
    else if (usate) dici(o && o.a ? `Il numero sopra la sua testa è la vita che sta per toglierti: <b>${o.a[0] * o.a[1]}</b>. Lo scudo ti copre.` : "Sopra la sua testa c'è cosa sta per farti. Toccalo per leggerla.");
    else dici(`La goccia sulla carta dice quanti battiti costa. Ne hai ${B.batt}. <b>Tocca una carta.</b>`);
  };
  const scegli = u => {
    if (u && u !== sel) rec("c" + u);
    sel = u;
    mira(-1);
    const c = B.mano.find(c => c.u === u);
    document.querySelectorAll(".gx-mn .gx-c").forEach(e => e.classList.toggle("sel", +e.dataset.u === u));
    q(".gx-mn").classList.toggle("scelta", !!sel);
    q(".gx-ar").classList.toggle("mira", !!c && G.mossa(c.id, c.su).mira && G.costo(B, c) <= B.batt);
    if (!c) return guida();
    const m = G.mossa(c.id, c.su),
      no = G.costo(B, c) > B.batt;
    const T = { k: "La Colata continua a suonare a ogni turno.", h: "Con l'Hype arrivano più note.", w: "Chi è Stonato si sente meno.", v: "Chi è Scoperto sente tutto di più." }[G.termini(m).find(k => "khwv".includes(k))] || "";
    dici(`<b>${esc(D.nome(c.id))}.</b> ${G.testo(vera(m))} ${T}${m.k === "sil" ? "" : no ? " <em>Non hai abbastanza battiti.</em>" : S.tu ? "" : m.mira && G.vivi(B).length > 1 ? " <em>Ora tocca il nemico a cui cantarla.</em>" : m.mira ? " <em>Ora tocca il nemico.</em>" : " <em>Toccala ancora per usarla.</em>"}`);
    if (!no) anteprima(m);
  };
  const presa = u => {
    SU.fai("presa", B.mano.findIndex(c => c.u === u));
    scegli(u);
  };
  /* quanta musica gli arriverebbe, già scritta sulla barra prima di giocare */
  const anteprima = (m, solo = -1) => {
    B.ne.forEach(n => {
      if (n.vita <= 0) return;
      const tot = m.e.reduce((t, [o, x, v]) => t + (o === "da" || (o === "d" && (solo === n.i || (solo < 0 && G.vivi(B).length === 1))) ? G.colpo(x, B.io, n) * (v || 1) : 0), 0);
      if (!inCoda) barra(n.i, tot);
    });
  };
  const mira = a => {
    document.querySelectorAll(".gx-nm").forEach(e => e.classList.toggle("so", +e.dataset.a === a));
    if (!inCoda) B.ne.forEach(n => barra(n.i));
  };
  /* L'ATTACCO A TEMPO (Luca, 1 gen 2027: "ancora più interattivo"): lo stesso cerchio della parata, verde, sul nemico. Chi non tocca colpisce come sempre */
  const usa = (u, a, da, spinta) => {
    if (ferma || !B || B.fine) return;
    const c = B.mano.find(c => c.u === u);
    if (!c) return;
    if (G.costo(B, c) > B.batt) {
      const b = q(".gx-ba");
      SU.fai("no");
      muovi(b, [{ transform: "none" }, { transform: "translateX(-6px)" }, { transform: "translateX(6px)" }, { transform: "none" }], { duration: 220 });
      return scegli(u);
    }
    const e = q(`.gx-mn [data-u="${u}"]`),
      p0 = da || centro(e);
    if (spinta === undefined && P().st && G.spinge(G.mossa(c.id, c.su))) {
      const b = B,
        n = B.ne[a] && B.ne[a].vita > 0 ? B.ne[a] : G.vivi(B)[0];
      ferma = true;
      sel = 0;
      q(".gx-ar").classList.remove("mira");
      mira(-1);
      e.classList.add("in-volo");
      cerchio({ su: n.i, mio: 1 }).then(x => {
        if (b !== B || !aperto) return;
        ferma = false;
        e.classList.remove("in-volo");
        usa(u, a, p0, x);
      });
      return;
    }
    const sul = !P().st && !B.turbo && aTempo();
    const L = G.gioca(B, u, a, spinta);
    if (!L) return;
    if (sul) carica(p0);
    rec(`g${u}.${a}${spinta ? "." + spinta : ""}`);
    CO.gioca(c.id, L);
    tic();
    if (B.reg) B.reg.carte++;
    navigator.vibrate && navigator.vibrate(8);
    B.nota = (B.nota ?? -1) + 1;
    /* due carte in fila, poi tre, poi quattro: la melodia delle mosse cresce */
    if (B.nota) SU.bene(0.35);
    SU.fai("carta", c.id.split("|")[0], B.nota);
    sel = 0;
    q(".gx-ar").classList.remove("mira");
    mira(-1);
    guida();
    e.dataset.u = 0;
    /* la carta si stacca, si carica e diventa vernice */
    const m = G.mossa(c.id, c.su),
      bers = m.mira && el(a) ? centro(corpo(a), 0.45) : [innerWidth / 2, p0[1] - 130],
      vx = bers[0] - p0[0];
    e.style.zIndex = 90;
    muovi(e, [{ opacity: 1, translate: "0 0", scale: "1", rotate: "0deg" }, { opacity: 1, translate: `${-vx * 0.05}px -14px`, scale: "1.1 .96", rotate: (vx > 0 ? -5 : 5) + "deg", offset: 0.38 }, { opacity: 1, translate: `${vx * 0.16}px -70px`, scale: ".62 1", rotate: (vx > 0 ? 14 : -14) + "deg", offset: 0.8 }, { opacity: 0, translate: `${vx * 0.24}px -96px`, scale: ".2 .5", rotate: (vx > 0 ? 22 : -22) + "deg" }], { duration: 230, fill: "forwards", easing: "ease-in" });
    setTimeout(() => e.remove(), piano.matches ? 0 : 230);
    setTimeout(() => B && schizza([p0[0] + vx * 0.2, p0[1] - 80], TINTA[c.id.split("|")[0]], 9, 0.7, 1), 190);
    mano();
    B.ne.forEach(intento);
    /* le mosse grosse si prendono la scena: una volta a battaglia per carta */
    const solo = (m.c >= 2 || m.n > 5) && !(B.soli ||= {})[c.id] && (B.soli[c.id] = 1);
    racconta(L, [p0[0] + vx * 0.2, p0[1] - 80], TINTA[c.id.split("|")[0]], solo && !piano.matches ? c : 0);
  };
  /* IL TURBO (Luca, 1 gen 2027: "se lo fai a tempo... una carica che si carica sul lato... hai 10 secondi di vantaggio per fare delle cose"). Le carte giocate sul quarto riempiono il tubo; fuori tempo non si perde niente */
  const ORA = 95, // ms di margine prima e dopo
    aTempo = () => {
      let d = SU.battito();
      /* musica spenta: si va a occhio, con la goccia che pulsa */
      if (d === null) {
        const a = q(".gx-ba b").getAnimations()[0];
        if (!a) return (B.nota ?? 0) % 2 === 0; // movimento ridotto: una carta sì e una no
        d = ((a.currentTime + QUARTO / 2) % QUARTO) - QUARTO / 2;
      }
      return Math.abs(d) <= ORA;
    },
    tubo = () => {
      const e = q(".gx-tub");
      if (!e) return;
      const t = P().tb || 0,
        pieno = t >= G.TURBO.n && !q(".gx-har", B0);
      if (!B.turbo && q(".gx-har", B0)) return;
      e.style.setProperty("--p", B.turbo ? Math.min(1, 1 - turT / G.TURBO.ms) : t / G.TURBO.n);
      e.classList.toggle("pieno", pieno && !B.turbo);
      e.classList.toggle("va", !!B.turbo);
      /* il tasto bonus, il puntino sotto al canale: c'è sempre, si accende quando il canale è pieno */
      const s = q(".gx-spa"),
        si = pieno && !B.turbo;
      s.classList.toggle("va", !!B.turbo);
      if (s.classList.toggle("pieno", si) && !s.dataset.si) balla();
      s.dataset.si = si ? 1 : "";
      e.setAttribute("aria-label", B.turbo ? "DROP acceso" : pieno ? "Attiva DROP" : `DROP, ${t} su ${G.TURBO.n}`);
    },
    /* "Harmony" esce dove hai giocato la carta, si legge, poi si sfuma una lettera alla volta dentro al tubo: ogni lettera che arriva lo riempie un po' (Luca, 1 gen 2027) */
    carica = da => {
      const e = q(".gx-tub");
      if (!e) return;
      const prima = P().tb || 0,
        t = G.aTempo(B);
      SU.bene(0.3);
      SU.fai("atempo");
      onda(da, "#6fd6ff", 90, 7);
      const b = B,
        w = document.createElement("b"),
        arriva = n => {
          if (b !== B || !aperto || B.turbo || !t) return;
          e.style.setProperty("--p", Math.min(t, prima + n) / G.TURBO.n);
          muovi(e, [{ scale: "1" }, { scale: "1.2 1.05" }, { scale: "1" }], { duration: 130 });
        };
      w.className = "gx-har";
      w.setAttribute("aria-hidden", "true");
      w.innerHTML = [..."Harmony"].map(x => `<i>${x}</i>`).join("");
      B0.append(w);
      const L = [...w.children],
        W = w.offsetWidth,
        x = Math.max(W / 2 + 10, Math.min(innerWidth - W / 2 - 10, da[0])),
        y = Math.max(150, da[1] - 130),
        [ax, ay] = centro(e, 0.45);
      w.style.left = x - W / 2 + "px";
      w.style.top = y + "px";
      if (piano.matches) return tubo(), void setTimeout(() => w.remove(), 700);
      w.animate([{ scale: "0.5", opacity: 0 }, { scale: "1.18", opacity: 1, offset: 0.6 }, { scale: "1", opacity: 1 }], { duration: 190, easing: "ease-out" });
      L.forEach((l, i) => {
        const r = l.getBoundingClientRect(),
          dx = ax - (r.left + r.width / 2),
          dy = ay - (r.top + r.height / 2),
          /* le lettere partono una per sedicesimo, così arrivano a tempo anche loro */
          f = l.animate([{ transform: "none", opacity: 1 }, { transform: `translate(${dx * 0.35}px, ${dy * 0.35 - 46}px) scale(1.1) rotate(${i % 2 ? 10 : -10}deg)`, opacity: 1, offset: 0.45 }, { transform: `translate(${dx}px, ${dy}px) scale(.25)`, opacity: 0.15 }], { duration: 430, delay: 330 + i * 54, fill: "both", easing: "cubic-bezier(.5,0,.8,.6)" });
        f.onfinish = () => arriva((i + 1) / L.length);
      });
      setTimeout(() => {
        w.remove();
        if (b !== B || !aperto) return;
        tubo();
        if (t !== G.TURBO.n || B.turbo) return;
        const a = centro(e);
        schizza(a, "#6fd6ff", 22, 1);
        onda(a, "#6fd6ff", 110, 8);
        /* si accende: l'asta si allunga e cade sul puntino, che rimbalza */
        muovi(e, [{ scale: "1", rotate: "0deg" }, { scale: "1.25 .8", rotate: "0deg", offset: 0.18 }, { scale: ".95 1.12", rotate: "-9deg", offset: 0.42 }, { scale: "1.08 .95", rotate: "7deg", offset: 0.66 }, { scale: "1", rotate: "0deg" }], { duration: 620, easing: "ease-out" });
        muovi(q(".gx-spa"), [{ scale: "1" }, { scale: ".7", offset: 0.18 }, { scale: "1.4", offset: 0.48 }, { scale: ".94", offset: 0.74 }, { scale: "1" }], { duration: 620, easing: "ease-out" });
        guida();
      }, 330 + L.length * 54 + 400);
    },
    corri = v => {
      B0.classList.toggle("turbo", v);
      SU.corre(v);
      /* la pioggia e chi balla vanno al doppio, sempre sul tempo */
      [BG, SC].forEach(x => x.getAnimations({ subtree: true }).forEach(a => a.animationName && (a.playbackRate = v ? 2 : 1)));
      v || balla();
    },
    turbo = () => {
      if (!B || B.fine) return;
      /* mentre tocca a loro si può già chiamare: parte appena torna il tuo turno */
      if (ferma) return void ((P().tb || 0) >= G.TURBO.n && !chiesto && ((chiesto = B), SU.fai("tocco"), q(".gx-spa").classList.add("chiesto")));
      const L = G.accendi(B);
      if (!L) return SU.fai("no"), void (B.turbo || dici("Gioca le carte quando la goccia <b>pulsa</b>: il DROP si carica."));
      rec("t");
      S.tq = 9;
      turT = -1100; // i dieci secondi partono dopo il raggio
      SU.bene(1);
      SU.fai("turbo");
      const p = centro(q(".gx-spa"));
      onda(p, "#6fd6ff", 200, 12);
      schizza(p, "#6fd6ff", 30, 1.5, 1);
      navigator.vibrate && navigator.vibrate(14);
      racconta(L, null, "#6fd6ff");
      corri(true);
      tubo();
      mano();
      dici("");
    };
  let turT = 0,
    chiesto = null;
  /* i dieci secondi corrono solo mentre tocca a te */
  setInterval(() => {
    if (chiesto && (chiesto !== B || !ferma)) {
      const si = chiesto === B;
      chiesto = null;
      q(".gx-spa") && q(".gx-spa").classList.remove("chiesto");
      si && turbo();
    }
    if (!B0.classList.contains("turbo")) return;
    if (!B) return corri(false);
    if (aperto && !document.hidden && B.turbo && !B.fine && FO.hidden) {
      turT += 100;
      if (turT < G.TURBO.ms) return tubo();
      B.turbo = false;
    } else if (B.turbo && !B.fine) return;
    corri(false);
    tubo();
    B.fine || (mano(), sel && scegli(sel));
  }, 100);
  /* mette in fila quello che è successo e lo anima */
  const racconta = (L, da, col, solo) => {
    inCoda++;
    const b = B;
    coda = coda
      .then(() => b === B && anima(L, da, col, solo))
      .catch(() => {}) // se un'animazione salta, allinea() rimette in pari la scena
      .then(() => {
        inCoda--;
        if (b === B && !inCoda && aperto) allinea();
      });
    return coda;
  };
  /* L'ASSOLO: la carta prende il centro del palco coi fari del suo colore, poi esplode in vernice */
  const assolo = async (c, col) => {
    const e = document.createElement("div"),
      k = P().chi;
    e.className = "gx-aso c-" + c.id.split("|")[0];
    e.setAttribute("aria-hidden", "true");
    e.style.setProperty("--t", col);
    e.innerHTML = `<i></i><span>${D.faccia(c.id)}</span>`;
    const r = q(".gx-ar").getBoundingClientRect();
    e.style.top = r.top + r.height * 0.5 + "px";
    e.style.setProperty("--aw", Math.min(210, r.height * 0.5, innerWidth * 0.42) + "px");
    B0.append(e);
    SU.fai("su");
    /* esplode sul quarto: la carta aspetta la battuta gonfiandosi */
    const ms = riga(piano.matches ? 0 : 400, 3);
    e.style.setProperty("--ad", ms + 30 + "ms");
    SU.tra(ms, "colpo", 14);
    await dormi(ms);
    const p = centro(q("span", e));
    e.remove();
    schizza(p, col, 40, 1.7, 1);
    onda(p, col, 150, 8);
    return p;
  };
  /* la voce: cerchi che partono da chi canta, e note che li seguono. Più note, più cerchi (Luca, 1 gen 2027: "da adesso in poi cantano verso qualcuno") */
  const voce = (da, a, col, ms, n) => {
    if (piano.matches) return dormi(ms);
    const an = (Math.atan2(a[1] - da[1], a[0] - da[0]) * 180) / Math.PI,
      N = Math.min(5, 2 + Math.floor(n / 5)),
      T = Math.max(ms, 170),
      tr = ([x, y]) => `translate(${x}px, ${y}px) translate(-50%, -50%)`;
    for (let i = 0; i < N; i++) {
      const e = document.createElement("i"),
        nota = i % 2;
      e.className = nota ? "gx-can" : "gx-voc";
      e.style.setProperty("--c", col);
      if (nota) e.textContent = i % 4 > 1 ? "♫" : "♪";
      B0.append(e);
      const su = [(da[0] + a[0]) / 2, (da[1] + a[1]) / 2 - (nota ? 50 + Math.random() * 40 : 0)],
        g = nota ? 0 : an;
      const f = e.animate([{ transform: `${tr(da)} rotate(${g}deg) scale(.5)`, opacity: 0.6 }, { transform: `${tr(su)} rotate(${g + (nota ? 14 : 0)}deg) scale(1.1)`, opacity: 1, offset: 0.5 }, { transform: `${tr(a)} rotate(${g}deg) scale(${1.1 + Math.min(0.9, n / 22)})`, opacity: 0.15 }], { duration: T + 160, delay: i * 45, easing: "cubic-bezier(.3,.2,.6,1)", fill: "both" });
      f.onfinish = f.oncancel = () => e.remove();
    }
    return dormi(ms);
  };
  const anima = async (L, da, col, solo) => {
    let volo = null,
      chiC = -1; // chi sta colpendo
    if (solo) da = (await assolo(solo, col)) || da;
    for (const x of L) {
      if (!aperto || !B) return;
      const e = el(x.a),
        c = e && corpo(x.a);
      if (x.t === "gioca") volo = { x };
      else if (x.t === "colpo") {
        if (x.a >= 0) {
          const p = centro(c, 0.45),
            gr = x.n > 11,
            k = Math.min(1.6, 0.5 + x.n / 16);
          const ms = riga(x.sp ? 50 : volo && volo.f ? 100 : 115, gr ? 2 : 1);
          SU.tra(ms, x.n ? "colpo" : "parato", x.n);
          if (!da || x.sp) await dormi(ms);
          else await voce(da, p, col || "#ff3f9d", ms, x.n);
          if (!aperto || !B) return;
          if (volo) volo.f = 1;
          const K = col || "#ff3f9d";
          schizza(p, K, 8 + Math.min(16, x.n * 0.8), 0.6 + k * 0.3);
          if (x.n > 5) onda(p, K, 60 + x.n * 5, 6 + k * 4);
          macchia(p[0] + (Math.random() - 0.5) * 60, p[1] + (Math.random() - 0.7) * 70, 12 + x.n * 1.3, K, 1);
          accende(K, gr ? 0.75 : 0.4);
          if (gr) forte(k, -1);
          /* non prende una botta: la musica gli entra, si gonfia, si colora e si tira indietro a tempo */
          const d = 5 + Math.min(20, x.n),
            lu = `drop-shadow(0 0 ${8 + d}px ${K})`;
          muovi(c, [{ transform: "none", filter: "none" }, { transform: "scale(1.09,1.05) translateY(-3px)", filter: `${lu} saturate(1.5)`, offset: 0.25 }, { transform: `translateX(${d}px) rotate(${2 + k * 2}deg)`, filter: lu, offset: 0.5 }, { transform: `translateX(${d * 0.4}px) rotate(-${1 + k}deg)`, offset: 0.75 }, { transform: "none", filter: "none" }], { duration: 420 + (gr ? 130 : 0) });
          AM.sente("colpo", x.n);
          if (gr && navigator.vibrate) navigator.vibrate(18);
        } else {
          const p = centro(c, 0.45);
          const ms = riga(x.sp ? 50 : 110, x.n > 8 ? 2 : 1);
          SU.bene(x.n ? (x.n > 8 ? -1.5 : -0.8) : 0.7);
          SU.tra(ms, x.n ? "subito" : "parato", x.n);
          if (x.sp || chiC < 0 || !B.ne[chiC]) await dormi(ms);
          else await lancia(centro(corpo(chiC), 0.45), p, "#050607", ms, 12 + Math.min(12, x.n), 24);
          if (!aperto || !B) return;
          if (!x.sp) schizza(p, x.n ? "#050607" : "#9fd8ff", 14 + x.n, 1 + x.n / 30), x.n > 5 && onda(p, x.n ? "#ff2447" : "#9fd8ff", 60 + x.n * 4, 8);
          muovi(c, [{ transform: "translateX(-5px) scale(.9,1.08)", filter: "brightness(2.6)" }, { transform: `translateX(-${12 + x.n * 0.6}px) rotate(-${4 + x.n * 0.2}deg)`, offset: 0.3 }, { transform: "translateX(3px)", offset: 0.75 }, { transform: "none", filter: "none" }], { duration: 340 });
          if (x.n) accende("#050607", 0.5);
          if (x.n > 8) VER.ferma(70), forte(Math.min(1.5, x.n / 12), 1), muovi(SC, [{ transform: "none" }, { transform: "translate(-9px,5px)" }, { transform: "translate(7px,-4px)" }, { transform: "translate(-4px,2px)" }, { transform: "none" }], { duration: 260 });
          if (x.n) AM.sente("ahi", x.n);
          if (x.n && navigator.vibrate) navigator.vibrate(25);
        }
        V[x.a].vita = Math.max(0, V[x.a].vita - x.n);
        V[x.a].s = Math.max(0, V[x.a].s - x.s);
        numero(c, x.n ? (x.a < 0 ? "-" : "+") + x.n + (x.a < 0 ? "" : " ♪") : "Coperto", (x.n ? (x.a < 0 ? "ma" : "da") : "pa") + (x.n > 11 ? " gro" : ""));
        barra(x.a);
        await dormi(x.sp ? 50 : 90);
      } else if (x.t === "raggio") {
        /* IL RAGGIO (Luca, 1 gen 2027: "spari un raggio di 80 contro il nemico"): l'acqua del canale entra in chi hai scelto, che si carica, e sul quarto esce tutta in un colpo solo */
        const io = corpo(-1),
          da = centro(io, 0.42),
          a = centro(c, 0.45),
          ms = riga(piano.matches ? 0 : 360, 3),
          col = "#6fd6ff";
        for (let g = 0; g < 3; g++) setTimeout(() => B && aperto && lancia(centro(q(".gx-tub"), 0.4), da, col, 200, 16, 30), g * 70);
        muovi(io, [{ transform: "none", filter: "none" }, { transform: "scale(1.1,.86)", filter: "drop-shadow(0 0 26px #6fd6ff) brightness(1.3)" }], { duration: ms, easing: "ease-in" });
        muovi(BG, [{ filter: "none" }, { filter: "brightness(.25)", offset: 0.35 }, { filter: "brightness(.25)", offset: 0.6 }, { filter: "none" }], { duration: ms + 520 });
        SU.tra(ms, "meta");
        SU.tra(ms, "colpo", 14);
        await dormi(ms);
        if (!aperto || !B) return;
        const r = document.createElement("i"),
          dx = a[0] - da[0],
          dy = a[1] - da[1];
        r.className = "gx-getto";
        r.style.left = da[0] + "px";
        r.style.top = da[1] + "px";
        r.style.width = Math.hypot(dx, dy) + 30 + "px";
        r.style.rotate = Math.atan2(dy, dx) + "rad";
        r.innerHTML = "<u></u>";
        B0.append(r);
        muovi(r, [{ transform: "scale(0,.3)", opacity: 1 }, { transform: "scale(1,1.25)", opacity: 1, offset: 0.16 }, { transform: "scale(1,.9)", opacity: 1, offset: 0.34 }, { transform: "scale(1,1.1)", opacity: 1, offset: 0.52 }, { transform: "scale(1,.95)", opacity: 1, offset: 0.72 }, { transform: "scale(1,0)", opacity: 0.6 }], { duration: 620, fill: "forwards" });
        setTimeout(() => r.remove(), 640);
        muovi(io, [{ transform: "translateX(-22px) rotate(-7deg)" }, { transform: "translateX(-14px) rotate(-5deg)", offset: 0.7 }, { transform: "none" }], { duration: 620 });
        muovi(SC, [{ transform: "none" }, { transform: "translate(-9px,5px)" }, { transform: "translate(8px,-5px)" }, { transform: "translate(-5px,3px)" }, { transform: "none" }], { duration: 420 });
        muovi(c, [{ transform: "none", filter: "none" }, { transform: "translateX(34px) rotate(9deg) scale(1.1,.94)", filter: `drop-shadow(0 0 30px ${col}) saturate(1.5)`, offset: 0.2 }, { transform: "translateX(28px) rotate(6deg) scale(1.06,.97)", offset: 0.7 }, { transform: "none", filter: "none" }], { duration: 700 });
        forte(1.7, 1);
        accende(col, 1);
        navigator.vibrate && navigator.vibrate([40, 20, 60]);
        for (let g = 0; g < 4; g++) setTimeout(() => B && aperto && (schizza(a, g % 2 ? "#2fa9ec" : col, 30, 1.7), g || onda(a, col, 260, 16)), g * 110);
        macchia(a[0], a[1], 30, "#2fa9ec", 1);
        V[x.a].vita = Math.max(0, V[x.a].vita - x.n);
        V[x.a].s = Math.max(0, V[x.a].s - x.s);
        numero(c, "+" + G.TURBO.note + " ♪", "da gro rag");
        barra(x.a);
        await dormi(560);
      } else if (x.t === "cola") {
        const ms = riga(20, 1);
        SU.tra(ms, "colata");
        await dormi(ms);
        if (!aperto || !B) return;
        schizza(centro(c, 0.6), "#38b8ff", 14, 0.7);
        V[x.a].vita = Math.max(0, V[x.a].vita - x.n);
        numero(c, x.a < 0 ? "-" + x.n : "+" + x.n + " ♪", "co");
        barra(x.a);
        await dormi(150);
      } else if (x.t === "stato") {
        const ms = riga(10);
        SU.tra(ms, x.k === "s" || x.k === "Ps" ? "scudo" : x.k === "k" ? "colata" : "wvqzbm".includes(x.k) ? "male" : "su");
        await dormi(ms);
        if (!aperto || !B) return;
        if (x.k === "s") {
          V[x.a].s += x.n;
          barra(x.a);
        }
        if (x.k === "r") {
          V[x.a].vita += x.n;
          barra(x.a);
        }
        const T = { s: "Scudo ", h: "Hype +", k: "Colata ", w: "Stonato, turni ", v: "Scoperto, turni ", r: "Vita +", b: "Battiti +", Ph: "Hype ogni turno +", Ps: "Scudo ogni turno +", Pp: "Carte ogni turno +", Pb: "Battiti ogni turno +", q: "Carta in meno", bm: "Battito in meno", z: "Silenzio nel mazzo" }[x.k];
        numero(c, "qz".includes(x.k) || x.k === "bm" ? T : T + x.n, "st s-" + x.k);
        muovi(c, x.a < 0 && "wvqzbm".includes(x.k) ? [{ transform: "none" }, { transform: "rotate(-4deg)" }, { transform: "rotate(3deg)" }, { transform: "none" }] : [{ transform: "none" }, { transform: "translateY(-9px) scale(1.04)" }, { transform: "none" }], { duration: 280 });
        stati(x.a);
        await dormi(75);
      } else if (x.t === "drop") {
        /* il pezzo si ferma, buio, e poi cade tutto insieme */
        const f = corpo(-1),
          ms = riga(piano.matches ? 0 : 520, 3);
        bat();
        muovi(BG, [{ filter: "none" }, { filter: "brightness(.04)", offset: 0.25 }, { filter: "brightness(.04)", offset: 0.58 }, { filter: "brightness(1.9) saturate(1.6)", offset: 0.66 }, { filter: "none" }], { duration: ms * 1.6 });
        muovi(f, [{ transform: "none" }, { transform: "scale(1.2,.74)", offset: 0.7 }, { transform: "scale(1.22,.72)" }], { duration: ms });
        SU.tra(ms, "meta");
        await dormi(ms);
        if (!aperto || !B) return;
        insegna(G.DROP[P().chi].n, 1);
        ["#21e27c", "#ff3f9d", "#38b8ff", "#f5b23a"].forEach((c, i) => schizza(centro(f, 0.45), c, 34, 1.5 + i * 0.25));
        onda(centro(f, 0.5), "#ff3f9d", 330, 18);
        forte(1.7, 1);
        accende("#ff3f9d", 1);
        muovi(f, [{ transform: "translateY(-54px) scale(.9,1.16)" }, { transform: "scale(1.15,.86)", offset: 0.6 }, { transform: "none" }], { duration: 520 });
        navigator.vibrate && navigator.vibrate([30, 40, 50]);
        await dormi(300);
      } else if (x.t === "bis") {
        /* la Fusione di prima: questa carta rifà tutto */
        const f = corpo(-1);
        numero(f, "×2", "st s-h");
        onda(centro(f, 0.5), TINTA.fus, 130, 9);
        if (volo) volo.f = 0;
        await dormi(190);
      } else if (x.t === "cresce") {
        const f = corpo(-1);
        numero(f, "+" + x.n + " la prossima", "st s-h");
        onda(centro(f, 0.5), TINTA.sta, 110, 8);
        await dormi(120);
      } else if (x.t === "onore") {
        /* entra la Platinum, e da lì ogni carta sua ne fa partire un pezzo: il colpo parte dal suo nome */
        col = TINTA.pla;
        stati(-1);
        const f = q(".gx-st .i-og", el(-1));
        if (!f) continue;
        const p = centro(f);
        da = p;
        if (volo) volo.f = 0;
        muovi(f, [{ scale: "1" }, { scale: x.su ? "1.9" : "1.45", offset: 0.35 }, { scale: "1" }], { duration: x.su ? 620 : 300 });
        if (x.su) {
          onda(centro(corpo(-1), 0.5), col, 230, 13);
          schizza(centro(corpo(-1), 0.5), col, 46, 1.8);
          accende(col, 1);
          muovi(corpo(-1), [{ transform: "none" }, { transform: "scale(1.16,.84)", offset: 0.2 }, { transform: "translateY(-34px) scale(.94,1.1)", offset: 0.5 }, { transform: "none" }], { duration: 560 });
          da = null;
          await dormi(360);
        } else await dormi(70);
      } else if (x.t === "mossa") {
        const s = q(".gx-in", e);
        chiC = x.a;
        muovi(s, [{ scale: 1 }, { scale: 1.45 }, { scale: 1, opacity: 0.2 }], { duration: 320 });
        if (x.o.a) {
          const d = (e.closest(".gx-ar").clientWidth || 300) * 0.16;
          muovi(c, [{ transform: "none" }, { transform: "translateX(14px) scale(.94,1.06)", offset: 0.35 }, { transform: `translateX(-${d}px) scale(1.12,.95)`, offset: 0.6 }, { transform: "none" }], { duration: 430 });
          await dormi(180);
        } else await dormi(120);
      } else if (x.t === "giu") {
        const ms = riga(10);
        SU.bene(1);
        SU.tra(ms, "giu");
        await dormi(ms);
        if (!aperto || !B) return;
        const im = q("img", e),
          K = G.NEMICI[B.ne[x.a].t].col,
          ult = B.ne.every(n => n.vita <= 0);
        /* l'ultimo se ne va al rallentatore */
        if (ult) VER.rallenta(0.35, 650), forte(1.3, -1), accende(K, 0.9);
        /* il Silenzio si scioglie nei colori, gli altri se ne vanno ballando con le note dietro */
        if (G.NEMICI[B.ne[x.a].t].boss && VER.sciogli(im, im.getBoundingClientRect(), K)) e.classList.add("sci");
        const p = centro(c, 0.5);
        schizza(p, K, 26, 1.2);
        voce(p, [p[0] + 130, p[1] - 120], K, 0, 20);
        e.classList.add("giu");
        scrivi(q(".gx-in", e), "");
        if (ult) AM.sente("vinta");
        navigator.vibrate && navigator.vibrate([15, 30, 30]);
        await dormi(ult ? 420 : 240);
      } else if (x.t === "meta") {
        const ms = riga(30, 3);
        SU.tra(ms, "meta");
        await dormi(ms);
        if (!aperto || !B) return;
        e.classList.add("meta");
        const p = centro(c, 0.4),
          n = B.ne[x.a],
          F = G.NEMICI[n.t].fasi,
          vt = F[x.f - 1].voto,
          im = q("img", e);
        /* la fase battuta si scioglie nel suo colore, e lui risale dal nero in quello nuovo */
        if (VER.sciogli(im, im.getBoundingClientRect(), VOTO[vt])) e.classList.add("sci");
        scrivi(q(".gx-in", e), "");
        V[x.a] = { vita: x.max, s: 0, max: x.max };
        VER.ferma(120);
        muovi(BG, [{ filter: "none" }, { filter: "brightness(.05)", offset: 0.12 }, { filter: "brightness(1)", offset: 0.3 }, { filter: "brightness(.05)", offset: 0.42 }, { filter: "brightness(1.1)", offset: 0.7 }, { filter: "none" }], { duration: 900 });
        muovi(c, [{ transform: "none" }, { transform: "scale(.8,1.15)", offset: 0.25 }, { transform: "scale(1.3,1.2)", offset: 0.5 }, { transform: "none" }], { duration: 800 });
        schizza(p, "#050607", 60, 2);
        onda(p, "#ff2447", 200, 14);
        setTimeout(() => B && (onda(p, VOTO[vt], 260, 12), schizza(p, VOTO[vt], 40, 2), forte(1.6, 1)), 330);
        await dormi(620);
        if (!aperto || !B) return;
        e.classList.remove("sci");
        fasi();
        barra(x.a);
        stati(x.a);
        mano();
        muovi(c, [{ transform: "translateY(70%) scale(1.25,.1)", opacity: 0 }, { opacity: 1, offset: 0.2 }, { transform: "translateY(0) scale(.86,1.2)", offset: 0.66 }, { transform: "scale(1.08,.94)", offset: 0.82 }, { transform: "none" }], { duration: 720 });
        insegna(fase(n).n, 1, F[x.f].voto);
        AM.libera(x.f);
        regola(n);
        await dormi(900);
      } else if (x.t === "muto") {
        /* ha sentito il tuo genere: da adesso quelle carte pesano */
        const t = TINTA[x.k];
        onda(centro(c, 0.4), t, 220, 12);
        SU.fai("male");
        numero(c, GENERE[x.k] + " muto", "st s-z");
        await dormi(260);
      } else if (x.t === "turno" && x.n > 1) {
        B.nota = -1;
        SU.capo();
        B0.classList.remove("loro");
        const g = q(".gx-ba");
        schizza(centro(g, 0.6), "#21e27c", 10, 0.6);
        muovi(g, [{ transform: "scale(.7)" }, { transform: "scale(1.3)" }, { transform: "none" }], { duration: 380 });
        SU.calmo();
        SU.fai("pesca", B.mano.length);
        balla();
        guida();
        mano();
        allinea();
        const bo = B.ne.find(n => n.vita > 0 && fase(n));
        bo && regola(bo);
      } else if (x.t === "fine") {
        B0.classList.remove("loro");
        if (x.x > 0) {
          /* si riaccendono i fari e il tuo salta */
          const f = corpo(-1);
          muovi(f, [{ transform: "none" }, { transform: "scale(1.14,.82)", offset: 0.2 }, { transform: "translateY(-46px) scale(.94,1.1) rotate(-7deg)", offset: 0.5 }, { transform: "scale(1.16,.84)", offset: 0.8 }, { transform: "none" }], { duration: 560, delay: 120 });
          muovi(BG, [{ filter: "brightness(1)" }, { filter: "brightness(1.2) saturate(1.3)", offset: 0.4 }, { filter: "brightness(1.15)" }], { duration: 700 });
        } else muovi(BG, [{ filter: "brightness(1)" }, { filter: "brightness(.1) saturate(0)" }], { duration: 600, fill: "forwards" }), setTimeout(() => BG.getAnimations().forEach(a => a.cancel()), 1300);
        await dormi(680);
        if (!aperto || !B) return;
        return x.x > 0 && P().tipo !== "boss" ? passaggio(() => fine(x.x)) : fine(x.x);
      }
    }
    if (da && volo && !volo.f && volo.x.a < 0) schizza(da, col, 12, 0.8);
  };
  /* LA PARATA (Luca, 1 gen 2027: "meno monotono e più interattivo"): un cerchio si stringe su di te e si chiude sul tempo della musica. Tocchi dove vuoi (o spazio) quando combacia. Un tocco solo a colpo: chi picchia a caso sbaglia. I colpi in fila arrivano uno dietro l'altro */
  let tocco = null;
  const TEMPO = [160, 65]; // ms dalla riga: a tempo, perfetta
  const para = x => (x.r === "rumore" ? rumore(x) : cerchio({ ...x, su: -1 }));
  /* OGNI NEMICO HA IL SUO RITMO, preso da quello che è: Skip salta indietro, Buffering e Pausa si bloccano a metà, Fischio è svelto, Zero Tacche scende a scatti, Muto e il Silenzio lo coprono di nero. IL TRUCCO SI DEVE VEDERE (Luca, 1 gen 2027: "devo capire che me lo stai facendo fare tu"): in quel momento il nemico si muove, dice cosa fa e lo fa sul cerchio (trucco). Il cerchio non sparisce mai. Tutti si chiudono sul tempo */
  const RITMI = {
    salta: [{ scale: 2.9, opacity: 0 }, { opacity: 1, offset: 0.12 }, { scale: 1.45, opacity: 1, offset: 0.42 }, { scale: 2.5, opacity: 1, offset: 0.425 }, { scale: 1, opacity: 1 }],
    ferma: [{ scale: 2.9, opacity: 0 }, { opacity: 1, offset: 0.12 }, { scale: 1.95, opacity: 1, offset: 0.34 }, { scale: 1.95, opacity: 1, offset: 0.7 }, { scale: 1, opacity: 1 }],
    buio: [{ scale: 2.9, opacity: 0 }, { opacity: 1, offset: 0.12 }, { opacity: 1, offset: 0.5 }, { opacity: 0.5, offset: 0.56 }, { scale: 1, opacity: 0.5 }],
    tacche: [{ scale: 2.9, opacity: 1 }, { scale: 2.9, opacity: 1, offset: 0.332 }, { scale: 2.25, opacity: 1, offset: 0.334 }, { scale: 2.25, opacity: 1, offset: 0.665 }, { scale: 1.6, opacity: 1, offset: 0.667 }, { scale: 1.6, opacity: 1, offset: 0.98 }, { scale: 1, opacity: 1 }]
  };
  const QUARTO = 60000 / 140;
  const COME = { salta: "Skip ti rimanda indietro il cerchio.", ferma: "Ti blocca il cerchio a metà, poi riparte.", svelto: "Questo è svelto.", tacche: "Il cerchio scende a scatti, uno per tacca.", buio: "Ti copre il cerchio di nero, ma lui continua a stringersi." };
  /* il nemico che fa il trucco: salta, parla nel suo colore e mette le mani sul cerchio, nell'istante esatto in cui il ritmo cambia */
  const trucco = (ri, a, e, ms) => {
    const b = B,
      n = B.ne[a],
      N = G.NEMICI[n.t],
      col = n.t === "silenzio" ? "#fff" : N.col,
      vivo = () => b === B && aperto && e.isConnected && !e.classList.contains("preso"),
      al = (q, f) => setTimeout(() => vivo() && f(), ms * q),
      dice = (t, d = 900) => {
        const r = corpo(a).getBoundingClientRect(),
          o = B0.getBoundingClientRect(),
          s = document.createElement("b");
        s.className = "pa-di";
        s.textContent = t;
        s.style.setProperty("--c", col);
        B0.append(s);
        s.style.left = Math.max(s.offsetWidth / 2 + 8, Math.min(o.width - s.offsetWidth / 2 - 8, r.left - o.left + r.width / 2)) + "px";
        s.style.top = r.top - o.top + r.height * 0.3 + "px";
        setTimeout(() => s.remove(), d);
      },
      mossa = k => {
        muovi(corpo(a), k, { duration: 320 });
        onda(centro(corpo(a), 0.5), N.col, 150, 10);
      },
      su = h => e.insertAdjacentHTML("beforeend", h);
    if (ri === "salta")
      al(0.42, () => {
        dice("Skip!");
        SU.fai("no");
        mossa([{ transform: "none" }, { transform: "translateX(-46px) scale(1.18,.9)", offset: 0.25 }, { transform: "translateX(20px)", offset: 0.6 }, { transform: "none" }]);
        su('<s class="pa-f1"></s><s class="pa-f2"></s>');
        lancia(centro(q("i", e), 0.5), centro(corpo(a), 0.5), col, 220, 10, 40);
      });
    else if (ri === "ferma") {
      al(0.34, () => {
        dice(n.t === "pausa" ? "Pausa" : "Buffering...", ms * 0.36);
        SU.fai("no");
        mossa([{ transform: "none" }, { transform: "scale(1.16,1.16)", offset: 0.4 }, { transform: "none" }]);
        e.classList.add("bloc");
        su(n.t === "pausa" ? '<s class="pa-pz"></s>' : '<s class="pa-bf"></s>');
      });
      al(0.7, () => {
        e.classList.remove("bloc");
        q("s", e) && q("s", e).remove();
        SU.fai("su");
      });
    } else if (ri === "tacche") {
      su('<s class="pa-tc"><i></i><i></i><i></i></s>');
      dice("Zero Tacche", ms * 0.3);
      [0.333, 0.667, 0.985].forEach((q1, i) =>
        al(q1, () => {
          const t = e.querySelectorAll(".pa-tc i")[2 - i];
          t && t.classList.add("giu");
          i < 2 && SU.fai("colpo", 4);
          i < 2 && mossa([{ transform: "none" }, { transform: "translateY(12px) scale(1.1,.86)", offset: 0.3 }, { transform: "none" }]);
        })
      );
    } else if (ri === "svelto") {
      dice("Fiuuu!", 520);
      mossa([{ transform: "none" }, { transform: "translateX(-38px) scale(1.2,.88)", offset: 0.3 }, { transform: "none" }]);
    } else if (ri === "buio") {
      /* la vernice nera parte da lui e arriva sul cerchio, la musica si ovatta */
      al(0.36, () => {
        dice("Sssh!", ms * 0.5);
        mossa([{ transform: "none" }, { transform: "translateX(-30px) scale(1.14,.94)", offset: 0.3 }, { transform: "none" }]);
        lancia(centro(corpo(a), 0.45), centro(q("i", e), 0.5), "#050607", ms * 0.14, 30, 50);
      });
      al(0.5, () => {
        su('<s class="pa-ne"></s>');
        e.prepend(q(".pa-ne", e));
        schizza(centro(q("i", e), 0.5), "#050607", 26, 1.2);
        SU.ovatta(ms * 0.5);
      });
    }
  };
  const cerchio = x =>
    new Promise(fine => {
      const f = el(x.su);
      if (!f) return fine(0);
      const b = B,
        k = x.mio ? "ta" : "tp",
        ri = x.g || x.mio ? "" : x.r || "",
        nuovo = (S[k] || 0) < 3,
        mai = ri && !((S.tr ||= {})[ri]),
        ms = ri === "tacche" ? riga(0, 3) + 3 * QUARTO : riga(x.mio ? (nuovo ? 1100 : 470) : x.g ? 520 : ri === "svelto" ? 480 : ri ? (mai ? 1900 : 1500) : nuovo ? 1350 : 820, 3),
        e = document.createElement("div");
      let dato = -1;
      e.className = "pa-ra";
      e.innerHTML = "<i></i><u></u>";
      if (x.mio) e.classList.add("mio");
      else if (ri) e.classList.add("r-" + ri), e.style.setProperty("--c", B.ne[x.a].t === "silenzio" ? "#ff3f9d" : G.NEMICI[B.ne[x.a].t].col);
      f.append(e);
      if (ri) trucco(ri, x.a, e, ms);
      if (mai) dici(`${COME[ri]} <b>Tocca quando si chiude.</b>`);
      else if (nuovo) dici(x.mio ? "<b>Tocca quando il cerchio si chiude</b>: la voce arriva più forte." : "Il cerchio si stringe: <b>tocca quando si chiude</b>.");
      if (mai) S.tr[ri] = 1;
      const u = q("u", e),
        t0 = performance.now();
      u.animate(RITMI[ri] || [{ scale: 2.9, opacity: 0 }, { opacity: 1, offset: 0.2 }, { scale: 1, opacity: 1 }], { duration: ms, fill: "forwards", easing: "linear" });
      if (!x.g && !x.mio) muovi(corpo(x.a), [{ transform: "none" }, { transform: "translateX(16px) scale(.92,1.08)" }], { duration: ms, easing: "ease-in" });
      const chiudi = () => {
        clearTimeout(T);
        tocco = null;
        if (nuovo) S[k] = (S[k] || 0) + 1;
        if (nuovo || mai) salva(), dici("");
        setTimeout(() => e.remove(), 260);
        fine(b === B ? Math.max(0, dato) : 0);
      };
      tocco = quando => {
        const d = quando - t0 - ms;
        if (dato >= 0 || d < (x.mio ? -300 : -420)) return;
        dato = Math.abs(d) <= TEMPO[1] ? 2 : Math.abs(d) <= TEMPO[0] ? 1 : 0;
        const p = centro(q("i", e), 0.5),
          col = dato > 1 ? "#ffd24a" : dato ? (x.mio ? "#21e27c" : "#9fe8ff") : "#ff5a6e";
        u.getAnimations().forEach(a => a.pause());
        e.classList.add("q" + dato, "preso");
        numero(corpo(x.su), ["Fuori tempo", "A tempo", "Perfetto"][dato], "st pa-v q" + dato);
        if (dato) {
          SU.bene(dato);
          SU.fai(x.mio ? "su" : "parato", 9);
          onda(p, col, dato > 1 ? 170 : 110, dato > 1 ? 13 : 8);
          schizza(p, col, dato > 1 ? 30 : 14, dato > 1 ? 1.5 : 1);
          if (dato > 1) VER.ferma(60), SU.fai("perfetto");
          navigator.vibrate && navigator.vibrate(dato > 1 ? [12, 20, 20] : 12);
          x.mio || volaDrop(p, col);
        } else SU.fai("no");
        clearTimeout(T);
        T = setTimeout(chiudi, Math.max(60, -d));
      };
      let T = setTimeout(chiudi, ms + TEMPO[0]);
    });
  /* FAI RUMORE: l'ultimo colpo del Silenzio non si para, si copre. Due battute per toccare più in fretta che puoi, e il numero sopra la sua testa scende a ogni tocco */
  const rumore = x =>
    new Promise(fine => {
      const b = B,
        M = G.RUMORE,
        ms = riga(4 * QUARTO + 300, 3),
        e = document.createElement("div");
      let n = 0;
      e.className = "ru-mo";
      e.innerHTML = `<b>Fai rumore!</b><span><i></i></span>`;
      q(".gx-ar").append(e);
      dici("Tocca più in fretta che puoi: <b>ogni tocco ti salva 1 di vita</b>.");
      q("i", e).animate([{ scale: "1 1" }, { scale: "0 1" }], { duration: ms, fill: "forwards" });
      tocco = () => {
        if (n >= M) return;
        n++;
        const v = q(".gx-in b", el(x.a)),
          c = ["#21e27c", "#ff3f9d", "#38b8ff", "#f5b23a"][n % 4];
        if (v) v.textContent = Math.max(0, x.n - n);
        q("b", e).textContent = n >= M ? "Coperto!" : "-" + n;
        muovi(q("b", e), [{ scale: 1.35 }, { scale: 1 }], { duration: 120 });
        muovi(corpo(-1), [{ transform: "scale(1.08,.92)" }, { transform: "none" }], { duration: 110 });
        schizza(centro(corpo(-1), 0.4), c, 7, 0.9);
        SU.fai("carta", ["cur", "punk", "lava", "gold"][n % 4], n);
        navigator.vibrate && navigator.vibrate(8);
        if (n >= M) onda(centro(corpo(-1), 0.5), c, 260, 15), forte(0.9, 1);
      };
      setTimeout(() => {
        tocco = null;
        e.remove();
        dici("");
        fine(b === B ? n : 0);
      }, ms);
    });
  /* quello che hai parato va a caricare il Drop: si vede andarci */
  const volaDrop = (p, col) => {
    const d = q(".dr-op");
    if (d && !piano.matches) lancia(p, centro(d), col, 320, 9, 60).then(() => B && bat());
  };
  const drop = () => {
    const p = P();
    if (!p || !p.st) return;
    const D1 = G.DROP[p.chi];
    if ((p.dr || 0) < G.DROP.pieno)
      return foglio(`<h2>${D1.n}</h2><p class="st-rd">${D1.d}</p><p class="st-rd">Si carica con le carte che giochi e coi cerchi che prendi a tempo. Quando è pieno lo sganci tu, una volta, senza spendere battiti.</p><div class="gx-bt"><button type="button" class="btn" data-via>Ok</button></div>`);
    if (ferma || !B || B.fine || (p.chi === "droppino" && !B.suonate && !confermo())) return;
    const L = G.sgancia(B);
    if (!L) return;
    rec("d");
    tic();
    scegli(0);
    if (p.chi === "droppina") q(".gx-mn").querySelectorAll(".gx-c").forEach((e, i) => ((e.dataset.u = 0), muovi(e, [{ opacity: 1 }, { opacity: 0, translate: "0 -90px", rotate: (i - 2) * 14 + "deg" }], { duration: 260, delay: i * 22, fill: "forwards" }), setTimeout(() => e.remove(), 300 + i * 22)));
    racconta(L, null, "#ff3f9d").then(() => B && !B.fine && mano());
  };
  /* Cassa dritta conta le carte del turno: prima di giocarne una sarebbe buttata */
  const confermo = () => (dici("Prima gioca qualche carta: arrivano <b>8 note per ognuna</b>."), SU.fai("no"), false);
  const passa = () => {
    if (ferma || !B || B.fine) return;
    ferma = true;
    SU.fai("fine");
    rec("f");
    fissa();
    tic();
    /* buttati solo se c'era ancora una carta da giocarci */
    if (B.mano.some(c => G.costo(B, c) <= B.batt)) {
      SU.bene(-1);
      if (B.reg) B.reg.persi += B.batt;
    }
    scegli(0);
    q(".gx-pa").disabled = true;
    B0.classList.add("loro");
    /* le ultime carte finiscono di volare, poi tocca a loro */
    coda.then(async () => {
      if (!B || B.fine) return;
      const b = B,
        M = q(".gx-mn"),
        L = [],
        T = G.turno(B, L);
      /* in stagione le carte restano in mano, e a ogni colpo il turno si ferma ad aspettare la tua parata */
      let fatti = 0,
        r = T.next();
      if (!P().st) [...M.children].forEach((e, i) => {
        e.style.transitionDelay = i * 25 + "ms";
        e.style.setProperty("--x", M.clientWidth + "px");
        e.style.setProperty("--r", "25deg");
        e.style.opacity = 0;
        e.dataset.u = 0;
        setTimeout(() => e.remove(), 380);
      });
      while (!r.done) {
        await racconta(L.slice(fatti));
        fatti = L.length;
        if (b !== B || !aperto) return;
        const x = await para(r.value);
        if (b !== B || !aperto) return;
        rec("p" + x);
        r = T.next(x);
      }
      CO.turno(L);
      await racconta(L.slice(fatti));
      if (b !== B || B.fine) return;
      ferma = false;
      const p = q(".gx-pa");
      if (p) p.disabled = false;
    });
  };
  const fine = x => {
    const p = P(),
      b = B;
    if (!p || !b) return;
    segnaB(b);
    if (x < 0 || p.tipo === "boss") rec("E" + (x > 0 ? "v" : "p"));
    fissa();
    if (x > 0 && p.tipo !== "boss") {
      p.pr = G.vinta(p, b, p.tipo, tutte);
      B = null;
      return premio();
    }
    if (!p.st) S.g = (S.g || 0) + 1;
    if (x > 0 && !p.st) S.v = (S.v || 0) + 1;
    p.fase = "fine";
    p.ok = x > 0 ? 1 : 0;
    if (p.tipo === "boss") (p.voto = b.voto), p.st || (S.vo = Math.max(S.vo || 0, b.voto));
    if (p.st) ST.fatta(p);
    segnaP(p, x > 0 ? "v" : "p");
    if (x > 0) biglietti(Date.now().toString(36));
    B = null;
    salva();
    finale();
  };

  /* ---------- premi, backstage, incontri ---------- */
  const premio = () => {
    const p = P(),
      O = p.pr;
    if (p.an) return;
    p.fase = "premio";
    if (O.gad && !O.preso) {
      G.metti(p, O.gad);
      O.preso = 1;
    }
    if (!O.co) CO.offerte(p, O.carte), (O.co = 1);
    salva();
    regOn() && rec("O" + O.carte.map(recC).join(".") + "|" + (O.gad || ""));
    const g = O.gad && G.GADGET[O.gad],
      /* in stagione non entra nessuno: sale una delle tue */
      SU3 = O.su && O.su.length ? O.su.map(i => [p.mazzo[i][0], 1]) : null,
      OF = SU3 || O.carte.map(id => [id, 0]);
    scena(
      "premio",
      `<div class="gx-pr"><h2>${SU3 ? "Quale alzi?" : O.al >= 0 ? "Chi entra al suo posto?" : O.carte.length ? "Chi porti con te?" : "Un gadget per te"}</h2>${g ? `<div class="gx-ga2"><img src="${g.i}" alt=""><div><b>${g.n}</b><span>${g.d}</span></div></div>` : ""}${OF.length ? `<div class="gx-tre q${OF.length}">${OF.map(([id, su], i) => conTesto(id, su, `data-pr="${i}"`)).join("")}</div>${paroleDi(OF)}` : ""}<div class="gx-bt">${SU3 ? '<button type="button" class="btn" data-prendi disabled>Alzala</button>' : O.carte.length ? `<button type="button" class="btn" data-prendi disabled>Prendila</button><button type="button" class="btn k" data-avanti>${O.al >= 0 ? "Tieni quella di prima" : "Nessuna, grazie"}</button>` : '<button type="button" class="btn" data-avanti>Avanti</button>'}</div></div>`
    );
    SU.fai("premio");
    schizza([innerWidth / 2, innerHeight * 0.3], "#21e27c", 26, 1.4);
    schizza([innerWidth / 2, innerHeight * 0.3], "#ffd023", 26, 1.4);
  };
  const backstage = () => {
    const p = P();
    p.fase = "backstage";
    salva();
    const n = Math.min(p.max - p.vita, Math.round(p.max * 0.35));
    scena(
      "backstage",
      `<div class="gx-pr"><h2>Backstage</h2><div class="gx-due">${figura(p.chi)}</div><div class="gx-op"><button type="button" data-bk="vita"${n ? "" : " disabled"}>${ico("r")}<b>Riprendi fiato</b><span>${n ? `Recuperi ${n} di vita` : "Hai già tutta la vita"}</span></button><button type="button" data-bk="su">${ico("h")}<b>Alza il volume</b><span>Una carta diventa più forte fino alla fine</span></button>${p.st ? "" : `<button type="button" data-bk="cambia">${ico("p")}<b>Fai cambio</b><span>Dai la tua carta più debole e ne scegli una buona tra tre</span></button>`}</div></div>`
    );
  };
  /* OGNI SCELTA È UN GUADAGNO CHIARO (Luca, 31 dic 2026, giocando col suo esperto: "Taglia una carta... non va bene come regola. Cambiala"). Niente carte buttate e basta: o diventa più forte, o al suo posto ne entra una migliore. Quello che costa è scritto */
  const scritta = ([id, su]) => G.testo(G.mossa(id, su));
  /* dopo che una carta è salita: com'era e com'è adesso */
  const salite = L => {
    P().fase = "mappa";
    SU.fai("premio");
    return new Promise(ok => {
      foglio(
        `<h2>${L.length > 1 ? "Più forti" : "Più forte"} fino alla fine</h2><div class="gx-sal">${L.map(c => `<div>${cartaH(c[0], 1, { tag: "div" })}<p><s>${scritta([c[0], 0])}</s><b>${scritta(c)}</b></p></div>`).join("")}</div><button type="button" class="btn" data-via>Avanti</button>`
      );
      foChiudi = ok;
      raf(() => FO.querySelectorAll(".gx-sal > div > :first-child").forEach(e => schizza(centro(e), TINTA[L[0][0].split("|")[0]], 26, 1.2)));
    });
  };
  const daAlzare = c => !c[1] && c[0] !== G.SIL;
  const alza = async (p, quante, T) => {
    const L = [];
    for (let k = 0; k < Math.min(quante, Math.max(1, p.mazzo.filter(daAlzare).length)); k++) {
      const i = await scegliCarta(T[k], "su", c => daAlzare(c) && !L.includes(c));
      if (i < 0) return null;
      L.push(p.mazzo[i]);
    }
    L.forEach(c => (c[1] |= 1));
    return L;
  };
  /* una carta esce solo se ne entra una tra tre, da 3 gocce in su. Si può ancora dire di no: il mazzo cambia quando si prende quella nuova */
  const cambia = async p => {
    const i = await scegliCarta("Quale dai in cambio?");
    if (i < 0) return "no";
    p.pr = { carte: G.offri(p, p, tutte, 3, false, 2), al: i };
    return "premio";
  };
  const grande = (p, x) => {
    p.pr = { carte: G.offri(p, p, tutte, 1, false, 3), ...x };
    return "premio";
  };
  const INCONTRI = {
    barattolo: {
      c: "skizzo",
      t: "Il barattolo",
      o: [
        ["h", "Pucciane due", "Due carte più forti fino alla fine. Ti costa 7 di vita", async p => {
          const L = await alza(p, 2, ["Quale ci pucci?", "E la seconda?"]);
          if (!L) return "no";
          p.vita = Math.max(1, p.vita - 7);
          await salite(L);
        }],
        ["r", "Tieniti il barattolo", "Recuperi 10 di vita e la tua vita massima sale di 3", p => {
          p.max += 3;
          p.vita = Math.min(p.max, p.vita + 10);
        }]
      ]
    },
    cavo: {
      c: "droppino",
      t: "Il cavo staccato",
      o: [
        ["b", "Attacca il cavo", "Prendi una carta da almeno 5 gocce. In cambio entra anche un Silenzio, che occupa la mano e non si gioca", p => grande(p, { sil: 1 })],
        ["p", "Lascialo staccato", "Scegli una carta in più tra tre", p => {
          p.pr = { carte: G.offri(p, p, tutte, 3) };
          return "premio";
        }]
      ]
    },
    porta: {
      c: "droppina",
      t: "La porta di servizio",
      o: [
        ["b", "Passa di lì", "Prendi un gadget, vale per tutta la salita. Ti costa 12 di vita", p => {
          p.vita = Math.max(1, p.vita - 12);
          p.pr = { gad: G.gadget(p), carte: [] };
          return "premio";
        }],
        ["r", "Fai le scale", "La tua vita massima sale di 5", p => {
          p.max += 5;
          p.vita += 5;
        }]
      ]
    },
    prove: {
      c: "droppina",
      t: "Il soundcheck",
      o: [
        ["h", "Accorda una carta", "Diventa più forte fino alla fine", async p => {
          const L = await alza(p, 1, ["Quale accordi?"]);
          if (!L) return "no";
          await salite(L);
        }],
        ["p", "Cambia strumento", "Dai la tua carta più debole e ne scegli una buona tra tre", cambia],
        ["b", "Chiama un big", "Entra una carta da almeno 5 gocce. Ti costa 8 di vita", p => {
          p.vita = Math.max(1, p.vita - 8);
          return grande(p);
        }]
      ]
    }
  };
  /* in stagione il mazzo non cambia: dove entrava una carta, adesso una delle tue sale */
  const INS = {
    cavo: [
      ["b", "Attacca il cavo", "Tre tue carte a caso diventano più forti. In cambio entra un Silenzio, che occupa la mano e non si gioca", async p => {
        const L = G.salgono(p).map(i => p.mazzo[i]);
        L.forEach(c => (c[1] |= 1));
        p.mazzo.push([G.SIL, 0]);
        if (L.length) await salite(L);
      }],
      ["h", "Lascialo staccato", "Scegli una carta tra tre, diventa più forte", p => {
        p.pr = { carte: [], su: G.salgono(p) };
        return "premio";
      }]
    ],
    prove: [
      INCONTRI.prove.o[0],
      ["r", "Riposa la voce", "Recuperi 12 di vita", p => {
        p.vita = Math.min(p.max, p.vita + 12);
      }]
    ]
  };
  const scelte = p => (p.st && INS[p.inc]) || (INCONTRI[p.inc] || INCONTRI.cavo).o;
  const incontro = () => {
    const p = P(),
      N = INCONTRI[p.inc] || INCONTRI.cavo;
    p.fase = "incontro";
    salva();
    scena("incontro", `<div class="gx-pr"><h2>${N.t}</h2><div class="gx-due">${figura(N.c)}</div><div class="gx-op">${scelte(p).map(([k, b, s], i) => `<button type="button" data-inc="${i}">${ico(k)}<b>${b}</b><span>${s}</span></button>`).join("")}</div></div>`);
  };
  /* LA CARTA VERA PER CHI BATTE IL SILENZIO (Luca, 31 dic 2026 e 1 gen 2027): ogni vittoria vale una Gold dell'album pescata a caso tra quelle che non hai.
     S.r = le vittorie ancora da premiare, S.rv = quante ne sono già state segnate. Valgono anche le vittorie di prima del premio */
  const biglietti = ora => {
    const v = S.v || 0;
    if ((S.rv || 0) >= v) return false;
    const R = [...(S.r || [])];
    for (let n = Math.max(S.rv || 0, v - 6) + 1; n <= v; n++) R.push([(n === v && ora) || "v" + n]);
    S.r = R.slice(-6);
    S.rv = v;
    return true;
  };
  const daPrendere = () => !!(S.r || []).length && D.premi().length > 0;
  const vera2 = c => D.faccia(c.k + "|" + c.a);
  let viS = null; // la carta pescata
  /* il Silenzio l'ha coperta di nero: tre colpi, tre note, e la vernice nera si spacca e cola via. Chi non tocca la vede aprirsi da sola */
  const strappa = () => {
    const L = D.premi();
    if (!L.length || !(S.r || []).length) return titolo();
    const c = (viS = L[Math.floor(Math.random() * L.length)]),
      w = S.r[0][0],
      t = TINTA[c.k],
      p = P(),
      TUTTI = ["#21e27c", "#ffd023", "#ff3f9d", "#38b8ff"];
    D.prendi(w, c);
    S = D.leggi();
    scena(
      "strappo",
      `<div class="gx-str" style="--t:${t}"><i class="gx-rag" aria-hidden="true"></i><button type="button" class="gx-cov" data-colpo aria-label="Libera la tua carta Gold"><span class="gx-ca3">${vera2(c)}</span><canvas aria-hidden="true"></canvas></button><div class="gx-ami ch-${(p && p.chi) || chi}" aria-hidden="true">${figura((p && p.chi) || chi)}</div></div><div class="gx-bt" hidden>${
        D.ospite() ? '<button type="button" class="btn" data-entra>Entra e tienila per sempre</button>' : '<button type="button" class="btn" data-album>Mettila nell\'album</button>'
      }<button type="button" class="btn k" data-dopo>${daPrendere() ? "Apri la prossima" : "Rigioca"}</button></div>`
    );
    const o = q(".gx-str"),
      cv = q("canvas", o),
      cov = q(".gx-cov", o),
      W = cv.clientWidth,
      H = cv.clientHeight,
      dp = Math.min(2, devicePixelRatio || 1),
      g = cv.getContext("2d"),
      ca = q(".gx-ca3", o),
      mx = (W - ca.offsetWidth) / 2,
      my = (H - ca.offsetHeight) / 2;
    let colpi = 0,
      idle = 0;
    /* i telefoni più vecchi non hanno gli angoli tondi */
    const tondo = (q, ...a) => (q.roundRect ? q.roundRect(...a) : q.rect(...a.slice(0, 4)));
    cv.width = W * dp;
    cv.height = H * dp;
    g.scale(dp, dp);
    /* il guscio nero: bordo gonfio, gocce che pendono, un riflesso lungo come sul Silenzio */
    const guscio = (dx, su) => {
      const s = new Path2D(),
        b = 7 - dx;
      tondo(s, mx - b, my - b, W - 2 * mx + 2 * b, H - 2 * my + 2 * b, 20 - dx);
      for (let i = 0; i < 9; i++) {
        const x = mx + ((i + 0.5) / 9) * (W - 2 * mx),
          l = [14, 27, 9, 20, 33, 12, 24, 8, 18][i],
          r = [7, 9, 5, 8, 10, 6, 8, 5, 7][i] - dx * 0.7;
        tondo(s, x - r, H - my - 14, 2 * r, l + 14 - dx, r);
      }
      g.fillStyle = su;
      g.fill(s);
      return s;
    };
    const filo = g.createLinearGradient(0, 0, W, H),
      nero = g.createLinearGradient(0, 0, W, H);
    /* il filo di luce sul bordo, verde e rosa come sul Silenzio; il nero ci si gonfia sopra a strati (la sfocatura del foglio da disegno su Safari non c'è) */
    [[0.04, "#f4f8fc"], [0.3, "#21e27c"], [0.52, "#8b97a5"], [0.74, "#ff3f9d"], [1, "#38b8ff"]].forEach(x => filo.addColorStop(...x));
    [[0, "#333a43"], [0.2, "#0d1014"], [0.5, "#050607"], [0.8, "#0a0c10"], [1, "#20252c"]].forEach(x => nero.addColorStop(...x));
    guscio(0, filo);
    g.globalAlpha = 0.34;
    for (let i = 1; i < 8; i++) guscio(i * 0.9, nero);
    g.globalAlpha = 1;
    const dentro = guscio(6.5, nero);
    g.save();
    g.clip(dentro);
    g.lineCap = "round";
    /* i riflessi lunghi, che si spengono alle due punte */
    [["255,255,255", 0.2, 13, 0.1, 0.62], ["255,255,255", 0.27, 4, 0.14, 0.4], [t.slice(1).match(/../g).map(x => parseInt(x, 16)).join(), 0.83, 15, 0.42, 0.9]].forEach(([k, x, l, su, giu]) => {
      const c = g.createLinearGradient(0, H * su, 0, H * giu);
      [[0, 0], [0.35, 1], [0.6, 0.8], [1, 0]].forEach(([p, v]) => c.addColorStop(p, `rgba(${k},${v})`));
      g.strokeStyle = c;
      for (let i = 6; i > 0; i--) {
        g.globalAlpha = 0.04 + 0.025 * (6 - i);
        g.lineWidth = (l * i) / 3;
        g.beginPath();
        g.moveTo(W * (x + 0.03), H * su);
        g.quadraticCurveTo(W * (x - 0.035), H * (su + giu) * 0.5, W * (x + 0.02), H * giu);
        g.stroke();
      }
    });
    g.globalAlpha = 1;
    g.restore();
    g.globalCompositeOperation = "destination-out";
    g.fillStyle = "#000";
    const buco = (x, y, f) => {
      const n = 13;
      g.beginPath();
      for (let i = 0; i <= n * 8; i++) {
        const a = (i / (n * 8)) * 6.2832,
          r = W * 0.17 * f * (1 + 0.16 * Math.sin(a * 5 + x) + 0.34 * Math.max(0, Math.sin(a * n + y)) ** 3);
        g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
      }
      g.fill();
      for (let i = 0; i < 9; i++) {
        const a = Math.random() * 6.2832,
          d = W * (0.24 + Math.random() * 0.2) * f;
        g.beginPath();
        g.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, 2 + Math.random() * 7, 0, 6.2832);
        g.fill();
      }
      /* dal buco cola giù */
      for (let i = 0; i < 4; i++) {
        const X = x + (i - 1.5) * W * 0.07,
          r = 3 + Math.random() * 5;
        g.beginPath();
        tondo(g, X - r, y, 2 * r, W * (0.2 + Math.random() * 0.3) * f, r);
        g.fill();
      }
    };
    const libera = async () => {
      /* il resto si scioglie dall'alto, a colate */
      const N = 26,
        V = Array.from({ length: N }, () => 0.75 + Math.random() * 0.6),
        T0 = performance.now();
      SU.fai("scudo");
      await new Promise(ok => {
        const giro = T => {
          if (!cv.isConnected) return ok();
          const f = (T - T0) / 620;
          V.forEach((v, i) => {
            const y = H * f * f * v * 1.5,
              x = (i / N) * W;
            g.fillRect(x - 1, 0, W / N + 2, y);
            g.beginPath();
            g.arc(x + W / N / 2, y, W / N, 0, 6.2832);
            g.fill();
          });
          f < 1.15 ? raf(giro) : ok();
        };
        raf(giro);
      });
      if (!o.isConnected) return;
      cv.remove();
      o.classList.add("lib");
      SU.fai("vinta");
      [t, t, ...TUTTI].forEach((k, i) => setTimeout(() => o.isConnected && schizza(centro(cov), k, i < 2 ? 46 : 24, i < 2 ? 2.2 : 1.7), i * 70));
      TUTTI.forEach((k, i) => setTimeout(() => o.isConnected && schizza([innerWidth * (0.12 + i * 0.25), innerHeight * 0.08], k, 22, 1.4), 700 + i * 170));
      await dormi(1150);
      const T = q(".gx-bt", SC);
      if (T && o.isConnected) {
        T.hidden = false;
        muovi(T, [{ opacity: 0, transform: "translateY(16px)" }, { opacity: 1, transform: "none" }], { duration: 320 });
      }
    };
    colpo = e => {
      if (colpi > 2 || !o.isConnected) return;
      clearTimeout(idle);
      const r = cv.getBoundingClientRect(),
        qui = e && e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom,
        x = qui ? ((e.clientX - r.left) / r.width) * W : W * [0.36, 0.64, 0.5][colpi],
        y = qui ? ((e.clientY - r.top) / r.height) * H : H * [0.34, 0.6, 0.45][colpi];
      colpi++;
      buco(x, y, 0.8 + colpi * 0.25);
      SU.fai("carta", c.k, colpi * 2);
      SU.fai("colpo", 4 + colpi * 3);
      schizza([r.left + (x / W) * r.width, r.top + (y / H) * r.height], colpi < 3 ? TUTTI[(colpi * 2) % 4] : t, 26 + colpi * 8, 1.3 + colpi * 0.2);
      schizza([r.left + (x / W) * r.width, r.top + (y / H) * r.height], "#0b0d11", 20, 1.3);
      muovi(cov, [{ transform: "none" }, { transform: `scale(${1 + colpi * 0.03}) rotate(${colpi % 2 ? -5 : 5}deg)` }, { transform: `scale(.98) rotate(${colpi % 2 ? 3 : -3}deg)` }, { transform: "none" }], { duration: 380 });
      navigator.vibrate && navigator.vibrate(12 + colpi * 10);
      if (colpi === 3) return void setTimeout(libera, 260);
      idle = setTimeout(colpo, 1700);
    };
    if (piano.matches) {
      colpi = 3;
      cv.remove();
      o.classList.add("lib");
      SU.fai("vinta");
      q(".gx-bt", SC).hidden = false;
      return;
    }
    idle = setTimeout(colpo, 2600);
  };
  let colpo = () => {};

  const finale = () => {
    const p = P(),
      pr = p.ok && daPrendere(),
      top = pr ? [] : Object.entries(p.gio || {})
        .filter(([id]) => !id.startsWith("sil"))
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([id]) => id);
    /* il finale lo raccontano le figure: il Silenzio trema e va giù, il tuo personaggio gli salta al posto e il palco si riaccende. Niente frasi (Luca, 31 dic 2026) */
    const voto = p.voto ? `<div class="gx-vt" style="--t:${VOTO[p.voto]}" aria-label="Voto ${p.voto}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${GOC}"/></svg><b>${p.voto}</b></div>` : "";
    const boss = '<img class="gx-ub" src="gioco/silenzio.webp?v=2" alt="">';
    scena(
      "fine",
      `<div class="gx-pr ${p.ok ? "gx-vin" : "gx-per"}${p.an ? " gx-ann" : ""}${p.st ? " fi-st" : ""}"><div class="gx-ult ch-${p.chi}${p.chi === "skizzo" ? " tre" : ""}" aria-hidden="true"><i></i>${p.an ? figura(p.chi) + "<u></u><u></u><u></u><u></u><u></u>" : boss + figura(p.chi) + AM.fine(p)}</div>${p.st ? `<div class="st-ri"><b class="gx-fin st-fi">Data ${p.st.g} di ${G.STAG.date}</b>${p.ok || p.voto ? voto : `<b class="gx-fin">${p.boss ? "Finale" : "Piano " + p.f}</b>`}</div>` : ""}<h1>${(p.an ? ["Sei", "drownato."] : p.ok ? ["Di nuovo", "insieme"] : ["Cuore", "spezzato"]).map(t => `<span>${t}</span>`).join(" ")}</h1>${p.st ? "" : voto}${p.ok || p.voto || p.st ? "" : `<b class="gx-fin">${p.boss ? "Finale" : "Piano " + p.f + " di " + G.PIANI}</b>`}${top.length ? `<h2>I tuoi più suonati</h2><div class="gx-tre q${top.length}">${top.map(id => `<div>${cartaH(id, 0, { tag: "div" })}<button type="button" class="btn k" data-ascolta="${esc(id)}">Ascolta</button></div>`).join("")}</div>` : ""}<div class="gx-bt">${pr ? '<button type="button" class="btn" data-scegli>Apri la tua Gold</button>' : ""}<button type="button" class="btn${pr ? " k" : ""}" data-ancora>${p.ok ? (p.st ? ST.attesa() ? "Scegli la tua carta" : "Avanti" : "Rigioca") : "Riprova"}</button></div></div>`
    );
    pieno();
    SU.fai(p.ok ? "vinta" : "persa");
    if (!p.ok || piano.matches) return;
    const C = ["#21e27c", "#ffd023", "#ff3f9d", "#38b8ff"];
    setTimeout(() => {
      const u = aperto && q(".gx-vin .gx-ult");
      if (u) C.forEach((c, i) => schizza([u.getBoundingClientRect().left + u.clientWidth * (0.2 + i * 0.2), centro(u)[1] + u.clientHeight * 0.3], c, 34, 1.9));
    }, 1050);
    C.forEach((c, i) => setTimeout(() => aperto && q(".gx-vin") && schizza([innerWidth * (0.14 + i * 0.24), innerHeight * 0.1], c, 22, 1.4), 1500 + i * 190));
  };
  /* i titoli grandi: ogni riga riempie la stessa larghezza, misurata, su qualunque schermo */
  const pieno = () => {
    const h = q("#gio h1:not(.gx-sg)") || q("h1:not(.gx-sg)", SC);
    if (!h) return;
    const L = Math.min(h.parentNode.clientWidth - 72, innerHeight * 0.42, 430);
    h.querySelectorAll("span").forEach(e => {
      e.style.fontSize = "100px";
      e.style.fontSize = Math.min(120, (100 * L) / e.offsetWidth) + "px";
    });
  };
  document.fonts && document.fonts.ready.then(() => pieno());
  addEventListener("resize", () => aperto && pieno());

  /* ---------- tocchi ---------- */
  B0.addEventListener("click", async e => {
    const b = e.target.closest("button,[data-a],[data-via]");
    if (!b) return void (B0.dataset.s === "lotta" && e.target.closest(".gx-ar") && !ferma && toccaArena());
    const d = b.dataset,
      p = P();
    if ("voce" in d) {
      S.zi = S.zi ? 0 : 1;
      S.zi ? (MAX.spegni(), SU.zitti()) : (SU.accendi(), SU.fai("su"));
      salva();
      const v = q(".gx-sv", FO);
      if (v) v.textContent = S.zi ? "Accendi i suoni" : "Spegni i suoni";
      return alto();
    }
    /* chi sceglie prende una corda, chi conferma un accordo, il resto è un tasto */
    if (!d.a && !("passa" in d) && !b.closest(".gx-mn")) {
      const gia = d.pr && b.classList.contains("sel");
      d.chi || d.porta || (d.pr && !gia) ? SU.fai("presa", d.pr ? +d.pr : [...b.parentNode.children].indexOf(b)) : gia || d.n || d.bk || d.inc || ["comincia", "riprendi", "prendi", "entra", "scegli", "ancora", "dopo"].some(x => x in d) ? SU.fai("via") : SU.fai("tocco");
    }
    if ("via" in d) return viaFoglio();
    if ("ripresa" in d) return RIP.tocca();
    if (d.gad) return foglio(`<div class="gx-ga2"><img src="${G.GADGET[d.gad].i}" alt=""><div><b>${G.GADGET[d.gad].n}</b><span>${G.GADGET[d.gad].d}</span></div></div><button type="button" class="btn k" data-via>Chiudi</button>`, "pic");
    if ("mazzo" in d) return rec("m"), vediMazzo();
    if ("come" in d) return rec("h"), come();
    if ("smetti" in d) {
      localStorage.removeItem("jerks-gire");
      REC = null;
      B0.classList.remove("rec");
      return viaFoglio();
    }
    if (await ST.tocca(b, d)) return;
    if (d.chi) {
      chi = d.chi;
      SC.querySelectorAll("[data-chi]").forEach(x => x.setAttribute("aria-pressed", x === b));
      const de = q("[data-dchi]", SC);
      if (de) de.innerHTML = diChi();
      return muovi(q(".gx-fi", b), [{ transform: "none" }, { transform: "translateY(-12px) scale(1.06,.96)" }, { transform: "none" }], { duration: 320 });
    }
    /* una carta del tuo album sale con te: si tocca il ventaglio, si sceglie, e resta lì sola */
    if ("miacarta" in d) return foglio(`<h2>Porta una carta</h2><div class="gx-po">${mie.map(id => cartaH(id, 0, { at: `data-porta="${esc(id)}"`, cl: id === porta ? "sel" : "" })).join("")}</div><button type="button" class="btn k" data-via>Chiudi</button>`);
    if (d.porta) {
      porta = porta === d.porta ? "" : d.porta;
      viaFoglio();
      const m = q("[data-miacarta]", SC);
      return void (m && (m.innerHTML = miaCarta()));
    }
    if ("palio" in d) return foglio(`<h2>Una Gold che non hai</h2><p>Riempi di musica il Silenzio, al decimo piano.</p><button type="button" class="btn k" data-via>Chiudi</button>`, "pic");
    if ("comincia" in d) {
      if (S.mo && D.stag()) {
        const p = ST.parti(chi);
        if (!p) return;
        S.p = p;
        await ST.entra();
        return mappa();
      }
      S.p = G.nuova(chi, tutte, (Math.random() * 2 ** 31) | 0, porta);
      porta = "";
      mie = [];
      return mappa();
    }
    if ("riprendi" in d) return riprendi();
    if ("abbandona" in d) {
      if (!d.certo) {
        d.certo = 1;
        return void (b.textContent = "Sicuro? Perdi questa salita");
      }
      segnaP(p, "a");
      rec("Ea");
      fissa();
      S.p = null;
      salva();
      return titolo();
    }
    if (d.n) return sali(d.n);
    if ("drop" in d) return drop();
    if ("turbo" in d) return turbo();
    if ("passa" in d) return passa();
    if (d.pr) {
      const c = q(`.gx-c[data-pr="${d.pr}"]`);
      if (c.classList.contains("sel")) return prendi();
      SC.querySelectorAll(".gx-c[data-pr]").forEach(x => x.classList.toggle("sel", x === c));
      return void (q("[data-prendi]").disabled = false);
    }
    if ("prendi" in d) return prendi();
    if ("avanti" in d) return rec("p-"), mappa();
    if (d.bk) {
      rec("k" + d.bk);
      if (d.bk === "vita") p.vita = Math.min(p.max, p.vita + Math.round(p.max * 0.35));
      else if (d.bk === "su") {
        const L = await alza(p, 1, ["Quale alzi?"]);
        if (!L) return;
        await salite(L);
      } else return (await cambia(p)) === "premio" ? premio() : undefined;
      return mappa();
    }
    if (d.inc) {
      rec("i" + p.inc + "." + d.inc);
      const r = await scelte(p)[+d.inc][3](p);
      if (r === "no") return;
      return r === "premio" ? premio() : mappa();
    }
    if (d.ascolta) return D.ascolta(d.ascolta);
    if ("schermo" in d) return MAX.spegni(true);
    if ("scegli" in d) return strappa();
    if ("colpo" in d) return colpo(e);
    if ("entra" in d) return D.entra();
    if ("album" in d) return D.album(viS, q(".gx-ca3").getBoundingClientRect());
    if ("dopo" in d) {
      if (daPrendere()) return strappa();
      if (S.p && S.p.fase === "fine") S.p = null;
      salva();
      return titolo();
    }
    if ("ancora" in d) {
      if (p && p.st && p.ok && ST.attesa()) return (S.p = null), salva(), ST.scegli();
      S.p = null;
      salva();
      return titolo();
    }
    /* i segni sotto alla vita si leggono toccandoli */
    const st = d.a !== undefined && B && !sel && e.target.closest(".gx-st [data-k]");
    if (st) return leggi(st.dataset.k);
    if (d.a !== undefined && B && !ferma) toccaArena(+d.a);
  });
  const prendi = () => {
    const x = q("[data-pr].sel"),
      p = P();
    if (!x || p.fase !== "premio") return;
    rec("p" + x.dataset.pr);
    if (p.pr.su && p.pr.su.length) {
      const c = p.mazzo[p.pr.su[+x.dataset.pr]];
      c[1] |= 1;
      p.fase = "mappa";
      schizza(centro(x), TINTA[c[0].split("|")[0]], 30, 1.2);
      return void salite([c]).then(mappa);
    }
    const nuova = [p.pr.carte[+x.dataset.pr], 0];
    CO.presa(p, nuova[0]);
    p.pr.al >= 0 ? p.mazzo.splice(p.pr.al, 1, nuova) : p.mazzo.push(nuova);
    if (p.pr.sil) p.mazzo.push([G.SIL, 0]);
    p.fase = "mappa";
    schizza(centro(x), TINTA[p.pr.carte[+x.dataset.pr].split("|")[0]], 30, 1.2);
    muovi(x, [{ transform: "none" }, { transform: "translateY(-30px) scale(1.06)" }, { transform: "translateY(-70vh) scale(.3)", opacity: 0 }], { duration: 420, fill: "forwards" });
    setTimeout(mappa, piano.matches ? 0 : 380);
  };
  const leggi = k => {
    if (k === "og") return B.og && dici(`<b>${esc(D.nome(B.ogId))}.</b> ${B.og.d[0].toUpperCase() + B.og.d.slice(1)}.`);
    if (k === "sp") return dici("<b>Punge.</b> Chi canta per lui perde vita.");
    const [n, t] = G.PAROLE[k[0] === "P" ? k[1] : k];
    dici(`<b>${n}${k[0] === "P" ? " a ogni turno" : ""}.</b> ${t}`);
  };
  const toccaArena = a => {
    if (!B || B.fine) return; // l'ultimo è già caduto, la scena lo sta raccontando
    const c = B.mano.find(c => c.u === sel);
    if (c) {
      const m = G.mossa(c.id, c.su);
      if (m.k !== "sil" && (!m.mira || a >= 0 || G.vivi(B).length === 1)) return usa(sel, a >= 0 ? a : G.vivi(B)[0].i);
      return;
    }
    if (a >= 0 && B.ne[a].vita > 0) rec("l" + a), dici(spiega(B.ne[a]));
    else if (a === -1) dici(`<b>${G.CHI[P().chi].n}.</b> ${G.CHI[P().chi].d}`);
  };
  /* il dito sulla carta: toccata si sceglie, trascinata si gioca */
  let dito = null;
  B0.addEventListener("pointerdown", e => tocco && FO.hidden && !e.target.closest(".gx-top") && (e.preventDefault(), tocco(performance.now())), true);
  B0.addEventListener("pointerdown", e => {
    const c = e.target.closest(".gx-mn .gx-c");
    if (!c || ferma || !B || B.fine || e.button || !+c.dataset.u) return;
    dito = { c, u: +c.dataset.u, x: e.clientX, y: e.clientY, i: e.pointerId, era: sel === +c.dataset.u, r: c.getBoundingClientRect() };
    if (!dito.era) presa(dito.u);
    try {
      c.setPointerCapture(e.pointerId);
    } catch (_) {}
  });
  const sotto = (x, y) => {
    /* il nemico sotto al dito; se non ce n'è uno, il più vicino purché il dito stia sul palco */
    const V2 = G.vivi(B).map(n => [n.i, el(n.i).getBoundingClientRect()]);
    return (V2.find(([, r]) => x > r.left && x < r.right && y > r.top - 20 && y < r.bottom + 20) || V2.sort((a, b) => Math.abs(a[1].left + a[1].width / 2 - x) - Math.abs(b[1].left + b[1].width / 2 - x))[0] || [-1])[0];
  };
  B0.addEventListener("pointermove", e => {
    if (!dito || e.pointerId !== dito.i || !B || B.fine) return;
    const dx = e.clientX - dito.x,
      dy = e.clientY - dito.y;
    if (!dito.t) {
      if (Math.hypot(dx, dy) < 9) return;
      dito.t = 1;
      dito.c.classList.add("tr");
    }
    const su = e.clientY < q(".gx-mn").getBoundingClientRect().top - 6,
      c = B.mano.find(c => c.u === dito.u),
      m = c && G.mossa(c.id, c.su);
    const punta = su && m && m.mira && G.costo(B, c) <= B.batt && !piano.matches;
    dito.vx = (dito.vx || 0) * 0.7 + (e.clientX - (dito.ux ?? e.clientX)) * 0.3;
    dito.ux = e.clientX;
    dito.c.style.setProperty("--dx", (punta ? 0 : dx) + "px");
    dito.c.style.setProperty("--dy", (punta ? 0 : dy) + "px");
    dito.c.style.setProperty("--ro", punta ? "0deg" : Math.max(-22, Math.min(22, dito.vx * 1.6)).toFixed(1) + "deg");
    dito.c.classList.toggle("tr", !punta);
    dito.c.classList.toggle("su", su && !punta);
    if (!m || G.costo(B, c) > B.batt) return;
    const a = su && m.mira ? sotto(e.clientX, e.clientY) : -1;
    if (punta) {
      const k = a >= 0 && corpo(a).getBoundingClientRect();
      VER.mira({ da: [dito.r.left + dito.r.width / 2, dito.r.top - 10], a: [e.clientX, e.clientY - 8], c: TINTA[c.id.split("|")[0]], ok: k && [k.left + k.width / 2, k.top + k.height / 2, Math.min(90, k.width * 0.58)] });
    } else VER.mira(null);
    if (a !== dito.a) {
      dito.a = a;
      a >= 0 && SU.fai("mira");
      a >= 0 && navigator.vibrate && navigator.vibrate(5);
      mira(a);
      if (su) anteprima(m, a);
    }
  });
  const lascia = e => {
    if (!dito || e.pointerId !== dito.i) return;
    const d = dito;
    dito = null;
    VER.mira(null);
    d.c.style.removeProperty("--ro");
    d.c.classList.remove("tr", "su");
    d.c.style.removeProperty("--dx");
    d.c.style.removeProperty("--dy");
    if (!B || ferma || B.fine) return;
    const c = B.mano.find(c => c.u === d.u);
    if (!c) return;
    const m = G.mossa(c.id, c.su);
    if (d.t) {
      mira(-1);
      if (e.type === "pointerup" && m.k !== "sil" && e.clientY < q(".gx-mn").getBoundingClientRect().top - 6) return usa(d.u, m.mira ? sotto(e.clientX, e.clientY) : -1, [e.clientX, e.clientY]);
      return scegli(0);
    }
    /* secondo tocco sulla stessa: parte da sola se non c'è da scegliere chi */
    if (e.type === "pointerup" && d.era) {
      if (m.k !== "sil" && (!m.mira || G.vivi(B).length === 1)) return usa(d.u, G.vivi(B)[0].i);
      SU.fai("tocco");
      scegli(0);
    }
  };
  B0.addEventListener("pointerup", lascia);
  B0.addEventListener("pointercancel", lascia);
  B0.addEventListener("dragstart", e => e.preventDefault());
  B0.addEventListener("contextmenu", e => e.target.closest(".gx-c") && e.preventDefault());
  addEventListener("keydown", e => {
    if (!aperto || e.target.matches("input,textarea")) return;
    if (e.key === "Escape") return !FO.hidden ? viaFoglio() : sel ? scegli(0) : void (location.hash = "#home");
    if (tocco && FO.hidden && (e.key === " " || e.key === "Enter")) return e.preventDefault(), e.repeat || tocco(performance.now());
    if (!B || ferma || B.fine || !FO.hidden) return;
    if (e.key === "d") return drop();
    if (e.key === "t") return turbo();
    const c = e.target.closest(".gx-mn .gx-c"),
      n = e.target.closest(".gx-nm");
    if (/^[1-9]$/.test(e.key) && B.mano[e.key - 1]) return presa(B.mano[e.key - 1].u);
    if (e.key === "e") return passa();
    if (e.key !== "Enter" && e.key !== " ") return;
    if (c || n) e.preventDefault();
    if (n) toccaArena(+n.dataset.a);
    else if (c) {
      const u = +c.dataset.u,
        x = B.mano.find(x => x.u === u),
        m = x && G.mossa(x.id, x.su);
      if (u === sel && m && m.k !== "sil" && (!m.mira || G.vivi(B).length === 1)) usa(u, G.vivi(B)[0].i);
      else presa(u);
    }
  });
  addEventListener("resize", () => aperto && B && !dito && mano());

  const riprendi = () => {
    const p = P();
    ({ lotta: () => combatti(p.tipo), premio, backstage, incontro, fine: finale })[p.fase] ? { lotta: () => combatti(p.tipo), premio, backstage, incontro, fine: finale }[p.fase]() : mappa();
  };
  /* le immagini della mappa e poi della prima battaglia arrivano mentre si sceglie con chi salire: la mappa si vede prima, quindi passa avanti */
  const scalda = () => [...(D.stag() ? ["season/m" + (innerWidth >= innerHeight ? "pc" : "tel")] : []), ..."beqrg".split("").map(k => "segni/n-" + k), "segni/v", "segni/z", "scena-palco" + (innerWidth >= innerHeight ? "-l" : ""), ...Object.keys(G.NEMICI), ...["gold", "trap", "punk", "lava", "cur", "leg", "sil"].flatMap(k => ["lava/orlo-" + k, "lava/cola-" + k])].forEach(n => {
      const i = new Image();
      i.src = `gioco/${n}.webp?v=${/^(scena|lava|segni)/.test(n) && !n.endsWith("-cur") ? 1 : 2}`;
      i.decode && i.decode().catch(() => {}); // già aperta: la battaglia non aspetta
    });
  window.DRPGV = {
    apri: async () => {
      aperto = true;
      SU.apri();
      B0.hidden = false;
      if (!document.body.classList.contains("gio-on")) dov = scrollY;
      document.body.classList.add("gio-on");
      addormenta(true);
      VER.apri();
      B0.classList.toggle("rec", regOn());
      B0.dataset.s = "attesa";
      SC.innerHTML = '<p class="gx-de gx-att">Carico il gioco</p>';
      alto();
      tutte = await D.carte();
      if (!aperto) return;
      S = D.leggi();
      CO.vecchie(S, D.salva);
      /* una partita di un'altra versione delle regole non si riprende */
      if (S.p && S.p.v !== 1) S.p = null;
      leggiT(S.p);
      if (S.p) G.cambia(S.p, tutte, S.p.st ? D.fuoriS : D.fuori);
      if (S.pa) G.cambia(S.pa, tutte, S.pa.st ? D.fuoriS : D.fuori);
      if (biglietti()) salva();
      titolo();
      scalda();
    },
    riprende: () => RIP.acceso(),
    chiudi: () => {
      if (P() && P().te) scriviT(P());
      aperto = false;
      B = null;
      RIP.ferma();
      MAX.spegni();
      VER.chiudi();
      B0.classList.remove("cambio", "loro");
      SU.chiudi();
      viaFoglio();
      B0.hidden = true;
      SC.innerHTML = "";
      document.body.classList.remove("gio-on");
      addormenta(false);
      scrollTo(0, dov); // la Home si ritrova dov'era
    },
  };
  /* le prove girano sul computer di chi sviluppa: online questo non c'è */
  if (location.hostname === "localhost") Object.assign(window.DRPGV, { stato: () => ({ S, B }), macchia, SU, MAX, VER, registro, finale: () => ((S = D.leggi()), finale()) });
})();
