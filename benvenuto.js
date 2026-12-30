/* Le cinque domande a chi si è appena iscritto (Luca, 30 dic 2026: domande uguali per tutti ma fatte di scene vere, "approccio umano", mai un esame).
   Le fa lui, col cappuccio. Ogni risposta è una goccia che si spiaccica sullo sfondo: alla fine il quadro sei tu. Poi se ne va e si fa i fatti suoi.
   Cosa cambia nel DROP lo dice RISPOSTE in gusti.js, nello stesso ordine: se si tocca un elenco si tocca anche l'altro.
   Si salta sempre; quello che hai già risposto resta. Niente voti, niente giusto o sbagliato. */
(() => {
  "use strict";
  const X = window.DRPX,
    TAU = Math.PI * 2,
    fermo = matchMedia("(prefers-reduced-motion:reduce)").matches,
    VERDE = "#2df08a",
    AZZURRO = "#3cc4ff",
    ROSA = "#ff62a6",
    BIANCO = "#eef4f0",
    BOSCO = "#0f8f55";
  /* [domanda, come si risponde, [risposta, colore della macchia]] */
  const DOMANDE = [
    ["Sono le 3 di notte. Torni a casa con le cuffie. Cosa metti?", "gocce", [["Una piano", AZZURRO], ["Una che spacca", VERDE], ["Una che fa male", BIANCO], ["Una mai sentita", ROSA]]],
    ["La festa è moscia. Ti passano il telefono.", "gocce", [["Si balla", ROSA], ["Rap, alzate", VERDE], ["Una che cantano tutti", AZZURRO], ["Chitarre", BIANCO]]],
    ["Che forma ha la tua musica?", "forme", [["Calma", AZZURRO], ["A punte", ROSA], ["Pesante", BOSCO], ["Che esplode", VERDE]]],
    ["Quale scriveresti sul muro?", "muro", [["Vengo da giù e si sente", VERDE], ["Ti ho scritto, poi ho cancellato", AZZURRO], ["Urlo meglio di come parlo", ROSA], ["A domani ci penso domani", BIANCO]]],
    ["Un pezzo ti prende. Quante volte di fila?", "gocce", [["Finché lo odio", BOSCO], ["Due, poi cambio", AZZURRO], ["Una, avanti il prossimo", ROSA]]]
  ];
  const OCCHI = {
    "": "M-23-11Q-16-14-4-14L15-15Q25-15 24-6Q22 6 14 11Q-2 18-15 12Q-25 5-23-11z",
    felice: "M-24 7Q-16-14 1-14Q18-14 24 7Q12-2 0-2Q-13-2-24 7z"
  };
  const sorte = s => () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const scuro = c => "rgb(" + [1, 3, 5].map((i, k) => Math.round(parseInt(c.slice(i, i + 2), 16) * 0.62 + [2, 8, 5][k])) + ")",
    curva = t => 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2;
  /* una macchia di vernice, g = quanto è già aperta */
  const macchia = (x, m, g) => {
    const r = sorte(m.s * 131 + 7),
      B = Array.from({ length: 10 }, (_, i) => [((i + r() * 0.85) / 10) * TAU, 0.15 + r() ** 1.5 * 1.05, 0.1 + r() * 0.13]),
      R = m.r * g;
    /* chiara in alto, più scura in basso: vernice, non carta */
    const l = x.createLinearGradient(0, m.y - R, 0, m.y + R * 1.1);
    l.addColorStop(0, m.c);
    l.addColorStop(0.45, m.c);
    l.addColorStop(1, scuro(m.c));
    x.save();
    x.shadowColor = "rgba(0,0,0,.45)";
    x.shadowBlur = 14;
    x.shadowOffsetY = 5;
    x.fillStyle = l;
    x.beginPath();
    for (let k = 0; k < 170; k++) {
      const a = (k / 170) * TAU;
      let q = 0.66 + 0.05 * Math.sin(a * 3 + B[0][0] * 9) + 0.04 * Math.sin(a * 5 + B[1][0] * 7);
      for (const [b, l, d] of B) {
        const f = Math.atan2(Math.sin(a - b), Math.cos(a - b)) / d;
        q += l * 0.55 * Math.exp(-f * f * 1.6);
      }
      x.lineTo(m.x + Math.cos(a) * R * q, m.y + Math.sin(a) * R * q);
    }
    x.fill();
    x.restore();
    x.fillStyle = m.c;
    B.forEach(([a, l, d], i) => {
      if (i % 2 || l < 0.3) return;
      x.beginPath();
      x.arc(m.x + Math.cos(a) * R * (0.84 + l * 0.62), m.y + Math.sin(a) * R * (0.84 + l * 0.62), R * d * 0.55, 0, TAU);
      x.fill();
    });
    /* la luce sulla vernice */
    x.fillStyle = "rgba(255,255,255,.34)";
    x.beginPath();
    x.ellipse(m.x - R * 0.26, m.y - R * 0.34, R * 0.2, R * 0.08, -0.6, 0, TAU);
    x.fill();
  };
  /* le quattro forme: il raggio in ogni direzione, più quello che gli gira intorno */
  const FORME = [
    { r: (a, t) => 1 + 0.045 * Math.sin(a * 2 + t * 0.9) + 0.03 * Math.sin(a * 3 - t * 0.7), y: t => 3 * Math.sin(t * 1.1) },
    { r: (a, t) => 0.8 + (0.44 + 0.12 * Math.sin(t * 9 + Math.floor((a / TAU) * 9) * 2.4)) * Math.abs(((((a / TAU) * 9) % 1) + 1) % 1 - 0.5) * 2 - 0.12, y: t => 1.4 * Math.sin(t * 17) },
    { r: (a, t) => 1 + 0.1 * Math.cos(2 * a) - 0.16 * Math.max(0, -Math.sin(a)) + 0.05 * Math.sin(a) * Math.sin(t * 1.4), l: 1.12, y: t => -4 + 5 * Math.abs(Math.sin(t * 1.4)) ** 6, cola: 1 },
    { r: (a, t) => 0.66 + (0.2 + 0.5 * Math.max(0, Math.sin(t * 2.6)) ** 4) * Math.abs(Math.sin(a * 3.5 + 0.5 * Math.sin(a * 2))) ** 3 + 0.04 * Math.sin(a * 5 + t * 5), y: () => 0, botto: 1 }
  ];
  const forma = (c, k, colore) => {
    const D = Math.min(2, devicePixelRatio || 1),
      L = 132;
    c.width = c.height = L * D;
    const x = c.getContext("2d");
    return t => {
      const F = FORME[k],
        R = 40,
        y0 = F.y(t);
      x.setTransform(D, 0, 0, D, 0, 0);
      x.clearRect(0, 0, L, L);
      x.translate(L / 2, L / 2 + y0);
      const g = x.createRadialGradient(-13, -20, 3, 0, 4, R * 1.35);
      g.addColorStop(0, "#fff");
      g.addColorStop(0.16, colore);
      g.addColorStop(0.62, colore);
      g.addColorStop(1, "#06120c");
      x.fillStyle = g;
      x.shadowColor = colore + "66";
      x.shadowBlur = 16 * D;
      x.beginPath();
      for (let i = 0; i < 180; i++) {
        const a = (i / 180) * TAU,
          r = R * F.r(a, t);
        x.lineTo(Math.cos(a) * r * (F.l || 1), Math.sin(a) * r);
      }
      x.fill();
      x.shadowColor = "transparent";
      x.fillStyle = colore;
      if (F.cola) {
        const u = (t % 2.6) / 2.6;
        /* due colature attaccate al corpo: una si allunga e si ritira */
        for (const [cx, w, l] of [[-15, 5.5, 12 + 12 * Math.sin(u * Math.PI)], [13, 4, 7 + 4 * Math.sin(t * 1.3)]]) {
          x.beginPath();
          x.moveTo(cx - w * 2.2, R * 0.7);
          x.quadraticCurveTo(cx - w * 0.8, R * 0.86, cx - w, R * 0.8 + l);
          x.arc(cx, R * 0.8 + l, w, Math.PI, 0, true);
          x.quadraticCurveTo(cx + w * 0.8, R * 0.86, cx + w * 2.2, R * 0.7);
          x.fill();
        }
      }
      if (F.botto) {
        const u = ((t * 2.6 - 0.9) % TAU) / TAU;
        for (let i = 0; i < 11; i++) {
          const a = (i / 11) * TAU + 0.3 * (i % 3),
            d = R * (0.7 + 1.0 * Math.min(1, u * 2.4) * (0.7 + 0.3 * (i % 2)));
          x.beginPath();
          x.arc(Math.cos(a) * d, Math.sin(a) * d, (3 + (i % 3) * 1.6) * Math.max(0, 1 - u * 1.3), 0, TAU);
          x.fill();
        }
      }
    };
  };

  let via = null;
  window.DRPBV = () => {
    if (via) return;
    const o = document.createElement("div"),
      prima = document.activeElement;
    o.id = "bv";
    o.setAttribute("role", "dialog");
    o.setAttribute("aria-modal", "true");
    o.setAttribute("aria-label", "Cinque domande sui tuoi gusti");
    o.innerHTML = `<canvas class="bv-q" aria-hidden="true"></canvas><div class="bv-t"><div class="bv-n" aria-hidden="true">${DOMANDE.map(() => "<i></i>").join("")}</div><button type="button" class="bv-s">Salta</button></div><div class="bv-c"><div class="bv-l" aria-hidden="true"><img src="goccia/felpa-verde.webp?v=96" alt=""><svg viewBox="0 0 460 552"><g transform="translate(186 280) scale(-1 1)"><path/></g><g transform="translate(273 280)"><path/></g></svg></div><p class="bv-k"></p><h2 tabindex="-1"></h2><div class="bv-r"></div></div>`;
    document.body.append(o);
    document.documentElement.classList.add("bv-su");
    const q = s => o.querySelector(s),
      tela = q(".bv-q"),
      x = tela.getContext("2d"),
      lui = q(".bv-l"),
      occhi = u => o.querySelectorAll(".bv-l path").forEach(e => e.setAttribute("d", OCCHI[u])),
      M = [],
      T = [];
    let W = 0,
      H = 0,
      n = 0,
      giro = 0,
      vive = [],
      occupato = false,
      fine = false;
    const fra = (ms, f) => T.push(setTimeout(f, fermo ? 0 : ms));
    /* dove cadono le macchie: ai bordi, così le scritte restano libere; alla fine si raccolgono dietro di lui */
    const posto = i => {
      const s = Math.min(W, H, 640);
      if (fine) {
        const b = lui.getBoundingClientRect(),
          a = -Math.PI / 2 + (i / Math.max(1, M.length)) * TAU,
          d = b.width * 0.42;
        return [b.left + b.width / 2 + Math.cos(a) * d * 1.15, b.top + b.height * 0.46 + Math.sin(a) * d * 0.8, b.width * 0.5];
      }
      const [px, py, r] = [
        [0.02, 0.2, 0.2],
        [0.99, 0.3, 0.23],
        [0.0, 0.93, 0.26],
        [1.0, 0.88, 0.22],
        [0.5, 1.02, 0.2]
      ][i];
      return [W * px, H * py, s * r];
    };
    const misure = () => {
      const D = Math.min(2, devicePixelRatio || 1);
      W = innerWidth;
      H = innerHeight;
      tela.width = W * D;
      tela.height = H * D;
      x.setTransform(D, 0, 0, D, 0, 0);
      M.forEach((m, i) => (([m.x, m.y, m.r] = posto(i)), (m.da = null)));
      disegna(performance.now());
    };
    const disegna = ora => {
      x.clearRect(0, 0, W, H);
      for (const m of M) {
        const t = (ora - m.t) / 1000;
        if (t < 0) continue;
        const k = fermo || !m.da ? 1 : Math.min(1, t / 0.32),
          e = m.vola ? k * k : 1 - (1 - k) ** 3;
        if (m.vola && k < 1) {
          /* la goccia che parte dalla risposta */
          const X_ = m.da[0] + (m.x - m.da[0]) * e,
            Y_ = m.da[1] + (m.y - m.da[1]) * e;
          x.fillStyle = m.c;
          x.save();
          x.translate(X_, Y_);
          x.rotate(Math.atan2(m.y - m.da[1], m.x - m.da[0]));
          x.beginPath();
          x.ellipse(0, 0, 26, 13, 0, 0, TAU);
          x.fill();
          x.restore();
        } else if (m.vola) macchia(x, m, fermo ? 1 : curva(Math.min(1, (t - 0.32) / 0.34)));
        else macchia(x, m.da ? { ...m, x: m.da[0] + (m.x - m.da[0]) * e, y: m.da[1] + (m.y - m.da[1]) * e, r: m.da[2] + (m.r - m.da[2]) * e } : m, 1);
      }
    };
    const passo = ora => {
      giro = requestAnimationFrame(passo);
      if (document.hidden) return;
      vive.forEach(f => f(ora / 1000));
      if (M.some(m => ora - m.t < 900)) disegna(ora);
    };
    const chiudi = () => {
      if (!via) return;
      via = null;
      T.forEach(clearTimeout);
      cancelAnimationFrame(giro);
      removeEventListener("resize", misure);
      removeEventListener("keydown", tasti, true);
      document.documentElement.classList.remove("bv-su");
      o.classList.add("va");
      setTimeout(() => o.remove(), fermo ? 0 : 320);
      prima && prima.isConnected && prima.focus({ preventScroll: true });
    };
    const tasti = e => {
      if (e.key === "Escape") {
        e.stopPropagation();
        chiudi();
      } else if (e.key === "Tab") {
        const B = [...o.querySelectorAll("button")].filter(b => b.offsetParent),
          i = B.indexOf(document.activeElement);
        if (e.shiftKey ? i <= 0 : i === B.length - 1) {
          e.preventDefault();
          B[e.shiftKey ? B.length - 1 : 0].focus();
        }
      }
    };
    const salto = () => fermo || lui.animate([{ transform: "none" }, { transform: "scale(1.08,.9)", offset: 0.2 }, { transform: "translateY(-22px) scale(.95,1.06)", offset: 0.5 }, { transform: "scale(1.05,.95)", offset: 0.8 }, { transform: "none" }], { duration: 520, easing: "ease-out" });
    const tasto = (testo, f) => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = testo;
      b.addEventListener("click", f);
      return b;
    };
    const mostra = () => {
      const [t, tipo, R] = DOMANDE[n],
        r = q(".bv-r");
      vive = [];
      occupato = false;
      o.dataset.n = n;
      occhi("");
      q(".bv-k").textContent = n ? "" : "Cinque domande, poi ti lascio in pace.";
      q("h2").textContent = t;
      r.className = "bv-r " + tipo;
      r.replaceChildren(...R.map(([s, c], i) => {
        const b = tasto(tipo === "forme" ? "" : s, e => rispondi(i, e.currentTarget));
        b.style.setProperty("--c", c);
        b.style.setProperty("--i", i);
        if (tipo === "forme") {
          const k = document.createElement("canvas");
          b.setAttribute("aria-label", s);
          b.append(k);
          const f = forma(k, i, c);
          f(1.4);
          vive.push(f);
        }
        return b;
      }));
      if (tipo === "gocce") [...r.children].forEach((b, i) => window.DRPTASTO(b, i + n, VERDE));
      if (fermo) vive = [];
      [...q(".bv-n").children].forEach((e, i) => ((e.className = i < n ? "si" : i === n ? "ora" : ""), i < n && e.style.setProperty("--c", M[i].c)));
      q(".bv-c").scrollTop = 0;
      q("h2").focus({ preventScroll: true });
    };
    const rispondi = (i, b) => {
      if (occupato) return;
      occupato = true;
      navigator.vibrate && navigator.vibrate(10);
      X.rispondi(n, i);
      const a = b.getBoundingClientRect(),
        [px, py, r] = posto(n);
      M.push({ x: px, y: py, r, c: DOMANDE[n][2][i][1], s: n * 5 + i + 1, vola: true, da: [a.left + a.width / 2, a.top + a.height / 2], t: performance.now() + (fermo ? -1e4 : 90) });
      b.classList.add("scelta");
      q(".bv-r").classList.add("fatto");
      occhi("felice");
      salto();
      fermo && disegna(performance.now());
      n++;
      fra(720, n < DOMANDE.length ? mostra : saluta);
    };
    const saluta = () => {
      const r = q(".bv-r"),
        dentro = tasto("Apri il DROP", () => (chiudi(), X.enterDrop("#drop"))),
        giroSolo = tasto("Faccio un giro", chiudi);
      vive = [];
      fine = true;
      o.classList.add("fine");
      q(".bv-t").hidden = true;
      q(".bv-k").textContent = "";
      q("h2").textContent = "Ok, questo sei tu.";
      r.className = "bv-r fin";
      const p = document.createElement("p");
      p.textContent = "Il tuo primo DROP è già pronto. Io mi faccio i fatti miei: se ti servo, chiamami.";
      dentro.className = "btn";
      giroSolo.className = "btn k";
      r.replaceChildren(p, dentro, giroSolo);
      const ora = performance.now();
      M.forEach((m, i) => {
        m.da = [m.x, m.y, m.r];
        [m.x, m.y, m.r] = posto(i);
        m.vola = false;
        m.t = fermo ? 0 : ora + i * 70;
      });
      fermo && disegna(ora);
      q("h2").focus({ preventScroll: true });
    };
    via = chiudi;
    q(".bv-s").addEventListener("click", chiudi);
    addEventListener("resize", misure);
    addEventListener("keydown", tasti, true);
    misure();
    mostra();
    if (!fermo) giro = requestAnimationFrame(passo);
  };
  window.DRPBV.via = () => via && via();
})();
