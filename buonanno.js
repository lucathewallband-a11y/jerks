/* Le 18 gocce di Buon 2027 (Luca, 1 gen 2027: "dopo un po' che scorri cadono delle gocce, se ne prendi 7 su 18 vinci la carta"). Un intermezzo nel DROP di ANNA, 22simba e Olly aperto dalla cartolina in Home.
   MAI sopra a un video: prima di chiamarlo app.js ferma e nasconde il player, e la clip nuova parte solo quando qui è finito. Non conta cosa o quanto si è guardato: lo vieta YouTube.
   Sei ondate da tre: con un dito se ne prendono una o due a ondata, per arrivare a sette bisogna starci. Tarate con jerks/buon2027/prove/tara.js */
window.DRPBUON = (() => {
  "use strict";
  const QUANTE = 18,
    SERVONO = 7,
    ONDA = 1300, // tra un'ondata e l'altra
    DITO = 47, // quanto lontano dal centro della goccia si può toccare
    fermo = matchMedia("(prefers-reduced-motion:reduce)"),
    /* [quando parte, quanto ci mette a cadere]: sempre più svelte */
    TEMPI = Array.from({ length: QUANTE }, (_, i) => {
      const o = Math.floor(i / 3);
      return [500 + o * ONDA + (i % 3) * 170, 1600 - o * 90];
    });
  /* fine(true) = presa la carta */
  const parti = fine => {
    const o = document.createElement("div"),
      G = '<img alt="" src="goccia/goccia-3d.webp" draggable="false">';
    o.id = "bn27";
    o.tabIndex = -1;
    o.setAttribute("role", "dialog");
    o.setAttribute("aria-label", "Cadono delle gocce: prendine 7. Anche con la barra spaziatrice");
    o.innerHTML = `<i class="bp"></i><div class="bs" role="status" aria-label="0 su 7">${`<span>${G}</span>`.repeat(SERVONO)}</div><button type="button" class="sx" aria-label="Chiudi">×</button>`;
    const W = innerWidth,
      H = innerHeight,
      L = Math.min(W, 520),
      piano = fermo.matches,
      /* le tre di un'ondata cadono in tre corsie diverse, in ordine sparso */
      D = TEMPI.map(([t, d], i) => {
        const e = document.createElement("div");
        e.className = "bg";
        e.innerHTML = G;
        return { e, t, d, i, x: 0 };
      });
    for (let i = 0; i < QUANTE; i += 3)
      [0, 1, 2]
        .sort(() => Math.random() - 0.5)
        .forEach((c, j) => (D[i + j].x = (W - L) / 2 + 34 + ((L - 68) * (c + 0.2 + Math.random() * 0.6)) / 3));
    D.forEach(g => o.append(g.e));
    document.body.append(o);
    o.focus({ preventScroll: true });
    let T = 0,
      prese = 0,
      raf = 0,
      finita = 0,
      tasto = 0;
    const su = 60,
      /* dov'è una goccia adesso, o null. Con "Riduci movimento" non cade: compare al suo posto e svanisce */
      y = (g, t) => {
        const q = (t - g.t) / g.d;
        return g.preso || q < 0 || q > 1 ? null : piano ? H * (0.3 + 0.18 * (g.i % 3)) : -su + (H + 2 * su) * (0.72 * q + 0.28 * q * q);
      },
      via = vinta => {
        if (finita) return;
        finita = 1;
        cancelAnimationFrame(raf);
        removeEventListener("hashchange", esci);
        removeEventListener("keydown", giu, true);
        o.classList.add("via");
        setTimeout(
          () => {
            o.remove();
            fine(vinta);
          },
          vinta ? 420 : 260
        );
      },
      esci = () => via(false),
      prendi = g => {
        g.preso = 1;
        g.e.classList.add("presa");
        const s = o.querySelectorAll(".bs span")[prese++];
        s.classList.add("on");
        s.parentNode.setAttribute("aria-label", `${prese} su ${SERVONO}`);
        navigator.vibrate && navigator.vibrate(prese === SERVONO ? [30, 40, 90] : 12);
        if (prese === SERVONO) via(true);
      },
      giu = e => {
        if (e.key === "Escape") {
          e.stopImmediatePropagation();
          return esci();
        }
        if (e.key !== " " && e.key !== "Enter") return;
        if (e.target.closest && e.target.closest("button")) return;
        e.preventDefault();
        e.stopImmediatePropagation();
        /* coi tasti la più bassa, una ogni mezzo secondo: a raffica sarebbe regalata */
        const t = performance.now();
        if (e.repeat || t - tasto < 500) return;
        tasto = t;
        const g = D.find(g => y(g, t - T) !== null);
        if (g) prendi(g);
      };
    o.addEventListener("pointerdown", e => {
      if (finita || !T || e.target.closest("button")) return;
      const t = performance.now() - T,
        v = D.map(g => [g, y(g, t)])
          .filter(x => x[1] !== null)
          .map(([g, b]) => [g, Math.hypot(g.x - e.clientX, b - e.clientY)])
          .sort((a, b) => a[1] - b[1])[0];
      if (v && v[1] <= DITO) prendi(v[0]);
    });
    o.querySelector("button").addEventListener("click", esci);
    ["touchmove", "wheel"].forEach(k => o.addEventListener(k, e => e.preventDefault(), { passive: false }));
    addEventListener("hashchange", esci);
    addEventListener("keydown", giu, true);
    let prima = 0;
    const giro = ora => {
      /* se l'app va in sottofondo le gocce aspettano */
      if (!T) T = ora;
      else if (ora - prima > 400) T += ora - prima - 16;
      prima = ora;
      const t = ora - T;
      for (const g of D) {
        if (g.preso) continue;
        const b = y(g, t);
        if (b !== null) g.e.style.transform = `translate3d(${g.x}px,${b}px,0)`;
        const c = b === null ? "" : "1";
        if (g.op !== c) g.e.style.opacity = g.op = c;
      }
      const u = D[QUANTE - 1];
      /* finite, o non ne ha toccata nessuna delle prime nove: non gli interessa, si torna ai video */
      if (t > u.t + u.d + 150 || (!prese && t > D[8].t + D[8].d)) return via(false);
      raf = requestAnimationFrame(giro);
    };
    raf = requestAnimationFrame(giro);
  };
  return { parti, TEMPI, DITO, QUANTE, SERVONO };
})();
