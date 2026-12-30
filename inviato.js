// "Inviato!" (Luca, 30 dic 2026): una conferma sola per tutta l'app, un piccolo premio quando mandi qualcosa. Niente mascotte né i loro colori: "devono essere una cosa di drop". Una goccia cade, schizza vernice verde e la scritta resta dipinta lì sopra.
// La chiama account.js con DRPinviato("Commento inviato"), solo dopo che Firestore ha detto sì.
// Non prende i tocchi e non va MAI sopra a un player: se non c'è posto non compare, e resta la scritta del modulo.
(() => {
  const st = document.createElement("style");
  st.textContent = `
#invok{position:fixed;z-index:95;pointer-events:none;container-type:inline-size}
#invok canvas{position:absolute;inset:0;width:100%;height:100%}
#invok canvas{color:var(--y)}
#invok b{position:absolute;left:0;right:0;top:53cqw;translate:0 -50%;color:#0a0a0b;font:900 var(--f)/.86 Archivo,system-ui,sans-serif;font-stretch:62%;letter-spacing:-.01em;text-align:center;text-transform:uppercase;rotate:-5deg}
#invok svg{position:absolute;left:43cqw;top:22cqw;width:14cqw;height:17cqw;overflow:visible;rotate:-5deg}
#invok svg path{fill:#0a0a0b}
#invok svg .ok{fill:none;stroke:#fff;stroke-width:2.7;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:14}
#invok:not(.piano) svg{animation:inv-s .4s .3s cubic-bezier(.2,1.9,.4,1) backwards}
#invok:not(.piano) .ok{animation:inv-o .26s .55s ease-out backwards}
#invok:not(.piano) b{animation:inv-b .34s .24s cubic-bezier(.2,1.8,.4,1) backwards}
#invok.via{animation:inv-v .3s cubic-bezier(.6,0,.9,.5) both}
@keyframes inv-s{from{transform:translateY(-14cqw) scale(.2);opacity:0}}
@keyframes inv-o{from{stroke-dashoffset:14}}
@keyframes inv-b{from{scale:.3;opacity:0}}
@keyframes inv-v{to{transform:translateY(46px) scale(.9,1.18);opacity:0}}
`;
  document.head.append(st);
  /* la goccia di DRP con la spunta */ const GOC =
    '<svg viewBox="4 1 16 22" aria-hidden="true"><path d="M12 1.8c3.6 4.6 7.4 8.6 7.4 13a7.4 7.4 0 0 1-14.8 0c0-4.4 3.8-8.4 7.4-13z"/><path class="ok" d="M8.7 14.900l2.400 2.400 4.300-4.700"/></svg>';
  /* il posto: in mezzo a quello che si vede (tastiera esclusa), lontano dai player accesi */
  const posto = () => {
    const v = window.visualViewport,
      X = v ? v.offsetLeft : 0,
      Y = v ? v.offsetTop : 0,
      W = v ? v.width : innerWidth,
      H = v ? v.height : innerHeight,
      P = [...document.querySelectorAll("iframe")]
        .filter(f => {
          for (let e = f; e && e !== document.body; e = e.parentElement) {
            const s = getComputedStyle(e);
            if (s.display === "none" || s.visibility === "hidden" || +s.opacity === 0) return false;
          }
          return true;
        })
        .map(f => f.getBoundingClientRect())
        .filter(r => r.width > 40 && r.height > 40 && r.bottom > 0 && r.top < innerHeight);
    for (const k of [1, 0.8, 0.62, 0.5]) {
      const l = Math.min(330, W - 20, H - 16) * k;
      if (l < 130) return null;
      for (const y of [Y + (H - l) / 2, Y + H - l - 8, Y + 8])
        for (const x of [X + (W - l) / 2, X + W - l - 8, X + 8])
          if (!P.some(r => x < r.right && x + l > r.left && y < r.bottom && y + l > r.top)) return { x, y, l };
    }
    return null;
  };
  let ora = null;
  const via = o => {
    if (ora === o) ora = null;
    o.remove();
  };
  window.DRPinviato = t => {
    if (document.hidden) return;
    ora && via(ora);
    const p = posto();
    if (!p) return;
    const o = document.createElement("div"),
      c = document.createElement("canvas"),
      b = document.createElement("b"),
      R = t.split(" "),
      /* due righe: la parola che conta e il resto */ righe = R.length > 2 ? [R.slice(0, -1).join(" "), R[R.length - 1]] : R,
      piano = matchMedia("(prefers-reduced-motion:reduce)").matches,
      D = Math.min(2, devicePixelRatio || 1),
      L = p.l,
      g = c.getContext("2d");
    ora = o;
    o.id = "invok";
    o.style.cssText = `left:${p.x}px;top:${p.y}px;width:${L}px;height:${L}px;--f:${Math.min(17, 128 / Math.max(...righe.map(r => r.length))).toFixed(1)}cqw`;
    o.setAttribute("role", "status");
    righe.forEach((r, i) => {
      i && b.append(document.createElement("br"), " ");
      b.append(r);
    });
    o.innerHTML = GOC;
    o.prepend(c);
    o.append(b);
    c.width = c.height = L * D;
    g.scale(L * D, L * D);
    document.body.append(o);
    /* lo schizzo: macchia larga, bracci storti, gocce staccate e due colature. Diverso ogni volta */
    const k = Math.random,
      V = getComputedStyle(c).color,
      cx = 0.5,
      cy = 0.48,
      RX = 0.345,
      RY = 0.235,
      B = Array.from({ length: 15 }, (_, i) => ({ a: ((i + k() * 0.6) / 15) * 6.283, l: 1.16 + k() * 0.24, w: 0.024 + k() * 0.022 })),
      G = Array.from({ length: 16 }, (_, i) => ({ a: k() * 6.283, l: 1.05 + k() * 0.45, r: 0.006 + k() * 0.013, b: i % 4 === 0 })),
      C = [-0.17 - k() * 0.06, 0.03 + k() * 0.05, 0.19 + k() * 0.05].map(x => ({ x, l: 0.06 + k() * 0.11, w: 0.012 + k() * 0.008 })),
      tondo = (x, y, r) => {
        g.beginPath();
        g.arc(x, y, Math.max(0, r), 0, 6.2832);
        g.fill();
      },
      /* q = quanto si è aperta, z = quanto è colata, s = secondi dal colpo */ disegna = (q, z, s) => {
        g.fillStyle = V;
        g.beginPath();
        g.ellipse(cx, cy, RX * (0.3 + 0.7 * q), RY * (0.3 + 0.7 * q), -0.09, 0, 6.2832);
        g.fill();
        B.forEach(b => {
          const x = Math.cos(b.a),
            y = Math.sin(b.a),
            /* bordo della macchia in quella direzione */ r = ((RX * RY) / Math.hypot(RY * x, RX * y)) * (0.3 + 0.7 * q),
            l = r * (1 + (b.l - 1) * q),
            w = b.w * (0.4 + 0.6 * q);
          g.beginPath();
          g.moveTo(cx + x * r * 0.86 - y * w * 1.8, cy + y * r * 0.86 + x * w * 1.8);
          g.quadraticCurveTo(cx + x * r * 1.02 - y * w * 0.45, cy + y * r * 1.02 + x * w * 0.45, cx + x * l - y * w * 0.45, cy + y * l + x * w * 0.45);
          g.lineTo(cx + x * l + y * w * 0.45, cy + y * l - x * w * 0.45);
          g.quadraticCurveTo(cx + x * r * 1.02 + y * w * 0.45, cy + y * r * 1.02 - x * w * 0.45, cx + x * r * 0.86 + y * w * 1.8, cy + y * r * 0.86 - x * w * 1.8);
          g.fill();
          tondo(cx + x * l, cy + y * l, w * 0.72);
        });
        C.forEach(d => {
          const y = cy + RY * 0.8,
            h = RY * 0.1 + d.l * z;
          g.fillRect(cx + d.x - d.w / 2, y, d.w, h);
          tondo(cx + d.x, y + h, d.w * 0.78);
        });
        /* gli spruzzi del premio: verdi e bianchi, saltano fuori e ricadono */ G.forEach(b => {
          const f = Math.min(1, s / 0.5),
            e = 1 - (1 - f) * (1 - f);
          g.fillStyle = b.b ? "#fff" : V;
          tondo(cx + Math.cos(b.a) * RX * b.l * e, cy + Math.sin(b.a) * RY * 1.25 * b.l * e + 0.05 * s * s, b.r * Math.min(1, q * 1.4));
        });
      };
    if (piano) {
      o.classList.add("piano");
      disegna(1, 0.8, 0.5);
      setTimeout(via, 1800, o);
      return;
    }
    navigator.vibrate && navigator.vibrate([14, 30, 10]);
    const T0 = performance.now(),
      frame = () => {
        if (ora !== o) return;
        const t = (performance.now() - T0) / 1e3;
        g.clearRect(0, 0, 1, 1);
        if (t < 0.2) {
          /* la goccia che cade */
          const q = t / 0.2,
            y = -0.05 + (cy + 0.05) * q * q,
            r = 0.05;
          g.fillStyle = V;
          tondo(cx, y, r);
          g.beginPath();
          g.moveTo(cx - r * 0.94, y - r * 0.34);
          g.quadraticCurveTo(cx - r * 0.3, y - r * 1.4, cx, y - r * 2.6);
          g.quadraticCurveTo(cx + r * 0.3, y - r * 1.4, cx + r * 0.94, y - r * 0.34);
          g.fill();
          return requestAnimationFrame(frame);
        }
        const s = t - 0.2;
        disegna(1 - Math.pow(1 - Math.min(1, s / 0.26), 3), Math.min(1, Math.max(0, s - 0.2) / 1.1), s);
        t < 1.85 && requestAnimationFrame(frame);
      };
    requestAnimationFrame(frame);
    setTimeout(() => o.classList.add("via"), 1550);
    setTimeout(via, 1850, o);
  };
})();
