/* L'AUDIO DI DROP THE SILENCE (Luca, 1 gen 2027: "ispirata a Isaac, sul livello stile DROP, a livello di audio"). Musica e suoni sono originali: li compone e li suona un programma nostro (musica.py e suoni.py), nessun campione e nessuna melodia di altri.
   LA MUSICA GIOCA: ogni brano è a strati che girano insieme. In battaglia c'è un carillon stanco col basso; con la prima carta entra la batteria, chi incatena carte fa entrare il coro. Quando il Silenzio ti colpisce la musica si ovatta. Il boss parte solo col cuore, e quando si toglie la calma arriva tutto.
   DRPSU(zitto): zitto() = l'utente ha spento i suoni. Si carica solo il brano che serve; il primo tocco sblocca l'audio */
window.DRPSU = zitto => {
  const CASA = "gioco/audio/",
    VV = n => (/^(tocchi|amore|vinta|persa)/.test(n) ? "?v=2" : "?v=1"),
    PAD = 0.4,
    /* dove sta ogni suono dentro a suoni.mp3: [inizio, durata] */
    DOVE = {"colpo0":[0.1,0.55],"colpo1":[0.8,0.55],"colpo2":[1.5,0.55],"ahi0":[2.2,0.34],"ahi1":[2.69,0.34],"ahi2":[3.18,0.34],"subito":[3.67,0.55],"crollo":[4.37,1.25],"scudo":[5.77,0.7],"parato":[6.62,0.4],"colata":[7.17,0.8],"male":[8.12,0.7],"su":[8.97,0.7],"pesca":[9.8199,0.12],"meta":[10.3599,2.2],"premio":[12.7099,1.5]},
    /* i tocchi e le carte (Luca, 1 gen 2027: "più strong come tipologia di sound, più aggressive", non più alti): chitarra distorta, 808, charleston trap. Li suona tocchi.py, stanno in tocchi.mp3 e si sentono forte quanto quelli di prima */
    TOC = {"tasto":[0.1,0.15],"presa0":[0.4,0.26],"presa1":[0.81,0.26],"presa2":[1.22,0.26],"mira":[1.63,0.24],"via":[2.02,0.6],"fine":[2.77,0.8],"no":[3.72,0.24],"batte":[4.11,0.9],"spezza":[5.16,1.1],"gold0":[6.41,0.7],"gold1":[7.26,0.7],"trap0":[8.11,0.7],"trap1":[8.9599,0.7],"punk0":[9.8099,0.7],"punk1":[10.6599,0.7],"lava0":[11.5099,0.7],"lava1":[12.3598,0.7],"cur0":[13.2098,0.7],"cur1":[14.0598,0.7],"leg0":[14.9098,0.7],"leg1":[15.7598,0.7]},
    /* brano: strati, durata del giro, volume di partenza di ogni strato */
    BRANI = {
      mappa: [["mappa"], 32, [1]],
      lotta: [["lotta-a", "lotta-b", "lotta-c"], 16, [1, 0, 0]],
      boss: [["boss-a", "boss-b", "boss-c"], 16, [1, 0, 0]]
    },
    /* il tema di chitarra dei due innamorati (giocoamore.js), sopra a ogni brano: cambia con l'atto. Lo scrive amore.py */
    AMORE = { mappa: () => ["amore-m"], lotta: a => ["amore-" + (a || 1)], boss: () => ["amore-4", "amore-5"] },
    BAR = 240 / 140,
    NOTE = [220, 261.63, 293.66, 329.63, 392, 440, 523.25, 587.33, 659.26, 783.99, 880];
  let A = null,
    US, // l'uscita di tutto
    NA = null, // mentre si registra il video (giocovideo.js) esce anche da qui
    MU, // volume della musica
    FI, // il filtro che la ovatta
    AC, // quello dell'acqua
    SF, // volume dei suoni
    ora = null, // {n, g: [volumi], s: [sorgenti]}
    vuole = "",
    giro = 0,
    abb = 1,
    fra = 0, // secondi: i suoni chiesti in questo momento partono allora, non subito
    chiuso = true;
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
        k.connect(US).connect(A.destination);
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
      const T = A.currentTime + t + fra;
      prendi(TOC[n] ? "tocchi" : "suoni").then(b => {
        /* arrivato tardi (prima volta, rete lenta): meglio niente che fuori tempo */
        if (A.currentTime > T + 0.25) return;
        const s = A.createBufferSource(),
          g = A.createGain();
        s.buffer = b;
        s.playbackRate.value = r;
        g.gain.value = v;
        s.connect(g).connect(SF);
        s.start(Math.max(T, A.currentTime), d[0], d[1]);
      }, () => {});
    },
    vario = (q = 0.07) => 1 + (Math.random() - 0.5) * 2 * q,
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
      tocco: () => dai("tasto", 0.8, vario(0.03)),
      /* la carta presa in mano: la corda sale con il suo posto nel ventaglio */
      presa: (i = 0) => dai("presa" + (i % 3), 0.8),
      mira: () => dai("mira", 0.8),
      via: () => dai("via", 0.8),
      fine: () => dai("fine", 0.85),
      no: () => dai("no", 0.8),
      batte: () => dai("batte", 0.9),
      spezza: () => dai("spezza", 0.9),
      pesca: n => {
        for (let i = 0; i < Math.min(n || 1, 5); i++) dai("pesca", 1, 0.9 + i * 0.07, (i * SED) / 2);
      },
      /* ogni carta è la nota dopo: chi le incatena suona una frase, sopra agli accordi della musica */
      carta: (k, n = 0) => {
        const f = NOTE[Math.min(n, NOTE.length - 1)],
          o = f > 430 ? 1 : 0;
        dai((TOC[k + "0"] ? k : "gold") + o, 0.9, f / (o ? 440 : 220));
        if (ora && ora.n === "lotta") strati(1, 0.9, Math.min(1, Math.max(0, n - 1) * 0.5));
        else if (ora && ora.n === "boss" && !ora.furia) strati(1, 0.55, 0);
      },
      colpo: n => {
        const i = n > 13 ? 2 : n > 6 ? 1 : 0;
        dai("colpo" + i, 0.7 + i * 0.15, vario());
        if (n > 4) dai("ahi" + Math.floor(Math.random() * 3), 0.55 + i * 0.15, vario(0.12), 0.04);
      },
      subito: n => {
        dai("subito", Math.min(1, 0.6 + n * 0.03), vario(0.05));
        ovatta(n > 8 ? 260 : 700, n > 8 ? 1.6 : 0.8);
      },
      parato: () => dai("parato", 0.8, vario()),
      scudo: () => dai("scudo", 0.8, vario(0.03)),
      colata: () => dai("colata", 0.9, vario()),
      su: () => dai("su"),
      male: () => dai("male", 0.9, vario(0.04)),
      giu: () => dai("crollo", 1, vario()),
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
      }, () => {});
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
      if (!A || A.state === "running" || chiuso) return;
      apri();
    },
    /* mentre si registra l'orologio dell'audio non si ferma mai, se no il video va fuori tempo: si abbassa e basta */
    zitti: () => A && (NA ? va(US.gain, 0, 0.05) : A.suspend()),
    /* la traccia audio per il video: solo il gioco, niente altro di quello che suona sul computer */
    /* v 0 fuori dall'acqua, 1 in fondo */
    sotto: v => A && AC && va(AC.frequency, v > 0 ? 9000 * Math.pow(0.045, Math.min(1, v)) : 20000, 1),
    nastro: si => {
      if (si) {
        NA = true;
        if (!apri() || !A.createMediaStreamDestination) return (NA = null);
        US.gain.value = zitto() ? 0 : 1;
        NA = A.createMediaStreamDestination();
        US.connect(NA);
        return NA.stream.getAudioTracks()[0];
      }
      if (!NA) return;
      if (NA !== true) US.disconnect(NA);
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
      if (!A) return;
      ferma(0.02);
      vuole = "";
      setTimeout(() => chiuso && A.suspend(), 60);
    },
    musica,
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
