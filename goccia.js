/* Droppino, la goccia assistente. Fino al 28 dic 2026 si chiamava Drop: il nome nuovo l'ha scelto Luca (idea di Luca, 25 dic 2026: "a forma di goccia, stile graffetta, che ti aiuta a esplorare l'app"; poi: "fallo un figo").
   Le risposte aperte su DRP e sulla musica sono scritte in sapere.js (Luca e Claude, 29 dic 2026); per il resto capisce parole chiave e nomi (anche scritti male) e risponde coi dati dell'app. Quello
   che gli dici resta sul telefono; se sei entrato lo tiene anche il tuo account, e lo leggi solo tu (28 dic 2026: Luca lo vuole "forte proprio" nei suggerimenti). Gli elenchi di video sono sempre per numero di mi piace (regola di Luca) e i
   numeri dei contenuti non si dicono mai. L'app le passa i dati con window.DRPX, in fondo a app.js. */
(() => {
  "use strict";
  const X = window.DRPX;
  if (!X || document.getElementById("gc")) return;
  const LS = "jerks-gc";
  let M = {};
  try {
    M = JSON.parse(localStorage.getItem(LS) || "{}") || {};
  } catch (_) {}
  const salva = () => {
    try {
      localStorage.setItem(LS, JSON.stringify(M));
    } catch (_) {}
    window.zapMemo && window.zapMemo();
  };
  /* memoria arrivata dall'account */ addEventListener("jerks-mem", () => {
    try {
      M = JSON.parse(localStorage.getItem(LS) || "{}") || {};
    } catch (_) {}
  });
  const fermo = matchMedia("(prefers-reduced-motion:reduce)").matches,
    esc = X.esc;
  const nz = t =>
    String(t || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/ø/g, "o")
      .replace(/[^a-z0-9$]+/g, " ")
      .trim();
  const scegli = a => a[(Math.random() * a.length) | 0];

  /* ---------- il personaggio ---------- */
  const gc = document.createElement("div");
  gc.id = "gc";
  /* Un tizio col cappuccio, e il cappuccio è la goccia (scelto da Luca il 25 dic 2026 tra tre). La felpa è un'immagine 3D (goccia/felpa-*.webp, fatta con Blender), gli occhi sono disegnati qui sopra, così si muovono. */
  const VV = "96"; /* versione delle immagini delle felpe: alzarla se si rifanno, qui e in index.html (#gcon) */
  const OC = {
    "": "M-23-11Q-16-14-4-14L15-15Q25-15 24-6Q22 6 14 11Q-2 18-15 12Q-25 5-23-11z",
    felice: "M-24 7Q-16-14 1-14Q18-14 24 7Q12-2 0-2Q-13-2-24 7z",
    boh: "M-23-3Q-10-5 0-5L17-6Q25-6 23 1Q18 11 5 12Q-10 13-18 9Q-24 5-23-3z",
    dorme: "M-22 5Q0 12 22 5Q23 9 20 11Q0 17-20 11Q-23 9-22 5z"
  };
  gc.innerHTML = `<button type="button" id="gcb" aria-label="L'assistente della musica" aria-expanded="false"><span class="gc-w"><span class="gc-c"><span class="gc-j"><img class="gc-s" alt="" draggable="false"><svg class="gc-s" viewBox="0 0 460 552" aria-hidden="true"><g class="gc-pu"><g transform="translate(186 280) scale(-1 1)"><path class="gc-o"/></g><g transform="translate(273 280)"><path class="gc-o"/></g></g></svg></span></span></span><span class="gc-zz" aria-hidden="true"><i>z</i><i>z</i></span></button>`;
  /* Sta nella barra in basso, accanto a Home e Cerca: così è sempre lì da toccare e non copre mai le scritte (Luca, 25 dic 2026). */
  document.querySelector(".dock").prepend(gc);
  const q = s => gc.querySelector(s),
    btn = q("#gcb"),
    PU = q(".gc-pu").style,
    OO = [...gc.querySelectorAll(".gc-o")];
  const felpa = n => {
    const i = q("img.gc-s"),
      u = "goccia/felpa-" + n + ".webp?v=" + VV;
    if (i.dataset.u === u) return;
    i.dataset.u = u;
    const p = new Image();
    p.onload = () => {
      if (i.dataset.u === u) i.src = u;
    };
    p.src = u;
  };
  const sguardo = (x, y) => {
    PU.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
  };
  /* Il corpo è una molla: si inclina e si schiaccia con un attimo di ritardo, come un liquido. */
  let px = 0,
    py = 0,
    vx = 0,
    vy = 0,
    gira = false;
  const J = q(".gc-j").style;
  const forma = () => {
    J.transform =
      px || py ? `skewX(${(-px * 0.55).toFixed(2)}deg) scale(${(1 + py * 0.008).toFixed(3)},${(1 - py * 0.011).toFixed(3)})` : "";
  };
  const passo = () => {
    vx += -px * 0.09;
    vy += -py * 0.09;
    vx *= 0.9;
    vy *= 0.9;
    px += vx;
    py += vy;
    if (Math.abs(px) + Math.abs(py) + Math.abs(vx) + Math.abs(vy) < 0.12) {
      px = py = vx = vy = 0;
      gira = false;
      forma();
      return;
    }
    forma();
    requestAnimationFrame(passo);
  };
  const spinta = (x, y) => {
    if (fermo) return;
    vx = Math.max(-7, Math.min(7, vx + x));
    vy = Math.max(-3, Math.min(3, vy + (y || 0)));
    if (!gira) {
      gira = true;
      requestAnimationFrame(passo);
    }
  };
  let umT = 0;
  const umore = (u, ms) => {
    clearTimeout(umT);
    ["pensa", "felice", "boh", "dorme"].forEach(k => gc.classList.toggle(k, k === u));
    sguardo(0, 0);
    OO.forEach((o, i) => o.setAttribute("d", u === "boh" && i ? OC[""] : OC[u] || OC[""]));
    if (ms) umT = setTimeout(() => umore(""), ms);
  };
  const salta = () => {
    gc.classList.remove("salta");
    void gc.offsetWidth;
    gc.classList.add("salta");
    spinta((Math.random() < 0.5 ? -1 : 1) * 4, -2);
    setTimeout(() => gc.classList.remove("salta"), 760);
  };
  const schizzi = () => {
    if (fermo) return;
    for (let i = 0; i < 9; i++) {
      const s = document.createElement("i");
      s.className = "gc-sp";
      const a = Math.PI * (0.08 + (0.84 * i) / 8);
      s.style.setProperty("--x", Math.cos(a) * (40 + Math.random() * 26) + "px");
      s.style.setProperty("--y", -Math.sin(a) * (26 + Math.random() * 34) + "px");
      gc.appendChild(s);
      setTimeout(() => s.remove(), 640);
    }
  };
  /* dà un'occhiata in giro, poi torna su di te */
  const sbircia = () => {
    sguardo(scegli([-15, 15]), scegli([-5, 0, 4]));
    setTimeout(() => {
      if (!gc.classList.contains("pensa")) sguardo(0, 0);
    }, 1100);
  };
  umore("");
  let acceso = false;
  /* sbatte gli occhi, ogni tanto si guarda intorno, dopo un po' si addormenta */
  let viva = Date.now();
  const visibile = () =>
    acceso &&
    !document.hidden &&
    !document.body.classList.contains("zapping") &&
    !document.getElementById("modal").classList.contains("on");
  setInterval(() => {
    if (!visibile() || fermo) return;
    const d = Date.now() - viva;
    if (d > 5e4 && !aperto && !gc.classList.contains("dorme")) {
      umore("dorme");
      return;
    }
    if (gc.classList.contains("dorme")) return;
    gc.classList.add("batte");
    setTimeout(() => gc.classList.remove("batte"), 190);
    if (!aperto && Math.random() < 0.4) sbircia();
  }, 4200);
  const sveglia = () => {
    viva = Date.now();
    if (gc.classList.contains("dorme")) umore("");
  };
  /* col mouse ti segue con gli occhi */
  addEventListener(
    "pointermove",
    e => {
      if (e.pointerType !== "mouse") return;
      sveglia();
      if (gc.classList.contains("pensa")) return;
      const r = btn.getBoundingClientRect(),
        x = e.clientX - r.left - r.width / 2,
        y = e.clientY - r.top - r.height / 2,
        l = Math.hypot(x, y) || 1,
        k = Math.min(1, l / 160);
      sguardo((x / l) * k * 17, (y / l) * k * 13);
    },
    { passive: true }
  );
  addEventListener("pointerdown", sveglia, { passive: true });
  let scY = new WeakMap();
  addEventListener(
    "scroll",
    e => {
      const t = e.target === document ? document.scrollingElement : e.target;
      if (!t || gc.contains(t)) return;
      /* spento non si vede: niente conti mentre scorri */
      if (!acceso) return void scY.delete(t);
      const y = t.scrollTop,
        d = y - (scY.get(t) ?? y);
      scY.set(t, y);
      if (!d) return;
      spinta(d * 0.02, -d * 0.03);
    },
    { capture: true, passive: true }
  );

  /* ---------- il fumetto ---------- */
  let aperto = false,
    resto = null,
    ulArt = null,
    tacT = 0,
    vocT = 0;
  const chiudi = () => {
    clearTimeout(tacT);
    aperto = false;
    gc.classList.remove("ap");
    btn.setAttribute("aria-expanded", "false");
    q("#gcf")?.remove();
    mira();
  };
  const riga = v =>
    `<a class="gcv" href="${X.yt(v[0])}" data-id="${v[0]}"><span class="hi">${X.thumb(v[0])}</span><span class="ht"><b>${esc(v[1])}</b><small>${esc(v[2])}</small><span class="m">${X.conti(v).join(" · ")}</span></span></a>`;
  /* r = {t: testo, v: video, b: [[scritta, azione o domanda, secondario]], u: umore, min: senza casella} */
  const parla = r => {
    clearTimeout(tacT);
    let f = q("#gcf");
    if (!f) {
      f = document.createElement("div");
      f.id = "gcf";
      f.setAttribute("role", "dialog");
      f.setAttribute("aria-label", "Assistente della musica");
      f.innerHTML = `<button type="button" id="gco"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 3v9M6.600 6.800a8 8 0 1 0 10.800 0" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round"/></svg>Spegni</button><button type="button" id="gcx" aria-label="Chiudi"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.600" stroke-linecap="round"/></svg></button><p id="gct" aria-live="polite"></p><div id="gcl"></div><div id="gcc"></div><form id="gcm"><input id="gcq" maxlength="200" autocomplete="off" enterkeyhint="send" placeholder="Chiedimi" aria-label="Chiedi all'assistente"><button type="submit" aria-label="Manda"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M12 19V5M5.500 11.500L12 5l6.500 6.500" fill="none" stroke="currentColor" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round"/></svg></button></form>`;
      gc.prepend(f);
      f.querySelector("#gcx").addEventListener("click", chiudi);
      f.querySelector("#gco").addEventListener("click", () => congeda());
      f.querySelector("#gcm").addEventListener("submit", e => {
        e.preventDefault();
        const i = q("#gcq"),
          t = i.value.trim();
        if (!t) return;
        i.value = "";
        /* sul telefono si chiude la tastiera, così la risposta ha spazio */ if (matchMedia("(pointer:coarse)").matches) i.blur();
        chiedi(t);
      });
    }
    aperto = true;
    gc.classList.add("ap");
    btn.setAttribute("aria-expanded", "true");
    f.classList.toggle("min", !!r.min);
    /* parla davvero: le parole escono una alla volta e gli occhi vanno a tempo */
    clearTimeout(vocT);
    if (fermo || r.serio) q("#gct").textContent = r.t;
    else {
      const P = r.t.split(" "),
        d = Math.min(46, 1300 / P.length);
      let pausa = 0; /* tra una frase e l'altra si ferma un attimo */
      q("#gct").replaceChildren(
        ...P.flatMap((w, i) => {
          const s = document.createElement("span");
          s.className = "gc-pa";
          s.style.animationDelay = Math.round(i * d + pausa) + "ms";
          if (/[.?!]$/.test(w)) pausa += 260;
          s.textContent = w;
          return i ? [" ", s] : [s];
        })
      );
      gc.classList.add("voce");
      vocT = setTimeout(() => gc.classList.remove("voce"), P.length * d + pausa + 250);
    }
    q("#gct").classList.toggle("lu", r.t.length > (r.v && r.v.length ? 100 : 140));
    q("#gcl").innerHTML = (r.v || []).map(riga).join("");
    q("#gcl").scrollLeft = 0;
    const c = q("#gcc");
    c.innerHTML = "";
    stacca();
    (r.b || []).forEach(([t, a]) => {
      const b = document.createElement("button");
      b.type = "button";
      b.testo = t;
      b.innerHTML = `<span aria-hidden="true">${esc(t)}</span>`;
      b.setAttribute("aria-label", t);
      b.addEventListener("click", () => {
        scoppia(b);
        typeof a === "function" ? a() : chiedi(a, 1);
      });
      c.appendChild(b);
    });
    posto();
    if (c.children.length) liquida([...c.children], fermo || !!r.serio);
    umore(r.u || "", r.u === "felice" ? 2600 : 0);
    if (r.u === "felice") salta();
    if (r.tac)
      tacT = setTimeout(() => {
        if (!gc.matches(":hover") && !q("#gcq")?.value) chiudi();
      }, r.tac);
  };
  /* le opzioni sono gocce di vernice lucida del suo colore (Luca, 30 dic 2026: gli schizzi "più in linea con l'applicazione"; restano i bracci, gli spruzzi e la colatura).
     Una goccia parte da lui e si spiaccica, si gonfia, ci appare la scritta col carattere dell'app; da ferme respirano, colano e ci passa la luce, al tocco scoppiano.
     La luce si calcola una volta sola per goccia (`lucida`), poi si muove il disegno: tela 2D, niente scheda grafica. */
  const TAU = Math.PI * 2,
    INC = "#04150c",
    CARA = "800 semi-expanded 100px Archivo, sans-serif",
    VOLO = 0.3,
    PRIMA = 0.14,
    SCRIVE = 0.28;
  /* una, due o tre righe: quella che lascia le lettere più grandi */
  const righe = (t, larg, alt) => {
    const P = t.split(" "),
      x = telina(1, 1).getContext("2d");
    x.font = CARA;
    let m = null;
    for (let k = 0; k < 1 << Math.min(6, P.length - 1); k++) {
      const R = [P[0]];
      P.slice(1).forEach((p, i) => ((k >> i) & 1 ? R.push(p) : (R[R.length - 1] += " " + p)));
      if (R.length > 2) continue;
      const L = R.map(r => x.measureText(r).width),
        w = Math.max(...L),
        c = Math.min(larg / w, alt / (R.length * 100), 0.18),
        v = c * (1 - 0.12 * (1 - Math.min(...L) / w));
      if (!m || v > m.v + 1e-4) m = { v, R, c };
    }
    return m;
  };
  const sorte = s => () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const liscio = (a, b, x) => {
    x = Math.min(1, Math.max(0, (x - a) / (b - a)));
    return x * x * (3 - 2 * x);
  };
  const rimbalzo = (t, f, d) => (t <= 0 ? 0 : 1 - Math.exp(-d * t) * Math.cos(f * t)),
    esce = (t, k) => (t <= 0 ? 0 : 1 - Math.exp(-k * t));
  const telina = (w, h) => {
    const c = document.createElement("canvas");
    c.width = Math.ceil(w);
    c.height = Math.ceil(h);
    return c;
  };
  /* sfocatura a finestra, due passate: Safari non ha ancora ctx.filter */
  const sfoca = (A, w, h, r) => {
    let a = A,
      b = new Float32Array(A.length);
    const giro = (n, m, sn, sm) => {
      const k = 1 / (2 * r + 1);
      for (let j = 0; j < m; j++) {
        let v = 0;
        const o = j * sm;
        for (let i = -r; i <= r; i++) v += a[o + Math.min(n - 1, Math.max(0, i)) * sn];
        for (let i = 0; i < n; i++) {
          b[o + i * sn] = v * k;
          v += a[o + Math.min(n - 1, i + r + 1) * sn] - a[o + Math.max(0, i - r) * sn];
        }
      }
      const t = a === A ? new Float32Array(A.length) : a;
      a = b;
      b = t;
    };
    for (let g = 0; g < 2; g++) {
      giro(w, h, 1, w);
      giro(h, w, w, 1);
    }
    return a;
  };
  const rgb = c => {
    const x = telina(1, 1).getContext("2d");
    x.fillStyle = c;
    x.fillRect(0, 0, 1, 1);
    return [...x.getImageData(0, 0, 1, 1).data].slice(0, 3);
  };
  /* la forma: un tasto tondo di vernice, gonfio, che cola da sotto; attorno due o tre gocce scappate */
  const pozza = (seme, rx, ry) => {
    const r = sorte(seme * 97 + 5),
      v = r() < 0.5 ? -1 : 1,
      /* le colature: una lunga e una o due corte, mai simmetriche */ C = [
        { x: v * (0.3 + r() * 0.25) * rx, l: 11 + r() * 6, t: 4.3 + r() * 0.9 },
        { x: v * (0.02 + r() * 0.12) * rx, l: 4 + r() * 4, t: 3.6 + r() * 0.8 },
        { x: -v * (0.42 + r() * 0.2) * rx, l: 5 + r() * 6, t: 3.8 + r() * 0.9 }
      ],
      G = [
        [-v * (rx + 5 + r() * 4), -ry * (0.75 + r() * 0.3), 2.6 + r() * 1.3],
        [-v * (rx - 5 + r() * 4), -ry - 6 - r() * 4, 1.3 + r() * 0.8],
        [v * (rx + 4 + r() * 5), ry * (0.75 + r() * 0.3), 1.7 + r() * 1.3]
      ].map(([x, y, s]) => ({ x, y, s, k: 6 + r() * 5 }));
    return { rx, ry, C, G, o: [r() * TAU, r() * TAU] };
  };
  const traccia = (x, m) => {
    const R = m.ry,
      w = m.rx - R;
    x.beginPath();
    x.arc(-w, 0, R, Math.PI / 2, Math.PI * 1.5);
    x.quadraticCurveTo(0, -R - 1.6 * Math.sin(m.o[0]), w, -R);
    x.arc(w, 0, R, -Math.PI / 2, Math.PI / 2);
    x.quadraticCurveTo(0, R + 2 + Math.sin(m.o[1]), -w, R);
    x.fill();
    for (const c of m.C) {
      const y = R - 3,
        l = c.l + 3;
      x.beginPath();
      x.moveTo(c.x - c.t * 2.7, y - 1);
      x.bezierCurveTo(c.x - c.t * 1.1, y + 1.5, c.x - c.t * 0.75, y + l * 0.3, c.x - c.t * 0.8, y + l * 0.7);
      x.lineTo(c.x - c.t, y + l);
      x.arc(c.x, y + l, c.t, Math.PI, 0, true);
      x.lineTo(c.x + c.t * 0.8, y + l * 0.7);
      x.bezierCurveTo(c.x + c.t * 0.75, y + l * 0.3, c.x + c.t * 1.1, y + 1.5, c.x + c.t * 2.7, y - 1);
      x.fill();
    }
  };
  /* dal disegno piatto alla goccia: spessore dalle sfocature, poi luce dall'alto come nel resto dell'app. Sagoma nitida, luce a un punto per pixel */
  const lucida = (disegna, W, H, D, colore, PY = 40) => {
    const sagoma = k => {
        const c = telina(W * k, H * k),
          x = c.getContext("2d", { willReadFrequently: true });
        x.setTransform(k, 0, 0, k, (W * k) / 2, (H * k) / 2);
        disegna(x);
        const p = x.getImageData(0, 0, c.width, c.height).data,
          A = new Float32Array(c.width * c.height);
        for (let i = 0; i < A.length; i++) A[i] = p[i * 4 + 3] / 255;
        return { c, x, A, w: c.width, h: c.height };
      },
      N = sagoma(D),
      bordo = sfoca(N.A, N.w, N.h, Math.max(1, Math.round(1.5 * D))),
      im = N.x.createImageData(N.w, N.h);
    for (let i = 0; i < bordo.length; i++) im.data[i * 4 + 3] = 255 * Math.min(1, Math.max(0, (bordo[i] - 0.5) * 4.4 * D + 0.5));
    N.x.putImageData(im, 0, 0);
    const L = sagoma(1),
      w = L.w,
      h = L.h,
      S = [
        [1, 3],
        [3, 7],
        [7, 9]
      ].map(([r, k]) => [sfoca(L.A, w, h, r), k]),
      Z = new Float32Array(w * h);
    for (let i = 0; i < Z.length; i++) for (const [s, k] of S) Z[i] += k * Math.sqrt(Math.max(0, 2 * s[i] - 1) + 0.004);
    const luce = L.x.createImageData(w, h),
      [R, G, B] = colore,
      z = sfoca(Z, w, h, 1);
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        const o = j * w + i,
          gx = z[o + (i < w - 1 ? 1 : 0)] - z[o - (i ? 1 : 0)],
          gy = z[o + (j < h - 1 ? w : 0)] - z[o - (j ? w : 0)],
          n = 1 / Math.hypot(gx * 0.62, gy * 0.62, 1),
          nx = -gx * 0.62 * n,
          ny = -gy * 0.62 * n,
          /* la stessa luce dei tasti dell'app: chiara sopra, piena in mezzo, scura sotto, con un filo che rientra sull'orlo */ v = Math.min(1, Math.max(0, (j - PY) / (h - 2 * PY))),
          d = 0.97 - 0.42 * ny - 0.14 * nx - 0.34 * (1 - n) - 0.17 * (j > h - PY ? 0.5 : v * v),
          k = Math.min(1, Math.max(j > h - PY ? 0.66 : 0.4, d)),
          su = Math.min(0.55, Math.max(0, d - 0.93) * 1.5),
          rim = Math.max(0, ny - 0.35) * (1 - n),
          r1 = Math.max(0, -0.3 * nx - 0.76 * ny + 0.576 * n),
          r2 = Math.max(0, 0.45 * nx + 0.72 * ny + 0.53 * n),
          sp = 0.92 * liscio(0.965, 0.99, r1) + 0.34 * liscio(0.975, 0.995, r2);
        [R, G, B].forEach((c, q) => {
          const a = c * k + (255 - c) * su + [70, 150, 90][q] * rim * 0.8;
          luce.data[o * 4 + q] = a + (255 - a) * sp;
        });
        luce.data[o * 4 + 3] = 255;
      }
    L.x.putImageData(luce, 0, 0);
    N.x.setTransform(1, 0, 0, 1, 0, 0);
    N.x.globalCompositeOperation = "source-in";
    N.x.imageSmoothingQuality = "high";
    N.x.drawImage(L.c, 0, 0, N.w, N.h);
    /* sotto, l'ombra e un alone del suo colore */
    const c = telina(N.w, N.h),
      x = c.getContext("2d");
    x.shadowColor = `rgba(${R},${G},${B},.3)`;
    x.shadowBlur = 16 * D;
    x.drawImage(N.c, 0, 0);
    x.shadowColor = "rgba(0,0,0,.6)";
    x.shadowBlur = 9 * D;
    x.shadowOffsetY = 6 * D;
    x.drawImage(N.c, 0, 0);
    return c;
  };
  const misura = t => {
    const x = telina(1, 1).getContext("2d");
    x.font = CARA;
    return x.measureText(t).width;
  };
  /* la goccia per un tasto: il disegno, la goccina degli spruzzi e la scritta */
  const goccione = (testo, seme, colore, D, ry = 29) => {
    /* ry più basso: una riga sola e larga quanto serve, per la fila di Curiosity */ const m = ry < 29 ? { R: [testo], c: 0.155 } : righe(testo, 122, 38),
      f = pozza(seme, ry < 29 ? misura(testo) * m.c * 0.5 + 19 : 74, ry),
      W = 2 * f.rx + 104,
      H = 2 * f.ry + 104,
      t = telina(W * D, H * D),
      y = t.getContext("2d");
    y.setTransform(D * m.c, 0, 0, D * m.c, (W * D) / 2, (H * D) / 2);
    y.font = CARA;
    y.textAlign = "center";
    y.textBaseline = "alphabetic";
    m.R.forEach((r, i) => {
      const a = (i - (m.R.length - 1) / 2) * 103 + 35;
      /* un filo di luce sotto alle lettere: sembrano premute nella vernice */ y.fillStyle = "rgba(255,255,255,.34)";
      y.fillText(r, 0, a + 5);
      y.fillStyle = INC;
      y.fillText(r, 0, a);
    });
    /* il riflesso della finestra, curvo in alto a sinistra, e il suo ritorno in basso a destra */
    const g = lucida(x => traccia(x, f), W, H, D, colore, 52),
      z = g.getContext("2d"),
      w = f.rx - f.ry;
    z.setTransform(D, 0, 0, D, (W * D) / 2, (H * D) / 2);
    z.shadowColor = "transparent";
    z.lineCap = "round";
    for (const [sp, al] of [
      [4.6, 0.25],
      [2.6, 0.85]
    ]) {
      z.lineWidth = sp;
      z.strokeStyle = `rgba(255,255,255,${al})`;
      z.beginPath();
      z.arc(-w, 0, f.ry - 6.5, Math.PI * 1.12, Math.PI * 1.5);
      z.lineTo(-w + 13, -f.ry + 6.5);
      z.moveTo(-w + 22, -f.ry + 6.5);
      z.lineTo(-w + 24, -f.ry + 6.5);
      z.stroke();
    }
    z.lineWidth = 1.8;
    z.strokeStyle = "rgba(255,255,255,.4)";
    z.beginPath();
    z.arc(w, 0, f.ry - 5, Math.PI * 0.08, Math.PI * 0.34);
    z.stroke();
    return { m: f, W, H, t, g };
  };
  /* le colature non stanno mai ferme (Luca: "sono sempre animate le gocce, giusto?"): si allungano e si ritirano, la più lunga si carica, lascia cadere una goccia e torna su.
     Il pezzo sotto al tasto si ridisegna a colonne larghe un numero intero di punti, così non restano righe. Torna la goccia che cade: [x, y, raggio, quanto è allungata] */
  const cola = (o, h) => {
    const { m, W, H, g } = o,
      D = g.width / W,
      y0 = Math.round((H / 2 + m.ry + 1) * D),
      alto = g.height - y0,
      v = (o.v ||= telina(g.width, alto)),
      x = v.getContext("2d"),
      per = 3.4 + (o.seme % 5) * 0.45,
      f = Math.max(0, h - 0.9 - (o.seme % 7) * 0.23),
      u = f % per,
      via = Math.min(1, h * 1.5),
      /* quanto è lunga ogni colatura */ K = m.C.map((c, i) => (i ? 1 + via * 0.3 * Math.sin(h * (1.5 + i * 0.5) + o.seme + i * 2) : 1 + 0.62 * (u / per) ** 2 + (f > per ? 0.5 * Math.exp(-6 * u) * Math.cos(15 * u) : 0))),
      largo = Math.round(2 * D);
    x.clearRect(0, 0, v.width, alto);
    let fatto = 0;
    const pezzo = (da, a, k) => a > da && x.drawImage(g, da, y0, a - da, alto, da, 0, a - da, alto * k);
    m.C.map((c, i) => [Math.round((W / 2 + c.x) * D), K[i], c.t * 2.6 * D])
      .sort((a, b) => a[0] - b[0])
      .forEach(([cx, k, q], i, L) => {
        const da = Math.max(fatto, Math.round(cx - q), i ? Math.round((L[i - 1][0] + cx) / 2) : 0),
          a = Math.min(g.width, Math.round(cx + q), L[i + 1] ? Math.round((L[i + 1][0] + cx) / 2) : 1e9);
        pezzo(fatto, da, 1);
        for (let p = da; p < a; p += largo) {
          const e = Math.min(a, p + largo);
          pezzo(p, e, 1 + (k - 1) * liscio(1, 0.45, Math.abs((p + e) / 2 - cx) / q));
        }
        fatto = a;
      });
    pezzo(fatto, g.width, 1);
    o.y0 = y0 / D;
    const b = m.C[0];
    return f > per && u < 0.55 ? [b.x, m.ry + b.l * 1.62 + 170 * u * u, (b.t - 0.5) * (1 - liscio(0.32, 0.55, u)), 1.15 + u] : null;
  };
  const corpo = (x, o) => {
    const D = o.g.width / o.W,
      y = Math.round(o.y0 * D);
    x.drawImage(o.g, 0, 0, o.g.width, y, -o.W / 2, -o.H / 2, o.W, y / D);
    x.drawImage(o.v, -o.W / 2, -o.H / 2 + y / D, o.W, o.v.height / D);
  };
  const goccina = (x, c, colore) => {
    if (!c || c[2] < 0.25) return;
    const w = (60 * c[2]) / 11;
    x.drawImage(palla(colore, 2), c[0] - w / 2, c[1] - (w * c[3]) / 2, w, w * c[3]);
  };
  /* la luce che passa sopra al disegno già fatto */
  const lustra = (x, W, H, k) => {
    if (k < 0 || k > 1) return;
    const a = -160 + (W + H * 0.5 + 320) * k,
      g = x.createLinearGradient(a - 46, 0, a + 46, 34);
    g.addColorStop(0, "rgba(255,255,255,0)");
    g.addColorStop(0.5, "rgba(255,255,255,.24)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    x.globalCompositeOperation = "source-atop";
    x.fillStyle = g;
    x.fillRect(0, 0, W, H);
    x.globalCompositeOperation = "source-over";
  };
  /* la stessa goccia, gialla, per i tasti dell'altro assistente (droppina.js): ogni tasto ha la sua telina, un solo giro le muove tutte */
  let gialli = [],
    giroG = 0,
    primaG = 0;
  const muovi = ora => {
    gialli = gialli.filter(o => o.b.isConnected);
    giroG = gialli.length && !fermo ? requestAnimationFrame(muovi) : 0;
    if (giroG && ora - primaG < 30) return;
    primaG = ora;
    if (document.hidden) return;
    for (const o of gialli) {
      if (!o.b.offsetParent) continue;
      const q = o.b.getBoundingClientRect();
      if (o.fatta && (q.right < -30 || q.left > innerWidth + 30)) continue;
      o.fatta = true;
      const h = fermo ? 0 : (ora - o.nata) / 1000,
        x = o.x,
        D = o.c.width / o.W,
        c = cola(o, h),
        s = 0.016 * Math.sin(h * 2.4 + o.seme) * Math.min(1, h);
      x.setTransform(D, 0, 0, D, 0, 0);
      x.clearRect(0, 0, o.W, o.H);
      x.translate(o.W / 2, o.H / 2 + 1.2 * Math.sin(h * 1.6 + o.seme) * Math.min(1, h));
      x.scale(1 + s, 1 - s);
      goccina(x, c, o.colore);
      corpo(x, o);
      x.setTransform(D, 0, 0, D, 0, 0);
      lustra(x, o.W, o.H, h > 1 ? ((h + 2.6 - o.i * 0.18) % 5.2) / 1.1 : -1);
      x.translate(o.W / 2, o.H / 2 + 1.2 * Math.sin(h * 1.6 + o.seme) * Math.min(1, h));
      x.drawImage(o.t, -o.W / 2, -o.H / 2, o.W, o.H);
    }
  };
  window.DRPTASTO = (b, i, colore) => {
    const D = Math.min(2, devicePixelRatio || 1),
      col = rgb(colore),
      seme = SEMI[i % 8],
      o = goccione(b.textContent, seme, col, D, 22),
      c = telina(o.W * D, o.H * D);
    Object.assign(o, { b, i, c, seme, colore: col, x: c.getContext("2d"), nata: performance.now() });
    c.style.cssText = `width:${o.W}px;height:${o.H}px;margin:${-o.H / 2}px 0 0 ${-o.W / 2}px`;
    c.setAttribute("aria-hidden", "true");
    b.style.width = 2 * o.m.rx + "px";
    b.classList.add("lucido");
    b.append(c);
    gialli.push(o);
    if (!giroG) giroG = requestAnimationFrame(muovi);
  };
  let palle = {};
  const palla = (colore, D) => (palle[colore + D] ||= lucida(x => (x.beginPath(), x.arc(0, 0, 11, 0, TAU), x.fill()), 60, 60, D, colore, 19));
  /* un fotogramma. t = secondi dall'uscita, toc = {i, t} */
  const dipingi = (x, W, H, D, Q, da, colore, t, toc, quieta) => {
    const tt = toc ? t - toc.t : -1,
      p = Math.max(0, tt - 0.09),
      P = palla(colore, 2),
      /* una goccina: raggio, quanto è allungata, verso dove */ tonda = (a, b, r, al = 1, g = 0) => {
        if (r < 0.25) return;
        x.save();
        x.translate(a, b);
        x.rotate(g);
        x.scale((r / 11) * al, r / 11);
        x.rotate(-g);
        x.drawImage(P, -30, -30, 60, 60);
        x.restore();
      };
    x.setTransform(D, 0, 0, D, 0, 0);
    x.clearRect(0, 0, W, H);
    const S = Q.map((o, i) => {
      const h = t - o.t0 - VOLO,
        mio = tt >= 0 && i === toc.i,
        q = quieta ? 0 : Math.max(0, h - 1),
        v = Math.min(1, q);
      let e = rimbalzo(h, 16, 10),
        /* si schiaccia quando arriva, poi si gonfia */ mo = 0.12 * Math.exp(-7 * Math.max(0, h)) * Math.cos(19 * h),
        sc = o.s * (1 + 0.05 * o.su) * (1 + 0.012 * v * Math.sin(q * 2.1 + i * 1.3)),
        dx = 0,
        dy = 1.6 * v * Math.sin(q * 1.5 + i * 2),
        op = 1;
      mo += 0.013 * v * Math.sin(q * 2.7 + i);
      if (mio) {
        const giu = liscio(0, 0.07, tt) * (1 - liscio(0.08, 0.15, tt));
        mo += 0.16 * giu;
        e *= 1 + 0.42 * esce(p, 11);
        op = 1 - liscio(0.08, 0.3, p);
      } else if (tt >= 0) {
        const a = Math.atan2(o.y - Q[toc.i].y, o.x - Q[toc.i].x);
        dx += Math.cos(a) * 22 * esce(p, 9);
        dy += Math.sin(a) * 22 * esce(p, 9);
        sc *= 1 - liscio(0.03 + i * 0.02, 0.26 + i * 0.02, p);
      }
      return { o, h, mio, op, sx: sc * e * (1 + mo), sy: sc * e * (1 - mo), sc, dx, dy, gi: 0.008 * v * Math.sin(q * 1.2 + i) };
    });
    const metti = s => {
      x.save();
      x.translate(s.o.x + s.dx, s.o.y + s.dy);
      x.rotate(s.gi);
      x.scale(s.sx, s.sy);
    };
    for (const s of S) {
      const { o, h } = s,
        m = o.m;
      if (h < 0) {
        /* la goccia in volo, con la coda */
        const v = (h + VOLO) / VOLO;
        if (v <= 0) continue;
        const F = k => [da[0] + (o.x - da[0]) * k + Math.sin(k * Math.PI) * (o.x > da[0] + 150 ? 40 : -26), da[1] + (o.y - da[1]) * k];
        for (let i = 5; i >= 0; i--) {
          const k = Math.max(0, v - i * 0.045) ** 1.25,
            [a, b] = F(k),
            [c, d] = F(Math.max(0, k - 0.02));
          tonda(a, b, (5.5 + 5 * k) * (1 - i * 0.15), 1.25, Math.atan2(b - d, a - c));
        }
        continue;
      }
      /* spruzzi: escono con lo schianto e restano lì; quando scoppia volano via */
      const via = s.mio ? 1 + 3.2 * esce(p, 5) : 1,
        gi = s.mio ? 1 - liscio(0.12, 0.42, p) : 1;
      m.G.forEach(g => {
        const d = (0.55 + 0.45 * esce(h, g.k)) * via;
        tonda(o.x + s.dx + g.x * d * s.sc, o.y + s.dy + g.y * d * s.sc, g.s * s.sc * gi * Math.min(1, h * 9), 1 + 1.4 * Math.exp(-7 * h), Math.atan2(g.y, g.x));
      });
      const c = cola(o, quieta ? 0 : h);
      x.globalAlpha = s.op;
      metti(s);
      if (!quieta && !s.mio) goccina(x, c, colore);
      corpo(x, o);
      x.restore();
      x.globalAlpha = 1;
    }
    /* la luce che passa, una dopo l'altra */
    if (!quieta && tt < 0) lustra(x, W, H, ((t + 2.6) % 5.2) / 1.1);
    for (const s of S) {
      const u = liscio(PRIMA, PRIMA + SCRIVE, s.h);
      if (!u) continue;
      x.globalAlpha = u * s.op;
      metti(s);
      x.scale(0.86 + 0.14 * u, 0.86 + 0.14 * u);
      x.drawImage(s.o.t, -s.o.W / 2, -s.o.H / 2, s.o.W, s.o.H);
      x.restore();
      x.globalAlpha = 1;
    }
  };
  let liq = null,
    natoDa = null,
    lento = 0;
  const SEMI = [7, 4, 12, 9, 15, 3, 21, 8],
    PUNTA = matchMedia("(hover:hover)").matches;
  /* via la tela: se ne hanno appena toccato uno, prima finisce di scoppiare */
  const stacca = () => {
    if (!liq) return;
    if (liq.toc && liq.c.isConnected) {
      liq.c.classList.add("va");
      liq.c.style.left = liq.x + "px";
      liq.c.style.top = liq.y + "px";
      liq.libera = true;
      document.body.appendChild(liq.c);
    } else liq.c.remove();
    liq = null;
  };
  const liquida = (L, quieta) => {
    stacca();
    const c = telina(1, 1),
      x = c.getContext("2d"),
      G = q("#gcc"),
      f = q("#gcf"),
      d = btn.getBoundingClientRect(),
      da = natoDa || [d.left + d.width / 2, d.top + 4],
      io = (liq = { c, toc: null, libera: false, L }),
      attesa = natoDa ? 0.22 : 0,
      nitido = Math.min(2.5, devicePixelRatio || 1);
    natoDa = null;
    c.className = "gc-liq";
    c.setAttribute("aria-hidden", "true");
    f.prepend(c);
    let Q = null,
      T = 0,
      ult = 0,
      lar = 0,
      alt = 0,
      x0 = 0,
      y0 = 0,
      fine = 0,
      colore = "",
      conta = 0,
      da45 = 0,
      gia = "";
    const prepara = () => {
      colore = rgb(getComputedStyle(gc).getPropertyValue("--b").trim());
      Q = L.map((b, i) => {
        const seme = SEMI[i % 8] + (i >> 3) * 30;
        return { b, seme, su: 0, t0: i * Math.min(0.2, 1 / L.length), ...goccione(b.testo, seme, colore, Math.min(2, nitido)) };
      });
      fine = Math.max(...Q.map(o => o.t0)) + VOLO + PRIMA + SCRIVE + 0.6;
      T = quieta ? fine : -attesa;
    };
    const via = () => Q || prepara();
    /* il carattere può arrivare un attimo dopo */
    if (!document.fonts || document.fonts.check("800 20px Archivo")) via();
    else {
      document.fonts.load("800 20px Archivo").then(via, via);
      setTimeout(via, 1500);
    }
    const passo = ora => {
      if ((liq !== io && !io.libera) || !c.isConnected) return;
      requestAnimationFrame(passo);
      if (document.hidden || !Q) return (ult = 0);
      const dt = ult ? (ora - ult) / 1000 : 0;
      /* da fermi bastano trenta disegni al secondo: la batteria ringrazia */
      if (ult && T > fine && !io.toc && dt < 0.026) return;
      ult = ora;
      if (!quieta) T += Math.min(0.05, dt);
      if (!io.libera) {
        const F = f.getBoundingClientRect(),
          K = G.getBoundingClientRect(),
          W = Math.min(innerWidth, F.right + 14) - (x0 = Math.max(0, Math.min(F.left - 14, d.left))),
          H = Math.max(d.top + 26, K.bottom + 10) - (y0 = K.top - 46);
        /* telefono in affanno: meno punti, stessa scena */
        if (T < fine && ++conta === 30) {
          if (ora - da45 > 1300 && da45 && lento < 2) {
            lento++;
            lar = 0;
          }
          conta = 0;
          da45 = ora;
        }
        const D = Math.min([2.5, 1.75, 1.25][lento], nitido);
        for (const o of Q) {
          const r = o.b.getBoundingClientRect();
          o.x = r.left + r.width / 2 - x0;
          o.y = r.top + r.height / 2 - y0;
          o.s = Math.min(1, r.width / 160, r.height / 84);
          o.su += ((PUNTA && !quieta && o.b.matches(":hover") ? 1 : 0) - o.su) * 0.3;
        }
        if (quieta) {
          const ora1 = [W, H, colore, ...Q.map(o => [o.x, o.y, o.s])].join();
          if (ora1 === gia) return;
          gia = ora1;
          lar = 0;
        }
        if (Math.abs(W - lar) > 1 || Math.abs(H - alt) > 1) {
          lar = W;
          alt = H;
          c.width = W * D;
          c.height = H * D;
          c.style.width = W + "px";
          c.style.height = H + "px";
          io.D = D;
        }
        io.x = x0;
        io.y = y0;
        c.style.left = x0 - F.left + "px";
        c.style.top = y0 - F.top + "px";
        /* toccato ma le opzioni sono rimaste: tornano */
        if (io.toc && T - io.toc.t > 1.5) {
          io.toc = null;
          T = 0;
        }
      } else if (T - io.toc.t > 0.65) {
        c.remove();
        c.width = c.height = 0;
        return;
      }
      dipingi(x, lar, alt, io.D, Q, [da[0] - x0, da[1] - y0], colore, T, io.toc, quieta);
    };
    io.tocca = b => {
      const i = L.indexOf(b);
      if (Q && !quieta && i >= 0 && !io.toc) io.toc = { i, t: (T = Math.max(T, Q[i].t0 + VOLO + 0.05)) };
    };
    requestAnimationFrame(passo);
  };
  const scoppia = b => {
    navigator.vibrate && navigator.vibrate(12);
    if (fermo || !liq) return;
    const r = b.getBoundingClientRect();
    natoDa = [r.left + r.width / 2, r.top + r.height / 2];
    setTimeout(() => (natoDa = null), 1500);
    liq.tocca(b);
  };
  const posto = () => {
    const f = q("#gcf");
    if (!f) return;
    const r = btn.getBoundingClientRect(),
      w = f.offsetWidth,
      c = r.left + r.width / 2,
      /* sul computer la barra dei tasti sta di lato: la finestra comincia dopo */ lato = r.left < 100 && innerWidth >= 1000 && r.bottom < innerHeight - 100 ? btn.closest(".dock").getBoundingClientRect().right : 0,
      l = Math.max(12 + lato, Math.min(innerWidth - w - 12, c - 44));
    f.style.left = l + "px";
    f.style.setProperty("--tx", Math.max(24, c - l) + "px");
  };
  addEventListener("resize", posto);
  const chiedi = (t, daTasto) => {
    sveglia();
    umore("pensa");
    const r = rispondi(t, daTasto);
    setTimeout(
      () => {
        if (r.fai) {
          const f = r.fai;
          if (!r.t) chiudi();
          f();
        }
        if (r.t) parla(r);
        if (r.via) setTimeout(congeda, 1100);
      },
      r.subito || fermo ? 0 : 380
    );
  };

  /* ---------- dove può portarti ---------- */
  const vai = h => {
    if (location.hash !== h) location.hash = h;
  };
  const casa = (id, poi) => {
    const w = location.hash && location.hash !== "#home";
    vai("#home");
    setTimeout(
      () => {
        window.DRPPROP && window.DRPPROP(id);
        const e = document.getElementById(id);
        if (e && !e.hidden) {
          const y = e.getBoundingClientRect().top + scrollY - 84;
          scrollTo({ top: y, behavior: fermo ? "auto" : "smooth" });
        }
        poi && poi(e);
      },
      w ? 120 : 0
    );
  };
  const POSTI = [
    /* [come lo chiamano, dove, cosa dice Drop] */
    [/^(a |il |la )?home$|pagina iniziale|torna (a casa|all? inizio)/, () => vai("#home"), "Casa."],
    [
      /premium|senza (la )?(pubblicit|spot)|(togli|toglier|salt|elimin|blocc|tropp).*(pubblicit|spot)/,
      () => casa("ytp", e => e && e.click()),
      "Se hai YouTube Premium, si fa da qui."
    ],
    [
      /top ?(50|cinquanta|10|ten|dieci)|classifica(?! (gold|carte))|piu (amat|piaciut)[aei] dell ?anno/,
      () => vai("#top50"),
      "Un anno. Cinquanta video. I più amati."
    ],
    [/easter|segret[oi] (dell ?app|di drp|nascost)|uov[ao]/, () => vai("#segreti"), "Sette. Io non ho detto niente."],
    [/top ?(5|cinque) regist|regist[ai]|videomaker/, () => vai("#registi"), "Hai visto i loro video. Adesso sai chi sono."],
    [/produttor[ei]|producer|beatmaker|chi fa i beat/, () => vai("#produttori"), "La voce la conosci. Adesso sai chi c'è dietro."],
    [/artisti piu droppati|piu droppat|in crescita|esploden/, () => vai("#droppati"), "Eccoli, i più amati."],
    [
      /\bs[ck](h)?izzo\b|(va bene|posso (scriver|pubblicar)\w*|controlla\w*) .*\bcomment/,
      () => casa("szk", e => e && e.click()),
      "Incollalo lì. Se sorride, è buono."
    ],
    [/(invi|scriv|mand)\w* .*articol|(mio|tuo) articolo/, () => vai("#magazine/invia"), "365 caratteri, un video e la tua firma."],
    [/(vostri|nostri) concert|recension\w* .*concert|concert\w* .*recension|chi (va|c ?e|c ?era) .*concert/, () => vai("#vostri"), "Com'è andata, detto da chi c'era."],
    [/curiosit|gossip|aneddot|pettegolezz/, () => X.enterDrop("#curiosity"), "Gli artisti quando non cantano."],
    [/\bcontest\b|give ?away|concors[oi]\b|\bin palio\b|estrazion/, () => vai("#contest"), "Quello che c'è in palio sta qui. Dura venti giorni, poi si chiude."],
    [/magazine|recension|articol|archivio storico|critica/, () => vai("#magazine"), "Drop Magazine: chi manca da troppo e chi ha lasciato il segno."],
    [/under ?(25|venticinque)|sotto i (25|venticinque)/, () => vai("#under25"), "Sotto i venticinque e già certificati."],
    [/nuove proposte|emergent|sconosciut|esordient/, () => vai("#under25"), "Giovani e già certificati. Parti da qui."],
    [
      /\b(uscit[aeio]|uscite|esce|escono|novita|droppat[aeio]?)\b.*\b(oggi|ieri|stanotte)\b|\boggi\b.*\b(uscit[aeio]|esce|novita)\b|\b(uscit[aeio]|esce|escono|novita)\b.*\bsettimana\b|\bsettimana\b.*\b(uscit[aeio]|esce|novita)\b|36 ore|ultime ore|ultimi (7|sette) giorni/,
      () => vai("#s-settimana"),
      "Usciti negli ultimi sette giorni."
    ],
    [
      /\b(miei|mio) concert|concert\w* (a cui|dove) (vado|sono|andr)|(segn|salv|aggiung)\w* .*concert/,
      () => vai("#diary"),
      "Scendi fino a I miei concerti: ci metti dove vai e dove eri."
    ],
    [
      /(\blive\b|concert|dal vivo).*\bmese\b|\bmese\b.*(\blive\b|concert|dal vivo)/,
      () => vai("#s-livemese"),
      "Sudore fresco di questo mese."
    ],
    [
      /drop ?news|\bnotizi|(chi|artist\w*).*(e|sono) tornat/,
      () => {
        const e = document.getElementById("dnw");
        if (!e || e.hidden) return vai("#s-settimana");
        casa("dnw");
      },
      "Se torna qualcuno che non usciva da più di un anno lo trovi in cima alla Home. Sennò, le uscite della settimana."
    ],
    [/questo mese|ultimo mese|ultimi 30|(ultimi|ultime|negli) (3|tre)( mesi)?\b|novita/, () => vai("#s-mese"), "Gli ultimi tre mesi, i più piaciuti in cima."],
    [/gold top|chi ha piu (gold|carte)|classifica (gold|carte)/, () => casa("scout"), "I più svegli in circolazione."],
    [/documentar|speciali|dietro le quinte/, () => vai("#s-story"), "Prenditi tempo. Queste storie lo meritano."],
    [/podcast|intervist|chiacchier/, () => vai("#s-talk"), "Microfoni accesi."],
    [/archivio (drop|personale)|(miei|mio) drop|drop(pat[oi])? (che ho|da me)/, () => vai("#mieidrop"), "Tutto quello che hai droppato."],
    [
      /concert.*(programma|futur|prossim|citta|vicino)|prossim\w* (concert|dat[ae]|live)|bigliett|in programmazione|^(i |tutti i )?concerti$|quando suona/,
      () => vai("#concerti"),
      "La musica dal vivo. Scegli dove essere."
    ],
    [/\blive\b|concert|dal vivo/, () => vai("#s-live"), "Un palco. Una voce. Nient'altro."],
    [/archivio(?!.*(lava|punk|\bemo\b))|tutti i video/, () => vai("#s-mv"), "Tutto l'anno, in fila."],
    [/\budg\b|underground|(musica|roba) di nicchia/, () => casa("udg"), "Quella che non passa in radio."],
    [/(mostra|tutt[oiae]|sezione|pagina|archivio).*\blava\b/, () => vai("#s-lava"), "Tutta la Campania, in fila."],
    [/drop (indietan|lava)(?! music)|drp (indietan|lava)(?! music)|^lava$/, () => X.enterDrop("#indietano"), ""],
    [
      /lava music|zona lava|(cantanti|artisti|rapper) (napoletan|campan|di napoli)|neomelodic/,
      () => vai("#s-lava"),
      "Tutta la Campania, in fila."
    ],
    [
      /indietan|indie (napoletan|di napoli)|medaglie d ?oro|discomoneta|psicologi|tripolare|thru collected|scumma ?do ?mar|specchio ?paura|lucky lapolo/,
      () => vai("#s-lava/il-giro-di-medaglie-d-oro"),
      "Una birra a Medaglie d'Oro, idealmente."
    ],
    [/drop ?(mundi|roma)\b|drp ?(mundi|roma)\b|^mundi$/, () => X.enterDrop("#mundi"), ""],
    [/(cantanti|artisti|rapper|musica|scena) (roman|di roma|da roma)|(sezione|pagina|archivio|tutt[oiae]).*\b(mundi|roma)\b/, () => vai("#s-mundi"), "Tutta Roma, in fila."],
    [/\bbolo ?(drop|night)\b|\b(drop|drp) ?(bolo|bologna)\b|^bolo$/, () => X.enterDrop("#bolo"), ""],
    [/(cantanti|artisti|rapper|musica|scena) (bolognes|di bologna|da bologna)|(sezione|pagina|archivio|tutt[oiae]).*\bbolo\b/, () => vai("#s-bolo"), "Sotto i portici si sente meglio."],
    [/\b(drop|drp) ?(liguria|genova|zena)\b|\b(liguria|genova) ?(drop|drp)\b|^liguria$/, () => X.enterDrop("#liguria"), ""],
    [/(cantanti|artisti|rapper|musica|scena) (liguri?\b|genoves|di genova|da genova|della liguria)|(sezione|pagina|archivio|tutt[oiae]).*\b(liguria|genova)\b/, () => vai("#s-liguria"), "Il mare davanti, la musica dietro."],
    [/drop ?trap|trap ?drop|drp ?trap/, () => X.enterDrop("#trap"), ""],
    [/trap ?zone|zona trap|sezione trap|^(la )?trap$/, () => vai("#s-trap"), "Trap. Solo trap. Alza il volume."],
    [/pop ?punk italy|^(apri|portami|vai|andiamo)(?!.*(drop|drp)).*punk|(mostra|tutt[oiae]|sezione|pagina|archivio).*(\bemo\b|punk)/, () => vai("#s-punk"), "Qui si poga."],
    [/drop ?punk|drp ?punk/, () => X.enterDrop("#punk"), ""],
    [
      /appena droppat|nuov[ei] uscit|appena uscit|ultime uscite|\bnuov[aie]\b|cosa c e di nuovo|freschi/,
      () => vai("#s-settimana"),
      "Appena usciti. Sei tra i primi."
    ],
    [
      /felpa|cappell|calz|vostr[oa] (merch|magliett)|merch (di |della |del )?(drp|drop|app)/,
      () => vai("#merch"),
      "DRP, da mettersi addosso."
    ],
    [/shop|negozio|merch|magliett|vinil|compr/, () => vai("#negozio"), "Dritto dai negozi degli artisti."],
    [
      /sponsor|pubblicit|banner|collabor|contatt|scriver?vi/,
      () => vai("#sponsor"),
      "Qui trovi come farti vedere, e il tasto per scriverci."
    ],
    [/album (delle )?(gold|carte)|le (mie )?(gold|carte)|gold card/, () => vai("#gold"), "Il tuo album. Ogni carta, una volta che avevi ragione."],
    [/\bdiary\b|profilo|il mio (diario|account)/, () => vai("#diary"), "Questo sei tu."],
    [/^(drp|drop|il drop|il drp|apri (il )?(drp|drop))$/, () => X.enterDrop("#drop"), ""],
    [/a caso|casual|sorpren|stupisc|random|non so (cosa|che)|decidi tu|fai tu|annoi/, () => X.enterDrop("#drop"), ""]
  ];
  const COME = [
    /* domande su come si fa: [riconosci, risposta, tasti] */
    [
      /regolament|\bregol[ae]\b|\bbibbia\b/,
      () => ({ t: "C'è un libro. Dentro c'è tutto. Carte, drop, amici.", b: [["Apri il regolamento", () => (location.href = "regole.html")]] })
    ],
    [
      /gold drop|(vinc|funzion|prend).*cart|carta d oro|carte d oro|\bgold\b|puntat|puntar|scommett/,
      () => ({
        t: "Tre mosse. Droppi un pezzo. Nel Diary tocchi Gold Drop. Punti su chi sta per esplodere. Se in settimana ci credono in tanti, la carta è tua. Per ripensarci hai 20 minuti.",
        b: [
          ["Vai al Diary", () => vai("#diary")],
          ["Vedi l'album", () => vai("#gold"), 1]
        ],
        look: "oro"
      })
    ],
    [
      /\bcomment(o|i|are|a|ato)\b/,
      () => ({
        t: "Sotto ai video, nel DROP col fumetto, negli articoli del Magazine e sulle recensioni dei concerti. Chi ti risponde lo ritrovi nel Diary.",
        b: [["I tuoi commenti", () => vai("#diary/commenti")]]
      })
    ],
    [
      /(come|cosa|che).*(dropp)|tasto droppa|droppare/,
      () => ({
        t: "Un tocco sulla goccia. Fine. Il pezzo è nel tuo drop della settimana, nel Diary.",
        b: [["Fammi vedere", () => spiega("droppa")]]
      })
    ],
    [
      /\bsegu(i|ire|o|ono|ito|iti) (un |una |gli |i |le |mi |ti )?(utent|amic|gente|person)|(trov|cerc|aggiung).*(amic|gente|utent)|smett.*segu|richiest.*(segu|amic)|\bblocc(are|o|a)\b|chi mi segue|come si segue|follow/,
      () => ({
        t: "Diary, Trova gente, un nickname. Se accetta, vi seguite a vicenda. E vedi cosa droppa. Per bloccare qualcuno apri il suo Diary, in fondo.",
        b: [["Vai al Diary", () => vai("#diary")]]
      })
    ],
    [
      /affinit|(chi|gente|utent\w*|qualcuno|persone).*(somigli|stess\w+ gust|gusti simil|gusti ugual|miei gust)/,
      () => ({
        t: "C'è qualcuno che ama i tuoi stessi artisti. Sta nel Diary, sotto Chi ti somiglia. Apri il suo Diary e vedi quanto siete affini.",
        b: [["Vai al Diary", () => vai("#diary/te")]]
      })
    ],
    [
      /figurin|artisti preferit/,
      () => ({ t: "Diary, Modifica. Scegli i tuoi. Da lì DRP cambia per te.", b: [["Vai al Diary", () => vai("#diary/io")]] })
    ],
    [
      /mi piace|cuore|preferit|salvat|salvar|salvo/,
      () => ({
        t: "Salva sotto a un video. Il cuore dentro DRP. Un tocco, e lo ritrovi nel Diary.",
        b: [["I miei mi piace", () => vai("#diary/drop")]]
      })
    ],
    [
      /install|icona|scaric.*app|app.*(telefono|store)|schermata/,
      () => ({
        t: /iP(hone|ad|od)/.test(navigator.userAgent)
          ? "In Safari tocca Condividi, poi Aggiungi alla schermata Home."
          : "Apri il menu del browser e tocca Installa app, o Aggiungi a schermata Home."
      })
    ],
    [
      /audio|volume|non si sente|\bmuto\b/,
      () => ({ t: "Tocca il tasto dell'audio, in alto. Ancora niente? Guarda se il telefono è in silenzioso." })
    ],
    [
      /non (parte|funziona|va|carica)|\bbug\b|rotto|si blocca|errore/,
      () => ({
        t: "Chiudi e riapri. Quasi sempre basta. Se è un video, prova Apri su YouTube.",
        u: "boh",
        b: [["Segnalalo a noi", () => vai("#sponsor"), 1]]
      })
    ],
    [
      /cancell.*(account|dati|profilo)|elimin.*(account|dati|profilo)|privacy/,
      () => ({
        t: "Trovi tutto nella pagina della privacy, anche come farti cancellare.",
        b: [
          [
            "Apri la privacy",
            () => {
              location.href = "privacy.html";
            }
          ]
        ]
      })
    ],
    [
      /\b(login|loggar|accedere|accesso|registrar|iscriver|account)|come entro|entrare/,
      () => ({
        t: "Google, dal Diary. Un tocco. E i tuoi video ti seguono su ogni telefono.",
        b: [["Vai al Diary", () => vai("#diary")]]
      })
    ],
    [
      /nickname|foto profilo|cambi.*(foto|faccia|nome|colore)/,
      () => ({
        t: "Nel Diary: tocca la faccia per cambiarla. Nome, colore e avvisi stanno nel tasto in alto a destra. Il nickname è di uno solo: se è già preso, scegline un altro.",
        b: [["Vai al Diary", () => vai("#diary")]]
      })
    ],
    [/condivid|mandar.*(amic|a un)/, () => ({ t: "Apri il video, tocca Condividi. Chi riceve il link lo vede partire. Qui." })],
    [
      /scad|365|un anno|quanto (resta|dura)|pezzi vecchi|perche non c e/,
      () => ({ t: "Qui c'è musica nuova. Ogni pezzo ha il suo tempo, poi esce e ne entra un altro. È sempre tutto vivo." })
    ],
    [/quant[ie] (video|pezzi|canzoni|contenuti|artisti)/, () => ({ t: "Il numero non conta. Conta il prossimo.", u: "felice" })],
    [
      /chi (ha (fatto|creato|inventato)|ti ha)|di chi e (l app|drp)|chi c e dietro/,
      () => ({ t: "Luca. L'idea è sua. Il gusto è suo. Io porto il cappuccio." })
    ],
    [
      /(cos e|cosa e|che cos e|a cosa serve|come funziona) (drp|drop|quest app|l app|questa app|qui)|come funziona$|che musica c e|cosa c e qui/,
      () => ({
        t: "La musica italiana. Quella nuova. Da guardare. Scorri, droppi quello che ami, e il tuo Diary si scrive da solo.",
        b: [
          ["Spiegamelo", () => spiega()],
          ["Apri DRP", () => dentro("#drop"), 1]
        ]
      })
    ]
  ];
  const CHIAC = [
    [
      /sei (una |un )?(vera )?(ai|ia|intelligenza|robot|bot|chatgpt|umana|vera)|intelligenza artificiale/,
      () => ({ t: "Un programma col cappuccio. Quello che so me l'hanno scritto Luca e Claude. Se una cosa non la so, te lo dico." })
    ],
    [/graffett|clippy|\bword\b/, () => ({ t: "La graffetta? Una leggenda. Io però ho il cappuccio.", u: "felice" })],
    [
      /chi sei|come ti chiami|cosa sei|presentati/,
      () => ({ t: "Il tuo assistente. Faccio una cosa sola: ti porto al pezzo giusto. Cosa cerchi?", b: BASE() })
    ],
    [
      /cosa (sai|puoi) fare|che sai fare|aiut|\bhelp\b|non capisco|come si usa/,
      () => ({
        t: "Parlami e basta. Rap triste senza Sayf. Sono in macchina di notte. Simili a Olly, ma meno famosi. Poi aggiusti: più tranquillo, solo nuovi.",
        b: [
          ["Trovami il pezzo giusto", () => passo1()],
          ["Una scaletta", "fammi una scaletta di mezz'ora"],
          ["Fammi fare un giro", () => spiega()]
        ]
      })
    ],
    [
      /barzellett|fammi ridere|battuta/,
      () => ({
        t: scegli([
          "Una goccia entra in un bar. Il barista: liscia o gassata? Gasata, sempre.",
          "Ho provato a fare il cantante. Dicevano che ero troppo liquido.",
          "Il mio genere preferito? La trap, ma solo se non perde."
        ]),
        u: "felice",
        b: [["Un'altra", "barzelletta", 1]]
      })
    ],
    [/ti amo|ti voglio bene|sei (bell|carin|simpatic|fort|grand|brav|un mito)/, () => ({ t: "Lo so. Mettiti in fila.", u: "felice" })],
    [
      /fai schifo|stupid|scem|inutile|idiot|cretin|stronz|vaffan|coglion|merda/,
      () => ({ t: "Scivola via. Sono liquido. Che ascoltiamo?", u: "boh", b: BASE() })
    ],
    [
      /^(grazie|thx|thanks|top|grande|perfetto|bella|ok|okay|va bene)\b/,
      () => ({ t: scegli(["Quando vuoi.", "Sono qui. A un tocco."]), u: "felice" })
    ],
    [/che (fai|combini)/, () => ({ t: "Ti aspettavo. Cosa mettiamo?", b: BASE() })],
    [
      /^(ciao|ehi|hey|hei|ue|yo|salve|buongiorno|buonasera|buonanotte|come (stai|va))\b/,
      () => ({
        t: scegli(["Ciao. Cosa vuoi vedere?", "Ciao. Un nome o un umore, e partiamo."]),
        u: "felice",
        b: BASE()
      })
    ]
  ];
  /* il consiglio giusto per l'ora che è */
  const ORA = () => {
    const h = new Date().getHours();
    return h >= 5 && h < 11
      ? ["Per svegliarmi", "per svegliarmi"]
      : h < 18 && h >= 11
        ? ["Per rilassarmi", "per rilassarmi"]
        : h < 23 && h >= 18
          ? ["Per la serata", "per la serata"]
          : ["Per la notte", "per la notte"];
  };
  const BASE = () => [
    ["Trovami il pezzo giusto", () => passo1()],
    ORA(),
    ["Dai miei gusti", "consigliami un pezzo"],
    ["Una scaletta", "fammi una scaletta di mezz'ora"],
    ["Sorprendimi", () => dentro("#drop"), 1]
  ];
  const dentro = h => {
    chiudi();
    X.enterDrop(h);
  };

  /* ---------- capire cosa cerca ---------- */
  const MES = [
    "gennaio",
    "febbraio",
    "marzo",
    "aprile",
    "maggio",
    "giugno",
    "luglio",
    "agosto",
    "settembre",
    "ottobre",
    "novembre",
    "dicembre"
  ];
  const VUOTE = new Set(
    "il lo la i gli le l un uno una di del dello della dei degli delle da dal dalla in nel nella su con per a ad al alla e o che chi cosa mi me ti ci si c d s è sono ho hai vorrei voglio cerco cerca cercami trova trovami fammi dammi dimmi metti mettimi suona apri vai portami porta mostrami mostra vedere sentire ascoltare senti ascolta guardare guarda qualcosa qualche pezzo pezzi canzone canzoni video videoclip clip musica brano brani artista artisti roba tutto tutti tutte altro ancora simile simili tipo come piu meglio miglior migliori migliore bello bella belle belli forte forti genere consigli consiglia consigliami consiglio quale quali quando uscito uscita esce girato gira regista diretto anno mese questo questa quello c'è ce puoi per favore pls bro drop goccia intervista live ultimo ultima famoso famosi solo".split(
      " "
    )
  );
  const dist = (a, b) => {
    if (Math.abs(a.length - b.length) > 2) return 9;
    let p = [...Array(b.length + 1).keys()];
    for (let i = 1; i <= a.length; i++) {
      const c = [i];
      for (let j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      p = c;
    }
    return p[b.length];
  };
  const quasi = (a, b) => a.length > 4 && b.length > 3 && a[0] === b[0] && dist(a, b) <= (a.length > 7 ? 2 : 1);
  /* nomi che sono anche parole di tutti i giorni: valgono solo se scritti da soli o dopo "di" */
  const COMUNI = new Set("alfa ultimo settembre promessa cosmo petit clara emma settimana luna blanco astro gaia plant".split(" "));
  let nomi = null,
    nomiN = -1;
  const NOMI = () => {
    const L = tutti();
    if (nomi && nomiN === L.length) return nomi;
    nomiN = L.length;
    const m = new Map();
    L.forEach(v =>
      v[2].split(/\s*(?:,|&|\+|\bfeat\.?)\s*/).forEach(a => {
        const k = nz(a);
        if (k.length > 1) {
          if (!m.has(k)) m.set(k, { n: a, v: [] });
          m.get(k).v.push(v);
        }
      })
    );
    return (nomi = m);
  };
  const tutti = () => X.DV().concat(X.VA()),
    perMi = L => [...new Set(L)].sort(X.piu),
    veri = L => X.girati(L).filter(v => v[5] !== "short");
  const artisti = n => {
    const s = " " + n + " ",
      out = [];
    /* "22 simba", "kidyugi" */ const u = n.replace(/ /g, "");
    if (u.length > 4 && !NOMI().has(n)) for (const [k, o] of NOMI()) if (k.replace(/ /g, "") === u) return [o];
    /* "usciti a settembre" è il mese, non il cantante */ if (MESE.test(n)) return [];
    let r = s;
    [...NOMI().entries()]
      .sort((a, b) => b[0].length - a[0].length)
      .forEach(([k, o]) => {
        const i = r.indexOf(" " + k + " ");
        if (i < 0) return;
        if (
          (COMUNI.has(k) || VUOTE.has(k)) &&
          n !== k &&
          !new RegExp("(^| )(di|da|con|artista|cantante|metti|apri|cerca) " + k + "( |$)").test(n)
        )
          return;
        out.push(o);
        r = r.slice(0, i) + " | " + r.slice(i + k.length + 2);
      });
    if (out.length) return out;
    const W = n.split(" ").filter(w => !VUOTE.has(w)),
      c = W.join(" ");
    if (c.length < 4) return [];
    let best = null,
      bd = 9;
    NOMI().forEach((o, k) => {
      for (const p of new Set([c, ...W])) {
        if (!quasi(p, k)) continue;
        const d = dist(p, k);
        if (d < bd || (d === bd && o.v.length > best.v.length)) {
          bd = d;
          best = o;
        }
      }
    });
    return best ? [Object.assign({ quasi: true }, best)] : [];
  };
  const MESE = new RegExp("(usci|nov|video|pezz|canzon|music|\\b(a|ad|in)\\b).*\\b(" + MES.join("|") + ")\\b");
  const PAG = 4;
  const elenco = (t, L, x = {}) => {
    L = perMi(L);
    const P = x.pag || PAG,
      f = (da, t) => {
        const o = { t, v: L.slice(da, da + P), b: [...(x.b || [])], look: x.look || "musica", u: da ? "" : x.u };
        o.v.forEach(v => detti.add(v[0]));
        resto = L.length > da + P ? () => f(da + P, "Altri.") : null;
        if (resto)
          o.b.push([
            "Altri",
            () => {
              const r = resto && resto();
              if (r) mostra(r);
            },
            1
          ]);
        return o;
      };
    return f(0, t);
  };
  const mostra = r => {
    look(r.look);
    parla(r);
  };
  const uscita = v => {
      const p = v[15].split("-");
      return (+p[2] === 1 ? "primo" : +p[2]) + " " + MES[+p[1] - 1] + " " + p[0];
    },
    il = v => (/^(8|11) /.test(uscita(v)) ? "l'" : "il ");
  /* ---------- il gusto di Drop ----------
   Ogni artista ha i suoi umori, scelti a orecchio; chi non c'è prende quelli del genere, quindi anche i pezzi aggiunti in automatico sono coperti.
   C carico, F festa, T triste, A amore, N notte, R relax, S sole, P pogo */
  const UMART = {
    C: "22simba|night skinny|18k|geolier|latrelle|macello|kid yugi|salmo|lil kvneki|flaco g|nerissima serpe|low red|diss gacha|niky savage|mambolosco|faneto|over lapa|vale pain|rondodasosa|capo plaza|welo|shiva|marracash|artie 5ive|baby gang|side baby|neima ezza|paky|noyz narcos|simba la rue|tony effe|rasty kilo|icy subzero|gue|glocky|tony boy|massimo pericolo|j lord|lele blade|mv killa|vale lambo|young hash|vegas jones|duke montana|dani faiv|axos|ensi|il ghost|rhove|anna|vaz te|popa|wayne|villabanks",
    F: "anna|dargen d amico|samurai jay|ditonellapiaga|gabry ponte|meduza|mind enterprises|sfera ebbasta|tony effe|rhove|shade|capo plaza|villabanks|sayf|tonypitony|clap clap|jovanotti|i patagarri|talco|bekkeria|vinnie marakas|rondodasosa|immanuel casto|benji e fede|mida|epoque|plant",
    T: "madame|ultimo|blanco|sangiovanni|angelina mango|eddie brock|chiello|mr rain|francesca michielin|angelica bove|nicolo filippucci|enrico nigiotti|fabrizio moro|santi francesi|gazzelle|ariete|frah quintale|mobrici|giuse the lizia|emma nolde|lamante|tredici pietro|nayt|ernia|drast|fudasca|naska|fasma|motta|fulminacci|aka 7even|senza cri|tancredi|martina attili|irama|leon faun|prima stanza a destra",
    A: "olly|ultimo|alfa|elisa|eddie brock|bresh|blanco|sangiovanni|samurai jay|aka 7even|mida|gaia|sarah toscano|frah quintale|gazzelle|fulminacci|luche|andrea sannino|enrico nigiotti|jovanotti|nicolo filippucci|irama|rkomi|giuse the lizia|mr rain|santi francesi|pinguini tattici nucleari|cesare cremonini",
    N: "mace|venerus|rkomi|tedua|sick luke|sfera ebbasta|side baby|izi|chiello|frah quintale|blanco|night skinny|prima stanza a destra|ernia|shablo|luche|marracash|tony boy|fudasca|birthh|drast|laila al habash|nayt|gue|juli|madame|yung snapp|thru collected|idua",
    R: "mace|birthh|venerus|bresh|fulminacci|lucio corsi|marco castello|mellow mood|koralle|davide shorty|frah quintale|emma nolde|motta|chiara civello|giorgio conte|vinicio capossela|cookin soul|willie peyote|eugenio in via di gioia|laila al habash|giulia mei|umarell|gaia|elisa|shablo|prima stanza a destra",
    S: "pinguini tattici nucleari|olly|sayf|alfa|jovanotti|i patagarri|ditonellapiaga|lucio corsi|eugenio in via di gioia|gaia|bresh|tonypitony|shade|benji e fede|max pezzali|cesare cremonini|angelina mango|mida|bekkeria|marco castello|clara|sarah toscano|sangiovanni|mellow mood|dargen d amico",
    P: "wel|millefiori|saphe|cara calma|the last confidence|feelbacks|fiks|still not monday|scraffs|talco|los fastidios|kid lost|naska|sunset radio"
  };
  const UMGEN = { Rap: "C", Pop: "S", Indie: "R", Indietano: "RN", Cantautori: "TR", Rock: "P", "Pop-Punk": "PT", Dance: "F" };
  /* parole nel titolo che dicono l'umore da sole */
  const UMTIT = {
    A: /\b(amore|amarti|amarsi|ti amo|innamorat\w*|baci\w*|abbracci\w*|love)\b/,
    N: /\b(notte|notti|notturn\w*|luna|midnight|night|insonnia|stelle)\b/,
    T: /\b(lacrim\w*|pian(gi|go|gere|to)|addio|mi manchi|senza (di )?te|dolore|male|nostalgia|cicatric\w*|pioggia|solitudine)\b/,
    S: /\b(sole|estate|mare|summer|felic\w*|vacanz\w*)\b/,
    F: /\b(festa|party|ball\w*|dance|disco|club|sabato)\b/,
    C: /\b(guerra|rabbia|gang|savage|violen\w*|killer|spacc\w*)\b/
  };
  const umA = {};
  Object.entries(UMART).forEach(([u, l]) => l.split("|").forEach(a => (umA[a] = (umA[a] || "") + u)));
  /* come li chiede la gente: [umore, parole, frasi di Drop, etichetta] */
  const UM = [
    ["P", /\bpog\w*|fare casino|urlare|sfogar|spaccare tutto|saltare/, ["Qui si poga.", "Alza e scusati coi vicini."], "da pogo"],
    [
      "T",
      /\btrist|piang|malincon|depress|lasciat[oa]|mollat[oa]|\bla mia ex\b|\bil mio ex\b|rottura|spezzat|delus|mi manca|nostalg|giu di (morale|corda)|giornata (brutta|storta|no|di merda|pesante)|brutta giornata|solitudin|mi sento sol[oa]|\bpiogg|\bpiove|\bgiu\b/,
      ["Luci basse. Fanno male, ma bene.", "Stasera si sta così. Ti tengo compagnia."],
      "tristi"
    ],
    [
      "A",
      /\bamore\b|innamorat|romantic|fidanzat|\bcrush\b|san valentino|appuntamento|\bbaci|dedicar|dedica\b|per (lei|lui)\b|(ragazz[oa]|tip[oa]) che mi piace|\bdolc[ei]\b/,
      ["Da mandare a chi sai tu.", "Roba di cuore, senza zucchero in più."],
      "d'amore"
    ],
    [
      "R",
      /tranquill|rilass|\bchill|\bcalm|\bstudi(o|are|ando)\b|concentr|\blegger[ei]\b|\bdorm|addormentar|\bsonno|sottofondo|cucin|\blavor(o|are|ando)\b|\bdomenica|\bcaffe\b|\bin pace\b|lent[aei]\b|soft/,
      ["Tranquilli, ma non troppo.", "Volume a metà e testa libera."],
      "tranquilli"
    ],
    [
      "N",
      /\bnott(e|i|urn\w*)\b|insonn|non dormo|\bguid(o|are|ando)\b|\bmacchina\b|\bauto\b|autostrad|\bviaggi|\btreno\b|\btardi\b/,
      ["Finestrino giù, il resto lo fanno loro.", "Roba da dopo mezzanotte."],
      "da notte"
    ],
    [
      "F",
      /\bfest[ae]\b|ballar|\bballo|discotec|\bparty|aperitiv|\bserata\b|stasera|sabato|\bamici\b|scatenar|compleanno|capodanno|casa di/,
      ["Sposta il tavolo.", "Con questi non si sta seduti."],
      "da festa"
    ],
    [
      "S",
      /allegr|\bfelic|\bsole\b|solare|\bestat|estiv|\bmare\b|spiagg|buon ?umore|svegli|mattin|\bdoccia\b|positiv|spensierat|vacanz|leggerezza/,
      ["Da cantare a voce alta.", "Finestre aperte, si parte."],
      "allegri"
    ],
    [
      "C",
      /cattiv|incazz|arrabbi|\brabbia|\bcaric|palestra|allena|\bpesi\b|gasa(r|t|nt)|adrenalin|\bcorr(o|endo|ere)\b|\bcorsa\b|motivaz|aggressiv|pesant[ei]|\bcattiv|partita|\benergi/,
      ["Alza.", "Questi ti fanno fare un'altra serie.", "Zero carezze."],
      "cattivi"
    ]
  ];
  const GEN = [
    ["Pop-Punk", /pop ?punk|\bpunk\b|\bemo\b/, "Qui si poga."],
    ["Rap", /\brap\b|\brapper\b|\btrap\b|\bdrill\b|hip ?hop/, "Alza."],
    ["Dance", /\bdance\b|elettronic|\bhouse\b|\btechno\b/, "Sposta il tavolo."],
    ["Indietano", /indietan/, "Una birra a Medaglie d'Oro, idealmente."],
    ["Indie", /\bindie\b/, "Tranquilli, ma non troppo."],
    ["Cantautori", /cantautor|\bpoetic/, "Luci basse."],
    ["Rock", /\brock\b|chitarr/, "Chitarre vere."],
    ["Pop", /\bpop\b/, "Da cantare in macchina."]
  ];
  /* domande sull'app: non sono richieste di musica */
  const GUIDA =
    /condivid|mandar|install|\bscaric|account|\blogin|\bgold\b|gold drop|droppar|sponsor|\bshop|merch|negozio|magliett|vinil|felp|funzion|come (si|faccio|posso)|non (si )?(carica|sente|va|parte)|barzellett|nickname|foto profilo|privacy|chi ha piu|nuove proposte|drp|drop ?punk|quanti|cassetta|figurin|testo di|regist|girato|diretto/;
  const nomiDi = v =>
      v[2]
        .split(/\s*(?:,|&|\+|\bfeat\.?)\s*/)
        .map(nz)
        .filter(Boolean),
    GG = v => (Date.now() - new Date(v[15] + "T00:00")) / 864e5;
  const umDi = (v, u) => {
    const N = nomiDi(v),
      a = N.filter(k => (umA[k] || "").includes(u)).length,
      noti = N.some(k => umA[k]);
    return (
      (UMTIT[u] && UMTIT[u].test(nz(v[1])) ? 3 : 0) +
      (a ? (a === N.length ? 3 : 2) : 0) +
      (!noti && (UMGEN[v[10]] || "").includes(u) ? 1.5 : noti && (UMGEN[v[10]] || "").includes(u) ? 0.6 : 0)
    );
  };
  let CT = null,
    coda = [];
  const detti = new Set();

  /* legge la frase e ne tira fuori i pezzi: umori, genere, periodo, chi sì, chi no... */
  const leggi = (n, segue) => {
    const F = { art: [], no: [] };
    let p = " " + n + " ";
    const prendi = (r, f) => {
      p = p.replace(r, (...m) => {
        f(m);
        return " ";
      });
    };
    prendi(
      /(che )?non (ho|abbia) (mai |ancora )?(gia )?(vist|sentit|ascoltat|guardat)\w*|mai (vist|sentit|ascoltat)\w*/,
      () => (F.mai = 1)
    );
    prendi(/\bchi (e|sono)\b|parlami di|raccontami (di|chi)|dimmi (tutto )?(di|su)\b|\binfo su\b|cosa sai di/, () => (F.chi = 1));
    p = p.replace(/non (so|importa|fa niente|fa nulla|solo)\b/g, " ");
    prendi(/mezz ?ora|mezzora/, () => (F.min = 30));
    prendi(/un ora e mezza/, () => (F.min = 90));
    prendi(/\bun ora\b|\b1 ora\b/, () => (F.min = 60));
    prendi(/\bdue ore\b|\b2 ore\b/, () => (F.min = 120));
    prendi(/(\d{1,3}) ?(min|minut\w+)\b/, m => (F.min = Math.max(5, Math.min(120, +m[1]))));
    prendi(/scalett\w*|playlist|selezion\w+/, () => (F.min = F.min || 30));
    prendi(
      /(meno|poco|non troppo|non) (famos|conosciut|popolar|vist|commercial)\w*|poche (views|visualizzazioni)|nascost\w*|di nicchia|\bnicchia\b|sconosciut\w*|chicc\w*|underground|emergent\w*|piccoli/,
      () => (F.poche = 1)
    );
    prendi(/(piu|abbastanza|molto) (famos|conosciut|popolar|amat|vist|piaciut)\w*|\bhit\b|\bfamos\w+|tormenton\w*|nomi grossi/, () => {
      if (!F.poche) F.famosi = 1;
    });
    /* quando è uscito */
    prendi(/\b(oggi|ieri|settimana|ultimi (7|sette) giorni)\b/, () => (F.gg = 7));
    prendi(/(questo|ultimo|del) mese|ultimi (30|trenta) giorni/, () => (F.gg = 30));
    prendi(
      /(uscit\w*|usciti|quest|dell|di quest|nell) ?(in |d |a )?(estate|inverno|autunno|primavera)( scorsa| scorso)?/,
      m => (F.stag = m[3])
    );
    {
      const i = MES.findIndex(x => new RegExp("\\b" + x + "\\b").test(p));
      if (i > -1 && (i !== 8 || !/^ settembre $/.test(p))) {
        F.mese = i;
        p = p.replace(MES[i], " ");
      }
    }
    prendi(/\b(piu )?(nuov[oaie]|recent[ei]|fresc\w+)\b|novita|appena uscit\w*/, () => (F.gg = F.gg || 45));
    prendi(/\bpiu vecch\w+|meno recent\w*/, () => (F.vecchi = 1));
    prendi(/\bcort[oaie]\b|breve|brevi|veloc[ei]\b/, () => (F.corti = 1));
    prendi(/\blungh?[oaie]\b/, () => (F.lunghi = 1));
    prendi(/\blive\b|dal vivo|concert\w*/, () => (F.tipo = "live"));
    prendi(/intervist\w*|podcast|documentar\w*/, () => (F.tipo = "talk"));
    prendi(/\b(feat|featuring|duett\w*|collaborazion\w*|insieme a)\b/, () => (F.duo = 1));
    if (!/^ ((apri|vai a|portami a|la|sezione) )*lava music $/.test(p))
      prendi(/lava music|napoletan\w*|\bdi napoli\b|\bnapoli\b/, () => (F.nap = 1));
    prendi(/\b(dei|dai|di|coi) mie[i] (artist\w*|preferit\w*)( preferit\w*)?|artisti che (seguo|mi piacciono)/, () => (F.miei = 1));
    if (/\b(simil\w*|tipo|come|stile|alla)\b/.test(p)) {
      F.sim = 1;
      p = p.replace(/\b(simil\w*|tipo|come|sullo stile|stile|alla)\b( (a|ad|di))?/, " di ");
    }
    /* "senza", "ma non", "tranne": quello che viene dopo è da togliere */
    let neg = "";
    p = p.replace(/\b(senza|niente|non|no|tranne|eccetto|togli|escludi|basta)\b(.*?)(?=\b(ma|solo|pero|pure|anche)\b|$)/g, (_, a, b) => {
      neg += " " + b;
      return " ";
    });
    prendi(/\bmeno (\w+)/, m => {
      const u = UM.find(u => u[1].test(m[1]));
      if (u) {
        F.no.push(["u", u[0]]);
        F.um = { C: "R", F: "R", T: "S", R: "C", S: "T", A: "C", N: "S", P: "R" }[u[0]];
      }
    });
    const pul = x => x.replace(/\s+/g, " ").trim();
    p = pul(p);
    neg = pul(neg);
    if (neg) {
      artisti(neg).forEach(a => F.no.push(["a", a.n]));
      GEN.forEach(g => g[1].test(neg) && !F.no.some(x => x[0] === "g") && F.no.push(["g", g[0]]));
      UM.forEach(u => u[1].test(neg) && F.no.push(["u", u[0]]));
    }
    const g = GEN.find(g => g[1].test(p) && !F.no.some(x => x[1] === g[0]));
    if (g) F.gen = g[0];
    if (!F.um) {
      const u = UM.filter(u => u[1].test(p) && !F.no.some(x => x[1] === u[0]))
        .map(u => u[0])
        .slice(0, 2)
        .join("");
      if (u) F.um = u;
    }
    if (p) {
      const A = artisti(p);
      F.art = A.filter(a => !a.quasi || (!F.um && !F.gen && !F.min && (F.sim || F.chi || segue || !quante(F))));
    }
    if (F.sim && !F.art.length) delete F.sim;
    return F;
  };
  const quante = F =>
    [
      "um",
      "gen",
      "gg",
      "mese",
      "stag",
      "vecchi",
      "poche",
      "famosi",
      "corti",
      "lunghi",
      "tipo",
      "duo",
      "nap",
      "miei",
      "sim",
      "min",
      "mai"
    ].filter(k => F[k] != null).length + (F.no.length ? 1 : 0);
  const unisci = (a, b) => {
    const F = { ...a, no: [...a.no] };
    if (b.gg || b.mese != null || b.stag || b.vecchi) ["gg", "mese", "stag", "vecchi"].forEach(k => delete F[k]);
    if (b.poche) delete F.famosi;
    if (b.famosi) delete F.poche;
    if (b.corti) delete F.lunghi;
    if (b.lunghi) delete F.corti;
    /* chi prima era escluso e ora lo chiedi, rientra */
    F.no = F.no.filter(x => !(x[1] === b.gen || (b.um || "").includes(x[1]) || b.art.some(k => k.n === x[1])));
    if (b.no.some(x => x[1] === F.gen)) delete F.gen;
    b.no.forEach(x => {
      if (x[0] === "u" && F.um) F.um = F.um.replace(x[1], "") || undefined;
      if (x[0] === "a") F.art = F.art.filter(k => F.sim || k.n !== x[1]);
    });
    if (b.art.length && !F.sim) {
      delete F.gen;
      delete F.nap;
      F.no = F.no.filter(x => x[0] !== "g");
    }
    const no = [...F.no, ...b.no];
    Object.assign(F, b.art.length ? b : { ...b, art: F.art });
    F.no = no;
    Object.keys(F).forEach(k => F[k] === undefined && delete F[k]);
    return F;
  };

  /* chi ti piace: mi piace, drop, artisti preferiti, quello che guardi in DRP e quello che mi hai detto */
  const chiSei = () => {
    const a = {},
      g = {},
      su = (o, k, x) => {
        o[k] = (o[k] || 0) + x;
      },
      miei = new Set([...X.fav(), ...X.dr().map(x => String(x).slice(11))]);
    [...miei]
      .map(X.byId)
      .filter(Boolean)
      .forEach(v => {
        nomiDi(v).forEach(k => su(a, k, 1.5));
        su(g, v[10], 1);
      });
    X.alb().forEach(k => typeof k === "string" && su(a, nz(k), 3));
    (M.si || []).forEach(([t, k]) => (t === "a" ? su(a, nz(k), 3) : su(g, k, 3)));
    Object.entries(X.taste()).forEach(([k, x]) =>
      k[0] === "a"
        ? k
            .slice(2)
            .split(/, | & /)
            .forEach(y => su(a, nz(y), x * 0.7))
        : su(g, k.slice(2), x * 0.4)
    );
    const top = (o, m) =>
      Object.keys(o)
        .filter(k => o[k] >= m)
        .sort((x, y) => o[y] - o[x]);
    return { a, g, miei, A: top(a, 1.4), G: top(g, 0.9) };
  };
  /* chi canta con chi, e chi divide lo stesso regista */
  let legN = -1,
    LEG = null;
  const legami = () => {
    const L = tutti();
    if (legN === L.length) return LEG;
    legN = L.length;
    LEG = new Map();
    const u = (a, b, x) => {
      if (a === b) return;
      if (!LEG.has(a)) LEG.set(a, {});
      const o = LEG.get(a);
      o[b] = Math.min(4, (o[b] || 0) + x);
    };
    L.forEach(v => {
      const N = nomiDi(v);
      N.forEach(a => N.forEach(b => u(a, b, 2)));
    });
    X.RG().forEach(r => {
      const N = [...new Set(r.video.map(X.byId).filter(Boolean).flatMap(nomiDi))];
      N.forEach(a => N.forEach(b => u(a, b, 0.7)));
    });
    return LEG;
  };
  const generi = a => {
    const g = {};
    a.v.forEach(v => (g[v[10]] = (g[v[10]] || 0) + 1));
    return Object.keys(g).sort((x, y) => g[y] - g[x]);
  };
  const affine = (v, A) => {
    let s = 0;
    A.forEach(a => {
      const k0 = nz(a.n),
        g = generi(a),
        l = legami().get(k0) || {},
        N = nomiDi(v);
      if (g[0] === v[10]) s += 2;
      s += Math.max(...N.map(k => (l[k] || 0) + [...(umA[k0] || "")].filter(u => (umA[k] || "").includes(u)).length * 1.2));
    });
    return s;
  };
  const maiDire = v => (M.no || []).some(([t, k]) => (t === "a" ? nomiDi(v).includes(nz(k)) : v[10] === k));
  const STAG = { estate: [5, 6, 7], autunno: [8, 9, 10], inverno: [11, 0, 1], primavera: [2, 3, 4] },
    mm = v => +v[15].slice(5, 7) - 1;
  const passa = (v, F) => {
    const N = F.art.length ? nomiDi(v) : 0;
    if (F.tipo === "live" ? v[5] !== "live" : F.tipo === "talk" ? v[5] !== "talk" && v[5] !== "story" : v[5] !== "mv" && v[5] !== "sanremo")
      return false;
    if (F.art.length && (F.sim ? F.art.some(a => N.includes(nz(a.n))) : !F.art.some(a => N.includes(nz(a.n))))) return false;
    if (!(F.art.length && !F.sim) && (X.NODROP.test(v[2]) || maiDire(v))) return false;
    if (F.gen && v[10] !== F.gen && !(F.gen === "Indie" && v[10] === "Indietano")) return false;
    if (
      (F.gg && GG(v) > F.gg) ||
      (F.vecchi && GG(v) < 150) ||
      (F.mese != null && mm(v) !== F.mese) ||
      (F.stag && !STAG[F.stag].includes(mm(v)))
    )
      return false;
    if (F.poche && !(v[11] > 0 && v[11] < (F.sim ? 3e5 : 1e5))) return false;
    const s = X.secs(v[4]);
    if ((F.corti && !(s > 0 && s < 150)) || (F.lunghi && s < 270)) return false;
    if (F.duo && !/ & |, |feat\./.test(v[2])) return false;
    if (F.nap && !X.lava(v)) return false;
    if (F.mai && window.zapSeenHas && window.zapSeenHas(v[0])) return false;
    if (F.no.some(([t, k]) => (t === "a" ? nomiDi(v).includes(nz(k)) : t === "g" ? v[10] === k : umDi(v, k) >= 2))) return false;
    return !F.um || [...F.um].every(u => umDi(v, u) >= (F.gen || F.art.length || F.um.length > 1 ? 0.6 : 1.5));
  };
  const punti = (v, F, io) => {
    let s = 0;
    if (F.um) [...F.um].forEach(u => (s += umDi(v, u) * 1.6));
    if (F.sim) s += affine(v, F.art) * 1.5;
    const N = nomiDi(v);
    s += Math.min(5, Math.max(...N.map(k => io.a[k] || 0))) + Math.max(-2, Math.min(3, (io.g[v[10]] || 0) * 0.35));
    io.A.slice(0, 6).forEach(a => {
      const l = legami().get(a);
      if (l) s += Math.min(1, Math.max(...N.map(k => l[k] || 0)) * 0.4);
    });
    if (X.CUORE.test(v[2])) s += 1.2;
    s += Math.max(0, 1 - GG(v) / 365) * (F.gg ? 2 : 1);
    s += Math.log10(1 + (v[11] || 0)) * (F.famosi ? 1.3 : F.poche ? 0 : 0.22);
    if (v[16]) s += 1;
    if (window.zapSeenHas && window.zapSeenHas(v[0])) s -= 2.5;
    if (detti.has(v[0])) s -= 3;
    if (io.miei.has(v[0])) s -= 2;
    return s;
  };
  const TAPPO = 2; /* mai più di due pezzi dello stesso artista in un consiglio */
  const cerne = (F, io) => {
    const c = {},
      uno = F.art.length && !F.sim;
    return (P => (F.tipo || uno ? P : veri(P)))(uno || F.nap || F.gen === "Indietano" ? X.DV() : X.V())
      .filter(v => passa(v, F) && (!F.miei || nomiDi(v).some(k => io.a[k] >= 1.4)))
      .map(v => [v, punti(v, F, io)])
      .sort((a, b) => b[1] - a[1])
      .map(x => x[0])
      .filter(v => uno || (c[nz(X.primo(v))] = (c[nz(X.primo(v))] || 0) + 1) <= TAPPO);
  };
  /* quello che ha capito, detto in poche parole */
  const gT = g => (g === "Indietano" ? "Indie napoletano" : g === "Pop-Punk" ? "Punk" : g);
  const detto = F => {
    const um = F.um && [...F.um].map(u => UM.find(x => x[0] === u)[3]).join(" e "),
      l = [];
    const testa = F.sim
      ? "Simili a " + F.art.map(a => a.n).join(" e ")
      : F.art.length
        ? F.art.map(a => a.n).join(" e ")
        : gT(F.gen) || (F.nap ? "Lava Music" : "");
    if (testa) l.push(testa);
    if (F.sim && F.gen) l.push(gT(F.gen).toLowerCase());
    if (um) l.push(um);
    if (F.duo) l.push("in coppia");
    if (F.corti) l.push("corti");
    if (F.lunghi) l.push("lunghi");
    if (F.tipo) l.push(F.tipo === "live" ? "dal vivo" : "a parole");
    if (F.poche) l.push("poche views");
    if (F.famosi) l.push("i più amati");
    if (F.mai) l.push("mai visti");
    if (F.gg) l.push(F.gg === 7 ? "questa settimana" : F.gg === 30 ? "questo mese" : "usciti da poco");
    if (F.vecchi) l.push("non proprio di ieri");
    if (F.mese != null) l.push("usciti a " + MES[F.mese]);
    if (F.stag) l.push("usciti in " + F.stag);
    const no = F.no.filter(x => x[0] !== "u").map(x => (x[0] === "g" ? gT(x[1]).toLowerCase() : x[1]));
    if (no.length) l.push("senza " + no.join(" e "));
    const t = l.join(", ");
    return t ? t[0].toUpperCase() + t.slice(1) + "." : "";
  };
  const nomeA = k => (NOMI().get(k) || {}).n,
    DEB = {
      Rap: "il rap",
      Pop: "il pop",
      Indie: "l'indie",
      Cantautori: "i cantautori",
      Rock: "il rock",
      Dance: "la dance",
      "Pop-Punk": "il punk",
      Indietano: "l'indie napoletano"
    };
  /* i primi che ti piacciono e che c'entrano coi pezzi scelti */
  const perche = (L, io) => {
    const N = io.A.filter(
      a =>
        nomeA(a) &&
        L.some(v => {
          const l = legami().get(a) || {};
          return nomiDi(v).some(k => k === a || l[k] >= 2);
        })
    )
      .slice(0, 2)
      .map(nomeA);
    return N.length
      ? "Ti piace " + N.join(" e ") + ", quindi questi."
      : io.G[0] && DEB[io.G[0]]
        ? "Hai un debole per " + DEB[io.G[0]] + "."
        : "";
  };
  const suona = () => {
    const l = coda.slice();
    if (!l.length) return;
    chiudi();
    X.suona(l);
  };
  /* sceglie i pezzi e prepara la risposta */
  const trova = F => {
    const io = chiSei();
    if (F.miei && !io.A.length)
      return {
        t: "Non so ancora chi ti piace. Scegli i tuoi artisti nel Diary e torno più preciso.",
        u: "boh",
        b: [
          ["Vai al Diary", () => vai("#diary")],
          ["Trovami il pezzo giusto", () => passo1(), 1]
        ]
      };
    let L = cerne(F, io).filter(v => !/suicid/i.test(v[1])),
      G = F,
      largo = 0; /* se non c'è niente di preciso, allarga un passo alla volta e lo dice */
    for (const k of ["famosi", "mai", "corti", "lunghi", "duo", "um", "poche", "stag", "mese", "gg", "vecchi", "gen", "tipo"]) {
      if (L.length >= (F.miei || (F.art.length && !F.sim) ? 1 : 2)) break;
      if (G[k] == null) continue;
      const H = { ...G };
      delete H[k];
      const P = cerne(H, io);
      if (P.length > L.length) {
        L = P;
        G = H;
        largo = 1;
      }
    }
    if (!L.length) return { t: "Così preciso non c'è. Togli una cosa. Riproviamo.", u: "boh", b: BASE() };
    CT = { ...G, min: undefined };
    delete CT.min;
    if (F.min) {
      let s = 0;
      const S = [],
        B = L.filter(v => X.secs(v[4]) > 60 && X.secs(v[4]) < 600 && (v[16] === true || (F.gen === "Pop-Punk" && v[16]) || F.tipo));
      for (const v of B) {
        if (s >= F.min * 60 - 80) break;
        S.push(v);
        s += X.secs(v[4]);
      }
      L = S.length > 1 ? S : L.slice(0, 8);
      s = L.reduce((a, v) => a + X.secs(v[4]), 0);
      const t = Math.round(s / 60),
        d = detto({ ...F, min: undefined });
      return consegna((d ? d + " " : "") + (t < F.min - 6 ? "Arrivo a " + t + " minuti." : t + " minuti, pronti."), L, F, { pag: 40 });
    }
    const uno = F.art.length && !F.sim;
    L = L.slice(0, uno ? 40 : 12);
    const solo = quante(F) === 1 && !F.art.length;
    let t =
      solo && F.um && F.um.length === 1
        ? scegli(UM.find(u => u[0] === F.um)[2])
        : solo && F.gen
          ? GEN.find(g => g[0] === F.gen)[2]
          : F.sim && quante(F) === 1
            ? "Se ti piace " + F.art.map(a => a.n).join(" e ") + ", prova qui."
            : detto(F);
    if (!t) t = perche(L, io) || "Parti da qui, poi mi dici.";
    else if (largo)
      t =
        F.art.length && !F.sim
          ? "Precisi così non ne ho. Il resto di " + F.art.map(a => a.n).join(" e ") + "."
          : "Precisi così non ne ho, questi ci vanno vicino.";
    return consegna(t, L, G);
  };
  const consegna = (t, L, F, x = {}) => {
    coda = perMi(L)
      .filter(v => v[16] === true || (v[16] && L.every(k => k[10] === "Pop-Punk")))
      .map(v => v[0]);
    const b = [];
    if (coda.length > 1) b.push(["Falli partire", () => suona()]);
    const r = [];
    if (!F.art.length || F.sim) {
      if (F.um && /[CFP]/.test(F.um)) r.push(["Più tranquilli", "piu tranquilli"]);
      else if (F.um && /T/.test(F.um)) r.push(["Più allegri", "piu allegri"]);
      else r.push(["Più cattivi", "piu cattivi"]);
      if (!F.poche && F.tipo !== "talk") r.push(["Poche views", "poche views"]);
      else if (!F.gg) r.push(["Solo nuovi", "solo nuovi"]);
    }
    if (F.art.length && !F.sim && quante(F)) r.push(["Tutto di " + F.art[0].n, "pezzi di " + F.art[0].n]);
    r.forEach(k => b.push([k[0], k[1], 1]));
    return elenco(t, L, { b, u: "felice", pag: x.pag, look: F.gen === "Pop-Punk" ? "rosa" : F.gen === "Indietano" ? "azzurra" : "musica" });
  };
  /* "trovami il pezzo": tre tocchi e ci siamo */
  const passo1 = dentroR => {
    const F = { art: [], no: [] },
      poi2 = () =>
        parla({
          t: "Nomi grandi, o qualcosa che non conosce nessuno?",
          b: [
            [
              "Nomi grossi",
              () => {
                F.famosi = 1;
                poi3();
              }
            ],
            [
              "Roba nascosta",
              () => {
                F.poche = 1;
                poi3();
              },
              1
            ],
            ["Fa lo stesso", poi3, 1]
          ]
        }),
      poi3 = () =>
        parla({
          t: "Ultima domanda. Quanto nuovo?",
          b: [
            [
              "Appena uscito",
              () => {
                F.gg = 60;
                fatto();
              }
            ],
            ["Tutto l'anno", fatto, 1]
          ]
        }),
      fatto = () => {
        sveglia();
        umore("pensa");
        const r = trova(F);
        setTimeout(() => mostra(r), fermo ? 0 : 380);
      },
      u = (t, k) => [
        t,
        () => {
          if (k) F.um = k;
          poi2();
        },
        1
      ];
    const r = {
      t: "Partiamo da te. Come stai?",
      b: [
        u("Carico", "C"),
        u("Preso male", "T"),
        u("Innamorato", "A"),
        u("Tranquillo", "R"),
        u("Voglia di festa", "F"),
        u("Notte fonda", "N")
      ]
    };
    if (dentroR) return r;
    sveglia();
    parla(r);
  };
  /* "Sayf o Olly?": decide il loro pezzo più amato */
  const sfida = A => {
    const P = A.map(a => [a, perMi(a.v.filter(v => v[5] === "mv" || v[5] === "sanremo"))[0] || perMi(a.v)[0]]).sort((x, y) =>
      X.piu(x[1], y[1])
    );
    ulArt = P[0][0];
    return elenco(
      "Pezzo contro pezzo, il più amato è di " + P[0][0].n + ".",
      P.map(x => x[1]),
      { u: "felice", b: P.slice(0, 2).map(([a]) => ["Altro di " + a.n, "pezzi di " + a.n, 1]) }
    );
  };
  /* "chi è X": quello che l'app sa di lui, niente di inventato */
  const scheda = a => {
    ulArt = a;
    CT = { art: [a], no: [] };
    const k = nz(a.n),
      V1 = a.v.filter(v => v[5] === "mv" || v[5] === "sanremo" || v[5] === "live"),
      u = [...(V1.length ? V1 : a.v)].sort((x, y) => y[15].localeCompare(x[15]))[0],
      con = [...new Set(a.v.flatMap(v => v[2].split(/\s*(?:,|&|\+|\bfeat\.?)\s*/)))].filter(x => x && nz(x) !== k).slice(0, 3),
      D = X.RG()
        .filter(r =>
          r.video.some(id => {
            const v = X.byId(id);
            return v && nomiDi(v).includes(k);
          })
        )
        .map(r => r.nome)
        .slice(0, 2),
      lista = l => (l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " e " + l[l.length - 1]);
    return elenco(
      a.n +
        ", " +
        generi(a)[0].toLowerCase() +
        ". L'ultima uscita è " +
        u[1] +
        ", " +
        il(u) +
        uscita(u) +
        "." +
        (con.length ? " Ha fatto pezzi con " + lista(con) + "." : "") +
        (D.length ? " Regia di " + lista(D) + "." : ""),
      a.v,
      {
        u: "felice",
        b: [
          ["Simili", "simili a " + a.n, 1],
          ["L'ultimo", "ultimo di " + a.n, 1]
        ]
      }
    );
  };
  /* "mi piace il rap", "non mi piace X", "cosa sai di me": resta sul telefono e, se sei entrato, nel tuo account */
  /* le cinque domande di chi entra (benvenuto.js) */ const domande = () => (chiudi(), window.zapBenvenuto());
  const gustiDetti = n => {
    if (!/^dimentica/.test(n) && /^(cosa|che) (sai|ricordi) di me|(che|quali) (sono i miei )?gusti ho|i miei gusti$|mi conosci/.test(n)) {
      const io = chiSei(),
        N = io.A.map(nomeA).filter(Boolean).slice(0, 3),
        no = (M.no || []).map(x => (x[0] === "g" ? DEB[x[1]] || x[1] : x[1]));
      if (!N.length && !io.G.length && !no.length)
        return {
          t: "Ancora poco. Metti qualche mi piace, o dimmi chi ti gasa.",
          b: [
            ["Fammi le domande", domande],
            ["Scelgo gli artisti", () => vai("#diary/io"), 1]
          ]
        };
      return {
        t:
          (N.length ? "Ti piace " + N.join(", ") + ". " : "") +
          (io.G[0] && DEB[io.G[0]] ? "Hai un debole per " + DEB[io.G[0]] + ". " : "") +
          (no.length ? "Non ti propongo " + no.join(", ") + ". " : "") +
          (window.zapOspite === false ? "Lo sai solo tu." : "Resta tutto su questo telefono."),
        b: [
          ["Allora consigliami", "consigliami un pezzo"],
          ["Rifacciamo le domande", domande, 1],
          ...((M.si || []).length || no.length || Object.keys(X.taste()).length ? [["Dimentica", "dimentica i miei gusti", 1]] : [])
        ]
      };
    }
    if (/^dimentica/.test(n)) {
      delete M.si;
      delete M.no;
      salva();
      X.azzeraGusti();
      return { t: "Fatto. Ho dimenticato tutto e il DROP riparte da zero. I tuoi mi piace restano.", b: BASE() };
    }
    const m =
      /^(?:(?:a me )?(non mi piac(?:e|ciono)(?: piu)?|non mi va|odio|non sopporto|mai piu|basta con|basta|non consigliarmi(?: piu)?|mi fa(?:nno)? schifo)|(?:a me )?(mi piac(?:e|ciono)(?: tanto| molto| un sacco)?|adoro|amo|mi gasa(?:no)?|vado matt[oa] per)) (.+)$/.exec(
        n
      );
    if (!m) return null;
    const A = artisti(m[3]).slice(0, 3),
      g = GEN.find(g => g[1].test(m[3])),
      K = A.length ? A.map(a => ["a", a.n]) : g ? [["g", g[0]]] : [];
    if (!K.length) return null;
    const via = !!m[1],
      s = JSON.stringify,
      F = l => (l || []).filter(x => !K.some(k => s(k) === s(x)));
    M.si = F(M.si);
    M.no = F(M.no);
    (via ? M.no : M.si).push(...K);
    salva();
    const nn = K.map(k => (k[0] === "g" ? DEB[k[1]] : k[1])).join(" e ");
    if (via)
      return {
        t: "Ricevuto. Con " + nn + " ho chiuso, almeno nei consigli.",
        b: [
          ["Consigliami altro", "consigliami un pezzo"],
          [
            "Ci ho ripensato",
            () => {
              M.no = F(M.no);
              salva();
              parla({ t: "Come non detto.", u: "felice", b: BASE() });
            },
            1
          ]
        ]
      };
    const r = trova(A.length ? { art: A, sim: 1, no: [] } : { art: [], gen: g[0], no: [] });
    r.t = "Me lo segno. Allora prova questi.";
    return r;
  };
  const AIUTO =
    /suicid|uccider(mi|e me)|ammazzar(mi|e me)|m ammazzo|mi ammazzo|mi uccido|farla finita|togliermi la vita|(voglio|vorrei) morire|non voglio (piu )?vivere|farmi (del )?male|autolesion|mi taglio/;
  /* come li chiamano tutti */
  const SOPR = {
    sfera: "sfera ebbasta",
    pinguini: "pinguini tattici nucleari",
    "pinguini tattici": "pinguini tattici nucleari",
    yugi: "kid yugi",
    skinny: "night skinny",
    plaza: "capo plaza",
    sannino: "andrea sannino",
    cremonini: "cesare cremonini",
    ditonella: "ditonellapiaga",
    serpe: "nerissima serpe",
    "anna pepe": "anna",
    peyote: "willie peyote",
    quintale: "frah quintale",
    jova: "jovanotti",
    capossela: "vinicio capossela"
  };
  const chiama = n => {
    for (const k of Object.keys(SOPR).sort((a, b) => b.length - a.length)) {
      const v = SOPR[k];
      if (!(" " + n + " ").includes(" " + k + " ") || n.includes(v)) continue;
      if (NOMI().has(v)) return (" " + n + " ").replace(" " + k + " ", " " + v + " ").trim();
    }
    return n;
  };
  /* una voce di sapere.js diventa una risposta */
  let ulSa = null;
  const tasti = b =>
    (b || []).map(([t, a], i) => [t, a === "#drop" ? () => dentro("#drop") : a[0] === "#" ? () => vai(a) : a, i ? 1 : 0]);
  const sapere = v => {
    ulSa = v;
    const r = { t: Array.isArray(v[1]) ? scegli(v[1]) : v[1], b: tasti(v[2]) };
    if (v[4]) r.v = (trova(leggi(v[4])).v || []).slice(0, 6);
    if (/gold card|gold drop/.test(v[0])) r.look = "oro";
    if (v[3]) r.b.push(["Dimmi di più", "dimmi di più", 1]);
    return r;
  };
  const rispondi = (t0, daTasto) => {
    t0 = String(t0).replace(/\bquest['’]/gi, "questa ");
    const n = chiama(
      nz(t0)
        .replace(/^(chi|cosa|cos) e droppino$/, "chi sei")
        .replace(/^droppino$/, "ehi")
        .replace(/ ?\bdroppino\b ?/, " ")
        .trim()
    );
    let m;
    const prima = CT;
    CT = null;
    const con = (r, l) => {
      look(r.look || l);
      return r;
    };
    /* qualcuno potrebbe star male davvero: niente battute, i numeri giusti (controllati il 25 dic 2026) */
    if (AIUTO.test(n))
      return con({
        serio: 1 /* tutto subito, senza giochi */,
        t: "Se stai male davvero, non restare in silenzio. Telefono Azzurro risponde sempre al 19696, Telefono Amico allo 02 2327 2327. In pericolo chiama il 112. Parlane anche con qualcuno di cui ti fidi.",
        v: tutti().filter(v => nz(v[1]) === n),
        u: "boh",
        b: [
          [
            "Chiama 19696",
            () => {
              location.href = "tel:19696";
            }
          ],
          [
            "Chiama 112",
            () => {
              location.href = "tel:112";
            },
            1
          ]
        ]
      });
    if (!n) return { t: "Un nome, o un umore. Basta quello.", b: BASE() };
    {
      const g = gustiDetti(n);
      if (g) return con(g);
    }
    /* domande aperte: le risposte le hanno scritte Luca e Claude in sapere.js */
    if (/^(e )?(perche|come mai|cioe|in che senso|spiegati( meglio)?|dimmi di piu|e quindi|tipo|racconta|continua)( mai| no)?$/.test(n) && ulSa) {
      const v = ulSa;
      ulSa = null;
      return v[3] ? con({ t: v[3], b: tasti(v[2]) }) : con({ t: "Più di così non lo so. E non invento. Chiedimi altro.", u: "boh", b: tasti(v[2]) });
    }
    ulSa = null;
    const sa = daTasto ? null : window.DRPS && DRPS.cerca(t0);
    const domanda = /\b(perche|come|cosa|cos|quando|quant\w+|qual|quale|differenza|secondo te|pensi|posso|si puo|chi (ha|e|sono|vi|ti|vince|legge|vede|decide|sceglie|paga|puo|c e))\b/.test(n);
    if (
      sa &&
      sa.s >= (sa.n < 2 ? 0.95 : domanda ? 0.66 : 0.74) &&
      !/^(fai schifo|che fai|che musica c e|chi e il piu forte|pop punk|come funziona (l app|drp))$/.test(n) &&
      (domanda || sa.s >= 0.95 || !POSTI.some(([r]) => r.test(n)))
    ) return con(sapere(sa.v));
    if (/^(vattene|vai via|sparisci|nasconditi|sciò|scio|basta|chiudi|levati|togliti|lasciami)/.test(n))
      return { t: "A dopo. Mi ritrovi in Home.", u: "boh", via: 1 };
    if (/^(altr[io]|ancora|altre|di piu|un altr[oa])$/.test(n)) {
      CT = prima;
      const r = resto && resto();
      return con(r || { t: "Finiti. Cambiamo strada?", u: "boh", b: BASE() });
    }
    /* "concerti a Milano": dritti alla città, se ha una pagina sua */
    {
      const m = /(?:concert\w*|suona|bigliett\w*).* (?:a|ad|in) (.+)$/.exec(n);
      if (m) {
        const D = X.CN().flatMap(c => c.date),
          z = D.map(d => [d.z || d.c, d.c]).find(z => z.some(q => nz(q) === m[1])),
          k = z && z[0];
        if (k && k !== "Estero")
          return {
            t: "A " + k + " e dintorni c'è da uscire.",
            fai: () =>
              vai(
                "#concerti/citta/" +
                  (D.filter(d => (d.z || d.c) === k).length > 2
                    ? k
                        .normalize("NFD")
                        .replace(/[\u0300-\u036f]/g, "")
                        .toLowerCase()
                        .replace(/[^a-z0-9]+/g, "-")
                    : "altre-citta")
              ),
            min: 1,
            tac: 5000
          };
      }
    }
    if (/\b(rif\w+|rispond\w+|cambi\w+|torn\w+)\b.*\b(domande|risposte)\b/.test(n)) return { fai: domande };
    if (/\b(fammi fare un )?giro\b|\btour\b(?! di )|mostrami l app|esplor/.test(n)) return { fai: () => spiega() };
    if (/^(falli|falle|fallo|falla) (partire|andare)|^(parti|play|mettil[ie])$/.test(n) && coda.length) {
      return { fai: suona };
    }
    if (
      /trovami (il|un) pezzo( giusto)?$|aiutami a scegliere|non so (cosa|che) (ascolt|guard|mett|sent)|(cosa|che) (ascolto|guardo|metto)$/.test(
        n
      )
    )
      return passo1(1);
    /* "più tranquillo", "senza rap", "e di Olly?": aggiusta l'ultima richiesta */
    if (
      prima &&
      !GUIDA.test(n) &&
      (/^(quell[ei]|e|ma|pero|piu|meno|senza|solo|solamente|soltanto|niente|togli|invece|anche|con|un po) |^(qualcosa|altr[oaie]|roba) (di )?(piu|meno) |^non (di |il |la )?|^poche views|^(tranquill|nuov|famos|cattiv|trist|allegr)\w*$/.test(
        n
      ) ||
        (daTasto && /^(poche views|solo )/.test(n))) &&
      !/^(piu (vist|amat|piaciut)|e tu|ma (tu|chi|che)|con chi)/.test(n)
    ) {
      const F = leggi(n, 1);
      if (quante(F) || F.art.length) return con(trova(unisci(prima, F)));
    }
    /* titolo esatto: è di sicuro quello che cerca */
    const core = n
        .split(" ")
        .filter(w => !VUOTE.has(w))
        .join(" "),
      T = tutti(),
      esatto = k => (k ? T.filter(v => nz(v[1]) === k || nz(v[1].split(/[(,]/)[0]) === k) : []);
    const A = artisti(n),
      intero = A.some(a => nz(a.n) === n);
    let E =
      !intero && n.length > 3 && !/^(ciao|grazie|chi sei|come stai|come va|che fai|drop|drp|basta|home|novita)$/.test(n) ? esatto(n) : [];
    /* titolo di più parole dentro la frase: "chi ha girato Tu mi piaci tanto" */
    if (!E.length && !intero && !/^(chi sei|come stai|come va|che fai)\b/.test(n)) {
      let k = "";
      T.forEach(v => {
        const t = nz(v[1].split(/[(,]/)[0]);
        if (t.length > 7 && t.includes(" ") && t.length > k.length && (" " + n + " ").includes(" " + t + " ")) k = t;
      });
      if (k) {
        E = esatto(k);
        const c = E.filter(v => A.some(a => !a.quasi && v[2].includes(a.n)));
        if (c.length) E = c;
      }
    }
    if (!E.length && A.length)
      E = esatto(
        core
          .split(" ")
          .filter(w => !A.some(a => nz(a.n).split(" ").includes(w)))
          .join(" ")
      ).filter(v => A.some(a => v[2].includes(a.n)));
    if (
      !E.length &&
      core.length > 3 &&
      core !== n &&
      !A.length &&
      !(F => F.gen || F.um)(leggi(core)) &&
      /^(metti|mettimi|suona|apri|cerca|cerco|cercami|trova|trovami|fammi|voglio|vorrei|quando|chi|il video|la canzone|canzone)/.test(n)
    )
      E = esatto(core);
    if (!A.length && /regist|girato|diretto|chi gira/.test(n) && !E.length) E = T.filter(v => core && nz(v[1]).includes(core));
    /* registi */
    const rg = X.RG().find(g => n.includes(nz(g.nome)));
    if (rg)
      return con(
        elenco("Girati da " + rg.nome + ".", rg.video.map(X.byId).filter(Boolean), { b: [["Tutti i registi", () => vai("#registi"), 1]] })
      );
    if (/regist|girato|diretto/.test(n) && (E.length || A.length)) {
      const L = perMi(E.length ? E : A[0].v),
        D = L.map(v => [v, X.RG().find(g => g.video.includes(v[0]))]).filter(x => x[1]);
      if (D.length) {
        const nn = [...new Set(D.map(x => x[1].nome))];
        return con(
          elenco(
            E.length
              ? "Regia di " + nn.join(" e ") + "."
              : "Per " + A[0].n + (nn.length > 1 ? " hanno girato " : " ha girato ") + nn.join(" e ") + ".",
            D.map(x => x[0]),
            { b: [["Tutti i registi", () => vai("#registi"), 1]] }
          )
        );
      }
      return con({
        t: "Non so chi l'ha girato. E non invento nomi.",
        u: "boh",
        v: L.slice(0, 1),
        b: [["I registi che conosco", () => vai("#registi")]]
      });
    }
    if (E.length) {
      E = perMi(E);
      if (/quando|data|uscit/.test(n)) return con({ t: "È uscito " + il(E[0]) + uscita(E[0]) + ".", v: E.slice(0, 1), look: "musica" });
      return con(
        elenco(E.length > 1 ? "Questi si chiamano così." : scegli(["Eccolo.", "Guarda."]), E, {
          b: [["Altro di " + X.primo(E[0]), "pezzi di " + X.primo(E[0]), 1]],
          u: "felice"
        })
      );
    }
    if (X.FUORI.frase(t0)) return con({ t: "Qui non c'è. DRP è scelto a mano. Uno per uno.", u: "boh", b: BASE() });
    /* frasi libere: umori, momenti, "senza", "simili a", periodi, scalette */
    if (!GUIDA.test(n)) {
      const F = leggi(n),
        k = quante(F);
      if (F.art.length > 1 && / (o|vs|contro|oppure) |meglio/.test(n)) return con(sfida(F.art));
      if (F.art.length ? F.chi : 0) return con(scheda(F.art[0]));
      if (
        F.art.length
          ? F.sim || F.um || F.no.length || F.min || F.corti || F.lunghi || F.duo || F.mai || F.poche || F.mese != null || F.gen
          : F.um ||
            F.no.length ||
            F.min ||
            F.corti ||
            F.lunghi ||
            F.duo ||
            F.mai ||
            F.nap ||
            F.miei ||
            (k > 1 && !(k === 2 && F.tipo === "live" && F.gg))
      )
        return con(trova(F));
    }
    /* artisti */
    if (A.length) {
      const a = A[0];
      ulArt = a;
      let L = a.v,
        x = {},
        t;
      if (A.length > 1) {
        const due = T.filter(v => A.every(k => v[2].includes(k.n)));
        if (due.length) return con(elenco(A.map(k => k.n).join(" e ") + ", insieme.", due, { u: "felice" }));
        L = A.flatMap(k => k.v);
        return con(
          elenco(A.map(k => k.n).join(" e ") + ": insieme no, ma ho questi.", L, { b: [["Chi vince?", A.map(k => k.n).join(" o "), 1]] })
        );
      }
      if (/shop|merch|magliett|felp|vinil/.test(n))
        return { t: "Se ha un negozio, è qui dentro.", fai: () => vai("#negozio"), min: 1, tac: 5000 };
      if (/intervist|podcast|parla|documentar/.test(n)) {
        const p = L.filter(v => v[5] === "talk" || v[5] === "story");
        if (p.length) return con(elenco(a.n + ", a parole sue.", p));
        t = "Interviste non ne ho, ma pezzi sì.";
      }
      if (/concert|bigliett|\btour\b|quando suona|dove suona/.test(n)) {
        const c = X.CN().find(x => nz(x.artista) === nz(a.n));
        if (c) return { t: "Le date di " + a.n + " sono qui.", fai: () => vai("#concerti/artisti/" + c.s), min: 1, tac: 5000 };
      }
      if (/\blive\b|dal vivo|concert/.test(n)) {
        const p = L.filter(v => v[5] === "live");
        if (p.length) return con(elenco(a.n + " dal vivo.", p));
        t = "Live non ne ho, ma questi sì.";
      }
      if (/quando|ultim[oa]|nuov[oa]|recent/.test(n) && nz(a.n) !== "ultimo") {
        const v = [...L].filter(v => v[5] !== "talk" && v[5] !== "story" && v[5] !== "short").sort((p, q) => q[15].localeCompare(p[15]))[0];
        if (v)
          return con({
            t: "L'ultimo che ho è uscito " + il(v) + uscita(v) + ".",
            v: [v],
            b: [["Altro di " + a.n, "pezzi di " + a.n, 1]],
            look: "musica"
          });
      }
      CT = { art: [a], no: [] };
      const punk = L.every(v => v[10] === "Pop-Punk"),
        az = L.every(X.ind);
      return con(
        elenco(t || (a.quasi ? "Intendevi " + a.n + "?" : scegli([a.n + ". Guarda.", a.n + ". Parti da qui."])), L, {
          u: a.quasi ? "" : "felice",
          look: punk ? "rosa" : az ? "azzurra" : "musica",
          b: [
            ["Simili", "simili a " + a.n, 1],
            ["Chi è?", "chi e " + a.n, 1]
          ]
        })
      );
    }
    /* mesi: "usciti a novembre" */
    if (!/questo mese/.test(n) && (m = MES.findIndex(x => n.split(" ").includes(x))) > -1) {
      const L = veri(X.V()).filter(v => +v[15].slice(5, 7) === m + 1 && GG(v) < 366 && (v[5] === "mv" || v[5] === "sanremo"));
      if (L.length) return con(elenco("Usciti a " + MES[m] + ".", L));
    }
    if (/gold top|chi ha piu (gold|cart)/.test(n)) return { t: "I più svegli in circolazione.", fai: () => casa("scout"), min: 1, tac: 4500 };
    if (
      /\b(proponiti|propormi|mi propongo|candidar|(sono|faccio) (un |una )?(artista|cantante|rapper|musicista|musica|band)|(mio|nostro|nostra|mia) (video|pezzo|brano|canzone|singolo|musica|band)( su| in| sull|$)|(entrare|stare|finire|esserci) (su|in) (drp|drop))\b/.test(
        n
      )
    )
      return { t: "Fai musica? Incolla qui il tuo video.", fai: () => casa("pro"), min: 1, tac: 4500 };
    if (
      /cassett|suggeriment|propo(rre|rvi|ngo|sta di un)|(suggerir|segnalar|consigliar)(e|vi) (un |una )?(artist|cantant|band|grupp|nom)/.test(
        n
      )
    )
      return { t: "Scrivi il nome e imbuca.", fai: () => casa("sug"), min: 1, tac: 4500 };
    for (const L of [COME.slice(0, 2), CHIAC.slice(0, 4)]) for (const [r, f] of L) if (r.test(n)) return con(f());
    if (/consigli|sugger|cosa (ascolto|guardo|metto)|cosa mi (fai|dai)|qualcosa di (bello|forte|figo|buono)|per me/.test(n))
      return con(trova(leggi(n)));
    if (/poche views|nascost|nicchia|poco conosciut|underground|chicc/.test(n))
      return con(
        elenco(
          "Quasi nessuno li ha visti. Ancora.",
          veri(X.V()).filter(v => v[5] === "mv" && v[11] > 0 && v[11] < 5e4 && !X.NODROP.test(v[2]))
        )
      );
    if (/piu (vist|piaciut|amat|ascoltat|famos|bell|fort)|migliori/.test(n))
      return con(
        elenco(
          "I più amati di tutto l'anno.",
          veri(X.V()).filter(v => v[5] === "mv" || v[5] === "sanremo")
        )
      );
    /* il gioco di carte: se la sua porta in Home è nascosta non se ne parla */
    if (/drop the silence|\b(video)?gioc(o|are|hi|hiamo)\b|\bsilenzio\b/.test(n) && !document.getElementById("giob").hidden) return { t: "Lui non vuole sentire niente. Tu alza.", fai: () => vai("#gioco"), min: 1, tac: 4500, u: "" };
    for (const [r, f, t] of POSTI)
      if (r.test(n)) {
        const h = f;
        return { t, fai: h, min: 1, tac: 4500, subito: !t, u: "" };
      }
    if (!GUIDA.test(n)) {
      const F = leggi(n);
      if (quante(F)) return con(trova(F));
    }
    for (const L of [COME.slice(2), CHIAC.slice(4)]) for (const [r, f] of L) if (r.test(n)) return con(f());
    if (/testo|parole|lyrics|accordi/.test(n)) return con({ t: "I testi non li ho. Qui la musica si guarda.", u: "boh" });
    if (sa && sa.n > 1 && sa.s >= 0.55) return con(sapere(sa.v));
    /* tutto il resto: come la ricerca dell'app, poi i titoli scritti male */
    const W = core.split(" ").filter(Boolean);
    if (W.length && core.length > 2) {
      let L = T.filter(v => {
        const s = " " + nz(v[1] + " " + v[2]) + " ";
        return W.every(w => s.includes(w.length < 4 ? " " + w + " " : " " + w));
      });
      if (!L.length && core.length > 4) L = T.filter(v => quasi(core, nz(v[1])));
      if (L.length) return con(elenco("Forse cerchi questo.", L));
    }
    if (sa && sa.s >= (domanda ? 0.4 : 0.45)) return con(sapere(sa.v));
    /* domanda vera ma fuori portata: lo dice, invece di buttare lì una canzone */
    if (/^(chi|cosa|come|quando|dove|perche|quanto|quale|qual|secondo te|e vero)\b/.test(n))
      return con({ t: scegli(["Non lo so. E non invento. Ma su DRP e la sua musica, chiedimi tutto.", "Bella domanda. Non ho la risposta. Se riguarda DRP, dimmela in un altro modo."]), u: "boh", b: BASE() });
    return con({
      t: scegli([
        "Non ce l'ho, o non ho capito. Più semplice: un artista, un titolo, un umore.",
        "Qui mi fermo. Prova un altro nome, o un genere."
      ]),
      u: "boh",
      b: BASE()
    });
  };
  const look = l => {
    const p = lookPagina(),
      c = l === "oro" || l === "rosa" || l === "azzurra" ? l : p || "verde";
    gc.classList.toggle("oro", c === "oro");
    gc.classList.toggle("rosa", c === "rosa");
    gc.classList.toggle("azzurra", c === "azzurra");
    gc.classList.toggle("musica", l === "musica" || l === "rosa" || l === "azzurra");
    felpa(c);
  };
  const lookPagina = () =>
    location.hash === "#gold" ? "oro" : location.hash.startsWith("#s-punk") ? "rosa" : location.hash.startsWith("#s-lava") ? "azzurra" : "";

  let inGiro = false;
  /* il cambio di pagina lo fa lui, quindi il fumetto resta */
  const cambia = h => {
    if (location.hash === h) return;
    inGiro = true;
    vai(h);
  };

  /* ---------- le gocce (Luca, 29 dic 2026: "più interattivo, delle gocce nei punti di spiegazione"; poi: "in animazione, le gocce che colpiscono i cosi invece di queste schermate, un po' di flash") ----------
     Quando Droppino è acceso e scorri, lui lancia una goccia sulla sezione che hai davanti: la colpisce, quella reagisce, e sopra appare una frase.
     La frase sta in fila con le sezioni e il suo posto c'è già, quindi non copre niente e niente si sposta. Una volta sola per sezione.
     [id, cosa colpisce, frase, seguito, colore, pagina, dove colpisce, cosa si muove dopo il colpo] */
  const VERDE = "#2df08a";
  const GOCCE = [
    ["drop", ".dropgo", "Un tasto.", "La musica italiana di adesso. Ti piace, lo droppi. Non ti piace, scorri.", VERDE, "", ".orb", ".dgi > *"],
    ["anno", "#feat", "Solo roba nuova.", "Ogni pezzo ha il suo tempo. Poi esce, e ne entra un altro.", VERDE, "", "", "img"],
    ["top", "#t10", "Questa la decidono le persone.", "Un mi piace su YouTube alla volta.", VERDE, "", "", "img"],
    ["generi", ".ud2", "Ogni scena ha il suo colore.", "Rosa il punk. Azzurra la Campania. Porpora Roma. Guardami.", "#ff62a6", "", ".droppk .orb", ".dropin .orb"],
    ["mag", "#dmg", "Una persona. Non un algoritmo.", "Recensioni vere, senza peli sulla lingua.", VERDE, "", ".mgr > *", ".mgr > *"],
    ["diary", "#dst", "Questo sei tu.", "Quello che droppi, i tuoi artisti, i tuoi amici. In una pagina.", VERDE, "#diary", "", ":scope > *"],
    ["carte", "#alb .als.adx", "Vedilo prima degli altri.", "Droppi un pezzo, punti sull'artista. Se in settimana ci credono in tanti, la carta è tua.", "#ffd24a", "#gold", ".atas", ".atas"]
  ];
  const prese = () => (Array.isArray(M.go) ? M.go.filter(k => GOCCE.some(g => g[0] === k)) : []);
  const riempi = () => gc.style.setProperty("--pieno", (prese().length / GOCCE.length) * 100 + "%");
  /* la tela: goccia lucida con la coda, corona di schizzi, onde. Sta sopra a tutto ma non si tocca, e c'è solo mentre serve */
  const lancia = (el, col, colpo) => {
    const c = document.createElement("canvas"),
      x = c.getContext("2d"),
      D = Math.min(2, devicePixelRatio || 1),
      W = innerWidth,
      H = innerHeight;
    if (!x) return colpo();
    c.className = "gd-tela";
    c.width = W * D;
    c.height = H * D;
    document.body.appendChild(c);
    const da = btn.getBoundingClientRect(),
      x0 = da.left + da.width / 2,
      y0 = da.top + 6,
      meta = () => {
        const r = el.getBoundingClientRect();
        return [Math.max(30, Math.min(W - 30, r.left + r.width / 2)), r.top + Math.min(r.height / 2, 150)];
      },
      VOLO = 620,
      T0 = performance.now(),
      P = [];
    let [mx, my] = meta(),
      px = x0,
      py = y0,
      col_ = 0,
      ult = T0;
    const palla = (X, Y, R, a = 1) => {
      if (R < 0.4) return;
      x.globalAlpha = a;
      x.fillStyle = col;
      x.beginPath();
      x.arc(X, Y, R, 0, 7);
      x.fill();
      if (R > 4) {
        x.globalAlpha = a * 0.75;
        x.fillStyle = "#fff";
        x.beginPath();
        x.ellipse(X - R * 0.34, Y - R * 0.38, R * 0.26, R * 0.15, -0.7, 0, 7);
        x.fill();
      }
    };
    const giro = ora => {
      const dt = Math.min(34, ora - ult) / 1000,
        u = (ora - T0) / VOLO;
      ult = ora;
      x.setTransform(D, 0, 0, D, 0, 0);
      x.clearRect(0, 0, W, H);
      [mx, my] = meta();
      if (u < 1) {
        /* volo: un arco che sale, si ferma un istante e poi piomba */
        const e = u < 0.55 ? 0.62 * (1 - (1 - u / 0.55) ** 2) : 0.62 + 0.38 * ((u - 0.55) / 0.45) ** 2.4,
          cx = (x0 + mx) / 2 + (mx - x0) * 0.25,
          cy = Math.max(50, Math.min(my, y0) - 130),
          X = (1 - e) ** 2 * x0 + 2 * e * (1 - e) * cx + e * e * mx,
          Y = (1 - e) ** 2 * y0 + 2 * e * (1 - e) * cy + e * e * my,
          vx = X - px,
          vy = Y - py,
          v = Math.hypot(vx, vy),
          l = Math.min(3, 1 + v / 11);
        x.save();
        x.translate(X, Y);
        x.rotate(Math.atan2(vy, vx));
        x.fillStyle = col;
        x.beginPath();
        x.moveTo(-19 * l, 0);
        x.bezierCurveTo(-7 * l, -5, -8, -17, 5, -17);
        x.arc(5, 0, 17, -Math.PI / 2, Math.PI / 2);
        x.bezierCurveTo(-8, 17, -7 * l, 5, -19 * l, 0);
        x.fill();
        x.restore();
        x.globalAlpha = 0.8;
        x.fillStyle = "#fff";
        x.beginPath();
        x.ellipse(X - 5, Y - 6, 5, 3, -0.7, 0, 7);
        x.fill();
        if (Math.random() < 0.55) P.push({ x: X - mx, y: Y - my, vx: vx * 5, vy: vy * 5, r: 2 + Math.random() * 4, t: 0, d: 0.5 });
        px = X;
        py = Y;
      } else if (!col_) {
        col_ = ora;
        for (let k = 0; k < 34; k++) {
          const a = -Math.PI * Math.random(),
            f = 170 + Math.random() * 390;
          P.push({ x: 0, y: 0, vx: Math.cos(a) * f, vy: Math.sin(a) * f * 0.9, r: 2.5 + Math.random() ** 2 * 12, t: 0, d: 0.6 + Math.random() * 0.45 });
        }
        colpo();
      }
      if (col_) {
        const w = (ora - col_) / 1000;
        for (let k = 0; k < 3; k++) {
          const q = (w - k * 0.11) / 0.75;
          if (q <= 0 || q >= 1) continue;
          x.globalAlpha = (1 - q) ** 1.5;
          x.strokeStyle = k === 1 ? "#fff" : col;
          x.lineWidth = 9 * (1 - q) + 1;
          x.beginPath();
          x.arc(mx, my, 22 + (1 - (1 - q) ** 3) * (150 - k * 26), 0, 7);
          x.stroke();
        }
        if (w < 0.16) palla(mx, my, 26 + w * 190, 1 - w / 0.16);
      }
      P.forEach(p => {
        p.t += dt;
        p.vy += 1150 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        const k = 1 - p.t / p.d;
        k > 0 && palla(mx + p.x, my + p.y, p.r * Math.min(1, k * 1.8), Math.min(1, k * 2.5));
      });
      x.globalAlpha = 1;
      if (col_ && ora - col_ > 1150) c.remove();
      else requestAnimationFrame(giro);
    };
    requestAnimationFrame(giro);
  };
  /* la sezione prende il colpo: si schiaccia come gelatina, e quello che ha dentro salta a onda */
  const GEL = ["1,1", "1.035,.93", ".975,1.045", "1.015,.98", "1,1"].map(v => ({ transform: `scale(${v})` }));
  const sussulta = (e, sel) => {
    if (!e.animate) return;
    e.animate(GEL, { duration: 720, easing: "ease-out" });
    [...e.querySelectorAll(sel)].slice(0, 9).forEach((f, i) =>
      f.animate([{ translate: "0 0" }, { translate: "0 -20px", offset: 0.35 }, { translate: "0 5px", offset: 0.7 }, { translate: "0 0" }], {
        duration: 560,
        delay: 60 + i * 65,
        easing: "ease-out"
      })
    );
  };
  let inVolo = 0;
  const spara = (e, G) => {
    const [k, sel, , , col, , punto, sel2] = G,
      t = document.querySelector(sel);
    if (!t || prese().includes(k)) return;
    M.go = [...prese(), k];
    salva();
    inVolo = Date.now();
    sveglia();
    const detta = () => {
      e.classList.add("su");
      riempi();
      umore("felice", 1500);
      if (k === "generi") {
        look("rosa");
        setTimeout(() => acceso && look("azzurra"), 1300);
        setTimeout(() => acceso && look(""), 2700);
      }
      if (!document.querySelector(".gd:not(.su)")) {
        inGocce = false;
        schizzi();
      }
    };
    if (fermo) return detta();
    salta();
    lancia((punto && t.querySelector(punto)) || t, col, () => {
      navigator.vibrate && navigator.vibrate([14, 30, 8]);
      sussulta(t, sel2);
      detta();
    });
  };
  /* SI FA I FATTI SUOI (Luca, 30 dic 2026): le gocce partono solo se gli chiedi un giro, quella tesa solo se lo apri e lo chiudi a vuoto */
  let inGocce = false;
  /* guarda cosa hai davanti: una sezione alla volta, quando ti fermi */
  let miraT = 0;
  const mira = () => {
    clearTimeout(miraT);
    if (!inGocce || !document.querySelector(".gd:not(.su)")) return;
    miraT = setTimeout(() => {
      if (!visibile() || scena || aperto || document.querySelector(".sheet:not([hidden])")) return;
      const manca = 1500 - (Date.now() - inVolo);
      if (manca > 0) return void (miraT = setTimeout(mira, manca));
      const e = [...document.querySelectorAll(".gd:not(.su)")].find(e => {
        /* la frase e il punto da colpire devono vedersi tutti e due */
        const r = e.getBoundingClientRect(),
          t = e.nextElementSibling.getBoundingClientRect();
        return e.offsetHeight && r.top > 60 && t.top + Math.min(t.height / 2, 150) < innerHeight - 76;
      });
      if (!e) return;
      spara(
        e,
        GOCCE.find(g => g[0] === e.dataset.g)
      );
      mira();
    }, 260);
  };
  addEventListener("scroll", mira, { passive: true, capture: true });
  /* ---------- la goccia tesa (Luca, 30 dic 2026: "quando uno non capisce, fagli vedere qualcos'altro che piace a lui", "non essere didascalico, basta l'immagine della goccia che sta per andare sul punto") ----------
     Chi apre e chiude Droppino a vuoto è perso (dal 30 dic 2026 scorrere non conta più: non deve disturbare). Allora lui smette di spiegare: una goccia resta sospesa sopra una copertina, tesa.
     La tocchi: cade, schizza e il pezzo si apre. Niente scritte. Se scorri o tocchi altrove torna da lui. Una alla volta, mai se è spento, mai dove c'è un player. */
  let tesa = null,
    tesaQ = 0,
    ignorate = 0,
    segni = [];
  const giaTese = new Set();
  const segna = n => {
    const ora = Date.now();
    segni = segni.filter(x => ora - x[0] < 14e3);
    if (n) segni.push([ora, n]);
    return segni.reduce((t, x) => t + x[1], 0) >= 3;
  };
  const candidata = () => {
    const io = chiSei();
    return [...document.querySelectorAll("a[data-id]")]
      .map(a => {
        const v = X.byId(a.dataset.id),
          m = v && a.querySelector("img");
        if (!m || gc.contains(a) || giaTese.has(v[0]) || /suicid/i.test(v[1])) return null;
        const b = m.getBoundingClientRect();
        if (b.width < 100 || b.top < 90 || b.bottom > innerHeight - 90 || b.left < 0 || b.right > innerWidth) return null;
        const su = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2);
        return su && a.contains(su) ? { a, m, v, p: punti(v, { art: [], no: [] }, io) } : null;
      })
      .filter(Boolean)
      .sort((x, y) => y.p - x.p)[0];
  };
  const tendi = () => {
    if (tesa || !visibile() || scena || aperto || ignorate > 1 || Date.now() - tesaQ < 4e4 || Date.now() - inVolo < 1500) return;
    if (document.querySelector(".sheet:not([hidden])")) return;
    const t = candidata();
    if (!t) return;
    segni = [];
    tesaQ = Date.now();
    inVolo = tesaQ + 12e3; /* e intanto le spiegazioni tacciono */
    giaTese.add(t.v[0]);
    detti.add(t.v[0]);
    const c = document.createElement("canvas"),
      x = c.getContext("2d"),
      b = document.createElement("button"),
      D = Math.min(2, devicePixelRatio || 1),
      W = innerWidth,
      H = innerHeight,
      T0 = performance.now(),
      sy0 = scrollY,
      da = btn.getBoundingClientRect(),
      x0 = da.left + da.width / 2,
      y0 = da.top + 6,
      P = [],
      /* ogni schizzo ha i suoi bracci */ B = Array.from({ length: 10 }, (_, i) => [
        ((i + Math.random() * 0.85) / 10) * 6.283,
        0.15 + Math.random() ** 1.5 * 1.05,
        0.1 + Math.random() * 0.13
      ]);
    if (!x) return;
    c.className = "gd-tela";
    c.width = W * D;
    c.height = H * D;
    b.type = "button";
    b.className = "gd-tesa";
    b.setAttribute("aria-label", `Per te: ${t.v[1]}, ${t.v[2]}`);
    document.body.append(c, b);
    let fase = "sospesa",
      dal = T0,
      ult = T0,
      hx = x0,
      hy = y0;
    const cambiaF = f => {
      fase = f;
      dal = performance.now();
    };
    const togli = () => {
      c.remove();
      b.remove();
      tesa = null;
    };
    const lascia = (subito = 0) => {
      if (subito) return togli();
      if (fase !== "sospesa") return;
      b.remove();
      ignorate++;
      cambiaF("torna");
    };
    b.addEventListener("click", () => {
      if (fase !== "sospesa") return;
      ignorate = 0;
      b.remove();
      cambiaF("cade");
    });
    tesa = { lascia, b };
    const goccia = (X_, Y, R, al, la = 1, an = 0) => {
      /* al = quanto è tirata in su, la = quanto è larga */
      x.save();
      x.translate(X_, Y);
      x.rotate(an);
      x.scale(la, 1);
      x.fillStyle = VERDE;
      x.beginPath();
      x.moveTo(0, -R * 1.5 * al);
      x.bezierCurveTo(R * 0.2, -R * 0.95 * al, R, -R * 0.5, R, R * 0.12);
      x.arc(0, R * 0.12, R, 0, Math.PI);
      x.bezierCurveTo(-R, -R * 0.5, -R * 0.2, -R * 0.95 * al, 0, -R * 1.5 * al);
      x.fill();
      x.fillStyle = "#ffffffd0";
      x.beginPath();
      x.ellipse(-R * 0.38, -R * 0.02, R * 0.17, R * 0.32, 0.45, 0, 7);
      x.fill();
      x.restore();
    };
    const giro = ora => {
      if (!tesa || tesa.b !== b) return;
      if (!visibile() && fase !== "schizza") return togli();
      const dt = Math.min(34, ora - ult) / 1000,
        w = (ora - dal) / 1000,
        r = t.m.getBoundingClientRect(),
        mx = r.left + r.width / 2,
        /* tutto dentro la copertina: le scritte intorno restano libere */ my = r.top + r.height * 0.8,
        R = Math.min(26, r.height * 0.18),
        su = r.top + R * 1.75;
      ult = ora;
      x.setTransform(D, 0, 0, D, 0, 0);
      x.clearRect(0, 0, W, H);
      x.globalAlpha = 1;
      if (fase === "sospesa") {
        const arr = Math.min(1, (ora - T0) / 560),
          e = 1 - (1 - arr) ** 3,
          cy = Math.max(40, Math.min(su, y0) - 110),
          q = (Math.max(0, (ora - T0) / 1000 - 0.56) % 1.5) / 1.5,
          /* si carica: sale, trema, quasi cade, ci ripensa */ car = q < 0.62 ? (q / 0.62) ** 1.7 : 1 - (q - 0.62) / 0.38,
          giu = q > 0.62 ? Math.sin(((q - 0.62) / 0.38) * Math.PI) : 0,
          tr = fermo ? 0 : car > 0.55 && q < 0.62 ? Math.sin(ora / 17) * (car - 0.55) * 4 : 0,
          m = fermo ? 0 : 1;
        hx = arr < 1 && m ? (1 - e) ** 2 * x0 + 2 * e * (1 - e) * mx + e * e * mx : mx + tr;
        hy = arr < 1 && m ? (1 - e) ** 2 * y0 + 2 * e * (1 - e) * cy + e * e * su : su - car * R * 0.25 * m + giu * R * 0.8 * m;
        if (arr === 1 || !m) {
          /* il punto dove cadrà si stringe mentre lei si tende */
          x.strokeStyle = VERDE;
          x.lineWidth = 2.5;
          x.globalAlpha = 0.35 + 0.65 * car;
          x.beginPath();
          x.ellipse(mx, my, R * (1.9 - car * 1.1), R * (0.62 - car * 0.36), 0, 0, 7);
          x.stroke();
          x.globalAlpha = 1;
        }
        goccia(hx, hy, R, 1 + car * 0.22 * m + giu * 0.3 * m, 1 - car * 0.13 * m);
        b.style.transform = `translate(${mx - 48}px,${r.top}px)`;
        b.style.height = r.height + "px";
        if (Math.abs(scrollY - sy0) > 90 || r.top < 60 || w > 9 || r.width < 1) lascia();
      } else if (fase === "torna") {
        const e = Math.min(1, w / 0.38);
        goccia(hx + (x0 - hx) * e * e, hy + (y0 - hy) * e * e, R * (1 - e * 0.75), 1.3, 1, Math.atan2(y0 - hy, x0 - hx) - Math.PI / 2);
        if (e === 1) return togli();
      } else if (fase === "cade") {
        const e = Math.min(1, w / 0.15);
        goccia(mx, hy + (my - hy) * e * e, R, 1.6 + e, 0.82);
        if (e === 1) {
          navigator.vibrate && navigator.vibrate([14, 30, 8]);
          umore("felice", 1500);
          !fermo && sussulta(t.a, "img");
          for (let k = 0; k < 26; k++) {
            const a = -Math.PI * Math.random(),
              f = 150 + Math.random() * 330;
            P.push([mx, my, Math.cos(a) * f, Math.sin(a) * f, 2 + Math.random() ** 2 * 9, 0]);
          }
          cambiaF("schizza");
        }
      } else {
        const e = Math.min(1, w / 0.2),
          g = 1 + 2.4 * (e - 1) ** 3 + 1.4 * (e - 1) ** 2,
          S = Math.min(r.height * 0.42, 80) * g,
          cy = r.top + r.height * 0.52;
        x.fillStyle = VERDE;
        /* macchia di vernice: un cuore storto e bracci che si assottigliano, coi pezzi staccati in punta */
        x.beginPath();
        for (let k = 0; k < 150; k++) {
          const a = (k / 150) * 6.2832;
          let q = 0.68 + 0.05 * Math.sin(a * 3 + B[0][0] * 9) + 0.04 * Math.sin(a * 5 + B[1][0] * 7);
          B.forEach(([b_, l, d]) => {
            const f = Math.atan2(Math.sin(a - b_), Math.cos(a - b_)) / d;
            q += l * 0.55 * Math.exp(-f * f * 1.6);
          });
          x.lineTo(mx + Math.cos(a) * S * q, cy + Math.sin(a) * S * q);
        }
        x.fill();
        B.forEach(([a, l, d], i) => {
          if (i % 2 || l < 0.3) return;
          const q = S * (0.84 + l * 0.62);
          x.beginPath();
          x.arc(mx + Math.cos(a) * q, cy + Math.sin(a) * q, S * d * 0.55, 0, 7);
          x.fill();
        });
        x.fillStyle = "#ffffff90";
        x.beginPath();
        x.ellipse(mx - S * 0.28, cy - S * 0.36, S * 0.24, S * 0.11, -0.6, 0, 7);
        x.fill();
        P.forEach(p => {
          p[3] += 1150 * dt;
          p[0] += p[2] * dt;
          p[1] += p[3] * dt;
          p[5] += dt;
          const k = Math.min(1, Math.max(0, 1 - p[5] / 0.7) * 1.8);
          x.fillStyle = VERDE;
          x.globalAlpha = 1;
          x.beginPath();
          x.arc(p[0], p[1], p[4] * k, 0, 7);
          x.fill();
        });
        /* prima si toglie la tela, poi si apre il video: sopra al player non passa niente */
        if (w > 0.5) {
          togli();
          return t.a.click();
        }
      }
      requestAnimationFrame(giro);
    };
    if (!fermo) salta();
    requestAnimationFrame(giro);
  };
  /* Un tocco su un video vuol dire che ha trovato */
  document.addEventListener(
    "pointerdown",
    e => {
      if (e.target.closest("a[data-id]")) segni = [];
      if (tesa && !tesa.b.contains(e.target)) tesa.lascia();
    },
    true
  );
  const semina = () => {
    if (!acceso || !inGocce) return;
    riempi();
    const P = prese();
    GOCCE.forEach(G => {
      if (P.includes(G[0]) || document.querySelector(`.gd[data-g="${G[0]}"]`)) return;
      const t = document.querySelector(G[1]);
      if (!t || t.hidden) return;
      const e = document.createElement("div");
      e.className = "gd";
      e.dataset.g = G[0];
      e.style.setProperty("--g", G[4]);
      e.innerHTML = `<b>${esc(G[2])}</b><span>${esc(G[3])}</span>`;
      t.before(e);
    });
    mira();
  };
  const viaGocce = () => {
    clearTimeout(miraT);
    tesa && tesa.lascia(1);
    document.querySelectorAll(".gd,.gd-tela").forEach(e => e.remove());
  };
  const giroGocce = () => {
    M.go = [];
    M.gs = 0;
    salva();
    viaGocce();
    inGocce = true;
    cambia("#home");
    semina();
    parla({ t: "Adesso il resto. Tu scorri, io ti indico le cose che contano.", u: "felice", min: 1, b: [["Vai", () => (chiudi(), prima())]] });
  };
  const prima = () => {
    const n = [...document.querySelectorAll(".gd:not(.su)")].find(e => e.offsetHeight);
    if (!n) return;
    scrollTo({ top: n.getBoundingClientRect().top + scrollY - 100, behavior: fermo ? "auto" : "smooth" });
    mira();
  };

  /* ---------- si accende solo col tasto in Home (Luca: "non fallo partire in automatico"), resta finché l'app è aperta ---------- */
  const QUI = {
    "#gold": ["Ogni carta è una volta che avevi ragione. Vuoi la prossima?", [["Come si vincono?", "cosa sono le gold drop"]]],
    "#diary": [
      "Questo sei tu. Vuoi vedere come funziona?",
      [
        ["Gli artisti preferiti", "artisti preferiti"],
        ["Le Gold Drop", "cosa sono le gold drop", 1]
      ]
    ],
    "#s-settimana": ["Sono tanti. Te ne scelgo pochi?", [["Quelli per me", "usciti questa settimana per me"]]],
    "#s-mese": [
      "Sono tanti. Te ne scelgo pochi?",
      [
        ["Quelli per me", "usciti questo mese per me"],
        ["Rap del mese", "rap di questo mese", 1]
      ]
    ],
    "#s-punk": [
      "Due strade. Pogare o piangere?",
      [
        ["Pogare", "punk da pogare"],
        ["Piangere", "punk triste", 1]
      ]
    ],
    "#produttori": ["Senza di loro, solo gente che parla. Scegline uno e ascolta i suoi pezzi.", []],
    "#registi": ["Dietro ogni grande video c'è qualcuno. Dimmi un artista, ti dico chi lo gira.", []],
    "#s-mv": [
      "Un anno intero. Dimmi cosa senti, e lo trovo.",
      [
        ["Consigliami un pezzo", "consigliami un pezzo"],
        ["Poche views", "poche views", 1]
      ]
    ]
  };
  addEventListener("hashchange", () => {
    if (!acceso) return;
    look("");
    tesa && tesa.lascia(1);
    semina();
    if (inGiro) {
      inGiro = false;
      return;
    }
    if (aperto && !q("#gcf.min") && !q("#gcq")?.value) chiudi();
  });
  const SS = "jerks-gc-on",
    tasto = document.getElementById("gcon");
  const stato = on => {
    acceso = on;
    gc.classList.toggle("su", on);
    on || ((inGocce = false), viaGocce());
    try {
      on ? sessionStorage.setItem(SS, "1") : sessionStorage.removeItem(SS);
    } catch (_) {}
    if (!tasto) return;
    tasto.classList.toggle("su", on);
    tasto.querySelector("b").textContent = on ? "Sono con te" : "Hai bisogno di aiuto?";
    tasto.querySelector(".gn-p").textContent = on ? "Spegni" : "Attiva";
    tasto.setAttribute("aria-label", on ? "Spegni l'assistente della musica" : "Assistente della musica");
  };
  /* il palco dell'entrata e dell'uscita: buio, scritta grande, pozza, goccia e lui in grande */
  let scena = null;
  const VOLA = "cubic-bezier(.5,0,.3,1)";
  const palco = t => {
    const o = document.createElement("div");
    scena = o;
    o.id = "gcs";
    o.setAttribute("aria-hidden", "true");
    o.innerHTML = `<div class="gs-b"></div><div class="gs-t"${t.includes("|") ? ' data-r style="--su:.86"' : ""}>${t.split("|").map((r, k) => `<span style="--n:${r.length}">${[...r].map((l, i) => `<i style="--i:${i / 2 + k * 2.5}">${l === " " ? "&nbsp;" : l}</i>`).join("")}</span>`).join("")}</div><div class="gs-p"><i></i><i></i><i></i></div><svg class="gs-g" viewBox="0 0 24 24"><path d="M12 1.800c3.600 4.600 7.400 8.600 7.400 13a7.400 7.400 0 0 1-14.800 0c0-4.400 3.800-8.400 7.400-13z" fill="#21e27c"/></svg><div class="gs-m"><div class="gs-f"><img src="${tasto?.querySelector("img")?.src || "goccia/felpa-verde.webp?v=" + VV}" alt=""><svg viewBox="0 0 460 552"><g transform="translate(186 280) scale(-1 1)"><path/></g><g transform="translate(273 280)"><path/></g></svg></div></div>`;
    document.body.appendChild(o);
    const O = [...o.querySelectorAll(".gs-f path")],
      T = [];
    return {
      o,
      f: o.querySelector(".gs-f"),
      occhi: u => O.forEach(e => e.setAttribute("d", OC[u])),
      fra: (ms, f) => T.push(setTimeout(f, ms)),
      via: () => {
        T.forEach(clearTimeout);
        o.remove();
        scena = null;
        gc.style.visibility = "";
      }
    };
  };
  /* La scena di liquido (goccia-liquido.js). Se il telefono non ce la fa, o ci mette troppo, resta quella semplice: poi(si o no) */
  const liquido = (o, scritta, esce, poi) => {
    if (!window.DRPL) return poi(false);
    let deciso = false,
      ferma = null;
    const d = f => {
      if (deciso) return f && f();
      deciso = true;
      ferma = f;
      o.classList.toggle("liq", !!f);
      if (o.isConnected) poi(!!f);
    };
    o.classList.add("liq");
    setTimeout(d, 900);
    DRPL.avvia(o, o.querySelector(".gs-f img").src, scritta, OC, esce).then(d, () => d());
    new MutationObserver((_, m) => {
      if (o.isConnected) return;
      m.disconnect();
      ferma && ferma();
    }).observe(document.body, { childList: true });
  };
  /* da dove sta in grande a dove sta nella barra */
  const versoBarra = f => {
    const a = f.getBoundingClientRect(),
      b = q("img.gc-s").getBoundingClientRect();
    return `translate(${b.left + b.width / 2 - a.left - a.width / 2}px,${b.top + b.height / 2 - a.top - a.height / 2}px) scale(${b.width / a.width})`;
  };
  /* Uscita di scena: salta dalla barra al centro, saluta, si tuffa nella pozza, la pozza torna goccia e vola via. Un tocco la salta. */
  const ADDIO = "HASTA|LA VISTA"; /* Luca, 30 dic 2026: "quando lo spegne dice hasta la vista" */
  const congeda = () => {
    if (scena || !acceso) return;
    chiudi();
    umore("");
    if (fermo || !btn.animate) return stato(false);
    navigator.vibrate && navigator.vibrate(8);
    const { o, f, occhi, fra, via } = palco(ADDIO);
    let finita = false;
    const fine_ = () => {
      if (finita) return;
      finita = true;
      via();
      stato(false);
    };
    o.classList.add("esce");
    occhi("");
    const da = versoBarra(f);
    gc.style.visibility = "hidden";
    f.animate(
      [{ transform: da }, { transform: "translateY(-30px) scale(1.03)", offset: 0.8, easing: "ease-in-out" }, { transform: "none" }],
      { duration: 620, easing: VOLA }
    );
    liquido(o, ADDIO, true, si => {
      if (si) {
        o.classList.add("arriva");
        fra(640, () => o.classList.add("la"));
        const R = DRPL.RESTA * 1000;
        fra(2060 + R, () => navigator.vibrate && navigator.vibrate([12, 40, 22]));
        fra(2560 + R, () => o.classList.add("vuoto"));
        fra(2800 + R, fine_);
        return;
      }
      fra(630, () => o.classList.add("qui"));
      fra(760, () => occhi("felice"));
      fra(1930, () => occhi("dorme"));
      fra(2050, () => {
        f.animate(
          [
            { transform: "none" },
            { transform: "translateY(-5%) scale(.97,1.04)", offset: 0.32, easing: "cubic-bezier(.6,0,.9,.5)" },
            { transform: "translateY(108%) scale(.88,1.1)" }
          ],
          { duration: 560, easing: "ease-out", fill: "forwards" }
        );
      });
      fra(2510, () => {
        navigator.vibrate && navigator.vibrate([12, 40, 22]);
        o.classList.add("tuffo");
      });
      fra(3270, fine_);
      fra(4750, fine_);
    });
    o.addEventListener("pointerdown", e => {
      e.preventDefault();
      fine_();
    });
  };
  const saluta = () => {
    M.ok = M.pr = 1;
    salva();
    sveglia();
    parla({ t: scegli(["Bentornato su DRP. Da dove partiamo?", "Una domanda sola. Come stai oggi?"]), u: "felice", b: BASE() });
  };
  /* La prima volta non si siede nella barra: ti porta nel DROP e te lo spiega (Luca, 31 dic 2026). Una volta sola, anche a chi lo usava già; poi basta chiedergli "fammi fare un giro".
     La scena è quella dell'altra, in verde: torna liquido, allaga lo schermo e dentro si apre il DROP. */
  const spiega = passo => {
    chiudi();
    viaGocce();
    inGocce = false;
    M.ok = M.pr = M.gd = 1;
    salva();
    if (!acceso) stato(true);
    return window.DRPGIRO(passo);
  };
  const portami = () => {
    if (!window.DRPL || !DRPL.TUFFO) return spiega();
    const o = document.createElement("div"),
      T = [],
      fra = (s, f) => T.push(setTimeout(f, s * 1e3)),
      v = k => navigator.vibrate && navigator.vibrate(k);
    let ferma = null,
      andata = false,
      chiusa = false;
    scena = o;
    o.id = "dgsc";
    o.setAttribute("aria-hidden", "true");
    const passa = () => andata || ((andata = true), spiega());
    const via = () => {
      if (chiusa) return;
      chiusa = true;
      T.forEach(clearTimeout);
      passa();
      ferma && ferma();
      o.remove();
      scena = null;
    };
    document.body.appendChild(o);
    o.addEventListener("click", via);
    /* se il telefono non ce la fa o ci mette troppo, si entra e basta */
    const tardi = setTimeout(via, 1200);
    DRPL.avvia(o, "goccia/felpa-verde.webp?v=" + VV, "", OC, false, "lui").then(
      f => {
        clearTimeout(tardi);
        if (chiusa) return f && f();
        if (!f) return via();
        ferma = f;
        o.classList.add("via");
        fra(0.47, () => v([22, 40, 12]));
        fra(2.08, () => v(14));
        fra(3.7, () => v([10, 30, 30]));
        fra(DRPL.VARCO, passa);
        fra(DRPL.FINE, via);
      },
      () => {
        clearTimeout(tardi);
        via();
      }
    );
  };
  /* Entrata in scena: la goccia cade, si apre una pozza, dalla pozza esce lui, apre gli occhi e va a sedersi nella barra. Un tocco la salta. */
  const entra = () => {
    if (scena || acceso) return;
    navigator.vibrate && navigator.vibrate(8);
    look("");
    if (!M.gd) return fermo ? void spiega() : portami();
    if (fermo || !Element.prototype.animate) {
      stato(true);
      return saluta();
    }
    const { o, f, occhi, fra, via: togli } = palco("");
    occhi("dorme");
    let finita = false;
    const via = () => {
      if (finita) return;
      finita = true;
      togli();
      stato(true);
      schizzi();
      salta();
      saluta();
    };
    const vola = () => {
      if (o.classList.contains("va") || finita) return;
      stato(true);
      gc.style.visibility = "hidden";
      const a = versoBarra(f);
      o.classList.add("va");
      f.animate([{ transform: "none" }, { transform: "translateY(-26px) scale(1.04,.98)", offset: 0.22, easing: VOLA }, { transform: a }], {
        duration: 620,
        easing: "ease-out",
        fill: "forwards"
      }).onfinish = via;
    };
    liquido(o, "", false, si => {
      const botto = () => navigator.vibrate && navigator.vibrate([22, 40, 12]);
      if (si) {
        fra(470, botto);
        fra(2080, () => navigator.vibrate && navigator.vibrate(14));
        fra(3380, () => {
          occhi("");
          vola();
        });
        fra(5200, via);
        return;
      }
      fra(470, () => {
        o.classList.add("ton");
        botto();
      });
      fra(1450, () => {
        occhi("");
        o.classList.add("apre");
      });
      fra(1880, () => occhi("felice"));
      fra(2420, () => occhi(""));
      fra(2560, vola);
      /* se la pagina resta indietro, entra lo stesso */
      fra(4200, via);
    });
    o.addEventListener("pointerdown", e => {
      e.preventDefault();
      via();
    });
  };
  tasto?.addEventListener("click", () => (acceso ? congeda() : entra()));
  const apri = () => {
    sveglia();
    look("");
    const h = QUI[location.hash],
      tutte = !M.gf && prese().length === GOCCE.length;
    if (tutte) {
      M.gf = 1;
      salva();
    }
    parla({
      t: tutte ? "Le hai viste tutte. Una sola idea: la musica si guarda. Adesso tocca a te." : h ? h[0] : scegli(["Un artista. Un titolo. Un umore. Basta uno.", "Dimmi come stai. Al resto penso io.", "Cosa vuoi vedere?"]),
      u: "felice",
      b: h ? h[1] : BASE()
    });
    if (matchMedia("(hover:hover) and (pointer:fine)").matches) q("#gcq").focus();
  };
  btn.addEventListener("click", () => {
    navigator.vibrate && navigator.vibrate(8);
    aperto ? (chiudi(), segna(1.5) && setTimeout(tendi, 500)) : apri();
  });
  document.addEventListener("pointerdown", e => {
    if (aperto && !gc.contains(e.target) && !e.target.closest(".modal,#gcs")) chiudi();
  });
  /* se scorri la pagina il fumetto si toglie di mezzo */
  addEventListener(
    "wheel",
    e => {
      if (aperto && !gc.contains(e.target) && !q("#gcq")?.value) chiudi();
    },
    { passive: true }
  );
  addEventListener("keydown", e => {
    if (e.key === "Escape" && aperto && visibile()) {
      chiudi();
      btn.focus();
    }
  });
  look("");
  try {
    if (sessionStorage.getItem(SS)) stato(true);
  } catch (_) {}
  /* "DRP consiglia" a fine video: un pezzo vicino a quello appena visto, sui gusti di chi guarda. no(id) = da saltare */
  const dopo = (id, no) => {
    const v = X.byId(id);
    if (!v) return null;
    const io = chiSei(),
      A = nomiDi(v)
        .map(k => NOMI().get(k))
        .filter(Boolean),
      c = F => cerne(F, io).find(x => !no(x[0]) && !/suicid/i.test(x[1])),
      S = { art: A, sim: 1, no: [] };
    return (/^(Pop-Punk|Indietano)$/.test(v[10]) && c({ ...S, gen: v[10] })) || c(S) || c({ art: [], no: [] }) || null;
  };
  window.zapGoccia = {
    dopo,
    resto: giroGocce /* dopo il giro del DROP (giro.js), le altre sezioni */,
    umori: a => umA[nz(a)] || "" /* per il DROP su misura (gusti.js) */,
    nuovo: () => {
      CT = null;
      detti.clear();
      coda = [];
    },
    rispondi,
    parla,
    umore,
    look,
    chiudi,
    entra,
    congeda
  };
  /* tasto toccato prima che arrivasse questo file */
  if (window.DRPA) {
    window.DRPA = 0;
    entra();
  }
})();
