/* L'AUDIO DI DROP THE SILENCE (Luca, 1 gen 2027: "ispirata a Isaac, sul livello stile DROP, a livello di audio"). Musica e suoni sono originali: li compone e li suona un programma nostro (musica.py e suoni.py), nessun campione e nessuna melodia di altri.
   LA MUSICA GIOCA: ogni brano è a strati che girano insieme. In battaglia c'è un carillon stanco col basso; con la prima carta entra la batteria, chi incatena carte fa entrare il coro. Quando il Silenzio ti colpisce la musica si ovatta. Il boss parte solo col cuore, e quando si toglie la calma arriva tutto.
   DRPSU(zitto): zitto() = l'utente ha spento i suoni. Si carica solo il brano che serve; il primo tocco sblocca l'audio */
window.DRPSU = zitto => {
  const CASA = "gioco/audio/",
    VV = () => "?v=6",
    PAD = 0.4,
    /* dove sta ogni suono dentro a suoni.mp3: [inizio, durata] */
    DOVE = {"colpo0":[0.1,0.55],"colpo1":[0.8,0.55],"colpo2":[1.5,0.55],"ahi0":[2.2,0.34],"ahi1":[2.69,0.34],"ahi2":[3.18,0.34],"subito":[3.67,0.55],"crollo":[4.37,1.25],"scudo":[5.77,0.7],"parato":[6.62,0.4],"colata":[7.17,0.8],"male":[8.12,0.7],"su":[8.97,0.7],"pesca":[9.8199,0.12],"meta":[10.3599,2.2],"premio":[12.7099,1.5],"sumi":[14.3599,0.7]},
    /* i tocchi e le carte (Luca, 1 gen 2027: "più strong come tipologia di sound, più aggressive", non più alti): chitarra distorta, 808, charleston trap. Li suona tocchi.py, stanno in tocchi.mp3 e si sentono forte quanto quelli di prima */
    TOC = {"tasto":[0.1,0.15],"presa0":[0.4,0.26],"presa1":[0.81,0.26],"presa2":[1.22,0.26],"mira":[1.63,0.24],"via":[2.02,0.6],"fine":[2.77,0.8],"no":[3.72,0.24],"batte":[4.11,0.9],"spezza":[5.16,1.1],"gold0":[6.41,0.7],"gold1":[7.26,0.7],"trap0":[8.11,0.7],"trap1":[8.9599,0.7],"punk0":[9.8099,0.7],"punk1":[10.6599,0.7],"lava0":[11.5099,0.7],"lava1":[12.3598,0.7],"cur0":[13.2098,0.7],"cur1":[14.0598,0.7],"leg0":[14.9098,0.7],"leg1":[15.7598,0.7],"tastomi":[16.6097,0.15],"presami0":[16.9097,0.26],"presami1":[17.3197,0.26],"presami2":[17.7297,0.26],"viami":[18.1397,0.6],"mel0":[18.8897,1.1],"mel1":[20.1397,1.1],"piatto":[21.3897,0.1],"cassa":[21.6397,0.36]},
    /* brano: strati, durata del giro, volume di partenza di ogni strato */
    BRANI = {
      mappa: [["mappa"], 32, [1]],
      lotta: [["lotta-a", "lotta-b", "lotta-c"], 16, [1, 0, 0]],
      boss: [["boss-a", "boss-b", "boss-c"], 16, [1, 0, 0]],
      /* l'acqua sta per arrivare in cima: anche la mappa passa in Do diesis minore */
      marea: [["lotta-a"], 16, [1]]
    },
    /* il tema di chitarra dei due innamorati (giocoamore.js), sopra a ogni brano: cambia con l'atto. Lo scrive amore.py */
    AMORE = { mappa: () => ["amore-m"], lotta: a => ["amore-" + (a || 1)], boss: () => ["amore-4", "amore-5"], marea: () => ["amore-3"] },
    BAR = 240 / 140,
    /* TUTTO ACCORDATO (Luca, 1 gen 2027): Mi maggiore dove è tranquillo, Do diesis minore dove è heavy. Le note che si possono suonare sono cinque, le stesse nelle due tonalità: Do#, Mi, Fa#, Sol#, Si. Il grado 0 è il Do# sotto */
    PENTA = [0, 3, 5, 7, 10],
    semi = d => 12 * Math.floor(d / 5) + PENTA[((d % 5) + 5) % 5],
    /* LA MELODIA DELLE MOSSE (Luca, 1 gen 2027: "più giochi bene, più viene una melodia figa, con i suoni dei movimenti che fai"). Una frase scritta: ogni carta suona la nota dopo. Chi gioca bene la tiene accesa e si arricchisce: risposta, seconda voce, arpeggio, coro. Chi gioca male sente solo la nota sua, mai una stonata */
    FRASE = [0, 1, 3, 4, 3, 1, 3, 5, 6, 5, 4, 3, 5, 6, 8, 10, 8, 6, 5, 6, 4, 3, 1, 5],
    /* gli accordi che suonano sotto (GIRO e BOSS in musica.py): quante battute dura ciascuno, e le sue note, la prima è la fondamentale. 0 = Do */
    ACC = {
      lotta: [2, [[1, 4, 8], [1, 4, 8], [9, 1, 4], [8, 11, 3], [1, 4, 8], [11, 6, 9], [6, 9, 1], [8, 11, 3]]],
      boss: [4, [[1, 4, 8], [1, 4, 8], [11, 6, 9], [8, 11, 3]]],
      mappa: [4, [[4, 8, 11], [4, 8, 11], [1, 4, 8], [11, 3, 6], [4, 8, 11], [6, 9, 1], [9, 1, 4], [11, 3, 6]]]
    },
    /* LE NOTE DI OGNI EFFETTO (Luca, 2 gen 2027: "è un'applicazione che parla di musica, deve essere armonica"). La prima è quella più bassa, 0 = Do. Un effetto si sposta tutto intero sull'accordo che suona sotto (gira), e solo dove nessuna delle sue note esce dalla scala */
    NOTE = {
      fine: [9, 4], via: [1, 8], viami: [4, 11], tasto: [1], tastomi: [4], no: [1, 8], mira: [1, 8, 11], batte: [9, 1, 4, 8], spezza: [1, 8],
      su: [1, 8], sumi: [4, 11], scudo: [8, 1, 11], parato: [1, 4, 11], colata: [1, 4, 8], male: [1, 4, 8], crollo: [1, 4, 8], meta: [1, 8], premio: [4, 8, 11],
      colpo0: [1, 8], colpo1: [11, 6], colpo2: [8, 3], subito: [8, 1, 3], ahi0: [8, 1], ahi1: [1, 8], ahi2: [11, 4],
      presa0: [1], presa1: [1, 4], presa2: [1, 8], presami0: [4], presami1: [4, 8], presami2: [4, 11]
    },
    SCALA = [1, 3, 4, 6, 8, 9, 11],
    stride = (x, y) => (x - y + 12) % 12 === 1 || (y - x + 12) % 12 === 1; // un mezzo tono
  ACC.marea = ACC.lotta; // stesso brano
  let A = null,
    US, // l'uscita di tutto
    FR, // il freno, l'ultima cosa prima delle casse
    NA = null, // mentre si registra il video (giocovideo.js) esce anche da qui
    MU, // volume della musica
    FI, // il filtro che la ovatta
    AC, // quello dell'acqua
    SF, // volume dei suoni
    ora = null, // {n, g: [volumi], s: [sorgenti]}
    vuole = "",
    pesa = false, // vero in Do diesis minore
    bravo = 1, // 0-6: quanto stai giocando bene
    passo = 0, // a che nota della frase siamo
    corsaT = 0,
    scorsa = -1, // l'ultima suonata
    giro = 0,
    abb = 1,
    fra = 0, // secondi: i suoni chiesti in questo momento partono allora, non subito
    cane = 0,
    fermo = false, // l'audio dice di andare ma l'orologio non si muove
    manca = false, // un pezzo del brano non è arrivato
    rifatto = 0,
    chiuso = true;
  /* iPhone: di suo un gioco tace con la levetta del silenzioso giù, mentre i videoclip della stessa app si sentono. Detto così suona come loro; il tasto del volume resta quello del gioco */
  const sessione = t => {
    try {
      if (navigator.audioSession) navigator.audioSession.type = t;
    } catch (_) {}
  };
  const memo = new Map(),
    prendi = n => {
      if (!memo.has(n))
        memo.set(
          n,
          fetch(CASA + n + ".mp3" + VV(n))
            .then(r => (r.ok ? r.arrayBuffer() : Promise.reject(Error(n))))
            /* con le funzioni e non con la promessa: i Safari vecchi conoscono solo quelle */
            .then(b => new Promise((si, no) => A.decodeAudioData(b, si, no)))
            .catch(e => {
              memo.delete(n);
              throw e;
            })
        );
      return memo.get(n);
    },
    apri = () => {
      if (zitto() && !NA) return false;
      chiuso || sessione("playback");
      if (!A) {
        const K = window.AudioContext || window.webkitAudioContext;
        if (!K) return false;
        A = new K();
        const k = A.createDynamicsCompressor();
        k.threshold.value = -14;
        k.ratio.value = 4;
        k.attack.value = 0.004;
        k.release.value = 0.18;
        US = A.createGain();
        US.gain.value = 1;
        /* un freno in fondo: nei momenti pieni l'uscita passava il massimo (misurato 1,09) e il telefono, tagliando le onde, aggiungeva note storte */
        const pr = A.createGain();
        pr.gain.value = 0.85;
        FR = A.createDynamicsCompressor();
        FR.threshold.value = -2;
        FR.knee.value = 1;
        FR.ratio.value = 20;
        FR.attack.value = 0.001;
        FR.release.value = 0.09;
        k.connect(US).connect(pr).connect(FR).connect(A.destination);
        MU = A.createGain();
        MU.gain.value = 0.62;
        FI = A.createBiquadFilter();
        FI.type = "lowpass";
        FI.frequency.value = 19000;
        FI.Q.value = 0.6;
        /* sott'acqua: un secondo filtro, solo per la musica, che si chiude quando il tempo sta per finire (sotto) */
        AC = A.createBiquadFilter();
        AC.type = "lowpass";
        AC.frequency.value = 20000;
        FI.connect(MU).connect(AC).connect(k);
        SF = A.createGain();
        SF.gain.value = 0.85;
        SF.connect(k);
        ["suoni", "tocchi"].forEach(n => prendi(n).catch(() => {}));
      }
      if (!chiuso && (NA || !document.hidden) && A.state !== "running") A.resume().catch(() => {});
      return true;
    },
    va = (p, v, t) => {
      const T = A.currentTime;
      p.cancelScheduledValues(T);
      p.setTargetAtTime(v, T, Math.max(0.01, t / 3));
    },
    ferma = (t = 0.6) => {
      if (!ora) return;
      const { g, s } = ora;
      ora = null;
      g.forEach(x => va(x.gain, 0, t));
      s.forEach(x => {
        try {
          x.stop(A.currentTime + t * 1.7);
        } catch (_) {}
      });
    },
    /* TUTTO A TEMPO (Luca, 1 gen 2027: "ogni volta che uno colpisce... sempre sincronizzato alla musica"). La griglia è quella del brano che sta suonando, letta dall'orologio dell'audio: un sedicesimo ogni 107 ms. I campioni attaccano tutti a zero (misurato con onset.js), quindi basta farli partire sulla riga.
       griglia(min, g) = fra quanti millisecondi cade la prossima riga, da min in poi: g 0 sedicesimi, 1 ottavi se vicini, 2 ottavi, 3 quarti se vicini. null = la musica non suona (spenta, maxischermo, telefono muto): allora niente attese */
    SED = 60 / 140 / 4,
    griglia = (min = 0, g = 0) => {
      if (!A || A.state !== "running" || !ora || ora.T === undefined || !abb || zitto()) return null;
      const t = A.currentTime - ora.T;
      if (t < 0) return null;
      const riga = q => Math.max(0, Math.ceil((t + min / 1000) / (SED * q) - 1e-6) * SED * q - t) * 1000,
        uno = riga(1),
        due = riga(2);
      return g === 3 ? (riga(4) < min + 240 ? riga(4) : due) : g === 2 || (g === 1 && due < min + 145) ? due : uno;
    },
    /* un suono: v volume, r intonazione, t fra quanto */
    dai = (n, v = 1, r = 1, t = 0) => {
      const d = TOC[n] || DOVE[n];
      if (!d) return;
      const T = A.currentTime + t + fra,
        gi = gira(n, t);
      prendi(TOC[n] ? "tocchi" : "suoni").then(b => {
        /* arrivato tardi (prima volta, rete lenta): meglio niente che fuori tempo */
        if (A.currentTime > T + 0.25) return;
        const s = A.createBufferSource(),
          g = A.createGain();
        s.buffer = b;
        s.playbackRate.value = r * gi;
        g.gain.value = v;
        s.connect(g).connect(SF);
        s.start(Math.max(T, A.currentTime), d[0], d[1]);
      }, () => {});
    },
    /* le scene tranquille hanno i loro tocchi, in Mi */
    tono = n => (pesa || !(TOC[n + "mi"] || DOVE[n + "mi"]) ? n : n + "mi"),
    presa = i => (pesa ? "presa" : "presami") + i,
    /* gara = si combatte: lì le carte suonano la melodia. sale = c'è un accordo sotto, anche sulla mappa */
    gara = () => ora && (ora.n === "lotta" || ora.n === "boss"),
    sale = () => ora && ACC[ora.n],
    /* le note dell'accordo che sta suonando sotto in quel momento, dal basso in su (Luca, 1 gen 2027: "deve essere in tonalità con il resto della canzone") */
    sotto = (t = 0) => {
      const [q, L] = ACC[ora.n];
      return L[Math.floor(Math.max(0, A.currentTime + fra + t - ora.T + 0.01) / BAR / q) % L.length];
    },
    /* in mezzi toni dal Do diesis sotto, tre ottave */
    accordo = (t = 0) => {
      const N = sotto(t);
      return Array.from({ length: 37 }, (_, i) => i).filter(i => N.includes((i + 1) % 12));
    },
    /* di quanto spostare un effetto perché stia nell'accordo: fra i sei mezzi toni in su e in giù, quello che mette più note sue nell'accordo, mai una fuori scala, mai una a mezzo tono da una dell'accordo se si può */
    giri = {},
    gira = (n, t) => {
      const L = NOTE[n];
      if (!L || !sale()) return 1;
      const N = sotto(t),
        k = n + N;
      if (giri[k]) return giri[k];
      let m = -99,
        s = 0;
      for (let d = -6; d < 7; d++) {
        const Q = L.map(x => (x + d + 12) % 12);
        if (!Q.every(x => SCALA.includes(x))) continue;
        const v = Q.reduce((v, x) => v + (N.includes(x) ? 3 : N.some(y => stride(x, y)) ? -9 : 0), 0) / L.length + (N.includes(Q[0]) ? 1 : 0) + (Q[0] === N[0] ? 0.5 : 0) - Math.abs(d) * 0.09;
        if (v > m) (m = v), (s = d);
      }
      return (giri[k] = 2 ** (s / 12));
    },
    sopra = (d, i, t = 0) => {
      const V = accordo(t).filter(x => x > d);
      return V.length ? V[i % V.length] : d; // già in cima: resta lì
    },
    /* la nota della frase cade su quella dell'accordo più vicina; se la frase si muove si muove anche lei */
    posa = (d, t = 0) => accordo(t).reduce((m, x) => (Math.abs(x - d) < Math.abs(m - d) ? x : m)),
    frase = () => {
      const i = passo++ % FRASE.length,
        d = semi(FRASE[i]),
        v = d - semi(FRASE[(i || FRASE.length) - 1]);
      let n = posa(d);
      if (n === scorsa && v) n = (v > 0 ? accordo().find(x => x > n) : accordo().filter(x => x < n).pop()) ?? n;
      return (scorsa = n);
    },
    /* una nota della melodia: chitarra pulita sotto, carillon sopra */
    canta = (d, v, t = 0) => {
      while (d > 36) d -= 12; // più su fischia
      const alto = d >= 24;
      dai(alto ? "mel1" : "mel0", v * 0.8, 2 ** ((d - (alto ? 24 : 12)) / 12), t);
    },
    corsa = (d, n, v) => {
      for (let i = 0; i < n; i++) canta(sopra(d, i, (i + 1) * SED), v * (0.75 + (0.25 * i) / n), (i + 1) * SED);
    },
    /* la musica si ovatta e poi torna */
    ovatta = (hz, t) => {
      if (!ora) return;
      const T = A.currentTime + fra,
        p = FI.frequency;
      p.cancelScheduledValues(T);
      p.setValueAtTime(hz, T);
      p.setValueAtTime(hz, T + t * 0.35);
      p.exponentialRampToValueAtTime(tetto, T + t);
    },
    fai = {
      tocco: () => dai(tono("tasto"), 0.8),
      /* la carta presa in mano: la corda sale con il suo posto nel ventaglio */
      presa: (i = 0) => dai(presa(i % 3), 0.8),
      mira: () => dai("mira", 0.8),
      via: () => dai(tono("via"), 0.8),
      fine: () => dai("fine", 0.85),
      no: () => dai("no", 0.8),
      batte: () => dai("batte", 0.9),
      spezza: () => dai("spezza", 0.9),
      pesca: n => {
        for (let i = 0; i < Math.min(n || 1, 5); i++) dai("pesca", 1, 0.9 + i * 0.07, (i * SED) / 2);
      },
      /* ogni carta è la nota dopo: chi le incatena suona una frase, sopra agli accordi della musica */
      carta: (k, n = 0) => {
        const g = gara(),
          q = semi(Math.min(n, 9) + (pesa ? 0 : 1));
        let d = g ? frase() : sale() ? posa(q) : q;
        /* punk e leggendarie suonano anche la quinta: se lei uscirebbe dalla scala o stride con l'accordo si sale alla nota dopo */
        if (k === "punk" || k === "leg") {
          const N = sale() ? sotto() : [],
            no = x => !SCALA.includes(x) || (!N.includes(x) && N.some(y => stride(x, y)));
          for (let i = 0; i < 6 && no((d + 8) % 12); i++) d = sale() ? sopra(d, 0) : d + 1;
        }
        const o = d >= 12 ? 1 : 0;
        dai((TOC[k + "0"] ? k : "gold") + o, 0.9, 2 ** ((d - o * 12) / 12));
        if (g) {
          const L = Math.floor(bravo);
          if (L > 1) canta(posa(d + 12, 2 * SED), 0.5, 2 * SED);
          if (L > 2) canta(sopra(d, 0), 0.5);
          if (L > 3) corsa(d + 12, L > 4 ? 5 : 3, 0.5);
        }
        if (ora && ora.n === "lotta") strati(1, 0.9, Math.min(1, Math.max(Math.max(0, n - 1) * 0.5, (bravo - 3) / 3)));
        else if (ora && ora.n === "boss" && !ora.furia) strati(1, 0.55, 0);
      },
      colpo: n => {
        const i = n > 13 ? 2 : n > 6 ? 1 : 0;
        dai("colpo" + i, 0.7 + i * 0.15);
        if (n > 4) dai("ahi" + Math.floor(Math.random() * 3), 0.55 + i * 0.15, 1, 0.04);
        /* la voce che arriva a segno risponde alla carta */
        if (n && gara() && bravo >= 1) canta(sopra(scorsa, 0), 0.55);
      },
      subito: n => {
        dai("subito", Math.min(1, 0.6 + n * 0.03));
        ovatta(n > 8 ? 260 : 700, n > 8 ? 1.6 : 0.8);
      },
      parato: () => (dai("parato", 0.8), gara() && canta(sopra(8, 0), 0.5)),
      scudo: () => dai("scudo", 0.8),
      colata: () => dai("colata", 0.9),
      su: () => dai(tono("su")),
      male: () => dai("male", 0.9),
      giu: () => {
        dai("crollo");
        /* uno se ne va: la frase si chiude salendo, più lunga se stai giocando bene */
        if (gara()) corsa(9, 2 + Math.floor(bravo), 0.6);
      },
      /* preso a tempo perfetto */
      /* la carta caduta sul tempo: una campanella dell'accordo, in alto */
      atempo: () => gara() && canta(sopra(24, 0), 0.7),
      turbo: () => (dai(tono("via"), 0.9), gara() && corsa(4, 8, 0.7)),
      perfetto: () => (gara() ? corsa(12, 4, 0.7) : fai.su()),
      meta: () => {
        dai("meta");
        if (!ora) return;
        ovatta(180, 2.4);
        ora.furia = (ora.furia || 0) + 1;
        /* all'8 la chitarra urla, al 10 sotto al rumore torna il tema pulito */
        ora.furia > 1 ? chitarra(0.7, 1) : chitarra(1, 0);
        setTimeout(() => ora && ora.n === "boss" && strati(0.8, 1, 0.9), 1500);
      },
      premio: () => dai("premio"),
      vinta: () => finale("vinta"),
      persa: () => finale("persa")
    };
  let tetto = 19000,
    atto = 0;
  const strati = (...v) => ora && ora.g.slice(0, ora.k).forEach((g, i) => va(g.gain, v[i] ?? 0, 0.5)),
    chitarra = (...v) => ora && ora.g.slice(ora.k).forEach((g, i) => va(g.gain, v[i] ?? 0, 0.8)),
    finale = n => {
      vuole = "";
      pesa = n === "persa";
      ferma(0.25);
      const io = ++giro;
      prendi(n).then(b => {
        if (io !== giro || chiuso) return;
        const s = A.createBufferSource(),
          g = A.createGain();
        s.buffer = b;
        g.gain.value = 1;
        FI.frequency.cancelScheduledValues(A.currentTime);
        FI.frequency.value = 19000;
        s.connect(g).connect(FI);
        s.start();
        ora = { n, k: 1, g: [g], s: [s] };
      }, () => {});
    },
    /* il brano di una scena; tetto = quanti acuti passano (dietro le quinte si sente da lontano) */
    musica = (n, hz = 19000, at = 0) => {
      vuole = n;
      pesa = n !== "mappa";
      clearInterval(corsaT);
      if (n !== "lotta" && n !== "boss") bravo = Math.min(bravo, 2);
      atto = at;
      tetto = hz;
      if (!apri()) return;
      if (ora && ora.n === n && ora.at === at) return void va(FI.frequency, hz, 0.8);
      const B = BRANI[n],
        F = [...B[0], ...AMORE[n](at)],
        io = ++giro;
      /* in memoria restano solo questo brano e i suoni: decodificati pesano */
      [...memo.keys()].forEach(k => k !== "suoni" && k !== "tocchi" && !F.includes(k) && memo.delete(k));
      /* la chitarra che non arriva non ferma la musica */
      Promise.all(F.map((f, i) => (i < B[0].length ? prendi(f) : prendi(f).catch(() => null)))).then(L => {
        if (io !== giro || chiuso) return;
        ferma(0.9);
        va(FI.frequency, hz, 0.3);
        const T = A.currentTime + 0.06;
        ora = { n, at, k: B[0].length, g: [], s: [], T };
        L.forEach((b, i) => {
          if (!b) return;
          const s = A.createBufferSource(),
            g = A.createGain();
          s.buffer = b;
          s.loop = true;
          s.loopStart = PAD;
          s.loopEnd = PAD + B[1] * BAR;
          g.gain.value = 0;
          g.gain.setTargetAtTime(B[2][i] ?? (i === B[0].length ? (n === "boss" ? 0.7 : 1) : 0), T, 0.25);
          s.connect(g).connect(FI);
          s.start(T, PAD);
          ora.g.push(g);
          ora.s.push(s);
        });
        manca = false;
      }, () => io === giro && (manca = true));
    };
  const suona = (ms, n, a) => {
    try {
      if (!apri()) return;
      fra = ms / 1000;
      fai[n](...a);
    } catch (_) {
      /* un telefono senza audio gioca lo stesso */
    }
    fra = 0;
  };
  document.addEventListener("visibilitychange", () => A && !chiuso && (NA ? A.resume() : document.hidden ? A.suspend() : zitto() || A.resume()).catch?.(() => {}));
  return {
    apri: () => {
      chiuso = false;
      apri();
    },
    /* il primo tocco: i browser fanno partire l'audio solo da lì */
    sveglia: () => {
      if (!A || chiuso || zitto()) return;
      /* dopo una chiamata, Siri o un altro video Safari può lasciare l'audio fermo per sempre: se al tocco prima non si è mosso, si rifà da capo dentro a questo tocco, l'unico momento in cui può ripartire */
      if (fermo && !NA && rifatto < 4) {
        const v = vuole;
        rifatto++;
        giro++;
        ora = null;
        A.close().catch(() => {});
        A = null;
        memo.clear();
        apri() && v && musica(v, tetto, atto);
      } else {
        if (A.state !== "running") apri();
        if (manca) (manca = false), vuole && musica(vuole, tetto, atto);
      }
      fermo = false;
      clearTimeout(cane);
      const io = A,
        t = A.currentTime;
      cane = setTimeout(() => {
        if (A !== io || chiuso || zitto() || document.hidden) return;
        fermo = A.currentTime === t;
        fermo || (rifatto = 0);
      }, 900);
    },
    /* mentre si registra l'orologio dell'audio non si ferma mai, se no il video va fuori tempo: si abbassa e basta */
    zitti: () => {
      sessione("auto");
      A && (NA ? va(US.gain, 0, 0.05) : A.suspend());
    },
    /* la traccia audio per il video: solo il gioco, niente altro di quello che suona sul computer */
    /* v 0 fuori dall'acqua, 1 in fondo */
    sotto: v => A && AC && va(AC.frequency, v > 0 ? 9000 * Math.pow(0.045, Math.min(1, v)) : 20000, 1),
    nastro: si => {
      if (si) {
        NA = true;
        if (!apri() || !A.createMediaStreamDestination) return (NA = null);
        US.gain.value = zitto() ? 0 : 1;
        NA = A.createMediaStreamDestination();
        FR.connect(NA);
        return NA.stream.getAudioTracks()[0];
      }
      if (!NA) return;
      if (NA !== true) FR.disconnect(NA);
      NA = null;
      va(US.gain, 1, 0.01);
      if (zitto() || chiuso || document.hidden) A.suspend();
    },
    accendi: () => {
      if (A) va(US.gain, 1, 0.05);
      apri() && !ora && vuole && musica(vuole, tetto, atto);
    },
    chiudi: () => {
      chiuso = true;
      giro++;
      sessione("auto");
      if (!A) return;
      ferma(0.02);
      vuole = "";
      setTimeout(() => chiuso && A.suspend(), 60);
    },
    musica,
    /* di quanti ms si è lontani dal quarto più vicino, come lo sente chi gioca (le cuffie senza fili arrivano dopo). null = niente musica */
    battito: () => {
      if (griglia() === null) return null;
      const Q = SED * 4000,
        d = (A.currentTime - (A.outputLatency || 0) - ora.T) * 1000;
      return d - Math.round(d / Q) * Q;
    },
    /* il turbo: stessa canzone e stessa nota, ma cassa su ogni quarto e piatti su ogni sedicesimo. Il giro non si accelera, se no salirebbe anche l'intonazione */
    corre: si => {
      clearInterval(corsaT);
      if (!si || !A) return ora && ora.n === "lotta" && strati(1, 0.9, 0.6);
      let k = null;
      corsaT = setInterval(() => {
        if (chiuso || !gara() || griglia() === null) return;
        strati(1, 1, 1);
        const t = A.currentTime - ora.T;
        k = Math.max(k ?? 0, Math.ceil(t / SED));
        for (; k * SED < t + 0.3; k++) {
          dai("piatto", k % 2 ? 0.5 : 0.8, 1, k * SED - t);
          k % 4 || dai("cassa", 0.8, 1, k * SED - t);
        }
      }, 100);
    },
    /* d > 0 hai giocato bene, < 0 no. La melodia cresce o si spoglia */
    bene: d => (bravo = Math.max(0, Math.min(6, bravo + d))),
    /* comincia un turno: chi gioca bene va avanti con la frase, gli altri ripartono da capo */
    capo: () => (passo = bravo < 2 ? 0 : Math.ceil(passo / 4) * 4),
    calmo: () => ora && ora.n === "lotta" && strati(1, 0.75, 0),
    /* quando suona il pezzo di un artista la musica del gioco si fa da parte */
    abbassa: si => {
      abb = si ? 0 : 1;
      if (A) va(MU.gain, 0.62 * abb, 0.6), va(SF.gain, si ? 0.4 : 0.85, 0.4);
    },
    /* per un momento si sente come da sotto l'acqua */
    ovatta: ms => {
      if (!A || !ora) return;
      va(FI.frequency, 420, 0.06);
      setTimeout(() => A && va(FI.frequency, tetto, 0.12), ms);
    },
    stato: () => ({ A, ora, vuole, vol: MU && MU.gain.value }),
    griglia,
    /* da quanto suona il brano, in ms: chi si muove a tempo parte da qui */
    fase: () => (griglia() === null ? null : (A.currentTime - ora.T) * 1000),
    /* da solo, un suono cade sul sedicesimo dopo (se la riga è passata da un soffio, subito) */
    fai: (n, ...a) => {
      const g = n === "vinta" || n === "persa" ? null : griglia();
      suona(g === null || g > SED * 1000 - 24 ? 0 : g, n, a);
    },
    /* fra ms esatti: lo decide chi muove la scena, così il colpo si vede e si sente insieme */
    tra: (ms, n, ...a) => suona(ms, n, a)
  };
};
