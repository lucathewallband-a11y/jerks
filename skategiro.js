/* DROP IN, LE REGOLE (Luca, 1 gen 2027: "un piccolo videogioco in JavaScript 2D di skater e se vinci una sfida stupidissima riesci a vincere le carte").
   Un dito: tocca = salta, tieni = salta più lungo, tocca in aria = gira la tavola. Mezzo minuto: si raccolgono le gocce, chi cade ne perde, chi arriva in fondo con la goccia piena ha vinto.
   Qui non c'è niente da vedere: solo numeri, così si prova anche senza telefono (prove/skate.test.js). Misure: 60 = un metro, y verso l'alto */
(() => {
  const DT = 1 / 120,
    G = 2700,
    SALTO = 905,
    TIENI = 0.2, // quanto conta tenere premuto
    V0 = 345,
    V1 = 425,
    PERDE = 4, // gocce perse a ogni caduta
    PIENA = 0.6; // quante ne servono, sul totale
  /* gli ostacoli: larghezza, altezza, ci si può salire sopra (1) o no (0) */
  const COSE = {
    panchina: [156, 33, 1],
    ringhiera: [240, 38, 1],
    fioriera: [76, 50, 0],
    scooter: [100, 50, 0],
    coni: [58, 40, 0],
    box: [180, 30, 1],
    rail: [240, 34, 1],
    ampli: [56, 54, 0],
    bidone: [38, 50, 0],
    gomme: [48, 45, 0],
    blocco: [168, 32, 1],
    rocchio: [90, 46, 0],
    capitello: [64, 40, 0]
  };
  const LUOGHI = {
    napoli: { su: ["panchina", "ringhiera"], no: ["scooter", "fioriera", "coni"], gobbe: 0 },
    modena: { su: ["box", "rail"], no: ["ampli", "bidone", "gomme"], gobbe: 1, piena: 0.74 },
    roma: { su: ["blocco", "rail"], no: ["rocchio", "capitello", "scooter"], gobbe: 0 }
  };
  const caso = s => () => ((s = (s * 1664525 + 1013904223) >>> 0), s / 4294967296);
  /* il percorso: ogni pezzo fa vedere con le gocce dove si salta, senza spiegarlo */
  const pista = (luogo, seme) => {
    const r = caso(seme || 1),
      L = LUOGHI[luogo],
      cose = [],
      gocce = [],
      gobbe = [],
      uno = a => a[Math.floor(r() * a.length)],
      vel = x => V0 + (V1 - V0) * Math.min(1, x / 11000),
      arco = (x, h0, n, lungo) => {
        const v = vel(x),
          T = (2 * SALTO) / G;
        for (let i = 0; i < n; i++) {
          const t = T * (0.2 + (0.6 * i) / (n - 1 || 1));
          gocce.push({ x: x + v * t, y: h0 + SALTO * t - (G * t * t) / 2 + 46 });
        }
      },
      riga = (x, h, n, p) => {
        for (let i = 0; i < n; i++) gocce.push({ x: x + i * p, y: h + 52 });
      };
    let x = 620,
      prima = "";
    const FINE = 11300;
    riga(x, 0, 3, 62);
    x += 330;
    let n = 0;
    while (x < FINE) {
      const v = vel(x),
        duro = x / FINE,
        M = ["no", "su", "no", "gobbe", "doppio", "salita"].filter(m => m !== prima && (m !== "gobbe" || L.gobbe) && (n > 2 || (m !== "doppio" && m !== "salita"))),
        m = L.gobbe && n % 3 === 1 && prima !== "gobbe" ? "gobbe" : uno(M);
      prima = m;
      n++;
      if (m === "gobbe") {
        const k = r() < 0.5 ? 2 : 3,
          w = 330,
          h = 52 + r() * 16;
        for (let i = 0; i < k; i++) {
          gobbe.push({ x, w, h });
          i === k - 1 ? arco(x + w * 0.5, h, 4) : gocce.push({ x: x + w / 2, y: h + 52 });
          x += w;
        }
        x += v * 0.75;
      } else if (m === "su") {
        const c = uno(L.su),
          [w, h] = COSE[c];
        cose.push({ c, x, w, h, su: 1 });
        riga(x + 34, h, Math.max(2, Math.round((w - 50) / 56)), 56);
        x += w;
      } else if (m === "no") {
        const c = uno(L.no),
          [w, h] = COSE[c];
        cose.push({ c, x, w, h, su: 0 });
        arco(x + w / 2 - v * 0.335, 0, 4);
        x += w;
      } else if (m === "doppio") {
        /* due di fila: il secondo salto parte appena si atterra */
        for (let i = 0; i < 2; i++) {
          const c = uno(L.no),
            [w, h] = COSE[c];
          cose.push({ c, x, w, h, su: 0 });
          arco(x + w / 2 - v * 0.335, 0, 3);
          x += w + (i ? 0 : v * 0.98);
        }
      } else {
        /* si sale e da lì si salta quello dopo: serve una ringhiera lunga, sennò si è ancora in aria */
        const c = uno(L.su.filter(c => COSE[c][0] > 200)),
          [w, h] = COSE[c],
          d = uno(L.no.filter(c => c !== "scooter")),
          [w2, h2] = COSE[d];
        cose.push({ c, x, w, h, su: 1 });
        riga(x + 34, h, 2, 56);
        const s = x + w + v * 0.24;
        cose.push({ c: d, x: s, w: w2, h: h2, su: 0 });
        arco(x + w - 28, h, 4);
        x = s + w2;
      }
      x += v * (1.22 - 0.3 * duro + r() * 0.3);
    }
    const fine = x + 380;
    return { luogo, cose, gocce: gocce.sort((a, b) => a.x - b.x).map(g => ({ ...g, y: Math.max(30, g.y) })), gobbe, fine, serve: Math.ceil(gocce.length * (L.piena || PIENA)) };
  };
  const RAMPA = 200,
    ALTA = 92;
  /* quanto è alta la terra in x, e quanto pende */
  const terra = (p, x) => {
    for (const g of p.gobbe) if (x > g.x && x < g.x + g.w) return [(g.h / 2) * (1 - Math.cos((2 * Math.PI * (x - g.x)) / g.w)), ((g.h * Math.PI) / g.w) * Math.sin((2 * Math.PI * (x - g.x)) / g.w)];
    if (x > p.fine && x < p.fine + RAMPA) {
      const t = (x - p.fine) / RAMPA;
      return [ALTA * t * t, (2 * ALTA * t) / RAMPA];
    }
    return [0, 0];
  };
  const nuovo = p => ({ p, t: 0, x: 0, y: 0, vy: 0, v: V0, terra: true, su: null, prese: 0, di: 0, cad: 0, inv: 0, tenuto: 0, attesa: 0, aria: 0, gira: 0, fine: "", ev: [], via: p.gocce.map(() => 0), cadute: 0 });
  /* un passo. d = {tocco: appena premuto, giu: premuto} */
  const passo = (s, d) => {
    const p = s.p;
    s.ev.length = 0;
    s.t += DT;
    const meta = V0 + (V1 - V0) * Math.min(1, s.x / 11000);
    /* mancata la goccia: atterra, e si ferma piano */
    if (s.fine && s.terra) s.v *= 1 - DT * 2.2;
    else s.v += ((s.cad > 0 ? meta * 0.42 : meta) - s.v) * Math.min(1, DT * (s.cad > 0 ? 9 : 5));
    if (s.cad > 0) s.cad -= DT;
    else if (s.inv > 0) s.inv -= DT;
    s.attesa = d.tocco ? 0.13 : s.attesa - DT;
    s.x += s.v * DT;
    const [h, pend] = terra(p, s.x);
    if (s.terra) {
      s.aria = 0;
      let suolo = h;
      if (s.su) {
        if (s.x > s.su.x + s.su.w + 8) {
          s.su = null;
          s.terra = false;
          s.vy = 0;
        } else suolo = s.su.h;
      }
      if (s.terra) {
        s.y = suolo;
        s.vy = s.su ? 0 : pend * s.v;
      }
    } else s.aria += DT;
    /* la rampa: si vola da soli verso la goccia grande. Vale anche per chi ci arriva già in aria o mentre cade: il finale c'è sempre */
    if (!s.volo && s.x >= p.fine + RAMPA) {
      s.vy = s.terra ? 900 : Math.max(s.vy, 640);
      s.terra = false;
      s.su = null;
      s.cad = 0;
      s.volo = true;
      s.ev.push("volo");
    }
    /* salto: vale anche un attimo prima di toccare terra, o appena finita la ringhiera */
    if (s.attesa > 0 && s.cad <= 0 && !s.volo && s.x < p.fine - 40) {
      if (s.terra || (s.aria < 0.07 && s.vy <= 0)) {
        s.vy = SALTO + Math.max(0, s.su ? 0 : pend * s.v) * 0.6;
        s.terra = false;
        s.su = null;
        s.attesa = 0;
        s.tenuto = TIENI;
        s.aria = 0.08;
        s.gira = 0;
        s.ev.push("salto");
      } else if (d.tocco && !s.gira) {
        s.gira = 1e-3;
        s.ev.push("gira");
      }
    }
    if (!s.terra) {
      s.tenuto = d.giu ? s.tenuto - DT : 0;
      s.vy -= G * (s.tenuto > 0 && !s.volo ? 0.42 : s.volo ? 0.62 : 1) * DT;
      const prima = s.y;
      s.y += s.vy * DT;
      if (s.gira) s.gira = Math.min(1, s.gira + DT / 0.34);
      if (s.vy <= 0 && (!s.volo || s.fine === "persa")) {
        const c = s.cad <= 0 && p.cose.find(c => c.su && s.x > c.x - 12 && s.x < c.x + c.w && prima >= c.h - 15 && s.y <= c.h);
        if (c) {
          s.terra = true;
          s.su = c;
          s.y = c.h;
          s.ev.push("sale");
        } else if (s.y <= h) {
          s.terra = true;
          s.y = h;
          s.ev.push("terra");
        }
        if (s.terra) s.gira = 0;
      }
    }
    /* la botta: solo di fianco, e con un po' di manica larga */
    if (s.cad <= 0 && s.inv <= 0 && !s.volo && !s.su) {
      const c = p.cose.find(c => s.x > c.x + 2 && s.x < c.x + c.w - 8 && s.y < c.h - (c.su ? 15 : 12));
      if (c) {
        s.cad = 0.85;
        s.inv = 1;
        s.cadute++;
        s.vy = 420;
        s.terra = false;
        s.su = null;
        s.gira = 0;
        const via = Math.min(PERDE, s.prese);
        s.prese -= via;
        s.perse = via;
        s.ev.push("cade");
      }
    }
    while (s.di < p.gocce.length && p.gocce[s.di].x < s.x - 60) s.di++;
    if (s.cad <= 0)
      for (let i = s.di; i < p.gocce.length && p.gocce[i].x < s.x + 46; i++) {
        const g = p.gocce[i],
          b = s.y + 50;
        if (!s.via[i] && Math.abs(g.x - s.x) < 42 && Math.abs(g.y - b) < 66) {
          s.via[i] = 1;
          s.prese++;
          s.ev.push("goccia" + i);
        }
      }
    if (s.volo && !s.fine && s.vy < 250) {
      s.fine = s.prese >= p.serve ? "vinta" : "persa";
      s.ev.push(s.fine);
    }
    return s;
  };
  const R = { DT, pista, nuovo, passo, terra, COSE, LUOGHI, RAMPA, ALTA };
  if (typeof module !== "undefined") module.exports = R;
  else window.DRPSKR = R;
})();
