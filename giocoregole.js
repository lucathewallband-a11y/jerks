/* DROP THE SILENCE, il gioco di carte di DRP (Luca, 31 dic 2026: "Slay the Spire... le carte che abbiamo, i personaggi che abbiamo, adattali alla reference").
   Qui ci sono solo le regole: carte, nemici, mappa, battaglia. Niente pagina, così si provano da sole con node (prove/gioco.test.js). La scena sta in gioco.js.
   Una carta è una stringa: "trap|Geolier", "fus|Olly|Juli", "leg|ANNA". Cosa fa lo decidono il materiale e il nome, quanto è forte le gocce (1-7, 8 le Leggendarie): un artista fa sempre la stessa mossa.
   I nemici sono i tasti del player presi dal Silenzio, mai persone. Nessun soldo, nessuna puntata. */
(() => {
  "use strict";
  /* ---------- il caso, ripetibile: s = stato, sta nella partita salvata ---------- */
  const caso = R => {
      let t = (R.s = (R.s + 0x6d2b79f5) | 0);
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    },
    tra = (R, a, b) => a + Math.floor(caso(R) * (b - a + 1)),
    uno = (R, L) => L[Math.floor(caso(R) * L.length)],
    mesci = (R, L) => {
      for (let i = L.length - 1; i > 0; i--) {
        const j = Math.floor(caso(R) * (i + 1));
        [L[i], L[j]] = [L[j], L[i]];
      }
      return L;
    },
    impronta = s => {
      let h = 2166136261;
      for (const c of s) h = Math.imul(h ^ c.codePointAt(0), 16777619);
      h ^= h >>> 13;
      return Math.imul(h, 0x5bd1e995) >>> 0;
    };

  /* ---------- le carte ----------
     una mossa = {c costo, e [[cosa, quanto, volte]], u una volta sola}
     d colpo · da colpo a tutti · s scudo · h Hype · k Colata · ka Colata a tutti · w Stonato · wa a tutti · v Scoperto · va a tutti · p pesca · b battiti · x ti costa vita · r recuperi vita
     e gli effetti che restano: Ph Hype a ogni turno · Ps scudo a ogni turno · Pp una carta in più · Pb un battito in più

     COSTO E VALORE (Luca, 31 dic 2026: "stai attento ai costi di risolta rispetto ai costi di danni"). Ogni carta ha un valore da spendere che dipende SOLO dai battiti che costa e dalle gocce: BUDGET. Si tolgono gli effetti fissi al loro PREZZO,
     quello che resta diventa danni, scudo o Colata. 1 di valore = 1 danno. Un numero fra ~ (es. ["d", "~"]) lo riempie la formula, diviso in parti uguali o coi pesi [cosa, "~", volte, peso] */
  const BUDGET = [4.5, 7, 16.5, 28],
    CRESCITA = 0.11, // ogni goccia in più vale l'11%
    COLA = n => 0.7 * ((n * (n + 1)) / 2), // Colata 5 = 5+4+3+2+1, ma arriva piano e il nemico può cadere prima
    TUTTI = 1.6, // a tutti: di solito i nemici sono uno o due
    PREZZO = { h: 3.5, w: 3, v: 3, p: 3.5, b: 5.5, x: -1, r: 1.3, Ph: 13, Pp: 14, Pb: 24, d: 1, s: 1.15, Ps: 5.5 };
  const valore = ([o, q, t = 1]) => {
    const tutti = o.length > 1 && o[1] === "a",
      k = tutti ? o[0] : o;
    return (k === "k" ? COLA(q) : PREZZO[k] * q * t) * (tutti ? TUTTI : 1);
  };
  const T = "~";
  const MOSSE = {
    gold: [
      { c: 1, e: [["d", T]] },
      { c: 1, e: [["s", T]] },
      { c: 1, e: [["d", T], ["s", T]] },
      { c: 2, e: [["d", T]] },
      { c: 1, e: [["d", T], ["p", 1]] },
      { c: 2, e: [["d", T], ["v", 2]] }
    ],
    trap: [
      { c: 1, e: [["d", T, 2]] },
      { c: 1, e: [["d", T], ["h", 1]] },
      { c: 1, e: [["s", T]] },
      { c: 2, e: [["d", T, 3]] },
      { c: 1, e: [["d", T], ["w", 1]] },
      { c: 1, e: [["h", 1], ["s", T]] }
    ],
    punk: [
      { c: 1, e: [["da", T]] },
      { c: 1, e: [["d", T], ["x", 2]] },
      { c: 1, e: [["s", T]] },
      { c: 2, e: [["da", T]] },
      { c: 0, e: [["d", T], ["x", 1]] },
      { c: 2, e: [["da", T], ["va", 1]] }
    ],
    lava: [
      { c: 1, e: [["k", T]] },
      { c: 1, e: [["s", T]] },
      { c: 1, e: [["s", T], ["k", 2]] },
      { c: 1, e: [["d", T], ["k", 2]] },
      { c: 2, e: [["ka", T]] },
      { c: 2, e: [["s", T]] }
    ],
    cur: [
      { c: 1, e: [["s", T]] },
      { c: 1, e: [["d", T]] },
      { c: 1, e: [["s", T], ["p", 1]] },
      { c: 1, e: [["s", T], ["w", 1]] },
      { c: 1, e: [["d", T], ["v", 1]] },
      { c: 0, e: [["s", T], ["p", 1]], u: 1 }
    ]
  };
  /* da 5 gocce in su: le mosse da campioni */
  const GRANDI = {
    gold: [
      { c: 2, e: [["d", T], ["h", 2]] },
      { c: 3, e: [["d", T], ["p", 1]] },
      { c: 1, e: [["d", T], ["s", T]] }
    ],
    trap: [
      { c: 2, e: [["Ph", 1], ["s", T]], u: 1 },
      { c: 1, e: [["d", T, 4]] },
      { c: 2, e: [["d", T, 3], ["h", 1]] }
    ],
    punk: [
      { c: 2, e: [["da", T], ["x", 2]] },
      { c: 0, e: [["b", 1], ["d", T]], u: 1 },
      { c: 2, e: [["da", T], ["va", 1]] }
    ],
    lava: [
      { c: 2, e: [["Ps", T]], u: 1 },
      { c: 2, e: [["k", T]] },
      { c: 2, e: [["ka", T], ["s", T]] }
    ],
    cur: [
      { c: 2, e: [["Pp", 1], ["s", T]], u: 1 },
      { c: 1, e: [["p", 2], ["s", T]] },
      { c: 2, e: [["wa", 1], ["va", 1], ["s", T]] }
    ]
  };
  /* le sette Leggendarie valgono 8 gocce e un po' */
  const LEGGENDE = {
      Olly: { c: 3, e: [["da", T], ["va", 1]] },
      "22simba": { c: 2, e: [["h", 3], ["p", 2], ["s", T]] },
      Macello: { c: 3, e: [["d", T, 4]] },
      "18K": { c: 3, e: [["Pb", 1], ["s", T]], u: 1 },
      Ultimo: { c: 2, e: [["s", T], ["r", 6]], u: 1 },
      ANNA: { c: 2, e: [["wa", 1], ["va", 1], ["p", 2], ["d", T]] },
      Juli: { c: 3, e: [["Pp", 1], ["Ph", 1], ["s", T]], u: 1 }
    };
  /* LE PLATINUM, LA CARTA DELL'ANNO (Luca, 1 gen 2027: "la Platinum mettila in testa... è la carta fondamentale anche per quanto riguarda il gioco"). Solo in stagione, una per mazzo, esce quando capita.
     Ognuna cambia la battaglia da quando la giochi: og = ogni carta fatta in un certo modo ne scatena un'altra. Il mazzo si costruisce attorno a lei.
     og = {q quali carte (k materiale · c almeno tanti battiti · o con quell'effetto · n ogni tante carte del turno), e cosa fa, d a parole, s il segno} */
  const PLATINO = {
      Olly: { q: { k: "cur" }, e: [["da", 5]], n: "Ogni Base", d: "ogni Carta base che giochi canta anche 5 note a tutti" },
      "22simba": { q: { k: "trap" }, e: [["d", 3]], n: "Ogni Trap", d: "ogni Trap che giochi canta anche 3 note" },
      Macello: { q: { c: 2 }, e: [["d", 12]], n: "Da 2 battiti", d: "ogni carta da 2 battiti in su canta anche 12 note" },
      "18K": { q: { k: "gold" }, e: [["s", 2]], n: "Ogni Gold", d: "ogni Gold che giochi ti dà anche Scudo 2" },
      Ultimo: { q: { o: "s" }, e: [["d", 2]], n: "Ogni scudo", d: "ogni carta con lo Scudo canta anche 2 note" },
      ANNA: { q: { o: "k" }, e: [["ka", 1], ["s", 3]], n: "Ogni Colata", d: "ogni carta con la Colata ne mette 1 in più a tutti e ti dà Scudo 3" },
      Juli: { q: { n: 4 }, e: [["b", 1], ["p", 1]], n: "Ogni 4 carte", d: "ogni quattro carte giocate in un turno hai un battito e una carta in più" }
    };
  /* LE CARTE DELLA STAGIONE (Luca, 1 gen 2027: "delle carte che posso prendere solo se vinco il mese di gioco"). Tre a mese, chi vince la decima data ne sceglie una e la tiene per sempre; si usano nel mazzo della stagione.
     La loro mossa è di chi sale: cresce. Ogni volta che la giochi diventa più forte, fino alla fine della data. Sempre in quest'ordine: colpo, scudo, Colata */
  /* le sceglie ogni giorno aggiorna/stagioni.py tra chi ha un album ufficiale dell'ultimo anno (Luca, 1 gen 2027: "in base ai release degli album"): stagioni.json = {mese: [note, scudo, Colata]}. app.js le mette qui prima che il gioco parta */
  const STAGIONI = {},
    CRESCE = [
      { c: 2, e: [["d", T]], cr: 15 },
      { c: 2, e: [["s", T]], cr: 12 },
      { c: 2, e: [["ka", T]], cr: 3 }
    ],
    meseDi = a => Object.keys(STAGIONI).find(m => STAGIONI[m].includes(a)) || "";
  /* LE FUSIONI (Luca, 1 gen 2027: "effetto unico, forte come una Gold"). Solo in stagione, una carta per tutti e due gli artisti. Un effetto solo, che nessun'altra carta ha; quale dei due la coppia, quanto le gocce (la media dei due).
     Il valore è quello di una Gold: q = quanto vale ogni punto con l'effetto attaccato, f = quanto vale l'effetto da solo. i segno, n scritto sulla carta, d a parole */
  const DUETTI = [
    { c: 1, e: [["d", T]], fu: "giro", q: 2.6, n: "Per ogni carta", i: "p", d: "Lo rifai per ogni altra carta già giocata in questo turno" },
    { c: 1, e: [["k", T]], fu: "scatta", q: 2.1, n: "Scatta subito", i: "k", d: "Tutta la Colata che ha addosso scatta subito, e resta lì" },
    { c: 1, e: [["d", T]], fu: "sete", q: 1.9, n: "Metà torna vita", i: "r", d: "Recuperi vita: metà delle note che gli arrivano" },
    { c: 1, e: [["s", T]], fu: "resta", q: 1.35, n: "Lo scudo resta", i: "s", d: "Il tuo scudo resta anche al prossimo turno" },
    { c: 1, e: [["s", T]], fu: "bis", f: 7, n: "La prossima ×2", i: "copia", d: "La prossima carta che giochi in questo turno fa tutto due volte" },
    { c: 2, e: [["d", T]], fu: "grazia", q: 1.3, n: "×2 oltre metà", i: "d", d: "Se è già pieno di musica oltre la metà, due volte" },
    { c: 1, e: [["d", T]], fu: "ultima", f: 0.7, n: "Se va via, +1", i: "b", d: "Se con questa se ne va hai un battito e una carta in più" },
    { c: 2, e: [["da", T]], fu: "eco", q: 1.9, n: "Scudo uguale", i: "s", d: "Ti dà Scudo quante sono le note che arrivano" }
  ];
  /* chi ha una mossa tutta sua, fuori dalle sei del suo materiale. Glocky (Luca, 1 gen 2027: "fammi più giocabile Glocky"): freestyle, due barre veloci e già la prossima carta in mano */
  const SUE = { Glocky: { c: 1, e: [["d", T, 2], ["p", 1]] } },
    /* chi sale spesso con te fin dal primo piano */
    SPESSO = { Glocky: 0.8 };
  const SIL = "sil|Silenzio";
  let GOCCE = () => 1; // quante gocce ha una carta: lo dice app.js
  const memo = new Map();
  /* cosa fa una carta; su = potenziata: vale il 40% in più. Per quelle che crescono su porta anche quante volte: 1 potenziata, +2 a ogni volta giocata */
  const mossa = (id, su = 0) => {
    const ch = id + "/" + su;
    if (memo.has(ch)) return memo.get(ch);
    const [k, a] = id.split("|"),
      n = k === "leg" || k === "pla" || k === "sta" ? 8 : k === "sil" ? 0 : Math.max(1, Math.min(7, GOCCE(id) || 1)),
      h = impronta(id);
    let m;
    if (k === "sil") m = { c: -1, e: [] };
    else if (k === "pla") m = { ...(LEGGENDE[a] || LEGGENDE.Olly), og: PLATINO[a] || PLATINO.Olly };
    else if (k === "leg") m = LEGGENDE[a] || LEGGENDE.Olly;
    else if (k === "fus") m = DUETTI[h % DUETTI.length];
    else if (k === "sta") m = CRESCE[Math.max(0, (STAGIONI[meseDi(a)] || []).indexOf(a))];
    else if (SUE[a]) m = SUE[a];
    else m = n > 4 && h % 5 < 3 ? (GRANDI[k] || GRANDI.gold)[h % 3] : (MOSSE[k] || MOSSE.gold)[h % 6];
    const tot = m.c < 0 ? 0 : BUDGET[m.c] * (1 + CRESCITA * (n - 1)) * (k === "leg" || k === "pla" || k === "sta" ? 1.1 : 1) * (su & 1 ? 1.4 : 1),
      fissi = m.e.filter(x => x[1] !== T),
      liberi = m.e.length - fissi.length,
      parte = (tot - (m.f || 0) - fissi.reduce((t, x) => t + valore(x), 0)) / (liberi || 1) / (m.q || 1);
    let resto = 0;
    const e = m.e.map(([o, q, t]) => {
      if (q === T) {
        const K = o[0] === "k",
          uno = valore([o, 1, t]);
        q = K ? 1 : Math.max(1, Math.round(parte / uno));
        if (K) {
          while (valore([o, q + 1]) <= parte) q++;
          resto += parte - valore([o, q]);
        }
      }
      return t ? [o, q, t] : [o, q];
    });
    /* la Colata va a scalini grandi: quello che avanza è scudo */
    if (resto >= 1.5) {
      const s = e.find(x => x[0] === "s");
      s ? (s[1] += Math.round(resto)) : e.push(["s", Math.round(resto)]);
    }
    if (m.cr) e[0][1] += m.cr * (su >> 1);
    const r = { id, k, cr: m.cr || 0, n: k === "sta" ? Math.max(1, Math.min(7, GOCCE(id) || 1)) : n, c: m.c, e, u: m.u || 0, og: m.og, fu: m.fu, di: m.fu && m, su, mira: e.some(x => ["d", "k", "w", "v"].includes(x[0])), att: e.some(x => x[0][0] === "d") };
    memo.set(ch, r);
    return r;
  };
  /* A PAROLE, per chi apre il gioco la prima volta (Luca, 31 dic 2026, giocando: "cosa significa sempre uno?") */
  const turni = n => (n > 1 ? `per ${n} turni` : "per un turno");
  const TESTO = {
    /* gli artisti cantano, non fanno danni (Luca, 1 gen 2027: "loro non fanno danni, da adesso in poi cantano verso qualcuno"). Il nemico si riempie di musica e quando è pieno se ne va */
    d: (n, t) => `Canta ${n} ${n === 1 ? "nota" : "note"}${t ? ` per ${t} volte` : ""}`,
    da: n => `Canta ${n} ${n === 1 ? "nota" : "note"} a tutti`,
    s: n => `Scudo ${n}`,
    h: n => `Hype +${n}`,
    k: n => `Colata ${n}`,
    ka: n => `Colata ${n} a tutti`,
    w: n => `Nemico Stonato ${turni(n)}`,
    wa: n => `Tutti Stonati ${turni(n)}`,
    v: n => `Nemico Scoperto ${turni(n)}`,
    va: n => `Tutti Scoperti ${turni(n)}`,
    p: n => (n > 1 ? `Peschi ${n} carte` : "Peschi una carta"),
    b: n => (n > 1 ? `Hai ${n} battiti in più` : "Hai un battito in più"),
    x: n => `Ti costa ${n} di vita`,
    r: n => `Recuperi ${n} di vita`,
    Ph: n => `Hype +${n} a ogni turno`,
    Ps: n => `Scudo ${n} a ogni turno`,
    Pp: () => "Peschi una carta in più a ogni turno",
    Pb: () => "Hai un battito in più a ogni turno"
  };
  const testo = m => (m.k === "sil" ? "Non si gioca. Occupa la mano e basta." : m.e.map(([o, n, t]) => TESTO[o](n, t)).join(". ") + "." + (m.fu ? ` ${m.di.d}.` : "") + (m.cr ? ` Ogni volta che la giochi ne fa ${m.cr} in più, fino a fine data.` : "") + (m.og ? " Da lì a fine battaglia, " + m.og.d + "." : "") + (!m.og && m.e.some(x => x[0][0] === "P") ? " Dura tutta la battaglia." : m.u ? " Una volta a battaglia." : ""));
  /* le parole nostre: [nome, cosa vuol dire] */
  const PAROLE = {
    d: ["Note", "La voce che gli arriva. Quando il nemico è pieno di musica se ne va. ×2 vuol dire due volte."],
    s: ["Scudo", "Ti copre: finché ce l'hai non perdi vita. Dura fino al tuo prossimo turno."],
    h: ["Hype", "Ogni volta che canti arrivano più note: +1 per ogni punto, per tutta la battaglia."],
    k: ["Colata", "Vernice che continua a suonare: Colata 5 vale 5 note al prossimo turno, poi 4, poi 3, fino a zero."],
    w: ["Stonato", "Chi è Stonato si sente meno: un quarto in meno."],
    v: ["Scoperto", "Chi è Scoperto sente tutto di più: metà in più."],
    p: ["Carte", "Carte che peschi in più."],
    b: ["Battiti", "Servono per giocare le carte. Ne hai 3 nuovi a ogni turno."]
  };
  /* i termini che servono per capire una mossa */
  const termini = m => [...new Set(m.e.map(([o]) => (o[0] === "P" ? o[1] : o[0])))].filter(k => "shkwvb".includes(k));

  /* ---------- chi gioca ---------- */
  const CHI = {
    droppino: { n: "Droppino", vita: 86, k: ["gold", "trap"], d: "Parte con 1 Hype: ogni volta che canti c'è 1 nota in più." },
    droppina: { n: "Droppina", vita: 68, k: ["cur", "gold"], d: "La prima Carta base di ogni turno costa un battito in meno." },
    skizzo: { n: "Skizzo", vita: 73, k: ["lava", "punk"], d: "I nemici partono con Colata 2 e Stonati. Poi Colata 1 su tutti a ogni turno." }
  };
  const GADGET = {
    microfono: { n: "Microfono", d: "Ogni battaglia parte con 1 Hype in più: ogni volta che canti c'è 1 nota in più.", i: "goccia/microfono.webp" },
    cappello: { n: "Cappello", d: "Al primo turno peschi 2 carte in più.", i: "merch/m/cappello-3.webp" },
    felpa: { n: "Felpa", d: "10 di vita in più, per tutta la salita.", i: "merch/m/felpa-fronte-3.webp" },
    adesivo: { n: "Adesivo", d: "Chi se la prende con te sente 2 note.", i: "merch/m/adesivo-goccia-drp.webp" },
    calzini: { n: "Calzini", d: "Al primo turno hai un battito in più.", i: "merch/m/calzini-3.webp" },
    maglietta: { n: "Maglietta", d: "Ogni battaglia parte con Scudo 7: la prima vita che perdi la mette lui.", i: "merch/m/maglietta-fronte-3.webp" },
    peluche: { n: "Peluche", d: "Dopo ogni battaglia recuperi 5 di vita.", i: "merch/m/peluche.webp" },
    borsa: { n: "Borsa", d: "Scegli tra 4 carte invece di 3.", i: "merch/m/borsa-goccia.webp" },
    sporta: { n: "Sporta", d: "Ogni battaglia parte con Colata 3 su tutti i nemici: si riempiono di musica a ogni turno.", i: "merch/m/sporta.webp" }
  };

  /* ---------- i nemici ----------
     g = giro di mosse: a [quanto, volte] attacco · s scudo · h Hype suo · w Stonato a te · v Scoperto a te · q carte in meno al prossimo turno · b battiti in meno · z carte Silenzio nel mazzo · c carica (non fa niente) */
  const NEMICI = {
    ronzio: { n: "Ronzio", vita: [13, 17], g: [{ a: [5] }, { w: 1, s: 4 }, { a: [6] }], col: "#17b48e" },
    skip: { n: "Skip", ri: "salta", vita: [26, 31], g: [{ a: [7] }, { a: [4, 2] }, { q: 1, s: 5 }], col: "#f2401c" },
    muto: { n: "Muto", ri: "buio", vita: [30, 35], g: [{ a: [8] }, { b: 1, s: 6 }, { a: [6], s: 6 }], col: "#2f5fd0" },
    buffering: { n: "Buffering", ri: "ferma", vita: [34, 39], g: [{ c: 1, s: 6 }, { c: 1, h: 1 }, { a: [18] }], tetto: 2, col: "#1ca9e0" },
    fischio: { n: "Fischio", ri: "svelto", vita: [24, 29], sp: 2, tetto: 2, g: [{ a: [3, 3] }, { h: 1, s: 4 }, { a: [3, 3] }], col: "#cfd915" },
    tacche: { n: "Zero Tacche", ri: "tacche", vita: [38, 43], g: [{ a: [5] }, { a: [8] }, { a: [11] }, { a: [14] }], col: "#7a3cf0" },
    pausa: { n: "Pausa", ri: "ferma", vita: [40, 46], g: [{ v: 2, s: 8 }, { a: [12] }, { a: [7], s: 7 }], col: "#e81c86" },
    tormentone: { n: "Tormentone", vita: [74, 80], cresce: 2, tetto: 6, g: [{ a: [7] }, { a: [3, 3] }, { a: [5], s: 9 }], col: "#ff2a6a", duro: 1 },
    playback: { n: "Playback", vita: [78, 84], g: [{ copia: 1 }, { s: 12, h: 1 }, { copia: 1 }, { a: [5, 2] }], tetto: 2, col: "#c9d2de", duro: 1 },
    /* IL SILENZIO IN TRE FASI (Luca, 1 gen 2027: "un boss che va da 6 a 8 a 10, dove sono veramente le 3 fasi, a livello di gameplay"). La stessa battaglia, ma ogni fase chiede di giocare in un altro modo:
       6, ASCOLTA: carica e poi colpisce forte. Basta leggere cosa arriva e pararlo.
       8, CAMBIA GENERE: a fine turno zittisce il genere che hai suonato di più (B.muto): al turno dopo costa un battito in più. Chi suona sempre le stesse carte si ferma.
       10, FAI RUMORE: un colpo enorme che cala a ogni carta che giochi (tace). Contano le carte che costano poco, quelle che ne pescano altre e l'ordine.
       IL DANNO NON CRESCE (Luca, 1 gen 2027: "l'incremento di crescita di danno non è sostenibile"). Prima il colpo del 10 saliva di 3 a turno senza fine: ora scende di 3 (cala) fino a fondo, e ogni voto battuto ti ridà 12 di vita (FIATO). Il Tormentone cresce fino a 6 e si ferma (tetto), Buffering, Fischio e Playback fino a 2.
       La Colata passa da una fase all'altra a metà. Numeri tarati con 3/mis.js */
    silenzio: {
      n: "Il Silenzio",
      ri: "buio",
      col: "#e9edf2",
      boss: 1,
      fasi: [
        { voto: 6, n: "Ascolta", vita: 60, g: [{ z: 1, s: 6 }, { a: [14] }, { c: 1, s: 8 }, { a: [22] }, { a: [5, 3] }] },
        { voto: 8, n: "Cambia genere", vita: 60, muta: 1, g: [{ s: 8 }, { a: [12] }, { a: [4, 3] }, { a: [10], s: 8 }], da: 1 },
        { voto: 10, n: "Fai rumore", vita: 92, tace: 4, cala: 3, fondo: 29, g: [{ z: 2, s: 10 }, { a: [38] }], da: 1 }
      ]
    }
  };
  {
    const N = NEMICI.silenzio;
    N.vita = [N.fasi[0].vita, N.fasi[0].vita];
    N.g = N.fasi[0].g;
  }
  const faseDi = n => (NEMICI[n.t].fasi || [])[n.fa || 0] || null,
    passo = n => {
      const F = faseDi(n) || NEMICI[n.t],
        d = F.da || 0;
      return F.g[n.g < F.g.length ? n.g : d + ((n.g - d) % (F.g.length - d))];
    };
  const INCONTRI = [
    [["skip"], ["ronzio", "ronzio"], ["muto"], ["fischio"]],
    [["ronzio", "skip"], ["buffering"], ["tacche"], ["ronzio", "ronzio", "ronzio"], ["muto", "ronzio"]],
    [["pausa"], ["fischio", "skip"], ["tacche", "ronzio"], ["buffering", "ronzio"], ["muto", "fischio"]]
  ];

  /* ---------- la mappa: dieci piani e in cima il Silenzio ----------
     righe[r][c] = {t tipo, x posto 0-1, v [colonne dove porta]}. b battaglia · e tosta · ? incontro · r backstage · g gadget */
  const FIATO = 12; // quanto recuperi a ogni voto battuto
  const TEMPO = 25 * 60000; // quanto dura al massimo una partita (Luca, 1 gen 2027)
  const PIANI = 10,
    COL = 4;
  const mappa = R => {
    const M = Array.from({ length: PIANI }, () => Array(COL).fill(null)),
      passi = [];
    for (let w = 0; w < 5; w++) {
      let c = w < 3 ? [0, 3, tra(R, 1, 2)][w] : tra(R, 0, COL - 1);
      for (let r = 0; r < PIANI; r++) {
        M[r][c] = M[r][c] || { v: [] };
        if (r === PIANI - 1) break;
        let n = Math.max(0, Math.min(COL - 1, c + tra(R, -1, 1)));
        /* le strade non si incrociano */
        if (n !== c && passi.some(([q, a, b]) => q === r && ((a > c && b < n) || (a < c && b > n) || (a === n && b === c)))) n = c;
        passi.push([r, c, n]);
        if (!M[r][c].v.includes(n)) M[r][c].v.push(n);
        c = n;
      }
    }
    M.forEach((L, r) =>
      L.forEach((q, c) => {
        if (!q) return;
        q.v.sort();
        q.x = +((c + 0.5) / COL + (caso(R) - 0.5) * 0.09).toFixed(3);
        const z = caso(R);
        q.t = r === 0 ? "b" : r === 4 ? "g" : r === PIANI - 1 ? "r" : r < 2 ? (z < 0.62 ? "b" : "?") : z < 0.4 ? "b" : z < 0.64 ? "?" : z < 0.86 && r > 2 ? "e" : r > 4 && r < PIANI - 2 ? "r" : "b";
      })
    );
    /* almeno una battaglia tosta a scelta, dal quinto piano in su */
    if (!M.flat().some(q => q && q.t === "e")) M[6].filter(Boolean)[0].t = "e";
    return M;
  };

  /* ---------- la partita ---------- */
  const rarita = (R, piano, tosta) => {
    const z = caso(R) + piano * 0.012 + (tosta ? 0.22 : 0);
    return z > 0.9 ? 3 : z > 0.58 ? 2 : 1;
  };
  const fascia = id => {
    const n = mossa(id).n;
    return n > 4 ? 3 : n > 2 ? 2 : 1;
  };
  /* tre carte tra cui scegliere: più spesso quelle del tuo personaggio, mai due volte lo stesso artista */
  const offri = (R, P, tutte, quante, tosta, min = 0) => {
    const ho = new Set(P.mazzo.map(c => c[0])),
      fuori = [],
      visti = new Set(),
      K = CHI[P.chi].k;
    for (let g = 0; fuori.length < quante && g < 300; g++) {
      const leg = (tosta || min > 2) && caso(R) < 0.15, // le sette Leggendarie: dai tosti e quando prendi un big
        f = Math.max(min, rarita(R, P.f, tosta)),
        mio = caso(R) < 0.72,
        L = tutte.filter(id => {
          const k = id.split("|")[0];
          if (ho.has(id) || visti.has(id.split("|")[1])) return false;
          return leg ? k === "leg" : k !== "leg" && fascia(id) === f && (g > 60 || !mio || K.includes(k));
        });
      if (!L.length) continue;
      const id = uno(R, L);
      visti.add(id.split("|")[1]);
      fuori.push(id);
    }
    return fuori;
  };
  const partenza = (R, chi, tutte) => {
    const K = CHI[chi].k,
      base = tutte.filter(id => K.includes(id.split("|")[0]) && mossa(id).n < 3 && mossa(id).c === 1),
      altre = tutte.filter(id => ["gold", "trap", "punk", "lava", "cur"].includes(id.split("|")[0]) && mossa(id).n < 4 && mossa(id).c === 1),
      amici = tutte.filter(id => !id.startsWith("leg") && caso(R) < (SPESSO[id.split("|")[1]] || 0)),
      visti = new Set(amici.map(id => id.split("|")[1])),
      prendi = (L, q, f) =>
        mesci(R, L.filter(id => !visti.has(id.split("|")[1]) && f(mossa(id))))
          .slice(0, q)
          .map(id => (visti.add(id.split("|")[1]), id)),
      serie = (q, f) => {
        const a = prendi(base, q, f);
        return a.length < q ? a.concat(prendi(altre, q - a.length, f)) : a;
      },
      ops = m => m.e.map(x => x[0]);
    return [
      ...amici,
      ...serie(4 - amici.length, m => m.att && !ops(m).includes("x")),
      ...serie(4, m => ops(m)[0] === "s"),
      ...serie(2, m => m.e.length > 1 || (!m.att && ops(m)[0] !== "s"))
    ].map(id => [id, 0]);
  };
  const nuova = (chi, tutte, seme, porta) => {
    const R = { s: seme | 0 },
      P = { v: 1, lv: CHI[chi].vita, chi, s: 0, vita: CHI[chi].vita, max: CHI[chi].vita, mazzo: [], gad: [], qui: null, f: 0, fase: "mappa", ko: 0, gio: {} };
    P.mappa = mappa(R);
    P.mazzo = tutte ? partenza(R, chi, tutte) : []; // in stagione il mazzo arriva già fatto
    if (porta) P.mazzo.push([porta, 0]);
    P.s = R.s;
    return P;
  };
  /* Un artista esce da DRP mentre hai una partita aperta: al posto della sua carta ne arriva una dello stesso materiale e della stessa forza, e la partita va avanti */
  const cambia = (P, tutte, fuori) => {
    /* la vita di partenza è cambiata mentre la partita era aperta: la differenza arriva subito */
    const era = P.lv || { droppina: 58, skizzo: 70, droppino: 78 }[P.chi],
      piu = Math.max(0, CHI[P.chi].vita - era);
    if (P.fase !== "fine") (P.max += piu), (P.vita += piu);
    P.lv = CHI[P.chi].vita;
    const ho = new Set([...P.mazzo.map(c => c[0]), ...((P.pr && P.pr.carte) || [])]),
      nuove = {},
      al = id => {
        if (id === SIL || !fuori(id)) return id;
        if (nuove[id]) return nuove[id];
        const k = id.split("|")[0],
          m = mossa(id),
          libere = tutte.filter(x => !ho.has(x) && !fuori(x)),
          vicina = x => Math.abs(mossa(x).n - m.n) * 2 + (x.split("|")[0] !== k) * 3 + Math.abs(mossa(x).c - m.c) + (mossa(x).att !== m.att) + (x.startsWith("leg") && k !== "leg") * 9,
          va = libere.sort((a, b) => vicina(a) - vicina(b))[0] || SIL;
        ho.add(va);
        return (nuove[id] = va);
      };
    P.mazzo.forEach(c => (c[0] = al(c[0])));
    if (P.pr && P.pr.carte) P.pr.carte = P.pr.carte.map(al);
    if (P.gio) P.gio = Object.fromEntries(Object.entries(P.gio).filter(([id]) => !fuori(id)));
    return P;
  };
  const aperti = P => (P.qui ? (P.qui[0] === PIANI - 1 ? "boss" : P.mappa[P.qui[0]][P.qui[1]].v.map(c => [P.qui[0] + 1, c])) : P.mappa[0].map((q, c) => q && [0, c]).filter(Boolean));
  const chiC = (P, tipo) => {
    if (tipo === "boss") return ["silenzio"];
    if (tipo === "e") return [uno(P, ["tormentone", "playback"])];
    return uno(P, INCONTRI[P.f < 3 ? 0 : P.f < 6 ? 1 : 2]);
  };

  /* ---------- la battaglia ----------
     B = {io, ne[], mano, mazzo, scarti, via, turno, batt}. Ogni gesto restituisce quello che è successo, in ordine: la scena lo anima. */
  /* col turbo si vince un po' di più: chi sale trova nemici un filo più duri, così la difficoltà resta quella di prima */
  const DURA = 1.07;
  const lotta = (P, chi) => {
    const G = new Set(P.gad),
      dura = P.st ? durezza(P.st.g, P.st.r) * (1 - spinte(P.st.k)) : 1,
      q = (1 + P.f * 0.034) * dura * (P.st ? STAG.strada : DURA);
    let u = 0;
    const B = {
      R: P,
      io: { vita: P.vita, max: P.max, s: 0, h: 0, w: 0, v: 0, sp: G.has("adesivo") ? 2 : 0, Ph: 0, Ps: 0, Pp: 0, Pb: 0 },
      ne: chi.map((t, i) => {
        const N = NEMICI[t],
          v = Math.round(tra(P, ...N.vita) * (N.boss ? dura : q) * (chi.length > 2 ? 0.85 : 1));
        return { i, t, vita: v, max: v, s: 0, h: 0, w: 0, v: 0, k: 0, sp: N.sp || 0, g: N.boss || N.duro ? 0 : tra(P, 0, chi.length > 1 ? N.g.length - 1 : 0), q: N.boss ? dura : q };
      }),
      mazzo: mesci(P, P.mazzo.map(([id, su]) => ({ u: ++u, id, su }))),
      mano: [],
      scarti: [],
      via: [],
      turno: 0,
      batt: 0,
      menoQ: 0,
      menoB: 0,
      forte: 0,
      gratis: 0,
      generi: {}, // quante carte di ogni genere hai suonato in questo turno
      suonate: 0,
      muto: "",
      og: null, // la Platinum giocata: vale fino a fine battaglia
      voto: 0,
      sera: (P.st && P.st.r) || "", // la regola della data
      fine: 0
    };
    B.u = () => ++u;
    B.io.h = (P.chi === "droppino" ? 1 : 0) + (G.has("microfono") ? 1 : 0);
    B.ne.forEach(n => {
      if (P.chi === "skizzo") (n.w = 1), (n.k += 2);
      if (G.has("sporta")) n.k += 3;
      if (B.sera === "bis") n.h += 1;
    });
    /* STAGIONE: escono prima le potenziate. Con 50 carte è quello che fa contare le scelte fatte salendo. La Platinum no: "può succedere ma deve essere randomico" (Luca, 1 gen 2027) */
    if (P.st) {
      const sale = c => (c.su & 1 && !ePla(c.id) ? 1 : 0);
      B.mazzo.sort((a, b) => sale(a) - sale(b));
    }
    const L = inizio(B, []);
    if (P.st) B.mano.sort((a, b) => ePla(a.id) - ePla(b.id)); // nel ventaglio sta davanti a tutte, scoperta
    if (G.has("maglietta")) B.io.s += 7;
    return [B, L];
  };
  const vivi = B => B.ne.filter(n => n.vita > 0);
  const pesca = (B, n, L) => {
    for (let i = 0; i < n; i++) {
      if (B.mano.length >= 9) return;
      if (!B.mazzo.length) {
        if (!B.scarti.length) return;
        B.mazzo = mesci(B.R, B.scarti);
        B.scarti = [];
        L.push({ t: "mesci" });
      }
      const c = B.mazzo.pop();
      B.mano.push(c);
      L.push({ t: "pesca", c });
    }
  };
  /* la regola della data, a inizio turno */
  const serata = (B, L) => {
    const io = B.io;
    if (B.sera === "muro") io.w = Math.max(io.w, 1);
    if (B.sera === "nudi") (io.v = Math.max(io.v, 1)), vivi(B).forEach(n => (n.v = Math.max(n.v, 1)));
    if (B.sera === "fretta" && B.turno > 3) vivi(B).forEach(n => ((n.h += 3), L.push({ t: "stato", a: n.i, k: "h", n: 3 })));
    if (B.sera === "colata") vivi(B).forEach(n => ((n.s += 5), L.push({ t: "stato", a: n.i, k: "s", n: 5 })));
  };
  const inizio = (B, L) => {
    const G = B.R.gad,
      io = B.io;
    B.turno++;
    if (B.turno > 1 && !B.resta && B.sera !== "muro") io.s = 0;
    B.resta = B.bis = 0;
    io.s += io.Ps;
    io.h += io.Ph;
    B.batt = Math.max(1, 3 + ({ prima: -1, fretta: 1 }[B.sera] || 0) + io.Pb - B.menoB + (B.turno === 1 && G.includes("calzini") ? 1 : 0));
    B.gratis = B.R.chi === "droppina" ? 1 : 0;
    L.push({ t: "turno", n: B.turno });
    /* Skizzo: uno schizzo a testa a ogni turno (Luca, 31 dic 2026: "Skizzo è troppo scarso") */
    if (B.R.chi === "skizzo" && B.turno > 1)
      vivi(B).forEach(n => {
        n.k++;
        L.push({ t: "stato", a: n.i, k: "k", n: 1 });
      });
    pesca(B, Math.max(2, 5 + ({ piena: 2, grosse: -1 }[B.sera] || 0) + io.Pp - B.menoQ + (B.turno === 1 && G.includes("cappello") ? 2 : 0)) - B.mano.length, L); // in stagione la mano è rimasta: si torna a cinque
    B.menoB = B.menoQ = 0;
    B.forteP = B.forte;
    B.forte = 0;
    B.generi = {};
    B.suonate = 0;
    B.ultimo = "";
    serata(B, L);
    return L;
  };
  /* il genere che il Silenzio sta per zittire: il più suonato del turno, a pari merito l'ultimo */
  const sente = B => {
    let k = "";
    for (const x in B.generi) if (!k || B.generi[x][0] > B.generi[k][0] || (B.generi[x][0] === B.generi[k][0] && B.generi[x][1] > B.generi[k][1])) k = x;
    return k;
  };
  const costo = (B, c) => {
    const m = mossa(c.id, c.su);
    if (m.c < 0) return 99;
    if (B.sera === "prima" && !B.suonate) return 0;
    return Math.max(0, m.c - (B.turbo ? 1 : 0) - (B.gratis && m.k === "cur" ? 1 : 0) - (B.sera === "grosse" && m.c > 1 ? 1 : 0)) + (B.muto === genere(m.k) ? 1 : 0) + (B.sera === "misto" && B.ultimo === genere(m.k) ? 1 : 0);
  };
  /* IL TURBO (Luca, 1 gen 2027: "una carica che si carica sul lato... hai 10 secondi di vantaggio"): ogni carta giocata a tempo ne riempie un pezzo, e resta pieno da una battaglia all'altra. Acceso, per dieci secondi le carte costano un battito in meno. In stagione c'è già il DROP */
  const TURBO = { n: 14, ms: 10000, note: 80 },
    aTempo = B => {
      if (B.R.st || B.turbo || B.fine || (B.R.tb || 0) >= TURBO.n) return 0;
      return (B.R.tb = (B.R.tb || 0) + 1);
    },
    accendi = B => {
      if (B.R.st || B.turbo || B.fine || (B.R.tb || 0) < TURBO.n) return null;
      B.R.tb = 0;
      B.turbo = true;
      /* prima il raggio (Luca: "spari un raggio di 80 contro il nemico"): prende quello a cui manca più musica */
      const n = vivi(B).reduce((m, x) => (x.vita > m.vita ? x : m)),
        L = [],
        [v, s] = togli(n, TURBO.note);
      L.push({ t: "raggio", a: n.i, n: v, s });
      giu(B, n, L);
      finita(B, L);
      return L;
    };
  /* quanto fa davvero un colpo, contando Hype, Stonato e Scoperto */
  const colpo = (n, da, a) => Math.max(0, Math.floor((n + da.h) * (da.w ? 0.75 : 1) * (a && a.v ? 1.5 : 1)));
  const togli = (chi, n) => {
    const s = Math.min(chi.s, n);
    chi.s -= s;
    const v = Math.min(chi.vita, n - s);
    chi.vita -= v;
    return [v, s];
  };
  const finita = (B, L) => {
    if (B.fine) return true;
    if (B.io.vita <= 0) B.fine = -1;
    else if (!vivi(B).length) B.fine = 1;
    if (B.fine) L.push({ t: "fine", x: B.fine });
    return !!B.fine;
  };
  const giu = (B, n, L) => {
    if (n.vita > 0 || n.giu) return;
    const F = NEMICI[n.t].fasi;
    if (F) B.voto = F[n.fa || 0].voto;
    if (F && F[(n.fa || 0) + 1]) {
      n.fa = (n.fa || 0) + 1;
      n.vita = n.max = Math.round(F[n.fa].vita * n.q);
      n.k = Math.floor(n.k / 2);
      n.h = n.w = n.v = n.s = n.g = 0;
      B.muto = "";
      L.push({ t: "meta", a: n.i, f: n.fa, max: n.max });
      /* chi ami esce dal nero e ti ridà fiato: ogni voto battuto vale un po' di vita */
      const v = Math.min(FIATO, B.io.max - B.io.vita);
      if (v > 0 && B.io.vita > 0) (B.io.vita += v), L.push({ t: "stato", a: -1, k: "r", n: v });
    } else {
      n.giu = 1;
      L.push({ t: "giu", a: n.i });
    }
  };
  /* questa carta accende la Platinum? n = quante carte giocate nel turno, contando lei */
  const fa = (q, m, n = 0) => (q.k ? m.k === q.k : q.c ? m.c >= q.c : q.o ? m.e.some(x => x[0][0] === q.o || x[0] === "P" + q.o) : !n || n % q.n === 0);
  /* q = l'attacco a tempo, solo in stagione: 0 niente, 1 a tempo (+25%), 2 perfetto (+50%) */
  const SPINTA = [1, 1.25, 1.5];
  const spinge = m => m.e.some(x => x[0][0] === "d");
  const gioca = (B, uid, a, q = 0) => {
    const i = B.mano.findIndex(c => c.u === uid),
      c = B.mano[i];
    if (B.fine || !c || costo(B, c) > B.batt) return null;
    const m = mossa(c.id, c.su),
      io = B.io,
      L = [];
    let n = B.ne[a];
    if (m.mira && (!n || n.vita <= 0)) n = vivi(B)[0];
    B.batt -= costo(B, c);
    if (m.k === "cur") B.gratis = 0;
    B.mano.splice(i, 1);
    B.suonate++;
    carica(B, 1);
    const ge = genere(m.k);
    B.generi[ge] = [((B.generi[ge] || [0])[0] || 0) + 1, B.suonate];
    const nuovo = B.generi[ge][0] === 1;
    B.ultimo = ge;
    L.push({ t: "gioca", c, a: m.mira ? n.i : -1 });
    const nome = c.id;
    const spinta = B.R.st ? q : 0;
    let fatti = 0,
      tolti = 0;
    B.R.gio[nome] = (B.R.gio[nome] || 0) + 1;
    const colpisci = (n, q) => {
      const x = Math.round(colpo(q, io, n) * SPINTA[spinta]),
        [v, s] = togli(n, x);
      B.forte = Math.max(B.forte, x);
      fatti += x;
      tolti += v;
      L.push({ t: "colpo", a: n.i, n: v, s });
      if (n.sp) {
        const [v2, s2] = togli(io, n.sp);
        L.push({ t: "colpo", a: -1, n: v2, s: s2, sp: 1 });
      }
      giu(B, n, L);
    };
    const fai = E => {
      for (const [o, q, t] of E) {
        const T = o.length > 1 && o[1] === "a" ? vivi(B) : [n];
        const st = o[0] === "P" ? o : o[0];
        if (st === "d") for (let g = 0; g < (t || 1); g++) T.forEach(n => n && n.vita > 0 && colpisci(n, q));
        else if (st === "k" || st === "w" || st === "v")
          T.forEach(n => {
            if (!n || n.vita <= 0) return;
            n[st] += q;
            L.push({ t: "stato", a: n.i, k: st, n: q });
          });
        else if (st === "s") (io.s += q), L.push({ t: "stato", a: -1, k: "s", n: q });
        else if (st === "h") (io.h += q), L.push({ t: "stato", a: -1, k: "h", n: q });
        else if (st === "p") pesca(B, q, L);
        else if (st === "b") (B.batt += q), L.push({ t: "stato", a: -1, k: "b", n: q });
        else if (st === "x") (io.vita = Math.max(1, io.vita - q)), L.push({ t: "colpo", a: -1, n: q, s: 0, sp: 1 });
        else if (st === "r") {
          const v = Math.min(q, io.max - io.vita);
          io.vita += v;
          L.push({ t: "stato", a: -1, k: "r", n: v });
        } else {
          io[st] += q;
          /* vale già da questo turno */
          if (st === "Ps") io.s += q;
          if (st === "Ph") io.h += q;
          if (st === "Pb") B.batt += q;
          L.push({ t: "stato", a: -1, k: st, n: q });
        }
      }
    };
    /* l'effetto delle Fusioni, attaccato alla loro mossa */
    const duetto = () => {
      const ok = n && n.vita > 0;
      if (m.fu === "giro") for (let g = 1; g < B.suonate && n.vita > 0; g++) fai(m.e);
      else if (m.fu === "scatta" && ok) {
        const q = Math.min(n.vita, n.k);
        n.vita -= q;
        L.push({ t: "cola", a: n.i, n: q });
        giu(B, n, L);
      } else if (m.fu === "sete") tolti > 1 && fai([["r", Math.floor(tolti / 2)]]);
      else if (m.fu === "resta") B.resta = 1;
      else if (m.fu === "bis") B.bis = 2;
      else if (m.fu === "grazia") ok && meta && fai(m.e);
      else if (m.fu === "ultima") !ok && fai([["b", 1], ["p", 1]]);
      else if (m.fu === "eco") fatti && fai([["s", fatti]]);
    };
    const volte = (B.bis || (B.sera === "bis" && B.suonate === 3)) && m.k !== "sil" ? 2 : 1;
    B.bis = 0;
    let meta = 0;
    for (let g = 0; g < volte; g++) {
      if (g) {
        if (m.mira && n.vita <= 0) n = vivi(B)[0];
        if (!vivi(B).length || (m.mira && !n)) break;
        L.push({ t: "bis" });
      }
      fatti = tolti = 0;
      meta = n && n.vita * 2 < n.max;
      const fase = n && n.fa;
      fai(m.e);
      if (m.fu && !(n && n.fa !== fase && m.fu !== "sete" && m.fu !== "eco")) duetto();
      else if (m.fu === "ultima") fai([["b", 1], ["p", 1]]); // buttata giù una fase del Silenzio: vale
    }
    if (B.og && !m.og && m.k !== "sil" && fa(B.og.q, m, B.suonate)) {
      if (!n || n.vita <= 0) n = vivi(B)[0];
      if (n) L.push({ t: "onore" }), fai(B.og.e);
    }
    if (B.sera === "misto" && nuovo && B.suonate > 1) pesca(B, 1, L);
    if (B.sera === "pogo") {
      if (io.vita > 1) io.vita--, L.push({ t: "colpo", a: -1, n: 1, s: 0, sp: 1 });
      vivi(B).forEach(n => {
        const [v, s] = togli(n, 2);
        L.push({ t: "colpo", a: n.i, n: v, s });
        giu(B, n, L);
      });
    }
    if (m.og) (B.og = m.og), (B.ogId = c.id), L.push({ t: "onore", su: 1 });
    if (m.cr) (c.su += 2), ((B.cr ||= {})[c.id] = (B.cr[c.id] || 0) + 1), L.push({ t: "cresce", a: -1, n: m.cr, id: c.id });
    (m.u ? B.via : B.scarti).push(c);
    finita(B, L);
    return L;
  };
  /* la mossa che un nemico sta per fare, coi numeri veri: è quella che si vede sopra la testa */
  const piano = (B, n) => {
    const N = NEMICI[n.t],
      F = faseDi(n),
      g = passo(n),
      o = { ...g };
    if (g.copia) o.a = [Math.max(7, Math.min(20, B.forteV || 0))];
    /* il rumore fatto resta: a ogni suo colpo il successivo riparte più basso, fino a fondo */
    if (F && F.cala && o.a) o.a = [Math.max(F.fondo, o.a[0] - F.cala * (n.rum || 0)), o.a[1]];
    if (o.a) o.a = [colpo(g.copia ? o.a[0] : Math.round(o.a[0] * n.q), n, B.io), o.a[1] || 1];
    /* ogni carta che giochi rompe il silenzio: il colpo cala subito, e si vede */
    if (F && F.tace && o.a) (o.a[0] = Math.max(0, o.a[0] - F.tace * B.suonate)), (o.tace = F.tace);
    if (o.s) o.s = Math.round(o.s * n.q);
    /* arrivato al tetto non prende più Hype, e non lo annuncia */
    if (o.h && (n.su || 0) >= NEMICI[n.t].tetto) delete o.h;
    return o;
  };
  /* IL TURNO LORO, UN COLPO ALLA VOLTA (Luca, 1 gen 2027: "meno monotono e più interattivo"). In stagione prima di ogni colpo si ferma e chiede com'è andata la parata: 0 mancata, 1 a tempo (un quarto in meno), 2 perfetta (metà danno). Chi non chiede niente (la Salita, le prove) usa passa() e va dritto */
  const RUMORE = 12;
  function* turno(B, L) {
    const io = B.io;
    B.turbo = false;
    if (B.fine) return L;
    L.push({ t: "scarta" });
    /* STAGIONE, LA MANO RESTA (Luca, 1 gen 2027: "invece di scartarmi la mano mi fai ritornare al numero di carte iniziale, me le aggiungi solo senza scartare le restanti"). Solo il Silenzio se ne va: non si gioca, e in mano per sempre la chiuderebbe */
    const tiene = c => B.R.st && c.id !== SIL;
    B.scarti.push(...B.mano.filter(c => !tiene(c)));
    B.mano = B.mano.filter(tiene);
    if (B.sera === "piena" && B.mano.length) {
      const [v, s] = togli(io, B.mano.length);
      L.push({ t: "colpo", a: -1, n: v, s, sp: 1 });
      if (finita(B, L)) return L;
    }
    /* Playback rifà il tuo colpo più forte di questo turno: lo si vede cambiare mentre giochi */
    for (const n of B.ne) {
      if (n.vita <= 0) continue;
      n.s = 0;
      if (n.k) {
        const q = Math.min(n.vita, n.k);
        n.vita -= q;
        if (B.sera !== "colata") n.k--;
        L.push({ t: "cola", a: n.i, n: q });
        giu(B, n, L);
        if (n.vita <= 0) continue;
      }
      B.forteV = B.forte;
      const o = piano(B, n),
        chiede = B.R.st && o.a && o.a[0] > 0;
      let q = chiede ? yield { a: n.i, g: 0, n: o.a[0], r: o.tace ? "rumore" : NEMICI[n.t].ri } : 0;
      /* l'ultima fase si para facendo rumore: ogni tocco toglie 1 al colpo, fino a 12 */
      if (chiede && o.tace) (o.a[0] = Math.max(0, o.a[0] - Math.min(RUMORE, q))), (q = 0);
      L.push({ t: "mossa", a: n.i, o });
      if (o.a)
        for (let g = 0; g < o.a[1] && io.vita > 0 && n.vita > 0; g++) {
          if (g && chiede) q = yield { a: n.i, g, n: o.a[0] };
          if (q) carica(B, q);
          const [v, s] = togli(io, Math.ceil(o.a[0] * [1, 0.75, 0.5][q]));
          L.push({ t: "colpo", a: -1, da: n.i, n: v, s });
          if (io.sp) {
            const [v2, s2] = togli(n, io.sp);
            L.push({ t: "colpo", a: n.i, n: v2, s: s2, sp: 1 });
            giu(B, n, L);
          }
        }
      if (o.s) (n.s += o.s), L.push({ t: "stato", a: n.i, k: "s", n: o.s });
      if (o.h) (n.h += o.h), (n.su = (n.su || 0) + o.h), L.push({ t: "stato", a: n.i, k: "h", n: o.h });
      if (o.w) (io.w += o.w + (io.w ? 0 : 1)), L.push({ t: "stato", a: -1, k: "w", n: o.w });
      if (o.v) (io.v += o.v + (io.v ? 0 : 1)), L.push({ t: "stato", a: -1, k: "v", n: o.v });
      if (o.q) (B.menoQ += o.q), L.push({ t: "stato", a: -1, k: "q", n: o.q });
      if (o.b) (B.menoB += o.b), L.push({ t: "stato", a: -1, k: "bm", n: o.b });
      if (o.z) {
        for (let g = 0; g < o.z; g++) {
          const c = { u: B.u(), id: SIL, su: 0 };
          /* in stagione il mazzo non si rimescola quasi mai: il Silenzio si infila tra le prossime dieci */
          B.R.st ? B.mazzo.splice(Math.max(0, B.mazzo.length - Math.floor(caso(B.R) * 10)), 0, c) : B.scarti.push(c);
        }
        L.push({ t: "stato", a: -1, k: "z", n: o.z });
      }
      n.g++;
      const F = faseDi(n),
        N = NEMICI[n.t],
        su = !F && N.cresce && (n.su || 0) < N.tetto ? N.cresce : 0;
      if (F && F.cala && o.a) n.rum = (n.rum || 0) + 1;
      if (su) n.su = (n.su || 0) + su;
      if (su) (n.h += su), L.push({ t: "stato", a: n.i, k: "h", n: su });
      if (F && F.muta) {
        B.muto = sente(B);
        if (B.muto) L.push({ t: "muto", a: n.i, k: B.muto });
      }
      if (n.w) n.w--;
      if (n.v) n.v--;
      if (finita(B, L)) return L;
    }
    if (finita(B, L)) return L;
    if (io.w) io.w--;
    if (io.v) io.v--;
    B.forteV = 0;
    inizio(B, L);
    return L;
  }
  const passa = (B, para) => {
    const L = [],
      T = turno(B, L);
    for (let r = T.next(); !r.done; ) r = T.next(para ? para(r.value) : 0);
    return L;
  };
  /* IL DROP: si carica con le carte (1) e con le parate (1, perfetta 2), resta da una battaglia all'altra, e lo sganci quando vuoi tu. Non costa battiti. Ognuno ha il suo, e tutti e tre valgono di più al momento giusto */
  const DROP = {
    pieno: 14,
    droppino: { n: "Cassa dritta", d: "Canta 8 note a tutti per ogni carta che hai giocato in questo turno." },
    droppina: { n: "Remix", d: "Cambi tutta la mano e hai un battito in più." },
    skizzo: { n: "Alluvione", d: "Colata 3 su tutti, poi scatta subito tutta la loro Colata, senza calare." }
  };
  const carica = (B, n) => {
    if (B.R.st) B.R.dr = Math.min(DROP.pieno, (B.R.dr || 0) + n);
  };
  const sgancia = B => {
    if (B.fine || !B.R.st || (B.R.dr || 0) < DROP.pieno) return null;
    const L = [{ t: "drop" }];
    B.R.dr = 0;
    if (B.R.chi === "droppino")
      for (let g = 0; g < B.suonate; g++)
        vivi(B).forEach(n => {
          const [v, s] = togli(n, 8);
          L.push({ t: "colpo", a: n.i, n: v, s });
          giu(B, n, L);
        });
    else if (B.R.chi === "droppina") {
      const q = Math.max(5, B.mano.length);
      B.scarti.push(...B.mano);
      B.mano = [];
      B.batt += 1;
      L.push({ t: "stato", a: -1, k: "b", n: 1 });
      pesca(B, q, L);
    } else
      vivi(B).forEach(n => {
        n.k += 3;
        const q = Math.min(n.vita, n.k);
        n.vita -= q;
        L.push({ t: "cola", a: n.i, n: q });
        giu(B, n, L);
      });
    finita(B, L);
    return L;
  };
  /* finita bene: vita, conto delle battaglie, carte da scegliere */
  const vinta = (P, B, tipo, tutte) => {
    P.vita = Math.min(P.max, B.io.vita + (P.gad.includes("peluche") ? 5 : 0));
    P.ko++;
    if (B.cr) P.mazzo.forEach(c => (c[1] += 2 * (B.cr[c[0]] || 0))); // quello che è cresciuto resta cresciuto per tutta la data
    if (P.st) return { carte: [], su: salgono(P), ...(tipo === "e" ? { gad: gadget(P) } : {}) };
    const O = { carte: offri(P, P, tutte, P.gad.includes("borsa") ? 4 : 3, tipo === "e") };
    if (tipo === "e") O.gad = gadget(P);
    return O;
  };
  /* ---------- LA STAGIONE (Luca, 1 gen 2027: "seasonal, con un deck personalizzabile... un limite di 50 carte... dal comune fino al platinum, senza la platinum e la leggendaria dello stesso artista") ----------
     Il mazzo lo costruisci tu prima di salire: 50 carte, una per artista, e un tetto di gocce in tutto. Salendo non entrano carte nuove: ogni battaglia vinta ne potenzia una tua, e le potenziate escono per prime.
     La Platinum è la carta dell'anno: una per mazzo, in testa, con una mossa che hanno solo loro (PLATINO). Dieci date, una più dura dell'altra */
  const STAG = { carte: 50, gocce: 130, date: 10, passo: 0.016, primo: 1.175, presto: 12, strada: 1.2, vita: { droppina: 50 } };
  /* OGNI DATA HA LA SUA REGOLA (Luca, 1 gen 2027: "abbassare a una soglia del 30%" e "renderlo più interessante"). Una cosa a favore e una contro, la leggi prima di fare il mazzo. Dieci regole per dieci date, in un ordine nuovo ogni mese. t = quanto la regola aiuta o pesa, compensato sui nemici: così la difficoltà la fa il numero della data. Tarate con stagione/wr.js */
  const SERATE = {
    prima: { n: "Primo pezzo", d: "La prima carta di ogni turno è gratis. Hai due battiti invece di tre.", t: 1.28 },
    piena: { n: "Mano piena", d: "Torni a sette carte. Ogni carta che ti resta in mano a fine turno ti toglie 1 vita.", t: 1.03 },
    pogo: { n: "Pogo", d: "Ogni carta che giochi canta 2 note a tutti e ti toglie 1 vita.", t: 1.08 },
    bis: { n: "Bis", d: "La terza carta di ogni turno vale due volte. I nemici partono con 1 Hype.", t: 1.25 },
    muro: { n: "Muro di casse", d: "Il tuo scudo non sparisce mai. Sei sempre Stonato.", t: 1.18 },
    colata: { n: "Colata lavica", d: "La Colata sui nemici non cala. A ogni turno prendono 5 scudo.", t: 1.16 },
    grosse: { n: "Headliner", d: "Le carte da due battiti in su costano uno in meno. Torni a quattro carte.", t: 1.3 },
    nudi: { n: "Senza rete", d: "Tutti Scoperti, sempre: tu e loro.", t: 0.97 },
    misto: { n: "Playlist mista", d: "Ogni genere nuovo nel turno ti fa pescare. Due di fila dello stesso genere: la seconda costa un battito in più.", t: 1.18 },
    fretta: { n: "Coprifuoco", d: "Hai quattro battiti. Dal quarto turno i nemici prendono 3 Hype a turno.", t: 1.31 }
  };
  const serataDi = (m, g) => mesci({ s: +m.replace("-", "") * 7 }, Object.keys(SERATE))[(g - 1) % 10];
  /* IL PUBBLICO SPINGE: ogni volta che perdi una data, al tentativo dopo i nemici sono il 3% più deboli, fino al 15%. Vinta la data si riparte da zero. Chi va fuori tempo così non resta bloccato, ed è scritto nella schermata */
  const spinte = k => Math.min(5, k || 0) * 0.03;
  const durezza = (g, r) => (STAG.primo + STAG.passo * ((g || 1) - 1)) * (r ? SERATE[r].t : 1);
  const genere = k => (k === "pla" ? "leg" : k);
  const peso = id => mossa(id).n; // le gocce scritte sulla carta: 8 le Leggendarie e le Platinum
  const ePla = id => id.startsWith("pla|");
  const artista = id => id.split("|")[1];
  const artisti = id => id.split("|").slice(1), // una Fusione tiene il posto di tutti e due
    spaiati = L => new Set(L.flatMap(artisti)).size === L.flatMap(artisti).length;
  const pesa = L => L.reduce((t, id) => t + peso(id), 0);
  const regolare = L => L.length === STAG.carte && spaiati(L) && L.filter(ePla).length < 2 && pesa(L) <= STAG.gocce;
  /* che mestiere fa una carta: serve a comporre un mazzo che sta in piedi */
  const mestiere = id => {
    const O = mossa(id).e.map(x => x[0]);
    return O.some(o => o[0] === "k") ? "k" : O.some(o => o[0] === "d") ? "d" : O.includes("s") || O.includes("Ps") ? "s" : "h";
  };
  /* LE CARTE PRESTATE: dodici per materiale, da una e due gocce, le stesse per tutti. Cambiano a ogni stagione (nome = "2027-01"). Bastano a fare un mazzo intero anche con l'album vuoto */
  const prestito = (tutte, nome) => {
    const R = { s: impronta("prestito " + nome) | 0 };
    return ["gold", "trap", "punk", "lava", "cur"].flatMap(k => {
      const L = mesci(R, tutte.filter(id => id.startsWith(k + "|") && mossa(id).n < 3));
      return L.slice(0, STAG.presto);
    });
  };
  /* completa un mazzo a metà: tiene quelle scelte e aggiunge le più forti che ci stanno, tenendo insieme colpi, scudi e Colata. Se le scelte pesano troppo restituisce quello che riesce */
  const MISURA = { d: 23, s: 15, k: 7, h: 5 };
  const completa = (L, pool, chi) => {
    const M = [...L],
      ho = new Set(M.flatMap(artisti)),
      K = (CHI[chi] || CHI.droppino).k,
      conta = { d: 0, s: 0, k: 0, h: 0 };
    M.forEach(id => conta[mestiere(id)]++);
    let t = pesa(M);
    while (M.length < STAG.carte) {
      const liberi = pool.filter(id => !artisti(id).some(a => ho.has(a)) && !(ePla(id) && M.some(ePla)));
      if (!liberi.length) break;
      /* quanto pesano almeno quelle che mancano: una carta per artista, la più leggera. Chi è la carta scelta, o ci sta dentro, non conta */
      const leggere = {};
      liberi.forEach(id => id.startsWith("fus|") || (leggere[artista(id)] = Math.min(leggere[artista(id)] || 9, peso(id))));
      const P = Object.entries(leggere).sort((a, b) => a[1] - b[1]),
        resta = STAG.carte - M.length - 1,
        memoM = {},
        minimo = id => {
          const A = artisti(id),
            k = P.slice(0, resta + 1).some(x => A.includes(x[0])) ? id : "";
          return (memoM[k] ??= P.filter(x => !A.includes(x[0])).slice(0, resta).reduce((t, x) => t + x[1], 0));
        },
        testa = M.find(ePla),
        og = testa && mossa(testa, 1).og, // il mazzo si chiude attorno alla Platinum
        voto = id => {
          const m = mestiere(id);
          return (conta[m] < MISURA[m] ? 20 * (1 - conta[m] / MISURA[m]) : -20) + peso(id) * 3 + (K.includes(id.split("|")[0]) ? 1 : 0) + (ePla(id) ? 99 : id.startsWith("sta|") ? 60 : 0) + (og && fa(og.q, mossa(id)) ? 9 : 0);
        },
        va = liberi.filter(id => t + peso(id) + minimo(id) <= STAG.gocce).sort((a, b) => voto(b) - voto(a) || (a < b ? -1 : 1))[0];
      if (!va) break;
      M.push(va);
      artisti(va).forEach(a => ho.add(a));
      conta[mestiere(va)]++;
      t += peso(va);
    }
    return M;
  };
  const stagione = (chi, L, seme, g, m, k) => {
    const P = nuova(chi, null, seme);
    P.vita = P.max = STAG.vita[chi] || P.max;
    P.mazzo = L.map(id => [id, id.startsWith("pla|") ? 1 : 0]);
    P.st = { g, ...(m ? { m, r: serataDi(m, g) } : {}), ...(k ? { k } : {}) };
    return P;
  };
  /* dopo una vittoria: tre delle tue carte, una sale */
  const salgono = P =>
    mesci(P, P.mazzo.map((c, i) => [c, i]).filter(([c]) => !(c[1] & 1) && c[0] !== SIL).map(x => x[1])).slice(0, 3);
  const gadget = P => {
    const L = Object.keys(GADGET).filter(g => !P.gad.includes(g));
    return L.length ? uno(P, L) : null;
  };
  const metti = (P, g) => {
    if (!g || P.gad.includes(g)) return;
    P.gad.push(g);
    if (g === "felpa") (P.max += 10), (P.vita += 10);
  };
  window.DRPGR = {
    stagioni: S => {
      for (const m in STAGIONI) delete STAGIONI[m];
      Object.assign(STAGIONI, S);
      memo.clear();
    },
    MOSSE, CHI, SPESSO, GADGET, NEMICI, TEMPO, PIANI, SIL, caso, tra, uno, mesci, mossa, valore, testo, PAROLE, termini, nuova, cambia, aperti, chiC, lotta, gioca, TURBO, aTempo, accendi, passa, turno, sgancia, DROP, RUMORE, spinge, piano, faseDi, sente, colpo, costo, vivi, vinta, offri, STAG, spinte, SERATE, serataDi, STAGIONI, DUETTI, artisti, meseDi, ePla, fa, mestiere, prestito, completa, peso, pesa, regolare, stagione, salgono, durezza, artista, gadget, metti, fascia,
    gocce: f => {
      GOCCE = id => (id.startsWith("fus|") ? Math.ceil(artisti(id).reduce((t, a) => t + (f("gold|" + a) || 1), 0) / 2) : f(id));
      memo.clear();
    }
  };
})();
