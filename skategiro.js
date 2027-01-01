/* SKATE DROP, LE REGOLE (Luca, 1 gen 2027: "un piccolo videogioco in JavaScript 2D di skater e se vinci una sfida stupidissima riesci a vincere le carte").
   Si scappa dalla polizia e si torna a casa. Un dito: si salta appena si tocca; tocco in aria = la mossa dello skater.
   IL VADEMECUM DEL TOCCO (Luca: "premere tanto, premere poco e premere medio a seconda dell'ostacolo che trovi avanti"): POCO, MEDIO, TANTO sono tre salti diversi, e ogni ostacolo chiede il suo.
   Si legge guardando: una cassa = poco, due casse = medio, tre casse = tanto. Troppo è sbagliato come poco: sopra ai salti bassi ci sono i panni stesi, sopra ai medi una birra.
   Le LATTINE riempiono la goccia, al massimo quaranta a partita, e ogni cinque parte lo scatto. Le BIRRE rallentano: si evitano. Chi cade ne perde; chi arriva a casa con la goccia piena ha vinto.
   Qui non c'è niente da vedere: solo numeri, così si prova anche senza telefono (prove/skate.test.js). Misure: 60 = un metro, y verso l'alto */
(() => {
  const DT = 1 / 120,
    SU = 1900, // quanto pesa salendo col dito giù
    LASCIA = 9000, // salendo col dito alzato: il salto si accorcia
    GIU = 3300, // scendendo: più svelto che a salire
    SALTO = 900,
    PRIMA = 0.18, // un tocco vale anche un attimo prima di atterrare
    DOPO = 0.13, // e un attimo dopo la fine di una ringhiera
    V0 = 325,
    V1 = 385,
    LUNGA = 18600,
    PERDE = 1, // lattine perse a ogni caduta
    PIENA = .45, // quante ne servono, sul totale
    LATTE = 40, // al massimo
    SERVONO = 5, // per lo scatto
    TURBO = 2.6,
    FORTE = 1.26,
    SPINTA = 0.5, // quanto dura la spinta in avanti (il dito che scorre a destra)
    RICARICA = 2.4, // e quanto si aspetta per darne un'altra
    SPINGE = 1.5,
    BIRRA = 1.7, // secondi di lentezza
    PIANO = 0.78;
  /* quanto si è alti t secondi dopo il salto, tenendo il dito giù per "tiene" secondi; e quanto si resta in aria */
  const arcoA = (t, tiene = 9) => {
    const a = Math.min(tiene, SALTO / SU),
      y1 = SALTO * a - (SU * a * a) / 2,
      v1 = SALTO - SU * a,
      b = a + v1 / LASCIA,
      y2 = y1 + (v1 * v1) / 2 / LASCIA;
    return t < a ? SALTO * t - (SU * t * t) / 2 : t < b ? y1 + v1 * (t - a) - (LASCIA * (t - a) ** 2) / 2 : y2 - (GIU * (t - b) ** 2) / 2;
  };
  /* quanto dura il tocco giusto, in secondi, e quando si è in cima */
  const POCO = 0.05,
    MEDIO = 0.19,
    TANTO = 0.45,
    cima = tiene => {
      const a = Math.min(tiene, SALTO / SU);
      return a + (SALTO - SU * a) / LASCIA;
    },
    volo = tiene => cima(tiene) + Math.sqrt((2 * arcoA(cima(tiene), tiene)) / GIU);
  /* gli ostacoli: larghezza, altezza, ci si può salire sopra (1) o no (0) */
  const COSE = {
    panchina: [156, 33, 1],
    ringhiera: [240, 38, 1],
    fioriera: [76, 50, 0],
    scooter: [90, 44, 0],
    coni: [58, 40, 0],
    box: [180, 30, 1],
    rail: [240, 34, 1],
    ampli: [56, 54, 0],
    bidone: [38, 50, 0],
    gomme: [48, 45, 0],
    blocco: [168, 32, 1],
    rocchio: [90, 46, 0],
    capitello: [64, 40, 0],
    casse: [46, 53, 0], // una, due o tre
    vecchio: [34, 66, 0] // il vecchietto col bastone: "piano con lo skate"
  };
  const LUOGHI = {
    napoli: { su: ["panchina", "ringhiera"], no: ["scooter", "fioriera", "coni"], gobbe: 0 },
    modena: { su: ["box", "rail"], no: ["ampli", "bidone", "gomme"], gobbe: 1, piena: .6 },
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
      panni = [], // pendono bassi: chi salta troppo ci finisce dentro
      uno = a => a[Math.floor(r() * a.length)],
      vel = x => V0 + (V1 - V0) * Math.min(1, x / LUNGA),
      /* quante lattine toccano a questo pezzo: le quaranta sono sparse per tutta la corsa */
      tocca = (x, max) => Math.max(0, Math.min(max, LATTE - gocce.length, Math.round((LATTE * Math.min(1, (x + 500) / LUNGA)) - gocce.length))),
      metti = (x, y) => gocce.push({ x, y }),
      /* n lattine lungo il salto giusto, che ha la cima in x: fanno vedere la curva */
      arco = (x, h0, n, tiene) => {
        const v = vel(x),
          T = volo(tiene);
        for (let i = 0; i < n; i++) {
          const t = n === 1 ? cima(tiene) : T * (0.26 + (0.46 * i) / (n - 1));
          metti(x + v * (t - cima(tiene)), h0 + arcoA(t, tiene) + 46);
        }
      },
      /* un ostacolo da saltare, col tocco che chiede */
      pone = (c, x, tiene, k = 1) => {
        const [w, h] = COSE[c];
        cose.push({ c, x, w, h: h * k, su: 0, tiene, k });
        return w;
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
        M = ["no", "su", "due", "tre", "basso", "gobbe", "doppio", "salita", "birra", "bivio"].filter(
          m => m !== prima && (m !== "gobbe" || L.gobbe) && (n > 4 || !["doppio", "salita", "bivio", "tre"].includes(m)) && (birre.length < 11 || (m !== "birra" && m !== "bivio"))
        ),
        /* i primi pezzi insegnano i tre salti, uno alla volta */
        m = ["no", "due", "birra", "vecchio", "tre", "basso"][n] || (n % 7 === 3 ? "vecchio" : n % 6 === 2 && birre.length < 11 ? "birra" : L.gobbe && n % 4 === 1 && prima !== "gobbe" ? "gobbe" : uno(M));
      prima = m;
      n++;
      if (m === "vecchio") {
        const w = pone("vecchio", x, MEDIO);
        arco(x + w / 2, 0, tocca(x, 2), MEDIO);
        x += w + v * 0.2;
      } else if (m === "birra") {
        /* la birra sta per terra, sulla strada facile: le lattine sono sopra, per chi salta */
        birra(x, 34);
        arco(x, 0, Math.min(LATTE - gocce.length, Math.max(1, tocca(x, 2))), POCO);
        x += 40;
      } else if (m === "due" || m === "bivio") {
        /* due casse: medio. Nel bivio chi preme troppo trova la birra in alto */
        const w = pone("casse", x, MEDIO, 2);
        arco(x + w / 2, 0, tocca(x, m === "due" ? 2 : 1), MEDIO);
        m === "bivio" && birra(x + w / 2 + v * 0.16, 268);
        x += w;
      } else if (m === "tre") {
        const w = pone("casse", x, TANTO, 3);
        arco(x + w / 2, 0, tocca(x, 3), TANTO);
        x += w + v * 0.16;
      } else if (m === "basso") {
        /* una cassa sotto ai panni stesi: un tocco e via */
        const w = pone("casse", x, POCO, 1);
        panni.push({ x: x + w / 2 - 95, w: 190, y: 240 });
        arco(x + w / 2, 0, tocca(x, 1), POCO);
        x += w;
      } else if (m === "gobbe") {
        const k = r() < 0.5 ? 2 : 3,
          w = 330,
          h = 52 + r() * 16;
        for (let i = 0; i < k; i++) {
          gobbe.push({ x, w, h });
          i === k - 1 ? arco(x + w * 0.5 + v * cima(MEDIO), h, tocca(x, 2), MEDIO) : tocca(x, 1) && metti(x + w / 2, h + 50);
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
          t = COSE[c][0] > 70 ? 0.1 : POCO,
          w = pone(c, x, t);
        arco(x + w / 2, 0, tocca(x, 2), t);
        x += w;
      } else if (m === "doppio") {
        /* due di fila: il secondo salto parte appena si atterra */
        /* due di fila con due tocchi diversi: poco e poi tanto, o medio e poi poco */
        const D = uno([
          [1, 3],
          [2, 1],
          [1, 2]
        ]);
        D.forEach((k, i) => {
          const t = [POCO, MEDIO, TANTO][k - 1],
            w = pone("casse", x, t, k);
          arco(x + w / 2, 0, tocca(x, 1), t);
          x += w + (i ? 0 : v * (volo(t) - cima(t) + cima([POCO, MEDIO, TANTO][D[1] - 1]) + 0.34));
        });
      } else {
        /* si sale e da lì si salta quello dopo: serve una ringhiera lunga, sennò si è ancora in aria */
        const c = uno(L.su.filter(c => COSE[c][0] > 200)),
          [w, h] = COSE[c],
          [w2] = COSE.casse;
        cose.push({ c, x, w, h, su: 1 });
        tocca(x, 1) && metti(x + 70, h + 50);
        const s = x + w + v * 0.24;
        pone("casse", s, MEDIO, 2);
        arco(s + w2 / 2, h * 0.6, tocca(x, 2), MEDIO);
        x = s + w2;
      }
      x += v * (1.34 - 0.16 * duro + r() * 0.24);
    }
    const fine = x + 320;
    return { luogo, cose, panni, birre, gobbe, fine, gocce: gocce.sort((a, b) => a.x - b.x), serve: Math.ceil(gocce.length * (L.piena || PIENA)) };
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
  const nuovo = p => ({ p, t: 0, x: 0, y: 0, vy: 0, v: V0, terra: true, su: null, prese: 0, di: 0, cad: 0, inv: 0, tiene: false, attesa: 0, aria: 0, gira: 0, lat: 0, turbo: 0, birra: 0, spi: 0, ric: 0, spinte: 0, bevute: p.birre.map(() => 0), presi: 0, fine: "", ev: [], via: p.gocce.map(() => 0), cadute: 0 });
  /* un passo. d = {tocco: appena premuto, giu: premuto, spinta: il dito è scorso a destra, annulla: quel dito aveva appena fatto partire un salto, che non vale} */
  const passo = (s, d) => {
    const p = s.p;
    s.ev.length = 0;
    s.t += DT;
    const meta = (V0 + (V1 - V0) * Math.min(1, s.x / LUNGA)) * (s.birra > 0 ? PIANO : s.turbo > 0 ? FORTE : 1) * (s.spi > 0 ? (s.terra ? SPINGE : 1.28) : 1);
    for (const q of ["turbo", "birra"])
      if (s[q] > 0) {
        s[q] -= DT;
        if (s[q] <= 0 || s.x > p.fine - 160) (s[q] = 0), s.ev.push("calma");
      }
    /* mancata la goccia: atterra, e si ferma piano */
    if (s.fine && s.terra) s.v *= 1 - DT * 2.2;
    else s.v += ((s.cad > 0 ? meta * 0.55 : meta) - s.v) * Math.min(1, DT * (s.cad > 0 ? 9 : s.spi > 0 ? 14 : 5));
    if (s.cad > 0) s.cad -= DT;
    else if (s.inv > 0) s.inv -= DT;
    s.attesa = d.tocco ? PRIMA : s.attesa - DT;
    if (s.spi > 0) s.spi -= DT;
    if (s.ric > 0) s.ric -= DT;
    /* LA SPINTA (Luca: "tap e scroll verso destra per fargli fare un movimento in avanti con lo skate"): per terra è un piede che spinge, in aria allunga il salto. E fa passare prima la birra */
    if (d.annulla) {
      s.attesa = 0;
      if (!s.terra && !s.volo && s.vy > 0) (s.vy = -500), (s.tiene = false);
    }
    if (d.spinta && s.ric <= 0 && s.cad <= 0 && !s.volo && s.x < p.fine - 160) {
      s.spi = s.terra || d.annulla ? SPINTA : SPINTA * 0.7;
      s.ric = RICARICA;
      s.spinte++;
      if (s.birra > 0) s.birra = Math.max(0.01, s.birra - 1);
      s.ev.push("spinta");
    }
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
      const c = p.cose.find(c => s.x > c.x + 6 && s.x < c.x + c.w - 8 && s.y < c.h - (c.su ? 15 : 12));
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
    /* i panni stesi: ci sbatte la testa chi ha premuto troppo. Lo ributtano giù e lo rallentano un attimo */
    if (!s.terra && !s.volo && s.cad <= 0)
      for (const q of p.panni || [])
        if (!q.preso && s.x > q.x && s.x < q.x + q.w && s.y + 100 > q.y) {
          q.preso = true;
          s.vy = Math.min(s.vy, -260);
          s.tiene = false;
          s.birra = Math.max(s.birra, 0.8);
          s.turbo = 0;
          s.presi++;
          s.ev.push("panni" + p.panni.indexOf(q));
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
  const R = { DT, LUNGA, arcoA, cima, volo, POCO, MEDIO, TANTO, pista, nuovo, passo, terra, COSE, LUOGHI, RAMPA, ALTA, SERVONO, TURBO, BIRRA, RICARICA };
  if (typeof module !== "undefined") module.exports = R;
  else window.DRPSKR = R;
})();
