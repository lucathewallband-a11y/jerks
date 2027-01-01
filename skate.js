/* DROP IN, IL GIOCO DEGLI SKATER (Luca, 1 gen 2027: "mi crei vicino a drop lava e drop punk un piccolo videogioco in JavaScript 2D di skater... se vinci una sfida stupidissima riesci a vincere le carte", "lo skater romano al Colosseo", "mantieni la aesthetic di DRP").
   Tre posti inventati da posti veri: una piazza come Medaglie d'Oro a Napoli, uno skate park come Le Gobbe a Modena, il Colosseo. Si sceglie lo skater, si arriva in fondo con la goccia piena, si droppa una carta del suo genere.
   UNA CARTA A SETTIMANA PER POSTO: poi si gioca lo stesso, per gusto. La carta passa da DRPGIO.premi / prendi come quella di Drop the silence: sta solo nell'album di chi la vince.
   Le regole sono in skategiro.js, i personaggi in skatetizi.js, le immagini in skate/ (le fa /mnt/project-files/jerks/skate/). app.js scarica tutto solo quando si apre #skate */
(() => {
  const R = window.DRPSKR,
    T = window.DRPTIZI,
    D = window.DRPGIO,
    IMG = window.DRPSKIMG || (f => "skate/" + f + "?v=1"),
    LU = {
      napoli: { n: "LAVA", m: "lava", k: "#2aa9f5", sc: "#0b3c63", terra: ["#1c2634", "#0b1018"], filo: "#9fdcff", cose: ["panchina", "ringhiera", "fioriera", "scooter", "coni"] },
      modena: { n: "PUNK", m: "punk", k: "#ff4f9a", sc: "#5c1235", terra: ["#3a3442", "#15121b"], filo: "#ffc2dc", cose: ["box", "rail", "ampli", "bidone", "gomme"] },
      roma: { n: "MUNDI", m: "mundi", k: "#e0223f", sc: "#4d0b17", tx: "#ffcb2e", terra: ["#35262a", "#140c0f"], filo: "#ffd977", cose: ["blocco", "rail", "rocchio", "capitello", "scooter"] }
    },
    ORD = ["napoli", "modena", "roma"],
    piano = matchMedia("(prefers-reduced-motion: reduce)"),
    raf = f => requestAnimationFrame(f),
    clamp = (x, a, b) => Math.max(a, Math.min(b, x)),
    liscio = x => x * x * (3 - 2 * x);
  let el, cv, g, W, H, K, DP, scena, giro, ult, foto = {}, strati = {}, vivo = false, muto = localStorage.getItem("jerks-skz") === "1", ultimo = "";
  /* chi si può scegliere: Roma compare quando DROP MUNDI ha i suoi artisti */
  const chi = () => ORD.filter(l => l !== "roma" || (D.romani ? D.romani().length : 0) || window.DRPSKTUTTI);
  /* la settimana comincia il lunedì */
  const sett = () => {
      const d = new Date();
      d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
      return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(x => String(x).padStart(2, "0")).join("-");
    },
    bigl = l => "sk-" + LU[l].m + "-" + sett(),
    presa = l => (D.leggi().c || []).find(x => x[0] === bigl(l)),
    /* le carte che si possono vincere lì: solo quelle che non ha */
    premi = l => {
      if (l !== "roma") return D.premi(LU[l].m);
      const r = new Set(D.romani ? D.romani() : []);
      return ["gold", "trap", "punk"].flatMap(k => D.premi(k)).filter(c => r.has(c.a));
    };

  /* ---------- musica e suoni (Luca, 1 gen 2027: "la stessa tipologia di suoni di Drop the silence, però più ritmato") ----------
     Pop punk veloce, tutto nostro: lo scrive e lo suona jerks/skate/audio/skate.py con gli strumenti di Drop the silence. Ogni posto ha il suo pezzo in tre strati: a batteria e basso, b chitarre, c riff e canto.
     PIÙ LA GOCCIA SI RIEMPIE, PIÙ LA MUSICA È PIENA: chi cade perde gli strati e la sente ovattata. Salti, atterraggi e gocce sono note dell'accordo che sta suonando (BRANI: battiti, durata del giro, le tre note di ogni battuta) */
  const BRANI = {"napoli":[168,22.8571,[[4,8,11],[9,1,4],[1,4,8],[11,3,6],[4,8,11],[9,1,4],[6,9,1],[11,3,6],[9,1,4],[4,8,11],[11,3,6],[1,4,8],[9,1,4],[4,8,11],[6,9,1],[11,3,6]]],"modena":[180,21.3333,[[1,4,8],[1,4,8],[9,1,4],[11,3,6],[1,4,8],[4,8,11],[9,1,4],[8,11,3],[1,4,8],[9,1,4],[4,8,11],[11,3,6],[1,4,8],[9,1,4],[6,9,1],[8,11,3]]],"roma":[174,22.069,[[4,8,11],[11,3,6],[1,4,8],[9,1,4],[4,8,11],[11,3,6],[9,1,4],[11,3,6],[4,8,11],[8,11,3],[9,1,4],[11,3,6],[1,4,8],[8,11,3],[9,1,4],[11,3,6]]]},
    DOVE = {"salto":[0.1,0.3],"terra":[0.55,0.42],"sale":[1.12,0.5],"gira":[1.77,0.5],"goccia":[2.42,0.8],"piena":[3.37,1.1],"cade":[4.62,1.0],"volo":[5.77,1.1],"vinta":[7.02,3.6],"persa":[10.77,1.5],"tasto":[12.42,0.15],"striscia":[12.72,0.9]},
    SUV = "?v=1";
  let A, US, MU, FI, SF, str, ora = null, cane = 0;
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
      k.connect(US).connect(A.destination);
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
      A = ora = SUO = str = null;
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
    const B = await Promise.all(["a", "b", "c"].map(s => prendiS(l + "-" + s))).catch(() => 0);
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
      s.loopEnd = 0.4 + BRANI[l][1];
      g.gain.value = i ? 0 : 1;
      s.connect(g).connect(FI);
      s.start(T, 0.4);
      o.g.push(g);
      o.s.push(s);
    });
    FI.frequency.cancelScheduledValues(0);
    FI.frequency.value = 19000;
    ora = o;
  };
  /* quanta musica: da 0 a 2, con quanto è piena la goccia */
  const livello = (f, giu) => {
    if (!ora) return;
    const n = giu ? 0 : f >= 0.5 ? 2 : f >= 0.1 ? 1 : 0;
    if (n === ora.liv && giu === ora.giu) return;
    ora.liv = n;
    ora.giu = giu;
    ora.g.forEach((g, i) => va(g.gain, i <= n ? 1 : 0, n < i ? 0.12 : 0.5));
    va(FI.frequency, giu ? 480 : 19000, giu ? 0.06 : 0.5);
  };
  /* l'accordo che suona fra d secondi, e la prossima riga di sedicesimi */
  const accordo = (l, t) => BRANI[l][2][Math.floor(((t % BRANI[l][1]) + BRANI[l][1]) % BRANI[l][1] / (240 / BRANI[l][0]))] || [4, 8, 11],
    fai = (q, n = 0) => {
      window.DRPSKLOG && window.DRPSKLOG(q, n);
      if (!A || muto || !SUO || !DOVE[q]) return;
      let t = A.currentTime,
        semi = 0,
        v = 1;
      if (ora) {
        const r = 15 / BRANI[ora.l][0];
        if (q === "goccia" || q === "gira" || q === "piena") t = ora.T + Math.ceil((t - ora.T) / r - 0.15) * r;
        semi = altezza(q, n, accordo(ora.l, t - ora.T));
      } else if (q === "goccia") semi = altezza(q, n, [4, 8, 11]);
      const s = A.createBufferSource(),
        g = A.createGain();
      s.buffer = SUO;
      s.playbackRate.value = 2 ** (semi / 12);
      g.gain.value = v;
      s.connect(g).connect(SF);
      s.start(Math.max(t, A.currentTime), DOVE[q][0], DOVE[q][1]);
    },
    /* di quanti semitoni si sposta un suono scritto in Mi: le gocce salgono e scendono sulle note dell'accordo, il resto va sulla fondamentale */
    altezza = (q, n, ac) => {
      if (["cade", "vinta", "persa", "tasto", "volo"].includes(q)) return 0;
      const base = ((ac[0] - 4 + 17) % 12) - 5;
      if (q !== "goccia") return base;
      const L = [...ac.map(x => (x - 4 + 12) % 12), ...ac.map(x => ((x - 4 + 12) % 12) + 12)].sort((a, b) => a - b),
        k = n % (2 * L.length - 2);
      return L[k < L.length ? k : 2 * L.length - 2 - k];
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
  const prepara = async l => {
    const ch = l + W + "x" + H;
    if (strati[l] && strati[l].ch === ch) return strati[l];
    const [lo, vi, ...co] = await Promise.all([carica(l + "-lontano"), carica(l + "-vicino"), ...LU[l].cose.map(c => carica(l + "-" + c))]),
      fa = (im, met, pxm) => {
        const s = (met * K * DP) / pxm,
          c = foglio(im.width * s, im.height * s);
        c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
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
    uc.drawImage(lo, 0, 2, lo.width, 6, 0, 0, 1, 1);
    o.cielo = `rgb(${[...uc.getImageData(0, 0, 1, 1).data].slice(0, 3)})`;
    LU[l].cose.forEach((c, i) => {
      const im = co[i],
        s = (60 * K * DP) / 130,
        k = foglio(im.width * s, im.height * s);
      k.getContext("2d").drawImage(im, 0, 0, k.width, k.height);
      o.co[c] = k;
    });
    /* la goccia da prendere, lucida come quelle dei tasti */
    o.go = goccia(15 * K * DP, LU[l].k);
    return (strati[l] = o);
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
  const nastro = (q, s, x, y) => {
    let a = -(((x % s.w) + s.w) % s.w);
    for (; a < W * DP; a += s.w) q.drawImage(s.c || s, Math.round(a), Math.round(y));
  };

  /* ---------- pioggia e vernice ---------- */
  const gocce = Array.from({ length: 64 }, () => [Math.random(), Math.random(), 0.5 + Math.random() * 0.5]),
    cerchi = Array.from({ length: 12 }, () => [Math.random(), Math.random(), Math.random()]);
  const piove = (t, y0, sp) => {
    if (piano.matches) return;
    g.strokeStyle = "rgba(190,222,255,.2)";
    g.lineWidth = 1;
    g.beginPath();
    for (const [a, b, c] of gocce) {
      const y = ((b + t * c * 1.5) % 1) * (H + 60) - 30,
        x = (((a - (sp * c) / W) % 1) + 1) % 1 * (W + 60) - 30 - y * 0.1;
      g.moveTo(x, y);
      g.lineTo(x - 3.4 - c, y + 22 * c + 8);
    }
    g.stroke();
    g.lineWidth = 1;
    for (const q of cerchi) {
      const f = (t * 1.1 + q[2]) % 1,
        n = Math.floor(t * 1.1 + q[2]),
        x = (((q[0] + n * 0.37 - sp / W) % 1) + 1) % 1 * W,
        y = y0 + 16 + ((q[1] + n * 0.61) % 1) * (H - y0 - 30);
      g.globalAlpha = (1 - f) * 0.34;
      g.strokeStyle = "#cfe6ff";
      g.beginPath();
      g.ellipse(x, y, 3 + f * 20, 1 + f * 5.4, 0, 0, 7);
      g.stroke();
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

  /* ---------- il mondo ---------- */
  const FX = () => (W < 700 ? 0.23 : 0.24) * W, // dove sta lo skater
    mondo = (l, cx, t, S) => {
      const o = strati[l],
        L = LU[l],
        y0 = Math.round(H * (W > H ? 0.78 : 0.715));
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.fillStyle = o.cielo;
      g.fillRect(0, 0, W * DP, y0 * DP);
      const q = y0 * DP;
      nastro(g, o.lo, cx * 0.24 * K * DP + W * DP * 0.1, q - o.lo.h);
      /* la strada: nero lucido, e dentro ci si specchia tutto */
      const s = g.createLinearGradient(0, q, 0, H * DP);
      s.addColorStop(0, L.terra[0]);
      s.addColorStop(0.16, L.terra[1]);
      s.addColorStop(1, "#040609");
      g.fillStyle = s;
      g.fillRect(0, q, W * DP, H * DP - q);
      g.globalCompositeOperation = "lighter";
      nastro(g, { c: o.lo.r, w: o.lo.w }, cx * 0.24 * K * DP + W * DP * 0.1, q);
      g.globalCompositeOperation = "source-over";
      nastro(g, o.vi, cx * 0.6 * K * DP, q - o.vi.h + 2 * DP);
      nastro(g, { c: o.vi.r, w: o.vi.w }, cx * 0.6 * K * DP, q);
      g.setTransform(DP, 0, 0, DP, 0, 0);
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
    if (legno) {
      g.fillStyle = "#dfe6ef";
      g.fillRect(X(x1) - 7, y0 - R.ALTA * K - 4, 8, 7);
    }
  };

  /* ---------- la scelta ---------- */
  const fette = L => {
    const lar = W > H;
    return L.map((l, i) => (lar ? [(W / L.length) * i, 0, W / L.length, H] : [0, (H / L.length) * i, W, H / L.length]));
  };
  const scelta = (t, dt) => {
    const L = scena.L,
      F = fette(L),
      lar = W > H,
      in_ = piano.matches ? 1 : liscio(clamp(scena.t / 0.7, 0, 1)),
      mar = 0.085;
    L.forEach((l, i) => {
      const [x, y, w, h] = F[i],
        o = strati[l],
        va = scena.va === l ? liscio(clamp((scena.t - scena.tv) / 0.42, 0, 1)) : 0,
        nn = scena.va && scena.va !== l;
      if (!o) return;
      const d = lar ? w * mar : h * mar,
        p = new Path2D();
      const su = i ? 1 : 0,
        gi = i < L.length - 1 ? 1 : 0;
      lar
        ? (p.moveTo(x + su * d, 0), p.lineTo(x + w + gi * d, 0), p.lineTo(x + w - gi * d, H), p.lineTo(x - su * d, H))
        : (p.moveTo(0, y + su * d), p.lineTo(W, y - su * d), p.lineTo(W, y + h - gi * d), p.lineTo(0, y + h + gi * d));
      p.closePath();
      g.setTransform(DP, 0, 0, DP, 0, 0);
      g.save();
      g.clip(p);
      const te = Math.min(lar ? H * 0.5 : h * 0.84, 430), // quanto è alto lo skater
        k = te / 128,
        ya = y + h - (lar ? H * 0.16 : h * 0.13),
        zz = clamp((te / 118 / K) * 0.66, 0.5, 2);
      /* lo sfondo, ingrandito verso lo skater */
      g.fillStyle = o.cielo;
      g.fillRect(x - 60, y - 60, w + 120, h + 120);
      const sf = (s, v, al) => {
        const kw = (s.w / DP) * zz,
          kh = (s.h / DP) * zz;
        let a = x - 40 - (((t * v + i * 310) % kw) + kw) % kw;
        for (; a < x + w + 60; a += kw) g.drawImage(s.c, a, ya - kh + 2, kw + 0.5, kh);
      };
      sf(o.lo, 5);
      sf(o.vi, 12);
      const s = g.createLinearGradient(0, ya, 0, y + h);
      s.addColorStop(0, LU[l].terra[0]);
      s.addColorStop(1, "#05070b");
      g.fillStyle = s;
      g.fillRect(x - 60, ya, w + 120, h);
      g.globalAlpha = 0.5;
      g.drawImage(o.lo.r, 0, 0, o.lo.r.width, o.lo.r.height, x - 60, ya, w + 160, h * 0.3);
      g.globalAlpha = 1;
      /* il buio dove va il nome */
      const b = lar ? g.createLinearGradient(0, 0, 0, H * 0.4) : g.createLinearGradient(0, 0, W * 0.72, 0);
      b.addColorStop(0, "rgba(4,6,10,.84)");
      b.addColorStop(1, "rgba(4,6,10,0)");
      g.fillStyle = b;
      g.fillRect(x - 60, y - 60, w + 120, h + 120);
      const fx = lar ? x + w * 0.5 : W * (i ? 0.71 : 0.66),
        px = fx + (1 - in_) * -W * 0.5 * (1 + i * 0.25) + va * W * 0.9;
      const lu = g.createRadialGradient(px, ya, 0, px, ya, te * 0.7);
      lu.addColorStop(0, LU[l].k + "66");
      lu.addColorStop(1, LU[l].k + "00");
      g.save();
      g.translate(0, ya * 0.8);
      g.scale(1, 0.2);
      g.fillStyle = lu;
      g.fillRect(px - te, -H * 9, te * 2, H * 18);
      g.restore();
      g.save();
      g.translate(px, ya + 4);
      g.scale(k, k);
      const P = T.pose,
        re = (Math.sin(t * 2.1 + i * 2) + 1) / 2;
      T.disegna(g, l, va ? P.spinge : in_ < 1 ? P.corre : T.mescola(P.fermo, { ...P.fermo, b: [-4, -58], s: 8, c: -2 }, re), t + i * 3.1);
      g.restore();
      if (nn) {
        g.fillStyle = `rgba(4,6,10,${0.75 * liscio(clamp((scena.t - scena.tv) / 0.3, 0, 1))})`;
        g.fillRect(x - 60, y - 60, w + 120, h + 120);
      }
      g.restore();
      /* il taglio tra un posto e l'altro: una colata nera col suo filo di luce */
      if (i) {
        g.lineCap = "butt";
        for (const [wi, c] of [[9, "#05070a"], [2, LU[l].k]]) {
          g.lineWidth = wi;
          g.strokeStyle = c;
          g.beginPath();
          lar ? (g.moveTo(x + d, 0), g.lineTo(x - d, H)) : (g.moveTo(0, y + d), g.lineTo(W, y - d));
          g.stroke();
        }
      }
    });
    piove(t, H * 0.9, t * 30);
  };
  const apriScelta = async () => {
    musica("");
    const L = chi();
    if (A) str && (str.gain.value = 0);
    el.dataset.s = "scelta";
    scena = { k: "scelta", L, t: 0, v: 0, va: "" };
    const F = fette(L),
      lar = W > H;
    el.querySelector(".sk-ui").innerHTML = L.map((l, i) => {
      const [x, y, w, h] = F[i];
      return `<button type="button" class="sk-sc" data-va="${l}" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;--k:${LU[l].k};--tx:${LU[l].tx || "#fff"}"><b>DROP<br>${LU[l].n}</b>${
        presa(l) ? '<i class="ok" aria-label="Carta presa"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.6 4.6L19 7.4"/></svg></i>' : '<i aria-label="C\'è una carta"></i>'
      }</button>`;
    }).join("");
    await Promise.all(L.map(l => prepara(l).catch(() => 0)));
  };

  /* ---------- la corsa ---------- */
  const corri = async l => {
    ultimo = l;
    const o = await prepara(l);
    if (!vivo) return;
    el.dataset.s = "corsa";
    el.style.setProperty("--k", LU[l].k);
    el.querySelector(".sk-ui").innerHTML = "";
    const p = R.pista(l, window.DRPSKSEME || Math.floor(Math.random() * 1e9) + 1);
    sch = [];
    scena = { k: "corsa", l, o, p, s: R.nuovo(p), t: 0, res: 0, P: T.pose.corre, v: 0, tocco: false, giu: false, pieno: 0, scossa: 0, cam: 0, spi: 1.2, ri: 0, serie: 0, su: [], piena: false };
    musica(l);
  };
  const corsa = (t, dt) => {
    const Z = scena,
      s = Z.s,
      p = Z.p,
      L = LU[Z.l];
    /* il tempo del gioco va a passi fissi, così ogni telefono gioca la stessa partita */
    Z.res += Math.min(dt, 0.05) * (Z.lento || 1);
    while (Z.res > R.DT) {
      Z.res -= R.DT;
      if (Z.ferma) continue;
      R.passo(s, { tocco: Z.tocco, giu: Z.giu });
      Z.tocco = false;
      for (const e of s.ev) evento(e);
    }
    Z.v = s.v * K;
    const cx = s.x - FX() / K;
    const y0 = mondo(Z.l, cx, t, s),
      X = x => (x - cx) * K,
      Y = y => y0 - y * K;
    Z.y0 = y0;
    for (const q of p.gobbe) X(q.x) < W + 20 && X(q.x + q.w) > -20 && rilievo(p, q.x, q.x + q.w, X, y0, L);
    if (X(p.fine) < W + 20) rilievo(p, p.fine, p.fine + R.RAMPA, X, y0, L, 1);
    /* il bordo bagnato della strada */
    g.fillStyle = L.filo;
    g.globalAlpha = 0.16;
    g.fillRect(0, y0, W, 1.5);
    g.globalAlpha = 1;
    for (const c of p.cose) {
      const x = X(c.x);
      if (x > W + 60 || x + c.w * K < -60) continue;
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
      if (x > W + 30) break;
      if (s.via[i] || x < -30) continue;
      const im = Z.o.go,
        w = im.width / DP,
        h = im.height / DP;
      g.drawImage(im, x - w / 2, Y(q.y) - h * 0.52 + Math.sin(t * 3 + i) * 2.4, w, h);
    }
    /* la goccia grande in cima alla rampa */
    const gx = p.fine + R.RAMPA + 200,
      gy = R.ALTA + 262;
    if (X(gx) < W + 160 && !Z.rotta) {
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
    /* ---- lo skater ---- */
    const P = T.pose;
    Z.spi -= dt;
    if (Z.spi < -0.5) Z.spi = 1.7 + Math.random();
    let m = P.corre,
      vel = 14;
    if (s.cad > 0.12) (m = P.cade), (vel = 16);
    else if (s.volo && !(s.terra && s.fine)) m = s.fine === "vinta" ? P.festa : P.vola;
    else if (s.fine) m = P.fermo;
    else if (!s.terra) (m = s.gira && s.gira < 1 ? P.gira : s.vy > 380 ? P.stacca : P.aria), (vel = s.vy > 380 ? 30 : 15);
    else if (Z.atte > 0) (m = P.atterra), (vel = 30);
    else if (s.su) m = P.grinda;
    else if (Z.spi < 0 && s.x < p.fine) m = P.spinge;
    Z.atte = Math.max(0, (Z.atte || 0) - dt);
    Z.P = T.mescola(Z.P, m, 1 - Math.exp(-dt * vel));
    const sx = FX(),
      [hh, pend] = R.terra(p, s.x),
      inc = s.cad > 0 ? 0 : s.terra && !s.su ? -Math.atan(pend) : 0;
    Z.inc = (Z.inc || 0) + (inc - (Z.inc || 0)) * (1 - Math.exp(-dt * 16));
    const om = clamp(1 - (s.y - hh) / 260, 0.15, 1),
      sug = s.su ? s.su.h : hh;
    g.fillStyle = `rgba(2,3,6,${0.55 * om})`;
    g.beginPath();
    g.ellipse(sx, Y(s.y > sug ? sug : hh) + 3 * K, 40 * K * (0.6 + om * 0.4), 5 * K, 0, 0, 7);
    g.fill();
    const fig = al => {
      g.globalAlpha = al;
      g.rotate(Z.inc);
      g.scale(K, K);
      T.disegna(g, Z.l, Z.P, t, { gira: s.gira });
    };
    if (!Z.leggero && hh < 2) {
      /* lo specchio per terra */
      g.save();
      g.beginPath();
      g.rect(0, y0 + 3, W, H - y0);
      g.clip();
      g.translate(sx, y0 + 6 * K + s.y * K);
      g.scale(1, -0.9);
      fig(0.2);
      g.restore();
    }
    g.save();
    /* chi è appena caduto resta trasparente finché non può cadere di nuovo: niente lampeggi */
    g.translate(sx, Y(s.y) + (s.su ? 0 : 3 * K));
    fig(s.cad <= 0 && s.inv > 0 ? 0.62 : 1);
    g.restore();
    /* la vernice che esce da sotto: sulle ringhiere cola, per terra resta la scia */
    if (!Z.ferma) {
      if (s.su) schizza(sx - 12 * K, Y(s.y), L.k, Math.random() < dt * 60 ? 2 : 0, 130, -s.v * 0.3);
      if (str && !!s.su !== !!Z.str) (Z.str = !!s.su), va(str.gain, s.su ? 1 : 0, 0.05);
      livello(s.prese / p.serve, s.cad > 0);
    }
    for (const q of Z.su) {
      /* le gocce prese volano nella goccia in alto */
      q.t += dt / 0.45;
      const k = liscio(Math.min(1, q.t)),
        [bx, by] = QUI();
      g.globalAlpha = 1 - k * 0.3;
      const im = Z.o.go,
        w = (im.width / DP) * (1 - k * 0.4);
      g.drawImage(im, q.x + (bx - q.x) * k - w / 2, q.y + (by - q.y) * k - 60 * Math.sin(k * 3.14) * 0.4 - w * 0.5, w, (w * im.height) / im.width);
      g.globalAlpha = 1;
      if (q.t >= 1 && !q.f) (q.f = 1), (Z.batte = 1);
    }
    Z.su = Z.su.filter(q => q.t < 1);
    disSch(dt, y0 + 4);
    piove(t, y0, cx * K * 0.7);
    misura(Z, L, dt, t);
    if (Z.fine) {
      Z.fine -= dt;
      if (Z.fine <= 0) {
        Z.fine = 0;
        Z.ferma = !!Z.rotta;
        Z.dopo();
      }
    }
  };
  /* la goccia in alto: si riempie, e basta lei a dire tutto */
  const QUI = () => [W / 2, 52 + sicuro()],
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
      /* quanto manca alla rampa */
      const w = Math.min(190, W * 0.4),
        a = clamp(Z.s.x / (p.fine + R.RAMPA), 0, 1);
      g.lineCap = "round";
      for (const [e, c] of [[1, "rgba(255,255,255,.2)"], [a, "#fff"]]) {
        g.lineWidth = 3;
        g.strokeStyle = c;
        g.beginPath();
        g.moveTo(x - w / 2, y + 42);
        g.lineTo(x - w / 2 + w * e, y + 42);
        g.stroke();
      }
    };
  let sic = 0;
  const sicuro = () => sic;
  const evento = e => {
    const Z = scena,
      s = Z.s,
      L = LU[Z.l],
      sx = FX(),
      sy = Z.y0 - s.y * K;
    if (e.startsWith("goccia")) {
      const q = Z.p.gocce[+e.slice(6)];
      Z.su.push({ x: sx + (q.x - s.x) * K, y: Z.y0 - q.y * K, t: 0 });
      fai("goccia", Z.serie++);
      if (!Z.piena && s.prese >= Z.p.serve) {
        Z.piena = true;
        setTimeout(() => fai("piena"), 380);
      }
      return;
    }
    fai(e);
    if (e === "salto") schizza(sx - 16 * K, sy + 4, L.k, 6, 110, -s.v * 0.4);
    if (e === "terra" || e === "sale") (Z.atte = 0.1), e === "terra" && s.cad <= 0 && schizza(sx, sy + 2, L.k, 8, 150, -s.v * 0.4);
    if (e === "cade") {
      Z.serie = 0;
      Z.piena = s.prese >= Z.p.serve;
      schizza(sx, sy - 40 * K, L.k, 14 + (s.perse || 0) * 6, 330);
      navigator.vibrate && navigator.vibrate(40);
    }
    if (e === "volo") (Z.lento = 0.62), musica(""), str && va(str.gain, 0, 0.05);
    if (e === "vinta" || e === "persa") {
      Z.lento = e === "vinta" ? 0.34 : 0.8;
      const [bx, by] = [sx + 30 * K, sy - 70 * K];
      if (e === "vinta") {
        Z.rotta = true;
        schizza(bx, by, L.k, 120, 620);
        schizza(bx, by, misto(L.k, "#ffffff", 0.4), 30, 480);
        schizza(bx, by, "#07090d", 24, 520);
        navigator.vibrate && navigator.vibrate([20, 30, 60]);
      }
      Z.fine = 0.42;
      Z.dopo = () => (e === "vinta" ? vinta(Z.l) : persa(Z.l));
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
  const vinta = l => {
    const C = presa(l) ? [] : premi(l),
      c = C.length && C[Math.floor(Math.random() * C.length)];
    /* scritta subito: chiudere a metà non la cambia */
    if (c) D.prendi(bigl(l), c);
    colata(LU[l].k, () => {
      el.dataset.s = "vinta";
      scena = { k: "vinta", l, t: 0, v: 0, P: T.pose.festa };
      el.querySelector(".sk-ui").innerHTML = `<div class="sk-vi${c ? "" : " solo"}">${c ? `<div class="sk-ca">${D.faccia(c.k + "|" + c.a)}</div>` : '<div class="sk-ca vuota"></div>'}<div class="sk-bt">${
        c ? (D.ospite() ? '<button type="button" class="btn" data-entra>Entra e tienila</button>' : '<button type="button" class="btn" data-album>Mettila nell\'album</button>') : `<button type="button" class="btn" data-drop>DROP ${LU[l].n}</button>`
      }<button type="button" class="btn k" data-ancora>Rigioca</button><button type="button" class="btn k" data-scegli>Cambia skater</button></div></div>`;
      scena.c = c;
      fai("vinta");
    });
  };
  const persa = l => {
    el.dataset.s = "persa";
    el.querySelector(".sk-ui").innerHTML = '<div class="sk-pe"><button type="button" class="btn" data-ancora>Riprova</button><button type="button" class="btn k" data-scegli>Cambia skater</button></div>';
  };
  /* la festa: lo skater davanti al suo posto, sotto la carta */
  const festa = (t, dt) => {
    const l = scena.l,
      L = LU[l],
      y0 = mondo(l, 2400 + t * 14, t),
      solo = !scena.c,
      k = solo ? Math.min(H * 0.42, W * 0.9) / 128 : clamp((H * 0.25) / 128, 1, 2.1),
      x = solo ? W / 2 : W > 700 ? W / 2 - 250 : W * 0.2,
      yy = solo ? y0 : W > 700 ? y0 : H * 0.965 - 150;
    g.fillStyle = "rgba(4,6,10,.5)";
    g.fillRect(0, 0, W, H);
    const a = g.createRadialGradient(W / 2, H * 0.38, 0, W / 2, H * 0.38, Math.max(W, H) * 0.55);
    a.addColorStop(0, L.k + "70");
    a.addColorStop(1, L.k + "00");
    g.fillStyle = a;
    g.fillRect(0, 0, W, H);
    if (solo || W > 700) {
      const P = T.pose,
        s = Math.abs(Math.sin(t * 3.4));
      g.save();
      g.translate(x, yy + 3 - s * 12);
      g.scale(k, k);
      T.disegna(g, l, T.mescola(P.fermo, P.festa, piano.matches ? 1 : 0.45 + s * 0.55), t);
      g.restore();
    }
    if (scena.t < 0.3 && !scena.b) {
      scena.b = 1;
      for (let i = 0; i < 5; i++) schizza(W * (0.1 + i * 0.2), H * 0.3, i % 2 ? L.k : misto(L.k, "#ffffff", 0.35), 18, 420);
    }
    disSch(dt, H + 40);
    piove(t, y0, t * 20);
  };

  /* ---------- il giro dei fotogrammi ---------- */
  let T0 = 0,
    lenti = 0;
  const fotogramma = T1 => {
    if (!vivo) return;
    giro = raf(fotogramma);
    const dt = Math.min(0.05, (T1 - ult) / 1000 || 0.016);
    ult = T1;
    if (document.hidden || !scena) return;
    const t = (T1 - T0) / 1000;
    scena.t += dt;
    g.setTransform(DP, 0, 0, DP, 0, 0);
    if (scena.k === "scelta") scelta(t, dt);
    else if (scena.k === "corsa") {
      corsa(t, dt);
      /* se il telefono fatica, via lo specchio dello skater */
      lenti = dt > 0.024 ? lenti + 1 : Math.max(0, lenti - 0.5);
      if (lenti > 40) scena.leggero = true;
    } else festa(t, dt);
  };
  const misure = () => {
    W = el.clientWidth;
    H = el.clientHeight;
    DP = Math.min(2, devicePixelRatio || 1);
    /* quanto mondo si vede: abbastanza da vedere arrivare le cose */
    K = W > H ? clamp(Math.min(W / 1150, H / 560), 0.55, 1.5) : clamp(W / 490, 0.62, 1.15);
    cv.width = W * DP;
    cv.height = H * DP;
    g = cv.getContext("2d", { alpha: false });
    sic = parseFloat(getComputedStyle(el).paddingTop) || 0;
  };
  const tocca = e => {
    const b = e.target.closest("button,a");
    if (b) {
      /* il pezzo si scarica mentre si sceglie: quando si parte è già pronto */
      suoni();
      const l = b.dataset.va || ("ancora" in b.dataset && ultimo);
      l && A && ["a", "b", "c"].forEach(x => prendiS(l + "-" + x).catch(() => 0));
      return;
    }
    if (!scena || scena.k !== "corsa") return;
    e.preventDefault();
    suoni();
    scena.tocco = scena.giu = true;
  };
  const clicca = e => {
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
    if (d.va && scena.k === "scelta" && !scena.va) {
      const S = scena;
      S.va = d.va;
      S.tv = S.t;
      el.querySelector(".sk-ui").classList.add("via");
      setTimeout(() => {
        el.querySelector(".sk-ui").classList.remove("via");
        vivo && scena === S && corri(d.va).catch(() => apriScelta());
      }, 460);
    }
    if ("ancora" in d) el.querySelector(".sk-co").className = "sk-co", corri(ultimo);
    if ("scegli" in d) el.querySelector(".sk-co").className = "sk-co", apriScelta();
    if ("album" in d) D.album(scena.c, el.querySelector(".sk-ca").getBoundingClientRect());
    if ("entra" in d) D.entra();
    if ("drop" in d) location.hash = { lava: "#indietano", punk: "#punk", mundi: "#mundi" }[LU[scena.l].m];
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
      const l = scena && scena.l;
      if (l) {
        const o = await prepara(l);
        if (scena.o) (scena.o = o), (scena.gg = null);
      }
    }, 160);
  };
  const tasti = e => {
    if (e.key === "Escape") location.hash = "#home";
    if ((e.key === " " || e.key === "ArrowUp") && scena && scena.k === "corsa" && !scena.ferma) {
      e.preventDefault();
      if (!e.repeat) scena.tocco = true;
      scena.giu = true;
      suoni();
    }
  };
  const lascia = () => {
    if (vivo && A && !muto && A.state !== "running") A.resume().catch(() => {});
    scena && (scena.giu = false);
  };
  window.DRPSK = {
    apri: () => {
      if (vivo) return;
      vivo = true;
      sc0 = scrollY;
      if (!el) {
        el = document.createElement("div");
        el.id = "skp";
        el.innerHTML = `<canvas aria-hidden="true"></canvas><div class="sk-ui"></div><div class="sk-co" aria-hidden="true"></div><div class="mvtop"><a href="#home" class="hbtn">← Home</a><button type="button" class="sk-mu" data-muto aria-label="Suoni spenti" aria-pressed="${muto}"><svg viewBox="0 0 24 24"><path d="M4 9.5h3.6L12.5 5v14l-4.9-4.5H4z" fill="currentColor"/><path class="on" d="M15.6 9a4.4 4.4 0 0 1 0 6M18.2 6.6a8 8 0 0 1 0 10.8"/><path class="of" d="M16 9.5l5 5M21 9.5l-5 5"/></svg></button></div>`;
        cv = el.querySelector("canvas");
        el.addEventListener("pointerdown", tocca);
        addEventListener("pointerup", lascia);
        addEventListener("pointercancel", lascia);
        el.addEventListener("click", clicca);
        el.addEventListener("touchmove", e => e.preventDefault(), { passive: false });
        el.addEventListener("contextmenu", e => e.preventDefault());
        document.addEventListener("visibilitychange", () => A && vivo && (document.hidden ? A.suspend() : muto || A.resume()));
      }
      document.body.append(el);
      /* la Home sotto si ferma, come col gioco di carte */
      document.body.classList.add("gio-on", "sk-on");
      addEventListener("resize", ridim);
      addEventListener("keydown", tasti);
      misure();
      el.querySelector(".sk-co").className = "sk-co";
      T0 = ult = performance.now();
      apriScelta();
      giro = raf(fotogramma);
    },
    chiudi: () => {
      if (!vivo) return;
      vivo = false;
      cancelAnimationFrame(giro);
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
      strati = {}; // le tele grandi si liberano
      scrollTo(0, sc0);
    },
    /* solo per le prove */
    stato: () => scena,
    premi
  };
})();
