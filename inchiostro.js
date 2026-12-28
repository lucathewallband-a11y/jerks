/* Inchiostro: le animazioni di Drop Magazine (Luca, 29 dic 2026: "là entri in un altro mondo"). La goccia che cade e allaga lo schermo entrando nel Magazine, il cerchio di colore che apre gli articoli, e le entrate di Ultimo, Olly e 22simba, solo loro, per tutto il primo anno (Luca). Un tocco salta. Con "riduci movimento" non parte niente. Lo carica app.js, che lo usa come window.DRPI. */
window.DRPI = (() => {
  const INK = "#0b0a0c",
    VERDE = "#21e27c",
    FINO = Date.UTC(2027, 11, 29),
    SOLI = { ultimo: 1, olly: 1, "22simba": 1 };
  const fermo = () => matchMedia("(prefers-reduced-motion:reduce)").matches,
    chi = r => {
      const k = String(r.artista).toLowerCase().trim();
      return SOLI[k] && Date.now() < FINO ? k : "";
    },
    seme = s => () => (s = (s * 16807) % 2147483647) / 2147483647,
    fuori = q => 1 - Math.pow(1 - q, 3),
    dolce = q => (q < 0.5 ? 4 * q * q * q : 1 - Math.pow(-2 * q + 2, 3) / 2),
    tra = (q, a, b) => Math.max(0, Math.min(1, (q - a) / (b - a)));
  let corsa = null;
  /* Un velo su tutto lo schermo, con la sua tela. vivo() dice se si è ancora lì. */
  const velo = vivo => {
    const v = document.createElement("div"),
      c = document.createElement("canvas"),
      k = Math.min(2, devicePixelRatio || 1),
      W = innerWidth,
      H = innerHeight,
      K = c.getContext("2d"),
      io = { v, W, H, K, via: 0 };
    v.className = "mgvelo";
    c.width = W * k;
    c.height = H * k;
    K.scale(k, k);
    v.append(c);
    document.body.append(v);
    document.body.classList.add("mgin");
    v.onclick = () => (io.via = 1);
    io.giro = (ms, f) =>
      new Promise(z => {
        const t0 = performance.now(),
          g = () => {
            if (!vivo()) io.via = 1;
            const q = io.via ? 1 : Math.min(1, (performance.now() - t0) / ms);
            f(q, (q * ms) / 1000);
            q < 1 ? requestAnimationFrame(g) : z();
          };
        g();
      });
    io.fine = () => {
      v.remove();
      document.body.classList.remove("mgin");
    };
    return io;
  };
  const macchia = (K, x, y, r, t) => {
    K.beginPath();
    for (let i = 0; i <= 90; i++) {
      const a = (i / 90) * Math.PI * 2,
        R = r * (1 + 0.1 * Math.sin(a * 5 + t * 5) + 0.07 * Math.sin(a * 9 - t * 7) + 0.05 * Math.sin(a * 3 + t * 3));
      K.lineTo(x + Math.cos(a) * R, y + Math.sin(a) * R);
    }
    K.fill();
  };
  /* Un buco nella tela che si allarga: sotto c'è già la pagina */
  const buco = (o, x, y) => {
    const L = Math.hypot(o.W, o.H) * 1.25;
    return o.giro(560, (q, t) => {
      o.K.globalCompositeOperation = "destination-out";
      o.K.fillStyle = "#000";
      macchia(o.K, x, y, 1 + Math.pow(q, 2.4) * L, t * 2);
      o.K.globalCompositeOperation = "source-over";
    });
  };
  /* Il carattere di DRP, stretto come nei titoli. Safari non sa stringerlo sulla tela: lì si schiaccia un filo. Mai più largo dello schermo */
  const largo = (K, s, px) => {
      K.font = `900 ${px}px Archivo`;
      const c = "fontStretch" in K;
      if (c) K.fontStretch = "condensed";
      return [K.measureText(s).width, c ? 1 : 0.84];
    },
    nome = (K, s, x, y, px, col) => {
      const [, k] = largo(K, s, px);
      K.save();
      K.translate(x, y);
      K.scale(k, 1);
      K.textAlign = "center";
      K.textBaseline = "middle";
      K.fillStyle = col;
      K.fillText(s, 0, 0);
      K.restore();
    },
    misura = (K, s, W, m) => {
      const [w, k] = largo(K, s, 100);
      return Math.min(m, (W * 0.84 * 100) / (w * k));
    };
  const immagine = async s => {
    const g = new Image();
    g.src = s;
    await g.decode().catch(() => {});
    return g;
  };
  const goccia = immagine("goccia/goccia-3d.webp");

  /* Entrata nel Magazine. P = la pagina, tinta = colore della prima copertina, vivo() = si è ancora qui */
  const entra = async (P, tinta, vivo) => {
    if (fermo()) return;
    P.classList.add("mgbuio");
    const o = velo(vivo),
      { K, W, H } = o,
      X = W / 2,
      Y = H * 0.6,
      S = seme(9),
      Z = [...Array(26)].map(() => ({ a: -Math.PI * (0.12 + 0.76 * S()), v: 260 + S() * 620, r: 3 + S() * 11 })),
      lungo = Math.hypot(W, H);
    try {
      const g = await Promise.race([goccia, new Promise(z => setTimeout(z, 500))]);
      await o.giro(680, q => {
        K.clearRect(0, 0, W, H);
        K.fillStyle = `rgba(8,8,9,${Math.min(1, q * 2.6)})`;
        K.fillRect(0, 0, W, H);
        const y = -160 + (Y + 160) * q * q * q,
          s = 1 + q * q * 0.5;
        K.save();
        K.translate(X, y);
        K.scale(1 / Math.sqrt(s), s);
        if (g && g.naturalWidth) K.drawImage(g, -46, -88, 92, 110);
        K.restore();
      });
      P.classList.remove("mgbuio");
      P.classList.add("mgvuoto");
      P.style.background = VERDE;
      const M = P.querySelector(".mgm"),
        F = [...M.querySelectorAll("span")];
      F.forEach(e => (e.style.opacity = 0));
      await o.giro(880, (q, t) => {
        K.clearRect(0, 0, W, H);
        K.fillStyle = "#080809";
        K.fillRect(0, 0, W, H);
        K.fillStyle = VERDE;
        macchia(K, X, Y, fuori(Math.min(1, q * 1.25)) * 70 + Math.pow(q, 3.2) * lungo * 1.15, q * 2.4);
        for (const p of Z) {
          K.beginPath();
          K.ellipse(X + Math.cos(p.a) * p.v * t, Y + Math.sin(p.a) * p.v * t + 900 * t * t, p.r, p.r * 1.35, p.a, 0, 7);
          K.fill();
        }
      });
      K.clearRect(0, 0, W, H);
      /* La testata si scrive a inchiostro in mezzo allo schermo, poi sale al suo posto */
      const b = M.getBoundingClientRect(),
        sposta = `translateY(${H * 0.44 - b.top - b.height / 2}px) scale(1.16)`;
      const A = [M.animate([{ transform: sposta }, { transform: sposta }], { duration: 1, fill: "both" })];
      F.forEach((e, i) => {
        e.style.opacity = "";
        A.push(
          e.animate(
            [
              { opacity: 0, filter: "blur(9px)", transform: "scale(1.5)" },
              { opacity: 1, filter: "blur(2.5px)", transform: "scale(1.12)", offset: 0.45 },
              { opacity: 1, filter: "blur(0)", transform: "none" }
            ],
            { duration: 600, delay: i * 38, fill: "backwards", easing: "cubic-bezier(.2,.8,.2,1)" }
          )
        );
      });
      await o.giro(1180, () => {});
      A.shift().cancel();
      if (!o.via) M.animate([{ transform: sposta }, { transform: "none" }], { duration: 700, easing: "cubic-bezier(.7,0,.15,1)" });
      await o.giro(480, q => {
        const z = -30 + 160 * dolce(q);
        P.style.background = `linear-gradient(100deg,${tinta} ${z}%,${VERDE} ${z}%)`;
      });
      if (o.via) A.forEach(a => a.cancel());
    } finally {
      P.classList.remove("mgbuio", "mgvuoto");
      P.style.background = "";
      o.fine();
    }
    if (o.via || !vivo()) return;
    P.querySelectorAll(".mgs.qui,.mgs.lato").forEach((e, i) =>
      e.firstChild.animate(
        [
          { transform: "translateY(420px) scale(.6,1.3)", opacity: 0 },
          { transform: "translateY(-16px) scale(1.05,.95)", opacity: 1, offset: 0.6 },
          { transform: "none", opacity: 1 }
        ],
        { duration: 850, delay: i * 90, fill: "backwards", easing: "cubic-bezier(.2,.8,.2,1)" }
      )
    );
    P.querySelectorAll(".mgsc,.mgle,.mgln").forEach((e, i) =>
      e.animate(
        [
          { opacity: 0, filter: "blur(8px)" },
          { opacity: 1, filter: "blur(0)" }
        ],
        {
          duration: 600,
          delay: 260 + i * 60,
          fill: "backwards"
        }
      )
    );
  };

  /* L'albero di 22simba ("Le radici, prima dei rami"): rami da (x,y), ognuno nasce quando finisce il suo */
  const albero = (x, y, a, l, n, S, giu, t = 0, w = 1, L = []) => {
    const x2 = x + Math.cos(a) * l,
      y2 = y + Math.sin(a) * l,
      f = (S() - 0.5) * l * 0.5;
    L.push({ x, y, x2, y2, cx: (x + x2) / 2 - Math.sin(a) * f, cy: (y + y2) / 2 + Math.cos(a) * f, t, w, n });
    if (n > 0) {
      const k = n > 4 || S() > 0.35 ? 2 : 3;
      for (let i = 0; i < k; i++) {
        const b = a + ((i / (k - 1)) * 2 - 1) * (0.34 + S() * 0.34) + (S() - 0.5) * 0.24;
        /* le radici si allargano, i rami tirano su */
        albero(x2, y2, b + (giu ? 0 : (-Math.PI / 2 - b) * 0.08), l * (0.7 + S() * 0.16), n - 1, S, giu, t + 1, w * 0.68, L);
      }
    }
    return L;
  };
  const rami = (K, L, q, w, n) => {
    K.lineCap = "round";
    K.strokeStyle = INK;
    for (const s of L) {
      const p = Math.max(0, Math.min(1, q * (n + 1) - s.t));
      if (!p) continue;
      const u = fuori(p),
        ax = s.x + (s.cx - s.x) * u,
        ay = s.y + (s.cy - s.y) * u,
        bx = s.cx + (s.x2 - s.cx) * u,
        by = s.cy + (s.y2 - s.cy) * u;
      K.lineWidth = Math.max(0.8, w * s.w);
      K.beginPath();
      K.moveTo(s.x, s.y);
      K.quadraticCurveTo(ax, ay, ax + (bx - ax) * u, ay + (by - ay) * u);
      K.stroke();
    }
  };
  const onda = (K, W, H, y, h, l, t) => {
    K.beginPath();
    K.moveTo(-20, H + 40);
    for (let x = -20; x <= W + 20; x += 8) K.lineTo(x, y + Math.sin(x / l + t) * h + Math.sin(x / (l * 0.43) - t * 1.4) * h * 0.32);
    K.lineTo(W + 20, H + 40);
    K.closePath();
  };

  const SCENE = {
    /* Ultimo: è notte, si accendono le luci del prato una fila dopo l'altra, e le luci scrivono il suo nome */
    async ultimo(o, r) {
      const { K, W, H } = o,
        px = misura(K, r.artista, Math.min(W, 760), 210),
        S = seme(31),
        c = document.createElement("canvas"),
        D = c.getContext("2d", { willReadFrequently: true }),
        w = Math.round(Math.min(W, 760)),
        h = Math.round(px * 1.3);
      c.width = w;
      c.height = h;
      nome(D, r.artista, w / 2, h / 2, px, "#fff");
      const d = D.getImageData(0, 0, w, h).data,
        T = [],
        passo = Math.max(4, Math.round(px / 32));
      for (let y = 0; y < h; y += passo) for (let x = 0; x < w; x += passo) if (d[(y * w + x) * 4 + 3] > 130) T.push([x, y]);
      T.sort(() => S() - 0.5);
      const N = Math.max(T.length, 620),
        P = [...Array(N)].map((_, i) => {
          const z = Math.pow(S(), 1.7),
            m = T[i % T.length];
          return {
            x: W / 2 + (S() - 0.5) * W * (1.1 + z * 0.8),
            y: H * (0.44 + z * 0.6),
            r: 0.7 + z * 2.2,
            on: (1 - z) * 0.5 + S() * 0.2,
            f: S() * 6.3,
            X: m[0] + (W - w) / 2,
            Y: m[1] + H * 0.4 - h / 2,
            d: S() * 0.25
          };
        });
      await o.giro(2500, (q, t) => {
        K.fillStyle = "#070608";
        K.fillRect(0, 0, W, H);
        K.fillStyle = r.tinta;
        for (const p of P) {
          const a = tra(q, p.on * 0.42, p.on * 0.42 + 0.05),
            v = dolce(tra(q, 0.44 + p.d, 0.7 + p.d));
          if (!a) continue;
          const x = p.x + Math.sin(t * 2.6 + p.y / 60) * 7 * (1 - v),
            R = p.r + (1.75 - p.r) * v + (1 - a) * 2;
          K.globalAlpha = a * (0.62 + 0.38 * Math.sin(t * 5 + p.f));
          K.beginPath();
          K.arc(x + (p.X - x) * v, p.y + (p.Y - p.y) * v - Math.sin(v * Math.PI) * 40, R, 0, 7);
          K.fill();
        }
        K.globalAlpha = 1;
      });
      await o.giro(260, () => {});
      await buco(o, W / 2, H * 0.4);
    },
    /* Olly: il mare di Genova sale, il nome ci galleggia sopra, poi l'onda si porta via tutto */
    async olly(o, r) {
      const { K, W, H } = o,
        px = misura(K, r.artista, W * 0.86, 240),
        l = Math.max(56, W / 9);
      const mare = (y, t, h) => {
        for (const [i, a] of [
          [0, 0.22],
          [1, 0.45],
          [2, 1]
        ]) {
          K.fillStyle = INK;
          K.globalAlpha = a;
          onda(K, W, H, y + i * 26, h * (1 - i * 0.16), l * (1 - i * 0.14), t * (2.1 + i * 0.7) + i * 2);
          K.fill();
        }
        K.globalAlpha = 1;
      };
      await o.giro(2150, (q, t) => {
        K.fillStyle = r.tinta;
        K.fillRect(0, 0, W, H);
        const su = fuori(tra(q, 0, 0.42)),
          y = H + 60 - (H * 0.44 + 60) * su,
          x = W / 2,
          Y = y + Math.sin(x / l + t * 2.1) * 20;
        K.save();
        K.translate(x, Y - px * 0.24 + (1 - fuori(tra(q, 0.1, 0.5))) * 160);
        K.rotate(Math.cos(x / l + t * 2.1) * 0.13);
        nome(K, r.artista, 0, 0, px, INK);
        K.restore();
        mare(y, t, 20);
      });
      /* l'onda grande: copre, poi scende e sotto c'è l'articolo */
      await o.giro(480, (q, t) => mare(H * 0.56 - (H * 0.56 + 110) * dolce(q), 2.15 + t, 20 + 14 * q));
      await o.giro(760, (q, t) => {
        K.clearRect(0, 0, W, H);
        K.fillStyle = INK;
        onda(K, W, H, -60 + (H + 130) * dolce(q), 30, l, 5 + t * 3);
        K.fill();
      });
    },
    /* 22simba: prima le radici, poi i rami, poi le foglie a goccia */
    async "22simba"(o, r) {
      const { K, W, H } = o,
        S = seme(77),
        X = W / 2,
        Y = H * 0.62,
        l = Math.min(H * 0.105, W * 0.24),
        G = [-0.9, -0.35, 0.3, 0.85].flatMap(a => albero(X, Y, Math.PI / 2 + a, l * 0.62, 5, S, 1)),
        A = albero(X, Y, -Math.PI / 2, l * 1.25, 7, S),
        V = A.filter(s => s.n < 2 && S() > 0.35).map(s => ({ x: s.x2, y: s.y2, d: S(), r: 3 + S() * 4 })),
        px = misura(K, r.artista, W * 0.9, 130);
      await o.giro(2700, (q, t) => {
        K.fillStyle = r.tinta;
        K.fillRect(0, 0, W, H);
        rami(K, G, tra(q, 0, 0.42), 11, 5);
        rami(K, A, tra(q, 0.3, 0.76), 15, 7);
        K.fillStyle = INK;
        for (const f of V) {
          const v = fuori(tra(q, 0.66 + f.d * 0.16, 0.76 + f.d * 0.16));
          if (!v) continue;
          const R = f.r * v,
            x = f.x + Math.sin(t * 2 + f.d * 9) * 1.5;
          K.beginPath();
          K.moveTo(x, f.y - R * 1.9);
          K.bezierCurveTo(x + R * 0.5, f.y - R * 0.6, x + R, f.y - R * 0.2, x + R, f.y + R * 0.4);
          K.arc(x, f.y + R * 0.4, R, 0, Math.PI);
          K.bezierCurveTo(x - R, f.y - R * 0.2, x - R * 0.5, f.y - R * 0.6, x, f.y - R * 1.9);
          K.fill();
        }
        const n = fuori(tra(q, 0.5, 0.68));
        if (n) {
          /* il nome si stampa sulle radici, su un'etichetta del colore della carta */
          const [m, k] = largo(K, r.artista, px),
            w = (m * k) / 2 + 14;
          K.globalAlpha = n;
          K.fillStyle = r.tinta;
          K.fillRect(X - w, H * 0.79 - px * 0.52, w * 2, px * 1.5);
          nome(K, r.artista, X, H * 0.79, px * (1.25 - 0.25 * n), INK);
          K.globalAlpha = 1;
        }
      });
      await buco(o, X, Y);
    }
  };

  /* Apre un articolo. Prima l'entrata di chi ce l'ha, sennò un cerchio di colore dal punto toccato */
  const articolo = async (r, B, P, punto, vivo) => {
    if (fermo()) return;
    const k = chi(r);
    if (k) {
      const o = velo(vivo);
      try {
        await Promise.race([document.fonts.load("900 80px Archivo", r.artista), new Promise(z => setTimeout(z, 700))]);
        await SCENE[k](o, r);
      } finally {
        o.fine();
      }
      return;
    }
    if (!punto) return;
    const [x, y] = punto,
      L = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 30,
      a = (B || P).animate([{ clipPath: `circle(0px at ${x}px ${y}px)` }, { clipPath: `circle(${L}px at ${x}px ${y}px)` }], {
        duration: 640,
        easing: "cubic-bezier(.6,0,.2,1)"
      });
    P.querySelectorAll(".mgg .mgn,.mgw h2").forEach((e, i) =>
      e.animate(
        [
          { opacity: 0, filter: "blur(12px)", transform: "scale(1.16)" },
          { opacity: 1, filter: "blur(0)", transform: "none" }
        ],
        { duration: 600, delay: 260 + i * 150, fill: "backwards", easing: "cubic-bezier(.2,.8,.2,1)" }
      )
    );
    await a.finished.catch(() => {});
  };

  /* Dietro la copertina di quei tre, finché è in primo piano. c = tela, b = riquadro della goccia dentro la tela */
  let sf = 0;
  const sfondo = (c, r, b, vivo) => {
    cancelAnimationFrame(sf);
    const K = c.getContext("2d"),
      k = r && chi(r),
      W = c.clientWidth,
      H = c.clientHeight,
      p = Math.min(2, devicePixelRatio || 1);
    c.width = W * p;
    c.height = H * p;
    if (!k || !W) return;
    K.scale(p, p);
    const f = fermo(),
      t0 = performance.now(),
      S = seme(13),
      X = b.x + b.w / 2,
      Y = b.y + b.h * 0.62;
    const D =
      k === "22simba"
        ? [-2.9, -2.35, -1.05, -0.45, 0.1, 3.3].flatMap(a =>
            albero(X + Math.cos(a) * b.w * 0.36, Y + Math.sin(a) * b.w * 0.36, a, b.w * 0.2, 5, S)
          )
        : [...Array(Math.round(W / 4))].map(() => [S() * W, b.y + S() * b.h, 1 + S() * 2.2, S() * 6.3, S()]);
    const g = () => {
      if (!vivo()) return;
      const t = f ? 9 : (performance.now() - t0) / 1000;
      K.clearRect(0, 0, W, H);
      if (k === "22simba") rami(K, D, Math.min(1, t / 1.5), 6, 5);
      else if (k === "ultimo") {
        K.fillStyle = INK;
        for (const d of D) {
          const a = tra(t, d[4] * 1.4, d[4] * 1.4 + 0.2);
          K.globalAlpha = a * (0.55 + 0.45 * Math.sin(t * 3 + d[3]));
          K.beginPath();
          K.arc(d[0], d[1], d[2] + (1 - a) * 3, 0, 7);
          K.fill();
        }
        K.globalAlpha = 1;
      } else {
        K.strokeStyle = INK;
        for (let i = 0; i < 4; i++) {
          const v = fuori(tra(t, i * 0.14, i * 0.14 + 0.9));
          K.lineWidth = 1.5 + i * 1.3;
          K.beginPath();
          for (let x = 0; x <= W * v; x += 6) {
            const y = b.y + b.h * (0.52 + i * 0.12) + Math.sin(x / 44 + t * (1.6 + i * 0.3) + i) * 11;
            x ? K.lineTo(x, y) : K.moveTo(x, y);
          }
          K.stroke();
        }
      }
      if (!f && (k !== "22simba" || t < 1.6)) sf = requestAnimationFrame(g);
    };
    g();
  };

  const una = f =>
    async function (...a) {
      const mia = (corsa = f(...a));
      try {
        await mia;
      } finally {
        if (corsa === mia) corsa = null;
      }
    };
  return { entra: una(entra), articolo: una(articolo), sfondo, corsa: () => corsa, chi };
})();
