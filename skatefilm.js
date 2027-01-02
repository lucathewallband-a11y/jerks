/* IL FILM D'APERTURA DI SKATE DROP (Luca, 2 gen 2027: "stai scappando dall'acquedotto e le guardie ti seguono, devi tornare a casa, piove e si scivola, occhio alle pozzanghere, super animazione").
   Parte 1: skatea nell'acquedotto d'acciaio, arrivano le guardie, scappa nei tubi. A "taglio" il gioco può fermarlo e far giocare il labirinto. Parte 2: sbuca in strada sotto la pioggia, prende la pozzanghera, e si attacca alla corsa senza stacco.
   Dalla bocca in poi la città la disegna il gioco: se "citta(u)" torna un numero, prima si disegna il mondo con quella x (unità del gioco, 0 = l'ultimo fotogramma), zoom e strada di sempre, poi il film ci va sopra.
   Immagini film-*.webp: le fa /mnt/project-files/jerks/skate/film/acquedotto.py. Mai scritte sui muri, mai bagliori bianchi */
(() => {
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x)),
    li = x => x * x * (3 - 2 * x),
    tra = (u, a, b) => li(clamp((u - a) / (b - a), 0, 1)),
    mix = (a, b, k) => a + (b - a) * k,
    PI = Math.PI,
    piano = matchMedia("(prefers-reduced-motion: reduce)");
  /* le inquadrature, in secondi */
  const A = 0, B = 2.5, C = 5.05, D = 6.45, E = 7.55, TUB = 9.05, TAGLIO = 9.8, G = 10.7, P = 12.75, F = 13.95, DURA = 16.3;
  const VIG = /*VIG*/{"testa":[0,0,488,390,244.0,212.0],"busto":[492,0,214,267,107.0,182.0],"braccio":[710,0,77,233,36.0,35.0],"gamba":[791,0,92,156,46.0,35.0],"scarpa":[887,0,90,104,45.0,25.0]};
  const TESTI = [["Le guardie!", C + 0.72, D + 0.55], ["A casa.", G + 0.75, P - 0.1], ["Occhio alle pozzanghere.", P + 0.3, F + 0.85]];
  const PRESA = 1.72; // quando prende la goccia che brilla
  const SUONI = [[0.1, "striscia"], [1.1, "gira"], [PRESA, "goccia"], [2.1, "volo"], [B + 0.1, "gira"], [B + 0.85, "salto"], [B + 1.75, "volo"], [C + 0.62, "sirena"], [D + 0.1, "vecchio"], [E + 0.34, "salto"], [E + 0.4, "gira"], [E + 0.98, "terra"], [TUB, "striscia"], [G + 0.28, "volo"], [G + 0.5, "gira"], [P, "terra"], [P + 0.3, "pozza"], [F + 0.05, "striscia"], [F + 0.75, "pozza"], [F + 1.2, "goccia"]];
  let ADESSO = 0;
  let I = null, ch = "", prima = -1, part = [], g, W, H, K, DP, T, l, t, O, zf;
  const foglio = (w, h) => {
    const c = document.createElement("canvas");
    c.width = Math.max(1, Math.round(w));
    c.height = Math.max(1, Math.round(h));
    return c;
  };
  /* il passo della città: piano mentre vola, poi la velocità della fuga (345 al secondo) */
  const vel = u => (u < G + 0.28 ? 0 : u < P ? mix(520, 190, tra(u, G + 0.4, G + 0.95)) + 320 * tra(u, P - 0.5, P) : u < F ? 500 : 345 + 130 * (1 - tra(u, F, F + 0.9))),
    passi = (() => {
      const o = [0];
      for (let i = 1; i <= 600; i++) o.push(o[i - 1] + vel(G + ((i - 0.5) * (DURA - G)) / 600) * ((DURA - G) / 600));
      return o;
    })(),
    strada = u => {
      const k = clamp(((u - G) / (DURA - G)) * 600, 0, 600),
        i = Math.min(599, Math.floor(k));
      return mix(passi[i], passi[i + 1], k - i) - passi[600];
    };
  const prepara = async q => {
    const c = q.W + "x" + q.H + "x" + q.DP;
    if (I && ch === c) return;
    const [ar, tu, ga, bo, bu, lu, vi] = await Promise.all(["film-arco", "film-tubo", "film-galleria", "film-bocca", "acq-buio", "acq-luce", "film-guardia2"].map(n => q.carica(n)));
    /* l'arco sfocato, per il primo piano: piccolo, poi tirato grande */
    const sf = foglio(90, 68),
      z = sf.getContext("2d");
    z.fillStyle = "#06221a";
    z.fillRect(0, 0, 90, 68);
    z.drawImage(ar, -20, -14, 130, 98);
    const sf2 = foglio(360, 272),
      z2 = sf2.getContext("2d");
    z2.imageSmoothingQuality = "high";
    z2.drawImage(sf, 0, 0, 360, 272);
    const alone = (r, g_, b) => {
      const a = foglio(128, 128),
        y = a.getContext("2d"),
        s = y.createRadialGradient(64, 64, 0, 64, 64, 64);
      s.addColorStop(0, `rgba(${r},${g_},${b},.9)`);
      s.addColorStop(0.18, `rgba(${r},${g_},${b},.42)`);
      s.addColorStop(0.5, `rgba(${r},${g_},${b},.1)`);
      s.addColorStop(1, `rgba(${r},${g_},${b},0)`);
      y.fillStyle = s;
      y.fillRect(0, 0, 128, 128);
      return a;
    };
    I = { ar, tu, ga, bo, bu, lu, lz: foglio(q.W / 2, q.H / 2), vi, sf: sf2, am: alone(255, 186, 92), ve: alone(60, 230, 140), to: alone(255, 226, 160), az: alone(150, 215, 240) };
    ch = c;
  };
  const luce = (im, x, y, r, a = 1, ry = r) => {
    g.globalCompositeOperation = "lighter";
    g.globalAlpha = a;
    g.drawImage(im, x - r, y - ry, r * 2, ry * 2);
    g.globalAlpha = 1;
    g.globalCompositeOperation = "source-over";
  };
  /* gli schizzi: [x, y, vx, vy, raggio, vita, durata, chiaro] */
  const spruzza = (x, y, n, vx, vy, f, r, dur = 0.5) => {
    if (piano.matches) return;
    for (let i = 0; i < n && part.length < 260; i++) {
      const a = Math.random() * 6.283,
        q = Math.random() ** 0.6 * f;
      part.push([x + Math.cos(a) * r, y + Math.sin(a) * r * 0.3, vx + Math.cos(a) * q, vy + Math.sin(a) * q * 0.7, r * (0.25 + Math.random() ** 3), 0, dur * (0.6 + Math.random() * 0.7), i % 3]);
    }
  };
  const gocce = (dt, peso, terra = 1e9, vento = 0) => {
    for (let c = 0; c < 3; c++) {
      g.strokeStyle = ["rgba(150,236,206,.72)", "rgba(214,250,232,.85)", "rgba(70,160,128,.7)"][c];
      g.lineCap = "round";
      for (const p of part) {
        if (p[7] !== c) continue;
        p[5] += dt / p[6];
        p[3] += peso * dt;
        p[0] += (p[2] - vento) * dt;
        p[1] += p[3] * dt;
        if (p[1] > terra) p[5] = 1;
        if (p[5] >= 1) continue;
        g.lineWidth = Math.max(0.6, p[4] * (1 - p[5]));
        g.beginPath();
        g.moveTo(p[0], p[1]);
        g.lineTo(p[0] - p[2] * 0.02, p[1] - p[3] * 0.02);
        g.stroke();
      }
    }
    part = part.filter(p => p[5] < 1);
  };
  const nuovoPiano = () => {
    g.setTransform(DP, 0, 0, DP, 0, 0);
  };
  const ombra = (x, y, r, a = 0.55) => {
    g.fillStyle = `rgba(1,3,4,${a})`;
    g.beginPath();
    g.ellipse(x, y, r, r * 0.14, 0, 0, 7);
    g.fill();
  };
  /* LA VOCE (la storia di DRP, Luca, 2 gen 2027): una goccia d'oro con dentro una voce, le barrette che si muovono. La trova nell'acquedotto, le guardie lo inseguono per quella, a casa si apre ed è la carta. Le barrette cantano piano, mai lampi. r = raggio, ap = quanto si sta aprendo */
  const SAG = (() => {
    const p = new Path2D();
    p.moveTo(0, -1.62);
    p.bezierCurveTo(0.24, -1.02, 1, -0.52, 1, 0.12);
    p.arc(0, 0.12, 1, 0, PI);
    p.bezierCurveTo(-1, -0.52, -0.24, -1.02, 0, -1.62);
    p.closePath();
    return p;
  })();
  let ORO = null;
  const voce = (g, x, y, r, t, ap = 0, nudo = 0) => {
    if (!ORO) {
      const a = (ORO = foglio(128, 128)).getContext("2d"),
        s = a.createRadialGradient(64, 64, 0, 64, 64, 64);
      s.addColorStop(0, "rgba(255,206,110,.75)");
      s.addColorStop(0.3, "rgba(255,186,80,.3)");
      s.addColorStop(1, "rgba(255,170,60,0)");
      a.fillStyle = s;
      a.fillRect(0, 0, 128, 128);
    }
    const a0 = g.globalAlpha,
      R = r * (3.1 + 0.25 * Math.sin(t * 3.2) + ap * 1.4);
    g.save();
    g.translate(x, y);
    g.globalCompositeOperation = "lighter";
    nudo || g.drawImage(ORO, -R, -R, R * 2, R * 2);
    g.globalCompositeOperation = "source-over";
    g.rotate(Math.sin(t * 2.1) * 0.1 * (1 - ap));
    const w = 1 + 0.05 * Math.sin(t * 5.3) + ap * 0.06 * Math.sin(t * 46);
    g.scale(r * w, r * (2 - w));
    const q = g.createLinearGradient(-0.8, -1.2, 0.8, 1.1);
    q.addColorStop(0, "#fff0c4");
    q.addColorStop(0.42, "#ffc24a");
    q.addColorStop(1, "#b86a10");
    g.fillStyle = q;
    g.fill(SAG);
    g.fillStyle = "rgba(70,30,0,.82)";
    for (let i = -2; i <= 2; i++) {
      const h = (0.2 + 0.34 * Math.abs(Math.sin(t * (4.3 + i * 0.7) + i * 1.9))) * (1 - Math.abs(i) * 0.14);
      g.beginPath();
      g.roundRect(i * 0.28 - 0.085, 0.1 - h, 0.17, h * 2, 0.085);
      g.fill();
    }
    g.fillStyle = "rgba(255,255,246,.85)";
    g.beginPath();
    g.ellipse(-0.42, -0.45, 0.13, 0.27, 0.5, 0, 7);
    g.fill();
    g.restore();
    g.globalAlpha = a0;
  };
  /* si apre in due gusci e dentro c'è la carta: k da 0 a 1 */
  voce.apri = (g, x, y, r, t, k) => {
    const a0 = g.globalAlpha,
      e = 1 - (1 - k) ** 3;
    for (const d of [-1, 1]) {
      g.save();
      g.translate(x + d * r * 1.7 * e, y + r * (0.9 * k * k - 0.15 * e));
      g.rotate(d * 0.85 * e);
      g.beginPath();
      g.rect(d < 0 ? -r * 5 : 0, -r * 5, r * 5, r * 10);
      g.clip();
      g.globalAlpha = a0 * (1 - k) ** 0.7;
      voce(g, 0, 0, r, t, 1, 1);
      g.restore();
    }
    g.save();
    g.globalAlpha = a0 * (1 - k);
    g.globalCompositeOperation = "lighter";
    g.drawImage(ORO, x - r * (5 + 3 * e), y - r * (5 + 3 * e), r * (10 + 6 * e), r * (10 + 6 * e));
    g.globalCompositeOperation = "source-over";
    g.strokeStyle = "#ffce6e";
    g.lineWidth = r * 0.28 * (1 - k);
    g.beginPath();
    g.arc(x, y, r * (1 + 4.2 * e), 0, 7);
    g.stroke();
    g.restore();
  };
  const tizio = (x, y, s, posa, o = {}) => {
    /* dopo che l'ha presa gli vola dietro alla testa, e si riflette con lui */
    const e = tra(ADESSO, PRESA, PRESA + 0.3),
      mia = () => e && (o.mostra === undefined ? voce(g, -53 + Math.sin(t * 3.1) * 3, -122 + Math.cos(t * 2.3) * 4, 9.5 * e, t) : o.mostra > 0.02 && voce(g, 25, -55 + Math.sin(t * 4) * 1.5, 9 * o.mostra, t));
    g.save();
    g.translate(x, y);
    o.giro && g.rotate(o.giro);
    g.scale((o.verso || 1) * s, s * (o.sy || 1));
    o.mostra === undefined && mia();
    T.disegna(g, l, posa, t, o);
    /* nel primo piano ce l'ha in mano, e la nasconde appena arriva la torcia */
    o.mostra !== undefined && mia();
    g.restore();
  };
  const P_ = (a, b, k) => T.mescola(T.pose[a], T.pose[b], k);
  /* ---- le guardie ---- */
  const corsaG = (f, torcia = 0) => {
    const q = a => [Math.cos(a) * 17, -Math.max(0, Math.sin(a)) * 15, Math.cos(a) * 16];
    return { b: [0, -27 - Math.abs(Math.sin(f)) * 4], s: 28, c: -12, pd: q(f), pa: q(f + PI), md: [Math.cos(f) * -22, 18], ma: torcia ? [30, 2 + Math.sin(f) * 4] : [26, -24 + Math.sin(f * 1.3) * 7], t: [0, 0, 0] };
  };
  const cono = (x, y, a, lungo, largo, forza) => {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    g.globalCompositeOperation = "lighter";
    const q = g.createLinearGradient(0, 0, lungo, 0);
    q.addColorStop(0, `rgba(255,222,150,${forza})`);
    q.addColorStop(0.35, `rgba(255,206,128,${forza * 0.42})`);
    q.addColorStop(1, "rgba(255,196,110,0)");
    g.fillStyle = q;
    for (const k of [1, 0.88, 0.76, 0.64, 0.52, 0.4, 0.28]) {
      g.globalAlpha = 0.24;
      g.beginPath();
      g.moveTo(0, -3 * k);
      g.lineTo(lungo, -largo * k);
      g.lineTo(lungo, largo * k);
      g.lineTo(0, 3 * k);
      g.fill();
    }
    g.restore();
  };
  const guardiaL = (x, y, s, f, tor) => {
    ombra(x, y, 30 * s);
    g.save();
    g.translate(x, y);
    g.scale(s, s);
    T.disegna(g, "guardia", corsaG(f, tor), t, { piedi: 1 });
    g.restore();
    if (tor) cono(x + 26 * s, y - 44 * s, Math.sin(f * 0.5) * 0.09 - 0.03, 330 * s, 74 * s, 0.62), luce(I.to, x + 26 * s, y - 44 * s, 26 * s, 0.8);
  };
  /* di fronte: corre verso di noi con la torcia in mano */
  const guardiaF = (x, y, s, f, tor, buio = 0) => {
    const z = (n, X, Y, a = 0, sy = 1, sp = 1) => {
        const p = VIG[n];
        g.save();
        g.translate(X, Y);
        a && g.rotate(a);
        g.scale(sp / 6.6, sy / 6.6);
        g.drawImage(I.vi, p[0], p[1], p[2], p[3], -p[4], -p[5], p[2], p[3]);
        g.restore();
      },
      su = Math.abs(Math.sin(f)) * 5;
    ombra(x, y, 32 * s, 0.6);
    g.save();
    g.translate(x, y - su * s);
    g.scale(s, s);
    g.rotate(Math.sin(f) * 0.05);
    for (const d of [-1, 1]) {
      const a = Math.max(0, Math.sin(f + (d > 0 ? PI : 0)));
      z("gamba", d * 7, -28, 0, 1 - a * 0.42, d);
      z("scarpa", d * 7.5, -9.5 - a * 11, 0, 1 - a * 0.25, d);
    }
    z("braccio", -14, -46, 0.5 + Math.sin(f) * 0.5, 0.9);
    z("busto", 0, -28);
    z("testa", 0, -70 + Math.sin(f * 2) * 1.2, Math.sin(f) * 0.05);
    z("braccio", 14, -45, -0.7 + Math.sin(f) * 0.12, 0.66, -1);
    g.restore();
    const X = x + 23 * s,
      Y = y - (33 + su) * s;
    luce(I.am, X, Y, (54 + 8 * Math.sin(f * 0.9)) * s * tor, 0.72);
    luce(I.am, X, Y, 130 * s * tor, 0.3, 14 * s);
  };
  /* ---- gli archi uno dietro l'altro, col loro specchio nell'acqua. 90 punti al metro, occhio a 1,55 m ---- */
  const archi = (cz, hx, hy, F0, tra1) => {
    g.fillStyle = "#04130f";
    g.fillRect(-60, -60, W + 120, H + 120);
    luce(I.ve, hx, hy - 10, F0 * 0.62, 0.75);
    const L = [],
      PASSO = 7.5;
    for (let n = Math.ceil((cz + 0.9) / PASSO); n * PASSO < cz + 54; n++) L.push([n * PASSO - cz, n]);
    let fatto = false;
    for (let i = L.length - 1; i >= 0; i--) {
      const [z, n] = L[i],
        s = F0 / z,
        k = s / 90;
      if (tra1 && !fatto && tra1.z > z) (fatto = true), tra1.fai();
      /* dietro a un arco si vede solo quello che passa dalla sua luce: il resto non si disegna */
      g.save();
      if (i) {
        const q = F0 / L[i - 1][0];
        g.beginPath();
        g.rect(hx - 3.08 * q, hy - 4.05 * q, 6.16 * q, 11.2 * q);
        g.clip();
      }
      const pieno = 2.9 * s > W * 0.5 + 60 + Math.abs(hx - W / 2) && 3.7 * s > hy + 60;
      if (!pieno) {
        const sp = n % 2 ? -1 : 1;
        for (const giu of [0, 1]) {
          g.save();
          g.translate(hx, hy + (giu ? 3.1 * s : 0));
          g.scale(k * sp, giu ? -k : k);
          g.globalAlpha = giu ? 0.42 : 1;
          g.drawImage(I.ar, 0, 0, 1440, 1008, -720, -868.5, 1440, 1008);
          g.restore();
        }
        luce(I.am, hx, hy - 4.65 * s, 1.9 * s, 0.75);
        luce(I.am, hx, hy + 1.55 * s + 1.4 * s, 0.8 * s, 0.3, 2.6 * s);
      }
      /* la foschia tra un arco e l'altro */
      g.fillStyle = `rgba(6,40,31,${z > 8 ? 0.2 : 0.06})`;
      z > 8 && g.fillRect(-60, -60, W + 120, H + 120);
      g.restore();
    }
    if (tra1 && !fatto) tra1.fai();
    /* l'acqua che si muove: strisce sottili che vengono incontro */
    g.strokeStyle = "rgba(170,240,214,.2)";
    for (let i = 0; i < 26; i++) {
      const z = 1.3 + ((i * 1.73 - cz * 1 + 4000) % 22),
        s = F0 / z,
        x = (((i * 37) % 23) / 23 - 0.5) * 5.4;
      g.lineWidth = Math.min(3, 0.02 * s);
      g.beginPath();
      g.moveTo(hx + (x - 0.35) * s, hy + 1.55 * s);
      g.lineTo(hx + (x + 0.35) * s, hy + 1.55 * s);
      g.stroke();
    }
  };
  /* A. arriva dal fondo, a zig zag nell'acqua */
  const scenaA = (u, dt) => {
    const v = W > H,
      hx = W / 2 + Math.sin(u * 1.3) * W * 0.03,
      hy = H * (v ? 0.56 : 0.5),
      F0 = v ? H * 1.25 : W * 1.75,
      cz = u * 3.2,
      k = clamp(u / (B - A), 0, 1),
      z = mix(27, 1.9, k ** 0.72),
      a = u * 3.9 + 0.6,
      s = F0 / z,
      x = hx + Math.sin(a) * 1.7 * s * (1 - 0.35 * k),
      y = hy + 1.55 * s,
      sc = (s * 2.25) / 105,
      dir = Math.cos(a) >= 0 ? 1 : -1,
      lato = clamp(Math.abs(Math.cos(a)) * 0.9 - 0.2, 0, 0.72);
    archi(cz, hx, hy, F0, {
      z,
      fai: () => {
        /* il solco che lascia nell'acqua */
        g.globalCompositeOperation = "lighter";
        for (let i = 1; i < 16; i++) {
          const zz = z + i * 0.9,
            ss = F0 / zz,
            b = a - i * 0.13;
          g.fillStyle = `rgba(150,240,205,${0.2 * (1 - i / 16)})`;
          g.beginPath();
          g.ellipse(hx + Math.sin(b) * 1.7 * ss * (1 - 0.35 * k), hy + 1.55 * ss, 0.5 * ss * (1 + i * 0.06), 0.05 * ss, 0, 0, 7);
          g.fill();
        }
        g.globalCompositeOperation = "source-over";
        const po = T.mescola(T.pose.corre, T.pose.atterra, 0.35 + 0.3 * Math.sin(a * 2));
        g.globalAlpha = 0.3;
        tizio(x, y + 4 * sc, sc, po, { lato, verso: dir, sy: -0.9, faccia: "v" });
        g.globalAlpha = 1;
        ombra(x, y + 2 * sc, 40 * sc, 0.5);
        tizio(x, y, sc, po, { lato, verso: dir, faccia: "v", giro: Math.sin(a) * -0.2, ruote: u * 40, vento: -0.12 * Math.cos(a), alza: 0.08 });
        spruzza(x - dir * 20 * sc, y, Math.ceil(dt * 90 * (0.3 + k)), -dir * 190 * sc, -120 * sc, 110 * sc, Math.min(7, 5 * sc), 0.45);
      }
    });
    /* la goccia che brilla, sospesa nel buio: viene incontro, lui ci passa dentro e se la prende */
    {
      const zP = mix(27, 1.9, (PRESA / (B - A)) ** 0.72),
        zg = zP + (PRESA - u) * 3.6,
        aP = PRESA * 3.9 + 0.6,
        ss = F0 / Math.max(1.2, zg),
        gx = hx + Math.sin(aP) * 1.7 * ss * (1 - 0.35 * (PRESA / (B - A))),
        gy = hy + (0.35 + 0.12 * Math.sin(u * 4)) * ss;
      if (u < PRESA) {
        luce(I.am, gx, hy + 1.55 * ss, ss * 1.1, 0.45, ss * 0.16);
        voce(g, gx, gy, ss * 0.27, t);
      } else {
        const e = (u - PRESA) / 0.5;
        if (e < 1) {
          g.strokeStyle = `rgba(255,206,110,${0.7 * (1 - e)})`;
          g.lineWidth = ss * 0.09 * (1 - e);
          g.beginPath();
          g.arc(x, y - 1.3 * s, s * (0.5 + 1.9 * Math.sqrt(e)), 0, 7);
          g.stroke();
          luce(I.am, x, y - 1.3 * s, s * 2.6, 0.7 * (1 - e));
        }
        if (u - PRESA < 0.07) for (let i = 0; i < 4; i++) spruzza(x, y - 1.3 * s, 6, (i - 1.5) * 190, -260, 260, 5, 0.6);
      }
    }
    gocce(dt, 900);
  };
  /* B. il tubo gigante: su da una parte, su dall'altra, e poi il giro intero. 90 punti al metro, raggio 4 */
  const scenaB = (u, dt) => {
    const v = W > H,
      w = u - B,
      m = (v ? Math.max(W / 17, (H * 1.16) / 8) : Math.max((W * 1.62) / 8, H / 11)) * (1.02 + 0.07 * tra(w, 0.9, 2.3)),
      FI1 = 0.95,
      th = w < FI1 ? mix(1.35, -1.85, li(w / FI1)) : mix(-1.85, 2 * PI + 0.5, clamp((w - FI1) / (C - B - FI1), 0, 1) ** 1.45),
      th2 = w + 0.02 < FI1 ? mix(1.35, -1.85, li((w + 0.02) / FI1)) : mix(-1.85, 2 * PI + 0.5, clamp((w + 0.02 - FI1) / (C - B - FI1), 0, 1) ** 1.45),
      om = (th2 - th) / 0.02,
      dir = om >= 0 ? 1 : -1,
      R = 3.93 * m,
      sx = Math.sin(th) * R,
      sy = Math.cos(th) * R,
      px = clamp(W / 2 - sx * (v ? 0.12 : 0.42), W - 8.6 * m, 8.6 * m),
      py = clamp(H * 0.5 - sy * (v ? 0.1 : 0.05), H - 5.7 * m, 5.7 * m),
      sc = (m * 2.35) / 105;
    g.translate(W / 2, H / 2);
    g.rotate(-0.035 * Math.sin(th));
    g.scale(1.045, 1.045);
    g.translate(-W / 2, -H / 2);
    g.drawImage(I.tu, px - 9 * m, py - 6 * m, 18 * m, 12 * m);
    /* la scia d'acqua sul metallo */
    g.globalCompositeOperation = "lighter";
    g.lineCap = "round";
    for (let i = 0; i < 9; i++) {
      const q = th - dir * (0.1 + i * 0.1) * Math.min(1.3, Math.abs(om) / 3.5),
        q2 = th - dir * (0.1 + (i + 1) * 0.1) * Math.min(1.3, Math.abs(om) / 3.5);
      g.strokeStyle = `rgba(120,240,190,${0.5 * (1 - i / 9) ** 1.6})`;
      g.lineWidth = m * 0.16 * (1 - i / 11);
      g.beginPath();
      g.arc(px, py, R + 0.04 * m, PI / 2 - q, PI / 2 - q2, q < q2 ? true : false);
      g.stroke();
    }
    g.globalCompositeOperation = "source-over";
    const fermo = clamp(1 - Math.abs(om) / 2.2, 0, 1),
      po = T.mescola(T.pose.atterra, T.pose.vola, fermo);
    tizio(px + sx, py + sy, sc, po, { giro: -th, verso: dir, faccia: w > FI1 + 0.1 ? "v" : "", ruote: th * 30, gira: 0, vento: -0.16 * (1 - fermo), alza: 0.1 + 0.25 * fermo });
    const c = Math.cos(th),
      q = Math.sin(th);
    spruzza(px + sx - dir * c * 30 * sc, py + sy + dir * q * 30 * sc, Math.ceil(dt * 120 * (1 - fermo)), -dir * c * Math.abs(om) * R * 0.22 - q * 90, dir * q * Math.abs(om) * R * 0.22 - c * 150, 130 * sc, 5 * sc, 0.6);
    gocce(dt, 1100);
  };
  /* C. primo piano: ride, poi la torcia gli arriva in faccia */
  const scenaC = (u, dt) => {
    const w = u - C,
      v = W > H,
      hw = v ? H * 0.74 : W * 0.9,
      botta = tra(w, 0.62, 0.72),
      sc = (hw / 60) * (1 + w * 0.05 + 0.16 * botta),
      to = tra(w, 0.3, 1.05),
      tre = botta * Math.max(0, 1 - (w - 0.62) * 2.4) * 7,
      x = W * (v ? 0.56 : 0.53) + Math.sin(w * 90) * tre,
      y = H * (v ? 0.5 : 0.53) + Math.cos(w * 77) * tre + (1 - botta) * Math.sin(w * 9) * 6;
    g.drawImage(I.sf, W / 2 - Math.max(W, H * 1.32) * 0.7 - w * 14, H / 2 - Math.max(H, W * 0.76) * 0.7, Math.max(W, H * 1.32) * 1.4, Math.max(H, W * 0.76) * 1.4);
    g.fillStyle = "rgba(2,8,7,.42)";
    g.fillRect(-60, -60, W + 120, H + 120);
    luce(I.am, W * 0.8, H * 0.2, W * 0.4, 0.5);
    const fa = w < 0.34 ? "v" : w < 0.62 ? "l" : w < 1.02 ? "s" : "l",
      po = T.mescola(T.davanti.fermo, { ...T.davanti.carica, md: [-20, -14], ma: [20, -14] }, botta);
    tizio(x, y + 84 * sc, sc, po, { lato: 0, faccia: fa, alza: 0.16 * botta * Math.max(0, 1 - (w - 0.62) * 2), testa: -5 * to, vento: 0.05 * botta, mostra: 1 - tra(w, 0.66, 0.82) });
    /* la luce della torcia: entra da sinistra e gli scivola addosso */
    if (to > 0) {
      const ly = H * (0.5 + 0.1 * Math.sin(w * 6));
      g.globalCompositeOperation = "lighter";
      const q = g.createLinearGradient(0, 0, W * (0.45 + 0.55 * to), 0);
      q.addColorStop(0, `rgba(255,206,122,${0.085 * to})`);
      q.addColorStop(0.5, `rgba(255,190,104,${0.045 * to})`);
      q.addColorStop(1, "rgba(255,180,90,0)");
      g.fillStyle = q;
      /* il bordo sfuma: tanti fasci uno sull'altro */
      for (let i = 1; i <= 8; i++) {
        const k = 0.45 + i * 0.1;
        g.beginPath();
        g.moveTo(-60, ly - 50 * k);
        g.lineTo(W + 60, ly - H * 0.42 * k);
        g.lineTo(W + 60, ly + H * 0.36 * k);
        g.lineTo(-60, ly + 60 * k);
        g.fill();
      }
      g.globalCompositeOperation = "source-over";
      luce(I.am, -W * 0.1, ly, W * 0.5 * to, 0.5 * to);
    }
    if (botta > 0 && w < 0.8) spruzza(x, y - 30 * sc, 3, 0, -160, 240, 4, 0.5);
    gocce(dt, 700);
  };
  /* D. le guardie: tre, di corsa verso di noi, con le torce */
  const scenaD = (u, dt) => {
    const v = W > H,
      w = u - D,
      hx = W / 2 - w * W * 0.03,
      hy = H * (v ? 0.5 : 0.47) + Math.sin(w * 24) * 2.5,
      F0 = v ? H * 1.3 : W * 1.8,
      cz = 40 - w * 2.2;
    archi(cz, hx, hy, F0, null);
    for (const [x, z0, f, q] of [[1.45, 7.6, 1.1, 1], [-1.5, 6.4, 0, 1], [0.15, 4.6, 2.2, 1.1]]) {
      const z = z0 - w * 1.9,
        s = F0 / z;
      guardiaF(hx + x * s * (v ? 1.5 : 0.62), hy + 1.55 * s, (s * 2.3) / 100, t * 14 + f, q);
      spruzza(hx + x * s * (v ? 1.5 : 0.62), hy + 1.55 * s, Math.ceil(dt * 30), 0, -150, 130, 3.5, 0.35);
    }
    gocce(dt, 900);
  };
  const striscia = (im, pm, mx, y0, m, giu, alt) => {
    /* un nastro che si ripete: pm punti al metro, giu = metri sotto lo zero nell'immagine */
    const w = (im.width / pm) * m,
      h = (im.height / pm) * m;
    for (let x = -((((mx * m) % w) + w) % w) - 30; x < W + 40; x += w) g.drawImage(im, x, y0 + giu * m - h, w + 0.7, h);
  };
  const specchio = (im, pm, mx, y0, m, giu, a) => {
    g.save();
    g.beginPath();
    g.rect(-40, y0, W + 80, H);
    g.clip();
    g.translate(0, 2 * y0);
    g.scale(1, -1);
    g.globalAlpha = a;
    striscia(im, pm, mx, y0, m, giu);
    g.restore();
    g.globalAlpha = 1;
  };
  /* il primo piano nero che passa: paletti e tubi fuori fuoco */
  const passa = (x, w) => {
    const q = g.createLinearGradient(x, 0, x + w, 0);
    q.addColorStop(0, "rgba(1,3,3,0)");
    q.addColorStop(0.14, "#010303");
    q.addColorStop(0.86, "#010303");
    q.addColorStop(1, "rgba(1,3,3,0)");
    g.fillStyle = q;
    g.fillRect(x, -60, w, H + 120);
  };
  /* E. di lato: salta il tubo, le guardie dietro. Poi un pilastro copre tutto ed è dentro al tubo */
  const scenaE = (u, dt) => {
    const v = W > H,
      w = u - E,
      Z = 1.72 * K * zf * 0.94,
      m = (Z * 105) / 2.2,
      y0 = H * (v ? 0.8 : 0.72) + Math.sin(w * 31) * 1.6,
      mx = 3 + w * 8.6,
      fx = W * mix(v ? 0.5 : 0.5, 0.62, tra(w, 0, 1.2));
    g.fillStyle = "#020706";
    g.fillRect(-60, -60, W + 120, H + 120);
    striscia(I.ga, 90, mx, y0, m, 0.25);
    const su = g.createLinearGradient(0, y0 - 9.75 * m, 0, y0 - 7 * m);
    su.addColorStop(0, "#020706");
    su.addColorStop(1, "rgba(2,7,6,0)");
    g.fillStyle = su;
    g.fillRect(-60, y0 - 9.8 * m, W + 120, 2.9 * m);
    g.fillStyle = "#03100d";
    g.fillRect(-60, y0, W + 120, H);
    specchio(I.ga, 90, mx, y0, m, 0.25, 0.42);
    /* l'ostacolo: un tubo d'acciaio di traverso */
    const ox = W * 1.28 - (w - 0.02) * 8.6 * m * 0.98,
      r = 0.52 * m,
      q = g.createRadialGradient(ox - r * 0.3, y0 - r * 1.5, r * 0.1, ox, y0 - r, r * 1.15);
    q.addColorStop(0, "#b9d8cb");
    q.addColorStop(0.35, "#4d6a62");
    q.addColorStop(1, "#0c1715");
    ombra(ox, y0 + 2, r * 1.5);
    g.fillStyle = q;
    g.beginPath();
    g.arc(ox, y0 - r, r, 0, 7);
    g.fill();
    g.fillStyle = "#020605";
    g.beginPath();
    g.arc(ox, y0 - r, r * 0.66, 0, 7);
    g.fill();
    luce(I.ve, ox, y0 - r, r * 0.9, 0.5);
    const j = clamp((w - 0.34) / 0.64, 0, 1),
      h = Math.sin(j * PI) * 1.75 * m,
      aria = j > 0 && j < 1,
      po = w < 0.34 ? P_("spinge", "atterra", tra(w, 0.1, 0.3)) : aria ? P_("stacca", "gira", tra(j, 0.05, 0.3)) : P_("atterra", "corre", tra(w, 1.0, 1.25));
    for (const [d, f] of [[0.52, 0], [0.3, 1.7]]) guardiaL(fx - W * (v ? d * 0.9 : d * 1.22) - m * 0.35, y0, K * 1.5 * zf * 0.8, t * 15 + f, 1);
    ombra(fx, y0 + 2, 42 * Z * (1 - 0.4 * Math.sin(j * PI)));
    tizio(fx, y0 - h, Z, po, { faccia: aria ? "s" : "", gira: aria ? tra(j, 0.1, 0.85) : 0, ruote: w * 46, vento: -0.14, alza: aria ? 0.16 : 0, giro: aria ? mix(-0.2, 0.16, j) : 0 });
    if (!aria) spruzza(fx - 24 * Z, y0, Math.ceil(dt * 70), -420, -90, 120, 3.6, 0.4);
    if (w > 0.98 && w < 1.04) spruzza(fx, y0, 16, -100, -230, 260, 5, 0.5);
    gocce(dt, 1100, y0 + 30, 80);
    passa(W * 1.5 - w * W * 3.1 + W * 0.3, W * 0.17);
    /* copre tutto solo nell'istante del taglio, e dall'altra parte finisce di passare */
    passa(W * (1.35 - clamp((w - 1.16) / 0.34, 0, 1) * 1.6), W * 1.5);
  };
  /* F. dentro al tubo d'acciaio, visto in sezione. Qui si attacca il labirinto, e da qui si riparte */
  /* il tubo è lo stesso del labirinto: buio e luce, 480 x 290 punti del gioco, fondo a 30 dal basso. Dove batte una luce si vede l'acciaio illuminato */
  const scenaT = (u, dt) => {
    const v = W > H,
      w = u - TUB,
      /* chi arriva dal labirinto ha già la luce dell'uscita in faccia */
      dopo = O.labirinto ? (u >= TAGLIO ? 1 : 0) : tra(u, TAGLIO - 0.3, TAGLIO + 0.45),
      Z = 1.72 * K * zf,
      y0 = H * 0.62,
      alt = y0 - 260 * Z,
      bas = y0 + 30 * Z,
      fx = W * (0.34 + 0.5 * tra(u, TAGLIO + 0.35, G) ** 1.6) - (1 - tra(w, -0.2, 0.25)) * W * 0.1,
      mx = w * 345 * Z / 1.72,
      lw = 480 * Z,
      posa = (q, im, da = 0) => {
        for (let x = (-((mx % lw) + lw) % lw) - 30 + (da ? -lw : 0); x < W + 40; x += lw) q.drawImage(im, x, alt, lw + 0.7, 290 * Z);
      };
    g.fillStyle = "#020706";
    g.fillRect(-60, -60, W + 120, H + 120);
    /* gli altri tubi, al buio, sopra e sotto */
    g.globalAlpha = 0.34;
    for (const d of [-290, 290]) g.save(), g.translate(lw * 0.37, d * Z), posa(g, I.bu, -lw * 0.4), g.restore();
    g.globalAlpha = 1;
    posa(g, I.bu);
    for (const [a, b] of [[alt, 1], [bas, -1]]) {
      const q = g.createLinearGradient(0, a, 0, a + b * 16 * Z);
      q.addColorStop(0, "#020706");
      q.addColorStop(1, "rgba(2,7,6,0)");
      g.fillStyle = q;
      g.fillRect(-60, Math.min(a, a + b * 16 * Z), W + 120, 16 * Z);
    }
    /* l'acciaio acceso: torcia da dietro, uscita davanti */
    const z = I.lz.getContext("2d"),
      kk = I.lz.width / W;
    z.globalCompositeOperation = "source-over";
    z.clearRect(0, 0, I.lz.width, I.lz.height);
    z.save();
    z.scale(kk, kk);
    posa(z, I.lu);
    z.restore();
    z.globalCompositeOperation = "destination-in";
    const q = z.createLinearGradient(0, 0, I.lz.width, 0),
      to = 0.62 + 0.1 * Math.sin(w * 7);
    q.addColorStop(0, `rgba(0,0,0,${to})`);
    q.addColorStop(0.42, "rgba(0,0,0,.06)");
    q.addColorStop(0.43 + 0.3 * (1 - dopo), `rgba(0,0,0,${0.06 + 0.1 * dopo})`);
    q.addColorStop(1, `rgba(0,0,0,${0.06 + 0.9 * dopo})`);
    z.fillStyle = q;
    z.fillRect(0, 0, I.lz.width, I.lz.height);
    g.globalCompositeOperation = "lighter";
    g.drawImage(I.lz, 0, 0, W, (I.lz.height / kk));
    g.globalCompositeOperation = "source-over";
    if (dopo > 0) (luce(I.az, W * 1.04, y0 - 90 * Z, W * (0.3 + (O.labirinto ? 0.5 : 0.9) * dopo), (O.labirinto ? 0.85 : 0.6) * dopo, 150 * Z * (0.5 + dopo)), pioggia(u, dopo * tra(u, TAGLIO - 0.1, TAGLIO + 0.3), 0.9, [W * 0.55, y0 - 232 * Z, W * 0.5, 232 * Z]));
    cono(-20, y0 - 80 * Z + Math.sin(w * 7) * 9, 0.05 * Math.sin(w * 5), W * 0.7, 56 * Z, 0.4 * (1 - dopo * 0.5));
    if (u > TAGLIO - 0.35) guardiaL(W * mix(-0.3, v ? 0.06 : -0.02, tra(u, TAGLIO - 0.35, TAGLIO + 0.3)) - dopo * W * 0.2, y0, K * 1.5 * zf * 0.8, t * 15, 1);
    ombra(fx, y0 + 2, 42 * Z);
    tizio(fx, y0, Z, P_("corre", "spinge", u > TAGLIO + 0.2 ? Math.max(0, Math.sin((u - TAGLIO - 0.2) * 8)) * 0.9 : 0), { ruote: w * 46, vento: -0.12, faccia: "" });
    spruzza(fx - 24 * Z, y0, Math.ceil(dt * 70), -430, -80, 110, 3.4, 0.4);
    gocce(dt, 1100, y0 + 20, 60);
    w < 0.3 && passa(-W * (0.25 + (w / 0.3) * 1.35), W * 1.5);
  };
  const pioggia = (u, forza, obl = 0.16, dentro) => {
    if (piano.matches) return;
    g.save();
    if (dentro) g.beginPath(), g.rect(...dentro), g.clip();
    g.strokeStyle = `rgba(196,236,222,${0.3 * forza})`;
    g.lineWidth = 1.1;
    g.beginPath();
    for (let i = 0; i < 90; i++) {
      const c = 0.5 + ((i * 61) % 50) / 100,
        y = ((((i * 97) % 89) / 89 + u * c * 1.7) % 1) * (H + 80) - 40,
        x = ((((i * 53) % 97) / 97) * 1.3 - 0.1) * W + (H / 2 - y) * obl;
      g.moveTo(x, y);
      g.lineTo(x - obl * 26 * c, y + 26 * c + 8);
    }
    g.stroke();
    g.restore();
  };
  /* G. la bocca del tubo: sbuca sulla strada, e per un attimo il tempo rallenta. Immagine a 72 punti al metro */
  const Y0 = () => H * (W > H ? 0.82 : 0.789);
  const scenaG = (u, dt) => {
    const v = W > H,
      w = u - G,
      Z = 1.72 * K * zf,
      m = ((Z * 105) / 2.2) * (v ? 0.68 : 1),
      y0 = Y0(),
      k = m / 72,
      bx = W * (v ? 0.42 : 0.6) - (strada(u) - strada(G)) * K * zf, // il centro della bocca
      by = y0 - 4.35 * m,
      vo = clamp((w - 0.28) / (P - G - 0.28), 0, 1),
      x0 = W * (v ? 0.42 : 0.6) - 0.5 * m,
      sx = x0 + (W * (v ? 0.6 : 0.58) - x0) * tra(vo, 0, 0.9),
      al = 2.75 * m,
      sy = y0 - al * (1 - vo) * (1 + 1.55 * vo) - 0.0 * m,
      iw = I.bo.width * k,
      ih = I.bo.height * k,
      bxi = bx - 0.823 * iw,
      byi = y0 + 0.008 * ih - ih;
    if (bx > -iw) {
      g.fillStyle = "#030807";
      g.fillRect(-60, -60, bxi + iw * 0.7 + 60, byi + 62);
      g.drawImage(I.bo, bxi, byi, iw, ih);
      bxi > -30 && (g.fillRect(-60, byi, bxi + 62, ih));
      const mx = bx,
        my = byi + 0.59 * ih;
      luce(I.ve, mx + 0.3 * m, my, 3.2 * m, 0.6);
      /* l'acqua che cade dalla bocca */
      g.globalCompositeOperation = "lighter";
      for (let i = 0; i < 7; i++) {
        const a = mx - 0.35 * m + i * 0.16 * m;
        g.strokeStyle = `rgba(110,220,176,${0.13 + 0.05 * (i % 3)})`;
        g.lineWidth = (0.12 + 0.05 * (i % 2)) * m;
        g.beginPath();
        g.moveTo(a, my + 1.85 * m);
        g.quadraticCurveTo(a + 0.9 * m, my + 1.9 * m, a + (1.15 + 0.05 * Math.sin(u * 20 + i)) * m, y0 + 4);
        g.stroke();
      }
      g.globalCompositeOperation = "source-over";
      spruzza(mx + 1.1 * m, y0, Math.ceil(dt * 50), 30, -150, 140, 4, 0.4);
    }
    if (w > 0.16 && w < 0.5) spruzza(bx + 0.3 * m, by + 1.1 * m, Math.ceil(dt * 400), 430, -170, 330, 7, 1);
    if (w > 0.2) {
      ombra(sx, y0 + 3, 44 * Z * (0.5 + 0.5 * vo), 0.5 * vo + 0.1);
      g.save();
      /* finché è nella bocca si vede solo quello che è già fuori */
      if (vo < 0.14) {
        g.beginPath();
        g.rect(bx - 0.9 * m, -60, W * 2, H * 2);
        g.clip();
      }
      const po = vo < 0.3 ? P_("atterra", "vola", tra(vo, 0.02, 0.25)) : vo < 0.72 ? P_("vola", "gira", tra(vo, 0.3, 0.42)) : P_("gira", "atterra", tra(vo, 0.74, 0.96));
      tizio(sx, sy, Z, po, { faccia: vo < 0.66 ? "v" : "s", gira: tra(vo, 0.3, 0.74), giro: mix(-0.3, 0.2, tra(vo, 0, 0.9)), vento: -0.1, alza: 0.3 * tra(vo, 0.3, 0.9), ruote: u * 30 });
      g.restore();
    }
    gocce(dt, 620, y0 + 20);
    pioggia(u * (w > 0.3 && vo < 0.8 ? 1 : 1), 1);
    w < 0.3 && ((g.fillStyle = `rgba(70,190,128,${0.14 * (1 - w / 0.3)})`), g.fillRect(-60, -60, W + 120, H + 120));
  };
  /* H. le ruote nella pozzanghera, da vicinissimo */
  const scenaP = (u, dt) => {
    const v = W > H,
      w = u - P,
      y0 = H * (v ? 0.74 : 0.66),
      sc = (v ? H * 1.15 : W * 1.24) / 78,
      hit = 0.3,
      b = tra(w, hit, hit + 0.16),
      tre = b * Math.max(0, 1 - (w - hit) * 2) * 6,
      q = g.createLinearGradient(0, 0, 0, y0);
    q.addColorStop(0, "#020806");
    q.addColorStop(1, "#0b2a20");
    g.fillStyle = q;
    g.fillRect(-60, -60, W + 120, y0 + 60);
    /* le luci della città, fuori fuoco */
    for (let i = 0; i < 13; i++) {
      const x = ((((i * 0.173 - w * (0.5 + (i % 3) * 0.14)) % 1.3) + 1.3) % 1.3) * W * 1.2 - W * 0.1,
        y = y0 - H * (0.06 + ((i * 37) % 50) / 110),
        r = Math.min(W, H) * (0.05 + (i % 4) * 0.022);
      g.globalCompositeOperation = "lighter";
      g.fillStyle = ["rgba(255,172,74,.2)", "rgba(50,220,130,.17)", "rgba(255,206,120,.16)"][i % 3];
      for (const yy of [y, 2 * y0 - y]) {
        g.globalAlpha = yy === y ? 1 : 0.5;
        g.beginPath();
        g.ellipse(x, yy, r, yy === y ? r : r * 1.8, 0, 0, 7);
        g.fill();
      }
      g.globalAlpha = 1;
      g.globalCompositeOperation = "source-over";
    }
    const te = g.createLinearGradient(0, y0 - 6, 0, H);
    te.addColorStop(0, "rgba(16,44,36,.95)");
    te.addColorStop(0.3, "rgba(6,18,15,.72)");
    te.addColorStop(1, "rgba(2,5,5,.94)");
    g.fillStyle = te;
    g.fillRect(-60, y0 - 6, W + 120, H - y0 + 70);
    /* la pozzanghera arriva da destra */
    const px = W * (1.75 - w * 2.5) + b * W * 0.16,
      py = y0 + 16 * sc * 0.5,
      pz = g.createLinearGradient(0, py - 30, 0, py + 60);
    pz.addColorStop(0, "#9df0cd");
    pz.addColorStop(0.16, "#2c8c6b");
    pz.addColorStop(1, "#06231b");
    for (const [d, a] of [[1, 1], [0.94, 0.9]]) {
      g.globalAlpha = a;
      g.fillStyle = d === 1 ? "#b6f5da" : pz;
      g.beginPath();
      g.ellipse(px, py, W * 0.95 * d, H * 0.05 * (d === 1 ? 1 : 0.9), 0, 0, 7);
      g.fill();
    }
    g.globalAlpha = 1;
    for (let i = 0; i < 4; i++) {
      const f = (w * 1.6 + i / 4) % 1;
      g.strokeStyle = `rgba(200,255,230,${0.5 * (1 - f) * b})`;
      g.lineWidth = 2;
      g.beginPath();
      g.ellipse(W * 0.5, py, W * (0.2 + f * 0.55), H * (0.012 + f * 0.03), 0, 0, 7);
      g.stroke();
    }
    const sl = b * Math.sin((w - hit) * 11) * 0.16 * Math.max(0.3, 1 - (w - hit)),
      x = W * 0.5 + Math.sin(w * 80) * tre,
      cade = Math.max(0, 1 - w / 0.13) ** 2 * H * 0.2,
      po = T.mescola(T.mescola(T.pose.atterra, T.pose.corre, tra(w, 0.1, 0.28)), { ...T.pose.vola, pd: [-24, 0], pa: [26, -9], t: [0, -1, -5] }, b * (0.5 + 0.5 * Math.sin((w - hit) * 13)) * 0.9);
    const fig = (sy, a) => {
      g.globalAlpha = a;
      tizio(x, y0 - cade + 3 * sc + (sy < 0 ? 8 * sc : 0), sc, po, { ruote: w * 60, giro: sl * (sy < 0 ? -1 : 1), sy, faccia: "s" });
      g.globalAlpha = 1;
    };
    fig(-0.8, 0.3);
    ombra(x, y0 + 4 * sc, 40 * sc, 0.5);
    fig(1, 1);
    /* la lama d'acqua: due ali che si aprono */
    if (b > 0) {
      const e = w - hit,
        k = Math.min(1, e / 0.34),
        al = Math.max(0, 1 - Math.max(0, e - 0.3) / 0.6);
      const Lx = Math.min(W, H * 0.95),
        alz = H * (v ? 0.5 : 0.31) * Math.sin(Math.min(1, e / 0.72) * PI * 0.75 + 0.2);
      for (const d of [-1, 1]) {
        const X = x + d * 17 * sc;
        /* il corpo dell'acqua, trasparente, col bordo strappato */
        for (const [n, c0, c1] of [[1, "rgba(22,92,70,.8)", "rgba(120,220,178,.1)"], [0.68, "rgba(60,160,122,.75)", "rgba(196,255,230,.28)"]]) {
          const q = g.createLinearGradient(0, py, 0, py - alz * n);
          q.addColorStop(0, c0);
          q.addColorStop(1, c1);
          g.globalAlpha = al;
          g.fillStyle = q;
          g.beginPath();
          g.moveTo(X - d * 5 * sc, py + 8);
          for (let i = 0; i <= 18; i++) {
            const f = i / 18,
              o = 0.72 + 0.28 * Math.sin(i * 2.7 + n * 5 + e * 5) * Math.cos(i * 1.3);
            g.lineTo(X + d * Lx * (0.02 + 0.66 * f * k) * (0.6 + 0.4 * n), py - alz * n * o * Math.sin(PI * (0.16 + 0.8 * f)) * (1 - 0.35 * f));
          }
          g.lineTo(X + d * Lx * 0.5 * k, py + 8);
          g.fill();
        }
        /* i fili e le gocce che si staccano */
        g.lineCap = "round";
        for (let i = 0; i < 34; i++) {
          const c = ((i * 29) % 34) / 34,
            n = 0.35 + 0.65 * Math.abs(Math.sin(i * 2.4 + 1)),
            L = Lx * (0.06 + 0.72 * c) * k,
            h = alz * n * (1.12 - 0.55 * c),
            x0 = X + d * (c * 6 - 3) * sc;
          g.globalAlpha = al * (0.35 + 0.5 * n);
          g.strokeStyle = i % 3 ? "rgba(188,246,220,.85)" : "rgba(90,196,150,.9)";
          g.lineWidth = sc * (0.22 + 0.5 * ((i * 7) % 5) / 5);
          g.beginPath();
          g.moveTo(mix(x0, X + d * L, 0.25 + 0.4 * (1 - k)), py - h * (0.45 + 0.1 * (i % 3)));
          g.quadraticCurveTo(X + d * L * 0.55, py - h * 1.02, X + d * L, py - h);
          g.stroke();
          const r = sc * (0.35 + ((i * 11) % 7) / 9);
          g.fillStyle = "rgba(120,214,170,.9)";
          g.beginPath();
          g.ellipse(X + d * L * (1.1 + 0.1 * (i % 3)), py - h * (1.06 + 0.07 * (i % 4)) + e * e * 90, r * 0.8, r * 1.15, d * 0.5, 0, 7);
          g.fill();
          g.fillStyle = "rgba(238,255,247,.95)";
          g.beginPath();
          g.arc(X + d * L * (1.1 + 0.1 * (i % 3)) - r * 0.25, py - h * (1.06 + 0.07 * (i % 4)) + e * e * 90 - r * 0.4, r * 0.28, 0, 7);
          g.fill();
        }
      }
      /* il velo basso davanti alle ruote */
      g.globalAlpha = al * 0.75 * k;
      g.fillStyle = "rgba(128,226,182,.6)";
      g.beginPath();
      g.moveTo(x - W * 0.5 * k, py + 8);
      for (let i = 0; i <= 14; i++) g.lineTo(x + (i / 14 - 0.5) * W * k, py - H * 0.035 * k * (0.4 + 0.6 * Math.abs(Math.sin(i * 2.1 + e * 9))));
      g.lineTo(x + W * 0.5 * k, py + 8);
      g.fill();
      g.globalAlpha = 1;
      if (e < 0.5) for (const d of [-1, 1]) spruzza(x + d * 22 * sc, py, Math.ceil(dt * 260), d * 330 - 60, -560, 420, 7, 0.8);
      else spruzza(x - 22 * sc, py, Math.ceil(dt * 60), -380, -200, 200, 6, 0.6);
    }
    gocce(dt, 1500);
    pioggia(u, 0.9, 0.24);
  };
  /* I. fuori dalla pozzanghera: sbanda, si riprende, e dietro c'è la guardia */
  const pozza = (x, y0, w) => {
    const q = g.createLinearGradient(0, y0, 0, y0 + 14 * K * zf);
    q.addColorStop(0, "#a7f0d2");
    q.addColorStop(0.3, "#2f8a6b");
    q.addColorStop(1, "#0a2a21");
    g.fillStyle = q;
    g.beginPath();
    g.ellipse(x, y0 + 8 * K * zf, w, 7 * K * zf, 0, 0, 7);
    g.fill();
  };
  const scenaF = (u, dt) => {
    const v = W > H,
      w = u - F,
      Z = 1.72 * K * zf,
      y0 = Y0(),
      fx = W * (v ? 0.66 : 0.74),
      x = fx - W * 0.2 * (1 - tra(w, 0, 1.0)),
      e = 1 - tra(w, 0.15, 1.15),
      on = Math.sin(w * 11),
      px = W * 0.42 - (strada(u) - strada(F)) * K * zf;
    pozza(px, y0, 120 * K * zf);
    pozza(px + 330 * K * zf, y0, 62 * K * zf);
    const sb = { ...T.pose.vola, pd: [-20, 0], pa: [22, -7 - 5 * on], md: [-30, -20 + 22 * on], ma: [30, -20 - 22 * on], t: [0, 0, -3 - 3 * on], b: [-8, -50], s: -30 + 44 * on },
      po = T.mescola(T.pose.corre, T.mescola(T.pose.atterra, sb, 0.85), e);
    /* la guardia: la pozzanghera la prende anche lui, le gambe girano a vuoto */
    const gx = W * mix(-0.42, v ? 0.2 : 0.13, tra(w, 0.35, 1.25)) + Math.sin(u * 3) * 3 * (1 - tra(w, 1.9, 2.3)),
      sci = Math.sin(clamp((w - 0.72) / 0.8, 0, 1) * PI),
      f = t * 13 + 26 * tra(w, 0.72, 1.5);
    ombra(gx, y0 + 4 * K, 34 * K * zf);
    g.save();
    g.translate(gx, y0 + 4 * K);
    g.scale(K * 1.06 * zf, K * 1.06 * zf);
    const pg = corsaG(f);
    pg.s = mix(26, -34, sci);
    pg.c = mix(-12, 20, sci);
    pg.ma = [mix(pg.ma[0], 20, sci), mix(pg.ma[1], -34, sci)];
    pg.md = [mix(pg.md[0], -30, sci), mix(pg.md[1], -20 + 14 * Math.sin(u * 30), sci)];
    T.disegna(g, "guardia", pg, t, { piedi: 1 });
    g.restore();
    if (sci > 0.2) spruzza(gx, y0, Math.ceil(dt * 120 * sci), -180, -240, 200, 4.5, 0.5);
    ombra(x, y0 + 3 * K, 40 * K * zf, 0.55);
    g.save();
    g.beginPath();
    g.rect(0, y0 + 3, W, H);
    g.clip();
    g.globalAlpha = 0.2;
    tizio(x, y0 + 6 * K, Z, po, { sy: -0.9, ruote: u * 46 });
    g.restore();
    g.globalAlpha = 1;
    tizio(x, y0, Z, po, { faccia: w < 0.75 ? "s" : w < 1.5 ? "v" : "", giro: 0.3 * on * e, ruote: u * 46, vento: -0.05 * on * e, alza: 0.2 * e });
    if (e > 0.02) spruzza(x - 22 * Z * 0.6, y0, Math.ceil(dt * 260 * e), -420, -230, 200, 4.5, 0.55);
    gocce(dt, 1200, y0 + 14, 120);
    pioggia(u, 1 - 0.4 * tra(w, 1.6, 2.3));
  };
  /* le parole, come nel resto del gioco */
  const scrivi = (d, k) => {
    const a = clamp(k / 0.16, 0, 1),
      c = Math.round(W > H ? clamp(H * 0.08, 20, 38) : clamp(W * 0.08, 22, 42));
    g.save();
    g.font = `900 ${c}px Archivo, system-ui, sans-serif`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    const tot = g.measureText(d).width,
      R = tot > W * 0.88 ? [d.slice(0, d.lastIndexOf(" ")), d.slice(d.lastIndexOf(" ") + 1)] : [d];
    g.globalAlpha = a;
    g.translate(W / 2, W > H ? H * 0.915 : H * 0.885);
    g.scale(1.16 - 0.16 * a, 1.16 - 0.16 * a);
    g.shadowColor = "rgba(3,8,4,.95)";
    g.shadowBlur = c * 0.5 * DP;
    g.fillStyle = "#fff";
    R.forEach((q, i) => {
      const y = (i - (R.length - 1) / 2) * c * 1.1;
      g.fillText(q, 0, y);
      g.fillText(q, 0, y);
    });
    g.restore();
  };
  /* il titolo, lo stesso della copertina in Home */
  const titolo = u => {
    const a = tra(u, 0.35, 0.75) * (1 - tra(u, 2.05, 2.4));
    if (a < 0.01) return;
    const c = W > H ? clamp(H * 0.15, 40, 110) : W * 0.145,
      y = W > H ? H * 0.2 : Math.max(150, H * 0.2);
    g.save();
    const o = g.createLinearGradient(0, 0, 0, y + c * 1.6);
    o.addColorStop(0, "rgba(4,9,5,.9)");
    o.addColorStop(0.55, "rgba(4,9,5,.66)");
    o.addColorStop(1, "rgba(4,9,5,0)");
    g.globalAlpha = a;
    g.fillStyle = o;
    g.fillRect(0, 0, W, y + c * 1.6);
    g.font = `900 ${Math.round(c)}px Archivo, system-ui, sans-serif`;
    if ("letterSpacing" in g) g.letterSpacing = -c * 0.045 + "px";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillStyle = "#fff";
    g.fillText("Skate Drop", W / 2, y + (1 - tra(u, 0.35, 0.75)) * 16);
    g.restore();
  };
  const SCENE = [[A, scenaA], [B, scenaB], [C, scenaC], [D, scenaD], [E, scenaE], [TUB, scenaT], [G, scenaG], [P, scenaP], [F, scenaF]];
  const disegna = (g_, u, dt, q) => {
    if (!I) return;
    g = g_;
    ({ W, H, K, DP, l, T } = q);
    O = q;
    t = u;
    u = ADESSO = clamp(u, 0, DURA);
    dt = clamp(dt || 0, 0, 0.05);
    zf = W > H ? 1.25 : 1.38;
    let n = 0;
    while (n < SCENE.length - 1 && u >= SCENE[n + 1][0]) n++;
    const [da, fai] = SCENE[n];
    if (u < prima || prima < da) part = [];
    if (q.suono && u > prima && u - prima < 0.3) for (const [a, s] of SUONI) prima < a && u >= a && q.suono(s);
    prima = u;
    g.save();
    nuovoPiano();
    fai(u, dt);
    nuovoPiano();
    titolo(u);
    for (const [d, a, b] of TESTI) if (u > a && u < b) scrivi(d, Math.min(u - a, b - u));
    if (u < 0.45) (g.fillStyle = `rgba(0,2,2,${1 - u / 0.45})`), g.fillRect(0, 0, W, H);
    g.restore();
    g.globalAlpha = 1;
    g.globalCompositeOperation = "source-over";
  };
  /* col labirinto, dentro al tubo il colore è già nelle immagini come da lui: lì la pellicola del gioco va a zero */
  const pellicola = (u, labirinto) => (labirinto && u >= TUB && u < G ? 0 : 0.5);
  window.DRPSKFILM = { voce, pellicola, dura: DURA, taglio: TAGLIO, prepara, disegna, citta: u => (u < G || (u >= P && u < F) ? null : strada(u)) };
})();
