/* TRAP TEN, il gioco di Trap Zone (Luca, 2 gen 2027: "un gioco simile a questo però in stile drop dove vinci carte trapzone"). Le regole stanno in traptenregole.js, i suoni sono quelli di Drop the silence (giocosuoni.js): ogni coppia è la nota dopo della melodia, col suono trap.
   Duecento livelli su una mappa a goccia: dieci tappe, due bivi, quattro carte Trap coperte in fondo; dove vai decide quale vinci. Passa da DRPGIO.premi / prendi come quella degli altri giochi: sta nell'album di chi la vince.
   Salvataggio in "jerks-gi", voce tt = {l livelli vinti, r record, t tentativi, x strada presa, gn e gc le carte in fondo alla goccia, p muro lasciato a metà}; nell'account va quando si esce, si aggiungono numeri o si finisce. A ogni mossa resta solo sul telefono ("jerks-ttp") */
(() => {
  const R = window.DRPTENR,
    D = window.DRPGIO,
    C = R.C,
    MUTO = "jerks-ttm",
    QUI = "jerks-ttp",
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
    VD = "#21e27c";
  let VR = null; // la vernice

  /* ---------- salvataggio ---------- */
  const carica = () => {
      const o = D.leggi().tt || {},
        x = leggi(QUI, null);
      S = { x: /^[01]{0,2}$/.test(o.x) ? o.x : "", gn: Number.isInteger(o.gn) ? o.gn : -1, gc: Array.isArray(o.gc) ? o.gc.filter(a => typeof a === "string").slice(0, 4) : [], l: Math.max(0, o.l | 0), r: Math.max(0, o.r | 0), t: Math.max(0, o.t | 0), p: R.buono(o.p) ? o.p : null };
      /* il telefono sa le ultime mosse, l'account sa se si è andati avanti altrove */
      if (x && x.w >= (o.w || 0) && R.buono(x.p)) S.p = x.p;
      if (S.p && S.p.l !== Math.min(S.l + 1, R.TANTI)) S.p = null;
    },
    salva = () => {
      const w = Date.now();
      tieni(QUI, S.p ? { w, p: S.p } : null);
      D.salva({ ...D.leggi(), t: w, tt: { l: S.l, r: S.r, t: S.t, w, x: S.x, ...(S.gn >= 0 ? { gn: S.gn, gc: S.gc } : {}), ...(S.p ? { p: S.p } : {}) } });
    },
    /* in fondo a ogni goccia una carta sola: il biglietto è della goccia. Quelli di prima ("tt-7", uno per livello) restano nell'album di chi li ha */
    biglietto = g => "tt-g" + (g + 1),
    presa = g => (D.leggi().c || []).some(x => x[0] === biglietto(g)),
    finita = () => S.l >= R.TANTI,
    gocciaOra = () => Math.min(R.goccia(S.l), R.goccia(R.TANTI) - 1),
    /* le quattro carte in fondo alla goccia: scelte quando ci si arriva e poi ferme, dalla meno alla più ricca di gocce. Chi le guarda vede solo le gocce, mai il nome */
    carte = () => {
      const g = gocciaOra();
      if (presa(g)) return [];
      const L = D.premi("trap").map(c => ({ ...c, g: D.gocce(c.a) })),
        ha = S.gn === g ? S.gc : [],
        o = ha.map(a => L.find(c => c.a === a)).filter(Boolean);
      if (o.length < 4) {
        const M = L.filter(c => !o.includes(c)).sort(() => Math.random() - 0.5);
        /* una per fascia, così le strade portano a carte diverse */
        M.sort((a, b) => a.g - b.g);
        while (o.length < 4 && M.length) {
          const k = o.length,
            da = Math.floor((M.length * k) / 4);
          o.push(M.splice(Math.min(M.length - 1, da + Math.floor((Math.random() * M.length) / 4)), 1)[0]);
        }
        o.sort((a, b) => a.g - b.g);
      }
      S.gn = g;
      S.gc = o.map(c => c.a);
      return o;
    };

  /* ---------- pezzi ---------- */
  const scena = (n, h) => {
      el.dataset.s = n;
      q(".tt-s").innerHTML = h;
      q(".tt-s").scrollTop = 0;
      const a = q(".hbtn[href]");
      a.textContent = n === "titolo" ? "← Home" : n === "mappa" ? "← Trap Ten" : "← Mappa";
      a.setAttribute("href", n === "titolo" ? "#home" : "#trapten");
    },
    /* la carta in palio resta coperta fino a quando la vinci (Luca, 2 gen 2027: "non spoilerarla"): si vede solo quante gocce ha. La goccia nera si riempie mentre il muro si svuota */
    coperta = n =>
      `<span class="tt-pr" aria-hidden="true">${D.faccia("trap|?")}<span class="tt-ve"><svg class="go" viewBox="0 0 24 25"><path d="${GOC}"/></svg><svg class="go ri" viewBox="0 0 24 25"><path d="${GOC}"/></svg>${n ? `<i class="tt-gc">${`<svg viewBox="0 0 24 25"><path d="${GOC}"/></svg>`.repeat(n)}</i>` : ""}</span></span>`,
    /* la carta di questa strada: finché ci si può ancora dividere non si sa quale */
    sulla = (r, c) => {
      const L = carte();
      return !L.length ? null : R.bit(r) < 2 ? { g: 0 } : L[Math.min(c, L.length - 1)];
    },
    titolo = () => {
      M = null;
      vinta = null;
      carica();
      SU.musica("mappa");
      scena(
        "titolo",
        `<div class="tt-ti"><h1><img src="ten/titolo.webp?v=1" width="856" height="533" alt="Trap Ten"></h1><div class="tt-mu" aria-hidden="true"><img src="ten/muro.webp?v=1" alt=""></div><div class="tt-gi"><p><b>Livello ${Math.min(S.l + 1, R.TANTI)}</b>Uguali, o che fanno 10</p><div class="tt-ta">${S.p ? '<button type="button" class="tt-x" data-ricomincia>Ricomincia</button>' : "<span></span>"}<button type="button" class="btn tt-go" ${S.p ? "data-gioca" : "data-mappa"}>${S.p ? "Riprendi" : "Gioca"}</button><button type="button" class="tt-x" data-mappa>Mappa</button></div></div></div>`
      );
    };

  /* ---------- la mappa: una goccia, dalla punta al fondo ---------- */
  const GC = window.DRPGC({ raf: f => requestAnimationFrame(f) }),
    CORSIE = [[0], [0], [-0.14, 0.14], [-0.19, 0.19], [-0.2, 0.2], [-0.31, -0.095, 0.095, 0.31], [-0.345, -0.125, 0.125, 0.345], [-0.355, -0.11, 0.11, 0.355], [-0.35, -0.125, 0.125, 0.35], [-0.325, -0.11, 0.11, 0.325]],
    FONDO = [-0.3, -0.103, 0.103, 0.3];
  let strada0 = null; // {M, fili} della mappa aperta
  const mappa = () => {
    M = null;
    vinta = null;
    blocco = false;
    SU.musica("mappa");
    const g = gocciaOra(),
      L = carte(),
      r0 = S.l - g * R.PASSO, // tappe fatte in questa goccia
      ap = finita() ? [S.p ? S.p.b : parseInt(S.x, 2) || 0] : R.aperte(S.l, S.x),
      rOra = Math.min(r0, R.PASSO - 1);
    salva();
    scena("mappa", `<div class="tt-ma"><div class="tt-go2"><canvas class="tt-ac"></canvas></div></div>`);
    const s = q(".tt-s"),
      box = q(".tt-go2"),
      W = Math.min(s.clientWidth, 440),
      H = Math.max(590, Math.min(860, s.clientHeight)),
      X = (r, c) => W * (0.5 + CORSIE[r][c]),
      Y = r => Math.round(H * (0.085 + (0.655 * r) / 9)),
      cX = c => W * (0.5 + FONDO[c]),
      cY = c => H * (c === 0 || c === 3 ? 0.845 : 0.885),
      fatta = (r, c) => r < r0 && (S.x.length >= R.bit(r) ? R.via(r, c) === S.x.slice(0, R.bit(r)) : false),
      ora = (r, c) => r === rOra && ap.includes(c),
      fili = [],
      nodi = [],
      filo = (x0, y0, x1, y1, st, t) => fili.push({ b: [x0, y0, x0 + (x1 - x0) * 0.1, y0 + (y1 - y0) * 0.5, x1 - (x1 - x0) * 0.15, y1 - (y1 - y0) * 0.45, x1, y1], s: st, r0: 7, r1: 7, t0: t, t1: t + 1 });
    box.style.cssText = `width:${W}px;height:${H}px`;
    let h = `<p class="tt-su"><b>${num(Math.min(S.l + 1, R.TANTI))}</b>di ${R.TANTI}</p><p class="tt-su de"><b>${ICO.coppa}${num(S.r)}</b>Record</p>`;
    /* il contorno: la goccia di DRP */
    for (const d of [-1, 1]) {
      const c = W / 2,
        w = W * 0.478 * d;
      fili.push({ b: [c, H * 0.004, c + w * 0.1, H * 0.2, c + w, H * 0.33, c + w, H * 0.65], s: "", r0: 2, r1: 4.5, t0: 0, t1: 5 });
      fili.push({ b: [c + w, H * 0.65, c + w, H * 0.88, c + w * 0.55, H * 0.985, c, H * 0.985], s: "", r0: 4.5, r1: 4.5, t0: 5, t1: 10 });
    }
    for (let r = 0; r < R.PASSO; r++)
      for (let c = 0; c < R.LARGA(r); c++) {
        const st = fatta(r, c) ? "fa" : ora(r, c) ? "ora" : "",
          l = g * R.PASSO + r + 1;
        nodi.push({ x: X(r, c), y: Y(r), r: 17, s: st, t: r + 1 });
        h += `<button type="button" class="tt-no ${st}" data-tappa="${c}" style="left:${X(r, c)}px;top:${Y(r)}px" ${st === "ora" ? "" : "disabled"} aria-label="Livello ${l}${st === "fa" ? ", fatto" : ""}"><b>${l}</b></button>`;
        if (r) {
          const p = R.LARGA(r - 1) < R.LARGA(r) ? c >> 1 : c;
          filo(X(r - 1, p), Y(r - 1), X(r, c), Y(r), fatta(r, c) ? "fa" : ora(r, c) ? "ora" : "", r);
        }
      }
    for (let c = 0; c < 4; c++) {
      const k = L[Math.min(c, L.length - 1)],
        chiusa = !finita() && S.x && !(c.toString(2).padStart(2, "0").startsWith(S.x.slice(0, R.bit(rOra)))),
        fa = r0 >= R.PASSO && S.x === c.toString(2).padStart(2, "0");
      filo(X(9, c), Y(9), cX(c), cY(c) - H * 0.05, fa ? "fa" : "", 10);
      if (k) h += `<span class="tt-me${chiusa ? " no" : ""}" style="left:${cX(c)}px;top:${cY(c)}px">${coperta(k.g)}</span>`;
    }
    box.insertAdjacentHTML("beforeend", h);
    const src = getComputedStyle(q(".tt-bg")).backgroundImage.match(/url\("?([^")]*mondo[^")]*)"?\)/),
      V = { W, H, LW: el.clientWidth, LH: el.clientHeight, src: src ? src[1] : "mondo/tel.webp?v=3", col: VD };
    strada0 = { V, fili, nodi, X, Y };
    s.scrollTop = Math.max(0, Y(rOra) - s.clientHeight * 0.45);
    GC.disegna(q(".tt-ac"), { ...V, fili, nodi, base: null, seme: 11 + g, vista: [s.scrollTop, s.scrollTop + s.clientHeight], cade: null });
    /* dalla tappa fatta scende una goccia sulle strade aperte */
    if (!piano() && r0 && r0 < R.PASSO)
      fili.filter(f => f.s === "ora").forEach((f, i) => {
        const e = document.createElement("i"),
          [a, b, c, d, u, v, x, y] = f.b;
        e.className = "tt-sc";
        box.append(e);
        e.animate(
          Array.from({ length: 9 }, (_, j, t = j / 8, z = 1 - t) => ({ transform: `translate(${z * z * z * a + 3 * z * z * t * c + 3 * z * t * t * u + t * t * t * x}px,${z * z * z * b + 3 * z * z * t * d + 3 * z * t * t * v + t * t * t * y}px)`, opacity: t < 0.2 || t > 0.8 ? 0 : 1 })),
          { duration: 1500, delay: 400 + i * 260, iterations: Infinity, fill: "backwards" }
        );
      });
  };
  /* la tappa scelta si riempie di vernice, poi si apre il muro */
  const vai = b => {
    const c = +b.dataset.tappa;
    if (blocco) return;
    blocco = true;
    SU.fai("via");
    const z = b.getBoundingClientRect(),
      r = (Math.min(S.l + 1, R.TANTI) - 1) % R.PASSO,
      { V, nodi, fili, X, Y } = strada0,
      n = nodi.find(n => n.x === X(r, c) && n.y === Y(r)),
      f = fili.find(f => f.b[6] === X(r, c) && f.b[7] === Y(r));
    VR.schizza([z.left + z.width / 2, z.top + z.height / 2], VD, 16, 0.7);
    if (f && !piano()) {
      const t = document.createElement("canvas");
      t.className = "tt-ri";
      q(".tt-ac").after(t);
      GC.rivolo(t, f, n, { ...V, dura: 300 });
    }
    b.classList.add("fa");
    setTimeout(() => vivo && el.dataset.s === "mappa" && gioca(0, c), piano() ? 0 : 380);
  };

  /* ---------- il muro ---------- */
  const ICO = {
      piu: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v16M4 12h16"/></svg>',
      luce: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 17.500h6M10 21h4M8.300 14.500a6.500 6.500 0 1 1 7.400 0c-.5.5-.7 1.200-.7 3H9c0-1.800-.2-2.500-.7-3z"/></svg>',
      coppa: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3M12 14v3.500M8.500 20h7"/></svg>'
    },
    /* c = la tappa toccata sulla mappa. Lo stesso muro lasciato a metà si riprende, su un'altra strada se ne fa uno nuovo */
    gioca = (nuovo, c) => {
      const l = Math.min(S.l + 1, R.TANTI),
        r = (l - 1) % R.PASSO;
      if (c === undefined) c = S.p && S.p.b >= 0 ? S.p.b : tappa;
      if (c === undefined) return mappa();
      tappa = c;
      if (nuovo || !S.p || (S.p.b !== undefined && S.p.b !== c)) {
        nuovo && S.t++;
        S.p = { ...R.nuovo(l, S.t, undefined, R.duro(r, c)), b: c };
        salva();
      }
      if (S.p.b === undefined) S.p.b = c; // un muro di prima della mappa: prende la strada toccata
      M = S.p;
      su = -1;
      fila = 0;
      blocco = false;
      vinta = null;
      SU.capo();
      SU.musica("lotta");
      const pr = sulla(r, c),
        k = pr ? coperta(pr.g) : "";
      scena(
        "muro",
        `<div class="tt-ca${k ? "" : " senza"}"><span><strong aria-live="polite">${num(M.p)}</strong>Livello ${M.l}</span>${k}<span class="de"><b data-rec>${ICO.coppa}${num(S.r)}</b>Record</span></div><ol class="tt-nu" aria-label="Numeri rimasti">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<li data-d="${n}"><svg viewBox="0 0 24 25" aria-hidden="true"><path d="${GOC}"/></svg><b>${n}</b></li>`).join("")}</ol><div class="tt-vi"><div class="tt-gr"></div></div><div class="tt-ba"><span></span><button type="button" class="tt-to" data-piu>${ICO.piu}<b></b></button><button type="button" class="tt-to" data-luce>${ICO.luce}<b></b></button></div>`
      );
      K = [...M.n].map((n, i) => casella(n, M.s[i] === "1", i >= M.f && M.f));
      q(".tt-gr").append(...K);
      posa();
      stato();
      if (R.perso(M)) return fine();
      /* la prima volta di sempre: una coppia si accende da sola, così si capisce senza leggere */
      if (!S.l && !M.p) setTimeout(() => vivo && M && !M.p && su < 0 && accendi(), 900);
    },
    casella = (n, sp, nu) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "tt-c" + (sp ? " sp" : "") + (nu ? " nu" : "");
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
      const T = R.restano(M);
      el.querySelectorAll(".tt-nu li").forEach((e, i) => {
        e.classList.toggle("ok", !T[i]);
      });
      const pr = q(".tt-pr");
      /* quanto è piena la goccia sulla carta: il "+" non la svuota */
      M.v = Math.max(+M.v || 0, 1 - R.accese(M) / R.LIV(M.l).n);
      pr && pr.style.setProperty("--su", Math.min(1, M.v));
      q(".tt-ca strong").textContent = num(M.p);
      if (M.p > S.r) q("[data-rec]").innerHTML = ICO.coppa + num(M.p);
      const fermo = !R.mosse(M).length;
      [["piu", M.a, "Aggiungi i numeri rimasti"], ["luce", M.i, "Mostra una coppia"]].forEach(([k, n, t]) => {
        const b = q(`[data-${k}]`);
        q("b", b).textContent = n;
        b.setAttribute("aria-label", `${t}: ${n}`);
        b.disabled = !n || (k === "luce" && fermo);
      });
      q("[data-piu]").classList.toggle("qui", fermo && M.a > 0);
    },
    scegli = i => {
      if (su >= 0 && K[su]) K[su].classList.remove("su");
      su = i;
      if (i >= 0) K[i].classList.add("su");
    },
    spegniLuce = () => el.querySelectorAll(".tt-c.ai").forEach(b => b.classList.remove("ai"));
  const tocca = b => {
    const i = K.indexOf(b);
    if (blocco || i < 0 || M.s[i] !== "0") return;
    spegniLuce();
    if (su === i) return scegli(-1), SU.fai("tocco");
    if (su < 0) return scegli(i), SU.fai("presa", i % 3), vibra(6);
    const e = R.spegni(M, su, i);
    if (!e) {
      /* non va: si riparte da quella appena toccata, e se i numeri andavano bene ma non si vedono lo dice la scossa */
      const a = K[su],
        vanno = R.va(M.n[su], M.n[i]);
      scegli(i);
      SU.fai(vanno ? "no" : "presa", i % 3);
      if (vanno) for (const x of [a, b]) x.classList.remove("no"), void x.offsetWidth, x.classList.add("no");
      return;
    }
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
    const due = [K[i], K[j]];
    scegli(-1);
    const arriva = getto(i, j);
    volano(e.su, j);
    due.forEach((b, k) => {
      b.disabled = true;
      b.style.setProperty("--a", (k ? arriva : 0) + "ms");
      b.classList.add("sp", "va");
      setTimeout(() => b.classList.remove("va"), 520 + arriva);
    });
    SU.bene(e.q ? 0.5 : 0.25);
    SU.fai("carta", "trap", ++fila);
    vibra(e.file.length ? [12, 40, 26] : 12);
    M = S.p = e.M;
    tieni(QUI, { w: Date.now(), p: e.vuoto ? null : M });
    if (!e.file.length) return dopo(e);
    /* la fila si accende di cromo e cade */
    blocco = true;
    const via = K.filter((_, k) => e.file.includes(Math.floor(k / C)));
    setTimeout(() => {
      if (!vivo || S.p !== M) return;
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
      if (!vivo || S.p !== M) return;
      via.forEach(b => b.remove());
      K = K.filter(b => !via.includes(b));
      blocco = false;
      posa();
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
    const N = R.aggiungi(M);
    if (!N || blocco) return;
    spegniLuce();
    scegli(-1);
    const da = M.n.length;
    M = S.p = N;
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
  const accendi = () => {
      const m = migliore();
      if (!m) return;
      spegniLuce();
      scegli(-1);
      m.forEach(i => K[i].classList.add("ai"));
      const v = q(".tt-vi"),
        y = Math.floor(m[0] / C) * (v.clientWidth / C);
      if (y < v.scrollTop || y + 50 > v.scrollTop + v.clientHeight) v.scrollTo({ top: y - 80, behavior: piano() ? "auto" : "smooth" });
    },
    aiuto = () => {
      if (blocco || !M.i || !R.mosse(M).length || q(".tt-c.ai")) return;
      M = S.p = { ...M, i: M.i - 1 };
      tieni(QUI, { w: Date.now(), p: M });
      accendi();
      SU.fai("mira");
      stato();
    };

  /* ---------- finali ---------- */
  const vittoria = () => {
    blocco = true;
    const l = M.l,
      p = M.p,
      rec = p > S.r,
      fin = finita(), // già arrivati in fondo: si rigioca per il record
      r = (l - 1) % R.PASSO,
      b = M.b ?? R.aperte(S.l, S.x).pop(),
      g = gocciaOra(),
      w = biglietto(g),
      c = r === R.PASSO - 1 && !fin ? sulla(r, b) : null;
    S = { ...S, l: Math.max(S.l, l), x: fin ? S.x : r === R.PASSO - 1 && l < R.TANTI ? "" : M.b === undefined ? S.x : R.via(r, b), r: Math.max(S.r, p), t: 0, p: null };
    tappa = undefined;
    salva();
    /* scritta subito: chiudere a metà non la cambia */
    if (c) D.prendi(w, c);
    vinta = c;
    stato();
    colata(() => {
      SU.fai("vinta");
      /* senza carta si torna subito sulla mappa, con la tappa nuova accesa */
      if (!c && l < R.TANTI) return mappa();
      scena(
        "vinta",
        `<div class="tt-fn">${c ? `<div class="tt-carta">${D.faccia(c.k + "|" + c.a)}</div>` : ""}<div class="tt-pt"><b>${num(p)}</b>${rec ? "<span>Record</span>" : ""}</div><div class="tt-bt">${c ? (D.ospite() ? '<button type="button" class="btn" data-entra>Entra e tienila</button>' : '<button type="button" class="btn" data-album>Mettila nell\'album</button>') : ""}<button type="button" class="btn${c ? " k" : ""}" data-mappa>${l < R.TANTI ? "Livello " + (l + 1) : "Mappa"}</button></div></div>`
      );
    });
  };
  const fine = () => {
    blocco = true;
    const n = R.accese(M);
    S = { ...S, r: Math.max(S.r, M.p), t: S.t + 1, p: null };
    salva();
    spegniLuce();
    const io = M;
    setTimeout(() => {
      if (!vivo || M !== io) return;
      SU.fai("persa");
      el.dataset.s = "persa";
      q(".tt-ba").innerHTML = `<div class="tt-ko"><p>${n === 1 ? "Ne restava 1" : "Ne restavano " + n}</p><button type="button" class="btn" data-gioca>Riprova</button><button type="button" class="tt-x" data-mappa>Mappa</button></div>`;
      q(".tt-ko .btn").focus({ preventScroll: true });
    }, 700);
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
      d.innerHTML = `<div><section>${mini("77", [0, 1], 2)}${mini("46", [0, 1], 2)}<p>Uguali, o che fanno 10</p></section><section>${mini("3..7", [0, 3], 4)}${mini("8.5.2.419", [0, 4], 3, ["M.5 .5L1.5 1.5"])}<p>Anche da lontano, se in mezzo è spento</p></section><section>${mini("5279.16", [3, 5], 4, ["M3.5 .5H4.2", "M-.2 1.5H1.5"])}<p>Anche a capo, sulla fila sotto</p></section><section><span class="tt-to">${ICO.piu}</span><p>Riscrive in fondo i numeri rimasti</p></section><button type="button" class="btn" data-ok>Ok</button></div>`;
      el.append(d);
      q("[data-ok]", d).focus({ preventScroll: true });
    };

  const clicca = e => {
    SU.sveglia();
    const b = e.target.closest("button, a"),
      d = b && b.dataset;
    if (!b) return e.target.classList.contains("tt-re") && come();
    if (b.classList.contains("tt-c")) return tocca(b);
    if (b.getAttribute("href") === "#trapten") {
      /* dal muro al menu: il muro resta lì, lo si riprende */
      e.preventDefault();
      if (S.p) salva();
      SU.fai("tocco");
      return el.dataset.s === "mappa" ? titolo() : mappa();
    }
    if ("muto" in d) {
      muto = muto ? 0 : 1;
      tieni(MUTO, muto);
      b.setAttribute("aria-pressed", !!muto);
      return muto ? SU.zitti() : SU.accendi();
    }
    if ("come" in d || "ok" in d) return SU.fai("tocco"), come();
    if ("tappa" in d) return vai(b);
    if ("mappa" in d) return SU.fai("tocco"), mappa();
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
    misura = () => (VR.misura(), el.dataset.s === "mappa" ? !blocco && mappa() : M && q(".tt-gr") && posa()),
    nascosta = () => document.hidden && vivo && M && S.p && salva();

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
      if (M && S.p) salva();
      vivo = false;
      clearTimeout(cane);
      SU.chiudi();
      VR.chiudi();
      removeEventListener("keydown", tasti);
      removeEventListener("resize", misura);
      document.removeEventListener("visibilitychange", nascosta);
      document.body.classList.remove("gio-on", "tt-on");
      q(".tt-re") && q(".tt-re").remove();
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
