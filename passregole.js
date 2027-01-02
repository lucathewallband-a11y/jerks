/* I CONSIGLI DEL DROP PASS (Luca, 2 gen 2027: "semplicemente suggerimenti testuali su quello che devi fare a livello di mosse"), solo i conti: niente pagina, si provano con node (prove/passregole.test.js). La scena sta in passcoach.js.
   Un consiglio nasce provando le mosse con le regole vere del gioco (giocoregole.js, traptenregole.js, skategiro.js), mai da una frase pronta: ogni numero che si legge è uscito da lì. Non sa niente che chi gioca non possa sapere: le carte ancora nel mazzo non le guarda */
(radice => {
  "use strict";
  /* ---------- DROP THE SILENCE ---------- */
  const silenzio = G => {
    /* una copia leggera della battaglia, col mazzo vuoto: quello che si pesca non si conosce */
    const copia = B => {
        let k = 1e6;
        return { ...B, R: { ...B.R, gio: {} }, io: { ...B.io }, ne: B.ne.map(n => ({ ...n })), mano: B.mano.map(c => ({ ...c })), mazzo: [], scarti: [], via: [], generi: { ...B.generi }, cr: {}, u: () => ++k };
      },
      fasiDopo = n => (G.NEMICI[n.t].fasi || []).slice((n.fa || 0) + 1).reduce((t, f) => t + Math.round(f.vita * n.q), 0),
      /* quanta musica manca ancora, contando la Colata che ha già addosso */
      manca = B => G.vivi(B).reduce((t, n) => t + n.vita + fasiDopo(n) + n.s * 0.4 - Math.min(n.vita, 0.34 * n.k * (n.k + 1)), 0),
      note = B => B.ne.reduce((t, n) => t + Math.max(0, n.vita) + fasiDopo(n), 0),
      pesca = m => m.e.reduce((t, x) => t + (x[0] === "p" ? x[1] : 0), 0),
      /* quanto vale la fine del turno: la musica data, la vita rimasta, quello che resta addosso */
      vale = (X, pe) => {
        if (X.fine > 0) return 1e4 + X.io.vita * 10;
        const Y = copia(X);
        G.passa(Y);
        if (Y.fine < 0) return -1e4 + (X.io.vita - manca(Y));
        if (Y.fine > 0) return 9e3 + Y.io.vita * 10;
        const r = manca(Y),
          T = Math.min(5, 1 + r / 22), // quanti turni mancano, a occhio
          io = Y.io,
          poca = Math.max(0, 26 - io.vita);
        return -r - 9 * G.vivi(Y).length + 1.15 * io.vita - 0.9 * poca + pe + T * (1.9 * io.h + 1.7 * io.Ph * T + 0.8 * io.Ps + 3 * io.Pp + 5 * io.Pb) + G.vivi(Y).reduce((t, n) => t + 2.2 * Math.min(2, n.w) + 3.5 * Math.min(2, n.v) - 1.5 * n.h, 0) + (Y.og ? 12 : 0);
      },
      /* tutte le mani possibili: ogni ordine, ogni nemico. Gli stati già visti non si riaprono */
      prova = (B, tetto = 2600) => {
        let meglio = null,
          giri = 0;
        const visti = new Set(),
          giu = (X, L, pe) => {
            const v = vale(X, pe) - L.length * 0.05;
            if (!meglio || v > meglio.v) meglio = { v, L, X };
            if (X.fine || L.length > 8) return;
            for (const c of X.mano) {
              const m = G.mossa(c.id, c.su);
              if (m.k === "sil" || G.costo(X, c) > X.batt) continue;
              for (const n of m.mira ? G.vivi(X) : [{ i: -1 }]) {
                if (++giri > tetto) return;
                const Y = copia(X);
                if (!G.gioca(Y, c.u, n.i)) continue;
                const k = [Y.batt, Y.gratis, Y.bis, Y.resta, Y.forte, Y.suonate, Object.values(Y.io), Y.ne.map(n => [n.vita, n.s, n.k, n.w, n.v, n.fa]), Y.mano.map(c => c.u)].join("/");
                if (visti.has(k)) continue;
                visti.add(k);
                giu(Y, [...L, { u: c.u, id: c.id, su: c.su, a: n.i }], pe + pesca(m) * (Y.batt ? 4.5 : 1));
              }
            }
          };
        giu(copia(B), [], 0);
        return meglio;
      },
      /* quanta vita se ne va fino al prossimo turno */
      perde = X => {
        if (X.fine) return 0;
        const Y = copia(X);
        G.passa(Y);
        return Math.max(0, X.io.vita - Y.io.vita);
      },
      nome = id => id.split("|").slice(1).join(" e "),
      chi = (B, a) => G.NEMICI[B.ne[a].t].n;
    /* cosa fare adesso: { turbo } o { L: carte in ordine, con chi } e il perché. null = la battaglia è finita */
    const consiglio = B => {
      if (!B || B.fine) return null;
      const M = prova(B),
        boss = B.R.tipo === "boss" || B.R.tipo === "e";
      if (!B.turbo && (B.R.tb || 0) >= G.TURBO.n) {
        const X = copia(B);
        G.accendi(X);
        const T = prova(X, 1500),
          n = G.vivi(B).reduce((m, x) => (x.vita > m.vita ? x : m));
        /* il raggio si tiene per chi è grosso: con gli altri solo se sennò si finisce male */
        if (M.v < 9e3 && (boss ? n.vita > 45 || T.v > 9e3 : M.v < -900 || (T.v > M.v + 30 && perde(M.X) > 9)))
          return { turbo: 1, L: [], t: "Attiva <b>DROP</b>.", p: X.fine > 0 ? "Il raggio basta a mandare via tutti." : `Il raggio fa ${G.TURBO.note} note a ${G.NEMICI[n.t].n}, poi le carte costano un battito in meno.` };
      }
      const L = M.L;
      if (!L.length) return { L, t: "<b>Fine turno</b>.", p: B.mano.some(c => G.mossa(c.id, c.su).k !== "sil" && G.costo(B, c) <= B.batt) ? "Le carte che restano adesso non servono." : "" };
      /* se si pesca con dei battiti ancora da spendere ci si ferma lì: il resto si decide con le carte nuove in mano */
      const X = copia(B);
      let fin = L.length;
      for (let i = 0; i < L.length; i++) {
        G.gioca(X, L[i].u, L[i].a);
        if (i < L.length - 1 && pesca(G.mossa(L[i].id, L[i].su))) {
          fin = i + 1;
          break;
        }
      }
      const P = L.slice(0, fin),
        molti = G.vivi(B).length > 1,
        mira = P.filter(c => c.a >= 0).map(c => c.a),
        stesso = molti && mira.length && new Set(mira).size === 1 ? chi(B, mira[0]) : "",
        da0 = perde(B),
        da1 = perde(M.X),
        via = B.ne.filter(n => n.vita > 0 && M.X.ne[n.i].vita <= 0).map(n => G.NEMICI[n.t].n),
        ops = P.map(c => G.mossa(c.id, c.su).e.map(x => x[0]));
      let t = P.length === 1 ? `<b>${nome(P[0].id)}</b>${stesso ? " su " + stesso : ""}.` : P.length === 2 ? `Prima <b>${nome(P[0].id)}</b>, poi <b>${nome(P[1].id)}</b>${stesso ? ", su " + stesso : ""}.` : `Segui i numeri${stesso ? ", tutto su " + stesso : ""}.`;
      const f = [];
      if (fin < L.length) f.push("Peschi, e poi vediamo cosa è arrivato.");
      else {
        const iv = ops.findIndex(o => o.includes("v") || o.includes("va")),
          ih = ops.findIndex(o => o.includes("h") || o.includes("Ph")),
          canta = i => i >= 0 && ops.slice(i + 1).some(o => o.some(x => x[0] === "d"));
        if (M.X.fine > 0) f.push(via.length > 1 ? "Se ne vanno tutti." : `${via[0] || "Il Silenzio"} se ne va adesso.`);
        else if (M.X.ne.some((n, i) => (n.fa || 0) > (B.ne[i].fa || 0))) f.push("Batti questo voto adesso.");
        else if (via.length) f.push(via.length > 1 ? `${via.length === 2 ? "Due" : via.length} se ne vanno.` : `${via[0]} se ne va.`);
        else if (canta(iv)) f.push("Scoperto, sente metà in più.");
        else if (canta(ih)) f.push("Prima l'Hype, così canti più forte.");
        if (!M.X.fine || M.X.fine < 0) {
          if (da1 >= B.io.vita || M.v < -9e3) f.push("Non basta a salvarti, ma è il massimo.");
          else if (da0 > da1) f.push(da1 ? `Perdi ${da1} di vita invece di ${da0}.` : `Ne arrivano ${da0} e non perdi niente.`);
          else {
            const n = note(B) - note(M.X);
            n > 0 && f.length < 2 && !via.length ? f.push(`Gli arrivano ${n} note.`) : f.length || f.push(L.some(c => G.mossa(c.id, c.su).e.some(x => x[0][0] === "P")) ? "Dura tutta la battaglia: prima la giochi, più rende." : "È quella che rende di più adesso.");
          }
        } else if (da0) f.push(`Te ne risparmi ${da0}.`);
      }
      return { L: P, t, p: f.slice(0, 2).join(" ") };
    };
    /* DOVE HAI SBAGLIATO: A = com'era all'inizio del turno, Z = com'era quando hai toccato Fine turno. È uno sbaglio solo se con quella stessa mano si perdeva molta meno vita dando almeno la stessa musica, o se si poteva chiudere lì */
    const sbaglio = (A, Z) => {
      if (Z.fine || A.turbo || Z.turbo) return null;
      const fatte = note(A) - note(Z),
        persa = perde(Z);
      let m = null,
        giri = 0;
      const visti = new Set(),
        giu = (X, L) => {
          if (X.fine > 0) return void (!m || !m.chiude || L.length < m.L.length ? (m = { chiude: 1, L, q: 0 }) : 0);
          const q = perde(X);
          if (!(m && m.chiude) && note(A) - note(X) >= fatte && X.io.vita >= Z.io.vita && (!m || q < m.q || (q === m.q && L.length < m.L.length))) m = { q, L };
          for (const c of X.mano) {
            const o = G.mossa(c.id, c.su);
            if (o.k === "sil" || G.costo(X, c) > X.batt) continue;
            for (const n of o.mira ? G.vivi(X) : [{ i: -1 }]) {
              if (++giri > 2600) return;
              const Y = copia(X);
              if (!G.gioca(Y, c.u, n.i)) continue;
              const k = [Y.batt, Y.gratis, Y.bis, Y.forte, Y.suonate, Object.values(Y.io), Y.ne.map(n => [n.vita, n.s, n.k, n.w, n.v, n.fa]), Y.mano.map(c => c.u)].join("/");
              if (visti.has(k)) continue;
              visti.add(k);
              giu(Y, [...L, c.id]);
            }
          }
        };
      giu(copia(A), []);
      if (!m || (!m.chiude && persa - m.q < 6)) return null;
      return { c: m.chiude || 0, p: persa, q: m.q, L: m.L };
    };
    return { consiglio, sbaglio, copia, perde, prova };
  };

  /* ---------- TRAP TEN ---------- */
  const trapten = R => {
    const C = R.C,
      dieci = (M, m) => +M.n[m[0]] + +M.n[m[1]] === 10,
      ch = M => M.n + M.s + (M.q || "") + M.a + (M.d || 0),
      numeri = M => [...new Set([...M.n].filter((_, i) => M.s[i] === "0"))],
      /* il caso qui è ripetibile: stesso muro, stesso consiglio */
      semeDi = M => [...ch(M)].reduce((a, c) => Math.imul(a ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);
    /* fino in fondo senza "+": preferisce i 10, e col DROP pieno e niente da unire prova tutti i numeri */
    const corre = (M, r, voglia, L = []) => {
      for (;;) {
        const o = R.mosse(M);
        if (!o.length) {
          if (!R.accese(M) || !R.pieno(M)) return { M, L };
          let b = null;
          for (const d of numeri(M)) {
            const x = corre(R.drop(M, d).M, r, voglia, [...L, { drop: d }]);
            if (!b || R.accese(x.M) < R.accese(b.M)) b = x;
          }
          return b;
        }
        let m = o[Math.floor(r() * o.length)];
        if (r() < voglia) for (let g = 0; g < 3 && !dieci(M, m); g++) m = o[Math.floor(r() * o.length)];
        L.push({ m });
        M = R.spegni(M, ...m).M;
      }
    };
    /* la strada migliore trovata provandone tante: si segue finché il muro è quello che ci si aspettava */
    let piano = null;
    const voto = (x, M0) => R.accese(x.M) - (R.pieno(x.M) ? 2 : 0) - (R.accese(x.M) ? 0 : 50) + 0.02 * x.L.length * (M0.a ? 0 : 1);
    const strada = (M, ms = 140, quante = 400) => {
      const r = R.caso(semeDi(M)),
        fine = Date.now() + ms;
      let b = piano && piano.k === ch(M) && piano.L.length ? { M: piano.M, L: piano.L } : null;
      for (let i = 0; i < quante && (i < 12 || Date.now() < fine); i++) {
        const x = corre(M, r, [0.85, 0.5, 0.2][i % 3]);
        if (!b || voto(x, M) < voto(b, M)) b = x;
        if (!R.accese(b.M)) break;
      }
      return b;
    };
    const segue = (M, b) => {
      const [o, ...L] = b.L,
        N = o && (o.m ? R.spegni(M, ...o.m).M : R.drop(M, o.drop).M);
      piano = o ? { k: ch(N), M: b.M, L } : null;
    };
    const coppie = n => (n === 1 ? "una coppia" : n + " coppie");
    /* cosa fare adesso: { m: [i, j] } la coppia, { drop: numero }, { lava: posto } o { piu: 1 }; t la mossa, p il perché */
    const consiglio = (M, ms) => {
      if (!M || !R.accese(M)) return null;
      const O = R.mosse(M);
      if (O.length || R.pieno(M)) {
        const b = strada(M, ms),
          o = b.L[0],
          poi = R.accese(M) - 2 - R.accese(b.M); // quante altre se ne spengono da lì
        segue(M, b);
        if (o.drop) {
          const e = R.drop(M, o.drop),
            n = R.mosse(e.M).length,
            q = e.L.length;
          return { drop: o.drop, L: e.L, t: `<b>DROP</b> sul <b>${o.drop}</b>.`, p: e.vuoto ? "Il muro è finito." : `Ne spegne ${q}${n ? ` e riapre ${coppie(n)}` : ""}.` };
        }
        const [i, j] = o.m,
          e = R.spegni(M, i, j),
          a = M.n[i],
          c = M.n[j],
          ten = dieci(M, o.m),
          f = [],
          serie = M.d || 0,
          q = R.carica(M),
          altra = serie > 1 && ten && !R.pieno(M) && O.find(m => !dieci(M, m)),
          nuove = R.mosse(e.M).length - O.filter(m => !m.includes(i) && !m.includes(j)).length;
        if (e.vuoto) f.push("È l'ultima: muro finito.");
        else {
          if (e.file.length) f.push(e.file.length > 1 ? "Fa cadere due file." : "Fa cadere la fila.");
          if (ten && !R.pieno(M) && q < 50) f.push(`${f.length ? "E fa" : "Fanno"} 10: ${serie + 1 >= q ? "il DROP è pieno" : `il DROP va a ${serie + 1} su ${q}`}.`);
          if (altra && f.length < 2) f.push(`Con ${M.n[altra[0]]} e ${M.n[altra[1]]} riparte da zero.`);
          if (e.aperti.length && f.length < 2) f.push("Apre il marmo accanto.");
          if (f.length < 2 && !e.file.length && nuove > 0 && !e.porta) f.push(`Scopre ${nuove === 1 ? "una coppia nuova" : nuove + " coppie nuove"}.`);
          if (f.length < 2 && poi > 3 && !(M.g > 0)) f.push(`Da qui ne spegni altre ${poi}${M.a ? " prima del +" : ""}.`);
          if (!f.length) f.push(O.length === 1 ? "È l'unica rimasta." : "Le altre possono aspettare.");
        }
        return { m: [i, j], t: `<b>${a} e ${c}</b>.`, p: f.slice(0, 2).join(" ") };
      }
      piano = null;
      const n = R.accese(M);
      if (M.a) return { piu: 1, t: "Tocca <b>+</b>.", p: `Non c'è più niente da unire: riscrive in fondo ${n === 1 ? "il numero rimasto" : `${[8, 11].includes(n) || (n > 79 && n < 90) ? "gli" : "i"} ${n} rimasti`}.` };
      if (M.z) {
        let b = null;
        const r = R.caso(semeDi(M));
        for (let i = 0; i < M.n.length; i++)
          if (M.s[i] === "0") {
            const e = R.spacca(M, i);
            let x = e.vuoto ? { M: e.M, L: [] } : null;
            for (let g = 0; !e.vuoto && g < 8; g++) {
              const y = corre(e.M, r, 0.5);
              if (!x || R.accese(y.M) < R.accese(x.M)) x = y;
            }
            if (!b || R.accese(x.M) < b.v) b = { i, e, v: R.accese(x.M) };
          }
        const k = R.mosse(b.e.M).length;
        return { lava: b.i, t: `<b>Lava</b> su questo <b>${M.n[b.i]}</b>.`, p: b.e.vuoto ? "È l'ultimo." : k ? `Riapre ${coppie(k)}.` : "Resta un numero in meno." };
      }
      return null;
    };
    /* DOVE HAI SBAGLIATO. Si segna mentre si gioca: V = { rotte, max, piu, coppie, A muro all'ultimo "+" (o all'inizio) } */
    const segna = (V, cosa, M, m) => {
      if (cosa === "inizio") return Object.assign(V, { rotte: 0, max: 0, piu: 0, coppie: 0, A: M, k: 0 });
      if (cosa === "coppia" && !dieci(M, m) && (M.d || 0) > 2 && !R.pieno(M) && R.mosse(M).some(x => dieci(M, x))) V.rotte++, (V.max = Math.max(V.max, M.d));
      if (cosa === "piu") {
        const n = R.mosse(M).length;
        if (n) V.piu++, (V.coppie += n);
        V.Z = M;
      }
      return V;
    };
    const riassunto = (V, M) => {
      const f = [];
      if (V.rotte) f.push(`${V.rotte === 1 ? "Hai azzerato il DROP" : `Hai azzerato il DROP ${V.rotte} volte`} con due numeri uguali, e c'era una coppia da 10.`);
      if (V.coppie) f.push(`Hai toccato + con ${V.coppie === 1 ? "una coppia" : V.coppie + " coppie"} ancora da unire.`);
      /* l'ultimo tratto: da lì si poteva fare meglio? */
      if (V.A) {
        piano = null;
        const b = strada(V.A, 500, 900),
          q = R.accese(b.M),
          n = R.accese(M);
        piano = null;
        if (!q) f.unshift(`${V.dopo ? "Dopo l'ultimo + il" : "Il"} muro si poteva finire.`);
        else if (n - q > 2) f.push(`${V.dopo ? "Dopo l'ultimo +" : "In questo muro"} si poteva arrivare a ${q} ${q === 1 ? "cassa" : "casse"} invece di ${n}.`);
      }
      return f.slice(0, 3);
    };
    return { consiglio, strada, segna, riassunto, azzera: () => (piano = null) };
  };

  /* ---------- SKATE DROP ---------- */
  const skate = R => {
    const quale = c => (c.nome ? "vuoto" : !c.c ? "pozza" : c.c === "onda" ? "onda" : ["vecchio", "falco", "squalo", "capo"].includes(c.c) ? "gente" : "cosa"),
      /* quanto tenere giù: lo dice l'ostacolo (tiene), lo stesso numero della striscia verde */
      dito = c => (c.tiene < 0.08 ? 0 : c.tiene < 0.3 ? 1 : 2),
      PERCHE = { onda: ["L'onda è bassa.", "L'onda è alta.", "L'onda è altissima."], vuoto: ["Il vuoto è corto.", "Il vuoto è largo.", "Il vuoto è larghissimo."], pozza: ["La pozzanghera è corta.", "La pozzanghera è lunga.", "La pozzanghera è lunghissima."], gente: ["Passagli sopra.", "Passagli sopra.", "Passagli sopra."], cosa: ["Poi lascia subito.", "È largo.", "È largo."] },
      /* [cosa fare, perché]: si legge correndo, quindi poche parole */
      consiglio = c => [["<b>Un tocco</b> dove comincia il verde.", "<b>Tieni giù</b> finché dura il verde.", "<b>Tieni giù a lungo</b>, fino in fondo al verde."][dito(c)], PERCHE[quale(c)][dito(c)]],
      /* il salto che ci voleva su c a velocità v: dove parte e dove arriva */
      giusto = (c, v) => (c.nome ? c.x - v * 0.05 : c.x + c.w / 2 - v * R.cima(c.tiene)),
      passa = (c, x0, t, v) => {
        for (let x = Math.max(c.x + 6, x0); x < c.x + c.w - 8; x += 6) {
          const y = R.arcoA((x - x0) / v, t);
          if (c.nome || !c.c ? y <= 0 : y < (c.c === "onda" ? c.h * Math.sin((Math.PI * (x - c.x)) / c.w) ** 1.2 : c.h) - 14) return false;
        }
        return x0 <= c.x + 6;
      },
      /* perché è caduto: s = {x0 dove è partito l'ultimo salto, t quanto ha tenuto, v}. Il salto si rifà uguale tenendo giusto: se così passava, era il dito; sennò era il momento */
      colpa = (c, s) => {
        if (s.x0 === undefined || s.x0 + s.v * R.volo(s.t) < c.x - 40) return "fermo";
        if (passa(c, s.x0, c.tiene, s.v) && s.t < c.tiene * 0.8) return "poco";
        const d = (s.x0 - giusto(c, s.v)) / s.v; // di quanti secondi
        return Math.abs(d) < 0.06 ? "quasi" : d < 0 ? "presto" : "tardi";
      },
      NOMI = { onda: ["sull'onda", "sulle onde"], vuoto: ["nel vuoto", "nei vuoti"], pozza: ["nella pozzanghera", "nelle pozzanghere"], gente: ["su chi ti aspettava", "su chi ti aspettava"], cosa: ["su un ostacolo", "sugli ostacoli"] },
      COME = { fermo: "non hai saltato", poco: "tieni giù di più", presto: "hai saltato troppo presto", tardi: "hai saltato troppo tardi", quasi: "c'eri quasi" },
      /* V.cad = [[quale, colpa], ...], V.vuoti salti a vuoto che hanno chiamato la guardia */
      riassunto = V => {
        const o = {};
        V.cad.forEach(([q, c]) => ((o[q + c] ||= [q, c, 0])[2]++));
        const f = Object.values(o)
          .sort((a, b) => b[2] - a[2])
          .slice(0, 2)
          .map(([q, c, n]) => `${n === 1 ? "Una volta" : n + " volte"} ${NOMI[q][+(n > 1)]}: ${COME[c]}.`);
        if (V.vuoti) f.push(`${V.vuoti === 1 ? "Un salto" : V.vuoti + " salti"} a vuoto: la guardia si avvicina.`);
        return f.slice(0, 3);
      };
    return { consiglio, colpa, riassunto, quale, dito };
  };
  const API = { silenzio, trapten, skate };
  typeof module === "object" && module.exports ? (module.exports = API) : (radice.DRPPR = API);
})(typeof window === "object" ? window : globalThis);
