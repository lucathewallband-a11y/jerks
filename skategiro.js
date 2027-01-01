/* DROP IN, LE REGOLE (Luca, 1 gen 2027: "un piccolo videogioco in JavaScript 2D di skater e se vinci una sfida stupidissima riesci a vincere le carte").
   Si scappa dalla polizia e si torna a casa. Un dito: si salta appena si tocca; tocco corto = saltino, tenuto = salto alto; tocco in aria = la mossa dello skater.
   Le LATTINE riempiono la goccia, al massimo quaranta a partita, e ogni cinque parte lo scatto. Le BIRRE rallentano: si evitano. Chi cade ne perde; chi arriva a casa con la goccia piena ha vinto.
   Qui non c'è niente da vedere: solo numeri, così si prova anche senza telefono (prove/skate.test.js). Misure: 60 = un metro, y verso l'alto */
(() => {
  const DT = 1 / 120,
    SU = 2500, // quanto pesa salendo col dito giù
    LASCIA = 5600, // salendo col dito alzato: il salto si accorcia
    GIU = 3300, // scendendo: più svelto che a salire
    SALTO = 930,
    PRIMA = 0.14, // un tocco vale anche un attimo prima di atterrare
    DOPO = 0.1, // e un attimo dopo la fine di una ringhiera
    V0 = 350,
    V1 = 430,
    LUNGA = 18600,
    PERDE = 2, // lattine perse a ogni caduta
    PIENA = 0.54, // quante ne servono, sul totale
    LATTE = 40, // al massimo
    SERVONO = 5, // per lo scatto
    TURBO = 2.6,
    FORTE = 1.26,
    BIRRA = 2.4, // secondi di lentezza
    PIANO = 0.7;
  /* quanto si è alti t secondi dopo il salto, tenendo il dito giù per "tiene" secondi; e quanto si resta in aria */
  const arcoA = (t, tiene = 9) => {
    const a = Math.min(tiene, SALTO / SU),
      y1 = SALTO * a - (SU * a * a) / 2,
      v1 = SALTO - SU * a,
      b = a + v1 / LASCIA,
      y2 = y1 + (v1 * v1) / 2 / LASCIA;
    return t < a ? SALTO * t - (SU * t * t) / 2 : t < b ? y1 + v1 * (t - a) - (LASCIA * (t - a) ** 2) / 2 : y2 - (GIU * (t - b) ** 2) / 2;
  };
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
    capitello: [64, 40, 0],
    vecchio: [34, 66, 0] // il vecchietto col bastone: "piano con lo skate"
  };
  const LUOGHI = {
    napoli: { su: ["panchina", "ringhiera"], no: ["scooter", "fioriera", "coni"], gobbe: 0 },
    modena: { su: ["box", "rail"], no: ["ampli", "bidone", "gomme"], gobbe: 1, piena: 0.64 },
    roma: { su: ["blocco", "rail"], no: ["rocchio", "capitello", "scooter"], gobbe: 0 }
  };
  const caso = s => () => ((s = (s * 1664525 + 1013904223) >>> 0), s / 4294967296);
  /* il percorso: ogni pezzo fa vedere con le gocce dove si salta, senza spiegarlo */
  const pista = (luogo, seme) => {
    const r = caso(seme || 1),
      L = LUOGHI[luogo],
      cose = [],
      gocce = [], // le lattine
      birre = [],
      gobbe = [],
      uno = a => a[Math.floor(r() * a.length)],
      vel = x => V0 + (V1 - V0) * Math.min(1, x / LUNGA),
      /* quante lattine toccano a questo pezzo: le quaranta sono sparse per tutta la corsa */
      tocca = (x, max) => Math.max(0, Math.min(max, LATTE - gocce.length, Math.round((LATTE * Math.min(1, (x + 500) / LUNGA)) - gocce.length))),
      metti = (x, y) => gocce.push({ x, y }),
      /* n lattine lungo un salto che parte in x da altezza h0 */
      arco = (x, h0, n, tiene) => {
        const v = vel(x);
        for (let i = 0; i < n; i++) {
          const t = n === 1 ? 0.36 : 0.17 + (0.36 * i) / (n - 1);
          metti(x + v * t, h0 + arcoA(t, tiene) + 44);
        }
      },
      birra = (x, y) => birre.push({ x, y });
    let x = 560,
      prima = "",
      n = 0;
    for (let i = 0; i < 2; i++) metti(x + i * 90, 50);
    x += 360;
    while (x < LUNGA) {
      const v = vel(x),
        duro = x / LUNGA,
        M = ["no", "su", "no", "gobbe", "doppio", "salita", "birra", "bivio"].filter(m => m !== prima && (m !== "gobbe" || L.gobbe) && (n > 2 || !["doppio", "salita", "bivio"].includes(m)) && (birre.length < 11 || (m !== "birra" && m !== "bivio"))),
        m = n % 7 === 3 ? "vecchio" : n % 6 === 2 && birre.length < 11 ? "birra" : L.gobbe && n % 4 === 1 && prima !== "gobbe" ? "gobbe" : uno(M);
      prima = m;
      n++;
      if (m === "vecchio") {
        const [w, h] = COSE.vecchio;
        cose.push({ c: "vecchio", x, w, h, su: 0 });
        arco(x + w / 2 - v * 0.35, 0, tocca(x, 2));
        x += w + v * 0.2;
      } else if (m === "birra") {
        /* la birra sta per terra, sulla strada facile: le lattine sono sopra, per chi salta */
        birra(x, 34);
        arco(x - v * 0.35, 0, Math.min(LATTE - gocce.length, Math.max(1, tocca(x, 2))));
        x += 40;
      } else if (m === "bivio") {
        /* qui il salto alto prende la birra: basta un saltino, e la lattina sta bassa */
        const c = uno(L.no.filter(c => COSE[c][0] < 80)),
          [w, h] = COSE[c];
        cose.push({ c, x, w, h, su: 0 });
        birra(x + w / 2 + v * 0.1, 236);
        tocca(x, 1) && metti(x + w / 2 + v * 0.24, 92);
        x += w;
      } else if (m === "gobbe") {
        const k = r() < 0.5 ? 2 : 3,
          w = 330,
          h = 52 + r() * 16;
        for (let i = 0; i < k; i++) {
          gobbe.push({ x, w, h });
          i === k - 1 ? arco(x + w * 0.5, h, tocca(x, 2)) : tocca(x, 1) && metti(x + w / 2, h + 50);
          x += w;
        }
        x += v * 0.6;
      } else if (m === "su") {
        const c = uno(L.su),
          [w, h] = COSE[c],
          k = tocca(x, w > 200 ? 3 : 2);
        cose.push({ c, x, w, h, su: 1 });
        for (let i = 0; i < k; i++) metti(x + 44 + i * 74, h + 50);
        x += w;
      } else if (m === "no") {
        const c = uno(L.no),
          [w, h] = COSE[c];
        cose.push({ c, x, w, h, su: 0 });
        arco(x + w / 2 - v * 0.35, 0, tocca(x, 2));
        x += w;
      } else if (m === "doppio") {
        /* due di fila: il secondo salto parte appena si atterra */
        for (let i = 0; i < 2; i++) {
          const c = uno(L.no),
            [w, h] = COSE[c];
          cose.push({ c, x, w, h, su: 0 });
          arco(x + w / 2 - v * 0.35, 0, tocca(x, 1));
          x += w + (i ? 0 : v * 1);
        }
      } else {
        /* si sale e da lì si salta quello dopo: serve una ringhiera lunga, sennò si è ancora in aria */
        const c = uno(L.su.filter(c => COSE[c][0] > 200)),
          [w, h] = COSE[c],
          d = uno(L.no.filter(c => c !== "scooter")),
          [w2, h2] = COSE[d];
        cose.push({ c, x, w, h, su: 1 });
        tocca(x, 1) && metti(x + 70, h + 50);
        const s = x + w + v * 0.26;
        cose.push({ c: d, x: s, w: w2, h: h2, su: 0 });
        arco(x + w - 26, h, tocca(x, 2));
        x = s + w2;
      }
      x += v * (1.08 - 0.2 * duro + r() * 0.24);
    }
    const fine = x + 320;
    return { luogo, cose, birre, gobbe, fine, gocce: gocce.sort((a, b) => a.x - b.x), serve: Math.ceil(gocce.length * (L.piena || PIENA)) };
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
  const nuovo = p => ({ p, t: 0, x: 0, y: 0, vy: 0, v: V0, terra: true, su: null, prese: 0, di: 0, cad: 0, inv: 0, tiene: false, attesa: 0, aria: 0, gira: 0, lat: 0, turbo: 0, birra: 0, bevute: p.birre.map(() => 0), fine: "", ev: [], via: p.gocce.map(() => 0), cadute: 0 });
  /* un passo. d = {tocco: appena premuto, giu: premuto} */
  const passo = (s, d) => {
    const p = s.p;
    s.ev.length = 0;
    s.t += DT;
    const meta = (V0 + (V1 - V0) * Math.min(1, s.x / LUNGA)) * (s.birra > 0 ? PIANO : s.turbo > 0 ? FORTE : 1);
    for (const q of ["turbo", "birra"])
      if (s[q] > 0) {
        s[q] -= DT;
        if (s[q] <= 0 || s.x > p.fine - 160) (s[q] = 0), s.ev.push("calma");
      }
    /* mancata la goccia: atterra, e si ferma piano */
    if (s.fine && s.terra) s.v *= 1 - DT * 2.2;
    else s.v += ((s.cad > 0 ? meta * 0.42 : meta) - s.v) * Math.min(1, DT * (s.cad > 0 ? 9 : 5));
    if (s.cad > 0) s.cad -= DT;
    else if (s.inv > 0) s.inv -= DT;
    s.attesa = d.tocco ? PRIMA : s.attesa - DT;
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
      if (s.terra || (s.aria < DOPO && s.vy <= 0 && !s.saltato)) {
        s.vy = SALTO + Math.max(0, s.su ? 0 : pend * s.v) * 0.6;
        s.terra = false;
        s.su = null;
        s.attesa = 0;
        s.tiene = true;
        s.saltato = true;
        s.gira = 0;
        s.ev.push("salto");
      } else if (d.tocco && !s.gira) {
        s.gira = 1e-3;
        s.ev.push("gira");
      }
    }
    if (!s.terra) {
      if (!d.giu) s.tiene = false;
      s.vy -= (s.volo ? 1670 : s.vy <= 0 || s.cad > 0 ? GIU : s.tiene ? SU : LASCIA) * DT;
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
        if (s.terra) (s.gira = 0), (s.saltato = false);
      }
    }
    /* la botta: solo di fianco, e con un po' di manica larga */
    if (s.cad <= 0 && s.inv <= 0 && !s.volo && !s.su) {
      const c = p.cose.find(c => s.x > c.x + 2 && s.x < c.x + c.w - 8 && s.y < c.h - (c.su ? 15 : 12));
      if (c) {
        s.cad = 0.62;
        s.inv = 1;
        s.cadute++;
        s.colpa = c;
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
    if (s.cad <= 0 && !s.volo)
      p.birre.forEach((q, i) => {
        /* con la manica larga: la birra bisogna proprio andarci addosso */
        if (s.bevute[i] || Math.abs(q.x - s.x) > 26 || Math.abs(q.y - s.y - 46) > 46) return;
        s.bevute[i] = 1;
        s.birra = BIRRA;
        s.turbo = 0;
        s.ev.push("birra" + i);
      });
    while (s.di < p.gocce.length && p.gocce[s.di].x < s.x - 60) s.di++;
    if (s.cad <= 0)
      for (let i = s.di; i < p.gocce.length && p.gocce[i].x < s.x + 46; i++) {
        const g = p.gocce[i],
          b = s.y + 50;
        if (!s.via[i] && Math.abs(g.x - s.x) < 42 && Math.abs(g.y - b) < 66) {
          s.via[i] = 1;
          s.prese++;
          s.ev.push("goccia" + i);
          if (++s.lat >= SERVONO) {
            s.lat = 0;
            s.birra = 0;
            s.turbo = TURBO;
            s.ev.push("turbo");
          }
        }
      }
    if (s.volo && !s.fine && s.vy < 250) {
      s.fine = s.prese >= p.serve ? "vinta" : "persa";
      s.ev.push(s.fine);
    }
    return s;
  };
  const R = { DT, LUNGA, arcoA, pista, nuovo, passo, terra, COSE, LUOGHI, RAMPA, ALTA, SERVONO, TURBO, BIRRA };
  if (typeof module !== "undefined") module.exports = R;
  else window.DRPSKR = R;
})();
