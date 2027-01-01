/* DROP IN, GLI SKATER. Personaggi nostri, mai persone vere: disegnati a inchiostro, ombra netta e filo di luce del loro posto.
   DRPTIZI.disegna(g, chi, posa, t): il foglio ha l'origine tra le ruote, y verso il basso, 60 = un metro. DRPTIZI.pose = le pose, mescola(a, b, k) passa dall'una all'altra */
(() => {
  /* ogni posa: bacino [x, y], schiena e testa (gradi, 0 = dritto, + = avanti), piedi e mani rispetto a tavola e spalla, tavola [x, y, gradi] */
  const pose = {
    corre: { b: [-3, -57], s: 16, c: 4, pd: [-15, 0], pa: [17, 0], md: [-23, 22], ma: [22, 24], t: [0, 0, 0] },
    spinge: { b: [-2, -55], s: 30, c: -8, pd: [-34, 13], pa: [12, 0], md: [20, 18], ma: [-18, 26], t: [0, 0, 0] },
    carica: { b: [-6, -48], s: 42, c: -18, pd: [-18, 0], pa: [17, 0], md: [-30, 6], ma: [24, 18], t: [0, 0, 0] },
    stacca: { b: [-4, -62], s: 12, c: 0, pd: [-17, -3], pa: [14, -19], md: [-26, -14], ma: [28, -12], t: [0, -10, -24] },
    aria: { b: [-6, -63], s: 30, c: -10, pd: [-17, -9], pa: [17, -11], md: [-34, -10], ma: [30, 2], t: [0, -8, -3] },
    gira: { b: [-5, -74], s: 24, c: -4, pd: [-19, -21], pa: [18, -24], md: [-36, -16], ma: [32, -14], t: [0, -8, 0] },
    grinda: { b: [-9, -53], s: 28, c: -8, pd: [-18, 0], pa: [18, 0], md: [-36, -6], ma: [33, 0], t: [0, 0, 0] },
    atterra: { b: [-7, -46], s: 46, c: -24, pd: [-18, 0], pa: [18, 0], md: [-30, 12], ma: [30, 10], t: [0, 0, 0] },
    cade: { b: [4, -34], s: 74, c: -30, pd: [-34, -10], pa: [-22, -30], md: [26, 16], ma: [34, -8], t: [-44, -26, -130] },
    vola: { b: [-4, -66], s: 8, c: -14, pd: [-18, -12], pa: [20, -18], md: [-22, -34], ma: [26, -36], t: [2, -12, -14] },
    fermo: { b: [-4, -60], s: 5, c: 3, pd: [-15, 0], pa: [15, 0], md: [-9, 32], ma: [13, 31], t: [0, 0, 0] },
    festa: { b: [-2, -58], s: -4, c: -12, pd: [-16, 0], pa: [16, 0], md: [-17, -34], ma: [19, -36], t: [0, 0, 0] }
  };
  const mescola = (a, b, k) => {
    const m = (x, y) => (Array.isArray(x) ? x.map((v, i) => m(v, y[i])) : x + (y - x) * k),
      o = {};
    for (const q in a) o[q] = m(a[q], b[q]);
    return o;
  };
  const NERO = "#07090d";
  /* i tre: k luce, k2 luce di taglio */
  const CHI = {
    napoli: { k: "#38b8ff", k2: "#ffb45c", pelle: "#b9825e", ombra: "#8d5b41", giu: "#2274b8", giub: "#123f6e", pant: "#d9dee6", panb: "#77839a", sca: "#f2f5f9", suo: "#2aa9f5", tav: "#2aa9f5", lp: [8.5, 8.6, 8.2] },
    modena: { k: "#ff4f9a", k2: "#8fd8ff", pelle: "#e0ae97", ombra: "#b67c78", giu: "#1b1a22", giub: "#08080c", pant: "#8f1f4b", panb: "#4a0f2b", sca: "#15151b", suo: "#f2f2f2", tav: "#ff4f9a", lp: [7.6, 6.4, 5.6] },
    roma: { k: "#ff4055", k2: "#ffcb2e", pelle: "#c99472", ombra: "#925f49", giu: "#15151b", giub: "#07070a", pant: "#3b3f38", panb: "#1d201c", sca: "#e0223f", suo: "#ffcb2e", tav: "#ffcb2e", lp: [8.8, 9, 8.8] }
  };
  /* gomito e ginocchio: dove si piega un arto di due pezzi */
  const piega = (a, b, l1, l2, verso) => {
    let dx = b[0] - a[0],
      dy = b[1] - a[1],
      d = Math.hypot(dx, dy) || 1e-3;
    const M = (l1 + l2) * 0.995;
    if (d > M) {
      b = [a[0] + (dx * M) / d, a[1] + (dy * M) / d];
      dx = b[0] - a[0];
      dy = b[1] - a[1];
      d = M;
    }
    const q = (l1 * l1 - l2 * l2 + d * d) / (2 * d),
      h = Math.sqrt(Math.max(0, l1 * l1 - q * q)) * verso;
    return [[a[0] + (dx * q) / d - (dy * h) / d, a[1] + (dy * q) / d + (dx * h) / d], b];
  };
  /* un arto di stoffa: due lati morbidi lungo la curva, largo w0 w1 w2 */
  const arto = (a, m, b, w0, w1, w2) => {
    const p = new Path2D(),
      N = 9,
      A = [],
      B = [];
    for (let i = 0; i <= N; i++) {
      const t = i / N,
        u = 1 - t,
        c = [2 * m[0] - (a[0] + b[0]) / 2, 2 * m[1] - (a[1] + b[1]) / 2],
        /* tra spezzata e curva: il ginocchio si deve vedere */
        cx = m[0] * 0.45 + c[0] * 0.55,
        cy = m[1] * 0.45 + c[1] * 0.55,
        x = u * u * a[0] + 2 * u * t * cx + t * t * b[0],
        y = u * u * a[1] + 2 * u * t * cy + t * t * b[1],
        dx = 2 * u * (cx - a[0]) + 2 * t * (b[0] - cx),
        dy = 2 * u * (cy - a[1]) + 2 * t * (b[1] - cy),
        d = Math.hypot(dx, dy) || 1,
        w = t < 0.5 ? w0 + (w1 - w0) * t * 2 : w1 + (w2 - w1) * (t * 2 - 1);
      A.push([x - (dy / d) * w, y + (dx / d) * w]);
      B.unshift([x + (dy / d) * w, y - (dx / d) * w]);
    }
    /* la spalla e l'anca sono tonde */
    const ra = Math.atan2(A[0][1] - a[1], A[0][0] - a[0]);
    for (let i = 1; i < 6; i++) B.push([a[0] + Math.cos(ra + Math.PI + (i * Math.PI) / 6) * w0, a[1] + Math.sin(ra + Math.PI + (i * Math.PI) / 6) * w0]);
    A.concat(B).forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y)));
    p.closePath();
    return p;
  };
  const forma = f => {
    const p = new Path2D();
    f(p);
    return p;
  };
  const disegna = (g, chi, P, t, x = {}) => {
    const C = CHI[chi],
      rad = Math.PI / 180,
      giri = x.gira || 0; // la tavola che gira su sé stessa, da 0 a 1
    g.save();
    g.lineJoin = g.lineCap = "round";
    /* colore pieno, ombra netta da un lato, contorno d'inchiostro, filo di luce dall'altro */
    const pezzo = (p, k, om, o = {}) => {
      g.lineWidth = o.b || 3;
      g.strokeStyle = NERO;
      g.stroke(p);
      g.fillStyle = k;
      g.fill(p);
      g.save();
      g.clip(p);
      g.save();
      g.translate(o.ox === undefined ? 5 : o.ox, o.oy === undefined ? 4 : o.oy);
      g.fillStyle = om;
      g.fill(p);
      g.restore();
      o.f && o.f();
      g.lineWidth = 2.6;
      g.strokeStyle = C.k;
      g.globalAlpha = o.l === undefined ? 0.95 : o.l;
      g.translate(1.4 - (o.ll || 0), 0.9);
      g.stroke(p);
      g.restore();
      if (o.t !== 0) {
        g.save();
        g.clip(p);
        g.translate(-1.1, 0.4);
        g.lineWidth = 1.7;
        g.strokeStyle = C.k2;
        g.globalAlpha = 0.5;
        g.globalCompositeOperation = "lighter";
        g.stroke(p);
        g.restore();
      }
    };
    const anca = P.b,
      sch = P.s * rad,
      L = 33,
      spalla = [anca[0] + Math.sin(sch) * L, anca[1] - Math.cos(sch) * L],
      T = P.t;
    /* ---- la tavola ---- */
    const tavola = () => {
      g.save();
      g.translate(T[0], T[1] - 9);
      g.rotate(T[2] * rad);
      const c = Math.cos(giri * Math.PI * 2),
        sotto = c < 0;
      for (const s of [-1, 1]) {
        g.fillStyle = "#aab4c2";
        g.fillRect(s * 19 - 2.5, 0, 5, 5 * c);
        for (const q of [0, 1]) {
          g.beginPath();
          g.ellipse(s * 19 + (q ? 0 : 0), 5.4 * c, 3.9, 3.9, 0, 0, 7);
          g.fillStyle = "#eef2f7";
          g.fill();
          g.lineWidth = 1.4;
          g.strokeStyle = NERO;
          g.stroke();
        }
        g.beginPath();
        g.arc(s * 19, 5.4 * c, 1.3, 0, 7);
        g.fillStyle = C.tav;
        g.fill();
      }
      const h = 2.3 + 8 * Math.abs(Math.sin(giri * Math.PI * 2)),
        d = forma(p => {
          p.moveTo(-35, -5 - h * 0.3);
          p.quadraticCurveTo(-28, -h * 0.5, -21, -h * 0.5);
          p.lineTo(21, -h * 0.5);
          p.quadraticCurveTo(28, -h * 0.5, 35, -5 - h * 0.3);
          p.quadraticCurveTo(38, -4 + h * 0.2, 34, -2.5 + h * 0.4);
          p.quadraticCurveTo(28, h * 0.6, 21, h * 0.6);
          p.lineTo(-21, h * 0.6);
          p.quadraticCurveTo(-28, h * 0.6, -34, -2.5 + h * 0.4);
          p.quadraticCurveTo(-38, -4 + h * 0.2, -35, -5 - h * 0.3);
        });
      g.lineWidth = 2.6;
      g.strokeStyle = NERO;
      g.stroke(d);
      g.fillStyle = giri && sotto ? C.tav : h > 5 ? "#2b313d" : C.tav;
      g.fill(d);
      g.restore();
    };
    /* ---- una scarpa: p = dove poggia, a = inclinazione ---- */
    const scarpa = (p, a, dietro) => {
      g.save();
      g.translate(p[0], p[1]);
      g.rotate(a);
      const su = forma(q => {
        q.moveTo(-7, -3);
        q.lineTo(-7.5, -11);
        q.lineTo(1.5, -12);
        q.quadraticCurveTo(4, -7.5, 10, -6.5);
        q.quadraticCurveTo(13.5, -5.6, 13, -2.6);
        q.closePath();
      });
      pezzo(su, C.sca, dietro ? C.sca : chi === "napoli" ? "#9fb0c6" : chi === "roma" ? "#7c1024" : "#060609", { ox: 1, oy: 4, t: 0, l: 0.5 });
      if (chi === "modena") {
        /* anfibio */
        g.fillStyle = NERO;
        g.fillRect(-7.5, -17, 9, 7);
        g.strokeStyle = C.k;
        g.lineWidth = 1;
        for (let i = 0; i < 3; i++) {
          g.beginPath();
          g.moveTo(-1, -15 + i * 3.4);
          g.lineTo(3, -14.4 + i * 3.4);
          g.stroke();
        }
      }
      g.fillStyle = C.suo;
      g.fillRect(-7.6, -3.2, 21, 3.2);
      g.strokeStyle = NERO;
      g.lineWidth = 1.2;
      g.strokeRect(-7.6, -3.2, 21, 3.2);
      g.restore();
    };
    const ta = T[2] * rad,
      suTav = p => {
        /* i piedi stanno sulla tavola e la seguono */ const y = -14 + p[1];
        return p[1] > 6 ? [p[0], p[1] - 14] : [T[0] + p[0], y];
      },
      fd = suTav(P.pd),
      fa = suTav(P.pa);
    const gamba = (piede, dietro) => {
      const a = [anca[0] + (dietro ? -2.5 : 2.5), anca[1] + 2],
        cav = [piede[0] - 2, piede[1] - 9],
        [gin, fin] = piega(a, cav, 27, 27, -1),
        W = C.lp,
        p = arto(a, gin, [fin[0], fin[1] + 3], W[0], W[1], W[2]);
      scarpa(piede, piede[1] > -6 ? 0.5 : ta * 0.7, dietro);
      pezzo(p, dietro ? C.panb : C.pant, dietro ? NERO : C.panb, {
        ox: 6,
        oy: 3,
        f: () => {
          if (chi === "modena") {
            /* il tartan */
            g.globalAlpha = dietro ? 0.25 : 0.5;
            g.lineWidth = 1.5;
            for (let i = -12; i < 14; i++) {
              g.strokeStyle = i % 2 ? "#07090d" : "#ffb0cf";
              g.beginPath();
              g.moveTo(-60, i * 7 + anca[1] + 30);
              g.lineTo(60, i * 7 + anca[1] + 18);
              g.moveTo(i * 7 - 8, anca[1] - 10);
              g.lineTo(i * 7 + 6, 10);
              g.stroke();
            }
            g.globalAlpha = 1;
          } else {
            /* le pieghe */
            g.strokeStyle = NERO;
            g.globalAlpha = 0.45;
            g.lineWidth = 1.3;
            for (const q of [0, 5]) {
              g.beginPath();
              g.moveTo(gin[0] - 9, gin[1] + q);
              g.quadraticCurveTo(gin[0], gin[1] + 3 + q, gin[0] + 7, gin[1] - 2 + q);
              g.moveTo(fin[0] - 9, fin[1] - 5 - q);
              g.quadraticCurveTo(fin[0], fin[1] - 1 - q, fin[0] + 8, fin[1] - 5 - q);
              g.stroke();
            }
            if (chi === "roma" && !dietro) {
              /* la tasca del cargo */
              g.globalAlpha = 0.9;
              g.fillStyle = "#4b5046";
              g.fillRect((a[0] + gin[0]) / 2 - 7, (a[1] + gin[1]) / 2, 9, 10);
              g.strokeRect((a[0] + gin[0]) / 2 - 7, (a[1] + gin[1]) / 2, 9, 10);
            }
            g.globalAlpha = 1;
          }
        }
      });
      return gin;
    };
    const perp = [Math.cos(sch), Math.sin(sch)],
      asse = [Math.sin(sch), -Math.cos(sch)],
      su = (u, v) => [anca[0] + asse[0] * v + perp[0] * u, anca[1] + asse[1] * v + perp[1] * u];
    const braccio = (mano, dietro) => {
      const a = su(dietro ? 3 : -2, L - 4),
        m = [spalla[0] + mano[0], spalla[1] + mano[1]],
        [gom, fin] = piega(a, m, 19, 18, mano[1] < -8 ? (mano[0] < 0 ? 1 : -1) : mano[0] < 0 && mano[1] < -mano[0] * 1.1 ? -1 : 1);
      /* la mano */
      const ang = Math.atan2(fin[1] - gom[1], fin[0] - gom[0]);
      g.save();
      g.translate(fin[0], fin[1]);
      g.rotate(ang);
      const nudo = chi === "modena";
      const q = forma(p => {
        p.moveTo(-2, -3.3);
        p.quadraticCurveTo(5, -4.4, 8.6, -2);
        p.quadraticCurveTo(9.6, 1, 6, 2.6);
        p.lineTo(3.4, 5);
        p.quadraticCurveTo(1, 4.6, -2, 3);
        p.closePath();
      });
      pezzo(q, dietro ? C.ombra : C.pelle, C.ombra, { ox: 1, oy: 2.4, b: 2.4, t: 0, l: 0.7 });
      g.restore();
      if (nudo) {
        /* gilet: braccia nude, polsino borchiato */
        pezzo(arto(a, gom, fin, 5, 4.4, 3.4), dietro ? C.ombra : C.pelle, C.ombra, { ox: 2, oy: 3, t: 0 });
        g.save();
        g.translate(fin[0] - Math.cos(ang) * 4, fin[1] - Math.sin(ang) * 4);
        g.rotate(ang);
        g.fillStyle = NERO;
        g.fillRect(-3.4, -4.6, 6, 9.2);
        g.fillStyle = "#e9eef5";
        for (const y of [-2.8, 0, 2.8]) g.fillRect(-1.2, y - 0.8, 1.8, 1.6);
        g.restore();
      } else {
        const p = arto(a, gom, fin, 7.4, 7, 5.4);
        pezzo(p, dietro ? C.giub : C.giu, C.giub, {
          ox: 3,
          oy: 4,
          f: () => {
            if (chi === "napoli") {
              /* la fascia bianca della tuta */
              g.strokeStyle = dietro ? "#8fa6c0" : "#f2f6fb";
              g.lineWidth = 2;
              for (const o of [-1.8, 1.8]) {
                g.beginPath();
                g.moveTo(a[0] + o, a[1]);
                g.quadraticCurveTo(gom[0] + o, gom[1], fin[0] + o, fin[1]);
                g.stroke();
              }
            } else {
              /* le ossa stampate sulla felpa */
              g.strokeStyle = dietro ? "#8d8779" : "#f1ead9";
              g.lineWidth = 2.6;
              const osso = (m, n) => {
                const k = (o, f) => o[0] + (n[0] - o[0]) * f;
                g.beginPath();
                g.moveTo(m[0] + (n[0] - m[0]) * 0.18, m[1] + (n[1] - m[1]) * 0.18);
                g.lineTo(m[0] + (n[0] - m[0]) * 0.82, m[1] + (n[1] - m[1]) * 0.82);
                g.stroke();
                g.fillStyle = g.strokeStyle;
                for (const f of [0.16, 0.84]) {
                  g.beginPath();
                  g.arc(m[0] + (n[0] - m[0]) * f, m[1] + (n[1] - m[1]) * f, 2.5, 0, 7);
                  g.fill();
                }
              };
              osso(a, gom);
              osso(gom, fin);
            }
          }
        });
      }
    };
    /* ---- il busto ---- */
    const busto = () => {
      const q = forma(p => {
        p.moveTo(...su(-9.5, -5));
        p.quadraticCurveTo(...su(-13, 14), ...su(-10.5, L - 3));
        p.quadraticCurveTo(...su(-7, L + 4), ...su(0, L + 4));
        p.quadraticCurveTo(...su(8.5, L + 3), ...su(10, L - 6));
        p.quadraticCurveTo(...su(11.5, 12), ...su(10, -4));
        p.quadraticCurveTo(...su(0, -8), ...su(-9.5, -5));
      });
      pezzo(q, C.giu, C.giub, {
        ox: 6,
        oy: 3,
        f: () => {
          const riga = (u0, v0, u1, v1, k, w) => {
            g.strokeStyle = k;
            g.lineWidth = w;
            g.beginPath();
            g.moveTo(...su(u0, v0));
            g.lineTo(...su(u1, v1));
            g.stroke();
          };
          if (chi === "napoli") {
            riga(4, -6, 5, L + 4, "#e8eef6", 1.4);
            riga(-12, 20, 14, 23, "#f2f6fb", 2.6);
            riga(-12, 15.5, 14, 18.5, "#f2f6fb", 1.6);
            riga(-10, -3.5, 11, -2.5, "#0d2f53", 4);
          } else if (chi === "modena") {
            /* gilet: toppe e borchie, sotto la maglia a righe */
            g.fillStyle = "#e9e4e6";
            g.beginPath();
            g.moveTo(...su(4, L + 5));
            g.lineTo(...su(12, L + 3));
            g.lineTo(...su(13, -8));
            g.lineTo(...su(6, -8));
            g.fill();
            for (let i = 0; i < 7; i++) riga(5, i * 6 - 4, 14, i * 6 - 3, "#15151b", 2.6);
            riga(5, L + 5, 6, -8, NERO, 2);
            g.fillStyle = C.k;
            g.beginPath();
            [[-3.6, 23], [-8.4, 14], [-5.4, 14.4], [-7.4, 7], [-1.6, 16], [-4.6, 15.6], [-2, 23]].forEach((v, i) => (i ? g.lineTo(...su(...v)) : g.moveTo(...su(...v))));
            g.fill();
            g.fillStyle = "#e9eef5";
            for (let i = 0; i < 5; i++) {
              g.beginPath();
              g.arc(...su(-7.5 + i * 2.7, L + 0.6), 1, 0, 7);
              g.fill();
            }
            riga(-10, -3, 11, -2, "#0b0b10", 4.5);
            for (let i = 0; i < 6; i++) riga(-8 + i * 3, -3, -6.8 + i * 3, -2.9, "#cfd6e0", 2);
          } else {
            /* la cassa toracica: il "romano" e' lo scheletro */
            const o = "#f1ead9";
            riga(4.5, 3, 5.5, L - 3, o, 2.6);
            for (let i = 0; i < 5; i++) {
              g.strokeStyle = o;
              g.lineWidth = 2.5;
              g.beginPath();
              g.moveTo(...su(5, L - 6 - i * 5));
              g.quadraticCurveTo(...su(-5 + i * 0.6, L - 3 - i * 5), ...su(-7.5 + i * 1.1, L - 10 - i * 4.6));
              g.stroke();
              g.beginPath();
              g.moveTo(...su(5, L - 6 - i * 5));
              g.quadraticCurveTo(...su(11, L - 5 - i * 5), ...su(12, L - 10 - i * 4.6));
              g.stroke();
            }
            riga(-7, 2, 9, 2.5, o, 3.4);
          }
        }
      });
    };
    /* ---- la testa ---- */
    const testa = () => {
      const co = su(2.5, L + 3);
      g.save();
      g.translate(co[0], co[1]);
      g.rotate(sch * 0.45 + P.c * rad);
      const vento = Math.sin(t * 7) * 1.4,
        viso = forma(p => {
          p.moveTo(-5, -4);
          p.quadraticCurveTo(-9, -14, -5.5, -20);
          p.quadraticCurveTo(1, -25, 7.6, -20.5);
          p.quadraticCurveTo(9.4, -17, 9, -14.6);
          p.lineTo(11.6, -10.6);
          p.quadraticCurveTo(11.4, -9.4, 9.6, -9.4);
          p.quadraticCurveTo(10.4, -6.6, 9, -5.4);
          p.quadraticCurveTo(8.6, -1.4, 4.4, -1);
          p.quadraticCurveTo(1, -1.2, 0, -3);
          p.lineTo(0, 3);
          p.lineTo(-6, 3);
          p.closePath();
        });
      if (chi === "modena") {
        /* la cresta: lame di rosa, dietro al viso */
        const cresta = forma(p => {
          p.moveTo(-9, -6);
          [[-20 - vento, -10], [-11, -12], [-22 - vento, -20], [-10, -18], [-19 - vento, -31], [-6, -22], [-10 - vento * 0.7, -38], [-1, -23], [1 - vento * 0.5, -39], [4, -23], [10 - vento * 0.3, -34], [8.6, -20]].forEach(v => p.lineTo(...v));
          p.quadraticCurveTo(0, -17, -4, -6);
          p.closePath();
        });
        pezzo(viso, C.pelle, C.ombra, { ox: -4, oy: 5, t: 0, l: 0 });
        /* rasata di lato */
        g.fillStyle = "rgba(60,16,38,.72)";
        g.beginPath();
        g.moveTo(-8, -6);
        g.quadraticCurveTo(-9, -18, -3, -21.5);
        g.lineTo(5, -21);
        g.quadraticCurveTo(1, -15, -1.5, -7);
        g.fill();
        pezzo(cresta, "#ff4f9a", "#b01f5e", { ox: 5, oy: 6, l: 0.9 });
      } else if (chi === "napoli") {
        pezzo(viso, C.pelle, C.ombra, { ox: -4, oy: 5, t: 0, l: 0 });
        /* ricci corti, spalla alta della tuta */
        const ric = [[-7, -9, 4.4], [-8.6, -14.6, 5], [-7, -20.4, 5.2], [-2, -24.6, 5.4], [3.6, -25.4, 5], [8, -22.6, 4.3], [9.2, -18.6, 2.9], [-2, -18, 6.6], [3, -20.6, 5]],
          p = new Path2D();
        ric.forEach(([x, y, r]) => p.moveTo(x + r, y) || p.arc(x - vento * 0.25, y, r, 0, 7));
        g.lineWidth = 3;
        g.strokeStyle = NERO;
        g.stroke(p);
        g.fillStyle = "#17131a";
        g.fill(p);
        g.lineWidth = 1.5;
        ric.forEach(([x, y, r], i) => {
          g.strokeStyle = i < 5 ? C.k : "#4b3a3c";
          g.globalAlpha = i < 5 ? 0.9 : 0.8;
          g.beginPath();
          g.arc(x - vento * 0.25, y, r - 1.3, 3, 4.9);
          g.stroke();
        });
        g.globalAlpha = 1;
        g.fillStyle = C.giub;
        g.strokeStyle = NERO;
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(-9, 4);
        g.lineTo(-7.6, -5);
        g.quadraticCurveTo(0, -1, 5.6, -2.4);
        g.lineTo(7, 4);
        g.closePath();
        g.stroke();
        g.fill();
        g.strokeStyle = "#f2f6fb";
        g.lineWidth = 1.4;
        g.beginPath();
        g.moveTo(-7.2, -3);
        g.quadraticCurveTo(0, 1, 5.8, -0.4);
        g.stroke();
      } else {
        pezzo(viso, C.pelle, C.ombra, { ox: -4, oy: 5, t: 0, l: 0 });
        /* mezza maschera da teschio */
        const ma = forma(p => {
          p.moveTo(1, -11.4);
          p.quadraticCurveTo(7, -12.4, 11.4, -10.8);
          p.lineTo(11, -8.6);
          p.quadraticCurveTo(10.6, -1, 5, 0);
          p.quadraticCurveTo(0, 0, -2, -4);
          p.closePath();
        });
        pezzo(ma, "#f1ead9", "#9d9484", { ox: -4, oy: 4, b: 1.6, t: 0, l: 0 });
        g.fillStyle = NERO;
        g.beginPath();
        g.moveTo(8.4, -9.6);
        g.lineTo(10.4, -7.6);
        g.lineTo(7.8, -7.8);
        g.fill();
        g.fillRect(2, -5.2, 8.4, 1);
        for (let i = 0; i < 4; i++) g.fillRect(3 + i * 2, -7, 0.8, 4.4);
        /* cappuccio */
        const ca = forma(p => {
          p.moveTo(-11, 5);
          p.quadraticCurveTo(-15, -12, -9, -22);
          p.quadraticCurveTo(-2, -31, 7, -27);
          p.quadraticCurveTo(12, -24.6, 11.4, -19);
          p.quadraticCurveTo(5, -20, 3.4, -14);
          p.quadraticCurveTo(1, -5, 4, 1.6);
          p.lineTo(6, 6);
          p.closePath();
        });
        pezzo(ca, C.giu, C.giub, {
          ox: 5,
          oy: 5,
          f: () => {
            g.strokeStyle = "#f1ead9";
            g.lineWidth = 1.5;
            g.globalAlpha = 0.85;
            g.beginPath();
            g.moveTo(-10, -12);
            g.quadraticCurveTo(-7, -14, -5, -11);
            g.quadraticCurveTo(-4, -16, -1, -15);
            g.stroke();
            g.globalAlpha = 1;
          }
        });
      }
      /* occhio, sopracciglio, bocca: pochi tratti */
      g.strokeStyle = NERO;
      g.fillStyle = NERO;
      const chiuso = (t * 0.31) % 1 > 0.97;
      if (!chiuso) {
        g.fillStyle = "#f4f1ec";
        g.beginPath();
        g.ellipse(6, -13.4, 1.9, 1.25, 0.06, 0, 7);
        g.fill();
        g.fillStyle = NERO;
        g.beginPath();
        g.arc(6.9, -13.3, 1.15, 0, 7);
        g.fill();
      }
      g.lineWidth = chi === "modena" ? 1.7 : 1.3;
      g.beginPath();
      g.moveTo(3.6, -14);
      g.quadraticCurveTo(6, -15.5, 8.4, -14);
      g.stroke();
      g.lineWidth = 1.7;
      g.beginPath();
      g.moveTo(3, -16.6);
      g.lineTo(8.6, -17);
      g.stroke();
      if (chi !== "roma") {
        g.lineWidth = chi === "modena" ? 1.9 : 1.2;
        g.strokeStyle = chi === "modena" ? "#c21d55" : "#5a2a20";
        g.beginPath();
        g.moveTo(6.8, -4.6);
        g.lineTo(9, -5);
        g.stroke();
      }
      if (chi === "modena") {
        g.fillStyle = "#e9eef5";
        for (const y of [-9.4, -12, -14.4]) {
          g.beginPath();
          g.arc(-1.6, y, 0.95, 0, 7);
          g.fill();
        }
      }
      g.restore();
    };
    braccio(P.ma, true);
    gamba(fa, true);
    tavola();
    /* piede avanti dipinto sopra la tavola, così la pesta */
    gamba(fd, false);
    busto();
    testa();
    braccio(P.md, false);
    g.restore();
  };
  const TIZI = { pose, mescola, disegna, CHI };
  window.DRPTIZI = TIZI;
})();
