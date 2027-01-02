/* SKATE DROP, IL GIOCO DEGLI SKATER (Luca, 1 gen 2027: "mi crei vicino a drop lava e drop punk un piccolo videogioco in JavaScript 2D di skater... se vinci una sfida stupidissima riesci a vincere le carte", "lo skater romano al Colosseo", "mantieni la aesthetic di DRP").
   Tre posti inventati da posti veri: una piazza come Medaglie d'Oro a Napoli, uno skate park come Le Gobbe a Modena, il Colosseo. Si sceglie lo skater, si arriva in fondo con la goccia piena, si droppa una carta del suo genere.
   UNA CARTA A OGNI VITTORIA (Luca, 2 gen 2027: "ogni partita singola vinci una carta"), anche rigiocando un livello. La carta passa da DRPGIO.premi / prendi come quella di Drop the silence: sta solo nell'album di chi la vince.
   Le regole sono in skategiro.js, i personaggi in skatetizi.js, le immagini in skate/ (le fa /mnt/project-files/jerks/skate/). app.js scarica tutto solo quando si apre #skate */
(() => {
  const R = window.DRPSKR,
    T = window.DRPTIZI,
    D = window.DRPGIO,
    IMG = window.DRPSKIMG || (f => "skate/" + f + "?v=14"),
    /* I NOMI (Luca, 2 gen 2027): Riky è di Napoli, Gaia di Pavia, Gab di Roma, Emilio di Bologna. m = di che DROP sono le sue carte */
    LU = {
      napoli: { n: "Riky", m: "lava", k: "#2aa9f5", sc: "#0b3c63", terra: ["#1c2634", "#0b1018"], filo: "#9fdcff", dice: "Uè, guagliò!", cose: ["scooter", "coni"] },
      modena: { n: "Gaia", m: "punk", k: "#ff4f9a", sc: "#5c1235", terra: ["#3a3442", "#15121b"], filo: "#ffc2dc", dice: "Ma va' là!", cose: ["bidone", "gomme"] },
      roma: { n: "Gab", m: "mundi", k: "#e0223f", sc: "#4d0b17", tx: "#ffcb2e", terra: ["#35262a", "#140c0f"], filo: "#ffd977", dice: "Aò, 'ndo corri?", cose: ["rocchio", "scooter"] },
      /* il primo da sbloccare: è di chi platina la sua città (citta). suona = il pezzo che usa finché non ha il suo */
      bologna: { n: "Emilio", m: "trap", k: "#9a6cff", sc: "#2a1560", terra: ["#332c3e", "#120f18"], filo: "#d9c6ff", dice: "Sócc'mel!", cose: ["bidone", "gomme"], citta: "bologna", suona: "modena", pronto: 1 },
      genova: { n: "Max", m: "gold", k: "#ff7a2e", sc: "#5a2208", terra: ["#22303a", "#0b1218"], filo: "#ffd0a8", dice: "Belin!", cose: ["cassette", "bitta"], citta: "genova", suona: "napoli", pronto: 1 }
    },
    ORD = ["napoli", "modena", "roma", "bologna", "genova"],
    /* PRIMA LO SKATER, POI L'AMBIENTE (Luca: "scegli prima lo skater e poi dopo scegli l'ambiente dove farlo skateare"). Carta, colore e musica sono dello skater; strada, casa e vecchietto del posto.
       Bologna si apre platinando le altre tre, e platinata dà il suo skater: fino ad allora è un'ombra.
       UNA CITTÀ AL MESE: dal = "AAAA-MM-GG", prima di quel giorno non si vede proprio. Una riga entra qui solo coi suoi disegni già nel repo */
    POSTI = {
      roma: { n: "Roma", zone: 3, s: "Salite e discese", k: "#e0223f", terra: ["#35262a", "#140c0f"], filo: "#ffd977", dice: "Aò, 'ndo corri?", cose: ["roma-rocchio", "roma-scooter"], casa: "roma" },
      napoli: { n: "Napoli", s: "Salite e discese", zone: 3, k: "#2aa9f5", terra: ["#1c2634", "#0b1018"], filo: "#9fdcff", dice: "Uè, guagliò!", cose: ["napoli-scooter", "napoli-coni"], casa: "napoli" },
      pavia: { n: "Pavia", zone: 3, s: "Tutta piatta, durissima", k: "#ff4f9a", terra: ["#3a2f3c", "#15101a"], filo: "#ffc2dc", dice: "Va' pian, neh!", cose: ["modena-bidone", "modena-gomme"], casa: "modena" },
      bologna: { n: "Bologna", zone: 3, s: "Sotto i portici", chiusa: "Platina Napoli, Roma e Pavia", k: "#9a6cff", terra: ["#332c3e", "#120f18"], filo: "#d9c6ff", dice: "Va' pian, cinno!", cose: ["modena-bidone", "modena-gomme"], casa: "bologna", chiuso: 1 },
      genova: { n: "Genova", zone: 3, s: "Su e giù per i vicoli", chiusa: "Platina Napoli, Roma e Pavia", k: "#ff7a2e", terra: ["#22303a", "#0b1218"], filo: "#ffd0a8", dice: "Belin, piano!", cose: ["genova-cassette", "genova-bitta"], casa: "genova", chiuso: 1 },
      /* IL LIVELLO FINALE (Luca, 2 gen 2027: "da dove la pioggia ha cominciato a cadere"): nessuno skater suo, si apre con le altre quattro di prima platinate (Genova non serve) */
      milano: { n: "Milano", zone: 3, s: "Dove ha iniziato a piovere", chiusa: "Platina Napoli, Roma, Pavia e Bologna", k: "#f2c14e", terra: ["#26304a", "#0c101c"], filo: "#ffe2a0", dice: "Fatturato!", cose: ["milano-valigie", "milano-monopattino"], casa: "milano", chiuso: 1, prima: ["napoli", "roma", "pavia", "bologna"] }
    },
    SKILLN = { napoli: "Con lo scatto spacca tutto", modena: "Salta due volte", roma: "Corre di più e plana", bologna: "Tunnel e cavi sempre aperti", genova: "La combo dura il doppio" },
    incastro = (l, q) => ({ ...LU[l], terra: POSTI[q].terra, filo: POSTI[q].filo, dice: POSTI[q].dice }),
    FUGA = 3.7, // quanto dura la fuga all'inizio
    GRIDO = 0.95, // quando gridano "Piove!"
    /* LA STORIA (Luca, 2 gen 2027: "dammene molta di più", poi "la goccia è semplicemente un allarme per tornare a casa", "fai che piove comunque"): piove, a mezzanotte lo skate è vietato, lo skater dipinge la goccia sul divieto, è l'allarme, e arrivano le guardie.
       La prima corsa di ogni skater; poi resta solo la fuga. Un tocco la salta */
    STORIA = { foglio: 1.9, scende: 3.95, dipinge: 5.3, accende: 7.7, alza: 8.3, torcia: 10.1, fine: 11.5 },
    DICE = { napoli: "Lui fermo non ci sa stare.", modena: "Lei i divieti non li legge.", roma: "Lui ai divieti ci ride sopra.", bologna: "Lui passa sempre da sotto.", genova: "Lui ai divieti fa l'occhiolino." },
    viste = new Set(),
    usciti = new Set(), // gli acquedotti già passati: dopo una sconfitta in città non si rifanno
    MOSSA = { napoli: "gira", modena: "presa", roma: "capriola", bologna: "gira", genova: "presa" },
    piano = matchMedia("(prefers-reduced-motion: reduce)"),
    raf = f => requestAnimationFrame(f),
    clamp = (x, a, b) => Math.max(a, Math.min(b, x)),
    liscio = x => x * x * (3 - 2 * x);
  let el, cv, g, W, H, K, DP, scena, giro, ult, foto = {}, strati = {}, vivo = false, muto = localStorage.getItem("jerks-skz") === "1", ultimo = "", dove = "";
  /* I LIVELLI VINTI (Luca, 2 gen 2027): ogni vittoria apre il prossimo, finiti tutti la città è platinata. Restano SEMPRE sul telefono, con o senza account, e chi entra se li porta dietro. Prima, senza account, stavano solo nella scheda aperta: chi la chiudeva o ne apriva un'altra ripartiva dal primo ("mi fa rigiocare sempre il primo") */
  const STANZA = {}; // ogni skater ha la sua (Luca)
  const TAPPE = "jerks-skt",
    STRADE = "jerks-sksv",
    diScheda = k => {
      try {
        return JSON.parse(sessionStorage.getItem(k)) || {};
      } catch (_) {
        return {};
      }
    },
    /* quello che era rimasto nella scheda passa nel telefono: di ogni città vale il livello più alto, con la sua strada */
    tappe = () => {
      const G = D.leggi(),
        m = diScheda(TAPPE);
      if (!Object.keys(m).length) return G.sk || {};
      const sk = { ...G.sk },
        sv = { ...G.sv },
        v = diScheda(STRADE);
      for (const q in m) if ((+m[q] || 0) > (+sk[q] || 0)) (sk[q] = +m[q]), v[q] && (sv[q] = v[q]);
      D.salva({ ...G, t: Date.now(), sk, sv });
      try {
        sessionStorage.removeItem(TAPPE);
        sessionStorage.removeItem(STRADE);
      } catch (_) {}
      return D.leggi().sk || {};
    },
    /* le strade prese sulla mappa: {città: "021-..."} */
    strade = () => (tappe(), D.leggi().sv || {}),
    avanza = (q, n, c) => {
      const m = { ...tappe() },
        f = m[q] || 0;
      if (f >= n) return;
      m[q] = n;
      const sv = { ...strade(), [q]: (R.segue(f, strade()[q]) + (c === undefined ? "-" : c)).padStart(n, "-") };
      D.salva({ ...D.leggi(), t: Date.now(), sk: m, sv });
    },
    prova = q => Math.min(R.PROVE, (tappe()[q] || 0) + 1),
    platino = q => (tappe()[q] || 0) >= R.PROVE,
    oggi = () => {
      const d = new Date();
      return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(x => String(x).padStart(2, "0")).join("-");
    },
    /* le città che si vedono: Roma segue DROP MUNDI, quelle nuove arrivano nel loro giorno */
    citta = () => Object.keys(POSTI).filter(q => (q !== "roma" || D.mundi()) && (!POSTI[q].dal || oggi() >= POSTI[q].dal)),
    /* una città chiusa si apre con le tre di base platinate */
    aperta = q => !POSTI[q].chiuso || (D.prova && D.prova()) || (POSTI[q].prima || ["napoli", "roma", "pavia"]).every(platino),
    GOC = "M12 1.5C13.6 6.6 20 10.6 20 16a8 8 0 0 1-16 0C4 10.6 10.4 6.6 12 1.5z",
    gocce7 = (q, ora, va) => `<i class="sk-g7${platino(q) ? " pl" : ""}" aria-label="${tappe()[q] || 0} livelli su ${R.PROVE}">${Array.from({ length: R.PROVE }, (_, i) => `<svg viewBox="0 0 24 25.5" class="${i + 1 === va ? "si va" : i < (tappe()[q] || 0) ? "si" : i + 1 === ora ? "ora" : ""}"><path d="${GOC}"/></svg>`).join("")}</i>`,
    /* LA LUCE CAMBIA a ogni livello: m = la luce che filtra, s = quella che si alza dall'orizzonte. Le zone 2 e 3 hanno già la loro nel disegno */
    TINTE = [[], ["#9db8ff", "#06122e"], ["#c79cff", "#1a0a33"], ["#86e6cf", "#04241f"], ["#ff9fb0", "#300a1a"], ["#93aee6", "#1b2f5c"], ["#ffc08a", "#3a1a0a"], ["#8fd0ff", "#062a3a"], ["#e0a0ff", "#2a0a3a"], ["#ffd0a8", "#7a3a3a"]],
    /* TRE ZONE PER CITTÀ (Luca: "non farle sembrare monotone"): livelli 1-3, 4-6, 7-10. POSTI[q].zone = quante ne sono disegnate */
    zona = (q, n) => Math.min(POSTI[q].zone || 1, n < 4 ? 1 : n < 7 ? 2 : 3),
    /* la carta lungo la strada, una sola volta per ogni prova dalla quinta in su */
    CARTE = ["gold", "punk", "trap", "lava"],
    biglT = (q, n) => "sk-" + q + "-" + n,
    trovabile = (q, n) => n >= 5 && !(D.leggi().c || []).some(x => x[0] === biglT(q, n));
  /* chi si può scegliere: Roma segue DROP MUNDI: senza i suoi artisti non c'è */
  const migliaia = n => String(n).replace(/\B(?=(\d{3})+$)/g, ".");
  const chi = () => ORD.filter(l => (l !== "roma" || D.mundi()) && (!LU[l].citta || (LU[l].pronto && (platino(LU[l].citta) || (D.prova && D.prova())))));
  /* il biglietto della carta: la prima vittoria di ogni livello ha il suo, chi rigioca ne ha uno con l'ora ("k."), corto perché nell'account lo spazio è contato. Quelle con "k." non contano in Gold Top (account.js): rigiocare il livello 1 cento volte non fa salire */
  const biglV = (q, n) => ((D.leggi().c || []).some(x => x[0] === "sk1-" + q + "-" + n) ? "k." + Date.now().toString(36) : "sk1-" + q + "-" + n),
    /* le carte che si possono vincere lì: solo quelle che non ha */
    premi = l => {
      if (l !== "roma") return D.premi(LU[l].m);
      return ["gold", "trap", "punk"].flatMap(k => D.premi(k)).filter(c => D.mundi(c.a));
    },
    /* finite quelle del suo genere si pesca tra tutte: resta senza solo chi le ha già tutte */
    /* ogni tanto esce un doppione di una che ha già (dp: 1), di più quando l'album si riempie: lo decide DRPGIO.pesca in app.js */
    pesca = (l, no) => {
      const via = L => L.filter(x => !no || x.a !== no.a),
        A = via(premi(l)),
        ok = x => (!no || x.a !== no.a) && (!A.length || l !== "roma" || D.mundi(x.a));
      /* l'app era già aperta da prima dei doppioni: si pesca alla vecchia maniera */
      if (!D.pesca) return (L => (L.length ? L[Math.floor(Math.random() * L.length)] : null))(A.length ? A : via(CARTE.flatMap(k => D.premi(k))));
      return D.pesca(A.length ? A : via(CARTE.flatMap(k => D.premi(k))), !A.length ? CARTE : l === "roma" ? ["gold", "trap", "punk"] : [LU[l].m], ok);
    };

  /* ---------- musica e suoni (Luca, 1 gen 2027: "la stessa tipologia di suoni di Drop the silence, però più ritmato") ----------
     Pop punk veloce, tutto nostro: lo scrive e lo suona jerks/skate/audio/skate.py con gli strumenti di Drop the silence. Ogni posto ha il suo pezzo in tre strati: a batteria e basso, b chitarre, c riff e canto.
     PIÙ LA GOCCIA SI RIEMPIE, PIÙ LA MUSICA È PIENA: chi cade perde gli strati e la sente ovattata. Salti, atterraggi e gocce sono note dell'accordo che sta suonando (BRANI: battiti, durata del giro, le tre note di ogni battuta) */
  const BRANI = {"napoli":[168,22.8571,[[4,8,11],[9,1,4],[1,4,8],[11,3,6],[4,8,11],[9,1,4],[6,9,1],[11,3,6],[9,1,4],[4,8,11],[11,3,6],[1,4,8],[9,1,4],[4,8,11],[6,9,1],[11,3,6]]],"modena":[180,21.3333,[[1,4,8],[1,4,8],[9,1,4],[11,3,6],[1,4,8],[4,8,11],[9,1,4],[8,11,3],[1,4,8],[9,1,4],[4,8,11],[11,3,6],[1,4,8],[9,1,4],[6,9,1],[8,11,3]]],"roma":[174,22.069,[[4,8,11],[11,3,6],[1,4,8],[9,1,4],[4,8,11],[11,3,6],[9,1,4],[11,3,6],[4,8,11],[8,11,3],[9,1,4],[11,3,6],[1,4,8],[8,11,3],[9,1,4],[11,3,6]]]},
    DOVE = {"salto":[0.1,0.3],"terra":[0.55,0.42],"sale":[1.12,0.5],"gira":[1.77,0.5],"goccia":[2.42,0.8],"piena":[3.37,1.1],"cade":[4.62,1.0],"volo":[5.77,1.1],"vinta":[7.02,3.6],"persa":[10.77,1.5],"tasto":[12.42,0.15],"striscia":[12.72,0.9],"presa":[13.77,0.6],"capriola":[14.52,0.7],"lattina":[15.37,0.6],"turbo":[16.12,1.5],"vecchio":[17.77,0.9],"sirena":[18.82,2.5],"porta":[21.47,1.3],"birra":[22.92,1.1]},
    SUV = "?v=3";
  const pezzo = l => LU[l].suona || l;
  let A, US, MU, FI, SF, str, strS, strN = 0, ora = null, cane = 0;
  const memoS = new Map(),
    prendiS = n => {
      if (!memoS.has(n))
        memoS.set(
          n,
          (window.DRPSKAUD ? window.DRPSKAUD(n) : fetch("skate/audio/" + n + ".mp3" + SUV).then(r => (r.ok ? r.arrayBuffer() : Promise.reject(Error(n)))))
            .then(b => new Promise((si, no) => A.decodeAudioData(b, si, no)))
            .catch(e => {
              memoS.delete(n);
              throw e;
            })
        );
      return memoS.get(n);
    };
  let SUO = null; // i suoni brevi, pronti
  const sessione = t => {
    /* iPhone: così si sente anche con la levetta del silenzioso giù, come i videoclip dell'app */
    try {
      if (navigator.audioSession) navigator.audioSession.type = t;
    } catch (_) {}
  };
  const suoni = () => {
    if (muto || !vivo) return;
    sessione("playback");
    if (!A) {
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C) return;
      A = new C();
      const k = A.createDynamicsCompressor();
      k.threshold.value = -12;
      k.ratio.value = 4;
      k.attack.value = 0.004;
      k.release.value = 0.16;
      US = A.createGain();
      /* nei momenti pieni l'uscita passava il massimo (misurato 1,6) e il telefono tagliava le onde, cioè aggiungeva note storte: un freno in fondo la tiene sotto, forte quanto prima */
      US.gain.value = 0.66;
      const fr = A.createDynamicsCompressor();
      fr.threshold.value = -5;
      fr.knee.value = 3;
      fr.ratio.value = 20;
      fr.attack.value = 0.001;
      fr.release.value = 0.09;
      k.connect(US).connect(fr).connect(A.destination);
      MU = A.createGain();
      MU.gain.value = 0.8;
      FI = A.createBiquadFilter();
      FI.type = "lowpass";
      FI.frequency.value = 19000;
      FI.connect(MU).connect(k);
      SF = A.createGain();
      SF.gain.value = 0.9;
      SF.connect(k);
      prendiS("suoni").then(b => {
        SUO = b;
        /* la ringhiera: gira sempre, muta finché non ci si sale */
        const s = A.createBufferSource();
        str = A.createGain();
        str.gain.value = 0;
        s.buffer = b;
        s.loop = true;
        s.loopStart = DOVE.striscia[0] + 0.05;
        s.loopEnd = DOVE.striscia[0] + DOVE.striscia[1] - 0.05;
        s.connect(str).connect(SF);
        s.start(0, s.loopStart);
        strS = s;
        strN = 0;
      }, () => 0);
    }
    if (A.state !== "running") A.resume().catch(() => {});
    /* dopo una telefonata o un video l'iPhone può dire che l'audio va mentre è fermo: se l'orologio non si muove si rifà da capo */
    const a0 = A,
      t0 = A.currentTime;
    clearTimeout(cane);
    cane = setTimeout(() => {
      if (A !== a0 || !vivo || muto || document.hidden || A.currentTime > t0) return;
      const l = scena && scena.k === "corsa" && scena.l;
      A.close && A.close().catch(() => {});
      A = ora = SUO = str = strS = null;
      memoS.clear();
      suoni();
      l && musica(l);
    }, 900);
  };
  const va = (p, v, t) => p.setTargetAtTime(v, A.currentTime, Math.max(0.005, t / 3));
  const musica = async l => {
    const chi = (musica.n = (musica.n || 0) + 1);
    if (!A) return;
    if (ora) {
      const o = ora;
      ora = null;
      o.g.forEach(g => va(g.gain, 0, 0.14));
      o.s.forEach(s => {
        try {
          s.stop(A.currentTime + 0.4);
        } catch (_) {}
      });
    }
    if (!l || muto) return;
    const B = await Promise.all(["a", "b", "c"].map(s => prendiS(pezzo(l) + "-" + s))).catch(() => 0);
    if (!B || chi !== musica.n || !vivo || !scena || scena.k !== "corsa") return;
    const T = A.currentTime + 0.06,
      o = { l, T, g: [], s: [], liv: -1 };
    B.forEach((b, i) => {
      const s = A.createBufferSource(),
        g = A.createGain();
      s.buffer = b;
      s.loop = true;
      /* il file ha 0,4 secondi di se stesso prima e dopo: il giro non ha giunture */
      s.loopStart = 0.4;
      s.loopEnd = 0.4 + BRANI[pezzo(l)][1];
      g.gain.value = i ? 0 : 1;
      s.connect(g).connect(FI);
      s.start(T, 0.4);
      o.g.push(g);
      o.s.push(s);
    });
    FI.frequency.cancelScheduledValues(0);
    /* durante la fuga la musica è ovattata: si apre quando tocca a te */
    FI.frequency.value = scena.tf < FUGA ? 480 : 19000;
    MU.gain.value = scena.film ? 0.45 : scena.st < STORIA.accende ? 0 : 0.8;
    ora = o;
  };
  /* quanta musica: da 0 a 2, con quanto è piena la goccia. Col turbo si apre tutta */
  const livello = (f, giu, forte) => {
    if (!ora) return;
    if (!!forte !== !!ora.forte) (ora.forte = !!forte), va(MU.gain, forte ? 1 : 0.8, 0.3);
    const n = forte ? 2 : giu ? 0 : f >= 0.5 ? 2 : f >= 0.1 ? 1 : 0;
    if (n === ora.liv && giu === ora.giu) return;
    ora.liv = n;
    ora.giu = giu;
    ora.g.forEach((g, i) => va(g.gain, i <= n ? 1 : 0, n < i ? 0.12 : 0.5));
    va(FI.frequency, giu ? 480 : 19000, giu ? 0.06 : 0.5);
  };
  /* l'accordo che suona fra d secondi, e la prossima riga di sedicesimi */
  const accordo = (l, t) => BRANI[pezzo(l)][2][Math.floor(((t % BRANI[pezzo(l)][1]) + BRANI[pezzo(l)][1]) % BRANI[pezzo(l)][1] / (240 / BRANI[pezzo(l)][0]))] || [4, 8, 11],
    /* SI SENTE SOTTO AL DITO (Luca, 2 gen 2027: "appagante a livello tattile"): ogni cosa ha il suo colpo, dove il telefono lo permette */
    VIBRA = { salto: 9, terra: 14, goccia: 6, sale: 8, striscia: 10, pozza: [12, 20, 12], cade: [80, 25, 130], volo: [10, 30, 18], piena: [20, 40, 20, 40, 50], tasto: 7, vinta: [20, 50, 20, 50, 70] },
    /* dove navigator.vibrate non c'è (iPhone) si prova una raffica di colpetti dell'interruttore di sistema: su alcune versioni parte anche senza dito, sulle altre non succede niente e resta il colpo del tocco vero */
    INT = (() => {
      if (navigator.vibrate || !("switch" in HTMLInputElement.prototype)) return null;
      const e = document.createElement("label"),
        i = document.createElement("input");
      i.type = "checkbox";
      i.setAttribute("switch", "");
      i.tabIndex = -1;
      e.setAttribute("aria-hidden", "true");
      e.style.cssText = "position:fixed;left:-99px;top:0;opacity:0;pointer-events:none";
      e.append(i);
      e.addEventListener("click", v => v.stopPropagation());
      return e;
    })(),
    raffica = [],
    batti = p => {
      if (navigator.vibrate) return navigator.vibrate(p);
      if (!INT) return;
      INT.isConnected || document.body.append(INT);
      raffica.forEach(clearTimeout);
      raffica.length = 0;
      let t = 0;
      [].concat(p).forEach((n, k) => {
        if (k % 2 === 0) for (let i = 0; i < Math.max(1, Math.round(n / 26)); i++) raffica.push(setTimeout(() => INT.click(), t + i * 26));
        t += n;
      });
    },
    /* LA CADUTA SI SENTE IN MANO (Luca, 2 gen 2027: "deve essere una bella vibrazione", "quando cadi"): un rombo nelle note che fanno tremare la cassa del telefono */
    botto = () => {
      if (!A || muto) return;
      const t = A.currentTime,
        v = A.createGain(),
        d = A.createWaveShaper(),
        /* il rombo finisce sulla fondamentale dell'accordo */
        fo = 440 * 2 ** ((((((ora ? accordo(ora.l, t - ora.T + 0.06)[0] : 4) - 8 + 12) % 12) + 32) - 69) / 12);
      d.curve = Float32Array.from({ length: 257 }, (_, i) => Math.tanh(((i - 128) / 128) * 3));
      v.gain.setValueAtTime(0.0001, t);
      v.gain.exponentialRampToValueAtTime(0.62, t + 0.006);
      v.gain.setValueAtTime(0.62, t + 0.07);
      v.gain.exponentialRampToValueAtTime(0.0001, t + 0.42);
      for (const [a, b, k] of [[fo * 4, fo * 2, 0.8], [fo * 2, fo, 0.7]]) {
        const o = A.createOscillator(),
          q = A.createGain();
        o.type = "triangle";
        o.frequency.setValueAtTime(a, t);
        o.frequency.exponentialRampToValueAtTime(b, t + 0.3);
        q.gain.value = k;
        o.connect(q).connect(d);
        o.start(t);
        o.stop(t + 0.44);
      }
      d.connect(v).connect(US);
      /* lo schiocco della tavola, secco, un attimo prima del rombo */
      const N = Math.round(A.sampleRate * 0.07),
        b = A.createBuffer(1, N, A.sampleRate),
        w = b.getChannelData(0),
        c = A.createBufferSource(),
        f = A.createBiquadFilter(),
        h = A.createGain();
      for (let i = 0; i < N; i++) w[i] = (Math.random() * 2 - 1) * (1 - i / N) ** 3;
      c.buffer = b;
      f.type = "bandpass";
      f.frequency.value = 900;
      f.Q.value = 0.7;
      h.gain.value = 0.9;
      c.connect(f).connect(h).connect(US);
      c.start(t);
    },
    /* LA BOTTA (Luca vuole sentire la caduta, e su iPhone un sito non può far vibrare): il fotogramma si ferma un decimo di secondo, lo schermo trema, la cassa rimbomba. k = quanto forte */
    botta = (Z, k = 1) => {
      botto();
      if (piano.matches) return;
      Z.botta = { t: 0, k };
      cv.animate &&
        cv.animate(
          [0, 1, -0.9, 0.7, -0.5, 0.3, -0.15, 0].map((v, i) => ({ transform: i && i < 7 ? `translate(${(v * 8 * k).toFixed(1)}px, ${(Math.abs(v) * (i % 2 ? 11 : -7) * k).toFixed(1)}px) rotate(${(v * 0.7 * k).toFixed(2)}deg) scale(${(1 + 0.07 * Math.abs(v) * k).toFixed(3)})` : "none" })),
          { duration: 420, easing: "linear" }
        );
    },
    fai = (q, n = 0) => {
      window.DRPSKLOG && window.DRPSKLOG(q, n);
      VIBRA[q] && batti(VIBRA[q]);
      if (!A || muto || !SUO || !DOVE[q]) return;
      let t = A.currentTime,
        semi = 0,
        v = 1;
      if (ora) {
        const r = 15 / BRANI[pezzo(ora.l)][0];
        ringhiera();
        if (q === "goccia" || ["gira", "piena", "presa", "capriola", "lattina"].includes(q)) t = ora.T + Math.ceil((t - ora.T) / r - 0.15) * r;
        semi = altezza(q, n, accordo(ora.l, t - ora.T + r * 0.7)); // a un soffio dal cambio vale già l'accordo nuovo
      } else if (q === "goccia") semi = altezza(q, n, [4, 8, 11]);
      const s = A.createBufferSource(),
        g = A.createGain();
      s.buffer = SUO;
      s.playbackRate.value = 2 ** (semi / 12);
      g.gain.value = v;
      s.connect(g).connect(SF);
      s.start(Math.max(t, A.currentTime), DOVE[q][0], DOVE[q][1]);
    },
    /* l'acqua della pozzanghera: un soffio che si chiude in basso. Fatto al momento, senza file */
    sciacqua = () => {
      window.DRPSKLOG && window.DRPSKLOG("pozza", 0);
      if (!A || muto) return;
      const n = Math.round(A.sampleRate * 0.42),
        b = A.createBuffer(1, n, A.sampleRate),
        d = b.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.min(1, i / 300) * (1 - i / n) ** 2.4;
      const s = A.createBufferSource(),
        f = A.createBiquadFilter(),
        v = A.createGain();
      s.buffer = b;
      f.type = "bandpass";
      f.Q.value = 0.8;
      f.frequency.setValueAtTime(2600, A.currentTime);
      f.frequency.exponentialRampToValueAtTime(420, A.currentTime + 0.36);
      v.gain.value = 0.5;
      s.connect(f).connect(v).connect(SF);
      s.start();
    },
    /* il gatto sulla porta: un miagolio corto, fatto al momento */
    miao = () => {
      window.DRPSKLOG && window.DRPSKLOG("miao", 0);
      if (!A || muto) return;
      const t = A.currentTime,
        /* Si, Sol diesis, Mi, portati sull'accordo che suona */
        k = ora ? 2 ** (altezza("miao", 0, accordo(ora.l, t - ora.T)) / 12) : 1,
        o = A.createOscillator(),
        f = A.createBiquadFilter(),
        v = A.createGain();
      o.type = "sawtooth";
      o.frequency.setValueAtTime(493.9 * k, t);
      o.frequency.linearRampToValueAtTime(830.6 * k, t + 0.13);
      o.frequency.linearRampToValueAtTime(659.3 * k, t + 0.42);
      f.type = "bandpass";
      f.Q.value = 2.2;
      f.frequency.setValueAtTime(900, t);
      f.frequency.linearRampToValueAtTime(2300, t + 0.16);
      f.frequency.linearRampToValueAtTime(1000, t + 0.42);
      v.gain.setValueAtTime(0.0001, t);
      v.gain.linearRampToValueAtTime(0.16, t + 0.06);
      v.gain.linearRampToValueAtTime(0.1, t + 0.26);
      v.gain.linearRampToValueAtTime(0.0001, t + 0.44);
      o.connect(f).connect(v).connect(SF);
      o.start(t);
      o.stop(t + 0.46);
    },
    /* LE NOTE DI OGNI SUONO (Luca, 2 gen 2027: "se non è armonica anche sui giochi stai sbagliando qualcosa"), 0 = Do, la prima è la più bassa. Sono scritti in Mi: un suono si sposta tutto intero sull'accordo, e solo dove nessuna sua nota esce dalla scala. Vinta e persa suonano a musica finita e restano in Mi */
    NOTE = { salto: [4], terra: [4, 11], sale: [4, 11], gira: [4, 11], piena: [4, 8, 11], cade: [4], volo: [4], tasto: [4], striscia: [11], presa: [4, 8], capriola: [4, 11], lattina: [11], turbo: [4, 11, 8], vecchio: [4, 8, 11], sirena: [4, 11], porta: [4, 8, 11], birra: [4, 11, 8], miao: [4, 8, 11] },
    SCALA = [1, 3, 4, 6, 8, 9, 11],
    sposta = {},
    altezza = (q, n, ac) => {
      if (q === "goccia") {
        /* le gocce salgono e scendono sulle note dell'accordo */
        const L = [...ac.map(x => (x - 4 + 12) % 12), ...ac.map(x => ((x - 4 + 12) % 12) + 12)].sort((a, b) => a - b),
          k = n % (2 * L.length - 2);
        return L[k < L.length ? k : 2 * L.length - 2 - k];
      }
      const N = NOTE[q],
        c = q + ac;
      if (!N) return 0;
      if (c in sposta) return sposta[c];
      let m = -99,
        s = 0;
      for (let d = -6; d < 7; d++) {
        const Q = N.map(x => (x + d + 12) % 12);
        if (!Q.every(x => SCALA.includes(x))) continue;
        const v = Q.reduce((v, x) => v + (ac.includes(x) ? 3 : ac.some(y => (x - y + 12) % 12 === 1 || (y - x + 12) % 12 === 1) ? -9 : 0), 0) / N.length + (ac.includes(Q[0]) ? 1 : 0) + (Q[0] === ac[0] ? 0.5 : 0) - Math.abs(d) * 0.09;
        if (v > m) (m = v), (s = d);
      }
      return (sposta[c] = s);
    },
    /* la ringhiera fischia una nota lunga: segue gli accordi mentre ci si sta sopra */
    ringhiera = () => {
      if (!strS || !A) return;
      const d = ora ? altezza("striscia", 0, accordo(ora.l, A.currentTime - ora.T + 0.03)) : 0;
      if (d !== strN) (strN = d), strS.playbackRate.setTargetAtTime(2 ** (d / 12), A.currentTime, 0.012);
    };

  /* ---------- immagini ---------- */
  const carica = n =>
    (foto[n] =
      foto[n] ||
      new Promise((ok, no) => {
        const i = new Image();
        i.onload = () => ok(i);
        i.onerror = () => {
          delete foto[n];
          no(Error(n));
        };
        i.src = IMG(n + ".webp");
      }));
  const foglio = (w, h) => {
    const c = document.createElement("canvas");
    c.width = Math.max(1, Math.round(w));
    c.height = Math.max(1, Math.round(h));
    return c;
  };
  /* gli strati già alla misura dello schermo, coi loro riflessi per terra: durante la corsa si copiano e basta */
  const prepara = async (chi, l) => {
    const n = prova(l),
      z1 = zona(l, n),
      fo = z1 > 1 ? l + z1 : l,
      ch = l + W + "x" + H + "p" + n + "d" + DP;
    const [ti, fr] = await Promise.all([carica("tizio-" + chi), carica("fronte-" + chi)]);
    /* la sua cameretta arriva mentre si corre: serve solo alla fine */
    carica("stanza-" + chi).then(i => (STANZA[chi] = i), () => 0);
    carica("coperta").then(i => (STANZA.coperta = i), () => 0);
    /* e così chi abita qui, con la sua stanza e il suo gatto */
    const di = daChi(chi, l);
    T.gatto(di) || carica("gatto-" + di).then(i => T.mettiGatto(di, i), () => 0);
    di !== chi && carica("stanza-" + di).then(i => (STANZA[di] = i), () => 0);
    T.pronto(di) || (carica("tizio-" + di), carica("fronte-" + di));
    T.pronto(chi) || (T.metti(chi, ti), T.mettiFronte(chi, fr));
    if (strati[l] && strati[l].ch === ch) return strati[l];
    /* la season chiama tutti gli skater insieme: la città si disegna una volta sola */
    return (FONDI[ch] = FONDI[ch] || fondo(l, n, z1, fo, ch).finally(() => delete FONDI[ch]));
  };
  const FONDI = {};
  const fondo = async (l, n, z1, fo, ch) => {
    const [lo, vi, ca, la, bi, si, cn, ac, po, ve, ...co] = await Promise.all([carica(fo + "-lontano"), carica(fo + "-vicino"), carica("casa-" + POSTI[l].casa), carica("lattina"), carica("birra"), carica("siga"), carica("canna"), carica("acqua"), carica("tizio-guardia"), carica("tizio-vecchio"), ...POSTI[l].cose.map(carica)]),
      ma = l === "milano" ? await Promise.all(["contratto", "tizio-falco", "tizio-squalo", "tizio-capo"].map(carica)) : 0,
      fa = (im, met, pxm) => {
        const s = (met * K * DP) / pxm,
          c = foglio(im.width * s, im.height * s);
        const cc = c.getContext("2d"),
          [lm, ls] = z1 > 1 ? [] : TINTE[n - 1] || [];
        cc.drawImage(im, 0, 0, c.width, c.height);
        /* LA PELLICOLA (Luca, 2 gen 2027: "dagli un super filtro", "pesante"): neri chiusi, colori lavati, gialli da lampione, verde malato. Il grosso sta già dentro alle immagini */
        cc.globalCompositeOperation = "overlay";
        cc.globalAlpha = 0.62;
        cc.drawImage(im, 0, 0, c.width, c.height);
        cc.globalCompositeOperation = "saturation";
        cc.globalAlpha = 0.38;
        cc.fillStyle = "#808080";
        cc.fillRect(0, 0, c.width, c.height);
        cc.globalAlpha = 1;
        cc.globalCompositeOperation = "multiply";
        cc.fillStyle = "#e6e39c";
        cc.fillRect(0, 0, c.width, c.height);
        cc.globalCompositeOperation = "screen";
        cc.fillStyle = "#03110a";
        cc.fillRect(0, 0, c.width, c.height);
        cc.globalCompositeOperation = "destination-in";
        cc.drawImage(im, 0, 0, c.width, c.height);
        if (lm) {
          cc.globalCompositeOperation = "multiply";
          cc.fillStyle = lm;
          cc.fillRect(0, 0, c.width, c.height);
          const su = cc.createLinearGradient(0, 0, 0, c.height);
          su.addColorStop(0, "#000");
          su.addColorStop(1, ls);
          cc.globalCompositeOperation = "screen";
          cc.fillStyle = su;
          cc.fillRect(0, 0, c.width, c.height);
          cc.globalCompositeOperation = "destination-in";
          cc.drawImage(im, 0, 0, c.width, c.height);
        }
        cc.globalCompositeOperation = "source-over";
        /* il riflesso: capovolto, schiacciato e tirato in verticale come sull'asfalto bagnato */
        const h = Math.round(H * DP * 0.34),
          pic = foglio(c.width / 5, h / 26),
          q = pic.getContext("2d"),
          r = foglio(c.width, h),
          z = r.getContext("2d");
        q.translate(0, pic.height);
        q.scale(1, -1);
        const alt = Math.min(c.height, h * 1.9);
        q.drawImage(c, 0, c.height - alt, c.width, alt, 0, 0, pic.width, pic.height);
        z.imageSmoothingQuality = "high";
        z.drawImage(pic, 0, 0, r.width, r.height);
        z.globalCompositeOperation = "destination-in";
        const sf = z.createLinearGradient(0, 0, 0, h);
        sf.addColorStop(0, "rgba(0,0,0,.62)");
        sf.addColorStop(0.5, "rgba(0,0,0,.26)");
        sf.addColorStop(1, "rgba(0,0,0,.05)");
        z.fillStyle = sf;
        z.fillRect(0, 0, r.width, h);
        return { c, r, w: c.width, h: c.height };
      };
    const o = { ch, lo: fa(lo, 30, 36), vi: fa(vi, 48, 50), co: {} };
    /* il cielo sopra all'immagine ha il colore della sua riga più alta */
    const u = foglio(1, 1),
      uc = u.getContext("2d", { willReadFrequently: true });
    uc.drawImage(o.lo.c, 0, 2, o.lo.w, 6, 0, 0, 1, 1);
    o.cielo = `rgb(${[...uc.getImageData(0, 0, 1, 1).data].slice(0, 3)})`;
    T.metti("guardia", po);
    T.metti("vecchio", ve);
    ma && ["falco", "squalo", "capo"].forEach((m, i) => T.metti(m, ma[i + 1]));
    /* la casa, spenta e accesa: 100 punti al metro, appoggiata 25 punti sopra il bordo */
    o.ca = [0, 1].map(i => {
      const k = (60 * K * DP) / 100,
        c = foglio(700 * k, 900 * k);
      c.getContext("2d").drawImage(ca, i * 700, 0, 700, 900, 0, 0, c.width, c.height);
      return c;
    });
    /* la lattina brilla di verde, la birra ha un alone spento: si riconoscono correndo, anche dalla forma */
    o.la = conAlone(la, 50, "rgba(34,224,122,.62)");
    o.bi = [conAlone(bi, 48, "rgba(150,70,10,.5)"), conAlone(si, 46, "rgba(255,70,20,.34)"), conAlone(cn, 52, "rgba(150,170,60,.34)"), ...(ma ? [conAlone(ma[0], 54, "rgba(255,60,80,.5)")] : [])];
    o.ac = conAlone(ac, 52, "rgba(70,190,255,.66)");
    o.fa = fanale(POSTI[l]);
    o.pp = davanti(POSTI[l]);
    POSTI[l].cose.map(c => c.split("-")[1]).forEach((c, i) => {
      const im = co[i],
        s = (60 * K * DP) / 130,
        k = foglio(im.width * s, im.height * s);
      k.getContext("2d").drawImage(im, 0, 0, k.width, k.height);
      o.co[c] = k;
    });
    if (!vivo) return o;
    strati[l] = o;
    libera([l, scena && scena.q, scena && scena.qv]);
    return o;
  };
  /* ogni città già pronta pesa una cinquantina di MB, e l'iPhone oltre un certo tetto chiude la pagina: restano solo quella che si vede e quella che si apre */
  const libera = (tieni, tutte) => {
    for (const q of Object.keys(strati))
      if (!tieni.includes(q) && (tutte || q !== dove)) {
        const vuota = (x, n) => {
          if (x instanceof HTMLCanvasElement) x.width = x.height = 0;
          else if (n && x && typeof x === "object" && !(x instanceof Node)) for (const y of Object.values(x)) vuota(y, n - 1);
        };
        if (!scena || scena.o !== strati[q]) vuota(strati[q], 3);
        delete strati[q];
      }
  };
  const sagoma = (r, x = 0, y = 0) => {
    const p = new Path2D();
    p.moveTo(x, y - r * 1.62);
    p.bezierCurveTo(x + r * 0.24, y - r * 1.02, x + r, y - r * 0.52, x + r, y + r * 0.12);
    p.arc(x, y + r * 0.12, r, 0, Math.PI);
    p.bezierCurveTo(x - r, y - r * 0.52, x - r * 0.24, y - r * 1.02, x, y - r * 1.62);
    p.closePath();
    return p;
  };
  const misto = (a, b, k) => "#" + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, "0")).join("");
  const conAlone = (im, alta, k) => {
    const h = alta * K * DP,
      w = (h * im.width) / im.height,
      l = h * 2,
      c = foglio(l, l),
      q = c.getContext("2d"),
      a = q.createRadialGradient(l / 2, l / 2, h * 0.2, l / 2, l / 2, h);
    a.addColorStop(0, k);
    a.addColorStop(1, k.replace(/[\d.]+\)$/, "0)"));
    q.fillStyle = a;
    q.fillRect(0, 0, l, l);
    q.drawImage(im, (l - w) / 2, (l - h) / 2, w, h);
    return c;
  };
  const goccia = (r, k) => {
    const c = foglio(r * 5, r * 5.4),
      q = c.getContext("2d"),
      x = r * 2.5,
      y = r * 3,
      a = q.createRadialGradient(x, y, r * 0.3, x, y, r * 2.4),
      b = q.createLinearGradient(x - r, y - r, x + r, y + r);
    a.addColorStop(0, k + "77");
    a.addColorStop(1, k + "00");
    q.fillStyle = a;
    q.fillRect(0, 0, c.width, c.height);
    const p = sagoma(r, x, y);
    b.addColorStop(0, misto(k, "#ffffff", 0.3));
    b.addColorStop(0.45, k);
    b.addColorStop(1, misto(k, "#000000", 0.45));
    q.fillStyle = b;
    q.fill(p);
    q.save();
    q.clip(p);
    q.strokeStyle = "rgba(255,255,255,.6)";
    q.lineWidth = r * 0.1;
    q.beginPath();
    q.arc(x, y + r * 0.1, r * 0.76, -0.9, 0.7);
    q.stroke();
    q.fillStyle = "#fff";
    q.beginPath();
    q.ellipse(x - r * 0.34, y - r * 0.34, r * 0.15, r * 0.34, 0.42, 0, 7);
    q.fill();
    q.restore();
    return c;
  };
  /* il lampione appeso a un filo: la luce cade in un cono e passa addosso a chi ci passa sotto */
  const ALT = 330,
    fanale = L => {
      const u = K * DP,
        c = foglio(360 * u, 380 * u),
        q = c.getContext("2d"),
        x = 180 * u,
        b = (380 - ALT) * u,
        a = q.createLinearGradient(0, b, 0, c.height);
      a.addColorStop(0, "rgba(255,206,130,.5)");
      a.addColorStop(0.5, "rgba(255,190,110,.17)");
      a.addColorStop(1, "rgba(255,180,100,.05)");
      q.fillStyle = a;
      /* il bordo del cono sfuma: tante lame sottili una sull'altra */
      q.globalAlpha = 0.16;
      for (let i = 1; i <= 9; i++) {
        q.beginPath();
        q.moveTo(x - 5 * u, b);
        q.lineTo(x + 5 * u, b);
        q.lineTo(x + (40 + i * 13) * u, c.height);
        q.lineTo(x - (40 + i * 13) * u, c.height);
        q.fill();
      }
      q.globalAlpha = 1;
      const d = q.createRadialGradient(x, b, 0, x, b, 48 * u);
      d.addColorStop(0, "rgba(255,214,140,.85)");
      d.addColorStop(0.25, "rgba(255,180,90,.3)");
      d.addColorStop(1, "rgba(255,170,80,0)");
      q.fillStyle = d;
      q.fillRect(0, 0, c.width, c.height);
      return c;
    },
    /* il primo piano: paletti e catena fuori fuoco, piu' vicini della strada */
    davanti = L => {
      const u = K * DP,
        c = foglio(900 * u, 120 * u),
        m = foglio(900 * u * 0.16, 120 * u * 0.16),
        q = m.getContext("2d"),
        v = u * 0.16;
      q.fillStyle = "#020306";
      for (let i = 0; i < 3; i++) {
        const x = (70 + i * 300) * v;
        q.beginPath();
        q.roundRect ? q.roundRect(x, 34 * v, 22 * v, 120 * v, 9 * v) : q.rect(x, 34 * v, 22 * v, 120 * v);
        q.fill();
        q.lineWidth = 7 * v;
        q.strokeStyle = "#020306";
        q.beginPath();
        q.moveTo(x + 11 * v, 52 * v);
        q.quadraticCurveTo(x + 161 * v, 112 * v, x + 311 * v, 52 * v);
        q.moveTo(x - 289 * v, 52 * v);
        q.quadraticCurveTo(x - 139 * v, 112 * v, x + 11 * v, 52 * v);
        q.stroke();
        q.fillStyle = L.k;
        q.fillRect(x, 42 * v, 22 * v, 7 * v);
        q.fillStyle = "#020306";
      }
      const z = c.getContext("2d");
      z.imageSmoothingQuality = "high";
      z.drawImage(m, 0, 0, c.width, c.height);
      return { c, w: c.width, h: c.height };
    };
  const nastro = (q, s, x, y, da = 0, fino = W * DP) => {
    let a = da - (((x % s.w) + s.w) % s.w);
    for (; a < fino; a += s.w) q.drawImage(s.c || s, Math.round(a), Math.round(y));
  };

  /* ---------- pioggia e vernice ---------- */
  const gocce = Array.from({ length: 190 }, () => [Math.random(), Math.random(), 0.5 + Math.random() * 0.5]),
    cerchi = Array.from({ length: 12 }, () => [Math.random(), Math.random(), Math.random()]);
  /* PIÙ SONO VICINI, PIÙ PIOVE (Luca: "piove, stanno arrivando le guardie"). q = quanto piove, da 0 a 1 */
  const piove = (t, y0, sp, q = 0.6) => {
    if (piano.matches || q < 0.02) return;
    g.strokeStyle = `rgba(190,222,255,${Math.min(0.36, 0.14 + 0.16 * q)})`;
    g.lineWidth = 0.8 + 0.7 * q;
    const lu = 1 + Math.max(0, q - 0.8) * 0.9;
    g.beginPath();
    for (const [a, b, c] of gocce.slice(0, Math.ceil(110 * Math.min(1.7, q)))) {
      const y = ((b + t * c * 1.5) % 1) * (H + 60) - 30,
        x = (((a - (sp * c) / W) % 1) + 1) % 1 * (W + 60) - 30 - y * 0.1;
      g.moveTo(x, y);
      g.lineTo(x - (3.4 + c) * lu, y + (22 * c + 8) * lu);
    }
    g.stroke();
    g.lineWidth = 1;
    for (const o of cerchi.slice(0, Math.ceil(cerchi.length * Math.min(1, q)))) {
      const f = (t * 1.1 + o[2]) % 1,
        n = Math.floor(t * 1.1 + o[2]),
        x = (((o[0] + n * 0.37 - sp / W) % 1) + 1) % 1 * W,
        y = y0 + 16 + ((o[1] + n * 0.61) % 1) * (H - y0 - 30);
      g.globalAlpha = (1 - f) * 0.34;
      g.strokeStyle = "#cfe6ff";
      g.beginPath();
      g.ellipse(x, y, 3 + f * 20, 1 + f * 5.4, 0, 0, 7);
      g.stroke();
    }
    g.globalAlpha = 1;
  };
  /* DOVE PIOVE FORTE SI VEDE PEGGIO (Luca, 2 gen 2027: "la pioggia ti disturba la grafica"): scrosci a ondate, foschia e gocce sul vetro. Gli ostacoli restano sempre leggibili: la foschia non passa mai un quinto */
  const VETRO = Array.from({ length: 9 }, (_, i) => [(i * 0.618 + 0.07) % 1, (i * 0.37) % 1, 0.6 + ((i * 7) % 5) / 7]);
  let gocciaV;
  const vetro = (t, f, leggero) => {
    if (f < 0.05 || piano.matches) return;
    g.fillStyle = `rgba(150,178,205,${0.2 * f})`;
    g.fillRect(0, 0, W, H);
    if (leggero) return;
    if (!gocciaV) {
      gocciaV = foglio(48, 72);
      const z = gocciaV.getContext("2d"),
        q = z.createRadialGradient(20, 46, 2, 24, 44, 22);
      q.addColorStop(0, "rgba(255,255,255,.05)");
      q.addColorStop(0.7, "rgba(200,225,245,.16)");
      q.addColorStop(1, "rgba(235,246,255,.55)");
      z.fillStyle = q;
      z.beginPath();
      z.moveTo(24, 2);
      z.bezierCurveTo(28, 22, 44, 32, 44, 48);
      z.arc(24, 48, 20, 0, Math.PI);
      z.bezierCurveTo(4, 32, 20, 22, 24, 2);
      z.fill();
      z.fillStyle = "rgba(255,255,255,.75)";
      z.beginPath();
      z.ellipse(17, 40, 3, 6, 0.4, 0, 7);
      z.fill();
    }
    for (const [a, b, c] of VETRO) {
      const q = t * 0.16 * c + b,
        n = Math.floor(q),
        y = (q - n) ** 2.2,
        k = 0.34 * c * Math.min(1, W / 380);
      g.globalAlpha = f * Math.min(1, (1 - y) * 4);
      g.drawImage(gocciaV, ((a + n * 0.29) % 1) * W, y * H * 1.05 - 40, 48 * k * 1.4, 72 * k * (1.4 + y * 1.6));
    }
    g.globalAlpha = 1;
  };
  let sch = []; // schizzi: [x, y, vx, vy, r, colore, vita]
  const schizza = (x, y, k, n, f, verso = 0) => {
    if (piano.matches) n = Math.ceil(n / 4);
    for (let i = 0; i < n && sch.length < 260; i++) {
      const a = Math.random() * 6.283,
        v = (0.3 + Math.random()) * f;
      sch.push([x, y, Math.cos(a) * v + verso, -Math.abs(Math.sin(a)) * v * 1.3 - f * 0.2, 1.5 + Math.random() ** 2 * 7, k, 1]);
    }
  };
  const disSch = (dt, y0) => {
    for (const s of sch) {
      s[6] -= dt * (s[1] > y0 ? 1.6 : 0.7);
      if (s[1] < y0 || s[3] < 0) {
        s[0] += s[2] * dt;
        s[1] += s[3] * dt;
        s[3] += 1500 * dt;
      } else s[0] -= scena.v * dt;
      if (s[6] <= 0) continue;
      const giu = s[1] >= y0 && s[3] >= 0,
        r = s[4] * Math.min(1, s[6] * 2.4);
      g.fillStyle = s[5];
      g.beginPath();
      giu ? g.ellipse(s[0], s[1], r * 1.9, r * 0.5, 0, 0, 7) : g.ellipse(s[0], s[1], r, r * (1 + Math.min(0.9, Math.abs(s[3]) / 900)), Math.atan2(s[2], -s[3]), 0, 7);
      g.fill();
    }
    sch = sch.filter(s => s[6] > 0);
  };

  /* ---------- lo skate vivo (Luca, 1 gen 2027: "polvere che si alza, animazioni a livello di movimento dello skate") ----------
     Polvere, scintille e schizzi d'acqua: pochi, riusati, in un posto solo. [x, y, vx, vy, raggio, vita, durata, tipo] */
  let pol = [],
    sbuffo = null;
  const alza = (tipo, x, y, n, f, verso = 0) => {
    if (piano.matches) return;
    for (let i = 0; i < n && pol.length < 90; i++) {
      const q = Math.random();
      if (tipo === "polvere") pol.push([x + (q - 0.5) * 30 * K, y, verso + (Math.random() - 0.5) * f, -Math.random() * f * 0.34, (5 + Math.random() * 9) * K, 0, 0.35 + Math.random() * 0.4, 0]);
      else if (tipo === "scintille") pol.push([x, y, verso - Math.random() * f, -Math.random() * f * 0.7, 1 + Math.random() * 1.2, 0, 0.16 + Math.random() * 0.24, 1]);
      else pol.push([x + (q - 0.5) * 16 * K, y, verso + (q - 0.5) * f, -(0.5 + Math.random()) * f * 0.75, (1.2 + Math.random() * 2.2) * K, 0, 0.3 + Math.random() * 0.25, 2]);
    }
  };
  const disPol = (dt, y0) => {
    if (!pol.length) return;
    if (!sbuffo) {
      sbuffo = foglio(64, 64);
      const z = sbuffo.getContext("2d"),
        q = z.createRadialGradient(32, 32, 2, 32, 32, 31);
      q.addColorStop(0, "rgba(196,178,156,.55)");
      q.addColorStop(0.55, "rgba(150,134,118,.26)");
      q.addColorStop(1, "rgba(120,108,98,0)");
      z.fillStyle = q;
      z.fillRect(0, 0, 64, 64);
    }
    for (const a of pol) {
      a[5] += dt / a[6];
      if (a[5] >= 1) continue;
      a[0] += (a[2] - scena.v * (a[7] ? 0.2 : 0.55)) * dt;
      a[1] += a[3] * dt;
      if (a[7]) a[3] += 900 * dt;
      else (a[2] *= 1 - 2.4 * dt), (a[3] *= 1 - 2.4 * dt);
      if (a[1] > y0 + 5) (a[1] = y0 + 5), (a[3] *= -0.3);
      const k = 1 - a[5];
      if (!a[7]) {
        const q = a[4] * (1 + a[5] * 1.9);
        g.globalAlpha = k * 0.75;
        g.drawImage(sbuffo, a[0] - q, a[1] - q * 0.9, q * 2, q * 1.5);
      } else {
        g.globalAlpha = k;
        g.strokeStyle = a[7] === 1 ? (k > 0.5 ? "#ffe3a0" : "#ff9a3a") : "#9fd8ef";
        g.lineWidth = a[7] === 1 ? a[4] : a[4] * 0.9;
        g.lineCap = "round";
        g.beginPath();
        g.moveTo(a[0], a[1]);
        g.lineTo(a[0] - a[2] * 0.022, a[1] - a[3] * 0.022);
        g.stroke();
      }
    }
    g.globalAlpha = 1;
    pol = pol.filter(a => a[5] < 1);
  };
  /* OGNI GESTO RIUSCITO SI VEDE (Luca, 1 gen 2027: "rendilo appagante a livello visivo"): onde di vernice dove si prende o si atterra bene, e una macchia sul muro per ogni trick, che resta lì */
  const onda = (Z, x, y, c, r, piatta) => piano.matches || Z.onde.length > 9 || Z.onde.push([x, y, 0, c, r, piatta ? 0.16 : 1]),
    disOnde = (Z, X, Y, dt) => {
      for (const o of Z.onde) {
        o[2] += dt / 0.42;
        if (o[2] >= 1) continue;
        const k = 1 - (1 - o[2]) ** 3,
          r = o[4] * K * (0.25 + 0.75 * k);
        g.globalAlpha = (1 - o[2]) * 0.9;
        g.strokeStyle = o[3];
        g.lineWidth = (1 - o[2]) * 7 * K + 0.5;
        g.beginPath();
        g.ellipse(X(o[0]), Y(o[1]), r, r * o[5], 0, 0, 7);
        g.stroke();
      }
      g.globalAlpha = 1;
      Z.onde = Z.onde.filter(o => o[2] < 1);
    },
    macchia = () => {
      const m = new Path2D(),
        n = 11,
        r = () => Math.random();
      for (let i = 0; i < n; i++) {
        const a = (i / n) * 6.283 + r() * 0.3,
          d = 0.42 + r() * 0.5,
          q = 0.1 + r() * 0.2;
        m.moveTo(Math.cos(a) * d + q, Math.sin(a) * d * 0.8);
        m.arc(Math.cos(a) * d, Math.sin(a) * d * 0.8, q, 0, 7);
      }
      m.moveTo(0.62, 0);
      m.ellipse(0, 0, 0.62, 0.5, 0, 0, 7);
      return { m, cola: [-0.4, -0.12, 0.14, 0.42].map(x => [x + r() * 0.1, 0.5 + r() * 1.3, 0.035 + r() * 0.035]) };
    },
    disMuri = (Z, cx, y0, dt, W0, Wz) => {
      for (const q of Z.muri) {
        q.t += dt;
        if (q.dis) {
          g.save();
          g.translate((q.x - cx * 0.6) * K, y0 - q.y * K);
          g.scale(q.r * K, q.r * K);
          q.dis(q);
          g.restore();
          continue;
        }
        const x = (q.x - cx * 0.6) * K;
        if (x < W0 - 120 * K || x > Wz + 120 * K) continue;
        const k = 1 - (1 - clamp(q.t / 0.22, 0, 1)) ** 3;
        g.save();
        g.translate(x, y0 - q.y * K);
        g.scale(q.r * K * k, q.r * K * k);
        g.globalAlpha = 0.78;
        g.fillStyle = q.c;
        g.fill(q.m);
        const c = clamp((q.t - 0.15) / 1.6, 0, 1);
        for (const [a, b, l] of q.cola) g.fillRect(a - l, 0.2, l * 2, 0.2 + b * c);
        g.restore();
      }
      Z.muri = Z.muri.filter(q => (q.x - cx * 0.6) * K > -W);
    };
  /* LE POZZANGHERE DA SALTARE: chiare, col bordo che luccica e le gocce che ci rimbalzano dentro. Il resto della strada è scuro: si vedono da lontano */
  const pozze = (B, X, y0, W0, Wz, t) => {
    for (const b of B) {
      const x = X(b.x + b.w / 2),
        w = (b.w / 2) * K,
        y = y0 + 7 * K,
        h = 11 * K;
      if (x + w < W0 || x - w > Wz) continue;
      const P = new Path2D();
      P.moveTo(x - w, y);
      P.bezierCurveTo(x - w * 0.9, y - h, x - w * 0.3, y - h * 0.7, x, y - h * 0.9);
      P.bezierCurveTo(x + w * 0.4, y - h * 1.1, x + w * 0.95, y - h * 0.8, x + w, y);
      P.bezierCurveTo(x + w * 0.9, y + h * 1.1, x + w * 0.3, y + h * 0.8, x - w * 0.1, y + h);
      P.bezierCurveTo(x - w * 0.5, y + h * 1.2, x - w * 0.95, y + h * 0.9, x - w, y);
      P.closePath();
      const s = g.createLinearGradient(0, y - h, 0, y + h);
      s.addColorStop(0, "#d6f6ff");
      s.addColorStop(0.3, "#58c4f0");
      s.addColorStop(1, "#14669c");
      g.fillStyle = s;
      g.fill(P);
      g.lineWidth = 2.6 * K;
      g.strokeStyle = "#e9fbff";
      g.stroke(P);
      g.lineWidth = 1.6 * K;
      for (let i = 0; i < 3; i++) {
        const k = (t * 1.5 + i * 0.37 + b.x * 0.013) % 1,
          a = x + w * (-0.55 + i * 0.52);
        g.strokeStyle = `rgba(255,255,255,${0.9 * (1 - k)})`;
        g.beginPath();
        g.ellipse(a, y, w * 0.3 * k + 1, h * 0.62 * k + 0.5, 0, 0, 7);
        g.stroke();
        /* la goccia che rimbalza */
        g.fillStyle = `rgba(225,249,255,${1 - k})`;
        g.beginPath();
        g.arc(a + 3 * K, y - Math.sin(k * 3.14) * 17 * K, 2.2 * K, 0, 7);
        g.fill();
      }
    }
  };

  /* ---------- il mondo ---------- */
  const FX = () => (W < 700 ? 0.17 : 0.2) * W, // dove sta lo skater
    /* z: quanto è vicina l'inquadratura. Tutto si allarga o si stringe attorno al punto (px, strada) */
    mondo = (l, cx, t, z = 1, px = 0, luci = 0, fin = 0, m = 0) => {
      const o = strati[l],
        L = POSTI[l],
        y0 = Math.round(H * (W > H ? (scena && scena.k === "scelta" ? 0.79 + 0.03 * (scena.giu || 0) : 0.82) : (scena && scena.k === "scelta" ? 0.715 + 0.035 * (scena.giu || 0) : 0.75) + 0.06 * ((scena && scena.bassa) || 0)) - H * ((scena && scena.sale) || 0)),
        q = y0 * DP,
        ox = px * DP * (1 - z),
        oy = q * (1 - z),
        da = -ox / z,
        fino = (W * DP - ox) / z,
        fondo = (H * DP - oy) / z,
        mar = Math.abs(m) * W * DP * 1.3; // in salita la strada si inclina: un po' di margine sopra e sotto
      g.setTransform(z, m * z, 0, z, ox, oy - m * z * px * DP);
      g.fillStyle = o.cielo;
      g.fillRect(da, -oy / z - mar, fino - da, q + oy / z + mar);
      const A = cx * 0.24 * K * DP + W * DP * 0.1,
        B = cx * 0.6 * K * DP;
      nastro(g, o.lo, A + da, q - o.lo.h, da, fino);
      /* la strada: nero lucido, e dentro ci si specchia tutto */
      const s = g.createLinearGradient(0, q, 0, H * DP);
      s.addColorStop(0, L.terra[0]);
      s.addColorStop(0.16, L.terra[1]);
      s.addColorStop(1, "#040609");
      g.fillStyle = s;
      g.fillRect(da, q, fino - da, fondo - q + 2 + mar);
      g.globalCompositeOperation = "lighter";
      nastro(g, { c: o.lo.r, w: o.lo.w }, A + da, q, da, fino);
      g.globalCompositeOperation = "source-over";
      nastro(g, o.vi, B + da, q - o.vi.h + 2 * DP, da, fino);
      nastro(g, { c: o.vi.r, w: o.vi.w }, B + da, q, da, fino);
      /* LO SCATTO ACCENDE LA CITTÀ: le luci si alzano a partire dallo skater, e poi tornano piano */
      if (luci > 0.02 && fin > 0) {
        g.save();
        g.beginPath();
        g.arc(px * DP, q, fin * Math.max(W, H) * DP, 0, 7);
        g.clip();
        g.globalCompositeOperation = "lighter";
        g.globalAlpha = luci * 0.6;
        nastro(g, o.vi, B + da, q - o.vi.h + 2 * DP, da, fino);
        nastro(g, { c: o.vi.r, w: o.vi.w }, B + da, q, da, fino);
        g.restore();
      }
      g.setTransform(DP * z, DP * z * m, 0, DP * z, ox, oy - m * z * px * DP);
      return y0;
    };
  /* il cemento delle gobbe e la rampa finale */
  const rilievo = (p, x0, x1, X, y0, L, legno) => {
    const P = new Path2D(),
      S = new Path2D();
    P.moveTo(X(x0), y0 + 9);
    for (let x = x0; x <= x1 + 0.1; x += (x1 - x0) / 26) {
      const y = y0 - R.terra(p, Math.min(x, x1 - 0.01))[0] * K;
      P.lineTo(X(x), y);
      x === x0 ? S.moveTo(X(x), y) : S.lineTo(X(x), y);
    }
    P.lineTo(X(x1), y0 + 9);
    P.closePath();
    const s = g.createLinearGradient(0, y0 - 80 * K, 0, y0 + 9);
    s.addColorStop(0, legno ? "#3a2d22" : misto(L.terra[0], "#9aa0ad", 0.34));
    s.addColorStop(1, legno ? "#120d0a" : misto(L.terra[0], "#000000", 0.35));
    g.fillStyle = s;
    g.fill(P);
    g.save();
    g.clip(P);
    if (legno) {
      g.strokeStyle = "rgba(0,0,0,.55)";
      g.lineWidth = 3 * K;
      for (let x = x0; x < x1; x += 40) {
        g.beginPath();
        g.moveTo(X(x), y0 + 9);
        g.lineTo(X(x), y0 - 100 * K);
        g.stroke();
      }
    } else {
      /* il lampo dipinto sul cemento */
      const m = X((x0 + x1) / 2),
        r = 15 * K;
      g.fillStyle = L.k;
      g.globalAlpha = 0.8;
      g.beginPath();
      [[0.25, 1.1], [-0.62, -0.12], [-0.08, -0.12], [-0.3, -1.1], [0.62, 0.22], [0.08, 0.22]].forEach(([a, b], i) => g[i ? "lineTo" : "moveTo"](m + a * r, y0 - 18 * K - b * r));
      g.fill();
      g.globalAlpha = 1;
    }
    g.restore();
    g.lineWidth = 5;
    g.strokeStyle = "#05070a";
    g.stroke(S);
    g.lineWidth = 2;
    g.strokeStyle = L.filo;
    g.globalAlpha = 0.85;
    g.stroke(S);
    g.globalAlpha = 1;
    if (legno === 1) {
      g.fillStyle = "#dfe6ef";
      g.fillRect(X(x1) - 7, y0 - R.ALTA * K - 4, 8, 7);
    }
  };

  /* LA RAMPA DELLE EVOLUZIONI: spenta ha le frecce scure; col super bonus si accende e spara luce in alto */
  const accesa = (Z, q, X, y0, t) => {
    const a = (Z.ea = (Z.ea || 0) + ((Z.s.sup && !q.fatta ? 1 : 0) - (Z.ea || 0)) * 0.08),
      c = X(q.x + q.w / 2),
      y = x => y0 - R.terra(Z.p, x)[0] * K;
    if (a > 0.02) {
      const s = g.createLinearGradient(0, y0 - 420 * K, 0, y0 - q.h * K);
      s.addColorStop(0, "rgba(141,255,192,0)");
      s.addColorStop(1, `rgba(141,255,192,${0.34 * a})`);
      g.fillStyle = s;
      g.beginPath();
      g.moveTo(c - 190 * K, y0 - 420 * K);
      g.lineTo(c + 190 * K, y0 - 420 * K);
      g.lineTo(c + 60 * K, y0 - q.h * K);
      g.lineTo(c - 60 * K, y0 - q.h * K);
      g.fill();
    }
    g.lineCap = g.lineJoin = "round";
    for (let i = 0; i < 4; i++) {
      const x = q.x + q.w * (0.14 + i * 0.1),
        on = a * (0.55 + 0.45 * Math.sin(t * 7 - i * 1.1));
      g.beginPath();
      g.moveTo(X(x), y(x) + 20 * K);
      g.lineTo(X(x + 18), y(x + 18) + 11 * K);
      g.lineTo(X(x + 14), y(x + 14) + 31 * K);
      g.lineWidth = 7 * K;
      g.strokeStyle = "rgba(5,7,10,.7)";
      g.stroke();
      g.lineWidth = 4 * K;
      g.strokeStyle = a > 0.05 ? `rgba(141,255,192,${0.3 + 0.7 * on})` : "rgba(255,255,255,.2)";
      g.stroke();
    }
    g.beginPath();
    for (let i = 0; i <= 24; i++) g[i ? "lineTo" : "moveTo"](X(q.x + (q.w * i) / 24), y(Math.min(q.x + q.w - 0.1, Math.max(q.x + 0.1, q.x + (q.w * i) / 24))));
    g.lineWidth = (2 + 3 * a) * K;
    g.strokeStyle = a > 0.05 ? "#8dffc0" : "rgba(255,255,255,.3)";
    g.stroke();
  };

  /* tutto il corpo fa un giro all'indietro attorno alla pancia */
  const capriola = q => {
    g.translate(0, -48);
    g.rotate(-Math.PI * 2 * liscio(q));
    g.translate(0, 48);
  };

  const VIA = 0.95, // quanto dura la girata, dal tocco alla corsa
    GR = 1.72, // quanto sono grandi gli skater nella corsa
    ZF = () => 1 + (W > H ? 0.25 : 0.38); // quanto è vicina l'inquadratura nella fuga

  /* ---------- la scelta (Luca, 1 gen 2027: "opzionabili come se fosse un picchiaduro... Con quale vuoi skateare?") ----------
     Lo skater scelto sta grande al suo posto, sotto le tre facce: si tocca una faccia per cambiare, ancora o "Skatea" per partire */
  /* IL MENU STA NELLA CITTÀ DI CASSE, la stessa della Home (Luca, 2 gen 2027: "riallinea tutto graficamente all'app"): la strada bagnata ferma, e la terza luce che prende il colore di chi skatea */
  const casse = (() => {
    const im = {},
      tinte = {};
    let ch = "",
      fondo = null,
      kk = "",
      prec = "",
      pas = 1;
    const prendi = n =>
      im[n] ||
      ((im[n] = new Image()).src = "mondo/" + n + ".webp?v=" + (n.endsWith("luci") ? 2 : 3));
    /* la luce tinta: una per colore */
    const tinta = (n, k) => {
      if (tinte[n + k]) return tinte[n + k];
      const i = prendi(n);
      if (!i.complete || !i.naturalWidth) return null;
      const c = foglio(i.naturalWidth, i.naturalHeight),
        z = c.getContext("2d");
      z.drawImage(i, 0, 0);
      z.globalCompositeOperation = "source-in";
      z.fillStyle = k;
      z.fillRect(0, 0, c.width, c.height);
      return (tinte[n + k] = c);
    };
    return {
      libera: () => ((fondo = null), (ch = ""), Object.keys(tinte).forEach(k => delete tinte[k])),
      disegna: (y0, k, dt) => {
        const n = W > H ? "pc" : "tel",
          i = prendi(n);
        prendi(n + "-luci");
        g.fillStyle = "#060a07";
        g.fillRect(0, 0, W, H);
        if (!i.complete || !i.naturalWidth) return;
        /* il piano della strada dell'immagine sotto ai piedi, e sotto si scioglie nel buio */
        const [pi, ro] = n === "pc" ? [0.86, 0.75] : [0.875, 3],
          w = Math.max(W * (n === "pc" ? 1 : 1.12), (y0 / pi / ro) * 1.02, n === "pc" ? ((H - y0) / (1 - pi) / ro) * 0.9 : 0),
          h = w * ro,
          x = (W - w) / 2,
          y = y0 - h * pi,
          c = [W, H, y0, DP].join();
        if (ch !== c) {
          ch = c;
          fondo = foglio(W * DP, H * DP);
          const z = fondo.getContext("2d");
          z.scale(DP, DP);
          z.fillStyle = "#060a07";
          z.fillRect(0, 0, W, H);
          z.imageSmoothingQuality = "high";
          z.drawImage(i, x, y, w, h);
        }
        g.drawImage(fondo, 0, 0, W, H);
        if (kk !== k) (prec = kk), (kk = k), (pas = prec ? 0 : 1);
        pas = Math.min(1, pas + dt * 2.6);
        for (const [q, a] of [[prec, 1 - pas], [kk, pas]]) {
          const e = q && a > 0 && tinta(n + "-luci", q);
          if (e) (g.globalAlpha = a * 0.72), g.drawImage(e, x, y, w, h);
        }
        g.globalAlpha = 1;
        /* il buio in alto per il titolo e in basso per i tasti, chiuso prima che finisca l'immagine */
        let b = g.createLinearGradient(0, 0, 0, H * 0.36);
        b.addColorStop(0, "rgba(6,10,7,.94)");
        b.addColorStop(0.62, "rgba(6,10,7,.74)");
        b.addColorStop(1, "rgba(6,10,7,0)");
        g.fillStyle = b;
        g.fillRect(0, 0, W, H * 0.36);
        b = g.createLinearGradient(0, y0 + 16, 0, Math.min(H, y + h));
        b.addColorStop(0, "rgba(6,10,7,0)");
        b.addColorStop(0.5, "rgba(6,10,7,.72)");
        b.addColorStop(1, "rgba(6,10,7,1)");
        g.fillStyle = b;
        g.fillRect(0, y0 + 16, W, H - y0);
      }
    };
  })();
  /* gli skater in miniatura, già qui dentro (mini.js) */
  const MINI = {"napoli": "data:image/webp;base64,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", "modena": "data:image/webp;base64,UklGRlgLAABXRUJQVlA4WAoAAAAwAAAAXwAAbwAASUNDUMgBAAAAAAHIAAAAAAQwAABtbnRyUkdCIFhZWiAH4AABAAEAAAAAAABhY3NwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAA9tYAAQAAAADTLQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAlkZXNjAAAA8AAAACRyWFlaAAABFAAAABRnWFlaAAABKAAAABRiWFlaAAABPAAAABR3dHB0AAABUAAAABRyVFJDAAABZAAAAChnVFJDAAABZAAAAChiVFJDAAABZAAAAChjcHJ0AAABjAAAADxtbHVjAAAAAAAAAAEAAAAMZW5VUwAAAAgAAAAcAHMAUgBHAEJYWVogAAAAAAAAb6IAADj1AAADkFhZWiAAAAAAAABimQAAt4UAABjaWFlaIAAAAAAAACSgAAAPhAAAts9YWVogAAAAAAAA9tYAAQAAAADTLXBhcmEAAAAAAAQAAAACZmYAAPKnAAANWQAAE9AAAApbAAAAAAAAAABtbHVjAAAAAAAAAAEAAAAMZW5VUwAAACAAAAAcAEcAbwBvAGcAbABlACAASQBuAGMALgAgADIAMAAxADZBTFBIKQUAAAGgx///2cb7ZMXadT4Ox/ls27Zt27Z9t+1s27Zt29rO6JX5fv7IN2nyTX7GIyImAP63IhfRc+HCAZkY8Cq7O+nHw5mp2Qvb+oWQn/ujlMtwjSCic76OuYlORETnap1iI3kUfinJmvcXpD7OIw9nCtWL3ESqcxpj+nZI/9iFZik1c9vCygG6VHG5o80B/Z65hugogW4auVdWxxJX65OILZGib/gUEb9Pa7H2+ZcHA5s9RvwRSymOou4zBTiGYq6hKNnpI0i9FBGR2L8QRPx11YaIzTgOAFqJoWtxGDvcJJsYnokAMPQ/8A6R8C6UPCNhTuNAGC8BPzXUM5P7ApFwv4yx9p2fiGi/c9cqiZxyOL7MSrNRCtkcwkrQIhdKtD/5wCMiQY9dBBFPxTyQgtYijBh7f0Nm+dduSXjYn42cV1G1/GiOBVNfl3rwU3YWQq6jmhdzDDR0q+p9PeWCXiPrhEgiZ0KUMq1BOnF+enJw4gMWXHN6jdl69ysNv/bRK1T7h4h1Zft8lpZWFnB3Rk6XaSShkf1xyvjvcou8CAeAfcikY1xqgNCXNgq+a6JMtVdEZJEXgOEpG3gmFsDQ7QaNn6qI11w70p0hABD0gpFLIQAQvpSGexUpcgJFzwOAOcNhRu6kMQF49+JptxQZdU/EOR4Aqle6y8jlnCUBoEYy7bki+5No9vOlAKB/u/eMPKvWCgDyXCSUR4rc/y4gZEd1XwAYft/NiOuSIHX8d8ppBpJftjMBABxCZp0JAKArdJYXLFPkQJLg8uxcILzPjnsLAIC+3AtEdPRSZMw9RCQ7IjiKlR1yjgPh9meI10srUuw4wa/8XB8Qcg6GLnpRKsxCsjaNIoa5NveIx/2AfoUd1yqgcjneOsZ5KQJ13rxK2SAfLaY7z8zPxjEU0C183xyUTXluDxiMtMPxY5IdTFjf9lx8iAbN7uZXCIaPAvFz8VDgNGGArE1lXnNOJPagr1KxpaT5TrAx8KOuXkpgW2D43ByAMteJYmRHJpDCtsBnzA/F3jQwqOZ8PABEnOEVsi1MBWBec14Vp2YCAFfqgzL8iewcgHnFaVVEpwVhWbsi9/MAAHDhMaoQr/raLZvraQHQQq+yB23ykPcbokAbdTVc8vATU4NWjkeZJ4JWxl6X63qsRugG2uSyDdRpQ+oLKPuFVNpQChUspQmmQcm8XHzyIJMWQESXw0QecrhLBGik2SmP0wyaWdUhj6OqdkxyyuOcpB2nUebTmmF0yOUwakWazYhEls1ptMJ/PxL0nCe4318rSjpQ1lfoKKkVx1BeO+IxbeDKWnl50OG2luW0QN/pLsqc5LjZSa8F/nWJXPjrUyF/DTDG21B26+ev8UbV6eLtd4kkmyT+yDF7vE5tIfHNoiOeS3CEHJKyPn90s/gQtQUPvvnh6QkJg/2niNmTki+19AXVFziD0gNhmk1EuDm9+qo9kvY1AGon/5JyOavqjENdUqw4GUA3ZJUUZx1OZX5tPqPEa96ZfAEAvO9LwKQyRlVlGvMOpT7zAarPGyn4oleYijLutaFkkpOWk0jC74tC1LOIRw8r0iqidPJ9oBowAgBS3kRPK9EqeYBkLS0SWaqEmB/Cbns0nDbcow2CbIg1WYKsiHjtrUdHaEc8ugqwBBHzAdsceu6y/fhG/WF3SxMF9ld4pPAmUOVadlaDmgUms8lsMvhYLJYAi8VksfhZzH4mH5NJADpQdw1BFMicUVAXVI5UuZD6Z1eAwEsuncCiNoDkR6DgiyT46xMAVlA4IDgEAABwFgCdASpgAHAAPwFwsFGrJiSiq3ZrQWAgCWIA0fC9QeCd88RZMN+gds/frXxNYThZc2mnaOVoxTTLJumkZpu3K0pVjZvZWnbNej/00VHR59xpvfnvlup1kpEJSufxfL4k3XN3TLj6sFsKzNh10jv2wyedxS2H3RInZQMG4kD1vf3fQthGDA2Vv860BrV5a1KhoWtogA5jiBvzUnYWn+EaphJtPbes05ris3ceLvKPlkRMtcHnTIXxc4RAAAD++TOgAfvTlYzzAyzOvuB3O04+k7Diw6zN4TACQAAkfJbx/wlrIWIvbMFpLSeJaVNnF9wijfyB7o00ksdRijMdVBUWfMmgW8p1xt0RV8UHOqNZG3eTEtuTM/DXQlREUIv7QEjQUyF0w+z62q6TgwTfDT68ICrgszl08H9EKEZ3PD+CvteXetivzHX66qOpxVZPjcOrg7cVMufN07jmAt8JT//bDGu1jPZ9RDY1mOM3gCsdO2xWee+Anmvnj+9fSOwDmTBwkQAZ0mF39xgean+ABiaAjOTusl3N7bKNlTJCcNQlRCG56wtgjeY1HUlgfKNDX+mT8Gf4MwQfc/aafPnMYkCMVAeXDeayLzNpDPm7FKRoNn19mGRIaXkJI8JO7ofkSMD/JeBv/stAusiVMVX7dFSu34Qe4F5bL2em8Y7NV3vkUtME7SWvC0l0rz+HOUiLeys6AF//38XrAtVAtOiHHCmPF4oo6Qpc6BrIFm/PmfnMuSwSFroO7nH9Pqi4oIJ0NcRI0lUvwIl9BCeSkwEyK7nRJhpwDy/dRYVRASaLvb5NY6HBOwdYkdbG2aSMbp62NqHV62kVB7uwBNp7CutX2bCQsF079fAL5jvaf/E7Aonh8/P7QDA/xzvtWHXu6AWC4IHfszizoc/iTPWHdvYvinbNMFknJqgHidfB/M4eNjzjX4RQP7Zh1T2hhJRuF6WZS9MN73STeoXVys60lB3nXRiXhxWkDiMH8Oe+SlGKmi/LcbCemHLpg+qDw8tNtOIRX5CjSoTw4ThjWA7pxBs2FzZQNyf+XxmBFoER4Je8endSAKKApW3YAB7+GNsIaqqQzVev+f4Dwa64B6s4soV87tNuc5bm97NIfzYuPpbe/8d31IfrEJ/1gnYMnFLI4zRShhEQR3zCsmTojSiIG87EZUFs6ru3GvRlO38kUdZ8YJMhYacDiIHVnAFOsU/74QLsGurFYH/q+Tv/7D13//hBSNgElH7pTF5ZSENUP5S4e2UyyScXmNhmtDQjI60usLbPtNHv9muRkU/AclreVFVZ4q8IwLe5S8GBei+J/MjuGuBJKIAeAN9tjtkkvxRhSuzLBo+zNG2w/rdsdyEMHTzgLD2S7Qacg1h3ucpcYIqdQfQ6b1tx5XSDuOF6ndv8tJx8y6lLYXySbxUgy3DJ/qxEmO3Nci+DIiAAAAA=", "roma": "data:image/webp;base64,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"};
  /* la finestra sulla città scelta: un riquadro come quelli della Home, che alla partenza si apre a tutto schermo */
  const finestra = (y0, e, via) => {
    const w = W > H ? Math.min(W - 40, H * 1.5) : W - 32,
      su = H < 520 ? H * 0.3 : W > H ? H * 0.3 : Math.max(sic + 234, H * 0.255),
      giu = y0 + (W > H ? H * 0.02 : 26),
      m = (a, b) => a + (b - a) * via,
      s = 0.9 + 0.1 * e,
      cy = (su + giu) / 2;
    return [m(W / 2 - (w * s) / 2, 0), m(cy - ((giu - su) * s) / 2, 0), m(w * s, W), m((giu - su) * s, H), m(20, 0)];
  };
  const scelta = (t, dt) => {
    const l = scena.l;
    if (strati[scena.q]) scena.qv = scena.q;
    if (!T.pronto(l)) {
      /* rete lenta: la strada di casse c'è già, e al posto dello skater la sua miniatura */
      const y = Math.round(H * (W > H ? 0.79 : 0.715)),
        k = (W > H ? H * 0.46 : Math.min(H * 0.36, W * 0.82)) / 122 / 0.72,
        m = MINI[l] && (MINI[l].src ? MINI[l] : (MINI[l] = Object.assign(new Image(), { src: MINI[l] })));
      casse.disegna(y, LU[l].k, dt);
      cv.style.opacity = 1;
      if (m && m.complete && m.naturalWidth) g.drawImage(m, W / 2 - 48 * k, y + 3 - 108 * k, 96 * k, 112 * k);
      return;
    }
    cv.style.opacity = 1;
    const q = piano.matches ? 1 : clamp((scena.t - scena.tc) / 0.5, 0, 1),
      e = 1 - (1 - q) ** 3,
      n = ORD.indexOf(l),
      tv = scena.va ? scena.t - scena.tv : 0,
      via = scena.va ? liscio(clamp(tv / VIA, 0, 1)) : 0,
      /* si gira prima lui, poi scende l'inquadratura */
      lato = scena.va ? liscio(clamp(tv / (VIA * 0.5), 0, 1)) : 0,
      z = 1 + (ZF() - 1) * via;
    /* mentre si sceglie la strada sta più su, sopra ai riquadri; partendo scende */
    scena.giu = via;
    scena.cx = (scena.cx ?? 900 + n * 700) + dt * (26 + 319 * via * via);
    const k1 = (W > H ? H * 0.46 : Math.min(H * 0.36, W * 0.82)) / 122,
      x = W / 2 + (1 - e) * (n === 1 ? 0 : n ? W * 0.5 : -W * 0.7),
      P = T.pose,
      due = (scena.due = clamp((scena.due || 0) + (scena.passo === 2 && scena.qv ? dt : -dt) * 3.2, 0, 1)),
      ed = 1 - (1 - due) ** 3;
    let k = k1 * (1 - via) + GR * K * via * 1,
      y0 = Math.round(H * (W > H ? 0.79 + 0.03 * via : 0.715 + 0.035 * via));
    /* in verticale l'inquadratura finisce sopra ai riquadri delle città, e lo skater ci sta dentro tutto */
    if (ed > 0 && W <= H) {
      if (scena.passo === 2 && !((scena.mis = (scena.mis || 0) + 1) % 20 > 1)) {
        const p = el.querySelector(".sk-po");
        p && (scena.alto = p.getBoundingClientRect().top - el.getBoundingClientRect().top);
      }
      if (scena.alto) {
        const f = ed * (1 - via),
          y1 = Math.min(y0, scena.alto - 38);
        k += (Math.min(k, (y1 - Math.max(sic + 234, H * 0.255) - 12) / 122) - k) * f;
        y0 = Math.round(y0 + (y1 - y0) * f);
      }
    }
    casse.disegna(Math.round(H * (W > H ? 0.79 : 0.715)), LU[l].k, dt);
    if (ed > 0.01 && strati[scena.qv]) {
      const [a, b, c, d, r] = finestra(y0, ed, via),
        R0 = new Path2D();
      R0.roundRect ? R0.roundRect(a, b, c, d, r) : R0.rect(a, b, c, d);
      g.save();
      g.clip(R0);
      mondo(scena.qv, scena.cx, t, z, x);
      if (ed < 1) (g.globalAlpha = 1 - ed), (g.fillStyle = "#060a07"), g.fillRect(0, 0, W, H);
      g.restore();
      g.setTransform(DP, 0, 0, DP, 0, 0);
      g.globalAlpha = ed * (1 - via);
      g.lineWidth = 2;
      g.strokeStyle = "rgba(255,255,255,.16)";
      g.stroke(R0);
    }
    g.globalAlpha = 1 - via;
    /* l'ombra che lo tiene a terra */
    if (ed < 1) {
      g.save();
      g.translate(x, y0);
      g.scale(1, 0.22);
      const a = g.createRadialGradient(0, 0, 0, 0, 0, 78 * k);
      a.addColorStop(0, "rgba(4,8,5,.96)");
      a.addColorStop(0.55, "rgba(4,8,5,.9)");
      a.addColorStop(1, "rgba(4,8,5,0)");
      g.globalAlpha = (1 - via) * (1 - ed);
      g.fillStyle = a;
      g.fillRect(-90 * k, -90 * k, 180 * k, 180 * k);
      g.restore();
    }
    g.globalAlpha = 1;
    g.fillStyle = "rgba(2,4,2,.62)";
    g.beginPath();
    g.ellipse(x, y0 + 4, 42 * k, 4 * k, 0, 0, 7);
    g.fill();
    /* ognuno entra a modo suo: il napoletano col kickflip, la punk cade dall'alto, il romano in capriola */
    const su = n === 1 ? (1 - q * q) * H * 0.62 : Math.sin(q * Math.PI) * H * 0.13;
    if (q < 1) {
      g.strokeStyle = LU[l].k;
      g.lineCap = "round";
      for (let i = 0; i < 12; i++) {
        const a = ((i * 0.618) % 1) - 0.5,
          f = (i * 0.37) % 1;
        g.globalAlpha = (1 - q) * 0.7;
        g.lineWidth = 2 + f * 5;
        g.beginPath();
        if (n === 1) g.moveTo(x + a * 130 * k, y0 - su - 90 * k - f * 90), g.lineTo(x + a * 130 * k, y0 - su - 190 * k - f * 160);
        else {
          const d = n ? 1 : -1;
          g.moveTo(x + d * (50 * k + f * 60), y0 - su - (a + 0.5) * 110 * k), g.lineTo(x + d * (150 * k + f * 160), y0 - su - (a + 0.5) * 110 * k);
        }
        g.stroke();
      }
      g.globalAlpha = 1;
    }
    if (q >= 1 && !scena.bo) (scena.bo = 1), schizza(x, y0, LU[l].k, 46, 420), fai("terra");
    /* vivo anche da fermo: respira, sbatte gli occhi, guarda di qua e di là, e ogni tanto fa il gesto suo */
    const da = scena.t - scena.tc - 0.5,
      c = da % 7.2,
      re = Math.sin(t * 2.4),
      gesto = !via && da > 0 ? liscio(clamp(Math.min((c - 2.6) / 0.22, (4.7 - c) / 0.3), 0, 1)) : 0,
      giu = da > 0 && da < 0.18 ? 1 - da / 0.18 : 0,
      batte = (t % 3.7 < 0.11 || (t + 1.3) % 5.9 < 0.1) && gesto < 0.5,
      occhi = c > 5.3 && c < 6 ? "l" : c > 6.05 && c < 6.8 ? "r" : "",
      F = T.davanti,
      fermo = { ...F.fermo, b: [0, F.fermo.b[1] + re * 0.9 + giu * 14], md: [F.fermo.md[0] - giu * 8, F.fermo.md[1] + re * 0.8], ma: [F.fermo.ma[0] + giu * 8, F.fermo.ma[1] + Math.sin(t * 2.4 - 0.5) * 0.8] };
    let po = T.mescola(fermo, F["gesto" + n](t), gesto);
    if (q < 1) po = n === 1 ? P.presa : P.aria;
    if (via) {
      /* si abbassa, si gira, e dà la prima spinta */
      const g1 = clamp(tv / (VIA * 0.3), 0, 1),
        g2 = liscio(clamp((tv - VIA * 0.3) / (VIA * 0.3), 0, 1)),
        sp = clamp((tv - VIA * 0.6) / (VIA * 0.3), 0, 1);
      po = T.mescola(T.mescola(T.mescola(fermo, F.carica, Math.sin((g1 * Math.PI) / 2)), P.corre, g2), P.spinge, Math.sin(sp * Math.PI));
      if (sp > 0.2 && !scena.sp) (scena.sp = 1), fai("salto"), alza("polvere", x - 30 * k, y0 + 3, 12, 150, -60);
    }
    /* la stessa figura capovolta sull'asfalto bagnato */
    const come = {
      lato: q < 1 ? 1 : lato,
      gira: n % 3 === 0 && q < 1 ? q : 0,
      faccia: via ? (lato < 0.3 ? "v" : "s") : q < 1 ? "s" : gesto > 0.5 ? (l === "modena" ? "b" : "v") : batte ? "c" : occhi,
      fiato: re * 0.008 - giu * 0.05,
      testa: via ? 0 : Math.sin(t * 1.2) * 1.6 + (occhi === "l" ? -3 : occhi === "r" ? 3 : 0) + gesto * [5, -6, 7, 5, -5][n],
      piega: via ? 0 : Math.sin(t * 1.2 + 0.6) * 0.7,
      ruote: scena.cx / 4.2,
      vento: Math.sin(t * 2.3) * 0.028 + gesto * Math.sin(t * 9) * 0.03 - via * 0.14,
      alza: q < 1 ? (n === 1 ? 0.3 : 0.1) : Math.sin(t * 2.4 - 0.7) * 0.022 - giu * 0.14
    };
    if (!fatica && q >= 1 && !via && H >= 520) {
      g.save();
      g.beginPath();
      g.rect(0, y0 + 4, W, W > H ? H * 0.03 : 21);
      g.clip();
      g.globalAlpha = 0.3;
      g.translate(x, y0 + 6);
      g.scale(k, -k);
      T.disegna(g, l, po, t, come);
      g.restore();
    }
    g.save();
    g.translate(x, y0 + 3 - su);
    g.scale(k, k);
    if (n === 2 && q < 1) capriola(q);
    T.disegna(g, l, po, t, come);
    g.restore();
    scena.v = 345 * K * via * via;
    disPol(dt, y0);
    disSch(dt, y0 + 4);
    piove(t, y0, scena.cx, 0);
    scena.fx0 = x;
  };
  /* la figura ancora chiusa: un'ombra col bordo acceso */
  const OMBRA = '<svg viewBox="0 0 100 100"><path d="M50 12c-21 0-33 13-33 31 0 3-7 4-10 9 4 3 9 3 12 2 3 15 12 22 22 24l-2 5c-13 2-20 8-22 17h66c-2-9-9-15-22-17l-2-5c12-3 21-13 22-30 4 0 8-3 9-7-4-1-8-3-8-6C80 24 69 12 50 12z"/><path class="l" d="M42 40h16v-5a8 8 0 0 0-16 0zm-4 0h24v17H38z"/></svg>';
  const posto = q => {
    scena.q = q;
    el.querySelectorAll("[data-po]").forEach(b => b.setAttribute("aria-pressed", b.dataset.po === q));
    if (scena.passo === 2) {
      titolo(POSTI[q].n, aperta(q) ? POSTI[q].s + gocce7(q, prova(q)) : POSTI[q].chiusa, "#fff", POSTI[q].k);
      el.querySelector("[data-va]").disabled = !aperta(q);
    }
    prepara(scena.l || ORD[0], q).catch(() => 0);
  };
  const nome = l => LU[l].n;
  const titolo = (n, sotto, tx, k) => (el.querySelector(".sk-no").innerHTML = `<b style="--tx:${tx};--k:${k}">${n}</b><span>${sotto}</span>`);
  const scegli = (l, zitto) => {
    scena.l = l;
    scena.tc = scena.t;
    scena.bo = 0;
    sch = [];
    el.style.setProperty("--k", LU[l].k);
    titolo(nome(l), SKILLN[l], LU[l].tx || "#fff", LU[l].k);
    el.querySelectorAll("[data-fa]").forEach(b => b.setAttribute("aria-pressed", b.dataset.fa === l));
    zitto || fai(MOSSA[l]);
    prepara(l, scena.q).catch(() => 0);
  };
  /* i due passi della scelta: 1 chi, 2 dove */
  const passoScelta = n => {
    const S = scena,
      L = S.L,
      ui = el.querySelector(".sk-ui");
    S.passo = n;
    if (n === 2) {
      ui.innerHTML = `<div class="sk-ti">${window.DRPSKST ? '<div class="skst-m" role="group"><button type="button" aria-pressed="true">Città</button><button type="button" data-season aria-pressed="false">Season</button></div>' : "<h2>Dove skatei?</h2>"}<div class="sk-no" aria-live="polite"></div></div><div class="sk-gi"><div class="sk-fa sk-po">${citta()
        .map(q => `<button type="button" data-po="${q}" style="--k:${POSTI[q].k};background-image:url(${IMG("posto-" + q + ".webp")})"${!aperta(q) ? ` class="no" aria-label="${POSTI[q].n}, ancora chiusa"` : platino(q) ? ' class="pl"' : ""}>${aperta(q) ? "" : OMBRA}<span>${POSTI[q].n}</span></button>`)
        .join("")}</div><div class="sk-av"><button type="button" class="sk-ind" data-chi aria-label="Cambia skater"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><button type="button" class="btn" data-va>Skatea</button></div></div>`;
      /* il film e i tubi arrivano mentre si sceglie dove: quando si parte ci sono già */
      for (const f of [window.DRPSKFILM, window.DRPSKACQ]) f && f.prepara({ W, H, K, DP, l: S.l, T, carica }).catch(() => 0);
      return posto(S.q);
    }
    if (!aperta(S.q)) S.q = "napoli";
    ui.innerHTML = `<div class="sk-ti"><h2>Con quale vuoi skateare?</h2><div class="sk-no" aria-live="polite"></div></div><div class="sk-gi"><div class="sk-fa">${L.map(
      l =>
        `<button type="button" data-fa="${l}" aria-label="${nome(l)}" style="--k:${LU[l].k};--sc:${LU[l].sc}"><canvas width="220" height="220"></canvas></button>`
    ).join("")}${citta()
      .filter(q => LU[q] && LU[q].citta === q && !L.includes(q))
      .map(q => `<button type="button" class="no" data-arriva aria-label="Lo skater di ${POSTI[q].n}, si vince lì" style="--k:${LU[q].k};--sc:#1a1230">${OMBRA}<span>${POSTI[q].n}</span></button>`)
      .join("")}</div><button type="button" class="btn" data-dove>Scegli dove</button></div>`;
    scegli(S.l || (L.includes(ultimo) ? ultimo : L[0]), 1);
    L.forEach(async l => {
      await prepara(l, S.q).catch(() => 0);
      const c = el.querySelector(`[data-fa=${l}] canvas`);
      if (c && scena === S) T.faccia(c.getContext("2d"), l, { napoli: 108, modena: 110, roma: 118, bologna: 112, genova: 112 }[l], { napoli: 138, modena: 150, roma: 146, bologna: 146, genova: 132 }[l], { napoli: 156, modena: 128, roma: 128, bologna: 138, genova: 136 }[l]);
    });
  };
  const apriScelta = async () => {
    chiudiMappa();
    musica("");
    const L = chi();
    if (A) str && (str.gain.value = 0);
    el.dataset.s = "scelta";
    scena = { k: "scelta", L, t: 0, tc: 0, v: 0, va: "", q: citta().includes(dove) ? dove : "napoli" };
    passoScelta(1);
  };

  /* ---------- LA SEASON (skatestagione.js): dieci date su una strada che sale. Qui le si dà quello che le serve, e le corse finite tornano da lei ---------- */
  const apriSeason = () => {
    const ST = window.DRPSKST;
    if (!ST) return apriScelta();
    chiudiMappa();
    musica("");
    str && (str.gain.value = 0);
    el.querySelector(".sk-co").className = "sk-co";
    el.querySelector(".sk-ui").innerHTML = "";
    el.dataset.s = "season";
    const L = chi();
    L.includes(ultimo) || (ultimo = L[0]);
    scena = { k: "season", l: ultimo, q: dove, t: 0, v: 0 };
    const S = scena;
    ST.apri({
      casa: el,
      R,
      LU,
      SKILLN,
      chi,
      nome,
      fai,
      l: () => ultimo,
      scegli: l => ((ultimo = l), (S.l = l)),
      skater: (l, q) => prepara(l, q),
      corsa: (l, q, o) => corri(l, q, 0, o).catch(() => vivo && apriSeason()),
      livelli: () => apriScelta().then(() => passoScelta(2))
    });
  };
  /* ---------- LA MAPPA DELLA CITTÀ: quella di Drop the silence (giocogoccia.js). In basso la goccia tocca l'asfalto, gli schizzi sono le strade, si sale di quartiere in quartiere fino al platino ---------- */
  const aperte1 = new Set();
  let GC = null,
    RIV = null; // la mappa aperta: {Q, fili, nodi, url, m}
  const chiudiMappa = () => {
    if (!RIV) return;
    RIV.url && URL.revokeObjectURL(RIV.url);
    RIV = null;
    const m = el && el.querySelector(".sk-ma");
    m && m.remove();
    const a = el && el.querySelector(".mvtop a");
    a && (a.textContent = "← Home");
  };
  const tornaCitta = () => {
    const q = scena.q,
      l = scena.l;
    dove = q;
    apriScelta();
    scena.l = l;
    passoScelta(2);
  };
  /* i tre quartieri uno sopra all'altro, in una foto sola: fa da fondo e si vede dentro all'acqua */
  const salita = async (q, w, h) => {
    const Z = [1, 2, 3].filter(z => z <= (POSTI[q].zone || 1)),
      I = await Promise.all(Z.map(z => carica((POSTI[q].file || q) + (z > 1 ? z : "") + "-lontano").catch(() => null))),
      c = foglio(w, h),
      x = c.getContext("2d"),
      n = I.length,
      p = h / (n - (n - 1) * 0.3); // ogni quartiere, con un po' di quello dopo sopra
    x.fillStyle = "#070b12";
    x.fillRect(0, 0, w, h);
    for (let i = n - 1; i >= 0; i--) {
      const im = I[i];
      if (!im) continue;
      const t = foglio(w, p),
        y = t.getContext("2d"),
        s = Math.max(w / im.width, p / im.height),
        a = y.createLinearGradient(0, 0, 0, p);
      y.drawImage(im, (w - im.width * s) * (PUNTO[q] || [0.5, 0.5, 0.5])[i], p - im.height * s, im.width * s, im.height * s);
      if (i < n - 1) {
        y.globalCompositeOperation = "destination-in";
        a.addColorStop(0, "rgba(0,0,0,0)");
        a.addColorStop(0.28, "#000");
        y.fillStyle = a;
        y.fillRect(0, 0, w, p);
      }
      x.drawImage(t, 0, h - p - i * p * 0.7);
      t.width = 0;
    }
    /* un velo di notte: le strade si leggono, la città resta accesa */
    x.fillStyle = "rgba(5,9,16,.34)";
    x.fillRect(0, 0, w, h);
    const url = await new Promise(ok => c.toBlob(b => ok(b && URL.createObjectURL(b)), "image/jpeg", 0.86));
    c.width = 0;
    return url;
  };
  /* quale pezzo di ogni quartiere si vede sul telefono: 0 sinistra, 1 destra */
  const PUNTO = { milano: [0.5, 0.42, 0.5], napoli: [0.5, 0.48, 0.62], roma: [0.5, 0.7, 0.5], pavia: [0.5, 0.5, 0.34], bologna: [0.5, 0.5, 0.5], genova: [0.5, 0.5, 0.45] };
  const apriMappa = async (l, q, da) => {
    const S = (scena = { k: "mappa", l, q, da, t: 0, v: 0 });
    ultimo = l;
    dove = q;
    come = {};
    musica("");
    str && (str.gain.value = 0);
    chiudiMappa();
    el.querySelector(".sk-co").className = "sk-co";
    el.querySelector(".sk-ui").innerHTML = "";
    el.dataset.s = "mappa";
    el.style.setProperty("--k", POSTI[q].k);
    /* il film e i tubi arrivano mentre si sceglie la strada */
    for (const f of [window.DRPSKFILM, window.DRPSKACQ]) f && f.prepara({ W, H, K, DP, l, T, carica }).catch(() => 0);
    prepara(l, q).catch(() => 0);
    GC = GC || window.DRPGC({ raf });
    const M = R.mappa(q),
      fatti = Math.min(R.PROVE, tappe()[q] || 0),
      V = R.segue(fatti, strade()[q]),
      ap = R.aperte(q, fatti, V),
      tutto = fatti >= R.PROVE,
      PASSI = 96,
      BASE = 190,
      LARGA = Math.min(W, 520),
      alt = (R.PROVE - 1) * PASSI + 60 + BASE + 300,
      y = r => alt - 60 - BASE - r * PASSI,
      presa = (r, c) => r < fatti && (V[r] === String(c) || V[r] === "-"),
      ora = (r, c) => r === fatti && ap.includes(c),
      X = v => LARGA * (0.04 + v * 0.92),
      base = { x: LARGA / 2, y: y(0) + 150 },
      fili = [],
      nodi = [],
      filo = (a0, a, x0, y0, x1, y1, st, t, r0 = 9, r1 = 9) => {
        const d = x1 - x0,
          h = y0 - y1;
        fili.push({ da: a0, a, b: [x0, y0, x0 + d * 0.1, y0 - h * 0.5, x1 - d * 0.2, y1 + h * 0.42, x1, y1], s: st, r0, r1, t0: t, t1: t + 1 });
      };
    let h = "";
    M.forEach((riga, r) =>
      riga.forEach((n, c) => {
        if (!n) return;
        const st = presa(r, c) ? "fa" : ora(r, c) ? "ora" : tutto ? "fa" : "",
          x = X(n.x),
          qui = r === fatti - 1 && V[r] === String(c);
        nodi.push({ n: r + "." + c, x, y: y(r), r: 22, s: st, t: r + 1 });
        h += `<button type="button" class="sk-np ${st}${n.t ? " to" : ""}" data-piano="${r}" data-strada="${c}" style="left:${x}px;top:${y(r)}px;--r:${r}" ${st ? "" : "disabled"} aria-label="Livello ${r + 1}${n.t ? ", tosto, due carte" : ""}${st === "fa" ? ", vinto" : ""}"><img src="ten/${n.t ? "n-e" : "n-b"}.webp?v=1" alt=""><b>${r + 1}</b></button>`;
        if (!r) filo("giu", "0." + c, base.x + (x - base.x) * 0.34, base.y - 4, x, y(0), st, 0, 11, 9);
        if (r === R.PROVE - 1) filo(r + "." + c, "platino", x, y(r), LARGA / 2, y(r) - 92, tutto ? "fa" : "", r + 1);
        else n.v.forEach(d => filo(r + "." + c, r + 1 + "." + d, x, y(r), X(M[r + 1][d].x), y(r + 1), presa(r, c) && presa(r + 1, d) ? "fa" : (qui || (V[r] === "-" && presa(r, c))) && ora(r + 1, d) ? "ora" : "", r + 1));
      })
    );
    const url = await salita(q, LARGA, alt);
    if (!vivo || scena !== S) return url && URL.revokeObjectURL(url);
    const u = V[fatti - 1],
      sta = fatti ? M[fatti - 1][u] || M[fatti - 1][1] || M[fatti - 1].find(Boolean) : null, // dov'è arrivato
      /* lui sta di fianco alla sua tappa, dal lato dove non copre le prossime */
      XX = sta && X(sta.x),
      AV = sta && fatti < R.PROVE ? ap.map(c => X(M[fatti][c].x)) : [],
      lato = sta && (XX < 74 ? 1 : XX > LARGA - 74 ? -1 : AV.reduce((a, x) => a + Math.max(0, 70 - Math.abs(x - XX - 46)), 0) > AV.reduce((a, x) => a + Math.max(0, 70 - Math.abs(x - XX + 46)), 0) ? -1 : 1),
      cad = !fatti && !piano.matches && !aperte1.has(q),
      m = document.createElement("div");
    aperte1.add(q);
    m.className = "sk-ma" + (cad ? " cade" : "");
    m.innerHTML = `<div class="sk-mt"><h2>${POSTI[q].n}</h2>${gocce7(q, prova(q))}</div><div class="sk-mm" style="height:${alt}px;width:${LARGA}px"><i class="sk-mf" style="background-image:url(${url})"></i><canvas class="sk-mc" aria-hidden="true"></canvas><i class="sk-pt${tutto ? " si" : ""}" style="top:${y(R.PROVE - 1) - 118}px"><svg viewBox="0 0 24 25.5"><path d="${GOC}"/></svg></i>${h}<canvas class="sk-io" width="276" height="330" style="left:${sta ? XX + lato * 46 : base.x}px;top:${sta ? y(fatti - 1) + 26 : base.y - 8}px" aria-hidden="true"></canvas></div><p class="sk-ml"><img src="ten/n-e.webp?v=1" alt=""><b>Tosta</b>, due carte</p>`;
    el.insertBefore(m, el.querySelector(".sk-co"));
    el.querySelector(".mvtop a").textContent = "← Città";
    const Q = { W: LARGA, H: alt, LW: LARGA, LH: alt, src: url || "", col: POSTI[q].k };
    RIV = { Q, fili, nodi, url, m };
    m.style.backgroundImage = `linear-gradient(rgba(5,8,12,.8),rgba(5,8,12,.8)),url(${url})`;
    m.scrollTop = fatti ? y(Math.min(fatti, R.PROVE - 1)) - m.clientHeight * 0.5 : m.scrollHeight;
    suTavola(l);
    GC.disegna(m.querySelector(".sk-mc"), { ...Q, fili, nodi, base, seme: 11 + q.length * 7, vista: [m.scrollTop, m.scrollTop + m.clientHeight], dura: 1150, cade: cad ? () => cadeGiu(m, base) : null });
    if (cad) setTimeout(() => m.classList.remove("cade"), 6000); // qualunque cosa succeda, le tappe si toccano
  };
  /* lo skater sulla mappa, sulla sua tavola */
  const suTavola = async l => {
    await prepara(l, scena.q).catch(() => 0);
    const c = el.querySelector(".sk-io");
    if (!c || !T.pronto(l)) return;
    const x = c.getContext("2d");
    x.translate(138, 310);
    x.scale(1.75, 1.75);
    T.disegna(x, l, T.pose.fermo || T.pose.corre, 0, { lato: 0, faccia: "s" });
  };
  const cadeGiu = async (m, base) => {
    if (!RIV) return;
    const c = document.createElement("canvas"),
      mm = m.querySelector(".sk-mm");
    c.className = "sk-goc";
    c.style.left = base.x - 32 + "px";
    GC.goccia(c, RIV.Q);
    mm.append(c);
    await c.animate([{ transform: `translateY(${m.scrollTop - 92}px) scale(1.1,.9)` }, { transform: `translateY(${base.y - 74}px) scale(.86,1.16)` }], { duration: 560, easing: "cubic-bezier(.5,0,.9,.6)", fill: "both" }).finished;
    c.remove();
    if (!m.isConnected) return;
    fai("piena");
    m.classList.add("toccata");
    setTimeout(() => m.classList.remove("cade"), 1500);
  };
  /* la strada scelta si riempie, lui ci salta sopra, e si corre */
  const vaiTappa = b => {
    const S = scena,
      r = +b.dataset.piano,
      c = +b.dataset.strada;
    if (S.va || !RIV) return;
    S.va = 1;
    const o = { n: r + 1, c, tosto: R.mappa(S.q)[r][c].t },
      { Q, fili, nodi, m } = RIV,
      f = b.classList.contains("ora") && fili.find(f => f.a === r + "." + c && f.s === "ora"),
      io = m.querySelector(".sk-io");
    fai("salto");
    if (!piano.matches) {
      if (f) {
        const t = document.createElement("canvas");
        t.className = "sk-ri";
        m.querySelector(".sk-mc").after(t);
        GC.rivolo(t, f, nodi.find(n => n.n === r + "." + c), { ...Q, dura: 320 });
      }
      b.animate([{ transform: "none" }, { transform: "scale(.8)" }, { transform: "scale(1.25)" }, { transform: "none" }], { duration: 320 });
      const dx = parseFloat(b.style.left) - parseFloat(io.style.left),
        dy = parseFloat(b.style.top) - 20 - parseFloat(io.style.top);
      if (Math.abs(dy) < m.clientHeight)
        io.animate([{ transform: "none" }, { transform: "scale(1.15,.8)", offset: 0.15 }, { transform: `translate(${dx * 0.5}px,${dy * 0.5 - 50}px) scale(.94,1.12) rotate(-14deg)`, offset: 0.55 }, { transform: `translate(${dx}px,${dy}px) scale(1.12,.86)`, offset: 0.9 }, { transform: `translate(${dx}px,${dy}px)` }], { duration: 430, fill: "forwards", easing: "ease-in-out" });
    }
    setTimeout(() => {
      if (!vivo || scena !== S) return;
      colata(LU[S.l].k, () => vivo && scena === S && corri(S.l, S.q, S.da, o).catch(() => apriScelta()));
    }, piano.matches ? 0 : 440);
  };

  /* ---------- la corsa ---------- */
  /* quante volte di fila si è perso qui: k = città-livello, d = 1 persa, 0 vinta */
  const cadute = (k, d) => {
    let o = {};
    try {
      o = JSON.parse(localStorage.getItem("jerks-skp")) || {};
      if (d !== undefined) (o[k] = d ? Math.min(5, (o[k] || 0) + 1) : 0), o[k] || delete o[k], localStorage.setItem("jerks-skp", JSON.stringify(o));
    } catch (_) {}
    return o[k] || 0;
  };
  /* come = {n livello, c strada sulla mappa, tosto, seme pista fissa, esito: a chi dirlo al posto di livelli e record (la season)} */
  let come = {};
  /* vita = la corsa appena persa: stessa pista, da un pezzo prima (R.rialza) */
  const corri = async (l, q, da, o1, vita) => {
    o1 && (come = o1);
    const C0 = come;
    ultimo = l;
    dove = q;
    /* chi ha faticato nella corsa prima riparte con un disegno più leggero */
    if (fatica && DP > 1.35) misure();
    const n = C0.n || prova(q),
      primo = da && !viste.size,
      AQ = !vita && window.DRPSKFILM && !usciti.has(q + "-" + n) && window.DRPSKACQ,
      FM = (primo || AQ) && window.DRPSKFILM,
      [o, film, acq] = await Promise.all([prepara(l, q), FM && FM.prepara({ W, H, K, DP, l, carica }).then(() => FM, () => null), AQ && AQ.prepara({ W, H, K, DP, l, T, carica }).then(() => AQ, () => null)]);
    /* mentre si caricava si è scelto altro: vale l'ultima */
    if (!vivo || dove !== q || ultimo !== l || come !== C0) return;
    chiudiMappa();
    libera([q]);
    casse.libera();
    REC.scarica(q + "-" + n, 10);
    window.DRPAIU && window.DRPAIU.strada.pronti();
    el.dataset.s = "corsa";
    el.style.setProperty("--k", LU[l].k);
    el.querySelector(".sk-ui").innerHTML = "";
    const seme = vita ? vita.seme : C0.seme || window.DRPSKSEME || Math.floor(Math.random() * 1e9) + 1,
      p = R.pista(q, seme, n, l, vita ? !!vita.p.carta : !C0.esito && trovabile(q, n));
    /* NESSUN LIVELLO È UN MURO: dalla seconda sconfitta di fila ogni volta serve il 5% in meno, fino al 20%. Non si dice. Vinto il livello, si torna alla misura piena */
    p.intero = p.serve;
    p.serve = Math.round(p.serve * (C0.tosto ? R.TOSTO : 1) * (1 - 0.05 * clamp(cadute(q + "-" + (C0.esito ? "s" : "") + n) - 1, 0, 4)));
    if (vita) p.serve = vita.p.serve;
    sch = [];
    scena = { k: "corsa", l, q, o, p, seme, s: vita ? R.rialza(p, vita.s) : R.nuovo(p), t: 0, res: 0, P: T.pose.corre, v: 0, tocco: false, giu: false, pieno: 0, scossa: 0, cam: 0, spi: 1.2, ri: 0, serie: 0, su: [], piena: false, tf: 0, zo: 1.5, tr: 0, scia: [], vento: 0, alza: 0, acc: 0, parla: null, oro: REC.oro(q + "-" + n), n, onde: [], muri: [], luci: 0, lar: 0, filo: 0, ultimo: -9 };
    scena.come = C0;
    /* i consigli del Drop Pass (passcoach.js): mai nella season, e mai di nuovo nei record se hanno parlato prima della vita extra */
    scena.co = vita ? vita.co : 0;
    scena.all = window.DRPALL && window.DRPALL.acceso() && !C0.esito ? window.DRPALL.skate({ el, R, Z: scena }) : null;
    vita ? (scena.tf = FUGA) : (scena.s.x = -FUGA * 345);
    if ((film && (primo || acq)) || (da && !window.DRPSKFILM && !viste.has(l))) {
      viste.add(l);
      scena.film = film;
      scena.lab = scena.conLab = film && acq && acq.apri({ liv: n, citta: q, l, T, oro: scena.oro });
      /* il film intero la prima volta; dopo si parte già dentro ai tubi */
      scena.st = primo || !scena.lab ? 0 : film.taglio;
      if (scena.st) for (let i = 0; i < 40 && !scena.lab.scalda(); i++);
      scena.narra = true;
      el.querySelector(".sk-ui").innerHTML = '<button class="hbtn sk-salta" data-salta>Salta</button>';
    }
    /* il vantaggio dei primi dieci: si parte con lo scatto già acceso */
    if (scena.oro && !vita) scena.s.turbo = R.TURBO;
    /* arriva dalla scelta: riprende da dov'era, la città non salta */
    if (da) (scena.da = da.x), (scena.sf = da.cx - (scena.s.x - da.x / K));
    musica(l);
  };
  /* le parole della storia: grandi, sull'asfalto, una frase alla volta */
  const narra = (d, k) => {
    const a = clamp(Math.min(k / 0.25, 1), 0, 1);
    g.save();
    g.setTransform(DP, 0, 0, DP, 0, 0);
    const c = Math.round(W > H ? clamp(H * 0.072, 20, 34) : clamp(W * 0.074, 22, 38));
    g.font = `800 ${c}px Archivo, system-ui, sans-serif`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    /* righe pari: mai una parola da sola sotto */
    const tot = g.measureText(d).width,
      lar = Math.min(W * 0.86, (tot / Math.ceil(tot / (W * 0.84))) * 1.16),
      R1 = [""];
    for (const w of d.split(" ")) {
      const q = (R1[R1.length - 1] + " " + w).trim();
      g.measureText(q).width > lar && R1[R1.length - 1] ? R1.push(w) : (R1[R1.length - 1] = q);
    }
    const y = W > H ? H * 0.915 : H * 0.865;
    g.globalAlpha = a;
    g.lineJoin = "round";
    g.lineWidth = c * 0.3;
    g.strokeStyle = "rgba(4,6,9,.85)";
    g.fillStyle = "#fff6e2";
    R1.forEach((q, i) => {
      const yy = y + (i - (R1.length - 1) / 2) * c * 1.14 + (1 - a) * 10;
      g.strokeText(q, W / 2, yy);
      g.fillText(q, W / 2, yy);
    });
    g.restore();
  };
  /* il divieto: un foglio appiccicato al muro, la tavola sbarrata */
  const divieto = q => {
    const k = 1 - (1 - clamp(q.t / 0.16, 0, 1)) ** 3;
    g.rotate(-0.05);
    g.scale(1.5 - 0.5 * k, 1.5 - 0.5 * k);
    g.globalAlpha = k;
    g.fillStyle = "rgba(0,0,0,.5)";
    g.fillRect(-0.68, -0.92, 1.44, 1.94);
    g.fillStyle = "#e9dfc8";
    g.fillRect(-0.72, -0.97, 1.44, 1.94);
    g.fillStyle = "#14100c";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.save();
    g.scale(0.01, 0.01);
    g.font = "900 27px Archivo, system-ui, sans-serif";
    g.fillText("SKATE", 0, 55, 124);
    g.fillText("VIETATO", 0, 80, 124);
    g.restore();
    /* una tavola, di profilo */
    g.strokeStyle = "#14100c";
    g.lineWidth = 0.1;
    g.lineCap = g.lineJoin = "round";
    g.beginPath();
    g.moveTo(-0.31, -0.45);
    g.lineTo(-0.2, -0.35);
    g.lineTo(0.34, -0.35);
    g.lineTo(0.45, -0.45);
    g.stroke();
    g.beginPath();
    g.arc(-0.1, -0.2, 0.085, 0, 7);
    g.arc(0.24, -0.2, 0.085, 0, 7);
    g.fill();
    g.strokeStyle = "#d5202c";
    g.lineWidth = 0.1;
    g.beginPath();
    g.arc(0.07, -0.32, 0.5, 0, 7);
    g.moveTo(-0.28, 0.03);
    g.lineTo(0.42, -0.67);
    g.stroke();
  };
  /* la goccia dipinta: sale dal basso una passata alla volta, e quando la città si accende brilla */
  const dipinta = q => {
    const S = sagoma(1),
      f = clamp(q.su, 0, 1);
    if (f <= 0) return;
    if (q.luce > 0) {
      const l = g.createRadialGradient(0, 0, 0.5, 0, 0, 2.3);
      l.addColorStop(0, q.c);
      l.addColorStop(1, "rgba(0,0,0,0)");
      g.globalCompositeOperation = "lighter";
      g.globalAlpha = 0.4 * q.luce;
      g.fillStyle = l;
      g.fillRect(-2.4, -2.4, 4.8, 4.8);
      g.globalCompositeOperation = "source-over";
      g.globalAlpha = 1;
    }
    /* le colature */
    g.fillStyle = q.c;
    [[-0.52, 0.5], [-0.14, 1], [0.2, 0.62], [0.58, 0.85]].forEach(([x, l], i) => {
      const k = clamp((q.t - 0.5 - i * 0.3) / 2.4, 0, 1) * l * 0.62;
      g.beginPath();
      g.roundRect(x - 0.05, 0.75, 0.1, 0.25 + k, 0.05);
      g.fill();
    });
    g.save();
    g.beginPath();
    /* il bordo della passata ondeggia, come la vernice fresca */
    const y = 1.2 - f * 2.95;
    g.moveTo(-1.3, 1.4);
    g.lineTo(-1.3, y);
    for (let i = 0; i <= 12; i++) g.lineTo(-1.3 + (i * 2.6) / 12, y + Math.sin(i * 1.9 + q.t * 9) * 0.07 * (f < 1 ? 1 : 0));
    g.lineTo(1.3, 1.4);
    g.clip();
    g.lineWidth = 0.13;
    g.lineJoin = "round";
    g.strokeStyle = "#05070a";
    g.stroke(S);
    g.fill(S);
    g.fillStyle = "rgba(0,0,0,.16)";
    g.save();
    g.clip(S);
    g.beginPath();
    g.ellipse(0.34, 0.3, 1.1, 1.2, 0, 0, 7);
    g.ellipse(-0.16, -0.08, 1.1, 1.2, 0, 0, 7);
    g.fill("evenodd");
    g.restore();
    g.strokeStyle = "rgba(255,255,255,.85)";
    g.lineWidth = 0.11;
    g.lineCap = "round";
    g.beginPath();
    g.arc(0, 0.12, 0.7, 2.5, 3.5);
    g.stroke();
    g.restore();
  };
  /* IL FILM DELLA FUGA (skatefilm.js): l'acquedotto, le guardie, la strada bagnata. Dove si vede la città la disegna il gioco, così l'ultimo fotogramma è già la corsa */
  /* L'ACQUEDOTTO (Luca: "per ogni fuga ci sta uno skill gap di uscita", "come se fossero dei piccoli labirinti tutti quanti fatti di acciaio"): sta in skateacqua.js. Il film si ferma ai tubi, si gioca, e da lì il film riprende. Chi esce pulito parte con le guardie lontane e una o due lattine già nella goccia */
  const neiTubi = Z => !!Z && !!Z.lab && Z.st !== undefined && Z.st >= Z.film.taglio - 0.011;
  const SUONA = { salto: "salto", terra: "terra", spinta: "sale", bene: "gira", male: "volo", giu: "sale", vola: "volo", giro: "gira", inciampa: "cade", urto: "cade", frena: "striscia", preso: "sirena", fuori: "volo", parete: "terra" },
    BATTE = { parete: 30, urto: [40, 30, 50], fuori: [20, 40, 30] };
  /* dal film ai tubi e ritorno: l'ultimo fotogramma si scioglie nel primo di dopo */
  const velo = (Z, dt) => {
    const v = Z.velo;
    if (!v) return;
    if (dt < 0 || (v.t += dt) > 0.3 || v.c.width !== cv.width || v.c.height !== cv.height) return void (Z.velo = null);
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalAlpha = 1 - liscio(v.t / 0.3);
    g.drawImage(v.c, 0, 0);
    g.globalAlpha = 1;
    g.setTransform(DP, 0, 0, DP, 0, 0);
  };
  const ferma = Z => {
    const c = foglio(cv.width, cv.height);
    c.getContext("2d").drawImage(cv, 0, 0);
    Z.velo = { c, t: 0 };
  };
  const tubi = (Z, dt) => {
    const M = Z.lab;
    if (!Z.tl && Z.conFilm) ferma(Z);
    Z.tl = (Z.tl || 0) + dt;
    M.passo(dt);
    for (const e of M.ev) {
      if (e === "goccia") fai("goccia", (Z.gl = (Z.gl || 0) + 1));
      else if (e === "schizzo") sciacqua();
      else SUONA[e] && fai(SUONA[e]);
      BATTE[e] && batti(BATTE[e]);
      e === "urto" && botta(Z, 0.8);
    }
    M.ev.length = 0;
    g.setTransform(DP, 0, 0, DP, 0, 0);
    M.disegna(g, dt);
    velo(Z, dt);
    g.setTransform(DP, 0, 0, DP, 0, 0);
    disDita(Z, dt);
    sch = [];
    /* la sola cosa da sapere, e solo nel primo */
    if (Z.n < 3 && Z.tl < 3.4) {
      g.globalAlpha = clamp(Math.min(Z.tl - 0.3, 3.4 - Z.tl) * 4, 0, 1);
      const c = Math.round(W > H ? clamp(H * 0.08, 20, 38) : clamp(W * 0.08, 22, 42)),
        y = H * (W > H ? 0.915 : 0.885);
      g.font = `900 ${c}px Archivo, system-ui, sans-serif`;
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.lineJoin = "round";
      g.lineWidth = c * 0.3;
      g.strokeStyle = "rgba(4,6,9,.88)";
      g.fillStyle = "#fff6e2";
      g.strokeText("Segui l'acqua.", W / 2, y);
      g.fillText("Segui l'acqua.", W / 2, y);
      g.globalAlpha = 1;
    }
    if (!M.fine && !Z.salta) return;
    usciti.add(Z.q + "-" + Z.n);
    if (M.fine) {
      Z.dote = M.fine.distacco > 0.9 ? 2 : M.fine.distacco > 0.45 ? 1 : 0;
      Z.s.guai = 0.2 * (1 - M.fine.distacco);
    }
    Z.salta = false;
    Z.lab = null;
    Z.st = Z.film.taglio;
    Z.uscito = Z.t;
    ferma(Z);
    ditate.length = 0;
  };
  const ilFilm = (t, dt) => {
    const Z = scena,
      s = Z.s,
      F = Z.film,
      LA = Z.lab,
      fx = W * (W > H ? 0.66 : 0.74),
      xe = -(FUGA - GRIDO) * 345;
    if (neiTubi(Z)) return tubi(Z, dt);
    LA && LA.scalda();
    const fino = LA ? F.taglio - 0.01 : F.dura;
    let u = (Z.st = Math.min(fino, Z.st + Math.min(dt, 0.05)));
    if (Z.salta) (u = Z.st = fino), (Z.salta = false);
    const x = u < F.dura ? F.citta(u) : 0;
    Z.bassa = liscio(GRIDO / 1.6);
    Z.fx = fx;
    Z.v = 0;
    if (x !== null) {
      s.x = xe + x;
      s.y = 0;
      Z.cx = s.x - fx / K;
      Z.y0 = mondo(Z.q, Z.cx + (Z.sf || 0), t, ZF(), fx, 1, 1.3);
      g.setTransform(DP, 0, 0, DP, 0, 0);
    }
    if (u < F.dura) Z.conFilm = 1;
    if (u < F.dura) return velo(Z, F.disegna(g, u, dt, { W, H, K, DP, l: Z.l, T, labirinto: !!Z.conLab, suono: n => (n === "pozza" ? sciacqua() : fai(n)) }) || dt);
    if (A) (MU.gain.value = 0.8), (FI.frequency.value = 480);
    Z.st = Z.film = undefined;
    Z.pio = 0.7;
    Z.luci = 1;
    Z.lar = 1.3;
    Z.tf = GRIDO - 1e-4;
    Z.daFilm = 1;
  };
  const storia = (t, dt) => {
    const Z = scena,
      s = Z.s,
      S = STORIA,
      P = T.pose,
      L = (Z.L = Z.L || incastro(Z.l, Z.q)),
      a = Z.st,
      oriz = W > H,
      fx = W * (oriz ? 0.66 : 0.74),
      xe = -(FUGA - GRIDO) * 345;
    let u = (Z.st = Math.min(S.fine, a + Math.min(dt, 0.05)));
    if (Z.salta) (u = Z.st = S.fine), (Z.salta = false);
    const ora1 = x => a < x && u >= x,
      tra = (x, y) => liscio(clamp((u - x) / (y - x), 0, 1));
    /* fermo sul muro, e nell'ultimo mezzo secondo scatta alla velocità della fuga */
    s.x = xe - 345 * 0.25 + 345 * Math.max(0, u - S.fine + 0.5) ** 2;
    s.y = 0;
    Z.bassa = liscio(GRIDO / 1.6);
    const zoom = 1 + (ZF() - 1) * tra(S.scende - 0.3, S.dipinge),
      luce = tra(S.accende, S.accende + 0.5),
      cx = s.x - fx / K,
      cm = (xe - 345 * 0.25 - fx / K) * 0.6,
      y0 = mondo(Z.q, cx + (Z.sf || 0), t, zoom, fx, luce, luce ? Math.min(1.3, (u - S.accende) * 1.7) : 0),
      W0 = (-fx * (1 - zoom)) / zoom,
      Wz = (W - fx * (1 - zoom)) / zoom,
      X = x => (x - cx) * K,
      Y = y => y0 - y * K,
      gx = W * (oriz ? 0.45 : 0.4), // dove sta il muro dipinto
      mx = cm + gx / K;
    Z.fx = fx;
    Z.y0 = y0;
    Z.cx = cx;
    Z.v = 0;
    /* la città spenta */
    g.fillStyle = `rgba(3,5,9,${0.5 * (1 - luce)})`;
    g.fillRect(W0 - 9, -H * 2, Wz - W0 + 18, H * 5);
    const gy = oriz ? 176 : 214,
      gr = oriz ? 74 : 92;
    if (ora1(S.foglio)) Z.muri.push({ dis: divieto, t: 0, x: mx, y: gy - 22, r: oriz ? 48 : 58 }), fai("tasto");
    if (ora1(S.dipinge)) Z.muri.push((Z.goccia = { dis: dipinta, t: 0, x: mx, y: gy, r: gr, c: L.k, su: 0, luce: 0 }));
    if (Z.goccia) {
      const k = clamp((u - S.dipinge) / (S.accende - S.dipinge - 0.1), 0, 1);
      Z.goccia.su = k;
      Z.goccia.luce = luce;
    }
    disMuri(Z, cx, y0, dt, W0, Wz);
    /* LA GUARDIA: entra da destra, appiccica il divieto e se ne va */
    if (u < S.scende + 0.4) {
      const x0 = W + 70 * K,
        xm = gx + 84 * K,
        arr = clamp((u - 0.2) / 1.3, 0, 1),
        via = clamp((u - 2.45) / 1.6, 0, 1),
        x = x0 + (xm - x0) * (1 - (1 - arr) ** 1.6) + (-90 * K - xm) * via ** 1.3,
        att = clamp(Math.min((u - 1.5) / 0.25, (2.5 - u) / 0.2), 0, 1),
        f = t * 9,
        gamba = a => [Math.cos(a) * 12, -Math.max(0, Math.sin(a)) * 9, Math.cos(a) * 12],
        passo = { b: [0, -30 - Math.abs(Math.sin(f)) * 2], s: 6, c: -4, pd: gamba(f), pa: gamba(f + Math.PI), md: [Math.cos(f) * -10, 27], ma: [24, 2], t: [0, 0, 0] },
        fisso = { b: [0, -31], s: 2, c: -14, pd: [-9, 0, 0], pa: [9, 0, 0], md: [14, -26 + Math.sin(t * 22) * 3], ma: [20, -30], t: [0, 0, 0] },
        sc = K * 1.5;
      /* la torcia davanti a sé */
      g.save();
      g.globalCompositeOperation = "lighter";
      const q = g.createLinearGradient(x - 20 * K, 0, x - 260 * K, 0);
      q.addColorStop(0, `rgba(255,226,160,${0.4 * (1 - att)})`);
      q.addColorStop(1, "rgba(255,226,160,0)");
      g.fillStyle = q;
      g.beginPath();
      g.moveTo(x - 30 * K, y0 - 66 * K);
      g.lineTo(x - 260 * K, y0 - 120 * K);
      g.lineTo(x - 260 * K, y0 + 8 * K);
      g.fill();
      g.restore();
      g.fillStyle = "rgba(2,3,6,.5)";
      g.beginPath();
      g.ellipse(x, y0 + 4 * K, 34 * K, 5 * K, 0, 0, 7);
      g.fill();
      g.save();
      g.translate(x, y0 + 4 * K);
      g.scale(-sc, sc);
      T.disegna(g, "guardia", T.mescola(passo, fisso, liscio(att)), t, { piedi: 1 });
      g.restore();
    }
    /* LO SKATER: scende dai tetti alle sue spalle */
    if (u > S.scende) {
      const c = clamp((u - S.scende) / 0.55, 0, 1),
        h = (1 - c * c) * (y0 / K + 120),
        giu = u - S.scende - 0.55,
        pitt = u > S.dipinge - 0.25 && u < S.accende - 0.05,
        torce = u > S.torcia + 0.35;
      if (ora1(S.scende)) fai("volo"), (Z.P = P.aria);
      if (ora1(S.scende + 0.55)) fai("terra"), alza("polvere", fx, y0 + 4, 14, 190, -60), (Z.scossa = 1);
      let m = c < 1 ? P.aria : giu < 0.22 ? P.atterra : P.fermo;
      if (pitt) {
        const o = Math.sin(t * 9);
        m = { ...P.posa0, ma: [30 + o * 5, -22 - (Z.goccia ? Z.goccia.su : 0) * 26], s: 6 + o * 5 };
        if (Math.random() < dt * 50) schizza(gx + gr * K * (Math.random() * 1.5 - 0.9), Y(gy - gr + (Z.goccia ? Z.goccia.su : 0) * gr * 2.2), L.k, 1, 120, -30);
      } else if (u > S.accende && !torce) m = Math.sin(t * 7.5) > 0 ? P.festa : P.posa2;
      if (u > S.fine - 0.5) m = P.spinge;
      for (let i = 0; i < 6; i++) ora1(S.dipinge + 0.1 + i * 0.38) && fai(i % 2 ? "goccia" : "gira", i);
      Z.P = T.mescola(Z.P, m, 1 - Math.exp(-dt * (c < 1 || giu < 0.2 ? 26 : 12)));
      /* guarda il muro; quando arriva la torcia si gira e scappa */
      const g1 = clamp((u - S.torcia - 0.45) / 0.22, 0, 1),
        verso = giu < 0.25 ? 1 - 2 * liscio(clamp(giu / 0.25, 0, 1)) : -Math.cos(g1 * Math.PI);
      const fig = al => {
        g.globalAlpha = al;
        g.scale((Math.abs(verso) < 0.05 ? 0.05 : verso) * GR * K, GR * K);
        T.disegna(g, Z.l, Z.P, t, { oro: Z.oro, ruote: s.x / 4.2, faccia: c < 1 || torce ? "s" : u > S.accende ? "v" : "", vento: c < 1 ? -0.1 : 0, alza: c < 1 ? 0.2 : 0 });
      };
      g.fillStyle = `rgba(2,3,6,${0.55 * c})`;
      g.beginPath();
      g.ellipse(fx, y0 + 3 * K, 40 * K * (0.4 + 0.6 * c), 5 * K, 0, 0, 7);
      g.fill();
      if (c === 1 && !Z.leggero) {
        g.save();
        g.beginPath();
        g.rect(W0, y0 + 3, Wz - W0, H);
        g.clip();
        g.translate(fx, y0 + 6 * K);
        g.scale(1, -0.9);
        fig(0.2);
        g.restore();
      }
      g.save();
      g.translate(fx, Y(h));
      fig(1);
      g.restore();
    }
    /* l'allarme: un'onda parte dalla goccia e accende la città */
    if (ora1(S.accende)) {
      fai("piena");
      if (A) MU.gain.setTargetAtTime(0.8, A.currentTime, 0.08), FI.frequency.setTargetAtTime(19000, A.currentTime, 0.1);
      for (let i = 0; i < 5; i++) Z.muri.push({ ...macchia(), t: -i * 0.06, x: mx + [-120, 105, -95, 150, -165][i], y: gy + [60, 84, -84, -40, -10][i], r: 20 + ((i * 13) % 17), c: i % 2 ? "#22e07a" : L.k });
    }
    if (u > S.accende && u < S.accende + 1.9) {
      const o = Y(gy);
      g.save();
      g.globalCompositeOperation = "lighter";
      for (let i = 0; i < 3; i++) {
        const k = (u - S.accende - i * 0.24) / 1.2;
        if (k <= 0 || k >= 1) continue;
        g.globalAlpha = (1 - k) ** 1.5 * 0.7;
        g.strokeStyle = i === 1 ? "#22e07a" : L.k;
        g.lineWidth = (12 - k * 8) * K;
        g.stroke(sagoma((gr + k * 420) * K, gx, o));
      }
      g.restore();
    }
    if (ora1(S.alza)) (Z.parla = { c: { x: cx + (W * 0.72) / K, w: 0 }, t: 0, d: "Occhio!" }), fai("vecchio");
    /* la torcia li trova */
    if (ora1(S.torcia)) {
      Z.parla = { c: { x: cx + (W0 + 26) / K, w: 0 }, t: 0, d: Z.l === "modena" ? "Ferma lì!" : "Fermo lì!" };
      fai("sirena");
      if (A) FI.frequency.setTargetAtTime(480, A.currentTime, 0.12);
    }
    const to = tra(S.torcia - 0.15, S.torcia + 0.35);
    if (to > 0) {
      g.save();
      g.globalCompositeOperation = "lighter";
      const q = g.createLinearGradient(W0, 0, fx + 60 * K, 0);
      q.addColorStop(0, `rgba(255,232,178,${0.6 * to})`);
      q.addColorStop(1, `rgba(255,232,178,${0.16 * to})`);
      g.fillStyle = q;
      g.beginPath();
      g.moveTo(W0 - 30, y0 - 70 * K);
      g.lineTo(fx + 20 * K, y0 - (70 + 100 * to) * K);
      g.quadraticCurveTo(fx + 90 * K, y0 - 60 * K, fx + 20 * K, y0 + 10 * K);
      g.fill();
      g.restore();
    }
    disSch(dt, y0);
    disPol(dt, y0);
    if (Z.parla) fumetto(Z, X, Y, dt, W0, Wz); 
    g.setTransform(DP, 0, 0, DP, 0, 0);
    if (u > S.torcia) lampi(t, tra(S.torcia, S.torcia + 0.6));
    piove(t, y0, cx * K * 0.7, (Z.pio = 0.7));
    /* le parole */
    for (const [d, x, y] of [["Mezzanotte.", 0.35, 1.7], ["Da adesso niente skate.", 1.95, 3.95], [DICE[Z.l], 4.5, 7.1], ["La goccia è l'allarme: arrivano le guardie.", S.accende + 0.15, S.torcia - 0.1]])
      if (u > x && u < y) narra(d, Math.min(u - x, y - u));
    if (u < 0.4) (g.fillStyle = `rgba(4,6,9,${1 - u / 0.4})`), g.fillRect(0, 0, W, H);
    if (u >= S.fine) {
      /* da qui è la fuga di sempre, già al grido */
      if (!Z.goccia) Z.muri.push({ dis: dipinta, t: 9, x: mx, y: gy, r: gr, c: L.k, su: 1, luce: 1 });
      if (A) (MU.gain.value = 0.8), (FI.frequency.value = 480);
      Z.goccia && (Z.goccia.su = Z.goccia.luce = 1);
      Z.st = undefined;
      Z.luci = 1;
      Z.lar = 1.3;
      Z.tf = GRIDO - 1e-4;
    }
  };
  /* la carta lungo la strada: di dorso, con la goccia. Quale sia si scopre a casa */
  const cartina = (g, x, y, z, t, k) => {
    g.save();
    g.translate(x, y);
    const a = g.createRadialGradient(0, 0, 8 * z, 0, 0, 78 * z);
    a.addColorStop(0, "rgba(255,226,150,.6)");
    a.addColorStop(1, "rgba(255,226,150,0)");
    g.fillStyle = a;
    g.fillRect(-80 * z, -80 * z, 160 * z, 160 * z);
    g.scale(z * (0.78 + 0.22 * Math.cos(t * 2.6)), z);
    g.rotate(-0.08);
    g.beginPath();
    g.roundRect(-24, -34, 48, 68, 8);
    g.fillStyle = "#0b0f16";
    g.fill();
    g.lineWidth = 4;
    g.strokeStyle = "#ffe08a";
    g.stroke();
    g.fillStyle = k;
    g.fill(sagoma(11, 0, 3));
    g.restore();
  };
  const corsa = (t, dt) => {
    if (scena.st !== undefined) return scena.film ? ilFilm(t, dt) : storia(t, dt);
    const Z = scena,
      s = Z.s,
      p = Z.p,
      L = (Z.L = Z.L || incastro(Z.l, Z.q));
    /* si disegna a metà tra un passo e l'altro (vedi sotto): prima di ripartire torna la posizione vera */
    if (Z.vero && s.x === Z.vero[2]) (s.x = Z.vero[0]), (s.y = Z.vero[1]);
    Z.vero = null;
    /* LA FUGA (Luca, 1 gen 2027: "lui sta scappando dalla polizia e deve tornare a casa"): sempre uguale, tre secondi, un tocco la salta */
    const fuga = Z.tf < FUGA;
    /* quello che si è meritato nell'acquedotto entra nella goccia appena tocca a te */
    if (Z.dote && !fuga) {
      s.prese += Z.dote;
      for (let i = 0; i < Z.dote; i++) Z.su.push({ x: FX(), y: Z.y0 - 90 * K, t: -i * 0.25 });
      fai("goccia", 6);
      Z.dote = 0;
    }
    if (fuga) {
      const prima = Z.tf;
      Z.tf = Math.min(FUGA, Z.tf + Math.min(dt, 0.05) * (Z.salta ? 6 : 1));
      /* sta dipingendo il muro, poi dal balcone gridano */
      for (const k of [0.12, 0.34, 0.56, 0.78]) if (prima < k && Z.tf >= k && Z.fx) Z.muri.push({ ...macchia(), t: 0, x: Z.cx * 0.6 + Z.fx / K + 46, y: 92 + k * 40, r: 26 + k * 22, c: k === 0.56 ? "#22e07a" : LU[Z.l].k }), fai("gira");
      if (prima < GRIDO && Z.tf >= GRIDO) (Z.parla = { c: { x: -(FUGA - Z.tf) * 345 + 170, w: 0 }, t: 0, d: "Piove!" }), fai("vecchio"), fai("sirena");
      s.x = -(FUGA - Z.tf) * 345;
      s.y = 0;
      Z.res = 0;
      if (Z.tf >= FUGA) (s.x = 0), (Z.tocco = false);
    }
    /* il tempo del gioco va a passi fissi, così ogni telefono gioca la stessa partita */
    /* schivata al pelo: mezzo secondo appena più lento, morbido all'andata e al ritorno */
    Z.filo = Math.max(0, Z.filo - dt);
    Z.res += fuga ? 0 : Math.min(dt, 0.05) * (Z.lento || 1) * (1 - 0.45 * Math.sin((Z.filo / 0.5) * Math.PI));
    while (Z.res > R.DT) {
      Z.res -= R.DT;
      if (Z.ferma) continue;
      Z.p0 = s.punti;
      Z.xp = s.x;
      Z.yp = s.y;
      if (Z.tocco || Z.spinta) Z.ult = s.t;
      R.passo(s, { tocco: Z.tocco, giu: Z.giu, spinta: Z.spinta, annulla: Z.annulla });
      if (s.punti > Z.p0) guadagna(Z, s.punti - Z.p0);
      Z.tocco = Z.spinta = Z.annulla = false;
      Z.all && Z.all.dito(s);
      for (const e of s.ev) Z.all && Z.all.evento(e), evento(e);
      if (s.cad > 0) Z.sopra = Z.passata = null;
      else if (!s.terra) {
        const c = p.cose.find(c => !c.su && s.x > c.x - 4 && s.x < c.x + c.w + 4);
        if (c) (Z.sopra = Z.sopra && Z.sopra.c === c ? Z.sopra : { c, m: 999 }), (Z.sopra.m = Math.min(Z.sopra.m, s.y - c.h));
        else if (Z.sopra) {
          Z.passata = Z.sopra.c;
          if (Z.sopra.m < 16 && t - Z.ultimo > 7 && !piano.matches) (Z.filo = 0.5), (Z.ultimo = t), (Z.gode = 0.7);
          Z.sopra = null;
        }
      }
    }
    /* PIÙ FLUIDO (Luca, 2 gen 2027): i passi sono 120 al secondo e lo schermo non ci cade mai sopra preciso. Quello che si vede sta nel punto giusto tra gli ultimi due, sennò la strada trema */
    if (!fuga && !Z.ferma && Z.xp !== undefined && Math.abs(s.y - Z.yp) < 40) {
      const a = clamp(Z.res / R.DT, 0, 1),
        vx = s.x,
        vy = s.y;
      s.x = Z.xp + (vx - Z.xp) * a;
      s.y = Z.yp + (vy - Z.yp) * a;
      Z.vero = [vx, vy, s.x];
    }
    Z.v = s.v * K;
    /* l'inquadratura: vicina nella fuga, larga col turbo */
    const turbo = s.turbo > 0,
      ff = liscio(clamp((Z.tf - FUGA * 0.62) / (FUGA * 0.38), 0, 1)),
      fe = 1 - (1 - clamp(Z.tf / 0.9, 0, 1)) ** 3,
      zv = piano.matches ? 1 : s.inEvo ? 0.52 : turbo ? (s.alto ? 0.62 : 0.68) : s.spi > 0 ? 0.72 : 0.95 - 0.24 * clamp((s.v - 400) / 330, 0, 1) - (s.alto ? 0.12 : 0); // più si corre, più strada si vede
    Z.zt = (Z.zt || 1) + (zv - (Z.zt || 1)) * (1 - Math.exp(-dt * 4));
    /* in corsa la strada scende: meno asfalto vuoto sotto, lo skater più vicino al pollice */
    Z.bassa = liscio(clamp(Z.tf / 1.6, 0, 1));
    const zoom = fuga ? 1 + (ZF() - 1) * (1 - ff) : Z.zt,
      f0 = Z.da ?? -0.25 * W,
      fx = fuga ? (f0 + (W * (W > H ? 0.66 : 0.74) - f0) * fe) * (1 - ff) + FX() * ff : FX() + (Z.gua || 0) * W * 0.24;
    Z.gua = (Z.gua || 0) + ((fuga || s.volo ? 0 : liscio(clamp((s.guai - 0.26) / 0.5, 0, 1))) - (Z.gua || 0)) * (1 - Math.exp(-dt * 2.4));
    Z.fx = fx;
    Z.morso = Math.max(0, (Z.morso || 0) - dt);
    Z.ad = (Z.ad || 0) + ((s.addosso && !s.volo ? 1 : 0) - (Z.ad || 0)) * (1 - Math.exp(-dt * 5));
    const pv = R.pendio(s.x + 160, Z.q) * (W > H ? 0.5 : 1);
    Z.pend = (Z.pend || 0) + (pv - (Z.pend || 0)) * (1 - Math.exp(-dt * 5));
    /* a picco lo skater sale sullo schermo: sotto si vede dove si va a finire */
    Z.sale = (clamp(Z.pend - 0.12, 0, 0.3) * 0.5 + clamp(Z.pend + 0.06, -0.3, 0) * 0.3) * (W > H ? 0.9 : 1);
    const cx = s.x - fx / K,
      y0 = mondo(Z.q, cx + (Z.sf || 0), t, zoom, fx, Z.leggero ? 0 : Z.luci, Z.lar, Z.pend),
      Wz = (W - fx * (1 - zoom)) / zoom,
      W0 = (-fx * (1 - zoom)) / zoom,
      X = x => (x - cx) * K,
      Y = y => y0 - y * K;
    Z.y0 = y0;
    Z.cx = cx;
    Z.luci += ((turbo ? 1 : 0) - Z.luci) * (1 - Math.exp(-dt * (turbo ? 7 : 2.2)));
    Z.lar = turbo ? Math.min(1.2, Z.lar + dt * 2.4) : Z.luci < 0.03 ? 0 : Z.lar;
    disMuri(Z, cx, y0, dt, W0, Wz);
    /* i lampioni: prima la pozza di luce per terra, il cono dopo lo skater */
    const LA = [];
    for (let i = Math.floor((cx + W0 / K - 200) / 760); i * 760 < cx + Wz / K + 200; i++) LA.push(X(i * 760 + 300));
    for (const x of LA) {
      g.fillStyle = "rgba(255,190,110,.13)";
      for (const q of [1, 0.72, 0.44]) {
        g.beginPath();
        g.ellipse(x, y0 + 13 * K, 150 * K * q, 17 * K * q, 0, 0, 7);
        g.fill();
      }
    }
    /* casa: le luci si accendono quando la goccia è piena */
    const gx = p.fine + R.RAMPA + 200,
      gy = R.ALTA + 262;
    Z.acc += ((s.prese >= p.serve ? 1 : 0) - Z.acc) * (1 - Math.exp(-dt * 3));
    if (X(gx) < Wz + 260 * K) casa(Z.o, X(gx), y0, Z.acc, L);
    for (const q of p.gobbe) X(q.x) < Wz + 20 && X(q.x + q.w) > W0 - 20 && rilievo(p, q.x, q.x + q.w, X, y0, L);
    for (const q of p.evo) X(q.x) < Wz + 20 && X(q.x + q.w) > W0 - 20 && accesa(Z, q, X, y0, t);
    for (const b of p.buche) X(b.x) < Wz + 20 && X(b.x + b.w) > W0 - 20 && disBuca(b, X, Y, y0, L, t);
    for (const q of p.rampe) X(q.x) < Wz + 20 && X(q.x + q.w) > W0 - 20 && rilievo(p, q.x, q.x + q.w - 0.02, X, y0, L, 2);
    for (const c of p.vie) disVia(Z, c, X, Y, y0, W0, Wz, t, dt, L, 1);
    if (X(p.fine) < Wz + 20) rilievo(p, p.fine, p.fine + R.RAMPA, X, y0, L, 1);
    /* il bordo bagnato della strada */
    g.fillStyle = L.filo;
    g.globalAlpha = 0.16;
    g.fillRect(W0, y0, Wz - W0, 1.5);
    g.globalAlpha = 1;
    pozze(p.bagni, X, y0, W0, Wz, t);
    /* i due assistenti (aiutanti.js): solo disegno, sempre dietro a ostacoli, lattine e skater */
    !fuga && window.DRPAIU && window.DRPAIU.strada.disegna({ g, R, Z, K, DP, X, Y, dt: Z.ferma ? 0 : dt, W, H });
    p.carta && !s.carta && cartina(g, X(p.carta.x), Y(p.carta.y + Math.sin(t * 3) * 5), K * 0.95, t, L.k);
    if (fuga) inseguono(t, Z, fx, y0);
    else if (s.guai > 0.35 && !s.volo) guardia(t, Z, X, Y, W0);
    for (const c of p.cose) {
      if (c.rotta) continue;
      const x = X(c.x);
      if (x > Wz + 90 || x + c.w * K < W0 - 90) continue;
      if (MANAGER[c.c]) {
        manager(c, x, y0, t, Z, s);
        continue;
      }
      if (c.c === "vecchio") {
        nonno(c, x + (c.w * K) / 2, y0, t, Z, s);
        continue;
      }
      if (c.c === "onda") {
        disOnda(Z, c, X, y0, t);
        continue;
      }
      if (c.su) {
        disBinario(c, X, Y, y0, W0, Wz, L);
        continue;
      }
      const im = Z.o.co[c.c],
        w = im.width / DP,
        h = im.height / DP,
        px = x + (c.w * K) / 2 - w / 2;
      g.save();
      g.globalAlpha = 0.24;
      g.translate(0, 2 * y0 + 12 * K);
      g.scale(1, -1);
      g.drawImage(im, px, y0 + 6 * K - h + 15 * K, w, h);
      g.restore();
      const al = g.createRadialGradient(0, 0, 0, 0, 0, 1);
      al.addColorStop(0, L.k + (c.su ? "3c" : "70"));
      al.addColorStop(1, L.k + "00");
      g.save();
      g.translate(x + (c.w * K) / 2, y0 - c.h * 0.4 * K);
      g.scale((c.w * 0.5 + 46) * K, (c.h + 34) * K);
      g.fillStyle = al;
      g.fillRect(-1, -1, 2, 2);
      g.restore();
      g.fillStyle = "rgba(2,3,6,.5)";
      g.beginPath();
      g.ellipse(x + (c.w * K) / 2, y0 + 5 * K, c.w * K * 0.55, 5 * K, 0, 0, 7);
      g.fill();
      g.drawImage(im, px, y0 + 6 * K - h + 15 * K, w, h);
    }
    for (let i = Math.max(0, s.di - 2); i < p.gocce.length; i++) {
      const q = p.gocce[i],
        x = X(q.x);
      if (x > Wz + 30) break;
      if (s.via[i] || x < W0 - 30) continue;
      figurina(Z.o.la, x, Y(q.y) + Math.sin(t * 3.4 + i) * 2.6, Math.sin(t * 2.6 + i) * 0.14);
    }
    for (const q of p.panni) X(q.x) < Wz + 40 && X(q.x + q.w) > W0 - 40 && stesi(q, X, Y, t, L);
    p.birre.forEach((q, i) => {
      const x = X(q.x);
      if (s.bevute[i] || x > Wz + 40 || x < W0 - 40) return;
      figurina(Z.o.bi[q.k || 0], x, Y(q.y), q.y < 60 ? 0 : q.k === 3 ? Math.sin(t * 3.4 + i) * 0.34 : Math.sin(t * 2 + i) * 0.07);
      if (q.k && q.k < 3) fumo(x + 14 * K, Y(q.y + 18), t + i, q.k === 2 ? "#b9c98a" : "#c9ced8");
    });
    p.acque.forEach((q, i) => {
      const x = X(q.x);
      s.sorsi[i] || x > Wz + 40 || x < W0 - 40 || figurina(Z.o.ac, x, Y(q.y) + Math.sin(t * 3 + i) * 3, Math.sin(t * 2.2 + i) * 0.1);
    });
    /* la goccia grande in cima alla rampa */
    if (X(gx) < Wz + 160 && !Z.rotta) {
      const r = 46 * K * (1 + Math.sin(t * 2.6) * 0.03),
        piena = s.prese >= p.serve,
        im = (Z.gg = Z.gg || goccia(46 * K * DP, L.k)),
        w = (im.width / DP) * (r / (46 * K)),
        h = (im.height / DP) * (r / (46 * K));
      if (piena) g.drawImage(im, X(gx) - w / 2, Y(gy) - h * 0.55, w, h);
      else {
        const q = sagoma(r, X(gx), Y(gy));
        g.fillStyle = "rgba(9,12,17,.6)";
        g.fill(q);
        g.lineWidth = 2.5;
        g.strokeStyle = L.k;
        g.stroke(q);
      }
    }
    /* la vernice sta dietro: la faccia resta sempre pulita */
    disSch(dt, y0 + 4);
    /* ---- lo skater ---- */
    const P = T.pose;
    scia(Z, s, L, X, Y, dt, turbo, cx);
    Z.spi -= dt;
    /* SKATEA SEMPRE (Luca: "devono skateare proprio tanto"): per terra non sta mai fermo, spinge col piede, va sulle ruote dietro, su quelle davanti */
    if (Z.spi < -0.5) (Z.spi = 0.45 + Math.random() * 0.5), (Z.gioca = ((Z.gioca || 0) + 1 + Math.floor(Math.random() * 2)) % 3);
    let m = P.corre,
      vel = 14;
    if (!s.terra) Z.vg = Math.max(0, -s.vy);
    if (Z.tt > 0 && (Z.tt -= dt) <= 0 && !s.terra) (Z.tr = 1e-3), (Z.gode = 0.7), colora(Z), fai(MOSSA[Z.l]), fai("goccia", 2 + (Z.gr || 0) * 3);
    if (Z.tr) {
      Z.tr += dt / (s.terra ? 0.1 : 0.34 + (Z.gr || 0) * 0.05);
      if (Z.tr >= 1) Z.tr = 0;
    }
    if (fuga) (m = Z.tf < GRIDO ? P.posa0 : Math.sin(t * 7) > 0.2 ? P.spinge : P.corre), Z.tf < GRIDO && Math.random() < dt * 60 && schizza(fx + 34 * K, y0 - 96 * K, L.k, 1, 130, 90);
    else if (s.cad > 0.12) (m = P.cade), (vel = 16);
    else if (s.volo && !(s.terra && s.fine)) m = s.fine === "vinta" ? P.festa : P.vola;
    else if (s.fine) m = P.fermo;
    else if (!s.terra) (m = Z.tr ? (trucco(Z).presa ? P.presa : P.gira) : s.vy > 380 ? P.stacca : P.aria), (vel = s.vy > 380 ? 30 : 15);
    else if (Z.atte > 0) (m = P.atterra), (vel = 30);
    else if (s.su && s.su.tipo === "tubo") (m = Z.tr ? P.presa : P.atterra), (vel = 9);
    else if (s.su) m = [P.grinda, P.punta, P.coda][Math.floor(s.su.x) % 3];
    else if (s.man > 0) m = P.coda;
    else if (s.spi > 0) (m = P.spinge), (vel = 24);
    else if (R.pendio(s.x, Z.q) > 0.2) m = P.tuffo; // a picco: giù, raccolto, per andare più forte
    else if (Z.spi < 0 && s.x < p.fine) m = [P.spinge, P.coda, P.punta][Z.gioca || 0];
    Z.atte = Math.max(0, (Z.atte || 0) - dt);
    Z.P = molla(Z, m, dt, vel);
    /* quello che alza lo skate: polvere alla spinta, scintille sui bordi, acqua nelle pozzanghere */
    if (!Z.ferma && s.cad <= 0) {
      const xs = fx - 20 * GR * K;
      if (m === P.spinge && Math.random() < dt * (s.spi > 0 ? 60 : 26)) alza("polvere", xs - 14 * K, y0 + 4, 1, 90, -40);
      if (turbo && s.terra && Math.random() < dt * 30) alza("polvere", xs, y0 + 4, 1, 130, -60);
      if (s.su && s.su.tipo !== "tubo" && Math.random() < dt * 70) alza("scintille", fx - 10 * K, Y(s.y) + 2, 2, 260, -120);
      Z.netta = (Z.netta || 0) + (s.fine ? 0 : dt);
    }
    /* capelli e cappuccio: restano indietro con la velocità, si alzano quando si cade giù */
    const vv = s.terra ? 0 : clamp(s.vy / 900, -1, 1);
    Z.vvel = (Z.vvel || 0) + ((-vv * 0.1 - (turbo ? 0.17 : fuga ? 0.1 : 0.03) + Math.sin(t * 13) * 0.018 - Z.vento) * 190 - (Z.vvel || 0) * 13) * dt;
    Z.vento = clamp(Z.vento + Z.vvel * dt, -0.34, 0.24);
    Z.alza += (clamp(-vv * 0.2, -0.1, 0.24) - (Z.atte > 0 ? 0.14 : 0) - Z.alza) * (1 - Math.exp(-dt * 16));
    const faccia = s.cad > 0 || (s.inv > 0.5 && s.cadute) || s.birra > 1.4 || (Z.bagnato = Math.max(0, (Z.bagnato || 0) - dt)) > 0 ? "m" : s.fine === "vinta" ? "v" : s.fine === "persa" ? "m" : !s.terra || turbo || (fuga && Z.tf > GRIDO && Z.tf < 3) ? "s" : Z.gode > 0 ? "v" : "";
    Z.gode = Math.max(0, (Z.gode || 0) - dt);
    Z.inc = Math.max(0, (Z.inc || 0) - dt);
    const sx = fx,
      [hh, pend] = R.terra(p, s.x),
      inc = s.cad > 0 ? 0 : s.su ? -Math.atan((R.quota(s.su, s.x + 9) - R.quota(s.su, s.x - 9)) / 18) : s.man > 0 ? -0.2 : m === P.coda && s.terra ? -0.17 : m === P.punta && s.terra ? 0.13 : s.terra ? -Math.atan(pend) : 0;
    Z.inc = (Z.inc || 0) + (inc - (Z.inc || 0)) * (1 - Math.exp(-dt * 16));
    const om = clamp(1 - (s.y - hh) / 260, 0.15, 1),
      sug = s.su ? s.y : hh;
    g.fillStyle = `rgba(2,3,6,${0.55 * om})`;
    g.beginPath();
    g.ellipse(sx, Y(s.y > sug ? sug : hh) + 3 * K, 40 * K * (0.6 + om * 0.4), 5 * K, 0, 0, 7);
    g.fill();
    const fig = al => {
      g.globalAlpha = al;
      /* lo schianto: una capriola per terra e via, già in piedi che corre */
      if (s.cad > 0) g.translate(0, -64 * K), g.rotate((1 - s.cad / 0.5) ** 0.8 * 6.283), g.translate(0, 64 * K);
      g.rotate(Z.inc + Math.sin(t * 5.2) * 0.17 * Math.min(1, s.birra));
      /* la tavola si piega sotto al peso quando si atterra, e per terra vibra appena */
      const pg = Z.atte > 0 ? Math.sin((Z.atte / 0.1) * Math.PI) * 0.07 : 0;
      /* e se l'atterraggio è preciso rimbalza due volte, piccolo */
      const rb = Z.rimb > 0 ? Math.sin((1 - Z.rimb / 0.3) * 12.57) * 0.075 * (Z.rimb / 0.3) : 0;
      g.scale(GR * K * (1 + pg * 0.6 + rb * 0.5), GR * K * (1 - pg - rb));
      s.terra && !piano.matches && g.translate(0, Math.sin(t * 71) * 0.22);
      const tk = Z.tr ? trucco(Z) : null;
      tk && tk.giro && capriola((Z.tr * tk.giro) % 1);
      T.disegna(g, Z.l, Z.P, t, { oro: Z.oro, crepe: s.crepe, gira: tk ? (tk.tavola * Z.tr) % 1 : 0, specchio: tk && tk.volta ? Math.cos(Z.tr * 6.283) || 0.01 : 0, ruote: s.x / 4.2, faccia, vento: Z.vento, alza: Z.alza });
    };
    if (!Z.leggero && hh < 2 && hh > -1) {
      /* lo specchio per terra */
      g.save();
      g.beginPath();
      g.rect(W0, y0 + 3, Wz - W0, (H - y0) / zoom + 9);
      g.clip();
      g.translate(sx, y0 + 6 * K + s.y * K);
      g.scale(1, -0.9);
      fig(0.2 * (Z.da === undefined ? 1 : clamp(Z.tf / 0.7, 0, 1)));
      g.restore();
    }
    Z.rimb = Math.max(0, (Z.rimb || 0) - dt);
    /* la scia di chi è passato al pelo: tre copie di sé, sempre più leggere */
    Z.orme = Z.orme || [];
    Z.orme.push([s.x, s.y]);
    Z.orme.length > 16 && Z.orme.shift();
    if (Z.filo > 0 && !Z.leggero)
      for (const [i, a] of [[3, 0.1], [8, 0.17], [12, 0.26]]) {
        const o = Z.orme[i];
        if (!o) continue;
        g.save();
        g.translate(X(o[0]) - (15 - i) * 2.2 * K, Y(o[1]) + 3 * K);
        fig(a * Math.sin((Z.filo / 0.5) * Math.PI));
        g.restore();
      }
    disOnde(Z, X, Y, dt);
    g.save();
    /* chi è appena caduto resta trasparente finché non può cadere di nuovo: niente lampeggi */
    g.translate(sx, Y(s.y) + (s.su ? 0 : 3 * K));
    fig(s.cad <= 0 && s.inv > 0 ? 0.62 : 1);
    g.restore();
    disPol(dt, y0);
    for (const c of p.vie) c.tipo === "tubo" && disVia(Z, c, X, Y, y0, W0, Wz, t, dt, L, 0);
    /* il cono dei lampioni passa davanti: la luce gli cade addosso */
    g.globalCompositeOperation = "lighter";
    if (!Z.leggero) for (const x of LA) {
      const im = Z.o.fa,
        w = im.width / DP,
        h = im.height / DP;
      g.drawImage(im, x - w / 2, y0 + 12 * K - h, w, h);
    }
    g.globalCompositeOperation = "source-over";
    for (const x of LA) {
      const q = g.createLinearGradient(0, Y(ALT) - 130 * K, 0, Y(ALT));
      q.addColorStop(0, "rgba(7,9,13,0)");
      q.addColorStop(1, "#07090d");
      g.fillStyle = q;
      g.fillRect(x - 1, Y(ALT) - 130 * K, 2, 120 * K);
      g.fillStyle = "#07090d";
      g.beginPath();
      g.moveTo(x - 17 * K, Y(ALT) + 3 * K);
      g.quadraticCurveTo(x, Y(ALT) - 24 * K, x + 17 * K, Y(ALT) + 3 * K);
      g.fill();
      g.fillStyle = "#ffd592";
      g.beginPath();
      g.ellipse(x, Y(ALT) + 3 * K, 10 * K, 4.5 * K, 0, 0, 7);
      g.fill();
    }
    /* lo scudo dell'acqua: una bolla attorno, finché dura */
    if (s.fresco > 0) {
      g.globalAlpha = Math.min(0.55, s.fresco * 0.4);
      g.strokeStyle = "#9fe3ff";
      g.lineWidth = 2.5;
      g.beginPath();
      g.ellipse(sx, Y(s.y + 62), (62 + Math.sin(t * 5) * 3) * K, (76 - Math.sin(t * 5) * 3) * K, 0, 0, 7);
      g.stroke();
      g.globalAlpha = 1;
    }
    if (Z.parla) fumetto(Z, X, Y, dt, W0, Wz);
    if (!fuga && !Z.sapeva && Z.mano !== 0) manina(Z, dt);
    /* la vernice che esce da sotto: sulle ringhiere cola, per terra resta la scia */
    if (!Z.ferma) {
      if (s.su) schizza(sx - 12 * K, Y(s.y), L.k, Math.random() < dt * 60 ? 3 : 0, 190, -s.v * 0.3);
      if (str && !!s.su !== !!Z.str) (Z.str = !!s.su), va(str.gain, s.su ? 1 : 0, 0.05);
      s.su && ringhiera();
      if (turbo && s.terra && Math.random() < dt * 50) schizza(sx - 20 * K, Y(s.y), Math.random() < 0.6 ? "#22e07a" : L.k, 2, 170, -s.v * 0.5);
      livello(s.prese / p.serve, s.cad > 0 || fuga || s.birra > 0, turbo);
    }
    /* quanto è rotta la tavola: a ogni caduta si vede grande, sopra di lui */
    if (Z.rott && (Z.rott.t += dt) < 1.25) {
      const q = Z.rott.t,
        en = Math.min(1, q / 0.16),
        k = K * 2.5 * (en + 0.18 * Math.sin(en * Math.PI));
      g.save();
      g.globalAlpha = Math.min(1, (1.25 - q) * 4);
      g.translate(clamp(X(s.x), 105 * K, W - 105 * K), Math.max(H * 0.27, Y(s.y) - 205 * K) + (q < 0.16 ? 0 : Math.sin(q * 46) * 3 * K * Math.max(0, 0.5 - q)));
      g.scale(k, k);
      T.asse(g, Z.l, Z.rott.n, Z.oro);
      g.restore();
    }
    for (const q of Z.su) {
      /* le gocce prese volano nella goccia in alto */
      q.t += dt / 0.45;
      const k = liscio(clamp(q.t, 0, 1)),
        [bx, by] = QUI();
      g.globalAlpha = 1 - k * 0.3;
      const im = Z.o.la,
        w = (im.width / DP) * (1 - k * 0.55);
      g.drawImage(im, q.x + (bx - q.x) * k - w / 2, q.y + (by - q.y) * k - 60 * Math.sin(k * 3.14) * 0.4 - w * 0.5, w, (w * im.height) / im.width);
      g.globalAlpha = 1;
      if (q.t >= 1 && !q.f) (q.f = 1), (Z.batte = 1);
    }
    Z.su = Z.su.filter(q => q.t < 1);
    g.setTransform(1, 0, 0, 1, 0, 0);
    /* il primo piano, fuori fuoco, corre più veloce della strada */
    Z.leggero || nastro(g, Z.o.pp, cx * 1.55 * K * DP, H * DP - Z.o.pp.h * (W > H ? 0.62 : 0.8));
    g.setTransform(DP, 0, 0, DP, 0, 0);
    /* dopo la prima volta: solo l'ora, e si corre */
    if (fuga && !Z.narra && Z.tf > 0.25 && Z.tf < 2.6) narra("Livello " + Z.n + ". " + ((R.TEMI[Z.n - 1] || {}).n || ""), Math.min(Z.tf - 0.25, 2.6 - Z.tf));
    if (fuga && Z.narra) {
      const q = Z.tf - GRIDO;
      if (q > 0.3 && q < 2.5) narra("Torna a casa!", Math.min(q - 0.3, 2.5 - q));
    } else if (Z.narra) (Z.narra = false), (el.querySelector(".sk-ui").innerHTML = "");
    if (fuga) Z.tf > GRIDO && lampi(t, Math.min(1, (Z.tf - GRIDO) * 2) * (1 - ff));
    else if (Z.gua > 0.02) lampi(t, Math.min(1, Z.gua * (0.7 + 0.3 * Z.ad)));
    /* la canna e la sigaretta: un velo di nebbia che passa */
    Z.nebbia = Math.max(0, (Z.nebbia || 0) - dt);
    if (Z.nebbia > 0) {
      g.fillStyle = `rgba(150,160,120,${0.2 * Math.min(1, Z.nebbia)})`;
      g.fillRect(0, 0, W, H);
    }
    Z.ln = (Z.ln || 0) + ((turbo ? 1 : 0) - (Z.ln || 0)) * (1 - Math.exp(-dt * 5));
    if (Z.ln > 0.02) strisce(t, Z.ln, y0, L);
    Z.pio = (Z.pio || 0) + ((fuga && Z.tf < GRIDO + 0.15 ? 0.7 : fuga ? 0.9 : s.volo ? 0.6 : 0.6 + 0.4 * s.guai) - (Z.pio || 0)) * (1 - Math.exp(-dt * (fuga ? 5 : 1.6)));
    /* ogni città ha la sua pioggia, ogni livello la cambia */
    const ac = Z.p.pioggia || 0.6,
      on = 0.5 + 0.5 * Math.sin(t * 0.9) * Math.sin(t * 0.37 + 1),
      fo = fuga ? 0 : clamp(ac - 0.75, 0, 0.75) * (0.45 + 0.85 * on);
    vetro(t, fo, Z.leggero);
    piove(t, y0, cx * K * 0.7, fuga ? Z.pio : Z.pio * (0.25 + 1.05 * ac) * (1 + fo * 0.5));
    g.globalAlpha = fuga ? ff : 1;
    ff > 0 && misura(Z, L, dt, t);
    ff > 0 && puntiH(Z, dt);
    fuga || disCombo(Z, dt, y0);
    /* i raggi della botta, disegnati come una vignetta */
    if (Z.urto) {
      const q = Z.urto,
        u = (q.t += dt) / 0.2;
      if (u >= 1) Z.urto = null;
      else {
        g.save();
        g.translate(q.x, q.y);
        g.rotate(q.a);
        g.lineCap = "round";
        for (const [c, w] of [["#07090d", 9], [LU[Z.l].k, 4.5]]) {
          g.strokeStyle = c;
          g.lineWidth = w * K * (1 - u * 0.7) * 1.5;
          g.beginPath();
          for (let i = 0; i < 9; i++) {
            const a = i * 0.698,
              L1 = (i % 2 ? 1 : 0.72) * 120 * K;
            g.moveTo(Math.cos(a) * L1 * (0.55 + u * 0.45), Math.sin(a) * L1 * (0.55 + u * 0.45));
            g.lineTo(Math.cos(a) * L1 * (0.75 + u * 0.6), Math.sin(a) * L1 * (0.75 + u * 0.6));
          }
          g.stroke();
        }
        g.restore();
      }
    }
    disDita(Z, dt);
    g.globalAlpha = 1;
    if (Z.fine) {
      Z.fine -= dt;
      if (Z.fine <= 0) {
        Z.fine = 0;
        Z.ferma = !!Z.rotta;
        Z.dopo();
      }
    }
  };
  /* la prima volta una mano fa vedere la spinta, senza scritte. Una volta sola */
  const manina = (Z, dt) => {
    if (Z.mano === undefined) {
      if (localStorage.getItem("jerks-sksp")) return (Z.mano = 0);
      localStorage.setItem("jerks-sksp", "1");
      Z.mano = 2.4;
    }
    Z.mano = Math.max(0, Z.mano - dt);
    const q = (2.4 - Z.mano) / 1.2 % 1,
      k = liscio(clamp(q / 0.6, 0, 1)),
      a = clamp(q / 0.12, 0, 1) * clamp((1 - q) / 0.25, 0, 1),
      x = W * 0.34 + k * W * 0.3,
      y = Z.y0 + (H - Z.y0) * 0.42;
    g.save();
    g.setTransform(DP, 0, 0, DP, 0, 0);
    g.globalAlpha = a * 0.9;
    const c = g.createLinearGradient(W * 0.34, 0, x, 0);
    c.addColorStop(0, "rgba(34,224,122,0)");
    c.addColorStop(1, "#22e07a");
    g.strokeStyle = c;
    g.lineCap = g.lineJoin = "round";
    g.lineWidth = 12;
    g.beginPath();
    g.moveTo(W * 0.34, y);
    g.lineTo(x + 0.1, y);
    g.stroke();
    /* la mano: l'indice che tocca e il pugno */
    g.translate(x, y);
    g.rotate(-0.3);
    const m = new Path2D("M-6 0a6 6 0 0 1 12 0v20l3-1a6 6 0 0 1 7 4l1 0a6 6 0 0 1 7 5v12c0 12-7 19-18 19-10 0-15-4-20-12l-9-15c-3-6 4-10 8-5l9 8z");
    g.fillStyle = "#f4efe6";
    g.strokeStyle = "#07090d";
    g.lineWidth = 3;
    g.stroke(m);
    g.fill(m);
    g.restore();
  };
  /* casa tua: in fondo alla corsa, le finestre si accendono se hai vinto */
  const casa = (o, x, y0, a, L, k = 1) => {
    const w = (o.ca[0].width / DP) * k,
      h = (o.ca[0].height / DP) * k,
      y = y0 - h + 15 * K * k + 2;
    if (a > 0.02) {
      const q = g.createRadialGradient(x, y0 - h * 0.4, 0, x, y0 - h * 0.4, h * 0.75);
      q.addColorStop(0, `rgba(255,160,70,${0.4 * a})`);
      q.addColorStop(1, "rgba(255,160,70,0)");
      g.fillStyle = q;
      g.fillRect(x - h * 0.75, y0 - h * 1.15, h * 1.5, h * 1.5);
    }
    a < 0.99 && g.drawImage(o.ca[0], x - w / 2, y, w, h);
    if (a > 0.02) {
      g.globalAlpha = a;
      g.drawImage(o.ca[1], x - w / 2, y, w, h);
      /* la luce di casa per terra */
      const q = g.createLinearGradient(0, y0, 0, y0 + h * 0.3);
      q.addColorStop(0, "rgba(255,170,80,.42)");
      q.addColorStop(1, "rgba(255,170,80,0)");
      g.fillStyle = q;
      g.beginPath();
      g.moveTo(x - w * 0.12, y0 + 3);
      g.lineTo(x + w * 0.12, y0 + 3);
      g.lineTo(x + w * 0.24, y0 + h * 0.3);
      g.lineTo(x - w * 0.24, y0 + h * 0.3);
      g.fill();
      g.globalAlpha = 1;
    }
  };
  /* LE CASSE: una = poco, due = medio, tre = tanto. Si legge da lontano quanto premere */
  /* LE ONDE (Luca: "come se fossero delle sinusoidi"): vernice arancione che si alza dalla strada, in tre altezze. Una cresta, due, tre: quanto premere si legge anche da lì */
  const ondaV = (c, X, y0, t) => {
    const P = new Path2D(),
      n = 22,
      b = 1 + Math.sin(t * 3.2 + c.x) * 0.035,
      pt = (u, k) => [X(c.x + c.w * u) + Math.sin(u * Math.PI) ** 2 * Math.sin(t * 2.3 + c.x + k) * 3 * K, y0 + 3 - c.h * K * b * k * Math.sin(Math.PI * u) ** 1.2];
    P.moveTo(X(c.x - 16), y0 + 5);
    for (let i = 0; i <= n; i++) P.lineTo(...pt(i / n, 1));
    P.lineTo(X(c.x + c.w + 16), y0 + 5);
    P.closePath();
    return [P, pt];
  };
  const disOnda = (Z, c, X, y0, t) => {
    const x = X(c.x + c.w / 2),
      [P, pt] = ondaV(c, X, y0, t),
      al = g.createRadialGradient(x, y0 - c.h * 0.45 * K, 0, x, y0 - c.h * 0.45 * K, (c.h * 0.6 + 60) * K),
      s = g.createLinearGradient(0, y0 - c.h * K, 0, y0);
    al.addColorStop(0, "rgba(255,120,30,.34)");
    al.addColorStop(1, "rgba(255,120,30,0)");
    g.fillStyle = al;
    g.fillRect(x - 190 * K, y0 - (c.h + 100) * K, 380 * K, (c.h + 100) * K);
    s.addColorStop(0, "#ffb04a");
    s.addColorStop(0.35, "#f0701c");
    s.addColorStop(1, "#6a1f0a");
    g.save();
    g.globalAlpha = 0.22;
    g.translate(0, 2 * y0 + 6);
    g.scale(1, -0.8);
    g.translate(0, y0 * 0.25 * 0 );
    g.fillStyle = s;
    g.fill(P);
    g.restore();
    g.fillStyle = s;
    g.fill(P);
    g.lineCap = g.lineJoin = "round";
    /* le creste dentro: una per altezza */
    for (let i = 1; i <= c.k; i++) {
      const k = 1 - (i - 0.45) * (c.k === 1 ? 0.42 : 0.26);
      g.beginPath();
      for (let u = 0.2; u <= 0.801; u += 0.05) g[u === 0.2 ? "moveTo" : "lineTo"](...pt(u, k));
      g.strokeStyle = "rgba(70,16,4,.55)";
      g.lineWidth = 5 * K;
      g.stroke();
      g.strokeStyle = "rgba(255,214,150,.75)";
      g.lineWidth = 1.8 * K;
      g.stroke();
    }
    /* il filo di luce sul bordo davanti */
    g.beginPath();
    for (let u = 0.1; u <= 0.56; u += 0.046) g[u === 0.1 ? "moveTo" : "lineTo"](...pt(u, 0.965));
    g.strokeStyle = "rgba(255,240,214,.8)";
    g.lineWidth = 2.6 * K;
    g.stroke();
    /* due gocce che si staccano dalla cima */
    for (let i = 0; i < 2; i++) {
      const q = (t * 0.9 + i * 0.5 + c.x * 0.01) % 1;
      g.fillStyle = "#ff9a3a";
      g.globalAlpha = 1 - q;
      g.beginPath();
      g.arc(x + (i ? 1 : -1) * (8 + q * 22) * K, y0 - (c.h * (1 + q * 0.28 - q * q * 0.5) + 4) * K, (3.4 - q * 1.6) * K, 0, 7);
      g.fill();
    }
    g.globalAlpha = 1;
  };
  /* una linea lungo una via, da u0 a u1; d = quanto sopra */
  const lungo = (c, X, Y, d = 0, W0 = -1e9, W1 = 1e9) => {
    const P = new Path2D();
    let giu = 0;
    for (let i = 0; i <= 64; i++) {
      const wx = c.x + (c.w * i) / 64,
        x = X(wx);
      if (x < W0 - 40 || x > W1 + 40) continue;
      P[giu ? "lineTo" : "moveTo"](x, Y(R.quota(c, wx) + d));
      giu = 1;
    }
    return P;
  };
  const tira = (P, L) => {
    for (const [w, c] of L) {
      g.lineWidth = w * K;
      g.strokeStyle = c;
      g.stroke(P);
    }
  };
  /* i binari curvi per terra */
  const disBinario = (c, X, Y, y0, W0, Wz, L) => {
    g.lineCap = g.lineJoin = "round";
    for (let i = 0; i < 5; i++) {
      const wx = c.x + 14 + ((c.w - 28) * i) / 4,
        x = X(wx);
      g.fillStyle = "#0b0e14";
      g.fillRect(x - 3 * K, Y(R.quota(c, wx)), 6 * K, R.quota(c, wx) * K + 4);
      g.fillStyle = "rgba(255,255,255,.16)";
      g.fillRect(x - 3 * K, Y(R.quota(c, wx)), 1.6 * K, R.quota(c, wx) * K + 4);
    }
    const al = g.createLinearGradient(0, Y(c.h * 1.5), 0, y0);
    al.addColorStop(0, L.k + "00");
    al.addColorStop(1, L.k + "3a");
    g.fillStyle = al;
    g.fillRect(X(c.x), Y(c.h * 1.5), c.w * K, c.h * 1.5 * K);
    tira(lungo(c, X, Y, -3, W0, Wz), [[11, "#06080c"], [7, misto(L.k, "#0a0d14", 0.35)], [2.4, L.filo]]);
  };
  /* le vie: spente finché non bastano le lattine, poi si accendono. prima = quello che sta dietro allo skater */
  const disVia = (Z, c, X, Y, y0, W0, Wz, t, dt, L, prima) => {
    if (X(c.x) > Wz + 80 || X(c.x + c.w) < W0 - 80) return;
    const ap = c.chiusa ? 0 : c.presa || R.aperta(Z.s) ? 1 : 0;
    if (prima) c.ac = (c.ac || 0) + (ap - (c.ac || 0)) * (1 - Math.exp(-dt * 7));
    const a = c.ac,
      k = misto("#3a4250", L.k, a);
    g.lineCap = g.lineJoin = "round";
    if (c.tipo === "cavo") {
      if (!prima) return;
      for (const q of [0, 1]) {
        const wx = c.x + c.w * q,
          x = X(wx);
        g.fillStyle = "#090c11";
        g.fillRect(x - 5 * K, Y(R.quota(c, wx) + 16), 10 * K, (R.quota(c, wx) + 16) * K + 4);
        g.fillStyle = k;
        g.beginPath();
        g.arc(x, Y(R.quota(c, wx) + 18), 8 * K, 0, 7);
        g.fill();
      }
      const P = lungo(c, X, Y, -3, W0, Wz);
      g.globalAlpha = 0.3 * a;
      tira(P, [[26, L.k]]);
      g.globalAlpha = 1;
      tira(P, [[11, "#06080c"], [6, k], [2, misto("#59616e", "#ffffff", a * 0.85)]]);
      if (a > 0.3 && !piano.matches) {
        /* la corrente che passa */
        g.setLineDash([26 * K, 74 * K]);
        g.lineDashOffset = -t * 260 * K;
        tira(P, [[3.4, "#eafff3"]]);
        g.setLineDash([]);
      }
      return;
    }
    /* il tunnel: anelli, mezzi dietro e mezzi davanti */
    const ry = 62 * K,
      rx = 15 * K;
    if (prima) {
      const P = lungo(c, X, Y, -6, W0, Wz),
        F = new Path2D();
      let giu = 0;
      for (let i = 0; i <= 64; i++) {
        const wx = c.x + (c.w * i) / 64;
        F[giu ? "lineTo" : "moveTo"](X(wx), Y(R.quota(c, wx) - 8));
        giu = 1;
      }
      for (let i = 64; i >= 0; i--) {
        const wx = c.x + (c.w * i) / 64;
        F.lineTo(X(wx), Y(R.quota(c, wx) + 116));
      }
      F.closePath();
      g.fillStyle = "rgba(6,9,14,.55)";
      g.fill(F);
      g.globalAlpha = 0.1 + 0.2 * a;
      g.fillStyle = k;
      g.fill(F);
      g.globalAlpha = 1;
      tira(P, [[10, "#06080c"], [5, k]]);
      /* i piedi che lo reggono */
      for (const u of [0.24, 0.5, 0.76]) {
        const wx = c.x + c.w * u;
        g.fillStyle = "#090c11";
        g.fillRect(X(wx) - 5 * K, Y(R.quota(c, wx) - 10), 10 * K, Math.max(0, (R.quota(c, wx) - 10) * K) + 4);
      }
    }
    for (let i = 0; i <= 16; i++) {
      const wx = c.x + (c.w * i) / 16,
        x = X(wx),
        y = Y(R.quota(c, wx) + 54),
        bocca = i === 0 || i === 16,
        on = a * (0.45 + 0.55 * Math.max(0, Math.sin(t * 6 - i * 0.8)) * !piano.matches);
      if (x < W0 - 40 || x > Wz + 40) continue;
      g.beginPath();
      g.ellipse(x, y, rx, ry, 0, prima ? Math.PI / 2 : -Math.PI / 2, prima ? Math.PI * 1.5 : Math.PI / 2);
      g.lineWidth = (bocca ? 9 : 5) * K;
      g.strokeStyle = "#06080c";
      g.stroke();
      g.lineWidth = (bocca ? 5 : 2.4) * K;
      g.strokeStyle = bocca ? k : misto("#39414e", misto(L.k, "#ffffff", 0.3), on);
      g.stroke();
    }
    if (!prima) {
      /* chiuso: la grata davanti alla bocca */
      if (a < 0.95) {
        const x = X(c.x),
          y = Y(54);
        g.globalAlpha = 1 - a;
        g.strokeStyle = "#8d96a5";
        g.lineWidth = 2.6 * K;
        for (const d of [-0.6, 0, 0.6]) {
          g.beginPath();
          g.moveTo(x + rx * d, y - ry * Math.sqrt(1 - d * d));
          g.lineTo(x + rx * d, y + ry * Math.sqrt(1 - d * d));
          g.stroke();
        }
        g.globalAlpha = 1;
      }
      /* il bordo alto, lucido */
      tira(lungo(c, X, Y, 116, W0, Wz), [[8, "#06080c"], [3.4, k]]);
    }
  };
  /* il vuoto di un gap: la strada manca, in fondo c'è acqua */
  const disBuca = (b, X, Y, y0, L, t) => {
    const x0 = X(b.x),
      x1 = X(b.x + b.w),
      f = y0 + R.FONDO * K + 16 * K,
      s = g.createLinearGradient(0, y0, 0, f);
    s.addColorStop(0, "#020305");
    s.addColorStop(1, misto(L.k, "#020305", 0.72));
    g.fillStyle = s;
    g.beginPath();
    g.moveTo(x0, y0 - 2);
    g.bezierCurveTo(x0 + 6 * K, f, x0 + 26 * K, f, x0 + 44 * K, f);
    g.lineTo(x1 - 44 * K, f);
    g.bezierCurveTo(x1 - 26 * K, f, x1 - 6 * K, f, x1, y0 - 2);
    g.closePath();
    g.fill();
    g.strokeStyle = L.filo;
    g.globalAlpha = 0.5;
    g.lineWidth = 1.4;
    for (let i = 0; i < 3; i++) {
      g.beginPath();
      for (let x = x0 + 34 * K; x <= x1 - 34 * K; x += 6) g[x === x0 + 34 * K ? "moveTo" : "lineTo"](x, f - (8 + i * 9) * K + Math.sin(x * 0.05 + t * (2 + i) + i) * 2.4 * K);
      g.stroke();
    }
    g.globalAlpha = 1;
  };
  /* i panni stesi: pendono sopra ai salti bassi, chi preme troppo ci finisce dentro */
  const stesi = (q, X, Y, t, L) => {
    const a = X(q.x - 26),
      b = X(q.x + q.w + 26),
      y = Math.max(Y(q.y + 92), W > H ? 160 : 0), // in orizzontale mai sopra alle lattine
      C = [L.k, "#e9dfc8", "#22e07a", "#ffb347"],
      n = 4;
    g.strokeStyle = "#0b0e13";
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(a, y - 10 * K);
    g.quadraticCurveTo((a + b) / 2, y + 12 * K, b, y - 10 * K);
    g.stroke();
    q.scossa = Math.max(0, (q.scossa || 0) - 0.02);
    if (q.preso && !q.visto) (q.visto = 1), (q.scossa = 1);
    for (let i = 0; i < n; i++) {
      const w = 40 * K,
        h = [78, 92, 70, 86][i] * K,
        x = X(q.x + (q.w * (i + 0.5)) / n),
        o = Math.sin(t * 2.2 + i * 0.8 + q.x) * 4 * K + Math.sin(t * 24 + i) * 14 * K * q.scossa,
        y1 = y + (i === 0 || i === 3 ? -2 : 3) * K;
      const s = g.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
      s.addColorStop(0, misto(C[i], "#000000", 0.42));
      s.addColorStop(0.45, misto(C[i], "#000000", 0.08));
      s.addColorStop(1, misto(C[i], "#000000", 0.5));
      g.fillStyle = s;
      g.beginPath();
      if (i % 2) {
        /* una maglietta */
        g.moveTo(x - w * 0.5, y1);
        g.lineTo(x + w * 0.5, y1);
        g.lineTo(x + w * 0.66 + o * 0.3, y1 + h * 0.3);
        g.lineTo(x + w * 0.42 + o * 0.3, y1 + h * 0.36);
        g.lineTo(x + w * 0.44 + o, y1 + h);
        g.lineTo(x - w * 0.44 + o, y1 + h);
        g.lineTo(x - w * 0.42 + o * 0.3, y1 + h * 0.36);
        g.lineTo(x - w * 0.66 + o * 0.3, y1 + h * 0.3);
      } else {
        g.moveTo(x - w * 0.5, y1);
        g.lineTo(x + w * 0.5, y1);
        g.quadraticCurveTo(x + w * 0.5, y1 + h * 0.5, x + w * 0.5 + o, y1 + h);
        g.quadraticCurveTo(x + o, y1 + h * 0.94, x - w * 0.5 + o, y1 + h);
        g.quadraticCurveTo(x - w * 0.5, y1 + h * 0.5, x - w * 0.5, y1);
      }
      g.fill();
      g.fillStyle = "#c9a06a";
      for (const d of [-0.36, 0.36]) g.fillRect(x + d * w - 1.5 * K, y1 - 5 * K, 3 * K, 9 * K);
    }
  };
  /* il filo di fumo: due riccioli che salgono e spariscono */
  const fumo = (x, y, t, k) => {
    g.strokeStyle = k;
    g.lineCap = "round";
    for (let i = 0; i < 3; i++) {
      const q = (t * 0.6 + i / 3) % 1;
      g.globalAlpha = Math.sin(q * 3.14) * 0.5;
      g.lineWidth = (3 + q * 5) * K;
      g.beginPath();
      g.arc(x + Math.sin(q * 6 + i) * 7 * K, y - q * 44 * K, (3 + q * 7) * K, q * 5, q * 5 + 3.4);
      g.stroke();
    }
    g.globalAlpha = 1;
  };
  const figurina = (im, x, y, a) => {
    const l = im.width / DP;
    g.save();
    g.translate(x, y);
    a && g.rotate(a);
    g.drawImage(im, -l / 2, -l / 2, l, l);
    g.restore();
  };
  /* LE GUARDIE che hanno spento la musica (Luca, 2 gen 2027): casco nero, cuffie chiuse, sulla visiera una traccia rossa quasi piatta. Divisa inventata, nessuno stemma */
  const inseguono = (t, Z, fx, y0) => {
    const tf = Z.tf - GRIDO;
    if (tf < 0) return;
    const q = clamp((tf - 1.5) / 0.5, 0, 1),
      f = t * 13,
      x = (Z.daFilm ? W * (W > H ? 0.2 : 0.13) : -W * 0.35) + (Z.daFilm ? W * (W > H ? 0.24 : 0.23) : W * (W > H ? 0.79 : 0.71)) * (1 - (1 - clamp(tf / 0.9, 0, 1)) ** 3) + Math.sin(t * 3) * 5 - Math.max(0, tf - 1.6) ** 1.6 * 420 * K,
      gamba = a => [Math.cos(a) * 17, -Math.max(0, Math.sin(a)) * 15, Math.cos(a) * 16],
      corre = { b: [0, -27 - Math.abs(Math.sin(f)) * 4], s: 26, c: -12, pd: gamba(f), pa: gamba(f + Math.PI), md: [Math.cos(f) * -22, 18], ma: [26, -24 + Math.sin(t * 17) * 7], t: [0, 0, 0] },
      stop = { b: [-4, -23], s: 62, c: -46 + Math.sin(t * 12) * 9, pd: [-12, 0, 0], pa: [13, 0, 0], md: [10, 23], ma: [13, 22], t: [0, 0, 0] };
    g.fillStyle = "rgba(2,3,6,.5)";
    g.beginPath();
    g.ellipse(x, y0 + 4 * K, 34 * K, 5 * K, 0, 0, 7);
    g.fill();
    g.save();
    g.translate(x, y0 + 4 * K);
    g.scale(K * 1.06, K * 1.06);
    T.disegna(g, "guardia", T.mescola(corre, stop, liscio(q)), t, { piedi: 1 });
    g.restore();
  };
  /* LE GUARDIE DIETRO: più sei nei guai più sono vicine. Corrono sulla stessa strada */
  const ic0 = Z => Math.sin(clamp((Z.inc || 0) / 0.9, 0, 1) * Math.PI) * 26;
  const guardia = (t, Z, X, Y, W0) => {
    const s = Z.s,
      /* dal 30% in su si vedono entrare dal bordo, e da lì sono sempre più vicine (Luca: "un 30% che sta per perdere, inizia a vedere le guardie") */
      bordo = (Z.fx - W0) / K,
      d = ic0(Z) + (s.guai < 0.3 ? bordo + 70 + (0.3 - s.guai) * 400 : 70 + (bordo + 10 - 70) * (1 - clamp((s.guai - 0.3) / 0.6, 0, 1))) - 26 * (Z.ad || 0) - 22 * Math.sin(Math.PI * clamp((Z.morso || 0) * 2, 0, 1)),
      wx = s.x - d,
      x = X(wx);
    if (x < W0 - 60 * K) return;
    const f = t * 15,
      gamba = a => [Math.cos(a) * 17, -Math.max(0, Math.sin(a)) * 15, Math.cos(a) * 16],
      y = Y(Math.max(0, R.terra(Z.p, wx)[0]));
    g.fillStyle = "rgba(2,3,6,.5)";
    g.beginPath();
    g.ellipse(x, y + 4 * K, 34 * K, 5 * K, 0, 0, 7);
    g.fill();
    g.save();
    g.translate(x, y + 4 * K);
    g.scale(K * 1.5, K * 1.5);
    const ic = Math.sin(clamp((Z.inc || 0) / 0.9, 0, 1) * Math.PI);
    g.rotate(ic * 0.95);
    g.translate(0, ic * 12);
    T.disegna(g, "guardia", { b: [0, -27 - Math.abs(Math.sin(f)) * 4], s: 30 + ic * 30, c: -14, pd: gamba(f), pa: gamba(f + Math.PI), md: [20, -6 + Math.sin(f) * 5], ma: [30, -12 + Math.cos(f) * 5], t: [0, 0, 0] }, t, { piedi: 1 });
    g.restore();
  };
  /* le luci della sirena: morbide, si danno il cambio piano. Mai lampeggi */
  /* stanno in due fogli sopra al disegno, che cambiano solo trasparenza: rifarle dentro al disegno a ogni fotogramma rallentava il gioco proprio con la guardia vicina */
  let luci = null;
  const lampi = (t, a) => {
      const u = (Math.sin(t * 4.4) + 1) / 2;
      luci = [0.1 + 0.42 * u * a, 0.1 + 0.42 * (1 - u) * a].map(x => a * x);
    },
    accendi = () => {
      let L = el.querySelectorAll(".sk-lu");
      if (!L.length) {
        if (!luci) return;
        cv.insertAdjacentHTML("afterend", '<i class="sk-lu"></i><i class="sk-lu r"></i>');
        L = el.querySelectorAll(".sk-lu");
      }
      L.forEach((e, k) => (e.style.opacity = luci ? luci[k].toFixed(3) : 0));
      luci = null;
    };
  /* IL VECCHIETTO (Luca: "il vecchietto che devi schivare, che dice: ah, piano con lo skate"). Brontola e agita il bastone; se gli arrivi addosso non si fa niente, si arrabbia e basta */
  const nonno = (c, x, y0, t, Z, s) => {
    const d = c.x + c.w / 2 - s.x,
      ira = d < s.v * 1.5 && d > -s.v * 2,
      sotto = Math.abs(d) < 75 && s.y > 40 ? 1 : 0;
    c.giu = (c.giu || 0) + (sotto - (c.giu || 0)) * 0.3;
    if (ira && d > 0 && !c.detto) {
      c.detto = 1;
      Z.parla = { c, t: 0, d: "Ah, piano con lo skate!" };
      fai("vecchio");
    }
    const b = ira ? 2.5 + Math.sin(t * 15) * 0.32 : 0,
      tr = Math.sin(t * 22) * 0.5;
    g.fillStyle = "rgba(2,3,6,.5)";
    g.beginPath();
    g.ellipse(x, y0 + 4 * K, 26 * K, 4.5 * K, 0, 0, 7);
    g.fill();
    for (const sp of [1, 0]) {
      if (sp && Z.leggero) continue;
      g.save();
      g.globalAlpha = sp ? 0.16 : 1;
      g.translate(x, y0 + (sp ? 7 : 4) * K);
      g.scale((d > -20 ? -0.92 : 0.92) * K, (sp ? -0.92 : 0.92) * K * (1 - c.giu * 0.2));
      T.disegna(g, "vecchio", { b: [-3, -24 + tr * 0.4], s: 24 + c.giu * 14, c: -16 + (ira ? Math.sin(t * 15) * 6 : 0), pd: [-7, 0, 0], pa: [8, 0, 0], md: ira ? [-16, 12] : [-4, 26], ma: ira ? [22, -25 + Math.sin(t * 15) * 5] : [20, 15], t: [0, 0, 0] }, t, { piedi: 1, bastone: b });
      g.restore();
    }
  };
  /* I MANAGER CATTIVI DI MILANO (Luca, 2 gen 2027: "ti mettono i bastoni tra le ruote"). Inventati, mai persone vere. Nessuno si fa male: se li salti restano a bocca aperta */
  const MANAGER = {
    falco: { k: 1.3, dice: ["Firma qua!", "Fidati di me!", "Ti faccio grande!"], via: "Il mio 90%!" },
    squalo: { k: 1.26, dice: ["È solo un contratto!", "Le righe piccole? Niente!", "Leggi dopo!"], via: "Torna qui!" },
    capo: { k: 1.72, dice: ["Qui decido io!", "Di qui non si passa!", "Tu sei roba mia!"], via: "Ma come?!" }
  };
  const manager = (c, x0, y0, t, Z, s) => {
    const M = MANAGER[c.c],
      d = c.x - s.x,
      vede = d < s.v * 1.7 && d > -s.v * 2,
      n = Math.round(c.x);
    /* entra in azione poco prima: il bastone esce di scatto, il foglio sta già volando */
    c.fa = clamp((c.fa || 0) + (d < s.v * 1.15 ? 0.11 : -0.11), 0, 1);
    const e = c.fa < 1 ? c.fa * c.fa * (2.7 * c.fa - 1.7) + c.fa * (1 - c.fa) * 1.2 : 1,
      tr = Math.sin(t * 20 + n) * 0.5,
      b = c.beffa,
      rid = c.ride ? Math.abs(Math.sin(t * 13)) * 3 : 0,
      x = x0 + (c.c === "falco" ? c.w - 20 : c.w / 2) * K;
    if (vede && d > 0 && !c.detto) {
      c.detto = 1;
      (Z.parla && Z.parla.t < 0.9) || (Z.parla = { c, t: 0, d: M.dice[n % M.dice.length] });
      fai("vecchio");
    }
    g.fillStyle = "rgba(2,3,6,.5)";
    g.beginPath();
    g.ellipse(x, y0 + 4 * K, 28 * M.k * K, 4.5 * K, 0, 0, 7);
    g.fill();
    const P = { b: [-3, -24 + tr * 0.4 - rid], s: b ? -14 : 16, c: b ? -10 : -6 + tr, pd: [-8, 0, 0], pa: [9, 0, 0], md: [-10, 24], ma: [20, 15], t: [0, 0, 0] },
      o = { piedi: 1, faccia: b ? "s" : "" };
    if (c.c === "falco") {
      P.s = b ? -12 : 14 + 22 * e;
      P.ma = b ? [14, -26 + tr * 4] : [14 + 8 * e, 18 - 2 * e];
      P.md = b ? [-16, -24 - tr * 4] : [-16 - 4 * e, 16];
      o.bastone = b ? 2.5 + tr * 0.3 : -0.12 - 1.12 * e + (c.ride ? 0 : Math.sin(t * 26) * 0.03 * e);
      o.lungo = 1.18;
      o.luce = `rgba(255,214,94,${0.1 + 0.2 * e})`;
    } else if (c.c === "squalo") {
      P.ma = b ? [18, -24 + tr * 3] : [20 - 4 * e, 14 - 44 * e + tr * 2];
      P.md = b ? [-18, -22 - tr * 3] : [-14, 14 + Math.sin(t * 5) * 2];
    } else {
      /* il capo allarga le braccia e sta in mezzo */
      P.ma = b ? [14, -28 + tr * 4] : [26, -8 - 12 * e + tr * 3];
      P.md = b ? [-14, -28 - tr * 4] : [-26, -6 - 10 * e - tr * 3];
    }
    for (const sp of [1, 0]) {
      if (sp && Z.leggero) continue;
      g.save();
      g.globalAlpha = sp ? 0.16 : 1;
      g.translate(x, y0 + (sp ? 7 : 4) * K);
      g.scale((b && d < -40 ? 1 : -1) * M.k * K, (sp ? -1 : 1) * M.k * K);
      T.disegna(g, c.c, P, t, o);
      g.restore();
    }
  };
  /* il fumetto: esce, resta, se ne va */
  const fumetto = (Z, X, Y, dt, W0, Wz) => {
    const q = Z.parla,
      f = clamp(Math.min(q.t / 0.14, (2 - q.t) / 0.2), 0, 1),
      e = f < 1 && q.t < 1 ? f * (2.1 - 1.1 * f) : f;
    q.t += dt;
    if (q.t > 2) return (Z.parla = null);
    const px = X(q.c.x + q.c.w / 2);
    if (px < W0 - 30) return;
    g.font = `800 ${Math.round(clamp(17 * K, 15, 21))}px Archivo, system-ui, sans-serif`;
    const w = g.measureText(q.d).width + 26,
      h = clamp(36 * K, 33, 44),
      x = clamp(px, W0 + w / 2 + 8, Wz - w / 2 - 8),
      /* sopra a chi salta, mai addosso */
      y = Y(Math.min(312, (Z.y0 - 152) / K));
    g.save();
    g.translate(px, y + h / 2 + 12);
    g.scale(e, e);
    g.translate(-px, -y - h / 2 - 12);
    const b = new Path2D();
    const l = x - w / 2,
      r = x + w / 2,
      o = h / 2,
      a = clamp(px, l + o + 8, r - o - 8);
    b.moveTo(l + o, y - o);
    b.lineTo(r - o, y - o);
    b.arc(r - o, y, o, -Math.PI / 2, Math.PI / 2);
    b.lineTo(a + 8, y + o);
    b.lineTo(px, y + o + 13);
    b.lineTo(a - 8, y + o);
    b.lineTo(l + o, y + o);
    b.arc(l + o, y, o, Math.PI / 2, -Math.PI / 2);
    b.closePath();
    g.lineJoin = "round";
    g.lineWidth = 5;
    g.strokeStyle = "#05070a";
    g.stroke(b);
    g.fillStyle = "#ffe9c2";
    g.fill(b);
    g.fillStyle = "#14100c";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(q.d, x, y + 1);
    g.restore();
  };
  /* la scia di vernice: più la goccia è piena, più è grossa */
  const scia = (Z, s, L, X, Y, dt, turbo, cx) => {
    const A = Z.scia;
    Z.ferma || A.push(s.terra && s.cad <= 0 ? [s.x - 14, s.su ? s.y : R.terra(Z.p, s.x - 14)[0], s.su ? 1 : 0] : null);
    while (A.length && (A.length > 130 || (A[0] && A[0][0] < s.x - 520) || (!A[0] && A.length > 1))) A.shift();
    if (A.length < 3) return;
    const x1 = X(s.x),
      q = g.createLinearGradient(x1 - 430 * K, 0, x1, 0),
      w = (2.5 + Z.pieno * 8 + (turbo ? 4 : 0)) * K;
    for (const [c, l, d] of [[Z.oro ? "#ffc23a" : (T.tavola && T.tavola.c) || L.k, w * (Z.oro ? 1.5 : 1), 0], [turbo ? "#22e07a" : Z.oro ? "#fff0b0" : misto((T.tavola && T.tavola.c) || L.k, "#ffffff", 0.45), w * 0.3, -w * 0.22]]) {
      const q = g.createLinearGradient(x1 - 430 * K, 0, x1, 0);
      q.addColorStop(0, c + "00");
      q.addColorStop(1, c);
      g.strokeStyle = q;
      g.lineWidth = l;
      g.lineCap = g.lineJoin = "round";
      g.beginPath();
      let giu = 0;
      for (const a of A) {
        if (!a) {
          giu = 0;
          continue;
        }
        g[giu ? "lineTo" : "moveTo"](X(a[0]), Y(a[1]) + 2 * K + d);
        giu = 1;
      }
      g.stroke();
    }
    /* la vernice cola dai bordi delle cose */
    g.fillStyle = L.k;
    A.forEach((a, i) => {
      if (!a || !a[2] || Math.round(a[0]) % 5) return;
      const k = clamp((s.x - a[0]) / 300, 0, 1);
      g.globalAlpha = 1 - k;
      g.fillRect(X(a[0]), Y(a[1]), 2.4 * K, (6 + (Math.round(a[0]) % 17)) * k * 2.4 * K);
    });
    g.globalAlpha = 1;
  };
  /* le linee di velocità del turbo */
  const strisce = (t, a, y0, L) => {
    g.lineCap = "round";
    for (let i = 0; i < 16; i++) {
      const f = (i * 0.618) % 1,
        v = 1.5 + ((i * 0.37) % 1) * 1.4,
        x = W * 1.3 - ((t * v + f) % 1) * W * 1.9,
        y = 90 + f * (y0 - 100);
      g.strokeStyle = i % 3 ? "#22e07a" : L.k;
      g.globalAlpha = a * (0.16 + 0.3 * ((i * 0.37) % 1));
      g.lineWidth = 1.5 + ((i * 0.77) % 1) * 2.5;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + W * (0.16 + 0.2 * f), y);
      g.stroke();
    }
    g.globalAlpha = 1;
  };
  /* la goccia in alto: si riempie, e basta lei a dire tutto */
  /* AL CENTRO (Luca: "la goccia centrata col numero che sale progressivo fino a 1 milione"): goccia, numero, strada verso casa, lattine: tutto in colonna */
  const QUI = () => [W / 2, 42 + sicuro()],
    misura = (Z, L, dt, t) => {
      const [x, y] = QUI(),
        p = Z.p,
        f = Math.min(1, Z.s.prese / p.serve);
      Z.pieno += (f - Z.pieno) * (1 - Math.exp(-dt * 7));
      Z.batte = Math.max(0, (Z.batte || 0) - dt * 4);
      const r = 21 * (1 + Z.batte * 0.14),
        q = sagoma(r, x, y + 4);
      g.lineWidth = 7;
      g.strokeStyle = "rgba(5,7,10,.85)";
      g.stroke(q);
      g.fillStyle = "rgba(8,11,16,.78)";
      g.fill(q);
      g.save();
      g.clip(q);
      const b = y + 4 + r * 1.12,
        h = r * 2.76 * (Z.pieno > 0.985 ? 1 : Z.pieno * 0.8),
        s = g.createLinearGradient(0, b - r * 2.7, 0, b);
      s.addColorStop(0, misto(L.k, "#ffffff", 0.24));
      s.addColorStop(1, L.k);
      g.fillStyle = s;
      g.beginPath();
      g.moveTo(x - r, b + 2);
      for (let i = 0; i <= 10; i++) g.lineTo(x - r + (i / 10) * 2 * r, b - h + Math.sin(i * 0.9 + t * 6) * 1.6 * (Z.pieno < 0.99 ? 1 : 0));
      g.lineTo(x + r, b + 2);
      g.fill();
      g.fillStyle = "rgba(255,255,255,.8)";
      g.beginPath();
      g.ellipse(x - r * 0.38, y - r * 0.12, r * 0.12, r * 0.3, 0.42, 0, 7);
      g.fill();
      g.restore();
      g.lineWidth = 2;
      g.strokeStyle = f >= 1 ? "#fff" : misto(L.k, "#ffffff", 0.35);
      g.stroke(q);
      /* il livello, dentro alla goccia */
      g.font = "900 20px Archivo, system-ui, sans-serif";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.lineJoin = "round";
      g.lineWidth = 4;
      g.strokeStyle = "rgba(5,7,10,.7)";
      g.strokeText(Z.n, x, y + 8);
      g.fillStyle = "#fff";
      g.fillText(Z.n, x, y + 8);
      /* la carta trovata, se arrivi a casa è tua */
      if (Z.s.carta) cartina(g, x + 44, y + 4, 0.52, t, L.k);
      /* quanto manca alla rampa */
      const w = Math.min(170, W * 0.38),
        x0 = x - 13, // con la casetta sta in mezzo
        b0 = y + 84,
        a = clamp(Z.s.x / (p.fine + R.RAMPA), 0, 1);
      g.lineCap = "round";
      for (const [e, c] of [[1, "rgba(255,255,255,.2)"], [a, "#fff"]]) {
        g.lineWidth = 3;
        g.strokeStyle = c;
        g.beginPath();
        g.moveTo(x0 - w / 2, b0);
        g.lineTo(x0 - w / 2 + w * e, b0);
        g.stroke();
      }
      /* la casetta in fondo: è lì che si va. Si accende quando la goccia è piena */
      const hx = x0 + w / 2 + 17,
        hy = b0;
      g.beginPath();
      [[-11, 0], [0, -11], [11, 0], [8, 0], [8, 9], [-8, 9], [-8, 0]].forEach(([a, b], i) => g[i ? "lineTo" : "moveTo"](hx + a, hy + b));
      g.closePath();
      g.lineJoin = "round";
      g.lineWidth = 5;
      g.strokeStyle = "rgba(5,7,10,.85)";
      g.stroke();
      g.fillStyle = f >= 1 ? "#ffb347" : "#fff";
      g.fill();
      g.fillStyle = "#0a0d12";
      g.fillRect(hx - 2.5, hy + 2, 5, 7);
      /* chi scappa: un puntino del suo colore */
      g.fillStyle = L.k;
      g.beginPath();
      g.arc(x0 - w / 2 + w * a, hy, 5.5, 0, 7);
      g.fill();
      g.lineWidth = 2;
      g.strokeStyle = "#fff";
      g.stroke();
      /* le cinque lattine: si riempiono una a una, col turbo si svuotano */
      const n = Z.s.turbo > 0 ? (Z.s.turbo / R.TURBO) * R.SERVONO : Z.s.lat;
      for (let i = 0; i < R.SERVONO; i++) {
        const lx = x + (i - (R.SERVONO - 1) / 2) * 15 - 4.5,
          ly = y + 97,
          k = clamp(n - i, 0, 1);
        g.fillStyle = "rgba(5,8,12,.8)";
        g.fillRect(lx - 1.5, ly - 1.5, 12, 18);
        g.fillStyle = "rgba(255,255,255,.22)";
        g.fillRect(lx, ly, 9, 15);
        g.fillStyle = "#22e07a";
        k && g.fillRect(lx, ly + 15 * (1 - k), 9, 15 * k);
        g.fillStyle = "#c9d2dc";
        g.fillRect(lx + 1.5, ly - 2.5, 6, 2);
      }
    };
  /* IL PUNTEGGIO: grande, sotto alla goccia, e sale senza mai saltare. Le cifre sono larghe uguali, così il numero non balla */
  /* I PUNTI CHE VOLANO (Luca: "ogni volta che c'è una skill, l'animazione va dalla skill fatta dal personaggio verso il punteggio"): il numero nasce sullo skater, sale nel punteggio, e solo quando arriva il punteggio cresce */
  /* LA VERNICE SOTTO AL DITO: dove si tocca nasce un cerchio che si riempie finché si preme. Poco, medio, tanto: a ogni misura un colpo. Lasciato, scoppia; se il dito corre, schizza in avanti */
  const ditate = [];
  const disDita = (Z, dt) => {
    const k = LU[Z.l].k;
    for (const d of ditate) {
      d.t += dt;
      if (d.giu) {
        const n = d.t >= R.TANTO * 0.92 ? 3 : d.t >= R.MEDIO * 0.92 ? 2 : 1;
        if (n !== d.n) (d.n = n), (d.b = 1), n > 1 && batti(n * 4);
        d.b = Math.max(0, d.b - dt * 7);
        d.p = clamp(d.t / R.TANTO, 0, 1);
        const r = 40 + 16 * d.p + 9 * d.b;
        g.globalAlpha = 0.28;
        g.fillStyle = k;
        g.beginPath();
        g.arc(d.x, d.y, r * (0.3 + 0.7 * d.p), 0, 7);
        g.fill();
        g.globalAlpha = 0.95;
        g.lineCap = "round";
        g.lineWidth = 5 + 3 * d.b;
        g.strokeStyle = n === 3 ? "#fff" : k;
        g.beginPath();
        g.arc(d.x, d.y, r, -Math.PI / 2, -Math.PI / 2 + 6.283 * Math.max(0.04, d.p));
        g.stroke();
        if (!Z.giu) (d.giu = 0), (d.t = 0), schizza(d.x, d.y, k, 8 + Math.round(12 * d.p), 190 + 150 * d.p);
      } else if (d.va) {
        if (d.va === 1) (d.va = 2), schizza(d.x, d.y, k, 16, 220, 520);
        g.globalAlpha = clamp(1 - d.t / 0.3, 0, 1);
        g.fillStyle = k;
        const e = 1 - (1 - clamp(d.t / 0.26, 0, 1)) ** 3;
        g.beginPath();
        g.ellipse(d.x + 90 * e, d.y, 30 + 90 * e, 9 * (1 - e * 0.7), 0, 0, 7);
        g.fill();
      } else {
        g.globalAlpha = 0.8 * clamp(1 - d.t / 0.32, 0, 1);
        g.lineWidth = 6 * clamp(1 - d.t / 0.32, 0.1, 1);
        g.strokeStyle = k;
        g.beginPath();
        g.arc(d.x, d.y, 44 + 60 * (1 - (1 - clamp(d.t / 0.32, 0, 1)) ** 3), 0, 7);
        g.stroke();
      }
    }
    while (ditate.length && !ditate[0].giu && ditate[0].t > 0.34) ditate.shift();
    g.globalAlpha = 1;
  };
  const guadagna = (Z, n) => {
    const V = (Z.vola = Z.vola || []),
      u = V[V.length - 1];
    /* quelli dello stesso istante fanno un numero solo */
    if (u && u.t < 0.34) return void ((u.n += n), (u.k = 1));
    /* se l'ultimo sta ancora partendo, gli lascia il posto */
    for (const v of V) if (v.t < 0.62) v.t = 0.62;
    V.push({ n, t: 0, k: 1, x: Math.max(84, Z.fx + 62 * K), y: Math.max(226 + sicuro(), Z.y0 - ((Z.s.y || 0) + 222) * K * (Z.zt || 1)), s: V.length % 2 ? 1 : -1 });
    if (V.length > 7) (V[1].n += V[0].n), V.shift();
  };
  const volano = (Z, dt, tx, ty) => {
    const V = Z.vola || [];
    let resta = 0;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.lineJoin = "round";
    for (const v of V) {
      v.t += dt;
      v.k = Math.max(0, v.k - dt * 5);
      const q = clamp((v.t - 0.36) / 0.46, 0, 1),
        e = q * q * (3 - 2 * q),
        grande = clamp(Math.log10(v.n) - 2.2, 0, 2.2),
        nasce = 1 - (1 - clamp(v.t / 0.12, 0, 1)) ** 3,
        y1 = v.y - 26 * nasce,
        cx = (v.x + tx) / 2 + v.s * W * 0.16,
        a = 1 - e,
        x = a * a * v.x + 2 * a * e * cx + e * e * tx,
        y = a * a * y1 + 2 * a * e * (y1 - 40) + e * e * ty,
        c = v.n >= 9000 ? "#ffd257" : v.n >= 2500 ? "#8dffc0" : "#fff";
      if (q >= 1) {
        v.via = 1;
        Z.colpo = 1;
        schizza(tx, ty + 6, c, 5 + grande * 5, 170 + grande * 60);
        continue;
      }
      resta += v.n;
      /* sotto alla barra il numero si scioglie in gocce: barra, lattine e combo restano pulite */
      const su = clamp((y - 178 - sicuro()) / 24, 0, 1);
      /* la codina di gocce */
      if (q > 0)
        for (let i = 1; i < 6; i++) {
          const b = Math.max(0, e - i * 0.05),
            o = 1 - b;
          g.globalAlpha = 0.6 - i * 0.1;
          g.fillStyle = c;
          g.beginPath();
          g.arc(o * o * v.x + 2 * o * b * cx + b * b * tx, o * o * y1 + 2 * o * b * (y1 - 40) + b * b * ty, (6 - i) * (0.6 + grande * 0.3), 0, 7);
          g.fill();
        }
      g.globalAlpha = su;
      g.save();
      g.translate(x, y);
      g.scale(nasce * (1 + v.k * 0.25) * (1 - e * 0.35), nasce * (1 + v.k * 0.25) * (1 - e * 0.35));
      g.font = `900 ${19 + grande * 8}px Archivo,sans-serif`;
      g.lineWidth = 6;
      g.strokeStyle = "rgba(5,7,10,.9)";
      g.strokeText("+" + migliaia(v.n), 0, 0);
      g.fillStyle = c;
      g.fillText("+" + migliaia(v.n), 0, 0);
      g.restore();
    }
    Z.vola = V.filter(v => !v.via);
    return resta;
  };
  const puntiH = (Z, dt) => {
    const meta = Z.s.punti - volano(Z, dt, W / 2, 92 + sicuro()),
      m = Math.max(0, meta - (Z.pv || 0));
    Z.pv = Math.min(meta, (Z.pv || 0) + m * (1 - Math.exp(-dt * 9)));
    Z.colpo = Math.max(0, (Z.colpo || 0) - dt * 6);
    const n = m < 12 ? meta : Math.floor(Z.pv / 10) * 10,
      k = 1 + 0.14 * Z.colpo,
      f = Math.min(40, W * 0.098),
      c = f * 0.66,
      T = migliaia(n),
      L = [...T].map(x => (x === "." ? f * 0.3 : c)),
      w = L.reduce((a, b) => a + b, 0);
    g.save();
    g.translate(W / 2, 92 + sicuro());
    g.scale(k, k);
    g.font = `900 ${f}px Archivo,sans-serif`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.lineJoin = "round";
    g.lineWidth = 8;
    g.strokeStyle = "rgba(5,7,10,.9)";
    g.fillStyle = n >= R.MILIONE || Z.oro ? "#ffd257" : Z.s.sup ? "#8dffc0" : "#fff";
    for (const q of ["strokeText", "fillText"]) {
      let x = -w / 2;
      [...T].forEach((l, i) => (g[q](l, x + L[i] / 2, 0), (x += L[i])));
    }
    g.restore();
  };
  /* LA COMBO: un numero solo, che cresce a ogni cosa fatta senza perdere il filo. E il nome del gap, spruzzato per terra */
  const disCombo = (Z, dt, y0) => {
    const n = Z.s.combo,
      L = LU[Z.l];
    Z.cb = Math.max(0, (Z.cb || 0) - dt * 4);
    Z.ca = (Z.ca || 0) + ((n > 1 ? 1 : 0) - (Z.ca || 0)) * (1 - Math.exp(-dt * 12));
    if (n > 1) Z.cn = n;
    g.textAlign = "center";
    g.textBaseline = "middle";
    if (Z.ca > 0.03) {
      const x = W / 2 - Math.min(170, W * 0.38) / 2 - 24,
        y = 150 + sicuro(),
        k = (1 + Z.cb * 0.4) * (1 + Math.min(12, Z.cn) * 0.025);
      g.save();
      g.globalAlpha = Z.ca;
      g.translate(x, y);
      g.rotate(-0.1);
      g.scale(k, k);
      g.font = "italic 900 27px Archivo,sans-serif";
      g.lineJoin = "round";
      g.lineWidth = 7;
      g.strokeStyle = "rgba(5,7,10,.9)";
      g.strokeText("x" + Z.cn, 0, 0);
      g.fillStyle = Z.cn >= 12 ? "#ffcb2e" : Z.cn >= 7 ? "#22e07a" : Z.cn >= 4 ? misto(L.k, "#ffffff", 0.2) : "#fff";
      g.fillText("x" + Z.cn, 0, 0);
      /* quanto filo resta */
      if (Z.s.terra && !Z.s.su && Z.s.man <= 0) {
        g.fillStyle = "rgba(255,255,255,.9)";
        g.fillRect(-15, 18, 30 * clamp(Z.s.filo / R.FILO, 0, 1), 3);
      }
      g.restore();
    }
    if (Z.per && (Z.per.t += dt) < 0.9) {
      const q = Z.per.t,
        k = 1 - (1 - clamp(q / 0.18, 0, 1)) ** 3;
      g.save();
      g.globalAlpha = clamp((0.9 - q) / 0.3, 0, 1);
      g.translate(Z.fx + 92 * K, y0 - (Z.s.y + 30 + q * 20) * K);
      g.rotate(-0.1);
      g.scale(k * 1.5, k * 1.5);
      g.font = "italic 900 26px Archivo,sans-serif";
      g.lineJoin = "round";
      g.lineWidth = 7;
      g.strokeStyle = "rgba(5,7,10,.9)";
      const d = "x" + Z.per.n;
      g.strokeText(d, 0, 0);
      g.fillStyle = "#22e07a";
      g.fillText(d, 0, 0);
      g.restore();
    }
    if (Z.nome && (Z.nome.t += dt) < 1.9) {
      const q = Z.nome.t,
        k = 1 - (1 - clamp(q / 0.25, 0, 1)) ** 3;
      g.save();
      g.globalAlpha = k * clamp((1.9 - q) / 0.5, 0, 1);
      g.translate(W / 2, y0 + (H - y0) * (W > H ? 0.55 : 0.42));
      g.rotate(-0.05);
      g.scale(0.7 + 0.3 * k, 0.7 + 0.3 * k);
      g.font = `900 ${Math.min(34, W * 0.078)}px Archivo,sans-serif`;
      /* le scritte lunghe si stringono: mai fuori dallo schermo */
      const lw = g.measureText(Z.nome.n).width + 40;
      if (lw > W - 20) g.scale((W - 20) / lw, (W - 20) / lw);
      g.lineJoin = "round";
      g.lineWidth = 8;
      g.strokeStyle = "rgba(5,7,10,.85)";
      g.strokeText(Z.nome.n, 0, 0);
      g.fillStyle = L.tx || L.k;
      g.fillText(Z.nome.n, 0, 0);
      g.restore();
    }
    g.textAlign = "start";
    g.textBaseline = "alphabetic";
  };
  let sic = 0;
  const sicuro = () => sic;
  /* I TRICK (Luca, 1 gen 2027: "quando fai un po' di cose che non becchi malus, fai qualche trick"): la corsa pulita li sblocca, a tre gradini.
     Non cambiano né altezza né urti: sono solo il premio. tavola = giri della tavola, volta = la tavola si gira sotto ai piedi, presa = la prende con la mano, giro = capriola */
  const TRUCCHI = {
    napoli: [{ tavola: 1 }, { tavola: 2 }, { tavola: 2, giro: 1 }],
    modena: [{ tavola: 0, presa: 1 }, { tavola: 1, volta: 1 }, { tavola: 1, presa: 1, giro: 1 }],
    roma: [{ tavola: 0, volta: 1 }, { tavola: 1, presa: 1 }, { tavola: 1, giro: 1 }],
    bologna: [{ tavola: 1, volta: 1 }, { tavola: 2, presa: 1 }, { tavola: 2, giro: 1 }],
    genova: [{ tavola: 2 }, { tavola: 1, volta: 1, presa: 1 }, { tavola: 1, volta: 1, giro: 1 }]
  };
  const colora = Z => Z.muri.push({ ...macchia(), t: 0, x: Z.cx * 0.6 + Z.fx / K + 20, y: 105 + Math.random() * 50, r: 30 + (Z.gr || 0) * 13, c: Z.muri.length % 3 === 2 ? "#22e07a" : LU[Z.l].k });
  /* LE EVOLUZIONI, solo dalle rampe accese: capriola con la presa, tavola che gira due volte, capriola col giro, doppia capriola */
  const EVO = [{ tavola: 0, presa: 1, giro: 1 }, { tavola: 2, volta: 1 }, { tavola: 2, giro: 1 }, { tavola: 1, presa: 1, giro: 2 }];
  /* LE POSE A MOLLA: partono piano e arrivano morbide, invece di scattare. Z.Pv = quanto sta andando svelto ogni pezzo del corpo */
  const molla = (Z, m, dt, vel) => {
    const w = vel * 1.9,
      n = Math.max(1, Math.ceil(dt / 0.009)),
      h = dt / n,
      va = (p, v, a) => {
        if (Array.isArray(p)) {
          const P = [],
            V = [];
          p.forEach((x, i) => (([P[i], V[i]] = va(x, v ? v[i] : 0, a[i]))));
          return [P, V];
        }
        v = v || 0;
        for (let i = 0; i < n; i++) (v += (w * w * (a - p) - 2 * w * v) * h), (p += v * h);
        return [p, v];
      },
      P = {},
      V = {};
    for (const q in Z.P) [P[q], V[q]] = va(Z.P[q], Z.Pv && Z.Pv[q], m[q]);
    Z.Pv = V;
    return P;
  };
  const trucco = Z => (Z.s.inEvo && Z.s.evo ? EVO[Z.s.evo - 1] : TRUCCHI[Z.l][Z.gr || 0]);
  /* il voto per Gold Top (gara.js). Coi giri le lattine prese possono essere più di quelle per strada: il massimo del voto è una volta e mezza quelle che servono */
  const voto = s => {
    if (!window.DRPGARA || s.gara) return;
    s.gara = 1;
    const n = Math.round((s.p.intero || s.p.serve) * 1.5);
    window.DRPGARA.skate({ fine: s.fine, t: s.t, liv: s.liv, prese: Math.min(n, s.prese), p: { luogo: s.p.luogo, serve: s.p.intero || s.p.serve, gocce: { length: n } } });
  };
  const evento = e => {
    const Z = scena,
      s = Z.s,
      L = Z.L || LU[Z.l],
      sx = Z.fx || FX(),
      sy = Z.y0 - s.y * K;
    if (e.startsWith("goccia")) {
      const q = Z.p.gocce[+e.slice(6)];
      Z.su.push({ x: sx + (q.x - s.x) * K, y: Z.y0 - q.y * K, t: 0 });
      fai("goccia", Z.serie++);
      Z.serie % 2 || fai("lattina");
      schizza(sx + (q.x - s.x) * K, Z.y0 - q.y * K, "#22e07a", 12, 240);
      onda(Z, q.x, q.y, "#22e07a", 52);
      if (!Z.piena && s.prese >= Z.p.serve) {
        Z.piena = true;
        setTimeout(() => fai("piena"), 380);
      }
      return;
    }
    if (e.startsWith("panni")) {
      Z.netta = 0;
      schizza(sx, sy - 90 * K, "#e9dfc8", 10, 200);
      return fai("terra");
    }
    if (e === "carta") {
      schizza(sx, sy - 60 * K, "#ffe08a", 26, 420);
      onda(Z, s.x, s.y + 60, "#ffe08a", 110);
      Z.gode = 1;
      fai("presa");
      return fai("piena");
    }
    if (e === "bagno") {
      /* dentro alla pozzanghera: uno schizzo alto, ed è bagnato */
      alza("acqua", sx, sy + 4, 26, 420, -60);
      schizza(sx, sy, "#8fdcff", 16, 330, -40);
      schizza(sx, sy, "#e2f8ff", 8, 260, 20);
      Z.scossa = Math.max(Z.scossa || 0, 0.5);
      Z.bagnato = 1.1;
      window.DRPAIU && window.DRPAIU.strada.sbaglia(Z.p.bagni.find(b => s.x > b.x && s.x < b.x + b.w));
      return sciacqua();
    }
    if (e.startsWith("birra")) {
      const q = Z.p.birre[+e.slice(5)];
      if (q.k === 3) {
        /* il contratto in faccia: fogli dappertutto */
        for (let j = 0; j < 9; j++) schizza(sx + (q.x - s.x) * K, Z.y0 - q.y * K, j % 3 ? "#fff8e6" : "#e0244f", 3, 240);
        Z.parla = { c: { x: q.x, w: 0 }, t: 0, d: "Hai firmato!" };
      } else if (q.k) alza("polvere", sx + 20 * K, sy - 50 * K, 26, 190, 30), (Z.nebbia = q.k === 2 ? 2.2 : 1.1);
      else schizza(sx + (q.x - s.x) * K, Z.y0 - q.y * K, "#f0a020", 20, 260), schizza(sx + (q.x - s.x) * K, Z.y0 - q.y * K, "#fff0cf", 8, 200);
      Z.serie = Z.netta = 0;
      batti(60);
      return fai("birra");
    }
    if (e === "calma") return;
    if (e.startsWith("acqua") || e.startsWith("salva")) {
      /* l'acqua lava via tutto; se copre da un malus, quello scoppia in gocce */
      schizza(sx, sy - 50 * K, "#7fd6ff", 34, 380);
      onda(Z, s.x, s.y + 50, "#7fd6ff", 120);
      Z.nebbia = 0;
      Z.gode = 1;
      batti(16);
      sciacqua();
      return fai("lattina");
    }
    if (e.startsWith("lega")) return void (Z.cb = 1);
    if (e === "lancio") {
      Z.gode = 1;
      onda(Z, s.x, s.y, L.k, 150, 1);
      alza("polvere", sx, sy + 4, 16, 300, -80);
      batti(18);
      return fai("salto");
    }
    if (e === "super") {
      Z.nome = { n: "SUPER BONUS", t: 0 };
      Z.gode = 1;
      onda(Z, s.x, s.y + 50, "#8dffc0", 220, 1);
      schizza(sx, sy - 40 * K, "#8dffc0", 60, 560);
      return fai("piena");
    }
    if (e === "evo") {
      Z.gode = 1.4;
      onda(Z, s.x, s.y, "#8dffc0", 240, 1);
      alza("polvere", sx, sy + 4, 26, 380, -90);
      schizza(sx, sy, "#8dffc0", 50, 620);
      batti([16, 20, 30]);
      return fai("volo");
    }
    if (e.startsWith("evoluzione")) {
      (Z.tt = 0), (Z.tr = 1e-3), (Z.gode = 1);
      colora(Z);
      onda(Z, s.x, s.y + 60, s.evo % 2 ? L.k : "#8dffc0", 110 + s.evo * 25);
      schizza(sx, sy - 40 * K, L.k, 16 + s.evo * 8, 340 + s.evo * 60);
      fai("lattina");
      return fai("goccia", 2 + s.evo * 3);
    }
    if (e === "doppio") return void (onda(Z, s.x, s.y, L.k, 100, 1), alza("polvere", sx, sy + 4, 10, 200, 60), fai("salto"));
    if (e.startsWith("beffa")) {
      /* saltato: resta con un palmo di naso */
      const c = Z.p.cose[+e.slice(5)];
      c.beffa = 1;
      Z.parla = { c, t: 0, d: MANAGER[c.c].via };
      return batti(20);
    }
    if (e.startsWith("rompe")) {
      /* DROP LAVA con lo scatto ci passa in mezzo: la cosa diventa vernice */
      const c = Z.p.cose[+e.slice(5)];
      for (const k of [L.k, "#22e07a", "#dfe6ef"]) schizza(Z.fx + (c.x + c.w / 2 - s.x) * K, Z.y0 - 34 * K, k, 22, 520, 160);
      alza("polvere", sx + 20 * K, sy - 10 * K, 18, 320, -60);
      onda(Z, c.x + c.w / 2, 30, L.k, 150);
      Z.scossa = Math.max(Z.scossa || 0, 0.5);
      batti(26);
      return fai("presa");
    }
    if (e.startsWith("giro")) {
      /* un giro: la scritta è solo il numero, quanto valgono adesso le lattine */
      Z.gr = [1, 2, 0][s.giri % 3];
      (Z.tt = 0), (Z.tr = 1e-3), (Z.gode = 0.9);
      Z.per = { n: Math.min(3, 1 + s.giri), t: 0 };
      onda(Z, s.x, s.y + 60, "#22e07a", 90);
      schizza(sx, sy - 40 * K, L.k, 14, 300);
      fai("lattina");
      return fai("goccia", 2 + s.giri * 3);
    }
    if (e.startsWith("gap")) {
      Z.nome = { n: Z.p.buche[+e.slice(3)].nome, t: 0 };
      Z.gode = 1;
      onda(Z, s.x, s.y, L.k, 170, 1);
      alza("polvere", sx, sy + 4, 14, 260, -60);
      return fai("presa");
    }
    if (e === "entra" || e === "aggancia") {
      Z.gode = 0.8;
      onda(Z, s.x, s.y + 40, L.k, 120);
      schizza(sx, sy - 30 * K, L.k, 22, 320);
      batti(16);
      return fai("sale");
    }
    if (e.startsWith("combo")) {
      /* combo chiusa bene: le lattine guadagnate volano nella goccia */
      const b = +e.split("_")[1];
      for (let i = 0; i < b; i++) Z.su.push({ x: sx + i * 22 * K, y: sy - 90 * K, t: -i * 0.25 });
      if (b > 0) onda(Z, s.x, s.y + 60, "#22e07a", 110), fai("goccia", 6);
      return;
    }
    if (e === "spinta") {
      fai("sale");
      Z.sapeva = true;
      localStorage.setItem("jerks-sksp", "1");
      alza("polvere", sx - 30 * K, Z.y0 - s.y * K + 4, 12, 230, -110);
      batti(14);
      return;
    }
    if (e === "turbo") {
      fai(e);
      Z.gode = 1;
      schizza(sx, sy - 30 * K, "#22e07a", 50, 520);
      onda(Z, s.x, s.y + 50, "#22e07a", 150);
      batti([20, 30, 40]);
      return;
    }
    if (e === "gira") (Z.gr = (Z.netta || 0) > 18 ? 2 : (Z.netta || 0) > 10 ? 1 : 0), (Z.tt = 0), (Z.tr = 1e-3), (Z.gode = 0.9), colora(Z), schizza(sx, sy - 20 * K, L.k, 8, 200);
    fai(e === "gira" ? MOSSA[Z.l] : e);
    if (e === "cade") {
      window.DRPAIU && window.DRPAIU.strada.sbaglia(s.colpa);
      if (s.colpa && MANAGER[s.colpa.c]) s.colpa.ride = Z.t || 1;
      if (s.colpa && (s.colpa.c === "vecchio" || MANAGER[s.colpa.c])) (Z.parla = { c: s.colpa, t: 0, d: L.dice }), fai("vecchio");
      Z.tr = 0;
    }
    if (e === "salto") {
      alza("polvere", sx - 24 * K, sy + 4, 5, 110, -50);
      /* OGNI TRICK HA UN PERCHÉ: nasce da quello che c'è sotto. Ostacolo = la tavola gira, pozzanghera = presa coi piedi in salvo, vuoto = quello grosso. Un salto a vuoto resta un salto */
      const c = q => (q || []).some(c => c.x + c.w > s.x && c.x < s.x + s.v * 0.55);
      const g1 = c(Z.p.buche) ? 2 : c(Z.p.bagni) ? 1 : c(Z.p.cose.filter(c => !c.su)) ? 0 : -1;
      if (g1 >= 0 && !Z.tr) (Z.gr = g1), (Z.tt = 0.1);
    }
    /* LA GUARDIA ADDOSSO: la strada si stringe, lei allunga la mano a ogni errore. Seminata, inciampa e resta indietro */
    if (e === "addosso") fai("sirena"), (Z.morso = 0.5);
    if ((e === "vuoto" || e === "foga") && s.guai > 0.35) Z.morso = 0.5;
    if (e === "seminata") {
      Z.inc = 0.9;
      onda(Z, s.x, s.y + 30, "#22e07a", 150, 1);
      fai("capriola");
    }
    if (e === "semina") {
      /* le guardie inciampano, e una goccia vola nella carica */
      Z.inc = 0.9;
      onda(Z, s.x, s.y + 30, "#22e07a", 90);
      for (let i = 0; i < 3; i++) Z.su.push({ x: sx - i * 10 * K, y: sy - 60 * K, t: -i * 0.06 });
    }
    if (e === "salto") schizza(sx - 16 * K, sy + 4, L.k, 6, 110, -s.v * 0.4);
    if (e === "terra" && s.cad <= 0) alza("acqua", sx - 10, sy + 3, 7, 210 + s.v * 0.12, -70);
    if (e === "terra" && s.cad <= 0) alza("polvere", sx, sy + 4, Math.round(4 + clamp((Z.vg || 0) / 90, 0, 12)), 150 + (Z.vg || 0) * 0.12, -40);
    if (e === "terra" && s.cad <= 0 && Z.passata && !s.birra) {
      /* ostacolo passato e atterraggio pulito: la strada risponde */
      Z.rimb = 0.3;
      onda(Z, s.x, s.y, L.k, 96, 1);
      schizza(sx, sy + 2, L.k, 16, 300, -s.v * 0.2);
    }
    if (e === "terra") Z.passata = Z.sopra = null;
    if (e === "terra" || e === "sale") (Z.atte = 0.1), e === "terra" && s.cad <= 0 && schizza(sx, sy + 2, L.k, Math.round(8 + Z.pieno * 18), 190 + Z.pieno * 90, -s.v * 0.4);
    if (e === "cade") {
      Z.serie = Z.netta = 0;
      Z.rott = { t: 0, n: s.crepe };
      schizza(sx, sy, "#b07a44", 6 + s.crepe * 4, 300);
      alza("polvere", sx, sy + 4, 16, 240, -40);
      Z.piena = s.prese >= Z.p.serve;
      schizza(sx, sy - 40 * K, L.k, 14 + (s.perse || 0) * 6, 330);
      onda(Z, s.x, s.y + 30, L.k, 170);
      Z.urto = { x: sx, y: sy - 46 * K, t: 0, a: Math.random() * 6 };
      botta(Z);
    }
    if (e === "presa") {
      /* la mano sulla spalla */
      voto(s);
      musica("");
      str && va(str.gain, 0, 0.05);
      fai("persa");
      batti([30, 40, 60]);
      Z.fine = 0.3;
      Z.dopo = () => persa(Z.l, Z);
      return;
    }
    if (e === "volo") (Z.lento = 0.62), musica(""), str && va(str.gain, 0, 0.05);
    if (e === "vinta" || e === "persa") {
      voto(s); // il voto per Gold Top (gara.js)
      Z.lento = e === "vinta" ? 0.34 : 0.8;
      const [bx, by] = [sx + 30 * K, sy - 70 * K];
      if (e === "vinta") {
        Z.rotta = true;
        schizza(bx, by, L.k, 120, 620);
        schizza(bx, by, misto(L.k, "#ffffff", 0.4), 30, 480);
        schizza(bx, by, "#07090d", 24, 520);
        batti([20, 30, 60]);
      }
      Z.fine = 0.42;
      Z.dopo = () => (e === "vinta" ? vinta(Z.l, Z) : persa(Z.l, Z));
    }
  };

  /* ---------- come finisce ---------- */
  const colata = (k, poi) => {
    /* la vernice copre tutto dall'alto e sotto cambia la scena */
    const c = el.querySelector(".sk-co");
    c.style.setProperty("--k", k);
    c.innerHTML = Array.from({ length: 9 }, (_, i) => `<i style="left:${i * 11.2 - 1}%;--h:${[16, 34, 9, 26, 44, 13, 30, 8, 22][i]}vh;--w:${[9, 7, 12, 8, 9, 13, 7, 11, 8][i]}vw"></i>`).join("");
    c.className = "sk-co giu";
    setTimeout(() => {
      if (!vivo) return;
      poi();
    }, piano.matches ? 0 : 430);
  };
  /* quello che resta della partita appena finita: serve ai record */
  let fatto = null;
  const chiude = Z => {
    Z.come && Z.come.esito && Z.come.esito(Z.s.fine === "vinta", Z);
    fatto = { co: Z.co, vita: Z.s.vita, c: Z.come, p: Z.s.punti, v: Z.n || 1, l: Z.l, q: Z.q, vinta: Z.s.fine === "vinta" };
    (fatto.vinta || !Z.s.vita) && cadute(Z.q + "-" + (Z.come && Z.come.esito ? "s" : "") + (Z.n || 1), fatto.vinta ? 0 : 1);
  };
  /* la finestra della camera, nell'immagine della casa (700 x 900) */
  const FIN = { milano: [316, 217, 80, 114], napoli: [438, 178, 94, 114], pavia: [463, 414, 84, 104], roma: [470, 366, 80, 158], bologna: [464, 215, 77, 118], genova: [443, 378, 84, 118] };
  const LETTO = { gatto: 0.72, entra: 1.9, dentro: 2.2, chiude: 2.45, accende: 2.65, zoom: 2.7, lampada: 3.0, salta: 3.4, coperta: 4.0, buio: 4.9, esce: 5.6, carta: 6.75 }; // secondi
  /* DA CHI SI DORME (Luca, 2 gen 2027: "se Gab vince la partita a Roma, entra nel suo letto e basta. Se vince la partita a Pavia, va a dormire a casa di Gaia"): ogni città ha il suo padrone di casa. Da un altro si sta "nella stanza, ma non nel letto": il padrone è nel letto, l'ospite per terra nel sacco */
  const PADRONE = { napoli: "napoli", roma: "roma", pavia: "modena", bologna: "bologna", genova: "genova" },
    daChi = (l, q) => PADRONE[q] || l;
  /* la scena di casa: dove sta la finestra, e chi ci dorme */
  const aCasa = (l, Z, altro) => {
    const S = (scena = { k: "vinta", l, q: Z.q, t: 0, v: 0, P: T.pose.festa, oro: Z.oro, dy: 0, da: l, ...altro });
    const k = CASA(),
      y0 = H * (W > H ? 0.82 : 0.75),
      u = (60 * K * k) / 100,
      f = FIN[Z.q];
    S.fx = W / 2 - 350 * u + (f[0] + f[2] / 2) * u;
    S.fy = y0 - 900 * u + 15 * K * k + 2 + (f[1] + f[3] / 2) * u;
    const d = daChi(l, Z.q);
    T.gatto(d) || carica("gatto-" + d).then(i => T.mettiGatto(d, i), () => 0);
    if (d !== l)
      Promise.all([carica("stanza-" + d), T.pronto(d) ? 0 : Promise.all([carica("tizio-" + d), carica("fronte-" + d)]).then(([i, f]) => (T.metti(d, i), T.mettiFronte(d, f)))]).then(([i]) => {
        STANZA[d] = i;
        /* solo se è arrivata prima che si veda la camera */
        if (S.t < LETTO.accende - 0.1) S.da = d;
      }, () => 0);
    return S;
  };
  const vinta = (l, Z) => {
    chiude(Z);
    Z.all && Z.all.chiudi();
    /* prima si va avanti, poi la carta: un intoppo nella pesca non deve mai fermare chi ha vinto */
    const M0 = Z.come || {},
      prima = platino(Z.q);
    M0.esito || avanza(Z.q, Z.n, M0.c);
    const c = pesca(l),
      c2 = M0.tosto && c ? pesca(l, c) : null; // le tappe toste danno due carte
    const plat = !prima && platino(Z.q);
    /* scritta subito: chiudere a metà non la cambia */
    if (c) D.prendi(M0.esito || Z.s.vita ? "k." + Date.now().toString(36) : biglV(Z.q, Z.n), c);
    if (c2) D.prendi("k." + Date.now().toString(36) + "b", c2);
    /* la carta trovata per strada: mai la stessa. Senza account si vede, ma è sua solo se entra da qui */
    const T1 = Z.s.carta && trovabile(Z.q, Z.n) ? CARTE.flatMap(k => D.premi(k)).filter(x => x.a !== (c && c.a) && x.a !== (c2 && c2.a)) : [],
      tr = T1.length && T1[Math.floor(Math.random() * T1.length)],
      osp = D.ospite();
    if (tr && !osp) D.prendi(biglT(Z.q, Z.n), tr);
    colata(LU[l].k, () => {
      el.dataset.s = "vinta";
      const S = aCasa(l, Z),
        fy = S.fy;
      const ui = el.querySelector(".sk-ui");
      if (c || tr || plat) {
        ui.innerHTML = `<div class="sk-vi${["", "", " due", " due tre"][[tr, c, c2].filter(Boolean).length] || ""}" style="--dx:${Math.round(S.fx - W / 2)}px;--dy:${Math.round(fy - H * 0.42)}px;--q:${LETTO.carta}s">${plat ? `<div class="sk-pl"><svg viewBox="0 0 24 25.5"><path d="${GOC}"/></svg><b>${POSTI[Z.q].n} platinata</b></div>` : ""}${c || tr ? `<div class="sk-cc">${[tr, c, c2].filter(Boolean).map(x => `<div class="sk-ca">${D.faccia(x.k + "|" + x.a)}${D.segno(x)}</div>`).join("")}</div>` : ""}<div class="sk-bt">${
          osp && tr ? "<p>Bella, eh? Senza account non è tua.</p>" : ""
        }${c || tr ? (osp ? `<button type="button" class="btn" data-entra>${tr ? "Entra" : "Entra e tienila"}</button>` : "") : ""}<button type="button" class="btn${osp && (c || tr) ? " k" : ""}" data-mappa>Continua</button><div class="sk-b2">${(c || tr) && !osp ? '<button type="button" class="btn k" data-album>Album</button>' : ""}${M0.esito ? "" : '<button type="button" class="btn k" data-record>Record</button>'}</div></div></div>`;
      } else ui.innerHTML = "";
      /* LE DIECI GOCCE: quella di stanotte si riempie appena si accende la finestra */
      if (!plat && !M0.esito) ui.insertAdjacentHTML("beforeend", `<div class="sk-ok" style="--q:${LETTO.accende}s;--k:${LU[l].k}">${gocce7(Z.q, 0, Z.n)}</div>`);
      S.c = c || tr || plat;
      S.album = tr || c;
      S.plat = plat;
      if (osp && tr) S.tr = [biglT(Z.q, Z.n), tr];
      /* un tocco salta alla fine */
      S.salta = () => {
        if (S.t < LETTO.carta - 0.1 && S.t > 0.4) {
          S.t = LETTO.carta - 0.05;
          ui.getAnimations({ subtree: true }).forEach(a => {
            const q = a.effect.getTiming().delay;
            if (q >= LETTO.carta * 1000 - 1 && a.currentTime < q - 50) a.currentTime += q - 50 - a.currentTime - (q - LETTO.carta * 1000);
          });
        }
      };
      fai("vinta");
    });
  };
  const persa = (l, Z) => {
    chiude(Z);
    el.dataset.s = "persa";
    const S = (scena = { k: "presa", l, q: Z.q, t: 0, v: 0, oro: Z.oro, cx: Z.cx + (Z.sf || 0), fx: Z.fx, z: Z.zt || 1, pend: Z.pend || 0, bassa: 1, sale: Z.sale || 0, y0: Z.y0, sale0: Z.sale || 0 });
    /* la vita extra: una a corsa, mai in quelle della season. Con il tasto sullo schermo si aspetta di più prima di andare avanti */
    const vi = Z.s.vita || (Z.come && Z.come.esito) ? "" : window.DRPDOP.tasto();
    S.Z = Z;
    el.querySelector(".sk-ui").innerHTML = `<div class="sk-pe">${vi}<button type="button" class="btn${vi ? " k" : ""}" data-ancora>Rigioca</button>` + '<button type="button" class="btn k" data-record>' + (Z.come && Z.come.esito ? "Season" : "Record") + "</button></div>";
    const al = Z.all ? Z.all.perso() : { h: "", bt: "" };
    el.querySelector(".sk-pe").insertAdjacentHTML("afterbegin", al.h + al.bt);
    S.parla = null;
    S.P = Z.P;
    fai("sirena");
    /* chiunque gioca finisce sullo schermo dei record (Luca). Chi è scappato prima torna a dormire ("dammela più spesso l'animazione che torna a dormire a casa") */
    const avanti = () => {
      if (!vivo || scena !== S) return;
      if (S.sceglie) return void setTimeout(avanti, 1500);
      if (!S.quasi) return apriRecord(fatto);
      colata(LU[l].k, () => {
        if (!vivo || scena !== S) return;
        el.dataset.s = "vinta";
        const C = aCasa(l, Z, { perso: 1 });
        el.querySelector(".sk-ui").innerHTML = "";
        C.salta = () => C.t > 0.4 && C.t < LETTO.carta - 0.1 && (C.t = LETTO.carta - 0.05);
      });
    };
    setTimeout(avanti, al.h ? 15000 : vi || al.bt ? 7000 : 2600);
    /* L'ARRESTO SOLO A CHI VA DAVVERO MALE (Luca, 2 gen 2027: "devi essere proprio scarso o ti sei fermato"): meno di metà goccia, oppure il dito fermo da un pezzo. Chi gioca normale ci finisce 2 volte su 100 */
    const n = Z.p.serve - Z.s.prese;
    if (Z.s.preso || Z.s.prese < Z.p.serve * SCARSO || Z.s.t - (Z.ult || 0) > FERMO || n < 1) return;
    S.quasi = n;
    S.vx = S.v0 = 0;
    el.querySelector(".sk-pe").insertAdjacentHTML("afterbegin", `<p>${n === 1 ? "Mancava 1 lattina." : "Mancavano " + n + " lattine."}</p>`);
  };
  const vita = async () => {
    const S = scena;
    if (!S || S.k !== "presa" || S.sceglie) return;
    S.sceglie = 1;
    const c = await window.DRPDOP.chiedi(el, x => fai(x === "fuoco" ? "volo" : "tasto"));
    S.sceglie = 0;
    if (!c || !vivo || scena !== S) return;
    S.sceglie = 1; // la scena dopo è la corsa: lo schermo dei record non deve arrivarci sopra
    colata(LU[S.l].k, () => scena === S && corri(S.l, S.q, null, null, S.Z));
  };
  const SCARSO = 0.5,
    FERMO = 6; // secondi senza toccare
  /* CI SEI QUASI: lui continua a skateare, la guardia si ferma a prendere fiato e resta indietro */
  const scampa = (t, dt) => {
    const S = scena,
      e = liscio(clamp(S.t / 0.8, 0, 1)),
      z = S.z + ((W > H ? 1 : 1.12) - S.z) * e,
      x = S.fx + (W * (W > H ? 0.4 : 0.54) - S.fx) * e,
      v = 330 * liscio(clamp(S.t / 0.5, 0, 1)),
      P = T.pose,
      k = GR * K,
      molle = liscio(clamp((S.t - 0.7) / 0.5, 0, 1)); // la guardia molla
    S.cx += v * dt;
    S.vx += v * molle * dt;
    S.sale = S.sale0 + ((W > H ? 0.04 : 0.16) - S.sale0) * e;
    const y0 = mondo(S.q, S.cx, t, z, x, 0, 0, S.pend * (1 - e)),
      vx = x - (96 + 170 * (1 - liscio(clamp(S.t / 0.7, 0, 1)))) * K - S.vx * K,
      a = t * 13,
      ga = b => [Math.cos(b) * 17, -Math.max(0, Math.sin(b)) * 15, Math.cos(b) * 16];
    g.fillStyle = "rgba(2,3,6,.5)";
    for (const q of [x, vx]) {
      g.beginPath();
      g.ellipse(q, y0 + 4 * K, 38 * K, 6 * K, 0, 0, 7);
      g.fill();
    }
    if (vx > -120 * K) {
      g.save();
      g.translate(vx, y0 + 4 * K);
      g.scale(k * 0.98, k * 0.98);
      T.disegna(g, "guardia", T.mescola({ b: [0, -27 - Math.abs(Math.sin(a)) * 4], s: 28, c: -12, pd: ga(a), pa: ga(a + Math.PI), md: [20, -6 + Math.sin(a) * 5], ma: [30, -12 + Math.cos(a) * 5], t: [0, 0, 0] }, { b: [-4, -23], s: 58, c: -44 + Math.sin(t * 12) * 9, pd: [-12, 0, 0], pa: [13, 0, 0], md: [10, 23], ma: [13, 22], t: [0, 0, 0] }, molle), t, { piedi: 1 });
      g.restore();
    }
    const giro = (S.t - 0.35) % 1.15;
    S.P = S.P || P.corre;
    S.P = molla(S, S.t > 2.1 ? P.festa : giro > 0 && giro < 0.5 ? P.spinge : P.corre, dt, 12);
    g.save();
    g.translate(x, y0 + 3 * K);
    g.scale(k, k);
    T.disegna(g, S.l, S.P, t, { oro: S.oro, ruote: S.cx / 4.2, faccia: S.t > 0.9 ? "v" : "s", vento: -0.1 + Math.sin(t * 13) * 0.018, alza: 0 });
    g.restore();
    piove(t, y0, S.cx, 0.5);
    disSch(dt, H + 40);
  };
  const CASA = () => clamp((H * 0.52) / (444 * K), 0.7, 1.5);
  /* L'ARRESTO (Luca: "se perdi il poliziotto ti arresta"): una mano sulla spalla, la tavola sotto al braccio, la faccia di chi se l'è cercata. La guardia ha più fiatone di lui. Niente violenza */
  const arresto = (t, dt) => {
    const S = scena,
      L = LU[S.l];
    if (!strati[S.q]) return;
    if (S.quasi) return scampa(t, dt);
    const e = liscio(clamp(S.t / 0.55, 0, 1)),
      z = S.z + ((W > H ? 1.15 : 1.3) - S.z) * e,
      cx0 = W > H ? W * 0.36 : W * 0.56,
      x = S.fx + (cx0 - S.fx) * e;
    S.sale = S.sale0 + ((W > H ? 0.08 : 0.24) - S.sale0) * e;
    const y0 = mondo(S.q, S.cx, t, z, x, 0, 0, S.pend * (1 - e)),
      k = GR * K,
      f = t * 9,
      arriva = 1 - (1 - clamp((S.t - 0.1) / 0.5, 0, 1)) ** 3,
      fiato = Math.sin(f),
      vx = x - (82 + (1 - arriva) * 260) * K;
    g.fillStyle = "rgba(2,3,6,.5)";
    for (const q of [x, vx]) {
      g.beginPath();
      g.ellipse(q, y0 + 4 * K, 38 * K, 6 * K, 0, 0, 7);
      g.fill();
    }
    const vig = () => {
      g.save();
      g.translate(vx, y0 + 4 * K);
      g.scale(k * 0.98, k * 0.98);
      T.disegna(g, "guardia", { b: [0, -26 + fiato * 1.2], s: 20 + fiato * 5, c: -6 + fiato * 7, pd: [-10, 0, 0], pa: [11, 0, 0], md: [-4, 26], ma: [34, 0 + fiato * 1.5], t: [0, 0, 0] }, t, { piedi: 1 });
      g.restore();
    };
    /* lui: in piedi, la testa che fa no piano */
    g.save();
    g.translate(x, y0 + 4 * K);
    g.scale(k, k);
    const no = Math.sin(S.t * 5) * clamp(1.9 - S.t, 0, 1),
      b = { b: [0, S.l === "roma" ? -33 : -28], s: 6, c: 10 + no * 4, pd: [-8, 0, 0], pa: [9, 0, 0], md: [-15, 24], ma: [10, 30], t: [0, 0, 0] };
    T.disegna(g, S.l, b, t, { piedi: 1, faccia: "m", testa: no * 5, vento: Math.sin(t * 2) * 0.02 });
    /* la tavola sotto al braccio */
    if (S.Z && S.Z.s.crepe) {
      g.save();
      g.translate(-11, b.b[1] - 3);
      g.rotate(1.32);
      T.asse(g, S.l, S.Z.s.crepe, S.oro);
      g.restore();
    } else T.pezzo(g, S.l, "tavola0", -11, b.b[1] - 3, 1.32, 0.9, S.oro ? 2 : 0);
    g.restore();
    vig();
    g.setTransform(DP, 0, 0, DP, 0, 0);
    lampi(t, 0.75);
    piove(t, y0, 0, 1);
    if (S.t > 0.75 && !S.detto) (S.detto = 1), (S.parla = { c: { x: 0, w: 0 }, t: 0, d: "Vabbè…" }), fai("vecchio");
    if (S.parla) {
      const o = { parla: S.parla, y0: y0 - 168 * k + 312 * K };
      o.y0 = y0;
      fumetto(o, () => x + 20 * K, () => y0 - 150 * k, dt, 0, W);
      if (!o.parla) S.parla = null;
    }
    disSch(dt, H + 40);
  };
  /* LA CAMERA, vista dalla finestra (Luca: "se vinci entri a casa, ti metti nel letto e ti si vede dalla finestra"): x y w h = la finestra, q = secondi */
  /* la coperta col colore di chi ci dorme sotto */
  const coperta = (o, l) => {
    const cp = STANZA.coperta;
    if (cp && (!o.cpk || o.cpk.l !== l)) {
      const k = foglio(cp.width, cp.height),
        z = k.getContext("2d");
      z.drawImage(cp, 0, 0);
      z.globalCompositeOperation = "multiply";
      z.fillStyle = misto(LU[l].k, "#ffffff", 0.12);
      z.fillRect(0, 0, k.width, k.height);
      z.globalCompositeOperation = "destination-in";
      z.drawImage(cp, 0, 0);
      o.cpk = k;
      k.l = l;
    }
    return o.cpk;
  };
  /* la coperta arriva sotto al mento, mai sulla faccia (Luca, 2 gen 2027): prima si stende lei, poi si posa la testa */
  const COP = 28,
    stendi = (c, x, b, u, w) => {
      const a = c.width * 0.245, // dove comincia e dove finisce nell'immagine
        z = c.width * 0.802,
        h = (w * c.height) / c.width;
      g.drawImage(c, a, 0, z - a, c.height, x + COP * u, b - h, 73.8 * u - COP * u, h);
    };
  /* l'amico dorme già, nel suo letto */
  const dormono = (S, x, b, u, w, t, pa) => {
    const c = coperta(strati[S.q], pa);
    c && stendi(c, x, b, u, w);
    g.save();
    g.translate(x + 21 * u, b - 39 * u + Math.sin(t * 1.7) * 0.3 * u);
    g.rotate(-0.42);
    g.scale(0.56 * u, 0.56 * u);
    T.testa(g, pa, "c");
    g.restore();
  };
  /* e lui per terra, nel sacco a pelo del suo colore */
  const sacco = (S, x, b, u, t, c, occhi) => {
    const k = LU[S.l].k,
      re = Math.sin(t * 2.2) * 0.5 * u * c,
      x0 = x + 30 * u,
      x1 = x + (30 + 56 * c) * u,
      a = b - 15 * u - re;
    g.fillStyle = "rgba(0,0,0,.45)";
    g.beginPath();
    g.ellipse(x + 50 * u, b - 1.5 * u, 40 * u, 3 * u, 0, 0, 7);
    g.fill();
    /* il cuscino: lo zaino */
    g.fillStyle = misto(k, "#0a0c12", 0.66);
    g.beginPath();
    g.roundRect(x + 5 * u, b - 12 * u, 22 * u, 11 * u, 4 * u);
    g.fill();
    const capo = () => {
      g.save();
      g.translate(x + 23 * u, b - 15 * u);
      g.rotate(-0.5);
      g.scale(0.52 * u, 0.52 * u);
      T.testa(g, S.l, occhi ? "c" : "v");
      g.restore();
    };
    if (c < 0.05) return capo();
    const gr = g.createLinearGradient(0, a, 0, b);
    gr.addColorStop(0, misto(k, "#ffffff", 0.16));
    gr.addColorStop(0.55, misto(k, "#0a0c12", 0.2));
    gr.addColorStop(1, misto(k, "#0a0c12", 0.62));
    g.fillStyle = gr;
    g.beginPath();
    g.moveTo(x0, b - 1 * u);
    g.quadraticCurveTo(x0 - 5 * u, a + 5 * u, x0 + 3 * u, a + 1 * u);
    g.bezierCurveTo(x0 + 20 * u * c, a - 3 * u, x1 - 16 * u * c, a + 4 * u, x1 - 3 * u, a + 5 * u);
    g.quadraticCurveTo(x1 + 3 * u, a + 9 * u, x1, b - 1 * u);
    g.closePath();
    g.fill();
    /* le cuciture e la cerniera */
    g.strokeStyle = misto(k, "#0a0c12", 0.5);
    g.lineWidth = 0.7 * u;
    for (let i = 1; i < 5; i++) {
      const X1 = x0 + ((x1 - x0) * i) / 5;
      g.beginPath();
      g.moveTo(X1, a + (1 + i * 0.7) * u);
      g.quadraticCurveTo(X1 + 2.2 * u, (a + b) / 2, X1, b - 1.5 * u);
      g.stroke();
    }
    capo();
  };
  const camera = (S, x, y, w, h, q, t) => {
    const pa = S.da || S.l, // il padrone di casa
      osp = pa !== S.l,
      L = LU[pa],
      E = LETTO,
      u = w / 92,
      b = y + h,
      o = strati[S.q],
      /* entra al buio, preme la lampada, e quando dorme si spegne da sola */
      luce = (0.3 + 0.7 * (q < E.lampada ? 0 : q < E.lampada + 0.06 ? 0.7 : q < E.lampada + 0.11 ? 0.35 : 1)) * (1 - 0.72 * liscio(clamp((q - E.buio) / 0.5, 0, 1)));
    g.save();
    g.beginPath();
    g.rect(x, y, w, h);
    g.clip();
    /* la camera è dipinta (stanza.py): letto, lampada, dischi, cassa, lucine */
    const st = STANZA[pa];
    g.fillStyle = "#8a4a1e";
    g.fillRect(x, y, w, h);
    st && g.drawImage(st, x, b - (w * st.height) / st.width, w, (w * st.height) / st.width);
    /* sul poster la goccia col colore dello skater, per terra la tavola */
    g.fillStyle = L.k;
    g.fill(sagoma(5.6 * u, x + 66 * u, b - 70 * u));
    g.save();
    g.translate(x + 57 * u, b - 7 * u);
    g.scale(0.44 * u, 0.44 * u);
    T.pezzo(g, S.l, "tavola0", 0, 0, 0.05, 1, S.oro ? 2 : 0);
    g.restore();
    osp && dormono(S, x, b, u, w, t, pa);
    const rimb = q > E.coperta - 0.12 && q < E.coperta + 0.35 ? Math.sin((q - E.coperta + 0.12) * 14) * 2.4 * (1 - (q - E.coperta + 0.12) / 0.47) * u : 0,
      lx = x + 6 * u,
      ly = b - (osp ? 9 : 30) * u + rimb;
    const giu = clamp((q - E.salta) / (E.coperta - 0.12 - E.salta), 0, 1),
      dorme = q >= E.coperta - 0.12;
    /* l'ospite si mette dall'altra parte: la testa sotto ai piedi del letto, così non copre chi dorme */
    const specchio = () => (g.translate(2 * x + w, 0), g.scale(-1, 1));
    if (q >= E.salta && !dorme) {
      /* il tuffo nel letto */
      g.save();
      g.translate(x + (osp ? 112 - 43 * giu : 98 - 60 * giu) * u, ly - 4 * u - Math.sin(giu * 3.14) * 26 * u);
      g.scale(-0.5 * u, 0.5 * u);
      g.rotate(-1.25 * liscio(giu));
      T.disegna(g, S.l, { ...T.pose.festa, b: [0, -28], pd: [-9, 0, 0], pa: [12, -6, 0] }, t, { piedi: 1, faccia: "v" });
      g.restore();
    }
    if (dorme && osp) {
      g.save();
      specchio();
      sacco(S, x, b + rimb, u, t, liscio(clamp((q - E.coperta) / 0.35, 0, 1)), q > E.coperta + 0.2);
      g.restore();
    }
    else if (dorme) {
      const c = liscio(clamp((q - E.coperta) / 0.35, 0, 1)),
        re = Math.sin(t * 2.2) * 0.8 * u;
      /* la coperta sale, col colore dello skater, e respira con lui */
      coperta(o, S.l);
      const su = 1 + (Math.sin(t * 2.2) * 0.012 + 0.01) * c;
      g.save();
      g.translate(x + (1 - c) * 44 * u, b - 10 * u + (1 - c) * 3 * u);
      g.scale(1, su);
      o.cpk && stendi(o.cpk, 0, 10 * u, u, w);
      g.restore();
      g.save();
      g.translate(lx + 15 * u, ly - 9 * u);
      g.rotate(-0.42);
      g.scale(0.56 * u, 0.56 * u);
      T.testa(g, S.l, q > E.coperta + 0.2 ? "c" : "v");
      g.restore();
    }
    /* il gatto aspetta seduto per terra, poi salta sul letto e si acciambella ai piedi */
    {
      /* se c'è un ospite nel sacco a pelo si acciambella sopra di lui, lontano dalle facce */
      const s = clamp((q - E.coperta - 0.2) / 0.4, 0, 1),
        gx = x + (osp ? 18 + 22 * s : 79 - 18 * s) * u,
        gy = b - (3 + (osp ? 9 : 17) * s + Math.sin(s * Math.PI) * 12) * u;
      T.gatto(pa, g, s >= 1 ? "dorme" : s > 0 ? "corre" : "siede", gx, gy, 0.4 * u, osp ? 1 : -1, 0, s >= 1 ? 1 + Math.sin(t * 1.9) * 0.018 : 1);
    }
    /* il buio, e la lampada che ci fa il suo cerchio */
    if (luce < 0.99) {
      g.globalCompositeOperation = "multiply";
      g.fillStyle = misto("#131c3c", "#ffffff", luce);
      g.fillRect(x, y, w, h);
      g.globalCompositeOperation = "source-over";
    }
    /* la pioggia sul vetro: gocce ferme, e qualcuna che scende e si porta via le altre */
    g.lineCap = "round";
    for (let i = 0; i < 46; i++) {
      const a = (i * 0.618) % 1,
        c = (i * 0.37 + 0.11) % 1,
        corre = i % 6 === 0,
        yy = corre ? (c + t * (0.16 + a * 0.12)) % 1.15 : c,
        px = x + a * w + (corre ? Math.sin(yy * 22 + i) * 0.7 * u : 0),
        py = y + yy * h,
        r = (corre ? 0.95 : 0.35 + ((i * 0.77) % 1) * 0.45) * u;
      if (corre) {
        g.strokeStyle = "rgba(215,232,255,.16)";
        g.lineWidth = r * 1.1;
        g.beginPath();
        g.moveTo(px, py - 15 * u);
        g.lineTo(px, py);
        g.stroke();
      }
      g.fillStyle = "rgba(225,238,255,.30)";
      g.beginPath();
      g.ellipse(px, py, r * 0.8, r, 0, 0, 7);
      g.fill();
      g.fillStyle = "rgba(255,255,255,.75)";
      g.beginPath();
      g.arc(px - r * 0.25, py - r * 0.35, r * 0.24, 0, 7);
      g.fill();
    }
    /* il telaio */
    g.restore();
    g.strokeStyle = "#a08a6c";
    g.lineWidth = 2.4 * u;
    g.strokeRect(x, y, w, h);
  };
  const tondo = (x, y, w, h, r) => {
    g.beginPath();
    g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h);
    g.fill();
  };
  /* A CASA: entra, la porta si chiude, la finestra si accende e lo si vede buttarsi nel letto. Fuori smette di piovere e la guardia passa e se ne va. Poi dalla finestra esce la carta */
  /* LA GOCCIA TROVATA NEL FILM È LA CARTA (la storia di DRP, Luca, 2 gen 2027): entra in casa con lui, veglia accesa nella stanza, esce dalla finestra, si apre e dentro c'è la carta. Qui il posto delle carte, misurato una volta sola: da lì nascono */
  const postoCarta = S => {
    const cc = el.querySelector(".sk-cc"),
      R0 = e => {
        let x = 0,
          y = 0;
        for (let n = e; n && n !== el; n = n.offsetParent) (x += n.offsetLeft), (y += n.offsetTop);
        return [x + e.offsetWidth / 2, y + e.offsetHeight / 2];
      };
    if (!cc) return null;
    const c = R0(cc);
    for (const e of cc.children) {
      const p = R0(e);
      e.style.setProperty("--dx", Math.round(c[0] - p[0]) + "px");
      e.style.setProperty("--dy", Math.round(c[1] - p[1]) + "px");
    }
    return (S.gc = c);
  };
  const festa = (t, dt) => {
    const S = scena,
      L = LU[S.l],
      o = strati[S.q],
      E = LETTO;
    if (!o) return;
    const q = piano.matches ? Math.max(S.t, E.carta) : S.t,
      k = CASA(),
      u = (60 * K * k) / 100,
      f = FIN[S.q],
      vic = liscio(clamp((q - E.zoom) / 0.42, 0, 1)) * (1 - liscio(clamp((q - E.esce) / 0.42, 0, 1))),
      ZM = Math.min((W * 0.86) / (f[2] * u), (H * 0.5) / (f[3] * u)),
      z = 1 + (ZM - 1) * vic,
      y0 = mondo(S.q, 2400, t),
      P = T.pose;
    const voce = !piano.matches && S.c && S.album && window.DRPSKFILM && DRPSKFILM.voce;
    const buio = g.createLinearGradient(0, 0, 0, H);
    buio.addColorStop(0, "rgba(4,6,10,.62)");
    buio.addColorStop(1, "rgba(4,6,10,.2)");
    g.fillStyle = buio;
    g.fillRect(0, 0, W, H);
    /* ci si avvicina alla finestra */
    const mx = W / 2 - S.fx,
      my = H * 0.44 - S.fy;
    g.save();
    g.translate(S.fx + mx * vic, S.fy + my * vic);
    g.scale(z, z);
    g.translate(-S.fx, -S.fy);
    casa(o, W / 2, y0, 0, L, k);
    /* la porta: dentro c'è luce, i battenti si aprono e si richiudono */
    const ap = liscio(clamp((q - 0.5) / 0.35, 0, 1)) * (1 - liscio(clamp((q - E.dentro) / 0.25, 0, 1))),
      m = 60 * K * k,
      dw = m * (S.q === "pavia" ? 0.66 : 0.84),
      dh = m * 2.7;
    g.save();
    g.beginPath();
    g.moveTo(W / 2 - dw, y0);
    g.lineTo(W / 2 - dw, y0 - dh + dw);
    g.arc(W / 2, y0 - dh + dw, dw, Math.PI, 0);
    g.lineTo(W / 2 + dw, y0);
    g.clip();
    g.fillStyle = "#ffcf86";
    g.fillRect(W / 2 - dw, y0 - dh, dw * 2, dh);
    const batt = () => {
      for (const d of [-1, 1]) {
        const w = dw * (1 - ap * 0.94),
          bx = d < 0 ? W / 2 - dw : W / 2 + dw - w;
        g.fillStyle = d < 0 ? "#5a3018" : "#4a2612";
        g.fillRect(bx, y0 - dh, w, dh);
        g.strokeStyle = "rgba(0,0,0,.45)";
        g.lineWidth = 2;
        for (const h of [0.08, 0.5]) g.strokeRect(bx + w * 0.2, y0 - dh * (h + 0.34), w * 0.6, dh * 0.34);
      }
    };
    /* arriva, scende, entra */
    const e = 1 - (1 - clamp(q / 0.9, 0, 1)) ** 2,
      den = liscio(clamp((q - E.entra) / 0.3, 0, 1)),
      fs = clamp(k * K * 1.05, 0.75, 1.6) * (1 - den * 0.22),
      fuori = Math.min(W * 0.24, 150 * fs), // si ferma davanti alla porta, il gatto gli corre incontro
      x = -W * 0.2 + (W * 0.7 - fuori) * e + fuori * den,
      lui = () => {
        g.save();
        g.translate(x, y0 + 8 - den * 8);
        g.scale(fs, fs);
        T.disegna(g, S.l, T.mescola(P.corre, P.festa, liscio(clamp((q - 0.5) / 0.3, 0, 1)) * (1 - den)), t, { oro: S.oro, faccia: "v", vento: -0.14 * (1 - e) });
        voce && voce(g, -53 + Math.sin(t * 3.1) * 3, -122 + Math.cos(t * 2.3) * 4, 9.5, t);
        g.restore();
      };
    /* IL GATTO DI CASA (Luca, 2 gen 2027: "il gatto sempre simile al padrone di casa"): esce appena si apre, fa un salto di gioia, e rientrano insieme */
    const pd = daChi(S.l, S.q),
      micio = () => {
        const u = q - E.gatto,
          va = liscio(clamp(u / 0.34, 0, 1)),
          gioia = u - 0.34,
          torna = liscio(clamp((q - E.entra + 0.06) / 0.3, 0, 1)),
          gx = W / 2 - (fuori - 62 * fs) * va * (1 - torna),
          corre = gioia < 0 || torna > 0,
          su = gioia > 0 && gioia < 0.64 ? Math.abs(Math.sin((gioia / 0.32) * Math.PI)) * 20 * fs : 0;
        T.gatto(pd, g, corre ? (Math.floor(t * 11) % 2 ? "corre" : "corre2") : su > 3 ? "corre" : "siede", gx, y0 + 8 - 8 * Math.max(den, 1 - va) - su, fs * 1.1, torna > 0 ? 1 : -1, su > 3 ? 0.5 : 0);
      },
      dentro = q - E.gatto < 0.16 || den > 0.5;
    q > E.gatto && q < E.chiude && dentro && micio();
    den > 0.5 && q < E.chiude && lui();
    batt();
    g.restore();
    if (den <= 0.5) {
      g.fillStyle = "rgba(2,3,6,.5)";
      g.beginPath();
      g.ellipse(x, y0 + 8, 42 * fs, 5 * fs, 0, 0, 7);
      g.fill();
      lui();
    }
    q > E.gatto && !dentro && micio();
    if (q > E.gatto && !S.mi) (S.mi = 1), miao();
    if (q > E.chiude && !S.b) (S.b = 1), fai("porta");
    if (q > E.lampada && !S.la) (S.la = 1), fai("tasto");
    /* la finestra si accende */
    const acc = liscio(clamp((q - E.accende) / 0.18, 0, 1));
    if (acc > 0) {
      g.globalAlpha = acc;
      const wx = W / 2 - 350 * u + f[0] * u,
        wy = y0 - 900 * u + 15 * K * k + 2 + f[1] * u,
        al = g.createRadialGradient(S.fx, S.fy, 0, S.fx, S.fy, f[3] * u * 1.5),
        lu = 1 - 0.75 * liscio(clamp((q - E.buio) / 0.4, 0, 1));
      al.addColorStop(0, `rgba(255,190,90,${0.5 * lu})`);
      al.addColorStop(1, "rgba(255,190,90,0)");
      g.fillStyle = al;
      g.fillRect(S.fx - f[3] * u * 1.5, S.fy - f[3] * u * 1.5, f[3] * u * 3, f[3] * u * 3);
      camera(S, wx, wy, f[2] * u, f[3] * u, q, t);
      g.globalAlpha = 1;
    }
    if (q > E.coperta - 0.1 && !S.tu) (S.tu = 1), fai("terra");
    /* qui la guardia non c'è (Luca, 2 gen 2027: "sei andato a casa, io non la voglio vedere la guardia") */
    g.restore();
    const gc = voce && q > E.accende && q < E.carta + 0.7 ? S.gc || postoCarta(S) : S.gc;
    if (gc && voce && q > E.accende && q < E.carta + 0.7) {
      const v = liscio(clamp((q - E.esce) / 0.75, 0, 1)),
        sx = S.fx + mx * vic + f[2] * u * 0.3 * z,
        sy = S.fy + my * vic - f[3] * u * 0.27 * z,
        r0 = f[2] * u * 0.055 * z * liscio(clamp((q - E.accende) / 0.3, 0, 1)),
        r1 = Math.min(W * 0.11, H * 0.075),
        pr = clamp((q - E.esce - 0.75) / (E.carta - E.esce - 0.75), 0, 1),
        x = sx + (gc[0] - sx) * v + Math.sin(v * Math.PI) * W * 0.07,
        y = sy + (gc[1] - sy) * v + Math.sin(t * 2.6) * 2,
        r = r0 + (r1 - r0) * v;
      if (q < E.carta) voce(g, x, y, r * (1 + 0.14 * pr), t, pr);
      else voce.apri(g, gc[0], gc[1], r1 * 1.14, t, (q - E.carta) / 0.7);
    }
    if (S.c && q > E.carta && !S.s2) {
      S.s2 = 1;
      const p = gc || [S.fx, S.fy];
      schizza(p[0], p[1], L.k, 26, 420);
      gc && schizza(p[0], p[1], "#ffc24a", 26, 380);
      fai("piena");
    }
    /* senza carta si va dritti ai record */
    if (!S.c && q > E.esce + 0.9 && !S.rec) (S.rec = 1), apriRecord(fatto);
    disSch(dt, H + 40);
    piove(t, y0, 0, 0.55 * clamp(1 - q / 2.2, 0, 1));
  };

  /* ---------- I RECORD (Luca, 1 gen 2027: "chiunque gioca finisce su uno schermo enorme in cui listano i record... puoi mettere il tuo nome con 5 caratteri massimo") ----------
     Uno schermo gigante in città, come in sala giochi. I record di tutti stanno in Firestore, "skate/{ora}-{posto}" = {n nome, p punti, l skater, v livello, t}: firma anche chi non ha un account. Se la rete o le regole non ci sono resta la fila di questo telefono e si riprova.
     Il nome passa da pulito.js, qui e quando si legge. IL VANTAGGIO DEI PRIMI DIECI: tavola e scia d'oro, e si parte con lo scatto acceso */
  const REC = (() => {
    const DOVE = window.DRPSKURL || "https://firestore.googleapis.com/v1/projects/jerks-app/databases/(default)/documents",
      VIA = DOVE.slice(DOVE.indexOf("projects/")),
      PROVA = !window.DRPSKURL && !/github\.io$|^(www\.)?drp/.test(location.hostname), // le prove e le bozze restano sul telefono
      leggi = (k, v) => {
        try {
          return JSON.parse(localStorage.getItem(k)) || v;
        } catch (_) {
          return v;
        }
      },
      salva = (k, v) => {
        try {
          localStorage.setItem(k, JSON.stringify(v));
        } catch (_) {}
      },
      buono = n => /^[A-Z0-9!]{1,5}$/.test(n) && !(window.PULITO && window.PULITO.guarda(n, true));
    /* LETTURE CONTATE: il piano gratis è uno solo per tutta DRP. Ogni schermo {t quando, n quante righe chieste, r righe} resta sul telefono: un quarto d'ora per guardarlo, un'ora per partire (lì servono solo i primi dieci, per l'oro) */
    const cop = leggi("jerks-skc", {});
    let manda = false,
      att = 0;
    /* i miei, su questo telefono: {n, p, l, v, k chiave, via mandato} */
    const miei = () => leggi("jerks-skr", []);
    const lista = b => {
      const M = miei().filter(r => r.q + "-" + r.v === b),
        X = (cop[b] || {}).r || [],
        ho = new Set(X.map(r => r.id));
      return [...X, ...M.filter(r => !ho.has(r.k))].filter(r => buono(r.n)).sort((a, b) => b.p - a.p || (a.id ? -1 : 1)).slice(0, 50);
    };
    const scarica = async (b, n = 50) => {
      const c = cop[b] || { t: 0, n: 0, r: [] };
      if (PROVA || (c.n >= n && Date.now() - c.t < (n > 10 ? 9e5 : 36e5))) return;
      /* segnato subito: due richieste insieme non partono, e un rifiuto conta come letto */
      cop[b] = { ...c, t: Date.now(), n };
      try {
        const r = await fetch(DOVE + "/skate/" + b + ":runQuery", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ structuredQuery: { from: [{ collectionId: "r" }], orderBy: [{ field: { fieldPath: "p" }, direction: "DESCENDING" }], limit: n } }) });
        if (r.ok) {
          const N = (await r.json()).filter(x => x.document).map(({ document: d }) => ({ id: d.name.split("/").pop(), n: d.fields.n.stringValue, p: +d.fields.p.integerValue, l: d.fields.l.stringValue })),
            ho = new Set(N.map(x => x.id)),
            /* coi soli primi dieci, sotto restano le righe di prima */
            fondo = N.length === 10 ? N[9].p : -1;
          cop[b] = { t: Date.now(), n, ok: 1, r: n > 10 ? N : [...N, ...c.r.filter(x => !ho.has(x.id) && x.p <= fondo)] };
          ridai();
        }
        /* gli ultimi sedici schermi bastano */
        salva("jerks-skc", Object.fromEntries(Object.entries(cop).sort((a, b) => b[1].t - a[1].t).slice(0, 16)));
      } catch (_) {
        cop[b] = c;
      }
    };
    /* chi sfoglia i livelli: si legge solo dove ci si ferma */
    const guarda = b => {
      clearTimeout(att);
      att = setTimeout(() => scarica(b), 450);
    };
    const spedisci = async () => {
      if (PROVA || manda) return;
      manda = true;
      try {
        for (const x of miei().filter(x => !x.via && x.q).slice(-10))
          for (let n = 0; n < 4; n++) {
            const id = Math.floor(Date.now() / 36e5) + "-" + Math.floor(Math.random() * 300),
              r = await fetch(DOVE + ":commit", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ writes: [{ update: { name: `${VIA}/skate/${x.q}-${x.v}/r/${id}`, fields: { n: { stringValue: x.n }, p: { integerValue: x.p }, l: { stringValue: x.l } } }, updateTransforms: [{ fieldPath: "t", setToServerValue: "REQUEST_TIME" }], currentDocument: { exists: false } }] }) });
            if (r.ok) {
              salva("jerks-skr", miei().map(y => (y.k === x.k ? { ...y, k: id, via: 1 } : y)));
              if (scena && scena.mio && scena.mio.k === x.k) scena.mio.k = id;
              break;
            }
            /* 409: posto già preso, un altro. 403: regole non ancora pubblicate, alla prossima */
            if (r.status !== 409) break;
          }
      } catch (_) {}
      manda = false;
    };
    const ridai = () => scena && scena.k === "record" && disegnaRecord();
    return {
      lista,
      scarica,
      guarda,
      buono,
      prova: PROVA,
      /* che posto prenderebbe */
      posto: (p, b) => lista(b).filter(r => r.p >= p).length + 1,
      oro: b => {
        const M = new Set(miei().map(r => r.k));
        return !!(cop[b] || {}).ok && lista(b).slice(0, 10).some(r => M.has(r.id || r.k));
      },
      ultimo: () => leggi("jerks-skn", ""),
      firma: (n, f) => {
        const r = { n, p: f.p, l: f.l, v: f.v, q: f.q, k: "qui" + Date.now() };
        salva("jerks-skr", [...miei(), r].sort((a, b) => b.p - a.p).slice(0, 90));
        salva("jerks-skn", n);
        spedisci();
        return r;
      },
      spedisci,
      /* x: "ok", "no", "<" o una lettera dalla tastiera del computer */
      scrivi: x => {
        const S = scena;
        if (!S || S.k !== "record" || S.nome === null) return;
        if (x === "no") return (S.nome = null), disegnaRecord();
        if (x === "ok") {
          const n = S.nome.map(i => ROTA[i]).join("").replaceAll(" ", "");
          if (!buono(n)) {
            const q = el.querySelector(".sk-nm");
            q.classList.add("no");
            setTimeout(() => q.classList.remove("no"), 400);
            fai("cade");
            S.nome = [1, 0, 0, 0, 0];
            S.cas = 0;
            return disegnaNome();
          }
          S.mio = REC.firma(n, S.f);
          S.f.firmato = S.mio;
          S.nome = null;
          fai("vinta");
          for (let i = 0; i < 4; i++) schizza(W * (0.15 + i * 0.23), H * 0.25, i % 2 ? LU[S.l].k : "#22e07a", 26, 460);
          return disegnaRecord();
        }
        if (x === "<") {
          if (!S.nome[S.cas] && S.cas) S.cas--;
          S.nome[S.cas] = 0;
        } else {
          S.nome[S.cas] = ROTA.indexOf(x);
          S.cas = Math.min(4, S.cas + 1);
        }
        fai("goccia", S.cas * 2);
        disegnaNome();
      }
    };
  })();
  /* LA FIRMA DA CABINATO (Luca, 2 gen 2027: "bisogna che sia come un cabinato in cui mettevi il record"): cinque rulli. Ogni lettera si fa scorrere su e giù col dito, con le frecce sopra e sotto, con la rotella o coi tasti del computer. Il primo posto del rullo è vuoto */
  const ROTA = " ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!",
    giraRullo = (i, n) => {
      const S = scena;
      if (!S.nome || !n) return;
      S.cas = i;
      S.nome[i] = (S.nome[i] + n + ROTA.length * 9) % ROTA.length;
      fai("tasto");
      disegnaNome();
    },
    disegnaNome = () => {
      const S = scena;
      el.querySelectorAll(".sk-nm > div").forEach((d, i) => {
        d.classList.toggle("ora", i === S.cas);
        d.querySelector("p").innerHTML = [-2, -1, 0, 1, 2].map(k => `<i>${ROTA[(S.nome[i] + k + ROTA.length) % ROTA.length].replace(" ", "_")}</i>`).join("");
        d.querySelector("p").setAttribute("aria-label", "Lettera " + (i + 1) + ": " + (ROTA[S.nome[i]].trim() || "vuota"));
      });
    };
  /* il dito sul rullo: una lettera ogni PASSO punti, e se lo si lancia continua un po' da solo */
  let rullo = null;
  const PASSO = 34,
    scorriRullo = d => {
      const q = rullo;
      q.o += d;
      const n = Math.trunc(q.o / PASSO);
      if (n) (q.o -= n * PASSO), giraRullo(q.i, -n);
      q.p.style.transform = piano.matches ? "" : `translateY(${(q.o / PASSO) * 20}%)`;
    },
    rulloGiu = e => {
      const d = e.target.closest(".sk-nm > div");
      if (!d || e.target.closest("button") || !scena.nome) return;
      rullo = { i: [...d.parentNode.children].indexOf(d), p: d.querySelector("p"), y: e.clientY, t: e.timeStamp, v: 0, o: 0, id: e.pointerId };
      scena.cas = rullo.i;
      disegnaNome();
    },
    rulloVa = e => {
      if (!rullo || e.pointerId !== rullo.id) return;
      const d = e.clientY - rullo.y;
      rullo.v = rullo.v * 0.5 + (d / Math.max(4, e.timeStamp - rullo.t)) * 0.5;
      rullo.y = e.clientY;
      rullo.t = e.timeStamp;
      scorriRullo(d);
    },
    rulloSu = e => {
      if (!rullo || e.pointerId !== rullo.id) return;
      const q = rullo;
      q.id = -9;
      let v = e.timeStamp - q.t > 80 || piano.matches ? 0 : clamp(q.v, -2.2, 2.2) * 16;
      const va = () => {
        if (rullo !== q || !scena || !scena.nome) return;
        if (Math.abs(v) < 1.5) {
          q.p.style.transform = "";
          return void (rullo = null);
        }
        scorriRullo(v);
        v *= 0.92;
        raf(va);
      };
      va();
    };
  const riga = (r, i, mio) => `<li${mio ? ' class="mio"' : i < 10 ? ' class="d"' : ""} style="--k:${(LU[r.l] || LU.modena).k}"><b>${i + 1}</b><canvas width="64" height="64" data-f="${LU[r.l] ? r.l : "modena"}"></canvas><span>${r.n}</span><em>${migliaia(r.p)}</em></li>`;
  const disegnaRecord = () => {
    const S = scena,
      f = S.f,
      L = REC.lista(S.b),
      [bq, bn] = S.b.split("-"),
      e = r => S.mio && (r.id || r.k) === S.mio.k,
      io = S.mio ? L.findIndex(e) : -1,
      n = W > H ? 5 : H < 700 ? 7 : 10,
      vede = L.slice(0, n).map((r, i) => riga(r, i, e(r)));
    /* chi è più giù vede anche la sua riga */
    if (io >= n) vede.push(riga(L[io], io, 1));
    while (vede.length < n && vede.length < 10) vede.push(`<li class="vuota"><b>${vede.length + 1}</b></li>`);
    const nuovo = S.nome !== null;
    el.querySelector(".sk-ui").innerHTML = `<div class="sk-rc${nuovo ? " nome" : ""}"><div class="sk-led"><h2>${nuovo ? migliaia(f.p) : `<button type="button" data-citta="-1" aria-label="Città prima"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button>${POSTI[bq].n}<button type="button" data-citta="1" aria-label="Città dopo"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button>`}</h2>${
      nuovo
        ? `<p>${REC.posto(f.p, S.b)}°</p><div class="sk-nm">${[1, 2, 3, 4, 5].map(i => `<div><button type="button" data-rullo="${i - 1}" data-su="1" aria-label="Lettera ${i}, avanti"><svg viewBox="0 0 24 24"><path d="M4 16l8-9 8 9"/></svg></button><section><p></p></section><button type="button" data-rullo="${i - 1}" data-su="-1" aria-label="Lettera ${i}, indietro"><svg viewBox="0 0 24 24"><path d="M4 8l8 9 8-9"/></svg></button></div>`).join("")}</div><button type="button" class="btn" data-lettera="ok">Firma</button><button type="button" class="sk-sal" data-lettera="no">Salta</button>`
        : `<div class="sk-lv">${Array.from({ length: R.PROVE }, (_, i) => `<button type="button" data-liv="${i + 1}" aria-label="Livello ${i + 1}" aria-pressed="${i + 1 === +bn}"><svg viewBox="0 0 24 25.5"><path d="${GOC}"/></svg><b>${i + 1}</b></button>`).join("")}</div><ol>${vede.join("")}</ol>${f && !f.firmato ? `<p class="tu">${migliaia(f.p)}</p>` : ""}`
    }</div>${nuovo ? "" : `<div class="sk-rb"><button type="button" class="btn" data-${f ? (f.vinta ? "mappa" : "ancora") : "scegli"}>${f ? (f.vinta ? "Continua" : "Rigioca") : "Gioca"}</button>${f ? `<button type="button" class="btn k" data-${f.vinta ? "scegli>Cambia skater" : "mappa>Mappa"}</button>` : ""}</div>`}</div>`;
    nuovo && disegnaNome();
    el.querySelectorAll(".sk-led canvas").forEach(async c => {
      const l = c.dataset.f;
      await prepara(l, S.q).catch(() => 0);
      T.faccia(c.getContext("2d"), l, 32, 42, 44);
    });
  };
  const apriRecord = f => {
    /* una data della season non firma i record della città: si torna sulla strada */
    if (f && f.c && f.c.esito) return apriSeason();
    const l = (f && f.l) || (scena && scena.l) || ORD[0],
      q = (f && f.q) || (scena && scena.q) || l;
    musica("");
    str && (str.gain.value = 0);
    chiudiMappa();
    el.querySelector(".sk-co").className = "sk-co";
    el.dataset.s = "record";
    const b = q + "-" + (f ? f.v : prova(q));

    /* si firma se si entra tra i primi cinquanta, e solo se si è arrivati a casa (Luca, 2 gen 2027: "se il punteggio è alto ma non arrivi a casa non puoi salvare la partita") */
    scena = { k: "record", b, l, q, f, t: 0, v: 0, sale: 0, nome: f && f.vinta && !f.vita && !f.co && !f.firmato && f.p >= 100 && REC.posto(f.p, b) <= 50 ? Array.from({ length: 5 }, (_, i) => Math.max(0, ROTA.indexOf((REC.ultimo() || "A")[i] || " "))) : null, cas: 0, mio: (f && f.firmato) || null };
    sch = [];
    disegnaRecord();
    fai("tasto");
    REC.spedisci();
    REC.scarica(b);
  };
  const schermo = (t, dt) => {
    const S = scena;
    const y0 = Math.round(H * 0.86);
    casse.disegna(y0, LU[S.l].k, dt);
    g.fillStyle = "rgba(6,10,7,.5)";
    g.fillRect(0, 0, W, H);
    disSch(dt, H + 40);
    piove(t, y0, 0, 0.5);
  };
  /* ---------- il giro dei fotogrammi ---------- */
  let T0 = 0,
    lenti = 0,
    fatica = false; // se il telefono fatica resta leggero anche nelle partite dopo
  /* la stessa pellicola sopra a tutto: piena nel racconto, un po' meno in corsa, così gli ostacoli si leggono. Se il telefono fatica si spegne. Mai lampi */
  const pellicola = a => {
    if (a <= 0.01) return;
    g.setTransform(DP, 0, 0, DP, 0, 0);
    for (const [m, c, k] of [["saturation", "#808080", 0.4], ["overlay", "#63762c", 0.78]]) {
      g.globalCompositeOperation = m;
      g.globalAlpha = k * a;
      g.fillStyle = c;
      g.fillRect(0, 0, W, H);
    }
    g.globalAlpha = 1;
    g.globalCompositeOperation = "source-over";
  };
  /* la grana: un foglietto solo, ripetuto, che si sposta otto volte al secondo */
  const grana = () => {
    const c = foglio(220, 220),
      q = c.getContext("2d"),
      d = q.createImageData(220, 220);
    for (let i = 0; i < d.data.length; i += 4) {
      const v = Math.random();
      d.data[i] = d.data[i + 1] = d.data[i + 2] = v > 0.5 ? 255 : 0;
      d.data[i + 3] = Math.abs(v - 0.5) * 74;
    }
    q.putImageData(d, 0, 0);
    /* qualche granello di polvere */
    q.fillStyle = "rgba(255,246,214,.34)";
    for (let i = 0; i < 5; i++) q.fillRect(Math.random() * 216, Math.random() * 210, 1.2, 1 + Math.random() * 7);
    return c.toDataURL();
  };
  let pelk = 0;
  const fotogramma = T1 => {
    if (!vivo) return;
    giro = raf(fotogramma);
    const dt = Math.min(0.05, (T1 - ult) / 1000 || 0.016);
    ult = T1;
    if (document.hidden || !scena) return;
    const t = (T1 - T0) / 1000,
      bo = scena.botta;
    /* il fermo immagine: parte quando il corpo ha già preso il colpo */
    if (bo && (bo.t += dt) > 0.05) {
      if (bo.t < 0.05 + 0.11 * bo.k) return;
      scena.botta = null;
    }
    scena.t += dt;
    g.setTransform(DP, 0, 0, DP, 0, 0);
    if (scena.k === "scelta") scelta(t, dt);
    else if (scena.k === "corsa") {
      corsa(t, dt);
      /* se il telefono fatica, via lo specchio dello skater */
      lenti = dt > 0.024 ? lenti + 1 : Math.max(0, lenti - 0.5);
      if (lenti > 40) fatica = true;
      scena.leggero = fatica;
    } else ({ vinta: festa, presa: arresto, record: schermo, mappa: () => 0, season: () => 0 })[scena.k](t, dt);
    const pq = fatica ? 0 : scena.k === "corsa" && scena.tf >= FUGA ? 0.55 : scena.k === "scelta" || scena.k === "record" || scena.k === "mappa" || scena.k === "season" ? 0 : scena.k === "vinta" || scena.film ? 0.5 : 1;
    pelk += (pq - pelk) * (1 - Math.exp(-dt * 4));
    /* nei tubi il colore è già dentro alle immagini */
    if (scena.conLab && scena.st !== undefined) pelk = fatica || neiTubi(scena) ? 0 : scena.film.pellicola(scena.st, true);
    pellicola(pelk);
    accendi();
  };
  const misure = () => {
    W = el.clientWidth;
    H = el.clientHeight;
    DP = Math.min(fatica ? 1.35 : 2, devicePixelRatio || 1);
    /* quanto mondo si vede: abbastanza da vedere arrivare le cose */
    K = W > H ? clamp(Math.min(W / 1250, H / 620), 0.5, 1.4) : clamp(W / 530, 0.6, 1.15);
    cv.width = W * DP;
    cv.height = H * DP;
    g = cv.getContext("2d", { alpha: false });
    sic = parseFloat(getComputedStyle(el).paddingTop) || 0;
  };
  let dito = -1; // l'ultimo dito appoggiato: se se ne alza un altro il salto non si accorcia
  const tocca = e => {
    const b = e.target.closest("button,a");
    if (b) {
      /* il pezzo si scarica mentre si sceglie: quando si parte è già pronto */
      suoni();
      const l = b.dataset.fa || ("va" in b.dataset && scena.l) || ("ancora" in b.dataset && ultimo);
      l && A && ["a", "b", "c"].forEach(x => prendiS(pezzo(l) + "-" + x).catch(() => 0));
      return;
    }
    if (scena && (scena.k === "vinta" || scena.k === "presa")) return scena.salta && scena.salta();
    if (scena && scena.k === "record") return rulloGiu(e);
    if (!scena || scena.k !== "corsa") return;
    e.target.className === "sk-vb" || e.preventDefault();
    dito = e.pointerId;
    /* da dove parte il dito: se scorre a destra è una spinta */
    gesto = { x: e.clientX, y: e.clientY, t: e.timeStamp, px: e.clientX, pt: e.timeStamp, terra: scena.s.terra };
    if (neiTubi(scena)) (scena.giu = true), scena.lab.giu(), ditate.push({ x: gesto.x, y: gesto.y, t: 0, giu: 1 });
    /* chi sta ancora toccando quando esce dai tubi non salta la scena senza volerlo */
    else if (scena.tf < FUGA) scena.salta = !(scena.t - scena.uscito < 1.2);
    else (scena.tocco = scena.giu = true), ditate.push({ x: gesto.x, y: gesto.y, t: 0, giu: 1 });
    if (ditate.length > 4) ditate.shift();
    suoni();
  };
  /* TOCCO O SPINTA: il salto parte subito, senza aspettare di capire. Se nei primi centesimi il dito corre a destra il salto si annulla prima che si veda, e diventa una spinta.
     Un dito che trema, scende o striscia piano resta un salto: serve una corsa vera, più larga che alta */
  let gesto = null;
  const scorre = e => {
    if (!gesto || e.pointerId !== dito || !scena || scena.k !== "corsa" || (scena.tf < FUGA && !neiTubi(scena))) return;
    for (const q of (e.getCoalescedEvents && e.getCoalescedEvents().length && e.getCoalescedEvents()) || [e]) {
      const dx = q.clientX - gesto.x,
        dy = Math.abs(q.clientY - gesto.y),
        dt = q.timeStamp - gesto.t,
        v = (q.clientX - gesto.px) / Math.max(1, q.timeStamp - gesto.pt),
        presto = dt < 130;
      if (dx > (presto ? 14 : 34) && dx > dy * 1.7 && (presto || v > 0.35)) {
        if (presto && gesto.terra) (scena.annulla = !scena.tocco), (scena.tocco = scena.giu = false);
        neiTubi(scena) ? scena.lab.spinta() : (scena.spinta = true);
        const u = ditate[ditate.length - 1];
        if (u && u.giu) (u.giu = 0), (u.va = 1), (u.t = 0);
        gesto = null;
        return;
      }
      if (q.timeStamp - gesto.pt > 60) (gesto.px = q.clientX), (gesto.pt = q.timeStamp);
    }
  };
  const clicca = e => {
    if (scena && scena.k === "mappa" && e.target.closest(".mvtop a")) return e.preventDefault(), fai("tasto"), tornaCitta();
    const b = e.target.closest("button");
    if (!b) return;
    const d = b.dataset;
    if (d.muto !== undefined) {
      muto = !muto;
      muto ? localStorage.setItem("jerks-skz", "1") : localStorage.removeItem("jerks-skz");
      b.setAttribute("aria-pressed", muto);
      if (muto) {
        musica("");
        A && A.suspend();
      } else {
        suoni();
        scena && scena.k === "corsa" && musica(scena.l);
      }
      return;
    }
    suoni();
    fai("tasto");
    if (scena.k === "scelta" && !scena.va && d.fa && d.fa !== scena.l) return scegli(d.fa);
    if (scena.k === "scelta" && !scena.va && d.po) return posto(d.po);
    if (scena.k === "scelta" && !scena.va && (d.fa || "dove" in d)) return passoScelta(2);
    if (scena.k === "scelta" && !scena.va && "chi" in d) return passoScelta(1);
    if (scena.k === "scelta" && !scena.va && "va" in d && aperta(scena.q)) {
      return apriMappa(scena.l, scena.q, { x: scena.fx0, cx: scena.cx });
    }
    if ("season" in d) return apriSeason();
    if (d.piano !== undefined) return vaiTappa(b);
    /* AVANTI SUBITO (Luca, 2 gen 2027: "non ti fa andare avanti per vincere le carte"): dalla carta si torna alla mappa, con la prossima tappa accesa. Città finita = si sceglie la prossima */
    if ("mappa" in d && fatto && fatto.c && fatto.c.esito && scena.k === "vinta") return apriSeason();
    if ("mappa" in d) return scena.k === "vinta" && scena.plat ? ((el.querySelector(".sk-co").className = "sk-co"), tornaCitta()) : apriMappa(ultimo, dove);
    if (d.rullo) return giraRullo(+d.rullo, +d.su);
    if (d.lettera !== undefined) return REC.scrivi(d.lettera);
    if (d.liv || d.citta) {
      let [q, n] = scena.b.split("-");
      if (d.liv) n = d.liv;
      else {
        const Q = citta().filter(aperta);
        q = Q[(Q.indexOf(q) + +d.citta + Q.length) % Q.length];
        prepara(scena.l, q).then(() => scena && scena.k === "record" && scena.b.startsWith(q) && (scena.q = q)).catch(() => 0);
      }
      scena.b = q + "-" + n;
      fai("tasto");
      disegnaRecord();
      return REC.guarda(scena.b);
    }
    if ("record" in d && scena.tr) {
      const S = scena,
        b = el.querySelector(".sk-ca").getBoundingClientRect();
      S.tr = null;
      el.querySelector(".sk-vi").classList.add("scioglie");
      for (let i = 0; i < 6; i++) schizza(b.left + b.width * ((i % 3) * 0.4 + 0.1), b.top + b.height * (i < 3 ? 0.3 : 0.7), i % 2 ? LU[S.l].k : "#22e07a", 22, 380);
      fai("gira");
      return void setTimeout(() => vivo && scena === S && apriRecord(fatto), 700);
    }
    if ("record" in d) return scena.k === "corsa" && !scena.ferma && !scena.s.fine ? 0 : apriRecord(scena.k === "scelta" ? null : fatto);
    if ("salta" in d && scena) scena.salta = true;
    if ("vita" in d) return vita();
    if ("consigli" in d) window.DRPALL.skAccendi();
    if ("ancora" in d || "consigli" in d) el.querySelector(".sk-co").className = "sk-co", corri(ultimo, dove);
    if ("scegli" in d) el.querySelector(".sk-co").className = "sk-co", apriScelta();
    if ("album" in d) D.album(scena.album, el.querySelector(".sk-ca").getBoundingClientRect());
    if ("entra" in d) scena.tr && D.prendi(...scena.tr), D.entra();
    if ("drop" in d) location.hash = { lava: "#indietano", punk: "#punk", mundi: "#mundi", trap: "#trap" }[LU[scena.l].m];
  };
  let sc0 = 0,
    rid = 0;
  const ridim = () => {
    clearTimeout(rid);
    rid = setTimeout(async () => {
      if (!vivo || (el.clientWidth === W && Math.abs(el.clientHeight - H) < 2)) return;
      misure();
      const k = scena && scena.k;
      if (k === "scelta") return apriScelta();
      if (k === "season") return; // si rimisura da sola
      if (k === "mappa") return apriMappa(scena.l, scena.q, scena.da);
      const l = scena && scena.l;
      if (l) {
        const o = await prepara(l, scena.q || l);
        if (scena.film) await scena.film.prepara({ W, H, K, DP, l, carica }).catch(() => 0);
        if (scena.lab) scena.lab.misura({ W, H, K, DP });
        if (scena.o) (scena.o = o), (scena.gg = null);
      }
    }, 160);
  };
  const tasti = e => {
    if (e.key === "Escape") return scena && scena.k === "mappa" ? tornaCitta() : void (location.hash = "#home");
    if (scena && scena.k === "record" && scena.nome !== null) {
      if (/^[a-z0-9!]$/i.test(e.key)) return REC.scrivi(e.key.toUpperCase());
      if (e.key === "Backspace") return REC.scrivi("<");
      if (e.key === "Enter") return e.target.closest("button") || REC.scrivi("ok");
      if (e.key === " ") return e.preventDefault();
      if (e.key === "ArrowUp" || e.key === "ArrowDown") return e.preventDefault(), giraRullo(scena.cas, e.key === "ArrowUp" ? 1 : -1);
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") return (scena.cas = clamp(scena.cas + (e.key === "ArrowRight" ? 1 : -1), 0, 4)), fai("tasto"), disegnaNome();
    }
    if (scena && scena.k === "scelta" && !scena.va && scena.passo === 2 && (e.key === "ArrowLeft" || e.key === "ArrowRight")) {
      const Q = [...el.querySelectorAll("[data-po]")].map(b => b.dataset.po);
      return posto(Q[(Q.indexOf(scena.q) + (e.key === "ArrowRight" ? 1 : Q.length - 1)) % Q.length]);
    }
    if (scena && scena.k === "scelta" && !scena.va && (e.key === "ArrowLeft" || e.key === "ArrowRight")) scegli(scena.L[(scena.L.indexOf(scena.l) + (e.key === "ArrowRight" ? 1 : scena.L.length - 1)) % scena.L.length]);
    if (e.key === "ArrowRight" && !e.repeat && neiTubi(scena)) scena.lab.spinta();
    if (e.key === "ArrowRight" && scena && scena.k === "corsa" && !e.repeat && scena.tf >= FUGA) scena.spinta = true;
    if ((e.key === " " || e.key === "ArrowUp") && scena && scena.k === "corsa" && !scena.ferma) {
      e.preventDefault();
      if (neiTubi(scena)) e.repeat || ((scena.giu = true), scena.lab.giu());
      else if (scena.tf < FUGA) e.repeat || (scena.salta = !(scena.t - scena.uscito < 1.2));
      else {
        if (!e.repeat) scena.tocco = true;
        scena.giu = true;
      }
      suoni();
    }
  };
  const lascia = e => {
    if (e && e.pointerId !== dito && dito !== -1) return;
    if (vivo && A && !muto && A.state !== "running") A.resume().catch(() => {});
    gesto = null;
    scena && (scena.giu = false);
    neiTubi(scena) && scena.lab.su();
  };
  window.DRPSK = {
    apri: () => {
      if (vivo) return;
      /* DRP ERA GIÀ APERTA QUANDO È USCITA LA VERSIONE NUOVA: la pagina è di prima, il gioco è di adesso e certi pezzi non ci sono (mappa che non arriva, carta che non esce). Ci si ricarica una volta sola e si rientra qui */
      if (!window.DRPGC || !D.pesca || !D.doppia || !window.DRPDOP) {
        let gia = 1;
        try {
          gia = Date.now() - (+sessionStorage.getItem("jerks-skn") || 0) < 6e4;
          sessionStorage.setItem("jerks-skn", Date.now());
        } catch (_) {}
        if (!gia) return location.replace(location.pathname + "?v=" + Date.now() + "#skate");
      }
      vivo = true;
      sc0 = scrollY;
      if (!el) {
        el = document.createElement("div");
        el.id = "skp";
        el.innerHTML = `<canvas aria-hidden="true"></canvas><div class="sk-pel" aria-hidden="true"><i></i><b></b></div><div class="sk-ui"></div><div class="sk-co" aria-hidden="true"></div><div class="mvtop"><a href="#home" class="hbtn">← Home</a><button type="button" class="sk-mu sk-re" data-record aria-label="Record"><svg viewBox="0 0 24 24"><path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3M12 14v3.5M8.5 20h7"/></svg></button><button type="button" class="sk-mu" data-muto aria-label="Suoni spenti" aria-pressed="${muto}"><svg viewBox="0 0 24 24"><path d="M4 9.5h3.6L12.5 5v14l-4.9-4.5H4z" fill="currentColor"/><path class="on" d="M15.6 9a4.4 4.4 0 0 1 0 6M18.2 6.6a8 8 0 0 1 0 10.8"/><path class="of" d="M16 9.5l5 5M21 9.5l-5 5"/></svg></button></div>`;
        cv = el.querySelector("canvas");
        el.addEventListener("pointerdown", tocca);
        el.addEventListener("pointermove", scorre);
        /* il touchpad del computer: due dita che scorrono di lato sono la stessa spinta. Il verso dipende da come è impostato il computer, quindi valgono tutti e due; e la pagina non torna indietro */
        let giri = 0,
          ultW = 0,
          data = false;
        el.addEventListener("wheel", e => {
          if (scena && scena.k === "mappa") return;
          e.preventDefault();
          if (e.timeStamp - ultW > 140) (giri = 0), (data = false);
          ultW = e.timeStamp;
          if (Math.abs(e.deltaX) < Math.abs(e.deltaY) * 1.2 && !e.shiftKey) return;
          giri += Math.abs(e.deltaX || e.deltaY) * (e.deltaMode ? 20 : 1);
          if (data || giri < 18 || !scena || scena.k !== "corsa" || (scena.tf < FUGA && !neiTubi(scena))) return;
          data = true;
          neiTubi(scena) ? scena.lab.spinta() : (scena.spinta = true);
          suoni();
        }, { passive: false });
        addEventListener("pointermove", rulloVa);
        addEventListener("pointerup", rulloSu);
        addEventListener("pointercancel", rulloSu);
        addEventListener("pointerup", lascia);
        addEventListener("pointercancel", lascia);
        addEventListener("keyup", e => (e.key === " " || e.key === "ArrowUp") && lascia());
        el.addEventListener("click", clicca);
        /* IL COLPO VERO SULL'IPHONE (Luca: "trova un escamotage"): lì una pagina non può far vibrare, ma un interruttore di sistema toccato dal dito sì. Ce n'è uno trasparente grande come lo schermo, solo in corsa: il salto lo comanda sempre pointerdown, lui dà solo il colpo */
        if (!navigator.vibrate && "switch" in HTMLInputElement.prototype) {
          /* provato sul telefono di Luca (2 gen): il colpo si sente solo toccando l'ETICHETTA dell'interruttore, non l'interruttore */
          const v = document.createElement("label"),
            i = document.createElement("input");
          i.type = "checkbox";
          i.setAttribute("switch", "");
          i.tabIndex = -1;
          v.className = "sk-vb";
          v.append(i);
          v.setAttribute("aria-hidden", "true");
          el.insertBefore(v, el.querySelector(".sk-ui"));
        }
        const suVb = e => e.target.className === "sk-vb";
        el.addEventListener("touchmove", e => suVb(e) || e.target.closest(".sk-ma") || e.preventDefault(), { passive: false });
        /* sull'iPhone: niente lente, zoom o ritardo del doppio tocco mentre si gioca */
        el.addEventListener("touchstart", e => scena && scena.k === "corsa" && !suVb(e) && !e.target.closest("button,a") && e.preventDefault(), { passive: false });
        el.addEventListener("contextmenu", e => e.preventDefault());
        document.addEventListener("visibilitychange", () => A && vivo && (document.hidden ? A.suspend() : muto || A.resume()));
      }
      document.body.append(el);
      /* la Home sotto si ferma, come col gioco di carte */
      document.body.classList.add("gio-on", "sk-on");
      addEventListener("resize", ridim);
      addEventListener("keydown", tasti);
      misure();
      el.querySelector(".sk-pel i").style.backgroundImage || (el.querySelector(".sk-pel i").style.backgroundImage = `url(${grana()})`);
      /* finché la città non c'è si vede il suo manifesto, mai il nero */
      cv.style.opacity = strati.napoli ? 1 : 0;
      el.style.backgroundImage = "";
      el.querySelector(".sk-co").className = "sk-co";
      T0 = ult = performance.now();
      window.DRPSKST && window.DRPSKST.usa(); // la tavola vinta nella season
      apriScelta();
      giro = raf(fotogramma);
    },
    chiudi: () => {
      if (!vivo) return;
      vivo = false;
      window.DRPSKST && window.DRPSKST.chiudi();
      chiudiMappa();
      cancelAnimationFrame(giro);
      scena && scena.k === "corsa" && voto(scena.s); // chi molla a metà ha perso
      musica("");
      if (A) {
        str && (str.gain.value = 0);
        A.suspend();
        sessione("auto");
      }
      removeEventListener("resize", ridim);
      removeEventListener("keydown", tasti);
      document.body.classList.remove("gio-on", "sk-on");
      el.remove();
      scena = null;
      libera([], 1); // le tele grandi si liberano
      scrollTo(0, sc0);
    },
    /* una corsa chiesta da fuori (la season): corsa(skater, città, { n, seme, tosto, esito }) */
    corsa: (l, q, o) => corri(l, q, 0, o),
    mappa: (l, q) => apriMappa(l, q),
    /* solo per le prove */
    stato: () => scena,
    rec: REC,
    premi
  };
})();
