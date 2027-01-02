/* SKATE DROP, L'ACQUEDOTTO: LA SCENA (Luca, 2 gen 2027: "graficamente appagante la fuga dal labirinto dell'acquedotto", "tutti quanti fatti di acciaio").
   Le regole stanno in skateacquaregole.js. Qui si disegna e basta: il gioco (skate.js) chiama passo e disegna, e gli passa il dito.
   L'ACCIAIO è un pezzo di tubo solo, in due versioni: "buio" e "luce" (Blender, jerks/skate/acquedotto/acq.py). Si piega lungo le curve e si stampa a quadri, una volta. Dove batte una luce si vede "luce" ritagliata dal suo alone: per questo torce e lampade sembrano riflettersi davvero.
   DRPSKACQ.prepara({W, H, K, DP, l, citta, carica}) → Promise; DRPSKACQ.apri({liv, citta, l, T, suono, seme}) → partita: passo(dt), disegna(g), giu(), su(), spinta(), misura({W, H, K, DP}), ev, fine */
(() => {
  const R = window.DRPSKACQR,
    TAU = 6.28319,
    PET = [88, 244, 190],
    AMB = [255, 172, 70],
    ROS = [255, 44, 30],
    TOR = [255, 214, 150],
    clamp = (v, a, b) => Math.max(a, Math.min(b, v)),
    liscio = k => k * k * (3 - 2 * k),
    rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`,
    tela = (w, h) => {
      const c = document.createElement("canvas");
      c.width = Math.max(1, Math.round(w));
      c.height = Math.max(1, Math.round(h));
      return c;
    },
    NOMI = ["acq-buio", "acq-luce", "acq-anello", "acq-grata", "acq-valvola", "acq-fondo", "lattina"],
    IM = {},
    /* il pezzo di tubo: 480 x 290 punti del gioco, due punti dell'immagine l'uno */
    TX = 2,
    LARGO = 480,
    BORDO = 30, // dal bordo dell'immagine al fondo su cui si corre
    MURO = 16,
    Q = 512; // i quadri stampati
  let M = null; // le misure dello schermo
  const misure = ({ W, H, K, DP }) => {
    const alto = H >= W;
    M = { W, H, K, DP, alto, q: alto ? W / 455 : Math.min(H / 480, W / 860), f: 1.72 * K * (alto ? 1.38 : 1.25) };
  };
  const aloni = {};
  /* un alone morbido già pronto: si copia e basta */
  const alone = c => {
    const k = c.join();
    if (aloni[k]) return aloni[k];
    const o = tela(128, 128),
      g = o.getContext("2d"),
      a = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    for (let i = 0; i <= 8; i++) a.addColorStop(i / 8, rgba(c, (1 - i / 8) ** 2.1));
    g.fillStyle = a;
    g.fillRect(0, 0, 128, 128);
    return (aloni[k] = o);
  };
  /* un tubo verticale vicinissimo, fuori fuoco: preso dalla sala e sfumato */
  let pil = null;
  const pilastro = () => {
    if (pil) return pil;
    const im = IM["acq-fondo"],
      o = tela(36, 90),
      g = o.getContext("2d"),
      k = im.width / 1280;
    g.drawImage(im, 196 * k, 0, -156 * k, 360 * k, 3, 0, 30, 90);
    g.fillStyle = "rgba(0,6,6,.45)";
    g.fillRect(0, 0, 36, 90);
    const a = g.createLinearGradient(0, 0, 36, 0);
    [[0, 0], [0.16, 1], [0.84, 1], [1, 0]].forEach(([x, v]) => a.addColorStop(x, `rgba(0,0,0,${v})`));
    g.globalCompositeOperation = "destination-in";
    g.fillStyle = a;
    g.fillRect(0, 0, 36, 90);
    return (pil = o);
  };
  const prepara = async o => {
    misure(o);
    await Promise.all(NOMI.map(async n => IM[n] || (IM[n] = await o.carica(n))));
    const t = [["tizio-", o.l, o.T || window.DRPTIZI], ["tizio-", "guardia", o.T || window.DRPTIZI]];
    if (t[0][2] && !t[0][2].pronto(o.l)) {
      const [a, b] = await Promise.all([o.carica("tizio-" + o.l), o.carica("fronte-" + o.l)]);
      t[0][2].metti(o.l, a);
      t[0][2].mettiFronte(o.l, b);
    }
    t[0][2] && t[0][2].metti("guardia", await o.carica("tizio-guardia"));
    alone(PET), alone(AMB), alone(ROS), alone(TOR), alone([34, 224, 122]);
  };

  const apri = o => {
    const liv = clamp(Math.round(o.liv || 1), 1, 10),
      n = o.lab || Math.ceil(liv / 2),
      CI = ["napoli", "roma", "pavia", "bologna", "genova", "milano"],
      seme = o.seme !== undefined ? o.seme : Math.max(0, CI.indexOf(o.citta)) * 2 + ((liv + 1) % 2) + (CI.indexOf(o.citta) < 0 ? 8 + String(o.citta || "").length : 0),
      p = R.fai(n, seme),
      s = R.nuova(p),
      T = o.T || window.DRPTIZI,
      r = R.caso(seme * 31 + n),
      P = { ev: [], fine: null, s, p };
    let t = 0,
      resto = 0,
      quadri = new Map(),
      cam = null,
      posa = T.pose.corre,
      tocco = 0,
      spark = [],
      scossa = 0,
      tetaV = 0,
      sxV = 1,
      att = 0, // quanto è appena atterrato
      spi = 0,
      male = 0,
      bene = 0,
      lento = 0,
      onde = [];

    /* ---------- L'ACCIAIO ---------- */
    /* ogni tubo a fette: fondo e soffitto, da dove a dove nell'immagine. Dritto = fette lunghe, in curva corte */
    const fette = [];
    const affetta = e => {
      let u = 0;
      e.f = [];
      for (const tr of e.T) {
        let i = 0;
        while (i < tr.length - 1) {
          let j = i + 1;
          const a = tr[i],
            dir = (x, y) => Math.atan2(tr[y][1] - tr[x][1], tr[y][0] - tr[x][0]);
          if (!tr.curva && !tr.giro) while (j < tr.length - 1 && Math.abs(Math.sin(dir(j, j + 1) - dir(i, i + 1))) < 0.03 && Math.hypot(tr[j + 1][0] - a[0], tr[j + 1][1] - a[1]) < 120) j++;
          else j = Math.min(tr.length - 1, i + 2);
          const b = tr[j];
          /* un pezzo dritto lungo si taglia dove finisce l'immagine */
          const L = Math.max(Math.hypot(b[0] - a[0], b[1] - a[1]), Math.hypot(b[2] - a[2], b[3] - a[3])),
            k = Math.ceil(L / 120);
          for (let z = 0; z < k; z++) {
            const m = (q, w) => q.map((v, c) => v + (w[c] - v) * (z / k)),
              m1 = (q, w) => q.map((v, c) => v + (w[c] - v) * ((z + 1) / k)),
              A = m(a, b),
              B = m1(a, b),
              l = L / k,
              u0 = u % LARGO;
            const f = { A, B, l, u: u0 + l > LARGO ? 0 : u0, e, x0: Math.min(A[0], B[0], A[2], B[2]) - 40, x1: Math.max(A[0], B[0], A[2], B[2]) + 40, y0: Math.min(A[1], B[1], A[3], B[3]) - 40, y1: Math.max(A[1], B[1], A[3], B[3]) + 40 };
            u = f.u + l;
            fette.push(f);
            e.f.push(f);
          }
          i = j;
        }
      }
      /* il fondo su cui si corre: a parte, così ai bivi resta sopra a tutto */
      e.fondo = [];
      const da = e.dopoVuoto || 0;
      let s0 = da,
        v = 0;
      const fine = e.esce ? e.len + 900 : e.len;
      while (s0 < fine - 1) {
        const a = R.dove(e, s0);
        let d = 12;
        while (d < 96 && s0 + d < fine && Math.abs(Math.sin(R.dove(e, s0 + d).a - a.a)) < 0.04) d += 12;
        d = Math.min(d, fine - s0);
        const b = R.dove(e, s0 + d),
          mezzo = s0 + d / 2;
        if (!e.aria.some(([x, y]) => mezzo > x && mezzo < y)) {
          const u0 = v % LARGO;
          e.fondo.push({ A: [a.x, a.y], B: [b.x, b.y], m: a.m, l: d, u: u0 + d > LARGO ? 0 : u0, x0: Math.min(a.x, b.x) - 30, x1: Math.max(a.x, b.x) + 30, y0: Math.min(a.y, b.y) - 30, y1: Math.max(a.y, b.y) + 30 });
          v = u0 + d > LARGO ? d : v + d;
        }
        s0 += d;
      }
    };
    for (const q of p.nodi) for (const v of q.vie) if (v.dove === "dritto") v.e.dopoVuoto = q.vuoto;
    /* ai bivi i tubi si aprono uno nell'altro sempre nello stesso ordine: sotto, dritto, sopra */
    const piano = e => {
      for (const q of p.nodi) for (const v of q.vie) if (v.e === e) return v.dove === "su" ? 3 : v.dove === "dritto" ? 2 : 0;
      return 1;
    };
    [...p.tubi].sort((a, b) => piano(a) - piano(b)).forEach(affetta);

    /* le luci fisse: lampade in gabbia, il rosso delle grate, e la luce dell'uscita che entra dalla strada buona */
    const luci = [],
      anelli = [],
      scritte = [];
    for (const e of p.tubi) {
      const passo = 620;
      for (let x = 260 + r() * 160; x < e.len - 120; x += passo + r() * 120) {
        const q = R.dove(e, x, 196);
        if (e.aria.some(([a, b]) => x > a - 60 && x < b + 240) || e.giri.some(([a, b]) => x > a && x < b)) continue;
        /* nei vicoli ciechi è quasi tutto spento */
        luci.push({ x: q.x, y: q.y, r: 300, c: AMB, k: e.buona ? 0.5 : 0.2, lampada: 1, a: q.a, m: q.m });
      }
      if (e.grata) {
        const q = R.dove(e, e.len - 60, 130);
        luci.push({ x: q.x, y: q.y, r: 330, c: ROS, k: 0.85 });
      }
      for (let x = e === p.strada[0] ? 200 : 720; x < e.len - 80; x += 960) if (!e.aria.some(([a, b]) => x > a - 120 && x < b + 560)) anelli.push(R.dove(e, x, R.ALTO / 2));
      for (const [a, b] of e.giri) for (const x of [a - 30, b + 30]) anelli.push(R.dove(e, x, R.ALTO / 2));
      if (e.buona) for (let x = 420 + r() * 300; x < e.len - 200; x += 900 + r() * 500) if (!e.aria.some(([a, b]) => x > a - 200 && x < b + 560) && !e.giri.some(([a, b]) => x > a - 150 && x < b + 150)) scritte.push({ ...R.dove(e, x, 104), k: Math.floor(r() * 4) });
    }
    for (const q of p.nodi) for (const v of q.vie) v.dove === "dritto" || anelli.push({ ...R.dove(v.e, 10, R.ALTO / 2), b: 1 });
    for (const q of p.nodi) {
      const v = q.vie[q.giusta];
      for (let i = 0; i < 4; i++) {
        const w = R.dove(v.e, 90 + i * 170, 112);
        luci.push({ x: w.x, y: w.y, r: 330, c: PET, k: (0.95 - i * 0.16) * p.luce });
      }
    }
    {
      const e = p.strada[p.strada.length - 1];
      for (let i = 0; i < 4; i++) {
        const w = R.dove(e, e.len - 20 - i * 190, 110);
        luci.push({ x: w.x, y: w.y, r: 380, c: [150, 225, 255], k: 0.8 - i * 0.18 });
      }
    }

    const davanti = p.strada.slice(1).filter((e, i) => i % 2 === 0).map(e => R.dove(e, 250)).filter(q => Math.abs(Math.cos(q.a)) > 0.3);

    /* una fetta: l'immagine stesa tra due sezioni. y0 e h in punti del gioco, dall'alto */
    const stendi = (g, im, B, X, Y, f, su, h, dx = f.l < 30 ? 2.2 : 0.8) => {
      const A = f.A,
        C = f.B,
        w = f.l,
        /* asse lungo il tubo (preso in mezzo) e asse dal soffitto al fondo */
        mx = ((C[0] + C[2] - A[0] - A[2]) / 2 / w) * B,
        my = (-(C[1] + C[3] - A[1] - A[3]) / 2 / w) * B,
        fx = ((A[0] - A[2] + C[0] - C[2]) / 2 / R.ALTO) * B,
        fy = (-(A[1] - A[3] + C[1] - C[3]) / 2 / R.ALTO) * B,
        k = (Math.max(Math.hypot(C[0] - A[0], C[1] - A[1]), Math.hypot(C[2] - A[2], C[3] - A[3]), w) / w / Math.hypot(mx, my)) * B * (f.l < 30 ? 1.12 : 1),
        ox = ((A[0] + C[0] + A[2] + C[2]) / 4 - X) * B,
        oy = (Y - (A[1] + C[1] + A[3] + C[3]) / 4) * B;
      g.setTransform(mx * k, my * k, fx, fy, ox, oy);
      const u = clamp(f.u - dx, 0, LARGO - w),
        W = Math.min(LARGO - u, w + dx * 2);
      g.drawImage(im, u * TX, su * TX, W * TX, h * TX, -w / 2 - dx, su - BORDO - R.ALTO / 2, W, h);
    };
    const striscia = (g, im, B, X, Y, f, su = 12, giu = 20) => {
      const w = f.l,
        ax = ((f.B[0] - f.A[0]) / w) * B,
        ay = (-(f.B[1] - f.A[1]) / w) * B,
        /* in giù rispetto a chi corre */
        nx = -ay * f.m,
        ny = ax * f.m;
      g.setTransform(ax, ay, nx, ny, (f.A[0] - X) * B, (Y - f.A[1]) * B);
      const y = BORDO + R.ALTO - su;
      g.drawImage(im, f.u * TX, y * TX, Math.min(LARGO - f.u, w + 1) * TX, (su + giu) * TX, 0, -su, Math.min(LARGO - f.u, w + 1), su + giu);
    };
    const dentro = (f, x0, x1, y0, y1) => f.x1 > x0 && f.x0 < x1 && f.y1 > y0 && f.y0 < y1;
    const tubi = (g, im, B, X, Y, L) => {
      const x1 = X + L,
        y0 = Y - L,
        v = fette.filter(f => dentro(f, X, x1, y0, Y));
      if (!v.length) return 0;
      for (const f of v) stendi(g, im, B, X, Y, f, BORDO - MURO - 1, R.ALTO + MURO * 2 + 2);
      for (const f of v) stendi(g, im, B, X, Y, f, BORDO - 0.5, R.ALTO + 1);
      return v.length;
    };
    const pavimenti = (g, im, B, X, Y, L) => {
      for (const e of p.tubi) for (const f of e.fondo) if (dentro(f, X, X + L, Y - L, Y)) striscia(g, im, B, X, Y, f);
      /* il gradino ai bivi: la parete che scende, e il labbro tondo */
      for (const q of p.nodi) {
        if (Math.abs(q.x - X - L / 2) > L / 2 + 160 || Math.abs(q.y - Y + L / 2) > L / 2 + 160) continue;
        if (q.tipo !== "gradino") striscia(g, im, B, X, Y, { A: [q.x, q.y], B: [q.x, q.y - R.BUCA], l: R.BUCA, u: 20, m: q.d }, 2, 15);
      }
    };
    const labbri = (g, B, X, Y) => {
      g.setTransform(B, 0, 0, -B, -X * B, Y * B);
      const palla = (x, y, c) => {
        const a = g.createRadialGradient(x - 3, y - 4, 1, x, y - 8, 11);
        a.addColorStop(0, "#e9f6f6");
        a.addColorStop(0.35, c);
        a.addColorStop(1, "#0a1416");
        g.fillStyle = a;
        g.beginPath();
        g.arc(x, y - 8, 9.5, 0, TAU);
        g.fill();
      };
      for (const q of p.nodi)
        for (const v of q.vie) {
          if (v.dove === "su") palla(q.x, q.y + v.q, "#7f9a9c");
          if (v.dove === "dritto") palla(q.x, q.y, "#7f9a9c"), palla(q.x + q.d * q.vuoto, q.y, "#7f9a9c");
        }
    };
    /* quello che qualcuno ha lasciato sui muri */
    const SCR = [
      g => {
        g.fillStyle = "rgba(34,200,105,.8)";
        g.strokeStyle = "rgba(4,10,8,.9)";
        g.lineWidth = 5;
        g.beginPath();
        g.moveTo(0, -46);
        g.bezierCurveTo(7, -28, 30, -14, 30, 6);
        g.arc(0, 6, 30, 0, Math.PI);
        g.bezierCurveTo(-30, -14, -7, -28, 0, -46);
        g.stroke();
        g.fill();
        g.fillRect(-16, 30, 4, 22);
        g.fillRect(6, 34, 3.4, 30);
      },
      g => {
        g.strokeStyle = "rgba(225,232,220,.72)";
        g.lineWidth = 6;
        g.beginPath();
        g.moveTo(-50, 14);
        for (let i = 0; i < 7; i++) g.lineTo(-36 + i * 14, i % 2 ? 16 : -18);
        g.stroke();
      },
      g => {
        g.strokeStyle = "rgba(86,176,255,.75)";
        g.lineWidth = 6;
        g.beginPath();
        g.arc(0, 0, 38, 0.2, 6.3);
        g.moveTo(-22, 10);
        g.quadraticCurveTo(0, 32, 22, 8);
        for (const x of [-14, 14]) g.moveTo(x - 6, -16), g.lineTo(x + 6, -4), g.moveTo(x + 6, -16), g.lineTo(x - 6, -4);
        g.stroke();
      },
      g => {
        g.strokeStyle = "rgba(255,110,170,.75)";
        g.lineWidth = 6.5;
        g.beginPath();
        g.moveTo(-34, 24);
        g.lineTo(-38, -18);
        g.lineTo(-16, 2);
        g.lineTo(0, -28);
        g.lineTo(16, 2);
        g.lineTo(38, -18);
        g.lineTo(34, 24);
        g.closePath();
        g.stroke();
      }
    ];
    /* la freccia dipinta: solo nel primo acquedotto, dove si impara */
    const FRECCE = n === 1 ? p.nodi.map(q => ({ q, su: q.vie[q.giusta].dove === "su" ? 1 : q.vie[q.giusta].dove === "giu" && q.vie[q.giusta].q ? -1 : 0 })) : [];
    const freccia = (g, f) => {
      const { q, su } = f;
      g.save();
      g.translate(q.x - q.d * 120, -(q.y + 158));
      g.scale(q.d, 1);
      g.lineCap = g.lineJoin = "round";
      g.beginPath();
      g.moveTo(-62, su > 0 ? 34 : 0);
      g.quadraticCurveTo(-4, su > 0 ? 34 : su < 0 ? -2 : su, 40, su > 0 ? -18 : su < 0 ? 40 : 0);
      const a = su > 0 ? -0.86 : su < 0 ? 0.75 : 0;
      for (const k of [-1, 1]) g.moveTo(40, su > 0 ? -18 : su < 0 ? 40 : 0), g.lineTo(40 - Math.cos(a + k * 0.62) * 30, (su > 0 ? -18 : su < 0 ? 40 : 0) - Math.sin(a + k * 0.62) * 30);
      g.restore();
    };

    /* un quadro: lo si stampa quando sta per servire */
    const stampa = (i, j) => {
      const B = M.q * M.DP,
        L = Q / B,
        X = i * L,
        Y = (j + 1) * L,
        c = tela(Q, Q),
        g = c.getContext("2d");
      /* una grata sporge dal suo tubo: anche il quadro accanto, vuoto, ne ha un pezzo */
      const sporge = p.tubi.some(e => e.grata && e.grata[0] > X - 120 && e.grata[0] < X + L + 120 && e.grata[1] + 115 > Y - L - 160 && e.grata[1] + 115 < Y + 160);
      if (!tubi(g, IM["acq-buio"], B, X, Y, L) && !sporge) return { c: null };
      const vicino = (q, d) => q.x > X - d && q.x < X + L + d && q.y > Y - L - d && q.y < Y + d;
      /* le scritte stanno sull'acciaio: si asciugano dentro alla lamiera */
      for (const w of scritte)
        if (vicino(w, 90)) {
          g.setTransform(B, 0, 0, B, (w.x - X) * B, (Y - w.y) * B);
          g.rotate(-w.a + (w.m < 0 ? Math.PI : 0));
          g.lineCap = g.lineJoin = "round";
          g.globalCompositeOperation = "source-atop";
          g.globalAlpha = 0.5;
          SCR[w.k](g);
          g.globalCompositeOperation = "overlay";
          g.globalAlpha = 0.8;
          SCR[w.k](g);
          g.globalAlpha = 1;
          g.globalCompositeOperation = "source-over";
        }
      for (const a of anelli)
        if (vicino(a, 200)) {
          g.setTransform(B, 0, 0, B, (a.x - X) * B, (Y - a.y) * B);
          g.rotate(-a.a);
          g.drawImage(IM["acq-anello"], a.b ? -26 : -36, -170, a.b ? 52 : 72, 340);
        }
      pavimenti(g, IM["acq-buio"], B, X, Y, L);
      labbri(g, B, X, Y);
      /* lo stesso pezzo tutto illuminato, sul nero */
      const lc = tela(Q / 2, Q / 2),
        l = lc.getContext("2d"),
        b = B / 2;
      l.fillRect(0, 0, Q, Q);
      tubi(l, IM["acq-luce"], b, X, Y, L);
      pavimenti(l, IM["acq-luce"], b, X, Y, L);
      /* e le luci fisse ci passano attraverso */
      const mc = tela(Q / 2, Q / 2),
        m = mc.getContext("2d");
      m.fillRect(0, 0, Q, Q);
      m.globalCompositeOperation = "lighter";
      for (const u of luci)
        if (vicino(u, u.r)) {
          m.globalAlpha = Math.min(1, u.k);
          const z = u.r * b * 2;
          m.drawImage(alone(u.c), (u.x - X) * b - z / 2, (Y - u.y) * b - z / 2, z, z);
        }
      m.globalAlpha = 1;
      m.globalCompositeOperation = "multiply";
      m.drawImage(lc, 0, 0);
      m.globalCompositeOperation = "destination-in";
      m.drawImage(c, 0, 0, Q / 2, Q / 2);
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.globalCompositeOperation = "lighter";
      g.drawImage(mc, 0, 0, Q, Q);
      g.globalCompositeOperation = "source-over";
      /* lampade e grate */
      for (const u of luci)
        if (u.lampada && vicino(u, 60)) {
          g.setTransform(B, 0, 0, B, (u.x - X) * B, (Y - u.y) * B);
          g.rotate(-u.a + (u.m < 0 ? Math.PI : 0));
          const k = u.k > 0.3;
          g.fillStyle = "#0b1112";
          g.fillRect(-5, -36, 10, 24);
          g.fillStyle = k ? "#ffdca0" : "#6b4a26";
          g.beginPath();
          g.ellipse(0, 0, 9, 13, 0, 0, TAU);
          g.fill();
          g.strokeStyle = "#11191a";
          g.lineWidth = 2.4;
          g.beginPath();
          g.ellipse(0, 0, 11, 15, 0, 0, TAU);
          g.ellipse(0, 0, 4, 15, 0, 0, TAU);
          g.moveTo(-11, 0);
          g.lineTo(11, 0);
          g.stroke();
        }
      for (const e of p.tubi)
        if (e.grata && vicino({ x: e.grata[0], y: e.grata[1] }, 300)) {
          g.setTransform(B * e.grata[2], 0, 0, B, (e.grata[0] - X) * B, (Y - e.grata[1] - 115) * B);
          g.drawImage(IM["acq-grata"], -105, -150, 210, 300);
        }
      for (const e of p.tubi)
        for (const q of e.cose) {
          const w = R.dove(e, q.s, 0);
          if (!vicino(w, 120)) continue;
          g.setTransform(B, 0, 0, B, (w.x - X) * B, (Y - w.y) * B);
          g.rotate(-w.a + (w.m < 0 ? Math.PI : 0));
          if (q.k === "valvola") g.drawImage(IM["acq-valvola"], -44, -69, 88, 88);
        }
      return { c, l: lc };
    };
    const quadro = (i, j) => {
      const k = i + "," + j;
      let q = quadri.get(k);
      if (!q) quadri.set(k, (q = stampa(i, j))), (fatti += 1);
      q.t = t;
      return q;
    };
    let fatti = 0;

    /* ---------- LE COSE CHE SI MUOVONO ---------- */
    const acqua = e => {
      /* il filo d'acqua sul fondo, in coordinate del mondo */
      const f = new Path2D();
      let su = false;
      const W = {};
      for (let x = e.dopoVuoto || 0; x <= e.len + (e.esce ? 900 : 0); x += 18) {
        if (e.aria.some(([a, b]) => x > a && x < b)) {
          su = false;
          continue;
        }
        const q = R.dove(e, x, 4);
        su ? f.lineTo(q.x, -q.y) : f.moveTo(q.x, -q.y);
        su = true;
      }
      W.f = f;
      W.x0 = Math.min(...e.X);
      W.x1 = Math.max(...e.X) + (e.esce ? 900 : 0);
      W.y0 = Math.min(...e.Y);
      W.y1 = Math.max(...e.Y);
      return W;
    };
    for (const e of p.tubi) e.w = acqua(e);
    /* le cascatelle: dove l'acqua buona cade da un tubo all'altro */
    const cade = [];
    for (const q of p.nodi) if (q.vie[q.giusta].dove === "giu" && q.vie[q.giusta].q) cade.push([q.x + q.d * 12, q.y - 4, R.BUCA - 6]);
    for (const e of p.strada)
      for (const [a] of e.aria) {
        const q = R.dove(e, a - 2);
        cade.push([q.x + q.m * 8, q.y - 4, 330]);
      }

    const scintille = (x, y, n, f = 1, dx = 0) => {
      for (let i = 0; i < n && spark.length < 160; i++) {
        const a = Math.random() * TAU,
          v = (90 + Math.random() * 380) * f;
        spark.push({ x, y, vx: Math.cos(a) * v + dx, vy: Math.abs(Math.sin(a)) * v * 0.9 + 40, t: 0, d: 0.25 + Math.random() * 0.45, c: 0 });
      }
    };
    const spruzza = (x, y, n, f = 1, dx = 0) => {
      for (let i = 0; i < n && spark.length < 200; i++) {
        const a = 0.3 + Math.random() * 2.5,
          v = (60 + Math.random() * 300) * f;
        spark.push({ x: x + (Math.random() - 0.5) * 30, y: y + 3, vx: Math.cos(a) * v + dx, vy: Math.sin(a) * v, t: 0, d: 0.3 + Math.random() * 0.4, c: 1, g: 1.5 + Math.random() * 2.6 });
      }
    };
    const qui = () => {
      const e = s.e;
      if (s.modo === "gira") {
        const q = e.da,
          b = R.dove(q.da, q.da.len - 46),
          k = liscio(clamp(s.tm / 0.42, 0, 1));
        return { x: s.da.x + (b.x - s.da.x) * k, y: s.da.y + (b.y - s.da.y) * k + Math.sin(k * Math.PI) * 26, a: b.a, m: b.m, e };
      }
      const av = s.modo === "va" ? s.v * resto : s.modo === "torna" ? -s.v * resto : 0;
      return { ...R.dove(e, s.s + av, Math.max(s.aria ? -90 : 0, s.h + (s.aria ? s.vh * resto : 0))), e };
    };
    const eventi = () => {
      for (const v of s.ev) {
        P.ev.push(v);
        o.suono && o.suono(v);
        const q = qui(),
          b = R.dove(s.e, clamp(s.s, 0, s.e.len), 0),
          dx = Math.cos(b.a) * s.v * 0.5;
        if (v === "terra") (att = 1), spruzza(b.x, b.y, 16, 0.8, dx * 0.7), scintille(b.x, b.y, 7, 0.5, dx);
        if (v === "salto") spruzza(b.x, b.y, 9, 0.6, 0);
        if (v === "parete") (att = 1), (scossa = 1), scintille(b.x, b.y, 46, 1.2, 0), spruzza(b.x, b.y, 30, 1.1, 0), onde.push({ x: b.x, y: b.y, t: 0, c: TOR });
        if (v === "schizzo") spruzza(b.x, b.y, 46, 1.35, dx), (scossa = 0.4);
        if (v === "inciampa") scintille(b.x, b.y + 20, 24, 0.9, dx), (scossa = 0.7), (male = 0.5);
        if (v === "urto") scintille(q.x, q.y + 50, 54, 1.3, -dx), (scossa = 1.3), (male = 0.7), onde.push({ x: q.x, y: q.y + 60, t: 0, c: ROS });
        if (v === "bene") (bene = 1), onde.push({ x: b.x, y: b.y + 60, t: 0, c: PET });
        if (v === "goccia") onde.push({ x: q.x, y: q.y + 55, t: 0, c: [34, 224, 122] });
        if (v === "frena") spruzza(b.x, b.y, 30, 1, 0), scintille(b.x, b.y, 22, 0.8, 0);
        if (v === "spinta") (spi = 0.4), spruzza(b.x, b.y, 14, 1, -dx);
        if (v === "giu") att = 0.6;
        if (v === "daccapo") (cam = null), (spark = []), (sxV = 1);
        if (v === "fuori") spruzza(b.x, b.y, 24, 1, dx);
      }
      s.ev.length = 0;
    };

    P.giu = () => {
      tocco++;
      R.giu(s);
    };
    P.su = () => R.su(s);
    P.spinta = () => R.spinta(s);
    P.misura = q => {
      misure(q);
      quadri = new Map();
      cam = null;
    };
    P.passo = dt => {
      dt = Math.min(dt, 0.05);
      if (P.fine) return void (t += dt);
      /* la prima volta, davanti al primo bivio, il tempo aspetta il dito */
      const a = s.e.len - s.s;
      lento += ((n === 1 && !tocco && s.e === p.strada[0] && a < 120 && a > 52 && s.modo === "va" ? 1 : 0) - lento) * Math.min(1, dt * 14);
      dt *= 1 - 0.86 * lento;
      t += dt;
      resto += dt;
      while (resto >= R.DT) {
        R.passo(s);
        resto -= R.DT;
        s.ev.length && eventi();
      }
      if (s.fine) P.fine = s.fine;
    };

    /* ---------- L'INQUADRATURA ---------- */
    const inquadra = (q, dt) => {
      const e = s.e,
        va = q.m * (s.modo === "torna" ? -1 : 1),
        nuovo = !cam;
      if (!cam) cam = { x: q.x, y: q.y, fx: M.alto ? 0.34 : 0.34, z: 1, in: 1, r: 0 };
      const k = v => 1 - Math.exp(-dt * v),
        manca = e.esce ? e.len - s.s : 9999,
        giro = e.giri.some(([a, b]) => s.s > a - 260 && s.s < b + 60),
        bivio = e.nodo && e.len - s.s < 620 && s.modo === "va";
      cam.in = Math.max(0, cam.in - dt / 1.25);
      cam.fx += ((va > 0 ? (M.alto ? 0.25 : 0.28) : M.alto ? 0.75 : 0.72) - cam.fx) * k(3.4);
      cam.z += ((giro ? 0.68 : bivio ? 0.78 : s.scatto > 0 ? 0.94 : 1) - cam.z) * k(giro ? 3.2 : 2.6);
      /* in alto e in basso segue morbido; nei giri guarda il centro */
      let ty = q.y;
      const gi = e.giri.find(([a, b]) => s.s > a - 120 && s.s < b);
      if (gi) ty = R.dove(e, gi[0]).y + 200;
      else ty -= s.h * 0.55;
      cam.y += (ty - cam.y) * k(nuovo ? 999 : 6.5);
      /* dentro e fuori alla misura del film: 34% della larghezza, 62% dell'altezza */
      const f = Math.max(liscio(cam.in), liscio(clamp(1 - (manca - 30) / 520, 0, 1)));
      cam.f = f;
      const z = M.q * Math.exp(Math.log(cam.z) * (1 - f) + Math.log(M.f / M.q) * f);
      cam.Z = z;
      cam.X = q.x - (M.W * (cam.fx * (1 - f) + 0.34 * f)) / z;
      cam.Y = cam.y * (1 - f) + (q.y - s.h * 0.55) * f + (M.H * (0.6 * (1 - f) + 0.62 * f)) / z;
      scossa = Math.max(0, scossa - dt * 3.2);
      if (scossa) (cam.X += (Math.sin(t * 71) * scossa * 7) / z), (cam.Y += (Math.cos(t * 83) * scossa * 7) / z);
    };

    /* ---------- LE GUARDIE ---------- */
    const diLa = m => {
      if (m < 0) return { x: m, y: 0, a: 0, m: 1, e: p.strada[0] };
      let e = p.strada[0];
      for (const q of p.strada) if (q.M0 <= m) e = q;
      let x = m - e.M0;
      for (const [a, b] of e.giri) if (x > a - 250 && x < b + 40) return { ...R.dove(e, a - 250 - (s.guardie - m) * 0.9), e, fermo: 1 };
      return { ...R.dove(e, x), e };
    };
    const guardia = (g, q, i, pr) => {
      const f = t * 14 + i * 2.1,
        ga = a => [Math.cos(a) * 17, -Math.max(0, Math.sin(a)) * 15, Math.cos(a) * 16];
      g.save();
      g.translate(q.x, -q.y);
      g.rotate(-q.a + (q.m < 0 ? Math.PI : 0));
      g.scale(q.m, 1);
      T.disegna(g, "guardia", { b: [0, -27 - Math.abs(Math.sin(f)) * 4], s: 28, c: -12, pd: pr ? [-12, 0, 0] : ga(f), pa: pr ? [13, 0, 0] : ga(f + Math.PI), md: [Math.cos(f) * -18, 18], ma: [30, 2 + Math.sin(f) * 3], t: [0, 0, 0] }, t, { piedi: 1 });
      /* la torcia */
      g.fillStyle = "#141a1c";
      g.fillRect(22, -47, 18, 7);
      g.fillStyle = "#fff3d2";
      g.fillRect(39, -48.5, 4, 10);
      g.restore();
    };
    const fascio = (g, q, i) => {
      g.save();
      g.translate(q.x, -q.y);
      g.rotate(-q.a + (q.m < 0 ? Math.PI : 0));
      g.scale(q.m, 1);
      g.translate(46, -48);
      g.rotate(Math.sin(t * 2.6 + i * 2) * 0.07);
      const a = g.createLinearGradient(0, 0, 560, 0);
      a.addColorStop(0, "rgba(255,226,170,.42)");
      a.addColorStop(0.35, "rgba(255,214,150,.13)");
      a.addColorStop(1, "rgba(255,200,130,0)");
      g.fillStyle = a;
      g.beginPath();
      g.moveTo(0, -3);
      g.lineTo(560, -92);
      g.quadraticCurveTo(590, 0, 560, 64);
      g.lineTo(0, 5);
      g.fill();
      g.restore();
    };

    /* ---------- IL DISEGNO ---------- */
    let prima = 0,
      faro = null;
    P.disegna = (g, d) => {
      const dt = clamp(d === undefined ? t - prima : d, 0, 0.05),
        { W, H, DP } = M,
        q = qui();
      prima = t;
      fatti = 0;
      inquadra(q, dt);
      const z = cam.Z,
        X = cam.X,
        Y = cam.Y,
        sx = x => (x - X) * z,
        sy = y => (Y - y) * z,
        x1 = X + W / z,
        y0 = Y - H / z,
        mondo = () => g.transform(z, 0, 0, z, -X * z, Y * z);
      g.save();
      /* LA SALA IN FONDO: si muove piano, e si perde nella foschia */
      g.globalCompositeOperation = "source-over";
      {
        const im = IM["acq-fondo"],
          zf = M.q * 0.9 * (1 + (z / M.q - 1) * 0.35),
          w = 1600 * zf,
          h = 1100 * zf,
          ox = -((((X * 0.3 * zf) % w) + w) % w),
          oy = -((((-Y * 0.3 * zf) % h) + h) % h);
        for (let y = oy, j = 0; y < H; y += h, j++)
          for (let x = ox; x < W; x += w) {
            g.drawImage(im, x, y, w + 1, h + 1);
          }
        g.fillStyle = "rgba(3,16,19,.3)";
        g.fillRect(0, 0, W, H);
      }
      /* I TUBI */
      const B = M.q * DP,
        L = Q / B,
        i0 = Math.floor(X / L),
        i1 = Math.floor(x1 / L),
        j0 = Math.floor(y0 / L),
        j1 = Math.floor(Y / L),
        vis = [],
        vuoti = [];
      for (let j = j0; j <= j1; j++)
        for (let i = i0; i <= i1; i++) {
          const k = quadro(i, j);
          (k.c ? vis : vuoti).push([k, i * L, (j + 1) * L]);
        }
      /* uno in più a fotogramma, dove sta andando */
      if (!fatti) {
        const v = q.m * (s.modo === "torna" ? -1 : 1);
        cerca: for (let a = 1; a < 3; a++) for (let j = j0 - 1; j <= j1 + 1; j++) for (const i of [v > 0 ? i1 + a : i0 - a]) if (!quadri.has(i + "," + j)) { quadro(i, j); break cerca; }
      }
      if (quadri.size > 54) for (const [k, v] of quadri) if (t - v.t > 1.5) quadri.delete(k);
      const lw = Math.ceil(L * z * DP) / DP;
      for (const [k, x, y] of vis) g.drawImage(k.c, sx(x), sy(y), lw + 0.6 / DP, lw + 0.6 / DP);

      /* LE LUCI CHE SI MUOVONO: l'acciaio le riflette */
      const D = s.M - s.guardie,
        gu = [0, 1].map(i => diLa(s.guardie - 30 - i * 74 - Math.sin(t * 1.7 + i) * 8)),
        mobili = [];
      for (const [i, v] of gu.entries()) {
        const a = v.fermo ? { x: v.x + v.m * 190, y: v.y + 90 } : R.dove(v.e, Math.min(v.e.len, s.guardie - v.e.M0 + 190 - i * 40), 90);
        mobili.push([v.x + Math.cos(v.a) * 60, v.y + 70, 200, TOR, 0.34], [a.x, a.y, 400, TOR, 0.62 - i * 0.3]);
      }
      const ve = clamp((s.v - p.v) / p.v, 0, 1);
      mobili.push([q.x + Math.cos(q.a) * 40, q.y + Math.sin(q.a) * 40 + 55, 190 + ve * 90, ve > 0.2 || s.scatto > 0 ? TOR : [120, 220, 255], 0.34 + ve * 0.4 + bene * 0.4]);
      if (s.e.esce) {
        const a = clamp(1 - (s.e.len - s.s) / 900, 0, 1),
          w = R.dove(s.e, s.e.len, 110);
        if (a) mobili.push([w.x, w.y, 700, [150, 215, 240], a * 0.55]);
      }
      {
        const k = 1 / 3,
          fw = Math.ceil(W * k),
          fh = Math.ceil(H * k);
        if (!faro || faro.width !== fw || faro.height !== fh) faro = tela(fw, fh);
        const f = faro.getContext("2d");
        f.globalCompositeOperation = "source-over";
        f.globalAlpha = 1;
        f.fillStyle = "#000";
        f.fillRect(0, 0, fw, fh);
        f.globalCompositeOperation = "lighter";
        let c = 0;
        for (const [x, y, rr, co, a] of mobili) {
          const px = sx(x),
            py = sy(y),
            w = rr * z * 2;
          if (px + w / 2 < 0 || px - w / 2 > W || py + w / 2 < 0 || py - w / 2 > H) continue;
          c++;
          f.globalAlpha = Math.min(1, a);
          f.drawImage(alone(co), (px - w / 2) * k, (py - w / 2) * k, w * k, w * k);
        }
        if (c) {
          f.globalAlpha = 1;
          f.globalCompositeOperation = "multiply";
          f.fillStyle = "#000";
          for (const [, x, y] of vuoti) f.fillRect(sx(x) * k, sy(y) * k, lw * k + 0.4, lw * k + 0.4);
          for (const [b, x, y] of vis) f.drawImage(b.l, sx(x) * k, sy(y) * k, lw * k + 0.4, lw * k + 0.4);
          g.globalCompositeOperation = "lighter";
          g.drawImage(faro, 0, 0, W, H);
          g.globalCompositeOperation = "source-over";
        }
      }

      /* da qui si disegna nel mondo: y in giù, quindi -y */
      g.save();
      mondo();
      /* L'ACQUA: nella strada buona corre verso l'uscita, nei vicoli ciechi è ferma */
      g.lineCap = "round";
      for (const e of p.tubi) {
        const w = e.w;
        if (w.x1 < X || w.x0 > x1 || w.y1 < y0 - 20 || w.y0 > Y + 20) continue;
        g.globalCompositeOperation = "lighter";
        if (e.buona) {
          const v = 250 + n * 6;
          g.lineWidth = 6;
          g.strokeStyle = `rgba(40,150,150,${0.2 + p.luce * 0.14})`;
          g.stroke(w.f);
          for (const [d, sp, lar, a, k] of [[[150, 60, 90, 130], 1, 3.4, 0.3, 0], [[60, 170, 110, 90], 1.3, 1.6, 0.6, 1], [[24, 210, 44, 300], 1.55, 2, 0.95, 2]]) {
            g.setLineDash(d);
            g.lineDashOffset = -t * v * sp - k * 30;
            g.lineWidth = lar;
            g.strokeStyle = k === 2 ? `rgba(225,255,250,${a * (0.5 + p.luce * 0.4)})` : `rgba(96,240,222,${a * (0.5 + p.luce * 0.5)})`;
            g.stroke(k ? w.f : w.f);
          }
          g.setLineDash([]);
        } else {
          g.lineWidth = 3;
          g.strokeStyle = "rgba(60,110,116,.35)";
          g.stroke(w.f);
        }
      }
      for (const [x, y, h] of cade) {
        if (x < X - 40 || x > x1 + 40 || y - h > Y || y < y0) continue;
        const gr = g.createLinearGradient(x - 16, 0, x + 18, 0);
        gr.addColorStop(0, "rgba(90,220,205,0)");
        gr.addColorStop(0.4, "rgba(90,220,205,.32)");
        gr.addColorStop(1, "rgba(90,220,205,0)");
        g.fillStyle = gr;
        g.fillRect(x - 16, -y, 34, h);
        for (let i = 0; i < 5; i++) {
          g.setLineDash([70 + i * 22, 46 + i * 13]);
          g.lineDashOffset = -t * (560 + i * 40) - i * 47;
          g.lineWidth = 1.5;
          g.strokeStyle = `rgba(190,255,244,${0.42 - i * 0.05})`;
          g.beginPath();
          g.moveTo(x + i * 3 - 6, -y);
          g.quadraticCurveTo(x + i * 3.6 - 5, -y + h * 0.4, x + i * 4.4 - 7, -y + h);
          g.stroke();
        }
        g.setLineDash([]);
        g.globalAlpha = 0.5;
        g.drawImage(alone(PET), x - 50, -y + h - 26, 100, 52);
        g.globalAlpha = 1;
      }
      /* il fiato dell'uscita: la luce esce dalla bocca giusta, con la polvere che ci passa dentro */
      for (const v of p.nodi) {
        if (v.x < X - 700 || v.x > x1 + 700) continue;
        const e = v.vie[v.giusta].e,
          w = R.dove(e, 150, 112);
        g.globalAlpha = 0.34 * p.luce * (0.9 + 0.1 * Math.sin(t * 2));
        g.drawImage(alone(PET), w.x - 270, -w.y - 190, 540, 380);
        for (let i = 0; i < 9; i++) {
          const k = (t * 0.33 + i * 0.137) % 1,
            a = R.dove(e, 560 * (1 - k), 40 + ((i * 53) % 150) + Math.sin(t * 2 + i) * 8);
          g.globalAlpha = Math.sin(k * Math.PI) * 0.7 * p.luce;
          g.fillStyle = "#c9fff4";
          g.fillRect(a.x, -a.y, 5, 1.8);
        }
      }
      /* la freccia si accende quando serve */
      for (const f of FRECCE) {
        if (f.q.x < X - 200 || f.q.x > x1 + 200) continue;
        const a = f.q === p.nodi[0] ? 0.55 + lento * 0.45 : 0.5;
        g.globalAlpha = a;
        g.globalCompositeOperation = "source-over";
        freccia(g, f);
        g.lineCap = g.lineJoin = "round";
        g.strokeStyle = "rgba(3,10,10,.75)";
        g.lineWidth = 17;
        g.stroke();
        g.strokeStyle = lento > 0.05 ? "#eafff8" : "#d8e6dc";
        g.lineWidth = 10;
        g.stroke();
        if (lento > 0.05) {
          g.globalCompositeOperation = "lighter";
          g.globalAlpha = lento * (0.5 + 0.3 * Math.sin(t * 20));
          g.drawImage(alone(PET), f.q.x - f.q.d * 120 - 130, -f.q.y - 158 - 110, 260, 220);
        }
      }
      g.globalAlpha = 1;
      /* lampade: l'aria attorno */
      g.globalCompositeOperation = "lighter";
      for (const u of luci) {
        if (!u.lampada || u.k < 0.3 || u.x < X - 120 || u.x > x1 + 120 || u.y < y0 - 120 || u.y > Y + 120) continue;
        g.globalAlpha = 0.55 + 0.05 * Math.sin(t * 3 + u.x);
        g.drawImage(alone(AMB), u.x - 85, -u.y - 85, 170, 170);
      }
      g.globalAlpha = 1;
      g.globalCompositeOperation = "source-over";
      /* pozzanghere e lattine */
      for (const e of p.tubi) {
        for (const c of e.cose) {
          if (c.k !== "pozza") continue;
          const w = R.dove(e, c.s, 2);
          if (w.x < X - 90 || w.x > x1 + 90 || w.y < y0 || w.y > Y) continue;
          g.save();
          g.translate(w.x, -w.y);
          g.rotate(-w.a + (w.m < 0 ? Math.PI : 0));
          const a = g.createLinearGradient(0, -9, 0, 9);
          a.addColorStop(0, "#bdf3ff");
          a.addColorStop(0.3, "#2f8fb4");
          a.addColorStop(1, "#06202c");
          g.fillStyle = a;
          g.beginPath();
          g.ellipse(0, 0, 56, 9, 0, 0, TAU);
          g.fill();
          g.strokeStyle = "rgba(220,250,255,.8)";
          g.lineWidth = 1.6;
          for (let i = 0; i < 2; i++) {
            const k = (t * 0.8 + i * 0.5) % 1;
            g.globalAlpha = 1 - k;
            g.beginPath();
            g.ellipse(-12 + i * 26, 0, 4 + k * 28, 1 + k * 5, 0, 0, TAU);
            g.stroke();
          }
          g.restore();
        }
        for (const c of e.latte) {
          const k = c.presa ? (s.t - c.presa) / 0.3 : 0;
          if (k >= 1) continue;
          const w = R.dove(e, c.s, c.h + Math.sin(t * 3 + c.s) * 4 + k * 60);
          if (w.x < X - 60 || w.x > x1 + 60 || w.y < y0 - 60 || w.y > Y + 60) continue;
          g.globalAlpha = 1 - k;
          g.globalCompositeOperation = "lighter";
          g.drawImage(alone([34, 224, 122]), w.x - 46, -w.y - 46, 92, 92);
          g.globalCompositeOperation = "source-over";
          const im = IM.lattina,
            h = 42 * (1 + k * 0.5);
          g.save();
          g.translate(w.x, -w.y);
          g.rotate(Math.sin(t * 2 + c.s) * 0.14);
          g.drawImage(im, (-h * im.width) / im.height / 2, -h / 2, (h * im.width) / im.height, h);
          g.restore();
          g.globalAlpha = 1;
        }
      }
      /* LE GUARDIE */
      const pr = s.modo === "preso";
      for (const i of [1, 0]) {
        if (gu[i].x < X - 90 || gu[i].x > x1 + 90) continue;
        guardia(g, gu[i], i, pr || gu[i].fermo);
      }
      /* LO SKATER */
      const verso = q.m * (s.modo === "torna" ? -1 : 1),
        base = -q.a + (q.m < 0 ? Math.PI : 0);
      let da = base - tetaV;
      da -= Math.round(da / TAU) * TAU;
      tetaV += da * (1 - Math.exp(-dt * (s.volo ? 9 : 26)));
      sxV = clamp(sxV + Math.sign(verso - sxV) * Math.min(Math.abs(verso - sxV), dt * 7), -1, 1);
      att = Math.max(0, att - dt * 4.2);
      spi = Math.max(0, spi - dt);
      male = Math.max(0, male - dt);
      bene = Math.max(0, bene - dt * 1.6);
      const PO = T.pose,
        pe = -Math.sin(q.a) * (s.modo === "torna" ? -1 : 1),
        vel = s.v / p.v,
        ingiro = s.ingiro,
        vuole = pr ? PO.cade : s.modo === "gira" ? PO.coda : male > 0.3 ? PO.cade : s.volo ? PO.presa : s.aria ? (s.vh > 250 ? PO.stacca : s.h > 86 ? PO.presa : PO.aria) : att > 0.45 ? PO.atterra : spi > 0 ? PO.spinge : ingiro || vel > 1.35 ? PO.tuffo : pe > 0.3 ? PO.grinda : male > 0 ? PO.atterra : PO.corre;
      posa = T.mescola(posa, vuole, 1 - Math.exp(-dt * 17));
      const bob = s.aria || s.volo ? 0 : Math.sin(t * 17) * 0.7;
      /* ombra e riflesso sulla parete */
      g.save();
      g.translate(q.x, -q.y);
      g.rotate(tetaV);
      g.fillStyle = "rgba(0,4,6,.55)";
      g.beginPath();
      g.ellipse(0, s.h + 3, 36, 5, 0, 0, TAU);
      g.fill();
      /* la scia quando si vola */
      if (vel > 1.25 || s.scatto > 0) {
        g.globalCompositeOperation = "lighter";
        g.lineCap = "round";
        for (let i = 0; i < 7; i++) {
          g.globalAlpha = clamp((vel - 1) * 0.55, 0.12, 0.5) * (1 - i * 0.09);
          g.strokeStyle = i % 2 ? "#9dfcec" : "#ffd79a";
          g.lineWidth = 3.4 - i * 0.3;
          const yy = -8 - i * 14 + Math.sin(t * 30 + i * 2) * 2,
            l = 70 + ((i * 47) % 90) + vel * 40;
          g.beginPath();
          g.moveTo(-verso * 26, yy);
          g.lineTo(-verso * (26 + l), yy);
          g.stroke();
        }
        g.globalCompositeOperation = "source-over";
        g.globalAlpha = 1;
      }
      g.scale(sxV < 0 ? -1 : 1, 1);
      /* la goccia che brilla, trovata nel film, gli vola dietro */
      window.DRPSKFILM && DRPSKFILM.voce && DRPSKFILM.voce(g, -53 + Math.sin(t * 3.1) * 3, -122 + Math.cos(t * 2.3) * 4, 9.5, t);
      T.disegna(g, o.l, { ...posa, b: [posa.b[0], posa.b[1] + bob + att * 5] }, t, { lato: Math.abs(sxV) > 0.98 ? 1 : Math.abs(sxV), ruote: s.s / 4.2, oro: o.oro, faccia: pr || male > 0 ? "m" : s.aria || s.volo || ingiro || (D < 260 && Math.sin(t * 1.3) > 0) ? "s" : bene > 0.2 ? "v" : "", vento: -0.1 - clamp(vel - 1, 0, 1) * 0.16 + Math.sin(t * 11) * 0.02, alza: s.aria || s.volo ? 0.16 : 0, gira: s.aria && s.h > 30 && s.tenuto < 5 ? 0 : 0 });
      g.restore();
      /* scia d'acqua e scintille delle ruote */
      if (s.modo !== "preso" && !s.aria && !s.volo && dt) {
        const b = R.dove(s.e, s.s, 0);
        if (Math.random() < dt * 40) spruzza(b.x - verso * 18 * Math.cos(b.a), b.y, 1, 0.55, -verso * 90);
        if ((ingiro || (s.volato === 0 && vel > 1.3)) && Math.random() < dt * 70) scintille(b.x, b.y, 2, 0.5, -Math.cos(b.a) * s.v * 0.4);
      }
      g.globalCompositeOperation = "lighter";
      for (const i of [1, 0]) if (gu[i].x > X - 620 && gu[i].x < x1 + 620) fascio(g, gu[i], i);
      /* scintille e schizzi */
      spark = spark.filter(c => (c.t += dt) < c.d);
      for (const c of spark) {
        c.vy -= (c.c ? 1100 : 760) * dt;
        c.x += c.vx * dt;
        c.y += c.vy * dt;
        const k = 1 - c.t / c.d;
        g.globalAlpha = k;
        if (c.c) {
          g.fillStyle = "#a9f3f4";
          g.beginPath();
          g.ellipse(c.x, -c.y, c.g, c.g * 1.5, Math.atan2(-c.vy, c.vx) + 1.57, 0, TAU);
          g.fill();
        } else {
          g.strokeStyle = k > 0.6 ? "#fff1c8" : "#ff9a3c";
          g.lineWidth = 1 + k * 1.8;
          g.beginPath();
          g.moveTo(c.x, -c.y);
          g.lineTo(c.x - c.vx * 0.035, -c.y + c.vy * 0.035);
          g.stroke();
        }
      }
      /* gli anelli di luce */
      onde = onde.filter(c => (c.t += dt) < 0.45);
      for (const c of onde) {
        const k = c.t / 0.45;
        g.globalAlpha = (1 - k) * 0.8;
        g.strokeStyle = rgba(c.c, 1);
        g.lineWidth = 9 * (1 - k) + 1;
        g.beginPath();
        g.arc(c.x, -c.y, 20 + (1 - (1 - k) ** 3) * 105, 0, TAU);
        g.stroke();
      }
      g.globalAlpha = 1;
      g.restore();

      /* DAVANTI: gocce dal soffitto, tubi vicini fuori fuoco, la luce che cresce verso l'uscita */
      g.globalCompositeOperation = "source-over";
      for (const w of davanti) {
        /* passa davanti dove non c'è niente da leggere, e più svelto di tutto il resto */
        const c = sx(w.x),
          x = c + (c - sx(q.x)) * 0.7,
          l = 78 * M.q;
        if (Math.abs(sy(w.y) - sy(q.y)) > H || x < -l || x > W + l) continue;
        g.globalAlpha = 0.93;
        g.drawImage(pilastro(), x - l / 2, 0, l, H);
      }
      g.globalAlpha = 1;
      if (s.e.esce) {
        const a = liscio(clamp(1 - (s.e.len - s.s) / 620, 0, 1));
        if (a) {
          const u = g.createRadialGradient(W * 1.05, H * 0.5, 0, W * 1.05, H * 0.5, W * 0.95 + H * 0.1);
          u.addColorStop(0, `rgba(205,240,255,${0.62 * a})`);
          u.addColorStop(0.4, `rgba(96,190,230,${0.42 * a})`);
          u.addColorStop(1, "rgba(40,120,170,0)");
          g.globalCompositeOperation = "lighter";
          g.fillStyle = u;
          g.fillRect(0, 0, W, H);
          /* la pioggia entra dalla bocca del tubo */
          g.strokeStyle = "rgba(200,238,255,.55)";
          g.lineWidth = 1.3;
          g.beginPath();
          for (let i = 0; i < 46 * a; i++) {
            const k = (t * (1.1 + (i % 5) * 0.14) + i * 0.377) % 1,
              x = W * (1.1 - k * 0.8),
              y = H * (0.2 + ((i * 0.618) % 1) * 0.42 + k * 0.12);
            g.moveTo(x, y);
            g.lineTo(x + 22, y - 5);
          }
          g.stroke();
          g.globalCompositeOperation = "source-over";
        }
      }
      /* preso: le torce addosso, poi si riparte */
      if (pr) {
        const k = clamp(s.tm / 1.15, 0, 1);
        g.fillStyle = `rgba(2,7,9,${liscio(clamp((k - 0.55) / 0.4, 0, 1))})`;
        g.fillRect(0, 0, W, H);
      } else if (s.volta > 1 && cam.in > 0.75) {
        g.fillStyle = `rgba(2,7,9,${(cam.in - 0.75) * 4})`;
        g.fillRect(0, 0, W, H);
      }
      /* i bordi più scuri */
      const b = g.createRadialGradient(W / 2, H * 0.55, Math.min(W, H) * 0.42, W / 2, H * 0.55, Math.max(W, H) * 0.72);
      b.addColorStop(0, "rgba(0,0,0,0)");
      b.addColorStop(1, "rgba(0,4,6,.62)");
      g.fillStyle = b;
      g.fillRect(0, 0, W, H);
      g.restore();
    };
    P.quadri = () => quadri.size;
    /* da chiamare a ogni fotogramma mentre va il film: stampa un quadro alla volta, così il primo fotogramma non si pianta. Torna true quando è pronto */
    P.scalda = () => {
      const L = Q / (M.q * M.DP),
        q = R.dove(s.e, s.s),
        w = (M.W / M.q) * 0.75,
        h = M.H / M.q;
      for (let j = Math.floor((q.y - h * 0.45) / L); j <= Math.floor((q.y + h * 0.65) / L); j++)
        for (let i = Math.floor((q.x - w * 0.4) / L); i <= Math.floor((q.x + w * 1.1) / L); i++)
          if (!quadri.has(i + "," + j)) return quadro(i, j), false;
      return true;
    };
    return P;
  };
  window.DRPSKACQ = { prepara, apri };
})();
