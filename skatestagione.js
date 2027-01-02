/* SKATE DROP, LA SEASON (Luca, 2 gen 2027: "anche sugli altri due fai le season in stile Drop the silence"; prima: "ogni mese uno skater e una mappa diversa").
   Dura un mese, nella città del mese: dieci date su una strada sola che sale, si parte dal basso. Ogni data ha la sua pista, sempre quella e uguale per tutti: si impara. Chi vince la decima sceglie UNA tavola su tre, sua per sempre, e da lì skatea con quella in tutto il gioco.
   Non tocca livelli, platino e record: le corse le fa partire skate.js con DRPSK.corsa e l'esito torna qui.
   In "jerks-gi": ss = {m "2027-01", g la prossima data}, st = {mese: tavola scelta 1-3, 0 = da scegliere}, sb = la tavola in uso "2027-01-2". Da due telefoni li unisce giUnisci (app.js); senza account restano sul telefono.
   Immagini in skate/season/, le fa jerks/skate/season/salita/ nella cartella del progetto */
(() => {
  "use strict";
  const IM = (f, v = 1) => (window.DRPSKSEA || (x => "skate/season/" + x + "?v=" + v))(f),
    D = window.DRPGIO,
    T = window.DRPTIZI,
    DATE = 10,
    OSP = "jerks-sks",
    /* I MESI: q = la città, sale = i disegni della strada, semi = la pista di ogni data (misurate: dalla più facile alla più dura), tavole = [nome, colore della scia]. Mai cambiare un mese già cominciato. Un mese senza riga usa l'ultima, con piste nuove */
    MESI = {
      "2027-01": { q: "bologna", semi: [1011, 2196, 3270, 4344, 5307, 6196, 7418, 8270, 9381, 10270], tavole: [["Portici", "#ff6a3c"], ["Due torri", "#9a6cff"], ["La salita", "#14e27a"]] }
    },
    GOC = "M12 1.5C13.6 6.6 20 10.6 20 16a8 8 0 0 1-16 0C4 10.6 10.4 6.6 12 1.5z",
    piano = matchMedia("(prefers-reduced-motion: reduce)"),
    /* lo chiede ogni fotogramma: si ricalcola al massimo una volta al secondo */
    GI = { t: 0, g: "" },
    oggi = () => window.DRPSKOGGI || (Date.now() - GI.t < 1000 ? GI.g : ((GI.t = Date.now()), (GI.g = new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Rome" })))),
    mese = () => oggi().slice(0, 7),
    nome = m => new Date(m + "-15T12:00").toLocaleDateString("it-IT", { month: "long" }),
    restano = () => {
      const [a, m, g] = oggi().split("-").map(Number);
      return new Date(a, m, 0).getDate() - g + 1;
    },
    /* il mese disegnato: il suo, o l'ultimo prima */
    vero = m => (MESI[m] ? m : Object.keys(MESI).filter(x => x < m).sort().pop() || Object.keys(MESI)[0]),
    seme = (m, g) => (MESI[m] && MESI[m].semi[g - 1]) || [...m].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7 + g * 101) % 1e9 || 1;

  /* ---------- quello che resta ---------- */
  /* restano sempre sul telefono, con o senza account, come i livelli. Quello rimasto nella scheda (fino alla v980) passa qui: vale la data più avanti */
  const leggi = () => {
      let s = {};
      try {
        s = JSON.parse(sessionStorage.getItem(OSP)) || {};
      } catch (_) {}
      const G = D.leggi();
      if (!Object.keys(s).length) return G;
      const ss = s.ss && G.ss && (G.ss.m > s.ss.m || (G.ss.m === s.ss.m && G.ss.g >= s.ss.g)) ? G.ss : s.ss || G.ss;
      D.salva({ ...G, t: Date.now(), ...s, ...(ss ? { ss } : {}), st: { ...s.st, ...G.st } });
      try {
        sessionStorage.removeItem(OSP);
      } catch (_) {}
      return D.leggi();
    },
    scrivi = x => D.salva({ ...leggi(), t: Date.now(), ...x }),
    se = () => {
      const s = leggi().ss;
      return s && s.m === mese() ? s : { m: mese(), g: 1 };
    },
    vinte = () => leggi().st || {},
    attesa = () => Object.keys(vinte()).find(m => !vinte()[m]) || "",
    /* quelle che si possono ancora vincere: [mese del disegno, numero] */
    mie = () => Object.entries(vinte()).filter(x => x[1]).map(([m, k]) => vero(m) + "-" + k),
    premio = m => {
      const ho = mie();
      return MESI[vero(m)].tavole.map((t, i) => ({ id: vero(m) + "-" + (i + 1), k: i + 1, n: t[0], c: t[1] })).filter(t => !ho.includes(t.id));
    },
    tavola = id => {
      const m = id.slice(0, 7),
        k = +id.slice(8),
        t = MESI[m] && MESI[m].tavole[k - 1];
      return t && { id, k, n: t[0], c: t[1] };
    };

  /* ---------- la tavola sotto ai piedi ---------- */
  const foto = {},
    prendi = f =>
      (foto[f] =
        foto[f] ||
        new Promise(ok => {
          const i = new Image();
          i.onload = () => ok(i);
          i.onerror = () => {
            delete foto[f];
            ok(null);
          };
          i.src = IM(f + ".webp");
        })),
    usa = async () => {
      const id = leggi().sb || "",
        t = id && tavola(id);
      if (!t) return void (T.tavola = null);
      const im = await prendi("giri-" + id);
      if (im && leggi().sb === id) T.tavola = { im, c: t.c };
    };

  /* ---------- la scena: la strada che sale ---------- */
  let X, el, giro, W, H, chiE, cam, sal, presa = "", carte = [];
  /* dove passa la strada in ogni disegno, rampa per rampa dal basso: [x, y] da 0 a 1. La scrive salita/metti.py */
  const STRADA = {"2027-01":{"tel":[[[0.237,0.7425],[0.263,0.7411],[0.289,0.7398],[0.315,0.7384],[0.342,0.737],[0.368,0.7356],[0.394,0.7342],[0.421,0.7328],[0.447,0.7314],[0.474,0.73],[0.5,0.7286],[0.526,0.7273],[0.553,0.7259],[0.579,0.7245],[0.606,0.7231],[0.632,0.7217],[0.659,0.7203],[0.686,0.7189],[0.712,0.7175],[0.739,0.7161],[0.765,0.7147],[0.787,0.7111],[0.804,0.705],[0.813,0.697],[0.813,0.6883],[0.804,0.6797],[0.789,0.6723],[0.769,0.6668],[0.748,0.6636]],[[0.748,0.6636],[0.723,0.6623],[0.698,0.6609],[0.674,0.6596],[0.649,0.6583],[0.624,0.6569],[0.599,0.6556],[0.575,0.6543],[0.55,0.6529],[0.525,0.6516],[0.5,0.6503],[0.475,0.6489],[0.45,0.6476],[0.425,0.6462],[0.4,0.6449],[0.375,0.6436],[0.35,0.6422],[0.326,0.6409],[0.3,0.6395],[0.276,0.6382],[0.25,0.6368],[0.23,0.6336],[0.214,0.6284],[0.205,0.6218],[0.205,0.6145],[0.213,0.6073],[0.227,0.6011],[0.246,0.5964],[0.266,0.5935]],[[0.266,0.5935],[0.289,0.5922],[0.313,0.5909],[0.336,0.5897],[0.359,0.5884],[0.383,0.5871],[0.406,0.5858],[0.43,0.5845],[0.453,0.5833],[0.476,0.582],[0.5,0.5807],[0.523,0.5794],[0.547,0.5781],[0.571,0.5768],[0.594,0.5755],[0.618,0.5742],[0.641,0.5729],[0.665,0.5716],[0.688,0.5704],[0.712,0.5691],[0.736,0.5678],[0.755,0.5649],[0.77,0.5604],[0.778,0.5548],[0.779,0.5487],[0.772,0.5428],[0.758,0.5375],[0.741,0.5335],[0.722,0.5308]],[[0.722,0.5308],[0.699,0.5296],[0.677,0.5284],[0.655,0.5271],[0.633,0.5259],[0.611,0.5247],[0.589,0.5234],[0.567,0.5222],[0.544,0.521],[0.522,0.5197],[0.5,0.5185],[0.478,0.5173],[0.456,0.516],[0.433,0.5148],[0.411,0.5135],[0.389,0.5123],[0.366,0.511],[0.344,0.5098],[0.322,0.5086],[0.299,0.5073],[0.277,0.5061],[0.259,0.5035],[0.244,0.4996],[0.236,0.4949],[0.236,0.4898],[0.242,0.4848],[0.255,0.4804],[0.272,0.4769],[0.29,0.4745]],[[0.29,0.4745],[0.311,0.4733],[0.332,0.4721],[0.353,0.4709],[0.374,0.4697],[0.395,0.4685],[0.416,0.4674],[0.437,0.4662],[0.458,0.465],[0.479,0.4638],[0.5,0.4626],[0.521,0.4614],[0.542,0.4602],[0.563,0.459],[0.585,0.4578],[0.606,0.4566],[0.627,0.4554],[0.648,0.4542],[0.669,0.453],[0.69,0.4518],[0.712,0.4506],[0.729,0.4482],[0.743,0.4449],[0.75,0.441],[0.751,0.4367],[0.745,0.4325],[0.733,0.4288],[0.718,0.4257],[0.7,0.4235]],[[0.7,0.4235],[0.68,0.4224],[0.66,0.4212],[0.64,0.4201],[0.62,0.4189],[0.6,0.4178],[0.58,0.4167],[0.56,0.4155],[0.54,0.4144],[0.52,0.4132],[0.5,0.4121],[0.48,0.4109],[0.46,0.4097],[0.44,0.4086],[0.42,0.4074],[0.399,0.4063],[0.379,0.4051],[0.359,0.404],[0.339,0.4028],[0.319,0.4017],[0.298,0.4005],[0.282,0.3983],[0.269,0.3955],[0.261,0.3921],[0.261,0.3886],[0.266,0.3851],[0.278,0.3819],[0.292,0.3793],[0.309,0.3772]],[[0.309,0.3772],[0.328,0.3761],[0.347,0.375],[0.366,0.3739],[0.385,0.3728],[0.404,0.3717],[0.423,0.3706],[0.443,0.3695],[0.462,0.3684],[0.481,0.3673],[0.5,0.3662],[0.519,0.365],[0.538,0.3639],[0.557,0.3628],[0.577,0.3617],[0.596,0.3606],[0.615,0.3595],[0.634,0.3584],[0.654,0.3572],[0.673,0.3561],[0.692,0.355],[0.708,0.353],[0.721,0.3505],[0.728,0.3477],[0.729,0.3447],[0.723,0.3418],[0.713,0.3392],[0.699,0.3369],[0.683,0.335]],[[0.683,0.335],[0.664,0.3339],[0.646,0.3328],[0.628,0.3318],[0.61,0.3307],[0.592,0.3296],[0.573,0.3286],[0.555,0.3275],[0.537,0.3264],[0.518,0.3253],[0.5,0.3243],[0.482,0.3232],[0.463,0.3221],[0.445,0.3211],[0.427,0.32],[0.408,0.3189],[0.39,0.3178],[0.371,0.3167],[0.353,0.3157],[0.335,0.3146],[0.316,0.3135],[0.301,0.3117],[0.289,0.3095],[0.282,0.3071],[0.281,0.3047],[0.286,0.3023],[0.296,0.3],[0.31,0.298],[0.325,0.2963]],[[0.325,0.2963],[0.342,0.2952],[0.36,0.2942],[0.377,0.2932],[0.395,0.2921],[0.412,0.2911],[0.43,0.2901],[0.447,0.289],[0.465,0.288],[0.482,0.287],[0.5,0.2859],[0.518,0.2849],[0.535,0.2838],[0.553,0.2828],[0.57,0.2818],[0.588,0.2807],[0.606,0.2797],[0.623,0.2786],[0.641,0.2776],[0.658,0.2765],[0.676,0.2755],[0.691,0.2738],[0.702,0.2719],[0.709,0.2699],[0.71,0.2679],[0.705,0.2659],[0.696,0.264],[0.682,0.2623],[0.668,0.2607]],[[0.668,0.2607],[0.651,0.2597],[0.634,0.2587],[0.618,0.2577],[0.601,0.2567],[0.584,0.2557],[0.567,0.2547],[0.55,0.2537],[0.534,0.2527],[0.517,0.2517],[0.5,0.2507],[0.483,0.2496],[0.466,0.2486],[0.449,0.2476],[0.432,0.2466],[0.416,0.2456],[0.399,0.2446],[0.382,0.2436],[0.365,0.2426],[0.348,0.2416],[0.331,0.2406]]],"pc":[[[0.355,0.7687],[0.369,0.767],[0.384,0.7654],[0.398,0.7638],[0.413,0.7621],[0.427,0.7605],[0.442,0.7588],[0.456,0.7572],[0.471,0.7555],[0.485,0.7539],[0.5,0.7522],[0.515,0.7506],[0.529,0.7489],[0.544,0.7473],[0.558,0.7456],[0.573,0.744],[0.588,0.7423],[0.602,0.7406],[0.617,0.739],[0.632,0.7373],[0.646,0.7357],[0.654,0.7314],[0.66,0.7242],[0.662,0.7147],[0.662,0.7043],[0.658,0.6942],[0.652,0.6855],[0.644,0.679],[0.636,0.6752]],[[0.636,0.6752],[0.623,0.6736],[0.609,0.672],[0.596,0.6704],[0.582,0.6689],[0.568,0.6673],[0.555,0.6657],[0.541,0.6641],[0.527,0.6625],[0.514,0.661],[0.5,0.6594],[0.486,0.6578],[0.473,0.6562],[0.459,0.6546],[0.445,0.653],[0.431,0.6514],[0.418,0.6499],[0.404,0.6483],[0.39,0.6467],[0.376,0.6451],[0.362,0.6435],[0.355,0.6397],[0.35,0.6335],[0.347,0.6257],[0.348,0.617],[0.351,0.6086],[0.357,0.6013],[0.364,0.5957],[0.371,0.5923]],[[0.371,0.5923],[0.384,0.5908],[0.397,0.5893],[0.41,0.5878],[0.423,0.5862],[0.435,0.5847],[0.448,0.5832],[0.461,0.5817],[0.474,0.5802],[0.487,0.5787],[0.5,0.5771],[0.513,0.5756],[0.526,0.5741],[0.539,0.5726],[0.552,0.5711],[0.565,0.5695],[0.578,0.568],[0.591,0.5665],[0.604,0.565],[0.617,0.5634],[0.63,0.5619],[0.636,0.5585],[0.642,0.5532],[0.644,0.5467],[0.644,0.5395],[0.641,0.5324],[0.635,0.5263],[0.629,0.5215],[0.622,0.5184]],[[0.622,0.5184],[0.61,0.5169],[0.598,0.5155],[0.585,0.514],[0.573,0.5126],[0.561,0.5111],[0.549,0.5096],[0.537,0.5082],[0.524,0.5067],[0.512,0.5053],[0.5,0.5038],[0.488,0.5023],[0.476,0.5009],[0.463,0.4994],[0.451,0.498],[0.439,0.4965],[0.427,0.495],[0.414,0.4936],[0.402,0.4921],[0.39,0.4906],[0.378,0.4892],[0.371,0.4861],[0.366,0.4816],[0.363,0.4761],[0.364,0.47],[0.367,0.4642],[0.371,0.459],[0.378,0.4548],[0.384,0.452]],[[0.384,0.452],[0.396,0.4506],[0.407,0.4492],[0.419,0.4478],[0.431,0.4464],[0.442,0.445],[0.454,0.4436],[0.465,0.4422],[0.477,0.4408],[0.488,0.4394],[0.5,0.438],[0.512,0.4366],[0.523,0.4352],[0.535,0.4338],[0.546,0.4324],[0.558,0.431],[0.57,0.4296],[0.581,0.4282],[0.593,0.4268],[0.605,0.4253],[0.616,0.4239],[0.623,0.4211],[0.627,0.4173],[0.63,0.4126],[0.629,0.4076],[0.627,0.4027],[0.622,0.3983],[0.616,0.3947],[0.61,0.3921]],[[0.61,0.3921],[0.599,0.3908],[0.588,0.3894],[0.577,0.3881],[0.566,0.3867],[0.555,0.3854],[0.544,0.384],[0.533,0.3827],[0.522,0.3813],[0.511,0.38],[0.5,0.3786],[0.489,0.3773],[0.478,0.3759],[0.467,0.3746],[0.456,0.3732],[0.445,0.3719],[0.434,0.3705],[0.423,0.3692],[0.412,0.3678],[0.401,0.3664],[0.39,0.3651],[0.384,0.3625],[0.379,0.3592],[0.377,0.3553],[0.377,0.3511],[0.379,0.347],[0.384,0.3433],[0.389,0.3402],[0.395,0.3378]],[[0.395,0.3378],[0.406,0.3365],[0.416,0.3352],[0.427,0.3339],[0.437,0.3326],[0.448,0.3313],[0.458,0.33],[0.469,0.3287],[0.479,0.3274],[0.489,0.3261],[0.5,0.3248],[0.51,0.3235],[0.521,0.3222],[0.532,0.3209],[0.542,0.3196],[0.553,0.3183],[0.563,0.317],[0.574,0.3157],[0.584,0.3143],[0.595,0.313],[0.605,0.3117],[0.611,0.3094],[0.615,0.3065],[0.618,0.3032],[0.618,0.2997],[0.615,0.2963],[0.611,0.2932],[0.606,0.2905],[0.6,0.2883]],[[0.6,0.2883],[0.59,0.287],[0.58,0.2858],[0.57,0.2845],[0.56,0.2833],[0.55,0.282],[0.54,0.2808],[0.53,0.2795],[0.52,0.2783],[0.51,0.277],[0.5,0.2757],[0.49,0.2745],[0.48,0.2732],[0.47,0.272],[0.46,0.2707],[0.45,0.2694],[0.44,0.2682],[0.43,0.2669],[0.419,0.2657],[0.409,0.2644],[0.399,0.2631],[0.394,0.261],[0.39,0.2585],[0.388,0.2557],[0.388,0.2528],[0.39,0.25],[0.394,0.2474],[0.399,0.245],[0.404,0.243]],[[0.404,0.243],[0.414,0.2418],[0.423,0.2406],[0.433,0.2394],[0.442,0.2381],[0.452,0.2369],[0.462,0.2357],[0.471,0.2345],[0.481,0.2333],[0.49,0.2321],[0.5,0.2309],[0.51,0.2296],[0.519,0.2284],[0.529,0.2272],[0.538,0.226],[0.548,0.2248],[0.558,0.2236],[0.567,0.2223],[0.577,0.2211],[0.587,0.2199],[0.596,0.2187],[0.602,0.2167],[0.606,0.2145],[0.608,0.2122],[0.608,0.2098],[0.606,0.2075],[0.602,0.2053],[0.597,0.2033],[0.592,0.2014]],[[0.592,0.2014],[0.583,0.2002],[0.574,0.199],[0.564,0.1979],[0.555,0.1967],[0.546,0.1955],[0.537,0.1943],[0.528,0.1932],[0.518,0.192],[0.509,0.1908],[0.5,0.1897],[0.491,0.1885],[0.481,0.1873],[0.472,0.1861],[0.463,0.185],[0.454,0.1838],[0.445,0.1826],[0.435,0.1814],[0.426,0.1802],[0.417,0.1791],[0.408,0.1779]]]}};
  const q = (s, E = el) => E.querySelector(s);
  /* la luce di una rampa: il grigio diventa trasparenza, il colore è uno solo */
  const tinta = (im, [r, g, b], bi = 0.75) => {
    const c = document.createElement("canvas"),
      x = ((c.width = im.width), (c.height = im.height), c.getContext("2d", { willReadFrequently: true }));
    x.drawImage(im, 0, 0);
    const P = x.getImageData(0, 0, c.width, c.height),
      d = P.data;
    for (let i = 0; i < d.length; i += 4) {
      const a = d[i] / 255,
        w = a * a * a * bi;
      d[i] = r + (255 - r) * w;
      d[i + 1] = g + (255 - g) * w;
      d[i + 2] = b + (255 - b) * w;
      d[i + 3] = Math.min(255, a * 290);
    }
    x.putImageData(P, 0, 0);
    return c;
  };
  const VERDE = [20, 226, 112],
    ROSA = [255, 24, 128],
    FESTA = [[255, 176, 60], [255, 60, 160], [140, 90, 255], [60, 170, 255]];
  /* quanto è grande la strada sullo schermo: riempie tutto, attaccata in alto */
  const posto = () => {
    W = el.clientWidth;
    H = el.clientHeight;
    const pc = W > H,
      [iw, ih] = pc ? [1680, 1050] : [780, 1690],
      k = Math.max(W / iw, H / ih),
      w = q(".skst-w");
    w.style.cssText = `width:${iw * k}px;height:${ih * k}px;left:${(W - iw * k) / 2}px`;
    cam = { v: pc ? "pc" : "tel", w: iw * k, h: ih * k, x: (W - iw * k) / 2 };
  };
  const accendi = async (fatte, ora, festa) => {
    const w = q(".skst-w"),
      [A, B] = w.querySelectorAll("canvas"),
      v = cam.v,
      m = vero(mese()),
      E = el,
      n = (w.n = (w.n || 0) + 1),
      vivo = () => el === E && E.isConnected && w.n === n;
    const [base, ...luci] = await Promise.all([prendi(m + "-" + v), ...Array.from({ length: Math.min(DATE, Math.max(fatte, ora)) }, (_, i) => prendi(m + "-" + v + "-" + i))]);
    if (!base || !vivo()) return;
    for (const c of [A, B]) (c.width = base.width), (c.height = base.height);
    const a = A.getContext("2d"),
      b = B.getContext("2d");
    a.drawImage(base, 0, 0);
    a.globalCompositeOperation = "lighter";
    luci.forEach((im, i) => {
      if (!im || i + 1 > fatte) return;
      a.globalAlpha = v === "pc" ? 0.5 : 0.85;
      a.drawImage(tinta(im, festa ? FESTA[i % 4] : VERDE, 0.25), 0, 0, A.width, A.height);
    });
    if (luci[ora - 1]) {
      a.globalAlpha = 0.6;
      const p = tinta(luci[ora - 1], ROSA, 0.25);
      a.drawImage(p, 0, 0, A.width, A.height);
      b.drawImage(p, 0, 0, B.width, B.height);
    }
    w.classList.add("su");
  };
  /* un punto della strada: data (da 1), u da 0 a 1 lungo la rampa. Torna [x, y, verso, grandezza] sullo schermo */
  const punto = (g, u) => {
    const P = STRADA[vero(mese())];
    if (!P) return null;
    const L = P[cam.v][Math.min(DATE, g) - 1],
      f = Math.max(0, Math.min(0.9999, u)) * (L.length - 1),
      i = Math.floor(f),
      a = L[i],
      b = L[i + 1],
      k = f - i;
    return [cam.x + (a[0] + (b[0] - a[0]) * k) * cam.w, (a[1] + (b[1] - a[1]) * k) * cam.h, b[0] >= a[0] ? 1 : -1, (cam.v === "pc" ? 0.044 : 0.05) * cam.h * (0.72 + 0.5 * a[1])];
  };
  /* chi skatea sulla strada, piccolo, dove si è arrivati. Dopo una vittoria sale fino alla data dopo */
  const omino = t => {
    const c = q(".skst-o"),
      g = se().g,
      d = Math.min(devicePixelRatio || 1, 3);
    if (!c || !T.pronto(X.l())) return;
    let p;
    if (sal) {
      sal.t0 = sal.t0 || t;
      const k = Math.min(1, (t - sal.t0) / 1.5),
        e = k < 0.5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2,
        u = 0.3 + e;
      p = u < 1 || sal.g === DATE ? punto(sal.g, Math.min(1, u)) : punto(sal.g + 1, u - 1);
      sal.v = Math.sin(Math.PI * k);
      if (k >= 1) {
        const f = sal.poi;
        sal = null;
        f && f();
      }
    } else p = punto(Math.min(g, DATE), g > DATE ? 1 : 0.3);
    if (!p) return;
    const h = p[3],
      L = Math.ceil(h * 2.4);
    if (c.L !== L) (c.width = c.height = L * d), (c.style.width = c.style.height = L + "px"), (c.L = L);
    c.style.transform = `translate(${p[0] - L / 2}px,${p[1] - L * 0.84}px)`;
    const x = c.getContext("2d");
    x.setTransform(d, 0, 0, d, 0, 0);
    x.clearRect(0, 0, L, L);
    x.translate(L / 2, L * 0.84);
    x.fillStyle = "rgba(2,4,8,.6)";
    x.beginPath();
    x.ellipse(0, 1, h * 0.32, h * 0.05, 0, 0, 7);
    x.fill();
    x.scale((p[2] * h) / 112, h / 112);
    T.disegna(x, X.l(), sal ? T.mescola(T.pose.corre, T.pose.spinge, sal.v) : T.mescola(T.pose.corre, T.pose.fermo, 0.5 + 0.5 * Math.sin(t * 1.6)), t, { ruote: sal ? t * 12 : 0, vento: sal ? -0.14 * sal.v : Math.sin(t * 2.3) * 0.03 });
  };
  /* gli skater in piazza, grandi: quello scelto davanti */
  const piazza = t => {
    for (const c of chiE) {
      const l = c.dataset.chi;
      if (!T.pronto(l)) continue;
      const su = X.l() === l,
        d = Math.min(devicePixelRatio || 1, 2.5),
        h = c.clientHeight,
        w = c.clientWidth;
      if (!h) continue;
      if (c.h !== h) (c.width = w * d), (c.height = h * d), (c.h = h), (c.fa = 0);
      if (!su && c.fa === 1) continue;
      c.fa = su ? 2 : 1;
      const x = c.getContext("2d"),
        F = T.davanti.fermo,
        re = su ? Math.sin(t * 2.4) : 0;
      x.setTransform(d, 0, 0, d, 0, 0);
      x.clearRect(0, 0, w, h);
      x.translate(w / 2, h * 0.95);
      x.scale(h / 150, h / 150);
      T.disegna(x, l, { ...F, b: [0, F.b[1] + re * 0.9] }, t, { lato: 0, fiato: re * 0.008, testa: su ? Math.sin(t * 1.2) * 1.6 : 0, faccia: su && t % 3.7 < 0.11 ? "c" : "", vento: su ? Math.sin(t * 2.3) * 0.028 : 0 });
    }
  };
  let T0 = 0;
  const gira = T1 => {
    if (!el) return;
    giro = requestAnimationFrame(gira);
    const t = (T1 - T0) / 1000;
    omino(t);
    piazza(t);
  };

  /* ---------- le due schermate ---------- */
  const scena = h => {
    el.innerHTML = `<div class="skst-w" aria-hidden="true"><canvas></canvas><canvas class="skst-l"></canvas></div><div class="skst-p" aria-hidden="true"><i></i><i></i></div><canvas class="skst-o" aria-hidden="true"></canvas>${h}`;
    chiE = [...el.querySelectorAll("canvas[data-chi]")];
    posto();
  };
  const mini = () => {
    const u = leggi().sb && tavola(leggi().sb),
      L = u ? [u] : premio(mese());
    return L.slice(0, 3).map(t => `<img src="${IM(t.id + ".webp")}" alt="">`).join("");
  };
  const casa = () => {
    if (attesa()) return scegli(attesa(), 1);
    const s = se(),
      tutte = s.g > DATE,
      m = vero(s.m),
      g = Math.min(s.g, DATE),
      te = X.R.TEMI[g - 1],
      r = restano();
    el.className = "skst";
    scena(`<div class="skst-a"><div class="skst-m" role="group"><button type="button" data-livelli aria-pressed="false">Città</button><button type="button" aria-pressed="true">Season</button></div><h1>${nome(s.m)}</h1><p>${tutte ? "Tutte e dieci fatte" : `Data ${g}. ${te ? te.n.replace(/\.$/, "") : "Si parte"}`}</p></div>
      <div class="skst-b"><div class="skst-c">${X.chi().map(l => `<button type="button" data-skater="${l}" aria-label="${X.nome(l)}" aria-pressed="${l === X.l()}" style="--k:${X.LU[l].k}"><canvas data-chi="${l}"></canvas></button>`).join("")}</div>
      <p class="skst-r"><span></span></p>
      <div class="skst-t"><button type="button" class="skst-d" data-tavole aria-label="Le tavole della season"><span>${mini()}</span><b>${leggi().sb ? "Tavola" : "Premio"}</b></button>${tutte ? '<button type="button" class="btn" data-livelli>Città</button>' : `<button type="button" class="btn" data-skatea>Skatea</button>`}<span class="skst-g"><b>${r}</b>${r === 1 ? "ultimo giorno" : "giorni"}</span></div></div>`);
    dico();
    accendi(s.g - 1, tutte ? 0 : g, tutte);
  };
  const dico = () => {
    q(".skst-r span").textContent = X.SKILLN[X.l()];
    el.querySelectorAll("[data-skater]").forEach(b => b.setAttribute("aria-pressed", b.dataset.skater === X.l()));
  };
  /* IL PREMIO: tre tavole in cima alla salita, tutta accesa. Una sta davanti, si tocca un'altra e passa avanti lei. v = si sceglie davvero */
  const scegli = (m, v) => {
    const k = vinte()[m];
    carte = k ? [tavola(vero(m) + "-" + k)] : premio(m);
    /* le ha già tutte: la season resta vinta e basta */
    if (!carte.length) {
      if (v) scrivi({ st: { ...vinte(), [m]: 9 } });
      return v ? casa() : 0;
    }
    presa = (carte[1] || carte[0]).id;
    el.className = "skst pre";
    scena(`<div class="skst-a"><h2>${v ? `Hai vinto ${nome(m)}` : k ? `La tua tavola di ${nome(m)}` : `Vinci ${nome(m)}, una è tua`}</h2></div><div class="skst-v">${carte.map(t => `<button type="button" data-tav="${t.id}" aria-label="${t.n}" style="--k:${t.c}"><img src="${IM(t.id + ".webp")}" alt=""></button>`).join("")}</div><div class="skst-b"><p class="skst-r"><b></b></p><button type="button" class="btn" ${v ? "data-tieni" : k ? "data-usa" : "data-ok"}></button>${!v && k ? '<button type="button" class="skst-x" data-ok>Indietro</button>' : ""}</div>`);
    avanti();
    accendi(DATE, 0, 1);
  };
  const avanti = () => {
    const k = carte.findIndex(t => t.id === presa),
      t = carte[k],
      b = q(".skst-b .btn");
    el.querySelectorAll("[data-tav]").forEach((e, i) => {
      const d = carte.length < 2 ? 0 : ((i - k + 1 + carte.length) % carte.length) - 1;
      e.dataset.po = d;
      e.setAttribute("aria-pressed", !d);
    });
    q(".skst-r b").textContent = t.n;
    b.textContent = "tieni" in b.dataset ? "Prendi questa" : "usa" in b.dataset ? (leggi().sb === t.id ? "Torna a quella di prima" : "Skatea con questa") : "Ok";
  };

  /* ---------- si parte, e si torna ---------- */
  let ora = 0; // la data che si sta correndo, 0 = nessuna
  const skatea = () => {
    const s = se(),
      m = vero(s.m),
      n = s.g;
    if (n > DATE) return;
    ora = n;
    el.classList.add("via");
    X.fai("salto");
    setTimeout(
      () => {
        giu();
        X.corsa(X.l(), MESI[m].q, { n, seme: seme(s.m, n), esito: v => esito(v, s.m, n), poi: () => apri(X) });
      },
      piano.matches ? 0 : 620
    );
  };
  /* scritto subito: chiudere a metà non lo cambia. Una corsa finita dopo mezzanotte del mese vale per il suo mese */
  let nuova = 0;
  const esito = (v, m, n) => {
    ora = 0;
    nuova = 0;
    const s = leggi().ss || {};
    if (!v || (s.m === m && s.g > n) || (s.m && s.m > m)) return;
    nuova = m === mese() ? n : 0;
    scrivi({ ss: { m, g: n + 1 }, ...(n === DATE && !(m in vinte()) ? { st: { ...vinte(), [m]: 0 } } : {}) });
  };
  const giu = () => {
    cancelAnimationFrame(giro);
    removeEventListener("resize", ridim);
    el && el.remove();
    el = null;
    sal = null;
  };
  let rid = 0;
  const ridim = () => {
    clearTimeout(rid);
    rid = setTimeout(() => el && (el.classList.contains("pre") ? (attesa() ? scegli(attesa(), 1) : scegli(mese())) : casa()), 160);
  };
  const clicca = e => {
    e.stopPropagation();
    const b = e.target.closest("button");
    if (!b || sal || el.classList.contains("via")) return;
    const d = b.dataset;
    X.fai("tasto");
    if (d.skater) return X.scegli(d.skater), prepara(d.skater), dico();
    if ("livelli" in d) return giu(), X.livelli();
    if ("skatea" in d) return skatea();
    if ("tavole" in d) return scegli(leggi().sb && vinte()[mese()] === undefined ? mese() : mese());
    if (d.tav) return (presa = d.tav), avanti();
    if ("ok" in d) return casa();
    if ("usa" in d) return scrivi({ sb: leggi().sb === presa ? "" : presa }), usa(), avanti();
    if ("tieni" in d) {
      scrivi({ st: { ...vinte(), [attesa()]: +presa.slice(8) }, sb: presa });
      usa();
      X.fai("vinta");
      el.classList.add("preso");
      setTimeout(() => el && casa(), piano.matches ? 0 : 1100);
    }
  };
  const prepara = l => X.skater(l, MESI[vero(mese())].q).catch(() => 0);
  /* X = {casa: dove si attacca, R, LU, POSTI, SKILLN, chi(), l(), nome(l), scegli(l), skater(l), fai(suono), corsa(l, q, {n, seme, esito, poi}), livelli()} */
  const apri = x => {
    X = x;
    if (el) giu();
    el = document.createElement("div");
    el.className = "skst";
    el.addEventListener("click", clicca);
    /* niente di quello che si tocca qui arriva alla corsa sotto */
    for (const k of ["pointerdown", "pointermove", "touchstart"]) el.addEventListener(k, e => e.stopPropagation(), { passive: true });
    X.casa.append(el);
    addEventListener("resize", ridim);
    T0 = performance.now();
    const n = nuova;
    nuova = 0;
    X.chi().forEach(prepara);
    usa();
    if (n && !piano.matches) {
      /* appena vinta: la rampa è ancora rosa, lui sale, e poi si accende la prossima */
      el.className = "skst sale";
      scena("");
      accendi(n - 1, n);
      sal = { g: n, poi: () => el && (X.fai("bene"), casa()) };
    } else casa();
    giro = requestAnimationFrame(gira);
  };
  window.DRPSKST = { apri, chiudi: giu, usa, aperta: () => !!el, stato: () => ({ ...se(), st: vinte(), sb: leggi().sb || "", ora }), DATE, MESI, seme };
})();
