// Il mio album (Luca, 31 dic 2026: "un album nel Diary stile Pokémon TCG", "deve essere bello l'idea di collezionare", "deve avere le carte che mancano").
// Un raccoglitore per ogni tipo di carta: copertina, pagine da nove tasche che si girano col dito, tasche vuote con la sagoma di chi manca.
// Che carte ci sono lo dice app.js (DRPALBD). Qui solo le pagine: nessun conto totale, mai (regola di Luca), solo quante ne mancano nella pagina che guardi.
// Le Leggendarie restano fuori: hanno la loro griglia (drawLeg in app.js).
(() => {
  const D = window.DRPALBD,
    B = document.getElementById("alb"),
    esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]),
    norm = s =>
      s
        .toLowerCase()
        .normalize("NFKD")
        .replace(/[^a-z0-9]/g, ""),
    PIANO = matchMedia("(prefers-reduced-motion:reduce)"),
    N = 9;
  B.innerHTML = `<div class="alw" tabindex="-1"><div class="als asx"></div><div class="als adx"></div><div class="alg"><div class="afr"></div><div class="aret"></div></div></div>
<div class="alc"><button type="button" class="alv" data-v="-1" aria-label="Pagina prima">‹</button><div class="alq" role="status"></div><button type="button" class="alv" data-v="1" aria-label="Pagina dopo">›</button></div>
<div class="alf"><button type="button" class="alm" aria-pressed="false">Mi mancano</button><input type="search" class="alr" placeholder="Cerca un artista" aria-label="Cerca un artista nell'album" autocomplete="off" enterkeyhint="search"></div>
<div class="alx" hidden role="dialog" aria-modal="true" aria-labelledby="alxn"></div>`;
  /* il foglio sta sopra a tutto, barra in basso compresa */
  const q = s => B.querySelector(s),
    W = q(".alw"),
    SX = q(".als.asx"),
    DX = q(".als.adx"),
    G = q(".alg"),
    FR = q(".afr"),
    RT = q(".aret"),
    X = q(".alx");
  document.body.append(X);
  let C = null, // il capitolo aperto: [tasto, nome, materiale]
    P = [], // i suoi posti
    F = [], // quelli che si vedono: tutti, o solo quelli che mancano
    solo = false,
    doppio = false,
    v = 0, // la vista: sul telefono una pagina (0 = copertina), sul computer due affiancate
    giro = null,
    timer = 0,
    attesa = null; // la carta appena vinta che deve ancora mettersi a posto
  const dove = {}, // per ogni capitolo, dove eri rimasto
    fatte = new Map();

  /* ---- le facce ---- */
  const pagine = () => Math.max(1, Math.ceil(F.length / N)),
    viste = () => (doppio ? 1 + Math.ceil(pagine() / 2) : 1 + pagine()),
    /* le facce di una vista: 0 è la copertina, da 1 le pagine, null niente */
    sini = x => (doppio && x > 0 ? 2 * x - 1 : null),
    dest = x => (doppio ? (x === 0 ? 0 : 2 * x <= pagine() ? 2 * x : null) : x),
    vista = pag => (doppio ? Math.ceil(pag / 2) : pag),
    pezzi = pag => F.slice((pag - 1) * N, pag * N);
  const tasca = (p, i) => {
    if (!p) return '<div class="atas niente"></div>';
    if (p.h) return `<div class="atas${p.no ? "" : " apre"}" data-a="${esc(p.a)}">${p.h}</div>`;
    return `<div class="atas aman${p.s ? " att" : ""}" data-a="${esc(p.a)}"><button type="button" data-man="${i}" aria-label="${p.s ? "Si apre venerdì" : "Ti manca"}: ${esc(p.a)}"><span class="dc k-${C[2]} asag">${D.sagoma(p.a)}</span><b${p.a.length > 11 ? ' class="lu"' : ""}>${esc(p.a)}</b>${p.s ? "<i>venerdì</i>" : ""}</button></div>`;
  };
  const copertina = () => {
    const ha = P.filter(p => p.h && !p.no).length,
      /* la goccia si riempie, senza numeri. Alla prima carta si deve già vedere qualcosa */
      l = P.length ? (ha ? Math.max(0.09, ha / P.length) : 0) : 0;
    return `<div class="acop k-${C[2]}"><img alt="" src="oro/d/${C[2]}-fondo.webp?${C[2] === "cur" ? 3 : 2}"><i class="dor"></i><strong>${esc(C[1])}</strong><div class="aliv" role="img" aria-label="${ha === P.length ? "Capitolo completo" : ha ? "In riempimento" : "Ancora vuoto"}"><svg viewBox="4 1 16 22" aria-hidden="true"><defs><clipPath id="alcl"><path d="M12 1.8c3.6 4.6 7.4 8.6 7.4 13a7.4 7.4 0 0 1-14.8 0c0-4.4 3.8-8.4 7.4-13z"/></clipPath><linearGradient id="algr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="var(--l1)"/><stop offset=".45" stop-color="var(--l2)"/><stop offset="1" stop-color="var(--l3)"/></linearGradient><radialGradient id="allu" cx=".36" cy=".52" r=".34"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs><path class="vu" d="M12 1.8c3.6 4.6 7.4 8.6 7.4 13a7.4 7.4 0 0 1-14.8 0c0-4.4 3.8-8.4 7.4-13z"/><g clip-path="url(#alcl)"><path class="on" style="translate:0 ${(22.2 - 20.4 * l).toFixed(2)}px" d="M-8 0q3-1 6 0t6 0 6 0 6 0 6 0 6 0V24H-8z"/></g><path class="lm" d="M12 1.8c3.6 4.6 7.4 8.6 7.4 13a7.4 7.4 0 0 1-14.8 0c0-4.4 3.8-8.4 7.4-13z"/><path class="lc" d="M8 14.800a4 4 0 0 0 3.200 3.900"/></svg></div><em>DRP</em></div>`;
  };
  const faccia = i => {
    if (i === null) return "";
    if (!fatte.has(i)) {
      if (!i) fatte.set(i, copertina());
      else {
        const L = pezzi(i),
          pien = !solo && L.length === N && L.every(p => p.h && !p.no);
        fatte.set(
          i,
          `<div class="apag k-${C[2]}${pien ? " apien" : ""}" data-p="${i}"><div class="atgr">${Array.from({ length: N }, (_, j) => tasca(L[j], (i - 1) * N + j)).join("")}</div>${F.length ? "" : `<p class="afin">${solo && P.length ? "Qui non ti manca niente." : "Questo capitolo si apre presto."}</p>`}</div>`,
        );
      }
    }
    return fatte.get(i);
  };
  const metti = (el, i) => {
    const k = i === null ? "" : i + "";
    if (el._k === k && el._g === gen) return;
    el._k = k;
    el._g = gen;
    el.innerHTML = faccia(i);
    el.classList.toggle("vuo", i === null);
  };
  let gen = 0;
  const ferma = () => {
    metti(SX, sini(v));
    metti(DX, dest(v));
    G.classList.remove("on");
    W.classList.toggle("chiuso", v === 0);
    W.classList.toggle("ultima", dest(v) === null);
    const pa = [sini(v), dest(v)].filter(x => x),
      Q = q(".alq");
    if (!pa.length) Q.innerHTML = `<b>${esc(C[1])}</b>`;
    else {
      const L = pa.flatMap(pezzi),
        m = L.filter(p => !p.h || p.no).length;
      Q.innerHTML =
        `<b>Pagina ${pa.join(" e ")}</b>` +
        (solo || !L.length
          ? ""
          : `<span class="gcs k-${C[2]}" role="img" aria-label="${m ? (m > 1 ? "Ne mancano " + m : "Ne manca una") : "Pagina completa"}">${L.map(p => D.goccia.replace("<svg", `<svg class="${p.h && !p.no ? "on" : ""}"`)).join("")}</span>`);
    }
    B.querySelectorAll(".alv").forEach(b => (b.disabled = v + +b.dataset.v < 0 || v + +b.dataset.v >= viste()));
    if (C) dove[C[0]] = doppio ? v * 2 - 1 : v;
  };

  /* ---- girare la pagina ---- */
  /* a = da 0 (ferma a destra) a 1 (girata a sinistra). Il foglio si inarca, prende luce e fa ombra sotto */
  const piega = a => {
    const s = Math.sin(a * Math.PI),
      ret = a > 0.5;
    G.style.transform = `rotateY(${(-180 * a).toFixed(2)}deg) skewY(${(-s * 2.6).toFixed(2)}deg)`;
    G.style.setProperty("--o", s.toFixed(3));
    G.classList.toggle("dietro", ret);
    W.style.setProperty("--od", (ret ? 0 : s * 0.75).toFixed(3));
    W.style.setProperty("--os", (ret ? s * 0.6 : 0).toFixed(3));
  };
  const prepara = a => {
    /* a = la vista dove si va */
    const av = a > v,
      d = av ? v : a,
      s = av ? a : v;
    metti(FR, dest(d));
    metti(RT, sini(s));
    RT.classList.toggle("bia", !doppio);
    metti(DX, dest(s));
    metti(SX, sini(d));
    W.classList.remove("chiuso", "ultima");
    G.classList.add("on");
    giro = { a, av, p: 0 };
    piega(av ? 0 : 1);
  };
  const anima = (fino, fatto, ms = 460) => {
    const g = giro,
      da = g.p,
      t0 = performance.now(),
      T = Math.max(140, ms * Math.abs(fino - da));
    g.va = true;
    const passo = t => {
      if (giro !== g) return;
      const u = Math.min(1, (t - t0) / T),
        e = 1 - (1 - u) ** 2.4;
      g.p = da + (fino - da) * e;
      piega(g.av ? g.p : 1 - g.p);
      if (u < 1) return requestAnimationFrame(passo);
      if (fino) v = g.a;
      giro = null;
      ferma();
      fatto && fatto();
    };
    requestAnimationFrame(passo);
  };
  const vai = (a, fatto, ms = 620) => {
    clearTimeout(timer);
    a = Math.max(0, Math.min(viste() - 1, a));
    if (giro) {
      /* un'altra pagina mentre una gira: quella finisce subito */
      if (giro.va) v = giro.a;
      giro = null;
      ferma();
    }
    if (a === v) return fatto && fatto();
    if (PIANO.matches || document.hidden) {
      v = a;
      ferma();
      return fatto && fatto();
    }
    prepara(a);
    anima(1, fatto, ms);
  };
  let dito = null,
    mosso = 0;
  W.addEventListener("pointerdown", e => {
    clearTimeout(timer);
    if (e.button || giro) return;
    dito = { x: e.clientX, y: e.clientY, i: e.pointerId, t: performance.now() };
  });
  W.addEventListener("pointermove", e => {
    if (!dito || e.pointerId !== dito.i) return;
    const dx = e.clientX - dito.x,
      dy = e.clientY - dito.y;
    if (!dito.g) {
      if (Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) return void (dito = null);
      if (Math.abs(dx) < 9 || Math.abs(dx) < Math.abs(dy) * 1.2) return;
      const a = v + (dx < 0 ? 1 : -1);
      if (a < 0 || a >= viste() || PIANO.matches) return void (dito = null);
      try {
        W.setPointerCapture(dito.i);
      } catch (_) {}
      prepara(a);
      dito.g = giro;
      dito.x = e.clientX;
      return;
    }
    if (giro !== dito.g) return void (dito = null);
    giro.p = Math.max(0, Math.min(0.98, ((giro.av ? -dx : dx) / W.clientWidth) * (doppio ? 1 : 0.92)));
    piega(giro.av ? giro.p : 1 - giro.p);
    dito.u = { x: e.clientX, t: performance.now() };
  });
  const lascia = e => {
    if (!dito || e.pointerId !== dito.i) return;
    const d = dito;
    dito = null;
    if (!d.g || giro !== d.g) return;
    mosso = performance.now();
    const vel = ((d.g.av ? -1 : 1) * (e.clientX - d.x)) / Math.max(1, performance.now() - d.t);
    if (e.type === "pointercancel") anima(giro.p > 0.4 ? 1 : 0);
    else anima(giro.p > 0.26 || vel > 0.35 ? 1 : 0);
  };
  W.addEventListener("pointerup", lascia);
  W.addEventListener("pointercancel", lascia);
  /* finito di girare, il tocco non deve anche aprire la carta sotto al dito */
  W.addEventListener(
    "click",
    e => {
      if (performance.now() - mosso < 350) {
        e.stopPropagation();
        e.preventDefault();
      }
    },
    true,
  );
  W.addEventListener("dragstart", e => e.preventDefault());

  /* ---- misure ---- */
  const misura = () => {
    if (!B.offsetParent) return;
    const l = B.clientWidth,
      d = l >= 900,
      su = B.getBoundingClientRect().top + B.closest(".mvp").scrollTop,
      sotto = (document.querySelector("nav.tab") || {}).offsetHeight || 0,
      alto = innerHeight - su - (l >= 1000 ? 0 : sotto) - 72;
    /* una pagina di larghezza w è alta circa 1.41 w */
    const w = d ? Math.min(560, l / 2 - 40, Math.max(300, alto / 1.41)) : Math.min(l - 16, 560, Math.max((l - 16) * 0.78, alto / 1.41));
    W.style.setProperty("--w", w.toFixed(1) + "px");
    if (d !== doppio) {
      const pa = doppio ? Math.max(0, v * 2 - 1) : v;
      doppio = d;
      W.classList.toggle("adue", d);
      v = Math.min(viste() - 1, vista(pa));
      giro = null;
      if (C) ferma();
    }
  };
  addEventListener("resize", misura);

  /* ---- aprire, cercare, rifare ---- */
  const filtra = () => {
    F = solo ? P.filter(p => !p.h || p.no) : P;
    fatte.clear();
    gen++;
  };
  const leggi = () => {
    P = D.posti(C[0]);
    filtra();
  };
  const trova = f => {
    const i = F.findIndex(f);
    return i < 0 ? -1 : vista(Math.floor(i / N) + 1);
  };
  const apri = t => {
    const c = D.capitoli().find(c => c[0] === t) || D.capitoli()[0];
    clearTimeout(timer);
    giro = null;
    dito = null;
    chiudi();
    C = c;
    B.dataset.k = c[2];
    solo = false;
    q(".alm").setAttribute("aria-pressed", false);
    q(".alr").value = "";
    leggi();
    misura();
    v = 0;
    ferma();
    if (attesa) return arrivo();
    /* si apre da solo, dove eri rimasto: la copertina è il piacere di un attimo */
    timer = setTimeout(() => vai(vista(Math.max(1, dove[c[0]] || 1)), null, 900), PIANO.matches ? 0 : 850);
    dove[c[0]] = dove[c[0]] || 1;
  };
  const rifa = () => {
    if (!C || giro) return;
    leggi();
    v = Math.min(v, viste() - 1);
    ferma();
  };
  q(".alm").addEventListener("click", e => {
    solo = !solo;
    e.currentTarget.setAttribute("aria-pressed", solo);
    clearTimeout(timer);
    giro = null;
    filtra();
    v = 1;
    ferma();
  });
  let segnoT = 0;
  const segna = a => {
    B.querySelectorAll(".atas.aqui").forEach(e => e.classList.remove("aqui"));
    const e = [...W.querySelectorAll(".als .atas")].find(e => e.dataset.a === a);
    if (e) e.classList.add("aqui");
    clearTimeout(segnoT);
    segnoT = setTimeout(() => e && e.classList.remove("aqui"), 2600);
  };
  q(".alr").addEventListener("input", e => {
    const n = norm(e.target.value);
    if (n.length < 2) return;
    const p = F.find(p => norm(p.a).startsWith(n)) || F.find(p => norm(p.a).includes(n));
    if (p)
      return vai(
        trova(x => x === p),
        () => segna(p.a),
      );
    /* sta in un altro capitolo: ci si va, senza perdere quello che hai scritto */
    for (const c of D.capitoli()) {
      if (c[0] === C[0] || c[0] === "fu") continue;
      const o = D.posti(c[0]).find(p => norm(p.a).startsWith(n));
      if (!o || n.length < 3) continue;
      const s = e.target.value;
      document.querySelector(`#gdtab [data-t="${c[0]}"]`).click();
      return setTimeout(() => {
        if (C[0] !== c[0]) return;
        e.target.value = s;
        vai(
          trova(x => x.a === o.a),
          () => segna(o.a),
        );
      }, 60);
    }
  });
  q(".alr").addEventListener("keydown", e => e.key === "Enter" && e.target.blur());
  B.addEventListener("click", e => {
    const f = e.target.closest(".alv");
    if (f) return vai(v + +f.dataset.v);
    const m = e.target.closest("[data-man]");
    if (m) return manca(F[+m.dataset.man]);
    if (e.target.closest(".acop") && !giro) vai(1);
  });
  addEventListener("keydown", e => {
    if (
      !B.offsetParent ||
      !C ||
      e.target.matches("input,textarea") ||
      !document.getElementById("oro").hidden ||
      document.querySelector(".modal.on")
    )
      return;
    if (e.key === "Escape" && !X.hidden) {
      e.stopImmediatePropagation();
      chiudi();
    } else if (X.hidden && e.key === "ArrowRight") vai(v + 1);
    else if (X.hidden && e.key === "ArrowLeft") vai(v - 1);
  });

  /* ---- la carta che manca ---- */
  let daDove = null;
  const chiudi = () => {
    if (X.hidden) return;
    X.hidden = true;
    X.innerHTML = "";
    if (daDove && daDove.isConnected) daDove.focus({ preventScroll: true });
    daDove = null;
  };
  /* K = il capitolo della carta: quello aperto, o quello che dice la fila in Home */
  const manca = (p, K = C) => {
    if (!p) return;
    clearTimeout(timer);
    daDove = document.activeElement;
    const cu = K[0] === "cu",
      n = D.soglia(p.a);
    X.className = "alx k-" + K[2];
    X.innerHTML = `<div class="afo"><div class="aca">${D.coperta(K[2], p.a)}</div><div class="ate"><h2 id="alxn">${p.s ? "Venerdì si scopre" : "Ti manca " + esc(p.a)}</h2><p>${
      p.s
        ? `Su ${esc(p.a)} hai già puntato. Se siete almeno ${n} a crederci, la carta viene qui.`
        : cu
          ? `Droppa ${p.v && p.v[10] !== "Curiosity" ? "un suo pezzo" : "una sua clip in DROP CURIOSITY"}: la carta è subito tua.`
          : `Droppa un suo pezzo ${{ trap: "in TRAP DROP", punk: "in DROP PUNK", lava: "in DROP LAVA" }[K[2]] || "nel DROP"}, poi nel Diary tocca Gold Drop. Se venerdì siete almeno ${n} a crederci, è tua.`
    }</p>${p.v && !p.s ? '<button type="button" class="btn vai">Vai a prenderla</button>' : ""}<button type="button" class="btn k achi">Chiudi</button>${D.capo() && D.esempio() ? '<button type="button" class="apro">Prova: fai finta di vincerla</button>' : ""}</div></div>`;
    X.hidden = false;
    X.querySelector(".btn").focus({ preventScroll: true });
    X.onclick = e => {
      if (e.target.closest(".vai")) {
        chiudi();
        D.prendi(p.a, K[2]);
      } else if (e.target.closest(".apro")) {
        chiudi();
        D.vinci(p.a, K[2]);
      } else if (e.target.closest(".achi") || !e.target.closest(".afo")) chiudi();
    };
  };

  /* ---- la carta vinta vola nel suo posto ---- */
  const arriva = (c, r) => {
    attesa = { c, r };
    if (B.offsetParent && C && D.capitoli().some(x => x[0] === C[0]) && !B.hidden) {
      const t = document.getElementById("gdp2").dataset.t;
      if (C[0] === t) {
        leggi();
        arrivo();
      } else apri(t);
    }
  };
  const arrivo = () => {
    const { c, r } = attesa;
    attesa = null;
    solo = false;
    q(".alm").setAttribute("aria-pressed", false);
    filtra();
    const a = trova(p => p.a === c.a);
    if (a < 0) return ferma();
    /* la tasca resta vuota finché la carta non ci entra */
    const f = document.createElement("div");
    f.className = "avola";
    f.innerHTML = D.aperta(c);
    f.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px`;
    document.body.append(f);
    B.dataset.vola = "1";
    const via = () => {
      f.remove();
      delete B.dataset.vola;
    };
    const posa = () => {
      const t = [...W.querySelectorAll(".als .atas")].find(e => e.dataset.a === c.a);
      if (!t || !B.offsetParent) return via();
      t.classList.add("arr");
      const R0 = t.getBoundingClientRect(),
        pag = B.closest(".mvp");
      /* se la tasca è sotto alla barra, la pagina scorre prima */
      if (R0.bottom > innerHeight - 90) pag.scrollTop += R0.bottom - innerHeight + 110;
      const R = t.getBoundingClientRect(),
        s = f.getBoundingClientRect(),
        k = R.width / s.width,
        dx = R.left - s.left,
        dy = R.top - s.top,
        fin = () => {
          via();
          t.classList.remove("arr");
          t.classList.add("den");
          navigator.vibrate && navigator.vibrate(18);
          const g = t.closest(".apag");
          if (g && g.classList.contains("apien")) {
            g.classList.add("afesta");
            navigator.vibrate && navigator.vibrate([20, 60, 60]);
            setTimeout(() => B.offsetParent && window.zapInviato && window.zapInviato("Pagina completa"), 700);
          }
        };
      if (PIANO.matches) return fin();
      f.animate(
        [
          { transform: "none", easing: "cubic-bezier(.3,0,.2,1)" },
          {
            transform: `translate(${dx * 0.55}px,${dy * 0.55 - 26}px) scale(${((1 + k) / 2) * 1.04}) rotate(-5deg)`,
            offset: 0.45,
            easing: "cubic-bezier(.5,0,.3,1)",
          },
          { transform: `translate(${dx}px,${dy - R.height * 0.24}px) scale(${k})`, offset: 0.8, easing: "cubic-bezier(.4,0,1,1)" },
          { transform: `translate(${dx}px,${dy}px) scale(${k})` },
        ],
        { duration: 1050, fill: "forwards" },
      ).onfinish = fin;
      setTimeout(() => f.isConnected && fin(), 1600);
    };
    if (a === v) {
      ferma();
      posa();
    } else vai(a, posa, 720);
  };
  addEventListener("hashchange", () => {
    chiudi();
    document.querySelectorAll(".avola").forEach(e => location.hash !== "#gold" && e.remove());
  });
  window.DRPALB = {
    apri,
    rifa,
    arriva,
    /* dalla fila in Home */
    manca: (t, a) => {
      const K = D.capitoli().find(c => c[0] === t);
      if (K)
        manca(
          D.posti(t).find(p => p.a === a),
          K,
        );
    },
  };
})();
