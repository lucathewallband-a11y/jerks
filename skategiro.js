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
      cassette: [66, 46], // le cassette del pesce, a Genova
      bitta: [46, 44], // dove si legano le barche
      vecchio: [34, 66], // il vecchietto col bastone: "piano con lo skate"
      valigie: [62, 46],
      monopattino: [88, 46],
      /* I MANAGER CATTIVI DI MILANO (Luca, 2 gen 2027: "i manager cattivi che ti mettono i bastoni tra le ruote"): inventati. falco infila il bastone d'oro tra le ruote = poco; squalo lancia i contratti in aria = medio, e chi preme troppo ne prende uno in faccia; capo sta in mezzo alla strada = tanto */
      falco: [92, 44],
      squalo: [40, 84],
      capo: [104, 132]
    },
    GENTE = ["vecchio", "falco", "squalo", "capo"], // nessuno scatto ci passa in mezzo
    ONDE = [0, [140, 48], [158, 98], [176, 150]];
  /* I POSTI (Luca, 1 gen 2027: "roma e napoli salite e discese, invece Pavia tutta quanta piatta, difficilissima da fare"): va = quanto corre la città (Luca, 2 gen 2027: "che scorre più veloce e più lento su un ambiente rispetto a un altro"), acqua = quanto ci piove ("alcuni in cui piove di più e alcuni in cui piove di meno"), onda = quanto sale e scende la strada, duro = quanto parte già difficile, vale = quanto contano lì i punti */
  const LUOGHI = {
    napoli: { no: ["scooter", "coni", "onda"], va: 1.06, acqua: 0.9, onda: 1, duro: 0, vale: 1, passo: 0.67, gap: ["Tagliamm mmiez e vic", "Scennimm p e scale", "Ncopp o mol", "Pigliamm a funicolare"] },
    roma: { no: ["rocchio", "scooter", "onda"], va: 0.92, acqua: 0.35, onda: 1.15, duro: 0, vale: 1, passo: 0.67, gap: ["Gap dei Sampietrini", "Gap del Lungotevere", "Gap dei Fori", "Gap del Gianicolo"] },
    pavia: { no: ["bidone", "gomme", "onda"], va: 1.22, acqua: 1, onda: 0, duro: 0.55, vale: 1.1, passo: 1, gap: ["Gap del Ticino", "Gap del Ponte", "Gap delle Torri", "Gap della Nebbia"] },
    /* sotto i portici: strada quasi piatta, si parte già svegli */
    bologna: { no: ["bidone", "gomme", "onda"], va: 0.79, acqua: 0.3, onda: 0.35, duro: 0.25, vale: 1.05, passo: 0.93, gap: ["Gap dei Portici", "Gap delle Torri", "Gap del Canale", "Gap dei Colli"] },
    /* i vicoli che salgono e scendono: le salite più ripide di tutte, e dal mare piove forte */
    genova: { no: ["cassette", "bitta", "onda"], va: 1, acqua: 0.75, onda: 1.3, duro: 0.3, vale: 1.1, passo: 0.9, gap: ["Gap del Molo", "Gap dei Caruggi", "Gap della Lanterna", "Gap della Sopraelevata"] },
    /* MILANO, IL LIVELLO FINALE (Luca: "da dove la pioggia ha cominciato a cadere, quello è il livello finale del gioco"): diluvia sempre, e ci sono i manager (capi) */
    milano: { no: ["valigie", "monopattino", "onda"], va: 1.12, acqua: 1.05, onda: 0.7, duro: 0.35, vale: 1.25, passo: 1, capi: 1, gap: ["Gap dei Navigli", "Gap del Tram", "Gap dei Grattacieli", "Gap delle Guglie"] }
  };
  /* LE SKILL ("ogni skater ha una skill diversa"): LAVA con lo scatto acceso spacca gli ostacoli; PUNK salta due volte e le sue combo valgono di più; MUNDI corre più di tutti e plana col dito giù; il bolognese trova tunnel e cavi sempre aperti, e gli serve qualche lattina in più; GENOVA tiene viva la combo il doppio (filo), ma ogni anello vale meno, sennò il record sarebbe sempre suo */
  const SKILL = { napoli: { forza: 1, v: 1, combo: 1 }, modena: { doppio: 1, v: 1, combo: 1.2 }, roma: { plana: 1, v: 1.06, combo: 1 }, bologna: { vie: 1, v: 1, combo: 1, serve: 1.03 }, genova: { filo: 2, v: 1, combo: 0.6 } };
  /* quanto è alta una via (binario, tunnel, cavo) in x */
  const quota = (c, x) => {
    const u = Math.max(0, Math.min(1, (x - c.x) / c.w)),
      q = Math.sin(Math.PI * u);
    return c.tipo === "tubo" ? c.h * q ** 0.9 * (0.76 + 0.24 * Math.cos(Math.PI * 4 * u)) : c.tipo === "cavo" ? c.h + 30 * Math.sin(Math.PI * 2 * c.n * u) : c.h * (0.72 + 0.5 * q);
  };
  /* SALITE E DISCESE: dove la strada scende si vola, dove sale si fatica. Più pende, più si va forte. In fondo, a casa, torna piana */
  const pendio = (x, luogo) => {
      const b = Math.max(0, Math.min(1, x / 900, (LUNGA - x) / 1500)) * LUOGHI[luogo].onda;
      return b && b * (0.05 + 0.27 * Math.sin((x * 6.2832) / 5200) + 0.045 * Math.sin((x * 6.2832) / 1700));
    },
    corre = (x, luogo) => {
      const k = pendio(x, luogo);
      return (LUOGHI[luogo].va || 1) * (V0 + 30 + (V1 - V0) * Math.max(0, Math.min(1, x / LUNGA))) * (1 + k * (k > 0 ? 0.95 : 0.7));
    };
  const caso = s => () => ((s = (s * 1664525 + 1013904223) >>> 0), s / 4294967296);
  /* il percorso: ogni pezzo fa vedere con le gocce dove si salta, senza spiegarlo */
  /* I LIVELLI (Luca: "a mano a mano che vinci il livello è sempre più alto"): da 1 in su. duro va da 0 verso 1 senza arrivarci mai: più veloce, cose più vicine, più malus, goccia più grande, guardie che non si stancano */
  const livelli = liv => 1 - Math.exp(-(Math.max(1, liv || 1) - 1) / 7);
  /* OGNI CITTÀ HA 10 LIVELLI (Luca, 2 gen 2027: "rendilo molto più appagante su 10 livelli a città", "non farle sembrare monotone"), e finiti tutti è platinata. passo = quanto sale la difficoltà da uno all'altro */
  const PROVE = 10,
    /* OGNUNO HA IL SUO: n = come si presenta, suo = i pezzi che tornano sempre, grossi = le cose grandi, una ogni tre pezzi */
    /* quante lattine chiede la goccia, sul totale per terra: misurate su 240 corse simulate a livello, così si sale piano anche se ogni livello è diverso (prove/skate.test.js) */
    CHIEDE = {
      napoli: [0.92, 0.975, 1.075, 1.17, 0.868, 0.925, 1.179, 1, 1.256, 1.079],
      roma: [0.92, 0.925, 1, 1.17, 0.825, 0.85, 1.205, 1.05, 1.211, 1.075],
      pavia: [1.077, 1.075, 1.128, 1.26, 0.923, 1.05, 1.2, 1.132, 1.237, 1.135],
      bologna: [0.88, 1.025, 1, 1.27, 0.825, 0.825, 1.179, 1.1, 1.25, 1.075],
      genova: [0.9, 1, 1.075, 1.2, 0.85, 0.9, 1.2, 0.975, 1.256, 1.051],
      milano: [1.05, 1.075, 1.175, 1.3, 0.95, 1.025, 1.25, 1.06, 1.235, 1.12]
    },
    TEMI = [
      null, // il primo insegna tutto, un pezzo alla volta
      { n: "Diluvia.", piove: 0.45, suo: ["pozza", "pozza", "basso"], grossi: ["volo", "gap", "tubo", "evo"] },
      { n: "Tutto ringhiere.", piove: -0.1, suo: ["su", "su", "due"], grossi: ["cavo", "volo", "evo", "gap"] },
      { n: "Solo rampe.", piove: -0.25, suo: ["birra", "due", "pozza"], grossi: ["volo", "gap", "volo", "tubo"] },
      { n: "Salta il vuoto.", piove: 0.1, suo: ["basso", "su", "no"], grossi: ["gap", "gap", "evo", "gap"] },
      { n: "Sottoterra.", piove: -0.2, suo: ["pozza", "birra", "due"], grossi: ["tubo", "cavo", "tubo", "evo"] },
      { n: "Onde alte.", piove: 0.25, suo: ["tre", "gobbe", "due"], grossi: ["volo", "tubo", "evo", "gap"] },
      { n: "Ora di punta.", piove: -0.25, suo: ["no", "vecchio", "no"], grossi: ["gap", "cavo", "evo", "volo"] },
      { n: "In cielo.", piove: 0, suo: ["su", "doppio", "pozza"], grossi: ["evo", "volo", "evo", "cavo"] },
      { n: "L'ultima.", piove: 0.5, suo: ["doppio", "tre", "pozza", "bivio"], grossi: ["evo", "gap", "cavo", "volo", "tubo"] }
    ];
  const pista = (luogo, seme, prova, chi, carta) => {
    const liv = 1 + (Math.max(1, prova || 1) - 1) * (LUOGHI[luogo].passo || 1),
      TE0 = TEMI[Math.max(1, prova || 1) - 1];
    let conCarta = null;
    const D = LUOGHI[luogo].duro,
      q = D + (1 - D) * livelli(liv),
      piatta = !LUOGHI[luogo].onda,
      sk = SKILL[chi] || { v: 1, combo: 1 },
      vk = (1 + 0.5 * q) * sk.v,
      r = caso(seme || 1),
      L = LUOGHI[luogo],
      cose = [],
      gocce = [], // le lattine
      birre = [], // i malus: 0 birra, 1 sigaretta, 2 canna, 3 il contratto dei manager
      acque = [], // l'acqua: toglie subito il malus e copre dal prossimo
      gobbe = [],
      rampe = [],
      buche = [],
      bagni = [], // LE POZZANGHERE (Luca: "occhio alle pozzanghere, bisogna schivarle"): si saltano. Chi ci passa dentro non cade, ma rallenta e le guardie si avvicinano
      vie = [],
      evo = [],
      panni = [], // pendono bassi: chi salta troppo ci finisce dentro
      uno = a => a[Math.floor(r() * a.length)],
      vel = x => corre(x, luogo) * vk,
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
      birra = (x, y) => birre.push({ x, y, k: [0, 1, 0, 2, 1][birre.length % 5] });
    let x = 560,
      prima = "",
      gr = 0,
      ng = Math.floor(r() * 4),
      n = 0;
    const GROSSI = TE0 ? TE0.grossi : ["evo", "gap", "volo", "tubo", "evo", "gap", "volo", "cavo"],
      SUO = TE0 && TE0.suo.map(k => (piatta && k === "gobbe" ? "doppio" : k));
    for (let i = 0; i < 2; i++) metti(x + i * 90, 50);
    x += 360;
    while (x < LUNGA) {
      const v = vel(x),
        duro = x / LUNGA,
        M = ["no", "su", "due", "tre", "basso", "gobbe", "doppio", "birra", "bivio", "pozza", "pozza"].filter(m => m !== prima && (!piatta || m !== "gobbe") && (n > 4 || !["doppio", "bivio", "tre"].includes(m)) && (birre.length < 9 + 9 * q || (m !== "birra" && m !== "bivio")));
      /* i primi pezzi insegnano i tre salti, uno alla volta; poi ogni tre pezzi arriva una cosa grossa */
      let m = SUO ? (n % 3 === 2 ? GROSSI[gr++ % GROSSI.length] : n % 3 === 0 ? SUO[(n / 3) % SUO.length] : n % 9 === 4 ? "pozza" : n % 9 === 7 ? "vecchio" : uno(M)) : ["no", "pozza", "due", "volo", "gap", "tre", "tubo", "vecchio", "birra", "evo", "volo", "cavo"][n] || (n % 6 === 0 || n % 12 === 9 ? "pozza" : n % 3 === 2 ? GROSSI[gr++ % GROSSI.length] : n % 6 === 4 ? "vecchio" : n % 5 === 0 && prima !== "gobbe" ? (piatta ? "doppio" : "gobbe") : uno(M));
      prima = m;
      n++;
      /* a Milano i manager prendono il posto di vecchietto, onde e ostacoli. Il capo da metà strada in poi, e dal secondo livello */
      if (L.capi) m = m === "vecchio" ? (["falco", "squalo"][Math.floor(n / 9) % 2]) : m === "basso" && n > 4 ? "falco" : m === "bivio" || (m === "due" && r() < 0.6) ? "squalo" : m === "tre" || (m === "no" && prova > 1 && duro > 0.45 && r() < 0.3) ? (prova > 1 && duro > 0.3 ? "capo" : "squalo") : m;
      if (m === "falco" || m === "capo") {
        const t = m === "falco" ? 0.1 : TANTO,
          w = pone(m, x, t);
        arco(x + w / 2, 0, tocca(x, m === "capo" ? 3 : 2), t);
        x += w + v * (m === "capo" ? 0.2 : 0.06);
      } else if (m === "squalo") {
        const w = pone("squalo", x, MEDIO);
        arco(x + w / 2, 0, tocca(x, 2), MEDIO);
        birre.push({ x: x + w / 2 + v * 0.16, y: 276, k: 3 });
        x += w + v * 0.1;
      } else if (m === "vecchio") {
        const w = pone("vecchio", x, MEDIO);
        arco(x + w / 2, 0, tocca(x, 2), MEDIO);
        x += w + v * 0.2;
      } else if (m === "pozza") {
        /* piccola = un tocco, larga = medio */
        const g = n > 6 && r() < 0.35 + 0.3 * q,
          t = g ? MEDIO : POCO,
          w = g ? 215 : 140;
        bagni.push({ x, w, tiene: t });
        arco(x + w / 2, 0, tocca(x, 2), t);
        x += w;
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
      } else if (m === "evo") {
        /* LA RAMPA DELLE EVOLUZIONI (Luca: "toccando delle rampe speciali, ma si attivano soltanto se stai in super bonus"): spenta è una gobba lunga, accesa lancia altissimo. Sotto c'è un binario per atterrare */
        const g = { x, w: 620, h: 84, evo: 1 };
        gobbe.push(g);
        evo.push(g);
        const c = { c: "binario", tipo: "binario", x: x + 310 + v * 1.1 * TE - 190, w: 460, h: 40, su: 1 },
          k = tocca(x, 3);
        for (let i = 0; i < k; i++) metti(c.x + 90 + i * 140, quota(c, c.x + 90 + i * 140) + 50);
        cose.push(c);
        x = c.x + c.w;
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
      const lungo = v * (1.2 - 0.14 * duro + r() * 0.24) * (1 - 0.4 * q);
      if (x + lungo < LUNGA && !piatta) gobbe.push({ x: x + 10, w: lungo - 20, h: 16 + r() * 22, dolce: 1 });
      /* l'acqua: ogni sei pezzi, in mezzo alla strada, dopo i guai */
      if (n % 6 === 4 && x + lungo < LUNGA) acque.push({ x: x + lungo * 0.5, y: (piatta ? 0 : gobbe[gobbe.length - 1].h) + 52 });
      /* LA CARTA LUNGO LA STRADA (dal livello 5): sospesa nel punto più alto del salto più lungo. Si prende solo col tempo giusto e il dito giù fino in cima */
      if (carta && !conCarta && x > LUNGA * 0.6) conCarta = { x: x + lungo * 0.5, y: arcoA(cima(TANTO), TANTO) + 66 };
      x += lungo;
    }
    const fine = x + 320;
    return { luogo, chi, sk, carta: conCarta, liv, pioggia: Math.max(0.15, Math.min(1.5, (LUOGHI[luogo].acqua || 0.6) + ((TE0 && TE0.piove) || (TE0 ? 0 : -0.15)))), prova: prova || 1, q, vk, cose, panni, birre, acque, gobbe, rampe, buche, bagni, vie, evo, fine, gocce: gocce.sort((a, b) => a.x - b.x), serve: Math.ceil(gocce.length * (CHIEDE[luogo] || CHIEDE.roma)[Math.max(1, prova || 1) - 1] * (sk.serve || 1) - 0.01) };
  };
  const VOLA = 900, // quanto lancia la rampa grande
    GV = 1500, // e quanto pesa il volo: piano, c'è tempo per i giri
    TV = (VOLA + Math.sqrt(VOLA * VOLA + 2 * GV * 92)) / GV,
    VE = 1180, // le evoluzioni: più in alto ancora
    TE = (VE + Math.sqrt(VE * VE + 2 * GV * 50)) / GV,
    EVOLVE = 4, // quante se ne fanno in un volo, al massimo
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
  const nuovo = p => ({ p, liv: p.prova || 1, carta: false, t: 0, x: 0, y: 0, vy: 0, v: V0, terra: true, su: null, prese: 0, di: 0, cad: 0, inv: 0, tiene: false, attesa: 0, aria: 0, gira: 0, giri: 0, alto: false, lat: 0, turbo: 0, birra: 0, spi: 0, ric: 0, spinte: 0, bevute: p.birre.map(() => 0), sorsi: (p.acque || []).map(() => 0), fresco: 0, guai: 0.3, preso: 0, punti: 0, presi: 0, fine: "", ev: [], via: p.gocce.map(() => 0), cadute: 0, crepe: 0, lan: 1, combo: 0, filo: 0, man: 0, mani: 0, meglio: 0, puliti: 0, sup: false, evo: 0, evoluzioni: 0 });
  /* LA VITA EXTRA (Luca, 2 gen 2027): si riparte sulla stessa pista, rifatta nuova (p), un pezzo prima di dove è finita e mai oltre metà strada, lontano dalle cose e con le guardie staccate. s = la corsa persa. Le lattine prese fin lì restano, e quelle che mancano le mette la carta bruciata: chi raccoglie come prima ce la fa. Non si rivota per Gold Top (gara) */
  const META = 0.5,
    rialza = (p, s) => {
      const n = nuovo(p),
        via = [...p.cose, ...p.buche, ...p.bagni, ...p.rampe, ...p.panni].filter(c => !c.su),
        libero = x => !via.some(c => c.x < x + 430 && c.x + (c.w || 0) > x - 60) && !p.birre.some(b => Math.abs(b.x - x - 100) < 260);
      let x = Math.max(0, Math.min(s.x - 250, p.fine * META));
      for (let k = x; k > Math.max(0, x - 2200); k -= 20)
        if (libero(k)) {
          x = k;
          break;
        }
      const resta = p.gocce.filter(g => g.x > x).length,
        dopo = p.gocce.filter((g, i) => g.x > x && s.via[i]).length;
      n.x = x;
      n.y = terra(p, x)[0];
      n.inv = 2;
      n.guai = 0;
      n.punti = s.punti;
      n.cadute = s.cadute;
      n.carta = s.carta;
      n.prese = Math.max(0, s.prese - dopo, Math.ceil(p.serve - (resta * p.serve * 0.95) / p.gocce.length));
      n.vita = n.gara = 1;
      return n;
    };
  /* una lattina in più nella carica: a cinque parte lo scatto */
  const energia = s => {
    if (++s.lat < SERVONO) return;
    s.lat = 0;
    s.birra = 0;
    s.turbo = TURBO;
    /* IL SUPER BONUS: due scatti di fila senza mai cadere. Resta acceso finché non si cade o si prende un malus */
    if (++s.puliti >= 2 && !s.sup) (s.sup = true), s.ev.push("super");
    s.ev.push("turbo");
  };
  /* I TRICK SERVONO A SCAPPARE (Luca: "belli i trick ma dagli un senso"): fatto sopra a qualcosa e chiuso bene, le guardie perdono terreno e si carica una tacca dello scatto. Fatto nel vuoto vale solo i punti */
  const semina = s => {
    if (!s.trick || s.cad > 0) return;
    s.trick = 0;
    const dentro = c => c.x + c.w > s.x0 && c.x < s.x;
    if (!s.p.fine || s.fine || !(s.alto || [s.p.cose, s.p.bagni, s.p.buche].some(q => (q || []).some(dentro)))) return;
    stacca(s, 0.2);
    s.ev.push("semina");
    s.turbo > 0 || energia(s);
  };
  /* una via è aperta? */
  const aperta = s => (s.p.sk || 0).vie || s.turbo > 0 || s.lat >= APRE;
  /* I PUNTI (Luca: "uno skill gap di punteggio", "il punteggio più alto che puoi fare in una partita tipo 1 milione"): scala da sala giochi. Correre e basta vale poco, le cose difficili tanto, e la combo moltiplica forte.
     Un milione è il tetto: ci si arriva solo con una partita perfetta, e più facilmente ai livelli alti */
  const MILIONE = 1000000,
    punti = (s, n) => (s.punti = Math.min(MILIONE, s.punti + Math.round((n * PESO * ((LUOGHI[s.p.luogo] || {}).vale || 1) * (1 + 0.5 * Math.min(1, (s.p.liv || 1) / 20 - 0.05))) / 10) * 10)),
    PESO = 13,
    VALE = { salto: 40, mossa: 60, grind: 80, evo: 300, manual: 80, rompe: 90, giro: 120, tunnel: 200, cavo: 250, gap: 300 };
  /* un altro anello della combo */
  const lega = (s, k) => {
    s.combo++;
    s.filo = FILO * ((s.p.sk || 0).filo || 1);
    s.meglio = Math.max(s.meglio, s.combo);
    /* chi la tiene viva il doppio non aspetta che finisca: le lattine in regalo arrivano mentre cresce, alle stesse soglie */
    if ((s.p.sk || 0).filo && (s.combo === 4 || s.combo === 7 || s.combo === 12 || (s.combo > 12 && s.combo % 8 === 4))) s.prese++;
    punti(s, (VALE[k] || 40) * Math.min(12, 1 + (s.combo - 1) * 0.5) * ((s.p.sk || 0).combo || 1));
    s.ev.push("lega" + k);
  };
  /* LE GUARDIE (Luca: "scappa dalla polizia", "se perdi il poliziotto ti arresta"): guai va da 0 (seminate) a 1 (ti prendono). Cadute e malus le fanno avvicinare, correre pulito le stanca, lo scatto e la spinta le staccano */
  /* LA GUARDIA ADDOSSO (Luca, 2 gen 2027: "quando il poliziotto sta a contatto con te, crea uno skill gap, fallo diventare un po' più complicato e fallo perdere un po' di più questo che sta continuando a spammare cose a caso"): da ADDOSSO in su non si stanca più da sola. Un errore e ti prende; ogni ostacolo saltato giusto la stacca, e sotto a SEMINATA è fatta. SPRECO = quanto si avvicina a ogni salto fatto nel vuoto */
  const ADDOSSO = 0.66,
    SEMINATA = 0.46,
    SPRECO = 0.08,
    /* chi martella lo schermo: ogni tocco riempie la foga, che scende da sola; passato FOGA ogni tocco in più chiama la guardia. In volo dalle rampe i giri non contano */
    FOGA = 3.2,
    CALMA = 1.7;
  const guaio = (s, k) => {
    s.guai = Math.min(1, s.guai + k);
    if (s.guai >= ADDOSSO && !s.addosso && !s.fine && !s.volo && s.p.fine) (s.addosso = 1), s.ev.push("addosso");
    if (s.guai < 1 || s.fine || s.volo || s.x > s.p.fine - 500) return (s.guai = Math.min(s.guai, 0.99));
    arresta(s);
  };
  const arresta = s => {
    s.fine = "persa";
    s.preso = s.guai = 1;
    s.turbo = s.combo = s.man = 0;
    s.ev.push("presa");
  };
  /* LO SKATE SI ROMPE (Luca, 2 gen 2027: "se cadi 4 volte ti si rompe lo skate e la guardia ti acchiappa"): ogni caduta è una crepa, alla quarta si spezza, anche a un passo da casa. Con la vita extra la tavola è nuova */
  const ROMPE = 4;
  /* si stacca solo così */
  const stacca = (s, k) => {
    s.guai = Math.max(0, s.guai - k);
    if (s.addosso && s.guai < SEMINATA) (s.addosso = 0), s.ev.push("seminata");
  };
  /* un salto serve se sotto, o dove arriva, c'era qualcosa; se ha preso una lattina; o se porta su una via. Gli altri sono tocchi a caso: uno ogni tanto si perdona */
  const SERVE = ["cose", "bagni", "buche", "vie", "birre", "rampe", "gobbe", "panni"],
    atterra = s => {
      if (!s.salta || s.cad > 0) return;
      s.salta = 0;
      const p = s.p;
      if (!p.fine || s.fine || s.volo || s.x > p.fine - 500) return;
      const serve = s.utile || SERVE.some(k => (p[k] || []).some(c => c.x + (c.w || 0) > s.x0 - 40 && c.x < s.x + 90));
      s.utile = 0;
      if (serve) return (s.vuoti = Math.max(0, (s.vuoti || 0) - 0.5));
      s.vuoti = (s.vuoti || 0) + 1;
      if (s.vuoti > 1) guaio(s, SPRECO * (s.addosso ? 1.6 : 1)), s.ev.push("vuoto");
    };
  /* un passo. d = {tocco: appena premuto, giu: premuto, spinta: il dito è scorso a destra, annulla: quel dito aveva appena fatto partire un salto, che non vale} */
  const SCIVOLA = 0.5;
  const passo = (s, d) => {
    const p = s.p;
    s.ev.length = 0;
    s.t += DT;
    if (s.preso) d = {};
    stacca(s, DT * (s.turbo > 0 ? (s.addosso ? 0.12 : 0.3) : s.addosso || s.cad > 0 || s.birra > 0 ? 0 : 0.03 * (1 - 0.8 * (p.q || 0))));
    if (s.fresco > 0) s.fresco -= DT;
    if (s.sciv > 0) s.sciv -= DT;
    const meta = (p.luogo ? corre(s.x, p.luogo) : V0) * (p.vk || 1) * (s.birra > 0 ? PIANO : s.turbo > 0 ? FORTE : 1) * (s.spi > 0 ? (s.terra ? 1.34 : 1.2) : 1) * s.lan * (s.man > 0 ? 1.06 : 1) * (1 + (s.sciv > 0 && s.terra && !s.su ? (0.08 + 0.14 * (p.pioggia || 0)) * (s.sciv / SCIVOLA) : 0)) * (s.inEvo ? 1.1 : s.alto ? 1.05 : 1) * (1 + Math.min(s.combo, 10) * 0.008) * (1 - (s.terra && !s.su ? Math.max(-0.5, Math.min(0.5, terra(p, s.x)[1])) * 0.22 : 0));
    /* lo slancio: torna pieno in tre secondi, uno schianto ne toglie un quinto */
    s.lan = Math.min(1, s.lan + DT * 0.07);
    for (const q of ["turbo", "birra"])
      if (s[q] > 0) {
        s[q] -= DT;
        if (s[q] <= 0 || s.x > p.fine - 160) (s[q] = 0), s.ev.push("calma");
      }
    /* mancata la goccia: atterra, e si ferma piano */
    if (s.fine && s.terra) s.v *= 1 - DT * (s.preso ? 5 : 2.2);
    else s.v += ((s.cad > 0 ? meta * 0.72 : meta) - s.v) * Math.min(1, DT * (s.cad > 0 ? 9 : s.spi > 0 ? 14 : 7));
    if (s.cad > 0) s.cad -= DT;
    else if (s.inv > 0) s.inv -= DT;
    s.foga = Math.max(0, (s.foga || 0) - DT * CALMA);
    if (d.tocco && !s.alto && !s.volo && !(s.su && s.su.via) && ++s.foga > FOGA && s.p.fine) {
      guaio(s, 0.06);
      s.ev.push("foga");
    }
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
      s.addosso || stacca(s, 0.06);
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
      } else if (s.sup && s.cad <= 0 && (p.evo || []).some(g => !g.fatta && s.x > g.x + g.w * 0.46 && s.x < g.x + g.w * 0.56 && (g.fatta = 1))) {
        s.terra = false;
        s.vy = VE;
        s.alto = s.saltato = true;
        s.giri = s.evo = s.man = 0;
        s.inEvo = true;
        s.ev.push("evo");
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
      if (s.inEvo) {
        if (!s.gira && s.evo < EVOLVE) {
          s.gira = 1e-3;
          s.evo++;
          s.evoluzioni++;
          s.giri++;
          s.ev.push("evoluzione" + s.evo);
          /* ognuna vale più di quella prima */
          punti(s, 300 * s.evo * s.evo);
          lega(s, "evo");
        }
      } else if (!s.gira) {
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
        s.x0 = s.x;
        s.salta = 1;
        s.utile = 0;
        s.trick = 0;
        s.ev.push("salto");
      } else if (d.tocco && !s.gira) {
        s.gira = 1e-3;
        if ((p.sk || 0).doppio) (s.vy = Math.max(s.vy, 660)), (s.tiene = true), s.ev.push("doppio");
        s.ev.push("gira");
        s.trick = 1;
        lega(s, "mossa");
      }
    }
    if (!s.terra) {
      if (!d.giu) s.tiene = false;
      s.plana = !!((p.sk || 0).plana && d.giu && s.vy < 0 && s.aria > 0.5 && !s.alto && !s.volo && s.cad <= 0);
      s.vy -= (s.volo ? 1670 : s.alto ? GV : s.plana ? GIU * 0.35 : s.vy <= 0 || s.cad > 0 ? GIU : s.tiene ? SU : LASCIA) * DT;
      const prima = s.y;
      s.y += s.vy * DT;
      if (s.gira) s.gira = s.gira + DT / (s.inEvo ? 0.3 : 0.34) >= 1 ? (s.alto ? 0 : 1) : s.gira + DT / (s.inEvo ? 0.3 : 0.34);
      if (s.vy <= 0 && (!s.volo || s.fine === "persa")) {
        const c = s.cad <= 0 && p.cose.find(c => c.su && s.x > c.x - 12 && s.x < c.x + c.w - 30 && prima >= quota(c, s.x) - 18 && s.y <= quota(c, s.x));
        if (c) {
          s.terra = true;
          s.su = c;
          s.y = quota(c, s.x);
          s.salta = 0;
          s.ev.push("sale");
          lega(s, "grind");
          semina(s);
        } else if (s.y <= h) {
          s.terra = true;
          s.y = h;
          s.ev.push("terra");
          atterra(s);
          /* SI SCIVOLA (Luca: "piove e si scivola"): sul bagnato, appena si atterra, la tavola slitta in avanti per un attimo */
          if (s.cad <= 0) s.sciv = SCIVOLA;
          semina(s);
          for (const b of p.buche || [])
            if (!b.fatto && s.saltato && s.x > b.x + b.w && s.x < b.x + b.w + 420) {
              b.fatto = 1;
              s.ev.push("gap" + p.buche.indexOf(b));
              lega(s, "gap");
            }
          /* il manual: si atterra col dito ancora giù */
          if (d.giu && s.cad <= 0 && !s.volo && h > -1) s.man = 1.8;
        }
        if (s.terra) (s.gira = 0), (s.saltato = false), (s.alto = s.inEvo = false);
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
          s.salta = 0;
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
        b = (p.sk || 0).filo ? 0 : n >= 12 ? 3 : n >= 7 ? 2 : n >= 4 ? 1 : 0;
      s.combo = 0;
      s.prese += b;
      if (n >= 4) punti(s, n * n * 25);
      s.ev.push("combo" + n + "_" + b);
    }
    /* la pozzanghera: uno schizzo, e per un po' si corre meno */
    if (s.terra && !s.su && s.cad <= 0 && !s.volo) {
      const b = (p.bagni || []).find(b => s.x > b.x + 14 && s.x < b.x + b.w - 14);
      if (b && !b.fatta) {
        b.fatta = 1;
        s.v *= 0.58;
        s.lan = Math.min(s.lan, 0.94 - 0.06 * (p.q || 0));
        s.man = s.combo = 0;
        s.bagnate = (s.bagnate || 0) + 1;
        s.ev.push("bagno");
        guaio(s, 0.03 + 0.09 * (p.q || 0));
      }
    }
    /* il vuoto: chi ci finisce dentro cade e risale */
    const buca = s.cad <= 0 && s.inv <= 0 && !s.volo && !s.su && s.y < -14 && (p.buche || []).find(b => s.x > b.x && s.x < b.x + b.w);
    /* la botta: solo di fianco, e con un po' di manica larga. Le onde sono tonde anche per chi ci sbatte */
    if (s.cad <= 0 && s.inv <= 0 && !s.volo && !s.su) {
      const c = buca || p.cose.find(c => !c.su && !c.rotta && s.x > c.x + 6 && s.x < c.x + c.w - 8 && s.y < (c.c === "onda" ? c.h * Math.sin((Math.PI * (s.x - c.x)) / c.w) ** 1.2 : c.h) - 14);
      if (c && !buca && s.turbo > 0 && (p.sk || 0).forza && !GENTE.includes(c.c)) {
        c.rotta = c.fatto = 1;
        s.ev.push("rompe" + p.cose.indexOf(c));
        lega(s, "rompe");
      } else if (c) {
        s.cad = 0.5;
        s.alto = false;
        s.lan = 0.8;
        s.inv = 1;
        s.cadute++;
        s.crepe++;
        s.puliti = 0;
        s.inEvo = s.sup = false;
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
        if (s.trick) (s.trick = 0), guaio(s, 0.06);
        /* con la guardia addosso una caduta è l'arresto */
        if (s.crepe >= ROMPE) return s.ev.push("spezza"), arresta(s), s;
        guaio(s, s.addosso ? 1 : 0.3 + 0.3 * (p.q || 0));
      }
    }
    if (s.cad <= 0 && !s.volo)
      p.birre.forEach((q, i) => {
        /* con la manica larga: la birra bisogna proprio andarci addosso */
        if (s.bevute[i] || (s.su && s.su.tipo === "tubo") || Math.abs(q.x - s.x) > 26 || Math.abs(q.y - s.y - 46) > 46) return;
        s.bevute[i] = 1;
        if (s.fresco > 0) return (s.fresco = 0), s.ev.push("salva" + i);
        s.birra = BIRRA * [1, 0.7, 1.3, 0.9][q.k || 0];
        /* la sigaretta toglie il fiato: niente spinta per un po' */
        if (q.k === 1) s.ric = RICARICA;
        s.turbo = 0;
        s.combo = s.man = s.puliti = 0;
        s.sup = false;
        s.ev.push("birra" + i);
        guaio(s, 0.15 + 0.15 * (p.q || 0));
      });
    if (s.cad <= 0 && !s.volo)
      (p.acque || []).forEach((q, i) => {
        if (s.sorsi[i] || Math.abs(q.x - s.x) > 40 || Math.abs(q.y - s.y - 50) > 70) return;
        s.sorsi[i] = 1;
        s.birra = s.ric = 0;
        s.fresco = 6;
        stacca(s, 0.15);
        s.ev.push("acqua" + i);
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
    if (p.carta && !s.carta && s.cad <= 0 && !s.terra && Math.abs(p.carta.x - s.x) < 54 && Math.abs(p.carta.y - s.y - 56) < 48) (s.carta = true), s.ev.push("carta");
    /* un ostacolo saltato è un anello della combo */
    if (!s.terra && s.cad <= 0)
      for (const c of p.cose) if (!c.su && !c.fatto && s.x > c.x + c.w - 8 && s.x < c.x + c.w + 30) {
        c.fatto = 1;
        lega(s, "salto");
        s.addosso && stacca(s, 0.09);
        /* il manager resta con un palmo di naso: punti, e le guardie perdono terreno */
        if (GENTE.indexOf(c.c) > 0) (s.beffe = (s.beffe || 0) + 1), (s.guai = Math.max(0, s.guai - 0.04)), punti(s, 200), s.ev.push("beffa" + p.cose.indexOf(c));
      }
    while (s.di < p.gocce.length && p.gocce[s.di].x < s.x - 60) s.di++;
    if (s.cad <= 0)
      for (let i = s.di; i < p.gocce.length && p.gocce[i].x < s.x + 46; i++) {
        const g = p.gocce[i],
          b = s.y + 50;
        if (!s.via[i] && Math.abs(g.x - s.x) < 42 && Math.abs(g.y - b) < 66) {
          s.via[i] = s.utile = 1;
          const n = s.alto ? Math.min(3, 1 + s.giri) : 1;
          s.prese += n;
          punti(s, 50 * n * n);
          s.ev.push("goccia" + i);
          energia(s);
        }
      }
    if (s.volo && !s.fine && s.vy < 250) {
      s.fine = s.prese >= p.serve ? "vinta" : "persa";
      /* a casa: il premio, e di più a chi non è mai caduto */
      if (s.fine === "vinta") punti(s, 2000 + (s.cadute ? 0 : 5000) + (s.bevute.some(x => x) ? 0 : 2000));
      s.ev.push(s.fine);
    }
    return s;
  };
  /* LA MAPPA DI OGNI CITTÀ (Luca, 2 gen 2027: "fammi la ramificazione anche su Dropskate", "i percorsi farli sempre a salire"): dieci piani dal basso in alto, uno per livello, tre strade che si dividono e si ritrovano all'ultimo. Sempre la stessa per tutti.
     righe[r][c] = {x posto 0-1, v [colonne dove porta], t 1 = tosta}. Una tosta chiede il 5% di lattine in più (misurato: si vince come due livelli più su) e dà due carte. Mai al primo né agli ultimi due, e a ogni bivio c'è sempre anche una strada normale.
     piega = quanto le strade vanno di lato: Roma e Napoli a saliscendi, Bologna dolce, Pavia dritta */
  const TOSTO = 1.05,
    PIEGA = { milano: 0.17, napoli: 0.13, roma: 0.11, bologna: 0.06, pavia: 0.015, genova: 0.15 },
    disegni = {},
    mappa = q => {
      for (let s = 1; !disegni[q]; s++) {
        let z = [...q].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 99991, 7) * 131 + s * 7919;
        const C = () => (z = (z * 16807) % 2147483647) / 2147483647,
          tra = (a, b) => a + Math.floor(C() * (b - a + 1)),
          M = Array.from({ length: PROVE }, () => Array(3).fill(null)),
          passi = [];
        for (let w = 0; w < 5; w++) {
          let c = w < 3 ? [0, 2, 1][w] : tra(0, 2);
          for (let r = 0; r < PROVE; r++) {
            M[r][c] = M[r][c] || { v: [] };
            if (r === PROVE - 1) break;
            let n = r === PROVE - 2 ? 1 : Math.max(0, Math.min(2, c + tra(-1, 1)));
            if (passi.some(([a, b, d]) => a === r && ((b > c && d < n) || (b < c && d > n) || (b === n && d === c && b !== d)))) n = c;
            passi.push([r, c, n]);
            if (!M[r][c].v.includes(n)) M[r][c].v.push(n);
            c = n;
          }
        }
        M.forEach((L, r) =>
          L.forEach((n, c) => {
            if (!n) return;
            n.v.sort();
            n.x = r === PROVE - 1 ? 0.5 : +((c + 0.5) / 3 + (C() - 0.5) * 2 * (PIEGA[q] === undefined ? 0.08 : PIEGA[q])).toFixed(3);
            n.t = r > 0 && r < PROVE - 2 && C() < 0.34 ? 1 : 0;
          })
        );
        const T = M.flat().filter(n => n && n.t).length,
          bivi = M.slice(0, -2).flat().filter(n => n && n.v.length > 1).length;
        if (T >= 5 && T <= 7 && bivi >= 7 && M[0].every(Boolean) && M.slice(1, -2).some(L => L.some(n => !n)) && M.every((L, r) => r === PROVE - 1 || L.every(n => !n || n.v.some(d => M[r + 1][d] && !M[r + 1][d].t)))) disegni[q] = M;
      }
      return disegni[q];
    },
    /* la strada presa: una cifra a piano, "-" = non si sa (chi aveva già vinto prima della mappa): da lì si va dappertutto */
    segue = (fatti, x) => ((x || "").length === fatti ? x || "" : "-".repeat(fatti)),
    aperte = (q, fatti, x) => {
      const M = mappa(q);
      if (fatti >= PROVE) return [];
      const n = fatti && M[fatti - 1][segue(fatti, x)[fatti - 1]];
      return n ? n.v : [0, 1, 2].filter(c => M[fatti][c]);
    };
  const R = { ROMPE, TOSTO, mappa, segue, aperte, DT, LUNGA, arcoA, cima, volo, POCO, MEDIO, TANTO, pista, nuovo, rialza, passo, terra, COSE, LUOGHI, RAMPA, ALTA, SERVONO, TURBO, BIRRA, RICARICA, APRE, FONDO, FILO, quota, aperta, pendio, SKILL, MILIONE, PROVE, TEMI };
  if (typeof module !== "undefined") module.exports = R;
  else window.DRPSKR = R;
})();
