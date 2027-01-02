/* LA MAPPA DI DROP THE SILENCE È UNO SCHIZZO (Luca, 1 gen 2027: "una goccia che cade nell'acqua, che fa schizzi").
   In basso la goccia tocca l'acqua e fa la corona; i rivoli che saltano su sono le strade, le gocce dove si incontrano sono le tappe. Tappe e bivi li decide sempre giocoregole.js: qui si disegna e basta.
   È acqua calcolata: di ogni strada si sa quanto è lontano ogni punto (campo), dove due rivoli si toccano si fondono, e dalla pendenza escono riflessi e rifrazione della città vera dietro. Un disegno solo, fermo, sul processore: niente scheda grafica, così regge anche dove manca.
   DRPGC({ raf }) -> { disegna, goccia, rivolo } */
window.DRPGC = D0 => {
  "use strict";
  const raf = D0.raf;
  const caso = s => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646,
    hex = c =>
      c
        .slice(1)
        .match(/../g)
        .map(x => parseInt(x, 16) / 255),
    LUNGO = 14; // quanto si allarga il campo attorno a un rivolo: ombra, luce e fusione
  const tela = (w, h) => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    return c;
  };
  /* la città dietro, letta come colori: serve per quello che si vede attraverso l'acqua e per i riflessi */
  let cit = null;
  const citta = src =>
    cit && cit.src === src
      ? Promise.resolve(cit)
      : new Promise(ok => {
          const i = new Image();
          i.onload = () => ok((cit = { src, i, w: i.naturalWidth, h: i.naturalHeight }));
          /* se la foto non arriva la mappa c'è lo stesso: si specchia una notte verde e arancio */
          i.onerror = () => {
            const c = tela(84, 252),
              x = c.getContext("2d"),
              g = x.createLinearGradient(0, 0, 84, 0);
            g.addColorStop(0, "#0c6a45");
            g.addColorStop(0.5, "#0a1520");
            g.addColorStop(1, "#8a4a10");
            x.fillStyle = g;
            x.fillRect(0, 0, 84, 252);
            ok((cit = { src, i: c, w: 84, h: 252 }));
          };
          i.src = src;
        });
  /* i punti di una strada, a passo fisso, con lo spessore: grossa dove nasce e dove arriva, tirata in mezzo, con qualche gonfiore */
  const punti = (f, R) => {
    const [a, b, c, d, e, g, x, y] = f.b,
      L = Math.hypot(x - a, y - b) * 1.15,
      n = Math.max(6, Math.round(L / 1.6)),
      o = [],
      k1 = R() * 6,
      k2 = 1.5 + R() * 1.5;
    for (let i = 0; i <= n; i++) {
      const t = i / n,
        u = 1 - t,
        m = Math.pow(Math.abs(2 * t - 1), 1.7);
      o.push([
        u * u * u * a + 3 * u * u * t * c + 3 * u * t * t * e + t * t * t * x,
        u * u * u * b + 3 * u * u * t * d + 3 * u * t * t * g + t * t * t * y,
        (f.r0 * u + f.r1 * t) * (0.6 + 0.4 * m) + Math.sin(t * 6.28 * k2 + k1) * 0.55 * (1 - m),
        t
      ]);
    }
    return o;
  };
  /* campo: D distanza dal bordo (negativa dentro), G raggio lì, O quanto è aperta, C quanto è colorata, T quando arriva l'acqua */
  const campo = (W, H) => {
    const N = W * H,
      D = new Float32Array(N).fill(99),
      G = new Float32Array(N).fill(1),
      O = new Float32Array(N),
      C = new Float32Array(N),
      T = new Float32Array(N).fill(9),
      d = new Float32Array(N).fill(99),
      g = new Float32Array(N),
      tt = new Float32Array(N);
    const metti = (P, o, c, t0, t1, K = 7) => {
      let x0 = 1e9,
        y0 = 1e9,
        x1 = 0,
        y1 = 0;
      for (const [x, y, r, t] of P) {
        const q = r + LUNGO,
          a = Math.max(0, Math.floor(x - q)),
          b = Math.min(W - 1, Math.ceil(x + q)),
          e = Math.max(0, Math.floor(y - q)),
          f = Math.min(H - 1, Math.ceil(y + q)),
          tm = t0 + (t1 - t0) * (t || 0);
        x0 = Math.min(x0, a);
        x1 = Math.max(x1, b);
        y0 = Math.min(y0, e);
        y1 = Math.max(y1, f);
        for (let j = e; j <= f; j++)
          for (let i = a; i <= b; i++) {
            const s = Math.sqrt((i - x) * (i - x) + (j - y) * (j - y)) - r,
              k = j * W + i;
            if (s < d[k]) {
              d[k] = s;
              g[k] = r;
              tt[k] = tm;
            }
          }
      }
      for (let j = y0; j <= y1; j++)
        for (let i = x0; i <= x1; i++) {
          const k = j * W + i,
            s = d[k];
          if (s > 98) continue;
          const h = Math.max(0, Math.min(1, 0.5 + (0.5 * (D[k] - s)) / K)); // 1 = vince quello nuovo
          D[k] = D[k] * (1 - h) + s * h - K * h * (1 - h);
          G[k] = G[k] * (1 - h) + g[k] * h;
          O[k] = O[k] * (1 - h) + o * h;
          C[k] = C[k] * (1 - h) + c * h;
          T[k] = Math.min(T[k] > 8 ? tt[k] : T[k] * (1 - h) + tt[k] * h, 9);
          d[k] = 99;
        }
    };
    return { D, G, O, C, T, metti };
  };
  /* luce: dal campo ai colori. F = città già messa al suo posto (stessa misura della tela), E = la stessa, sfocata, per i riflessi */
  const luce = (Q, W, H, k, F, E, col, img, y0, y1) => {
    const w = Math.round(W * k),
      o = img.data,
      { D, G, O, C } = Q,
      ew = E.width,
      eh = E.height,
      ed = E.data,
      fd = F.data,
      fw = F.width,
      fh = F.height,
      fk = fw / W;
    for (let y = y0; y < y1; y++) {
      const fy = Math.min(H - 2.001, y / k),
        j = fy | 0,
        v = fy - j;
      for (let x = 0; x < w; x++) {
        const fx = Math.min(W - 2.001, x / k),
          i = fx | 0,
          p = j * W + i;
        if (D[p] > LUNGO) continue;
        const u = fx - i,
          a = (1 - u) * (1 - v),
          b = u * (1 - v),
          c = (1 - u) * v,
          e = u * v,
          d = D[p] * a + D[p + 1] * b + D[p + W] * c + D[p + W + 1] * e;
        if (d > LUNGO - 1) continue;
        const ap = O[p] * a + O[p + 1] * b + O[p + W] * c + O[p + W + 1] * e,
          cl = C[p] * a + C[p + 1] * b + C[p + W] * c + C[p + W + 1] * e,
          q = (y * w + x) * 4;
        const den = Math.max(0, Math.min(1, 0.5 - d * k * 0.9));
        /* fuori: un filo d'ombra che stacca l'acqua dalla città, o la luce di quella che si può prendere */
        const fu = Math.max(0, 1 - Math.max(0, d) / (LUNGO - 1)),
          om = fu * fu * 0.62,
          al = fu * fu * fu * Math.max(ap * 0.5, cl * 0.42);
        let r1 = ap > cl ? 0.75 : col[0],
          g1 = ap > cl ? 0.95 : col[1],
          b1 = ap > cl ? 1 : col[2];
        const fa = om + al - om * al,
          kf = fa ? al / fa : 0;
        r1 *= kf;
        g1 *= kf;
        b1 *= kf;
        if (den <= 0) {
          o[q] = r1 * 255;
          o[q + 1] = g1 * 255;
          o[q + 2] = b1 * 255;
          o[q + 3] = fa * 255;
          continue;
        }
        const g = G[p] * a + G[p + 1] * b + G[p + W] * c + G[p + W + 1] * e,
          gx = (D[p + 1] - D[p]) * (1 - v) + (D[p + W + 1] - D[p + W]) * v,
          gy = (D[p + W] - D[p]) * (1 - u) + (D[p + W + 1] - D[p + 1]) * u,
          s = Math.max(0, Math.min(1, 1 + d / Math.max(2, g))),
          nx = gx * s,
          ny = gy * s,
          nz = Math.sqrt(Math.max(0.02, 1 - nx * nx - ny * ny)),
          fr = 0.05 + 0.95 * Math.pow(1 - nz, 2.4);
        /* attraverso: la città, piegata e capovolta come in una goccia */
        const rx = Math.max(0, Math.min(fw - 1, ((fx - nx * 46) * fk) | 0)),
          ry = Math.max(0, Math.min(fh - 1, ((fy - ny * 46) * fk) | 0)),
          f = (ry * fw + rx) * 4;
        /* sopra: la città che si specchia */
        const ex = Math.min(ew - 1, ((0.5 + nx * nz * 0.98) * ew) | 0),
          ey = Math.min(eh - 1, ((0.5 + ny * nz * 0.98) * eh) | 0),
          m = (ey * ew + ex) * 4;
        /* due luci: una larga in alto a sinistra, un filo in basso a destra */
        const l1 = Math.max(0, -nx * 0.5 - ny * 0.66 + nz * 0.56),
          sp = Math.pow(l1, 38) * 1.5 + Math.pow(l1, 7) * 0.14,
          l2 = Math.max(0, nx * 0.62 + ny * 0.58 + nz * 0.2),
          bo = Math.pow(l2, 7) * 0.5;
        const co = (F, Ev, cc, w1) => {
          let z = (F / 255) * 1.75 * (1 - s * s * 0.6) + 0.035 * w1;
          z = z * (1 - cl * 0.86) + cc * cl * (0.34 + 0.5 * (1 - s) + 0.3 * Math.max(0, ny));
          z = z * (1 - ap * 0.5) + w1 * ap * (0.34 + 0.2 * s);
          z = z * (1 - fr) + (Ev / 255) * 1.9 * fr + sp + bo * (cl > 0.5 ? cc : w1);
          z *= 0.74 + 0.26 * Math.max(ap, cl);
          return z > 1 ? 1 : z;
        };
        const R = co(fd[f], ed[m], col[0], 0.82),
          V = co(fd[f + 1], ed[m + 1], col[1], 0.95),
          B = co(fd[f + 2], ed[m + 2], col[2], 1),
          A = den + fa * (1 - den);
        o[q] = ((R * den + r1 * fa * (1 - den)) / A) * 255;
        o[q + 1] = ((V * den + g1 * fa * (1 - den)) / A) * 255;
        o[q + 2] = ((B * den + b1 * fa * (1 - den)) / A) * 255;
        o[q + 3] = A * 255;
      }
    }
    return img;
  };
  /* la corona nell'acqua, più le gocce che volano: sempre le stesse per la stessa partita */
  const corona = (Q, x, y, R, nodi) => {
    /* un anello che si alza, la parete davanti, e tante lingue aperte a ventaglio: le più lontane dal centro si piegano in fuori */
    const P = [],
      RX = 62,
      RY = 17;
    for (let i = 0; i <= 120; i++) {
      const a = (i / 120) * 6.283;
      P.push([x + Math.cos(a) * RX, y + Math.sin(a) * RY, 4.4 + Math.sin(a) * 1.8 + Math.sin(a * 9 + 1) * 0.9, 0]);
    }
    Q.metti(P, 0, 0.5, 0, 0);
    P.length = 0;
    for (let i = 0; i <= 80; i++) {
      const t = i / 80,
        q = Math.sin(t * 3.1416);
      P.push([x - RX * 0.95 + RX * 1.9 * t, y + 5 + q * 19, 3 + q * 7 + Math.sin(t * 40) * 1.5 * q, 0]);
    }
    Q.metti(P, 0, 0.5, 0, 0, 9);
    for (let i = 0; i < 17; i++) {
      const dav = i % 3 === 0, // davanti, più corte
        a = (i / 16 - 0.5) * 2.7 + (R() - 0.5) * 0.2,
        l = (dav ? 20 : 34) + R() * (dav ? 16 : 44) * (1 - Math.abs(a) * 0.3),
        x0 = x + Math.sin(a) * RX,
        y0 = y + (dav ? 1 : -1) * Math.cos(a) * RY * 0.8,
        x1 = x0 + Math.sin(a) * l * 0.8,
        y1 = y0 - Math.cos(a * 0.75) * l,
        sp = 2 + R() * 1.6;
      Q.metti(
        punti({ b: [x0, y0, x0 + (x1 - x0) * 0.1, y0 - l * 0.5, x1 - (x1 - x0) * 0.5, y1 + l * 0.12, x1, y1], r0: 8, r1: sp }, R),
        0,
        0.35,
        0,
        0.1,
        9
      );
      Q.metti([[x1, y1, sp + 1.6, 0]], 0, 0.2, 0.1, 0.1, 5);
      if (R() < 0.7) Q.metti([[x1 + Math.sin(a) * (9 + R() * 9), y1 - 9 - R() * 10, 1.4 + R() * 2, 0]], 0, 0.1, 0.1, 0.1, 4);
    }
    /* ogni goccia-tappa schizza un po' di suo: un ricciolo corto, mai verso un'altra tappa */
    nodi.forEach(n => {
      for (const d of [-1, 1]) {
        if (R() < 0.35) continue;
        const a = d * (1 + R() * 0.5),
          l = 9 + R() * 11,
          x0 = n.x + Math.sin(a) * n.r * 0.9,
          y0 = n.y - Math.cos(a) * n.r * 0.9,
          x1 = x0 + Math.sin(a) * l,
          y1 = y0 - l * 0.7;
        const o = n.s === "ora" ? 1 : 0,
          c = n.s === "fa" ? 1 : 0;
        Q.metti(punti({ b: [x0, y0, x0 + (x1 - x0) * 0.5, y0, x1, y1 + l * 0.3, x1, y1], r0: 5, r1: 1.6 }, R), o, c, n.t, n.t, 8);
        Q.metti([[x1 + d * 2, y1 - 1, 2.6 + R(), 0]], o, c, n.t, n.t, 5);
        if (R() < 0.6) Q.metti([[x1 + d * (8 + R() * 6), y1 - 5 - R() * 8, 1.2 + R() * 1.5, 0]], o, c, n.t, n.t, 3);
      }
    });
    const libero = (a, b) => nodi.every(n => Math.hypot(n.x - a, n.y - b) > 44);
    for (let i = 0; i < 46; i++) {
      const v = R(),
        h = v * v,
        a = x + (R() - 0.5) * (150 + h * 420),
        b = y - 30 - h * 620;
      if (a > 8 && a < Q.W - 8 && b > 10 && libero(a, b))
        Q.metti([[a, b, 1.1 + R() * R() * 4.2, 0]], 0, R() < 0.5 * (1 - h) ? 1 : 0, 0.1 + h, 0.1 + h, 4);
    }
  };
  /* la città alla stessa misura e allo stesso posto dello sfondo (cover, ancorata in basso) */
  const sotto = ({ i, w: iw, h: ih }, W, H, LW, M) => {
    const k = 1,
      c = tela(Math.round(W * k), Math.round(H * k)),
      x = c.getContext("2d", { willReadFrequently: true }),
      z = Math.max(LW / iw, M.LH / ih),
      w = iw * z,
      h = ih * z;
    x.scale(k, k);
    x.fillStyle = "#05080d";
    x.fillRect(0, 0, W, H);
    x.drawImage(i, (M.W - w) / 2 - M.x, M.LH - h - M.y, w, h);
    const n = tela(24, 32),
      e = tela(192, 256),
      m = n.getContext("2d"),
      y = e.getContext("2d", { willReadFrequently: true });
    /* rimpicciolita e riallargata: sfocata senza filtri, che su Safari non ci sono */
    m.imageSmoothingQuality = y.imageSmoothingQuality = "high";
    m.drawImage(i, 0, ih * 0.55, iw, ih * 0.45, 0, 0, 24, 32);
    y.drawImage(n, 0, 0, 192, 256);
    return [x.getImageData(0, 0, c.width, c.height), y.getImageData(0, 0, 192, 256)];
  };
  const nitida = () => Math.min(2, window.devicePixelRatio || 1);
  /* scopre il disegno seguendo l'acqua: i punti sono messi in fila per quando arriva lì (T), a ogni fotogramma si aggiungono i nuovi */
  const scopri = (x, img, Q, W, H, k, dura, tempo) =>
    new Promise(ok => {
      const w = img.width,
        h = img.height,
        N = 64,
        mx = Q.tmax,
        da = new Uint32Array(img.data.buffer),
        fuori = x.createImageData(w, h),
        a = new Uint32Array(fuori.data.buffer),
        q = new Uint8Array(w * h),
        conta = new Uint32Array(N + 1),
        su = new Int32Array(N).fill(1e9),
        giu = new Int32Array(N).fill(-1);
      for (let y = 0, p = 0; y < h; y++) {
        const r = Math.min(H - 1, (y / k) | 0) * W;
        for (let i = 0; i < w; i++, p++) {
          if (!da[p]) {
            q[p] = 255;
            continue;
          }
          const b = Math.min(N - 1, Math.max(0, ((Q.T[r + Math.min(W - 1, (i / k) | 0)] / mx) * N) | 0));
          q[p] = b;
          conta[b + 1]++;
          if (y < su[b]) su[b] = y;
          if (y > giu[b]) giu[b] = y;
        }
      }
      for (let b = 0; b < N; b++) conta[b + 1] += conta[b];
      const fila = new Uint32Array(conta[N]),
        c = conta.slice();
      for (let p = 0; p < q.length; p++) if (q[p] !== 255) fila[c[q[p]]++] = p;
      let fatto = 0,
        t0 = 0;
      const passo = t => {
        t0 = t0 || t;
        const v = Math.min(1, (t - t0) / dura),
          fin = Math.ceil(tempo(v) * N);
        let m = 1e9,
          n = -1;
        for (; fatto < fin; fatto++) {
          for (let j = conta[fatto]; j < conta[fatto + 1]; j++) a[fila[j]] = da[fila[j]];
          m = Math.min(m, su[fatto]);
          n = Math.max(n, giu[fatto]);
        }
        if (n >= m) x.putImageData(fuori, 0, 0, 0, m, w, n - m + 1);
        v < 1 && x.canvas.isConnected ? raf(passo) : ok();
      };
      raf(passo);
    });
  return {
    /* tutta la mappa. vista = [alto, basso] di quello che si vede: si disegna prima lì, un pezzo a fotogramma, così il telefono non si ferma mai.
       cade: una promessa; l'acqua sale solo quando la goccia ha toccato */
    async disegna(cv, { W, H, LW, LH, fili, nodi, base, col, seme, src, vista, cade, dura }) {
      const I = await citta(src);
      if (!I || !cv.isConnected) return;
      W = Math.round(W);
      const R = caso(seme || 7),
        t0 = performance.now(),
        Q = campo(W, H),
        C = hex(col);
      Q.W = W;
      fili.forEach(f => Q.metti(punti(f, R), f.s === "ora" ? 1 : 0, f.s === "fa" ? 1 : 0, f.t0, f.t1));
      nodi.forEach(n => Q.metti([[n.x, n.y, n.r, 0]], n.s === "ora" ? 1 : 0, n.s === "fa" ? 1 : 0, n.t, n.t, 9));
      base && corona(Q, base.x, base.y, R, nodi); // senza base: solo strade e tappe (Trap Ten)
      /* telefono lento: un po' meno nitida, subito pronta */
      const k = performance.now() - t0 > 130 ? Math.min(1.5, nitida()) : nitida(),
        [F, E] = sotto(I, W, H, LW, { W, LH, x: 0, y: 0 });
      Q.tmax = nodi.reduce((a, n) => Math.max(a, n.t), 0) + 1;
      cv.width = Math.round(W * k);
      cv.height = Math.round(H * k);
      const x = cv.getContext("2d"),
        h = cv.height,
        img = x.createImageData(cv.width, h),
        FA = 24,
        da = Math.max(0, Math.floor((vista[0] * k) / FA)),
        a = Math.min(Math.ceil(h / FA), Math.ceil((vista[1] * k) / FA)),
        fasce = [];
      for (let i = da; i < a; i++) fasce.push(i);
      for (let i = da - 1; i >= 0; i--) fasce.push(i);
      for (let i = a; i * FA < h; i++) fasce.push(i);
      for (let i = 0; i < fasce.length;) {
        const t = performance.now();
        do {
          const y = fasce[i] * FA,
            z = Math.min(h, y + FA);
          luce(Q, W, H, k, F, E, C, img, y, z);
          if (!cade) x.putImageData(img, 0, 0, 0, y, cv.width, z - y);
          i++;
          if (!cade && i === a - da) cv.classList.add("si");
        } while (i < fasce.length && performance.now() - t < 11);
        if (i < fasce.length) await new Promise(raf);
        if (!cv.isConnected) return;
      }
      if (!cade) return;
      await cade();
      cv.classList.add("si");
      return scopri(x, img, Q, W, H, k, dura, v => 1 - Math.pow(1 - v, 1.7));
    },
    /* la goccia che cade: la stessa acqua, a forma di goccia */
    goccia(cv, { col, LW, LH, W, H, src }) {
      if (!cit || cit.src !== src) return;
      const w = 64,
        h = 92,
        k = nitida(),
        Q = campo(w, h),
        P = [];
      for (let i = 0; i <= 40; i++) {
        const t = i / 40;
        P.push([w / 2, 16 + t * 46, 1.2 + Math.pow(t, 1.5) * 15, 0]);
      }
      Q.metti(P, 0, 0.55, 0, 0);
      const [F, E] = sotto(cit, w, h, LW, { W, LH, x: W / 2 - w / 2, y: H * 0.72 });
      cv.width = w * k;
      cv.height = h * k;
      const x = cv.getContext("2d");
      x.putImageData(luce(Q, w, h, k, F, E, hex(col), x.createImageData(cv.width, cv.height), 0, cv.height), 0, 0);
    },
    /* il colore che corre lungo la strada scelta, fino alla goccia-tappa */
    rivolo(cv, f, n, { col, LW, LH, W, src, dura }) {
      if (!cit || cit.src !== src) return;
      const X = [f.b[0], f.b[2], f.b[4], f.b[6]],
        Y = [f.b[1], f.b[3], f.b[5], f.b[7]],
        x0 = Math.floor(Math.min(...X) - 44),
        y0 = Math.floor(Math.min(...Y) - 44),
        w = Math.ceil(Math.max(...X) + 44) - x0,
        h = Math.ceil(Math.max(...Y) + 30) - y0,
        k = Math.min(1.5, nitida()),
        Q = campo(w, h);
      Q.metti(punti({ ...f, b: f.b.map((v, i) => v - (i % 2 ? y0 : x0)), r0: f.r0 + 1, r1: f.r1 + 1 }, caso(5)), 0, 1, 0, 1);
      if (n) Q.metti([[n.x - x0, n.y - y0, n.r + 1, 0]], 0, 1, 1, 1, 9);
      Q.tmax = 1.02;
      cv.style.cssText = `left:${x0}px;top:${y0}px;width:${w}px;height:${h}px`;
      cv.width = Math.round(w * k);
      cv.height = Math.round(h * k);
      const [F, E] = sotto(cit, w, h, LW, { W, LH, x: x0, y: y0 }),
        x = cv.getContext("2d");
      return scopri(x, luce(Q, w, h, k, F, E, hex(col), x.createImageData(cv.width, cv.height), 0, cv.height), Q, w, h, k, dura, v => v);
    }
  };
};
