/* SKATE DROP, LE REGOLE (Luca, 1 gen 2027: "un piccolo videogioco in JavaScript 2D di skater e se vinci una sfida stupidissima riesci a vincere le carte").
   Si scappa dalla polizia e si torna a casa. Un dito: si salta appena si tocca; tocco in aria = la mossa dello skater.
   IL VADEMECUM DEL TOCCO (Luca: "premere tanto, premere poco e premere medio a seconda dell'ostacolo che trovi avanti"): POCO, MEDIO, TANTO sono tre salti diversi, e ogni ostacolo chiede il suo.
   Si legge guardando: onda bassa = poco, onda media = medio, onda alta = tanto. Troppo è sbagliato come poco: sopra a certi salti medi c'è una birra.
   NIENTE SCATOLE (Luca, 1 gen 2027: "troppo quadrati gli ostacoli, li vorrei più fluidi, come se fossero delle sinusoidi"): strada a dossi, onde di vernice da saltare, binari curvi.
   LE VIE ("fai dei tunnel dove lui può skateare, delle parti in cui lui si attacca", "in base a dei bonus"): tunnel e cavi si aprono con almeno tre lattine accese, o durante lo scatto. Sennò si passa dalla strada sotto.
   I VOLI ("delle ramp dove lui fa i giri e prende i bonus, i giri danno energy che moltiplicano"): una rampa grande lancia da sola in alto. Ogni tocco in volo è un giro: accende subito una lattina, e le lattine prese in quel volo valgono doppio, poi triplo.
   I GAP E LE COMBO ("tutto il gap di skate, quella lore"): rampa, vuoto, rampa. Quello che si fa senza perdere il filo si somma; tenere il dito all'atterraggio fa il manual, che tiene viva la combo. Chiusa bene vale lattine in più.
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
    V0 = 490, // si corre forte e sempre (Luca: "corri moltissimo e poi magari ti schianti, ma continui a correre")
    V1 = 590,
    LUNGA = 33000,
    PERDE = 1, // lattine perse a ogni caduta
    PIENA = 0.96, // quante ne servono, sul totale
    LATTE = 40, // al massimo
    SERVONO = 5, // per lo scatto
    TURBO = 2.6,
    FORTE = 1.26,
    SPINTA = 0.5, // quanto dura la spinta in avanti (il dito che scorre a destra)
    RICARICA = 2.4, // e quanto si aspetta per darne un'altra
    BIRRA = 1.7, // secondi di lentezza
    PIANO = 0.78,
    FILO = 0.9; // quanto resta viva la combo per terra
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
  /* gli ostacoli: larghezza, altezza. Le onde sono di tre altezze, gli altri sono cose tonde del posto */
  const COSE = {
      scooter: [90, 44],
      coni: [58, 40],
      bidone: [38, 50],
      gomme: [48, 45],
      rocchio: [90, 46],
      onda: [92, 48],
      vecchio: [34, 66] // il vecchietto col bastone: "piano con lo skate"
    },
    ONDE = [0, [140, 48], [158, 98], [176, 150]];
  const LUOGHI = {
    napoli: { no: ["scooter", "coni", "onda"], gap: ["Gap dei Vicoli", "Gap della Scalinata", "Gap del Molo", "Gap della Funicolare"] },
    modena: { no: ["bidone", "gomme", "onda"], gap: ["Gap dei Portici", "Gap del Mercato", "Gap delle Gobbe", "Gap della Torre"] },
    roma: { no: ["rocchio", "scooter", "onda"], gap: ["Gap dei Sampietrini", "Gap del Lungotevere", "Gap dei Fori", "Gap del Gianicolo"] }
  };
  /* quanto è alta una via (binario, tunnel, cavo) in x */
  const quota = (c, x) => {
    const u = Math.max(0, Math.min(1, (x - c.x) / c.w)),
      q = Math.sin(Math.PI * u);
    return c.tipo === "tubo" ? c.h * q ** 0.9 * (0.76 + 0.24 * Math.cos(Math.PI * 4 * u)) : c.tipo === "cavo" ? c.h + 30 * Math.sin(Math.PI * 2 * c.n * u) : c.h * (0.72 + 0.5 * q);
  };
  /* DISCESA LIBERA (Luca: "fai soltanto delle discese, è una discesa libera"): la strada scende sempre, a tratti piano e a tratti a picco. Più pende, più si va forte. In fondo, a casa, torna piana */
  const pendio = x => {
      const b = Math.max(0, Math.min(1, x / 1200, (LUNGA - x) / 1500));
      return b * (0.14 + 0.09 * Math.sin((x * 6.2832) / 5200 - 1.2) + 0.03 * Math.sin((x * 6.2832) / 1900));
    },
    corre = x => (V0 + (V1 - V0) * Math.max(0, Math.min(1, x / LUNGA))) * (1 + pendio(x) * 1.5);
  const caso = s => () => ((s = (s * 1664525 + 1013904223) >>> 0), s / 4294967296);
  /* il percorso: ogni pezzo fa vedere con le gocce dove si salta, senza spiegarlo */
  const pista = (luogo, seme) => {
    const r = caso(seme || 1),
      L = LUOGHI[luogo],
      cose = [],
      gocce = [], // le lattine
      birre = [],
      gobbe = [],
      rampe = [],
      buche = [],
      vie = [],
      panni = [], // pendono bassi: chi salta troppo ci finisce dentro
      uno = a => a[Math.floor(r() * a.length)],
      vel = corre,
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
        const [w, h] = c === "onda" ? ONDE[k] : COSE[c];
        cose.push({ c, x, w, h, su: 0, tiene, k });
        return w;
      },
      birra = (x, y) => birre.push({ x, y });
    let x = 560,
      prima = "",
      gr = 0,
      ng = Math.floor(r() * 4),
      n = 0;
    const GROSSI = ["volo", "tubo", "gap", "volo", "cavo", "gap"];
    for (let i = 0; i < 2; i++) metti(x + i * 90, 50);
    x += 360;
    while (x < LUNGA) {
      const v = vel(x),
        duro = x / LUNGA,
        M = ["no", "su", "due", "tre", "basso", "gobbe", "doppio", "birra", "bivio"].filter(m => m !== prima && (n > 4 || !["doppio", "bivio", "tre"].includes(m)) && (birre.length < 9 || (m !== "birra" && m !== "bivio"))),
        /* i primi pezzi insegnano i tre salti, uno alla volta; poi ogni tre pezzi arriva una cosa grossa */
        m = ["no", "due", "volo", "gap", "tre", "tubo", "vecchio", "birra", "volo", "cavo"][n] || (n % 3 === 2 ? GROSSI[gr++ % GROSSI.length] : n % 7 === 3 ? "vecchio" : n % 5 === 0 && prima !== "gobbe" ? "gobbe" : uno(M));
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
        /* onda media. Nel bivio chi preme troppo trova la birra in alto */
        const w = pone("onda", x, MEDIO, 2);
        arco(x + w / 2, 0, tocca(x, m === "due" ? 2 : 1), MEDIO);
        m === "bivio" && birra(x + w / 2 + v * 0.16, 268);
        x += w;
      } else if (m === "tre") {
        const w = pone("onda", x, TANTO, 3);
        arco(x + w / 2, 0, tocca(x, 3), TANTO);
        x += w + v * 0.16;
      } else if (m === "basso") {
        /* un'onda bassa: un tocco e via */
        const w = pone("onda", x, POCO, 1);
        arco(x + w / 2, 0, tocca(x, 1), POCO);
        x += w;
      } else if (m === "gobbe") {
        /* la strada fa le onde: si sale e si scende, l'ultima lancia */
        const k = r() < 0.5 ? 2 : 3,
          w = 490 + r() * 70;
        for (let i = 0; i < k; i++) {
          const h = 62 + r() * 32;
          gobbe.push({ x, w, h });
          i === k - 1 ? arco(x + w * 0.5 + v * cima(MEDIO), h, tocca(x, 2), MEDIO) : tocca(x, 1) && metti(x + w / 2, h + 50);
          x += w;
        }
        x += v * 0.6;
      } else if (m === "su") {
        /* un binario curvo: ci si sale sopra e si striscia */
        const w = 400 + r() * 130,
          c = { c: "binario", tipo: "binario", x, w, h: 40, su: 1 },
          k = tocca(x, 3);
        cose.push(c);
        for (let i = 0; i < k; i++) metti(x + 60 + (i * (w - 90)) / Math.max(1, k - 1), quota(c, x + 60 + (i * (w - 90)) / Math.max(1, k - 1)) + 50);
        x += w;
      } else if (m === "gap") {
        /* rampa, vuoto, rampa: si salta dal bordo. Largo = tanto, stretto = medio */
        const grande = buche.length > 0 && r() < 0.5 + duro * 0.3,
          t = grande ? TANTO : MEDIO,
          b = v * volo(t) * 0.66,
          h = grande ? 64 : 54;
        rampe.push({ x, w: 280, h });
        buche.push({ x: x + 280, w: b, tiene: t, nome: L.gap[ng++ % 4] });
        rampe.push({ x: x + 280 + b, w: 310, h, giu: 1 });
        arco(x + 280 + v * (cima(t) - 0.04), h, Math.max(tocca(x, 3), Math.min(2, LATTE - gocce.length)), t);
        x += 590 + b + v * 0.3;
      } else if (m === "volo") {
        /* la rampa grande: lancia da sola, e in cielo c'è una curva di lattine */
        const h = 92,
          k = Math.min(LATTE - gocce.length, Math.max(3, tocca(x, 4)));
        rampe.push({ x, w: 330, h, lancio: 1 });
        for (let i = 0; i < k; i++) {
          const t = TV * (0.2 + (0.52 * i) / Math.max(1, k - 1));
          metti(x + 330 + v * 1.05 * t, h + VOLA * t - (GV * t * t) / 2 + 50);
        }
        x += 330 + v * 1.05 * (TV + 0.12);
      } else if (m === "tubo") {
        /* IL TUNNEL: una curva che parte dalla strada e ci torna. Sotto, la strada normale coi suoi guai */
        const w = 1240 + r() * 240,
          c = { c: "tubo", tipo: "tubo", x, w, h: 150, su: 1, via: 1 },
          k = Math.min(LATTE - gocce.length, 4);
        vie.push(c);
        for (let i = 0; i < k; i++) metti(x + w * (0.2 + (0.6 * i) / 3), quota(c, x + w * (0.2 + (0.6 * i) / 3)) + 46);
        pone("onda", x + w * 0.46, POCO, 1);
        x += w + v * 0.3;
      } else if (m === "cavo") {
        /* IL CAVO: in alto, a onde. Ci si aggancia saltando, si salta giù con un tocco */
        const c = { c: "cavo", tipo: "cavo", x: x + v * 0.1, w: 940 + r() * 200, h: 128, n: 2, su: 1, via: 1 },
          k = Math.min(LATTE - gocce.length, 4);
        vie.push(c);
        for (let i = 0; i < k; i++) metti(c.x + 110 + (i * (c.w - 170)) / 3, quota(c, c.x + 110 + (i * (c.w - 170)) / 3) + 50);
        birra(c.x + c.w * 0.62, 34);
        x += v * 0.1 + c.w + v * 0.35;
      } else if (m === "no") {
        const c = uno(L.no),
          t = COSE[c][0] > 70 ? 0.1 : POCO,
          w = pone(c, x, t, 1);
        arco(x + w / 2, 0, tocca(x, 2), t);
        x += w;
      } else {
        /* due di fila con due tocchi diversi: il secondo parte appena si atterra */
        const D = uno([
          [1, 3],
          [2, 1],
          [1, 2]
        ]);
        D.forEach((k, i) => {
          const t = [POCO, MEDIO, TANTO][k - 1],
            w = pone("onda", x, t, k);
          arco(x + w / 2, 0, tocca(x, 1), t);
          x += w + (i ? 0 : v * (volo(t) - cima(t) + cima([POCO, MEDIO, TANTO][D[1] - 1]) + 0.3));
        });
      }
      /* tra una cosa e l'altra la strada non è mai piatta: un'onda lunga, e l'ostacolo sta nella conca dopo */
      const lungo = v * (1.2 - 0.14 * duro + r() * 0.24);
      if (x + lungo < LUNGA) gobbe.push({ x: x + 10, w: lungo - 20, h: 16 + r() * 22, dolce: 1 });
      x += lungo;
    }
    const fine = x + 320;
    return { luogo, cose, panni, birre, gobbe, rampe, buche, vie, fine, gocce: gocce.sort((a, b) => a.x - b.x), serve: Math.ceil(gocce.length * (L.piena || PIENA)) };
  };
  const VOLA = 900, // quanto lancia la rampa grande
    GV = 1500, // e quanto pesa il volo: piano, c'è tempo per i giri
    TV = (VOLA + Math.sqrt(VOLA * VOLA + 2 * GV * 92)) / GV,
    FONDO = 44, // quanto è profondo un gap
    APRE = 3, // lattine accese che servono per le vie
    RAMPA = 200,
    ALTA = 92;
  /* quanto è alta la terra in x, e quanto pende */
  const terra = (p, x) => {
    for (const g of p.gobbe) if (x > g.x && x < g.x + g.w) return [(g.h / 2) * (1 - Math.cos((2 * Math.PI * (x - g.x)) / g.w)), ((g.h * Math.PI) / g.w) * Math.sin((2 * Math.PI * (x - g.x)) / g.w)];
    for (const r of p.rampe || [])
      if (x >= r.x && x < r.x + r.w) {
        const u = ((r.giu ? r.x + r.w - x : x - r.x) / r.w) * (Math.PI / 2);
        return [r.h * (1 - Math.cos(u)), ((r.giu ? -1 : 1) * r.h * Math.sin(u) * Math.PI) / 2 / r.w];
      }
    for (const b of p.buche || []) if (x >= b.x && x < b.x + b.w) return [-FONDO, 0];
    if (x > p.fine && x < p.fine + RAMPA) {
      const t = (x - p.fine) / RAMPA;
      return [ALTA * t * t, (2 * ALTA * t) / RAMPA];
    }
    return [0, 0];
  };
  const nuovo = p => ({ p, t: 0, x: 0, y: 0, vy: 0, v: V0, terra: true, su: null, prese: 0, di: 0, cad: 0, inv: 0, tiene: false, attesa: 0, aria: 0, gira: 0, giri: 0, alto: false, lat: 0, turbo: 0, birra: 0, spi: 0, ric: 0, spinte: 0, bevute: p.birre.map(() => 0), presi: 0, fine: "", ev: [], via: p.gocce.map(() => 0), cadute: 0, lan: 1, combo: 0, filo: 0, man: 0, mani: 0, meglio: 0 });
  /* una lattina in più nella carica: a cinque parte lo scatto */
  const energia = s => {
    if (++s.lat < SERVONO) return;
    s.lat = 0;
    s.birra = 0;
    s.turbo = TURBO;
    s.ev.push("turbo");
  };
  /* una via è aperta? */
  const aperta = s => s.turbo > 0 || s.lat >= APRE;
  /* un altro anello della combo */
  const lega = (s, k) => {
    s.combo++;
    s.filo = FILO;
    s.meglio = Math.max(s.meglio, s.combo);
    s.ev.push("lega" + k);
  };
  /* un passo. d = {tocco: appena premuto, giu: premuto, spinta: il dito è scorso a destra, annulla: quel dito aveva appena fatto partire un salto, che non vale} */
  const passo = (s, d) => {
    const p = s.p;
    s.ev.length = 0;
    s.t += DT;
    const meta = corre(s.x) * (s.birra > 0 ? PIANO : s.turbo > 0 ? FORTE : 1) * (s.spi > 0 ? (s.terra ? 1.34 : 1.2) : 1) * s.lan * (s.man > 0 ? 1.06 : 1) * (s.alto ? 1.05 : 1) * (1 + Math.min(s.combo, 10) * 0.008) * (1 - (s.terra && !s.su ? Math.max(-0.5, Math.min(0.5, terra(p, s.x)[1])) * 0.22 : 0));
    /* lo slancio: torna pieno in tre secondi, uno schianto ne toglie un quinto */
    s.lan = Math.min(1, s.lan + DT * 0.07);
    for (const q of ["turbo", "birra"])
      if (s[q] > 0) {
        s[q] -= DT;
        if (s[q] <= 0 || s.x > p.fine - 160) (s[q] = 0), s.ev.push("calma");
      }
    /* mancata la goccia: atterra, e si ferma piano */
    if (s.fine && s.terra) s.v *= 1 - DT * 2.2;
    else s.v += ((s.cad > 0 ? meta * 0.72 : meta) - s.v) * Math.min(1, DT * (s.cad > 0 ? 9 : s.spi > 0 ? 14 : 7));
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
        if (s.x > s.su.x + s.su.w - 1) {
          /* dal tunnel si esce sulla strada, da cavi e binari si vola giù */
          const giu = s.su.tipo !== "tubo";
          s.su = null;
          if (giu) (s.terra = false), (s.vy = 60);
        } else suolo = quota(s.su, s.x);
      } else if (s.y - h > 14) {
        /* finita la rampa: si parte da soli, ma piano. Per passare il gap serve il salto */
        s.terra = false;
        const r = p.rampe.find(r => r.lancio && Math.abs(r.x + r.w - s.x) < 30);
        s.vy = r ? VOLA : 180;
        if (r && s.cad <= 0) (s.alto = true), (s.giri = 0), (s.saltato = true), s.ev.push("lancio");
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
    if (d.tocco && s.su && s.su.tipo === "tubo") {
      /* nel tunnel il tocco è una mossa: dal tunnel non si salta fuori */
      s.attesa = 0;
      if (!(s.tun > s.t)) (s.tun = s.t + 0.4), s.ev.push("gira"), lega(s, "mossa");
    }
    if (d.tocco && s.alto && !s.terra) {
      s.attesa = 0;
      if (!s.gira) {
        s.gira = 1e-3;
        s.giri++;
        s.ev.push("giro" + s.giri);
        lega(s, "giro");
        energia(s);
      }
    }
    if (s.attesa > 0 && s.cad <= 0 && !s.volo && s.x < p.fine - 40) {
      if (s.terra || (s.aria < DOPO && s.vy <= 0 && !s.saltato)) {
        s.vy = SALTO + Math.max(0, Math.min(s.su ? 0 : pend * s.v, 260)) * 0.6;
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
        lega(s, "mossa");
      }
    }
    if (!s.terra) {
      if (!d.giu) s.tiene = false;
      s.vy -= (s.volo ? 1670 : s.alto ? GV : s.vy <= 0 || s.cad > 0 ? GIU : s.tiene ? SU : LASCIA) * DT;
      const prima = s.y;
      s.y += s.vy * DT;
      if (s.gira) s.gira = s.gira + DT / 0.34 >= 1 ? (s.alto ? 0 : 1) : s.gira + DT / 0.34;
      if (s.vy <= 0 && (!s.volo || s.fine === "persa")) {
        const c = s.cad <= 0 && p.cose.find(c => c.su && s.x > c.x - 12 && s.x < c.x + c.w - 30 && prima >= quota(c, s.x) - 18 && s.y <= quota(c, s.x));
        if (c) {
          s.terra = true;
          s.su = c;
          s.y = quota(c, s.x);
          s.ev.push("sale");
          lega(s, "grind");
        } else if (s.y <= h) {
          s.terra = true;
          s.y = h;
          s.ev.push("terra");
          for (const b of p.buche || [])
            if (!b.fatto && s.saltato && s.x > b.x + b.w && s.x < b.x + b.w + 420) {
              b.fatto = 1;
              s.ev.push("gap" + p.buche.indexOf(b));
              lega(s, "gap");
            }
          /* il manual: si atterra col dito ancora giù */
          if (d.giu && s.cad <= 0 && !s.volo && h > -1) s.man = 1.8;
        }
        if (s.terra) (s.gira = 0), (s.saltato = false), (s.alto = false);
      }
    }
    /* le vie: la bocca del tunnel prende chi arriva basso, il cavo chi gli passa vicino saltando */
    if (!s.su && s.cad <= 0 && !s.volo && s.v > 0)
      for (const c of p.vie || []) {
        if (c.chiusa || s.x < c.x || s.x > c.x + c.w - 60) continue;
        const t = c.tipo === "tubo",
          q = quota(c, s.x);
        if (t && s.x > c.x + 40) continue;
        if (t ? s.y < 80 : !s.terra && s.vy < 420 && Math.abs(s.y - q) < 26) {
          if (!aperta(s)) {
            t && (c.chiusa = 1);
            continue;
          }
          s.su = c;
          s.terra = true;
          s.y = q;
          s.vy = s.gira = s.man = 0;
          s.saltato = false;
          c.presa = 1;
          s.ev.push(t ? "entra" : "aggancia");
          lega(s, t ? "tunnel" : "cavo");
          break;
        }
      }
    /* il manual e la combo: finché si è in aria, su una via o in manual il filo non si perde */
    if (s.man > 0) {
      s.man = d.giu && s.terra && !s.su && s.cad <= 0 ? s.man - DT : 0;
      if (s.man > 0 && !s.mani) (s.mani = 1), lega(s, "manual");
    }
    if (!s.terra) s.mani = 0;
    if (s.combo && s.terra && !s.su && s.man <= 0 && (s.filo -= DT) <= 0) {
      const n = s.combo,
        b = n >= 12 ? 3 : n >= 7 ? 2 : n >= 4 ? 1 : 0;
      s.combo = 0;
      s.prese += b;
      s.ev.push("combo" + n + "_" + b);
    }
    /* il vuoto: chi ci finisce dentro cade e risale */
    const buca = s.cad <= 0 && s.inv <= 0 && !s.volo && !s.su && s.y < -14 && (p.buche || []).find(b => s.x > b.x && s.x < b.x + b.w);
    /* la botta: solo di fianco, e con un po' di manica larga. Le onde sono tonde anche per chi ci sbatte */
    if (s.cad <= 0 && s.inv <= 0 && !s.volo && !s.su) {
      const c = buca || p.cose.find(c => !c.su && s.x > c.x + 6 && s.x < c.x + c.w - 8 && s.y < (c.c === "onda" ? c.h * Math.sin((Math.PI * (s.x - c.x)) / c.w) ** 1.2 : c.h) - 14);
      if (c) {
        s.cad = 0.5;
        s.alto = false;
        s.lan = 0.8;
        s.inv = 1;
        s.cadute++;
        s.colpa = c;
        s.vy = buca ? 820 : 420;
        s.combo = s.man = 0;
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
        if (s.bevute[i] || (s.su && s.su.tipo === "tubo") || Math.abs(q.x - s.x) > 26 || Math.abs(q.y - s.y - 46) > 46) return;
        s.bevute[i] = 1;
        s.birra = BIRRA;
        s.turbo = 0;
        s.combo = s.man = 0;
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
    /* un ostacolo saltato è un anello della combo */
    if (!s.terra && s.cad <= 0)
      for (const c of p.cose) if (!c.su && !c.fatto && s.x > c.x + c.w - 8 && s.x < c.x + c.w + 30) (c.fatto = 1), lega(s, "salto");
    while (s.di < p.gocce.length && p.gocce[s.di].x < s.x - 60) s.di++;
    if (s.cad <= 0)
      for (let i = s.di; i < p.gocce.length && p.gocce[i].x < s.x + 46; i++) {
        const g = p.gocce[i],
          b = s.y + 50;
        if (!s.via[i] && Math.abs(g.x - s.x) < 42 && Math.abs(g.y - b) < 66) {
          s.via[i] = 1;
          s.prese += s.alto ? Math.min(3, 1 + s.giri) : 1;
          s.ev.push("goccia" + i);
          energia(s);
        }
      }
    if (s.volo && !s.fine && s.vy < 250) {
      s.fine = s.prese >= p.serve ? "vinta" : "persa";
      s.ev.push(s.fine);
    }
    return s;
  };
  const R = { DT, LUNGA, arcoA, cima, volo, POCO, MEDIO, TANTO, pista, nuovo, passo, terra, COSE, LUOGHI, RAMPA, ALTA, SERVONO, TURBO, BIRRA, RICARICA, APRE, FONDO, FILO, quota, aperta, pendio };
  if (typeof module !== "undefined") module.exports = R;
  else window.DRPSKR = R;
})();
