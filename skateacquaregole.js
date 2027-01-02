/* SKATE DROP, L'ACQUEDOTTO: LE REGOLE (Luca, 2 gen 2027: "ogni fuga ha un'uscita da dentro l'acquedotto, molto più facile della città", "cinque acquedotti, come piccoli labirinti tutti d'acciaio").
   Lo skater va da solo nei tubi. Ai bivi si sceglie col salto: chi resta basso prende il tubo sotto, chi salta quello dritto o quello sopra.
   La strada buona si vede: l'acqua corre verso l'uscita e da lì arriva la luce. I vicoli ciechi sono fermi e bui, e in fondo hanno una grata.
   SBAGLIARE NON FA PERDERE: si sbatte, si torna indietro, e intanto le guardie si avvicinano. Solo chi sbaglia tanto viene preso, e riparte subito da dentro.
   Qui non c'è niente da vedere: solo numeri, così si prova anche senza telefono. Misure: 100 = lo skater in piedi, y verso l'alto */
(() => {
  const DT = 1 / 120,
    ALTO = 230, // il tubo dentro
    PASSO = 6, // ogni quanto è misurata la strada
    FILA = 350, // quanto distano due tubi uno sopra all'altro
    SALTO = 640,
    SU = 1500,
    LASCIA = 4500,
    GIU = 2400,
    PRIMA = 0.16, // un tocco vale anche un attimo prima di atterrare
    VUOTO = 84, // il buco da saltare
    BUCA = 95, // quanto è più basso il tubo sotto
    GRADINO = 70, // quello sopra: tocco medio
    ALTISSIMO = 98, // tocco lungo
    V = [0, 345, 365, 382, 398, 412],
    GUARDIE = [0, 0.84, 0.88, 0.89, 0.9, 0.88], // quanto corrono, rispetto allo skater
    VIA = 720, // quanto partono lontane
    LONTANE = 1500, // e quanto possono restare indietro
    PERSE = 0.42; // quando non lo vedono più, cercano
  const caso = s => () => ((s = (s * 1664525 + 1013904223) >>> 0), s / 4294967296);
  /* un tubo: la strada punto per punto, col verso (d) e da che parte sta la testa (m) */
  const tubo = (x, y, d) => {
    const P = [[x, y, d]], // la strada
      T = [], // le pareti: [fondo, soffitto] a pezzi
      AR = []; // tratti in aria
    const o = { P, T, AR, x, y, d };
    const su = (fx, fy, tx, ty, m) => [fx - ty * m * ALTO, fy + tx * m * ALTO];
    o.vai = (L, dy = 0) => {
      const t = [],
        n = Math.ceil(Math.hypot(L, dy) / PASSO);
      for (let i = 0; i <= n; i++) {
        const u = i / n,
          px = o.x + o.d * L * u,
          py = o.y + (dy * (1 - Math.cos(Math.PI * u))) / 2,
          ty = (dy * Math.PI * Math.sin(Math.PI * u)) / 2 / L,
          q = Math.hypot(1, ty);
        i && P.push([px, py, o.d]);
        t.push([px, py, ...su(px, py, o.d / q, ty / q, o.d)]);
      }
      T.push(t);
      o.x += o.d * L;
      o.y += dy;
      return o;
    };
    /* la curva a U verso il basso: il fondo finisce, si vola sulla parete in fondo e si scende di là, girati */
    o.gira = () => {
      const x0 = o.x,
        y0 = o.y,
        d = o.d,
        cy = y0 + ALTO / 2 - FILA / 2,
        r0 = FILA / 2 - ALTO / 2,
        r1 = FILA / 2 + ALTO / 2,
        a0 = -0.3,
        ax = r1 * Math.cos(a0),
        ay = cy + r1 * Math.sin(a0),
        da = P.length - 1,
        t = [];
      for (let i = 1; i <= 54; i++) {
        /* il volo: dritto, poi giù lungo la parete */
        const u = i / 54,
          w = 1 - u,
          b = [w * w * w, 3 * w * w * u, 3 * w * u * u, u * u * u],
          X = [0, 150, ax + 6, ax],
          Y = [y0, y0 + 8, ay + 120, ay];
        P.push([x0 + d * b.reduce((s, k, j) => s + k * X[j], 0), b.reduce((s, k, j) => s + k * Y[j], 0), u < 0.55 ? d : -d]);
      }
      AR.push([da, P.length - 1]);
      for (let i = 1; i <= 66; i++) {
        const a = a0 + (-Math.PI / 2 - a0) * (i / 66);
        P.push([x0 + d * r1 * Math.cos(a), cy + r1 * Math.sin(a), -d]);
      }
      for (let i = 0; i <= 100; i++) {
        const a = Math.PI / 2 - (Math.PI * i) / 100;
        t.push([x0 + d * r0 * Math.cos(a), cy + r0 * Math.sin(a), x0 + d * r1 * Math.cos(a), cy + r1 * Math.sin(a)]);
      }
      t.curva = 1;
      T.push(t);
      o.d = -d;
      o.y = cy - r1;
      return o;
    };
    /* il giro della morte */
    o.giro = () => {
      const R = 262,
        x0 = o.x,
        y0 = o.y + R,
        t = [],
        n = Math.ceil((2 * Math.PI * R) / PASSO);
      o.giri = (o.giri || []).concat([[P.length - 1, P.length - 1 + n]]);
      for (let i = 0; i <= n; i++) {
        const a = (2 * Math.PI * i) / n,
          s = Math.sin(a),
          c = Math.cos(a);
        i && P.push([x0 + o.d * R * s, y0 - R * c, o.d]);
        t.push([x0 + o.d * R * s, y0 - R * c, x0 + o.d * (R - ALTO) * s, y0 - (R - ALTO) * c]);
      }
      t.giro = 1;
      T.push(t);
      return o;
    };
    /* in fondo al vicolo: la parete sale e poi c'è la grata */
    o.cieco = () => {
      const r = 105,
        x0 = o.x,
        y0 = o.y + r;
      o.grata = [o.x + o.d * 112, o.y, o.d];
      T.push([[o.x, o.y, o.x, o.y + ALTO], [o.x + o.d * 112, o.y, o.x + o.d * 112, o.y + ALTO]]);
      for (let i = 1; i <= 20; i++) {
        const a = (1.2 * i) / 20;
        P.push([x0 + o.d * r * Math.sin(a), y0 - r * Math.cos(a), o.d]);
      }
      return o;
    };
    /* chiuso: misure a passo fisso */
    o.fatto = () => {
      const X = [],
        Y = [],
        A = [],
        M = [],
        ar = [],
        S = [0];
      for (let i = 1; i < P.length; i++) S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
      const n = Math.floor(S[S.length - 1] / PASSO);
      for (let i = 0, j = 0; i <= n; i++) {
        const s = i * PASSO;
        while (j < S.length - 2 && S[j + 1] < s) j++;
        const k = Math.min(1, (s - S[j]) / (S[j + 1] - S[j] || 1)),
          a = P[j],
          b = P[j + 1];
        X.push(a[0] + (b[0] - a[0]) * k);
        Y.push(a[1] + (b[1] - a[1]) * k);
        A.push(Math.atan2(b[1] - a[1], b[0] - a[0]));
        M.push(b[2]);
      }
      const su = q => [S[q[0]], S[q[1]]];
      return { X, Y, A, M, len: n * PASSO, T, aria: AR.map(su), giri: (o.giri || []).map(su), grata: o.grata, cose: [], latte: [] };
    };
    return o;
  };
  /* dove si è nel mondo: s lungo il tubo, h dal fondo */
  const dove = (e, s, h = 0) => {
    const f = Math.max(0, Math.min(e.X.length - 1.001, s / PASSO)),
      i = Math.floor(f),
      k = f - i,
      j = Math.min(i + 1, e.X.length - 1);
    let da = e.A[j] - e.A[i];
    da -= Math.round(da / 6.28319) * 6.28319;
    const a = e.A[i] + da * k,
      m = e.M[i],
      fuori = s < 0 ? s : s > e.len ? s - e.len : 0;
    return { x: e.X[i] + (e.X[j] - e.X[i]) * k + Math.cos(a) * fuori - Math.sin(a) * m * h, y: e.Y[i] + (e.Y[j] - e.Y[i]) * k + Math.sin(a) * fuori + Math.cos(a) * m * h, a, m };
  };
  /* I CINQUE LABIRINTI: quanti bivi, quanti a tre strade, le curve e i giri; tante cose da saltare; quanto si vede la luce dell'uscita */
  const LAB = [0, { b: 2, tre: 0, u: 0, g: 0, cose: 1, luce: 1 }, { b: 3, tre: 0, u: 0, g: 1, cose: 2, luce: 0.8 }, { b: 4, tre: 1, u: 2, g: 0, cose: 3, luce: 0.62 }, { b: 4, tre: 2, u: 2, g: 1, cose: 4, luce: 0.5 }, { b: 5, tre: 3, u: 2, g: 1, cose: 5, luce: 0.4 }];
  const prova = (n, seme, guarda) => {
    const r = caso(seme),
      L = LAB[n],
      tubi = [], // tutti
      strada = [], // quelli giusti, in fila
      nodi = [];
    /* dove stanno i bivi a tre strade, le curve e i giri */
    const presi = k => {
        const o = new Set();
        while (o.size < k) o.add(Math.floor(r() * L.b));
        return o;
      },
      tre = presi(L.tre),
      curve = presi(L.u),
      giri = presi(L.g);
    let o = tubo(0, 0, 1).vai(660 + r() * 60),
      sale = 0;
    for (let i = 0; i < L.b; i++) {
      /* il primo bivio del primo labirinto insegna: si salta, e una freccia dipinta lo dice */
      const tipo = tre.has(i) ? "tre" : n === 1 && !i ? "gradino" : r() < 0.5 ? "gradino" : "buca",
        q = n > 2 && r() < 0.45 ? ALTISSIMO : GRADINO,
        vie = tipo === "tre" ? [["giu", -BUCA], ["dritto", 0], ["su", ALTISSIMO - 6]] : tipo === "buca" ? [["giu", -BUCA], ["dritto", 0]] : [["giu", 0], ["su", q]];
      let g = n === 1 && !i ? 1 : Math.floor(r() * vie.length);
      if (sale > 1 && vie[g][0] === "su") g = 0;
      if (sale < -1 && tipo !== "gradino") g = vie.length - 1;
      const e = o.fatto();
      e.buona = 1;
      tubi.push(e);
      strada.push(e);
      const nodo = { tipo, da: e, giusta: g, x: o.x, y: o.y, d: o.d, vie: [], vuoto: tipo === "gradino" ? 0 : VUOTO };
      e.nodo = nodo;
      e.dopo = nodi[i - 1];
      nodi.push(nodo);
      let poi = null;
      vie.forEach(([dove, dq], k) => {
        const t = tubo(o.x, o.y + dq, o.d),
          buona = k === g,
          /* sotto a un gradino si resta in piano; il resto scende o sale di una fila intera */
          dy = dove === "su" ? FILA - dq : dove === "giu" && dq ? BUCA - FILA : 0;
        t.vai(dy ? 680 : buona ? 420 : 470 + r() * 90, dy);
        if (!buona) {
          t.cieco();
          const c = t.fatto();
          c.da = nodo;
          tubi.push(c);
          nodo.vie.push({ q: dq, dove, e: c });
        } else {
          poi = t;
          sale += dy > 0 ? 1 : dy < 0 ? -1 : 0;
          nodo.vie.push({ q: dq, dove, e: null });
        }
      });
      o = poi;
      if (giri.has(i)) o.vai(150).giro().vai(120);
      if (curve.has(i)) o.vai(90).gira().vai(160);
      o.vai(i < L.b - 1 ? 560 + r() * 80 : 520);
      /* mentre si cerca: se si tocca già qualcosa si smette subito */
      if (guarda && !libero({ tubi: tubi.concat(Object.assign(o.fatto(), { dopo: nodo })), nodi })) return null;
    }
    /* oltre l'uscita il tubo continua: lì comincia il film */
    o.T.push([[o.x, o.y, o.x, o.y + ALTO], [o.x + o.d * 900, o.y, o.x + o.d * 900, o.y + ALTO]]);
    const e = o.fatto();
    e.buona = 1;
    e.esce = 1;
    e.dopo = nodi[nodi.length - 1];
    tubi.push(e);
    strada.push(e);
    nodi.forEach((q, i) => (q.vie[q.giusta].e = strada[i + 1]));
    let m = 0;
    for (const e of strada) (e.M0 = m), (m += e.len);
    return { n, seme, tubi, strada, nodi, lungo: m, luce: L.luce, r, v: V[n] };
  };
  /* due tubi che non si toccano in un bivio non devono toccarsi mai */
  const libero = p => {
    const C = p.tubi.map(e => e.T.flatMap(t => t.filter((_, i) => i % 9 === 0 || i === t.length - 1).map(q => [(q[0] + q[2]) / 2, (q[1] + q[3]) / 2]))),
      di = (q, e) => q.vie.some(v => v.e === e) || (!!e.dopo && e.dopo === q),
      vicini = (a, b) => (a.nodo && di(a.nodo, b)) || (b.nodo && di(b.nodo, a)),
      fratelli = (a, b) => p.nodi.some(q => di(q, a) && di(q, b));
    for (let i = 0; i < C.length; i++)
      for (let j = i + 1; j < C.length; j++) {
        const a = p.tubi[i],
          b = p.tubi[j],
          k = vicini(a, b) || fratelli(a, b);
        for (const [x, y] of C[i])
          for (const [z, w] of C[j]) {
            if (Math.hypot(x - z, y - w) > 284) continue;
            if (!k) return false;
            /* parenti: possono toccarsi solo vicino al bivio comune */
            const q = p.nodi.find(q => (q.da === a || di(q, a)) && (q.da === b || di(q, b)));
            if (Math.hypot(x - q.x, y - q.y - 115) > 640) return false;
          }
      }
    return true;
  };
  /* le cose per terra e le lattine, dopo che la strada è buona */
  const arreda = p => {
    const r = p.r,
      L = LAB[p.n];
    let n = L.cose;
    const posti = [];
    p.strada.forEach((e, i) => {
      const a = i ? 720 : 300,
        b = e.len - (e.esce ? 260 : 300);
      for (let s = a; s < b; s += 20) if (![...e.aria, ...e.giri].some(([x, y]) => s > x - 260 && s < y + 460)) posti.push([e, s]);
    });
    while (n > 0 && posti.length) {
      const [e, s] = posti[Math.floor(r() * posti.length)],
        k = r() < 0.5 || p.n === 1 ? "valvola" : "pozza";
      e.cose.push({ k, s, w: k === "pozza" ? 104 : 46, h: k === "pozza" ? 2 : 30 });
      for (let i = posti.length - 1; i >= 0; i--) if (posti[i][0] === e && Math.abs(posti[i][1] - s) < 420) posti.splice(i, 1);
      n--;
    }
    p.latte = 0;
    for (const e of p.strada) {
      for (const c of e.cose) e.latte.push({ s: c.s, h: 92 });
      for (const [a, b] of e.giri) for (let i = 1; i < 4; i++) e.latte.push({ s: a + ((b - a) * i) / 4, h: 46 });
      if (e !== p.strada[0]) e.latte.push({ s: 330, h: 46 }, { s: 385, h: 46 });
      p.latte += e.latte.length;
    }
    return p;
  };
  /* i labirinti riusciti, trovati da jerks/skate/acquedotto/cerca.js: dodici per acquedotto, due per livello in ogni città */
  const SEMI = [[], [7920, 15839, 23758, 31677, 39596, 47515, 55434, 63353, 71272, 79191, 87110, 95029], [15840, 47516, 110868, 118787, 126706, 134625, 142544, 205896, 277167, 293005, 308843, 364276], [530576, 538495, 657280, 1520451, 3761528, 4078288, 4632618, 5582898, 5725440, 5852144, 6541097, 6580692], [435549, 1504614, 1924321, 2573679, 3318065, 5052326, 8758418, 9265234, 9993782, 13446466, 16226035, 16265630], [324684, 2423219, 3896153, 4387131, 5044408, 5234464, 7119186, 7744787, 9874998, 11553826, 11902262, 13636523]];
  const fai = (n, seme = 1) => arreda(prova(n, SEMI[n][((seme % 12) + 12) % 12 % SEMI[n].length]));

  const nuova = p => ({ p, ev: [], t: 0, tt: 0, volta: 1, sbagli: 0, lattine: 0, fine: null, ...daCapo(p) });
  const daCapo = p => ({ e: p.strada[0], s: 90, h: 0, vh: 0, aria: false, tiene: false, prima: -9, v: p.v, piano: 0, scivola: 0, scatto: 0, ric: 0, modo: "va", tm: 0, M: 90, guardie: 90 - VIA, auto: null, tenuto: 0 });
  const giu = s => {
    s.tiene = true;
    s.prima = s.t;
  };
  const su = s => {
    s.tiene = false;
  };
  const spinta = s => {
    if (s.ric > 0 || s.modo !== "va") return;
    s.scatto = 0.5;
    s.ric = 2.4;
    s.ev.push("spinta");
  };
  const inAria = (e, x) => e.aria.some(([a, b]) => x > a && x < b);
  const passo = s => {
    const p = s.p;
    if (s.fine) return;
    s.t += DT;
    s.tm += DT;
    for (const k of ["piano", "scivola", "scatto", "ric"]) s[k] = Math.max(0, s[k] - DT);
    const e = s.e,
      D = s.M - s.guardie;
    /* LE GUARDIE: corrono sulla strada buona. Nei vicoli ciechi non lo vedono e rallentano */
    if (s.modo !== "preso") {
      const perso = s.modo !== "va" || !e.buona;
      s.guardie = Math.max(s.M - LONTANE, s.guardie + DT * p.v * (perso ? PERSE : GUARDIE[p.n] - (s.volta > 1 ? 0.06 : 0)));
      if (D < 62) {
        s.modo = "preso";
        s.tm = 0;
        s.ev.push("preso");
        return;
      }
    }
    if (s.modo === "preso") {
      if (s.tm > 1.15) {
        /* si riparte subito, dall'ultimo bivio passato, con le guardie un po' più lontane */
        const l = s.lattine,
          q = p.strada.filter(x => x.M0 <= s.M).pop(),
          x = q === p.strada[0] ? 90 : 24;
        Object.assign(s, daCapo(p), { volta: s.volta + 1, lattine: l, e: q, s: x, M: q.M0 + x, guardie: q.M0 + x - VIA - 260, vuoto: 0, volato: 0, ingiro: false });
        s.ev.push("daccapo");
      }
      return;
    }
    if (s.modo === "torna") {
      s.v += (p.v * 1.75 - s.v) * DT * 5;
      s.s -= s.v * DT;
      if (s.s <= 0) {
        s.modo = "gira";
        s.tm = 0;
        s.da = dove(e, 0);
        s.ev.push("frena");
      }
      return;
    }
    if (s.modo === "gira") {
      /* al bivio frena, si gira e prende la strada che resta */
      if (s.tm > 0.42) {
        const q = e.da;
        s.e = q.da;
        s.s = q.da.len - 46;
        s.h = 0;
        s.modo = "va";
        s.v = p.v * 0.9;
        s.auto = q;
        if (q.vie[q.giusta].dove !== "giu") (s.vh = SALTO), (s.aria = true), (s.tenuto = 9), s.ev.push("salto");
      }
      return;
    }
    /* la corsa: in discesa si vola, in salita si fatica, nei giri della morte si va fortissimo */
    const q = dove(e, s.s),
      pende = -Math.sin(q.a),
      giro = e.giri.some(([a, b]) => s.s > a - 60 && s.s < b),
      vo = p.v * (giro ? 2.05 : e.aria.some(([a, b]) => s.s > a && s.s < b + 380) ? 1.5 : 1 + pende * (pende > 0 ? 0.75 : 0.25)) * (s.piano > 0 ? 0.5 : 1) * (s.scivola > 0 ? 0.74 : 1) * (s.scatto > 0 ? 1.4 : 1);
    s.v += (vo - s.v) * DT * (s.piano > 0 ? 12 : 6);
    s.s += s.v * DT;
    s.volo = inAria(e, s.s);
    if (s.volo && !s.volato) s.ev.push("vola"), (s.volato = 1), (s.h = 0), (s.vh = 0), (s.aria = false);
    if (!s.volo && s.volato) s.ev.push("parete"), (s.volato = 0);
    if (giro !== !!s.ingiro) (s.ingiro = giro) && s.ev.push("giro");
    /* il salto */
    const salta = () => {
      s.vh = SALTO;
      s.aria = true;
      s.tenuto = 0;
      s.prima = -9;
      s.ev.push("salto");
    };
    if (!s.aria && !s.volo && s.t - s.prima < PRIMA) salta();
    if (s.aria) {
      const auto = s.tenuto > 5;
      if (!auto) s.tenuto += DT;
      s.h += s.vh * DT;
      s.vh -= (s.vh > 0 ? (s.tiene || auto || s.tenuto < 0.05 ? SU : LASCIA) : GIU) * DT;
      s.h = Math.min(s.h, ALTO - 92);
      if (s.h <= 0 && !(s.vuoto && s.s < s.vuoto)) (s.h = 0), (s.vh = 0), (s.aria = false), (s.tenuto = 0), s.ev.push("terra");
    }
    /* sopra al buco: chi non ci arriva cade nel tubo sotto */
    if (s.vuoto) {
      if (s.s >= s.vuoto) s.vuoto = 0;
      else if (s.h < -4) {
        const n = s.nodo;
        s.vuoto = 0;
        s.e = n.vie[0].e;
        s.h += BUCA;
        s.ev.push("giu");
        if (s.e.buona) s.M = s.e.M0 + s.s;
      }
    }
    if (s.e !== e) return;
    /* le cose per terra */
    for (const c of e.cose) {
      if (c.fatto === s.volta || Math.abs(s.s - c.s) > c.w / 2 + (c.k === "pozza" ? -12 : 4)) continue;
      if (c.k === "pozza" ? s.h < 4 : s.h < c.h - 6) {
        c.fatto = s.volta;
        if (c.k === "pozza") (s.scivola = 0.7), s.ev.push("schizzo");
        else (s.piano = 0.55), s.ev.push("inciampa");
      }
    }
    for (const c of e.latte)
      if (!c.presa && Math.abs(s.s - c.s) < 34 && Math.abs(s.h + 46 - c.h) < 62) {
        c.presa = s.t;
        s.lattine++;
        s.ev.push("goccia");
      }
    if (e.buona) s.M = Math.max(s.M, e.M0 + s.s);
    if (s.s < e.len) return;
    /* IN FONDO AL TUBO */
    if (e.esce) {
      s.fine = { tempo: s.t, lattine: s.lattine, sbagli: s.sbagli, volte: s.volta, distacco: Math.max(0, Math.min(1, (s.M - s.guardie - 150) / 1000) - 0.18 * s.sbagli - 0.25 * (s.volta - 1)) };
      s.ev.push("fuori");
      return;
    }
    if (e.grata) {
      s.sbagli++;
      s.modo = "torna";
      s.tm = 0;
      s.v = 60;
      s.h = 0;
      s.aria = false;
      s.ev.push("urto");
      return;
    }
    const n = e.nodo;
    let k = 0;
    if (s.auto === n) (k = n.giusta), (s.h = Math.max(s.h, n.vie[k].q > 0 ? n.vie[k].q + 2 : 0)), (s.auto = null);
    else
      n.vie.forEach((v, i) => {
        if (i && (v.q > 0 ? s.h >= v.q - 9 : s.aria || s.h > 0)) k = i;
      });
    const v = n.vie[k];
    s.s -= e.len;
    s.e = v.e;
    s.h = Math.max(0, s.h - v.q);
    s.aria = s.h > 0 || (v.dove === "dritto" && s.aria);
    s.tenuto > 5 && (s.tenuto = 1);
    s.nodo = n;
    s.vuoto = v.dove === "dritto" ? n.vuoto : 0;
    if (!s.aria) s.vh = 0;
    s.scelta = { t: s.t, n, k, bene: k === n.giusta };
    s.ev.push(s.scelta.bene ? "bene" : "male");
    if (v.e.buona) s.M = v.e.M0 + s.s;
  };
  window.DRPSKACQR = { prova, libero, DT, ALTO, FILA, VUOTO, BUCA, LAB, SALTO, fai, nuova, passo, giu, su, spinta, dove, caso };
})();
