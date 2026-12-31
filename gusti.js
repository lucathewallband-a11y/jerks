// Come il DROP sceglie i video: i gusti di chi guarda dentro la selezione di DRP.
//
// 1. voto()     trasforma quello che fai su un video (resti, salti, torni, droppi) in un numero da -1 a 1
// 2. impara()   sposta i tuoi gusti verso quel voto
// 3. ritratto() mette insieme gusti imparati, cuori, drop e artisti preferiti
// 4. punti()    dice quanto un video ti somiglia
// 5. ordina()   mette in fila i video: i più vicini escono prima, uno ogni quattro è una sorpresa
//
// Chi comanda: i video arrivano qui già scelti (gli artisti esclusi li toglie app.js) e gli artisti di riferimento
// di DRP pesano sempre di più. I gusti cambiano l'ordine, mai cosa può uscire.
//
// Solo calcoli: niente pagina e niente rete. Non usa i numeri di YouTube (le sue regole vietano di ricavarne altri):
// contano le azioni dentro DRP e i secondi contati dal nostro orologio, che non vengono salvati.
//
// Prove: node --test prove/gusti.test.js
(() => {
  // Tutti i numeri da regolare stanno qui.
  const PESI = {
    // Secondi passati su un video -> voto. Vale la prima riga che va bene.
    tempo: [
      { sotto: 2.5, voto: -1 }, // saltato subito
      { sotto: 6, voto: -0.4 },
      { sotto: 15, voto: 0 }, // non dice niente
      { sotto: 30, voto: 0.35 },
      { sotto: 60, voto: 0.65 },
      { sotto: Infinity, voto: 1 }
    ],
    ritorno: 0.4, // è tornato su un video già passato
    cuoreODrop: 1.6, // quanto più in fretta si impara da un segnale chiaro

    // Quanto si sposta un gusto a ogni voto (da 0 a 1). Un artista si capisce in fretta, un genere con calma.
    ritmo: { artista: 0.35, genere: 0.15 },
    limite: 3, // i gusti vanno da -3 a 3
    vociMassime: 300,

    // Punti che partono da quello che hai salvato: valgono anche su un telefono appena acceso.
    salvato: { artista: 0.6, artistaMax: 1.8, genere: 0.25, genereMax: 1.5 },
    preferito: 1.8,

    // Quanto conta ogni somiglianza nel punteggio di un video.
    genere: 0.9,
    collaborazione: { quota: 0.4, max: 2 }, // canta con qualcuno che ti piace
    umore: 0.8, // carico, triste, da notte...

    decisione: 1, // più è alto, meno si va a caso
    decisioneSorprese: 0.5,
    ognunQuanti: 4, // una sorpresa ogni quattro video
    giaVisto: 0.3,
    risposta: { genere: 0.6, umore: 0.4 }, // le cinque domande a chi entra: una spinta leggera, poi conta quello che guardi
    riferimento: 1.8 // gli artisti di riferimento di DRP
  };

  /**
   * Le domande a chi entra la prima volta (benvenuto.js). Tra i gusti c'è solo il numero della risposta ("q:0": 2): qui c'è cosa vuol dire.
   * g generi, u umori (le lettere di UMART in goccia.js), ogni = una sorpresa ogni quanti video, piuSorprese = una ogni tanti di meno.
   */
  const RISPOSTE = [
    [{ u: "RN" }, { g: ["Rap"], u: "C" }, { g: ["Cantautori"], u: "TA" }, { g: ["Indie"], piuSorprese: 1 }], // le 3 di notte
    [{ g: ["Dance"], u: "F" }, { g: ["Rap"], u: "C" }, { g: ["Pop"], u: "S" }, { g: ["Rock", "Pop-Punk"], u: "P" }], // la festa moscia
    [{ u: "R" }, { u: "P" }, { g: ["Rap"], u: "N" }, { u: "F" }], // che forma ha
    [{ g: ["Rap", "Indietano"], u: "C" }, { g: ["Pop"], u: "AT" }, { g: ["Rock", "Pop-Punk"], u: "P" }, { u: "FS" }], // la frase sul muro
    [{ ogni: 6 }, { ogni: 4 }, { ogni: 2 }] // quante volte di fila
  ];
  const risposteDi = gusti => RISPOSTE.map((R, i) => R[(gusti || {})["q:" + i]]).filter(Boolean);

  const stringi = (x, min, max) => Math.max(min, Math.min(max, x));

  const normalizza = testo =>
    String(testo || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();

  /** "Sfera Ebbasta, ANNA feat. Olly" -> ["sfera ebbasta", "anna", "olly"] */
  const nomi = artista => [
    ...new Set(
      String(artista || "")
        .split(/\s*(?:,|&|\+|\bvs\.?\s|\bfeat\.?\s)\s*/i)
        .map(normalizza)
        .filter(Boolean)
    )
  ];

  // In app.js un video è una lista: qui si leggono solo artista e genere.
  const artistiDi = video => nomi(video[2]);
  const genereDi = video => video[10];

  /**
   * Quanto è piaciuto un video, da -1 a 1. null = non si può dire.
   * @param {number} secondi quanto è rimasto sul video
   * @param {boolean} partito il video si è visto davvero: saltare una pubblicità o un caricamento non è un giudizio
   * @param {boolean} ritorno ci è tornato apposta
   * @param {boolean} salvato gli ha dato un cuore o l'ha droppato
   */
  const voto = ({ secondi = 0, partito = true, ritorno = false, salvato = false }) => {
    if (salvato) return 1;
    const base = PESI.tempo.find(t => secondi < t.sotto).voto;
    if (ritorno) return base < 0 ? null : Math.min(1, base + PESI.ritorno); // ripassarci di corsa non conta
    return base < 0 && !partito ? null : base;
  };

  /** Legge i gusti salvati, anche quelli delle versioni vecchie ("a:Sfera Ebbasta, ANNA" in una voce sola). */
  const leggi = gusti => {
    const artisti = new Map(),
      generi = new Map();
    Object.entries(gusti || {}).forEach(([chiave, valore]) => {
      const x = stringi(Number(valore), -PESI.limite, PESI.limite);
      if (!Number.isFinite(x)) return;
      if (chiave.startsWith("g:")) generi.set(chiave.slice(2), x);
      else if (chiave.startsWith("a:"))
        nomi(chiave.slice(2)).forEach(a => {
          if (Math.abs(x) >= Math.abs(artisti.get(a) || 0)) artisti.set(a, x);
        });
    });
    return { artisti, generi };
  };

  /** Il contrario di leggi(): una mappa piatta {"g:Rap": 1.2, "a:olly": 3}, senza le voci troppo deboli. */
  const scrivi = ({ artisti, generi }) => {
    const voci = (mappa, sigla) =>
      [...mappa]
        .map(([k, x]) => [sigla + k, Math.round(x * 100) / 100])
        .filter(([, x]) => Math.abs(x) >= 0.05)
        .sort((x, y) => Math.abs(y[1]) - Math.abs(x[1]));
    return Object.fromEntries([...voci(generi, "g:"), ...voci(artisti, "a:")].slice(0, PESI.vociMassime));
  };

  /**
   * Sposta i gusti verso il voto e restituisce quelli nuovi. I segnali vecchi sbiadiscono da soli:
   * se smetti di guardare un artista, dopo qualche salto non ti esce più.
   */
  const impara = (gusti, video, votoDato, forza = 1) => {
    if (!video || votoDato == null) return gusti;
    const nuovi = leggi(gusti);
    const sposta = (mappa, chiave, ritmo) => {
      const ora = mappa.get(chiave) || 0;
      mappa.set(chiave, ora + Math.min(1, ritmo * forza) * (votoDato * PESI.limite - ora));
    };
    if (genereDi(video)) sposta(nuovi.generi, genereDi(video), PESI.ritmo.genere);
    artistiDi(video).forEach(a => sposta(nuovi.artisti, a, PESI.ritmo.artista));
    /* le risposte d'ingresso restano com'erano */
    const risposte = Object.entries(gusti || {}).filter(([k]) => k.startsWith("q:"));
    return { ...scrivi(nuovi), ...Object.fromEntries(risposte) };
  };

  /** Chi canta con chi: artista -> insieme degli artisti con cui ha un pezzo. */
  const collaborazioni = video => {
    const legami = new Map();
    video.forEach(v => {
      const N = artistiDi(v);
      if (N.length < 2) return;
      N.forEach(a => {
        if (!legami.has(a)) legami.set(a, new Set());
        N.filter(b => b !== a).forEach(b => legami.get(a).add(b));
      });
    });
    return legami;
  };

  /**
   * Cosa sappiamo di chi guarda.
   * @param {object} gusti quelli imparati (impara)
   * @param {Array} salvati video col cuore o droppati
   * @param {string[]} preferiti artisti scelti nel Diary
   * @param {Array} catalogo tutti i video, per sapere chi canta con chi
   * @param {(artista: string) => string} umoriDi umori di un artista, una lettera ciascuno (goccia.js); "" se non si sanno
   */
  const ritratto = ({ gusti = {}, salvati = [], preferiti = [], catalogo = [], umoriDi = () => "" }) => {
    const { artisti, generi } = leggi(gusti);
    const aggiungi = (mappa, chiave, x, max = PESI.limite) => mappa.set(chiave, stringi((mappa.get(chiave) || 0) + x, -PESI.limite, max));

    const daSalvati = { artisti: new Map(), generi: new Map() };
    salvati.forEach(v => {
      artistiDi(v).forEach(a => aggiungi(daSalvati.artisti, a, PESI.salvato.artista, PESI.salvato.artistaMax));
      aggiungi(daSalvati.generi, genereDi(v), PESI.salvato.genere, PESI.salvato.genereMax);
    });
    daSalvati.artisti.forEach((x, a) => aggiungi(artisti, a, x));
    daSalvati.generi.forEach((x, g) => aggiungi(generi, g, x));
    preferiti.flatMap(nomi).forEach(a => aggiungi(artisti, a, PESI.preferito));

    const amati = [...artisti].filter(([, x]) => x > 0.5);

    const vicini = new Map(),
      legami = collaborazioni(catalogo);
    amati.forEach(([a, x]) =>
      (legami.get(a) || []).forEach(b => aggiungi(vicini, b, x * PESI.collaborazione.quota, PESI.collaborazione.max))
    );

    // Umore -> da 0 a 1: quanta parte degli artisti amati ce l'ha.
    const umori = new Map();
    const conUmore = amati.filter(([a]) => umoriDi(a)),
      totale = conUmore.reduce((somma, [, x]) => somma + x, 0);
    conUmore.forEach(([a, x]) => [...umoriDi(a)].forEach(u => umori.set(u, (umori.get(u) || 0) + x / totale)));

    let ognunQuanti = PESI.ognunQuanti,
      meno = 0;
    risposteDi(gusti).forEach(r => {
      (r.g || []).forEach(g => aggiungi(generi, g, PESI.risposta.genere));
      [...(r.u || "")].forEach(u => umori.set(u, Math.min(1, (umori.get(u) || 0) + PESI.risposta.umore)));
      if (r.ogni) ognunQuanti = r.ogni;
      meno += r.piuSorprese || 0;
    });

    return { artisti, generi, vicini, umori, umoriDi, ognunQuanti: Math.max(2, ognunQuanti - meno) };
  };

  /** Quanto un video somiglia a chi guarda. Zero = non sappiamo niente. */
  const punti = (video, chi) => {
    const N = artistiDi(video);
    // Basta un artista amato a tirare su un feat; se nessuno è amato pesa quello che piace meno.
    const noti = N.map(a => chi.artisti.get(a) || 0),
      artista = Math.max(...noti, 0) || Math.min(...noti, 0);
    const vicino = Math.max(...N.map(a => chi.vicini.get(a) || 0), 0);
    const somiglianzaUmore = a => {
      const u = [...chi.umoriDi(a)];
      return u.length ? u.reduce((somma, x) => somma + (chi.umori.get(x) || 0), 0) / u.length : 0;
    };
    const umore = Math.max(...N.map(somiglianzaUmore), 0);
    return artista + vicino + PESI.genere * (chi.generi.get(genereDi(video)) || 0) + PESI.umore * umore;
  };

  /**
   * Mette in fila tutti i video ricevuti, senza perderne nessuno.
   * @param {number[]} posti posizioni in catalogo dei video che possono uscire
   * @param {object} o
   * @param {Array} o.catalogo
   * @param {(id: string) => boolean} o.visto già visto nel DROP
   * @param {(posto: number) => boolean} o.riferimento è di un artista di riferimento di DRP
   * @param {number[]} [o.passati] posti già usciti, l'ultimo in fondo
   * @param {boolean} [o.apertura] il primo dev'essere di un artista di riferimento, se si può mai visto
   * Gli altri campi (gusti, salvati, preferiti, umoriDi) sono quelli di ritratto().
   */
  const ordina = (posti, o) => {
    const { catalogo, visto, riferimento, passati = [], apertura = false } = o,
      chi = ritratto(o);
    const schede = posti.map(posto => {
      const video = catalogo[posto],
        artisti = artistiDi(video),
        giaVisto = visto(video[0]);
      return {
        posto,
        artisti,
        giaVisto,
        riferimento: riferimento(posto),
        nuovo: !giaVisto && artisti.every(a => !chi.artisti.has(a)),
        punti: punti(video, chi)
      };
    });

    // Sorteggio pesato: chi ha più punti esce prima più spesso, ma nessuno è escluso.
    const sorteggia = (lista, decisione) =>
      lista
        .map(s => {
          const peso = Math.exp(decisione * s.punti) * (s.giaVisto ? PESI.giaVisto : 1) * (s.riferimento ? PESI.riferimento : 1);
          return { s, x: Math.log(1 - Math.random()) / peso };
        })
        .sort((a, b) => b.x - a.x)
        .map(({ s }) => s);
    const tuoi = sorteggia(schede, PESI.decisione),
      sorprese = sorteggia(
        schede.filter(s => s.nuovo),
        PESI.decisioneSorprese
      );

    const fila = [],
      usati = new Set(),
      ultimi = passati.slice(-2).map(posto => artistiDi(catalogo[posto]));
    const lontano = (s, quanti) => !ultimi.slice(-quanti).some(N => N.some(a => s.artisti.includes(a)));
    /* Il primo della lista che non ripete un artista degli ultimi due video; se non c'è, dell'ultimo; se no, chiunque. */
    const prendi = lista => {
      const liberi = lista.filter(s => !usati.has(s)),
        s = liberi.find(x => lontano(x, 2)) || liberi.find(x => lontano(x, 1)) || liberi[0];
      if (!s) return false;
      usati.add(s);
      fila.push(s.posto);
      ultimi.push(s.artisti);
      return true;
    };

    if (apertura) prendi(tuoi.filter(s => s.riferimento && !s.giaVisto)) || prendi(tuoi.filter(s => s.riferimento));
    while (fila.length < posti.length) {
      const toccaASorpresa = (passati.length + fila.length + 1) % chi.ognunQuanti === 0;
      if (!(toccaASorpresa && prendi(sorprese))) prendi(tuoi);
    }
    return fila;
  };

  const DrpGusti = { PESI, RISPOSTE, nomi, voto, impara, ritratto, punti, ordina };
  if (typeof module === "object") module.exports = DrpGusti;
  else window.DrpGusti = DrpGusti;
})();
