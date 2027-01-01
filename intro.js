/* Intro d'apertura (Luca, 1 gen 2027: "dobbiamo rifare l'intro in base alla qualità di immagine che abbiamo sul gioco"). Sul palco del gioco cadono due gocce, verde e arancio;
   la vernice diventa un vortice e loro due, piccolissimi, ci surfano sopra; dal lago esce il logo, loro due si affacciano dai lati, sorridono e rientrano.
   Dalla goccia del punto esclamativo si apre la Home.
   È un film muto (intro/tel.mp4 in piedi, intro/pc.mp4 sdraiato). Se non arriva in tempo: il logo semplice, che si apre allo stesso modo.
   Parte solo all'apertura dalla Home, una volta per apertura. Intanto sotto l'app si carica: il logo resta finché la Home è pronta (al massimo 6 secondi). Un tocco la salta. */
(() => {
  "use strict";
  const D = document;
  try {
    if ((location.hash && location.hash !== "#home") || sessionStorage.getItem("jerks-in") || !Element.prototype.animate) return;
    sessionStorage.setItem("jerks-in", "1");
  } catch (_) {
    return;
  }
  const o = D.createElement("div");
  o.id = "in";
  o.setAttribute("aria-hidden", "true");
  o.innerHTML = `<div class="n-s"><i class="n-b"></i><i class="n-l"></i><svg viewBox="0 0 443 107"><g><path d="M10.8 100V-0.3H69.1Q87.8 -0.3 101.3 5.5Q114.9 11.4 122.2 22.6Q129.4 33.8 129.4 49.9Q129.4 65.9 122.2 77.1Q114.9 88.3 101.3 94.2Q87.8 100 69.1 100ZM46.8 75.1H66.9Q72.9 75.1 77.6 73.3Q82.2 71.6 85.6 68.4Q88.9 65.3 90.7 61Q92.4 56.7 92.4 51.5V48Q92.4 42.7 90.7 38.5Q88.9 34.3 85.6 31.1Q82.2 28 77.6 26.3Q72.9 24.6 66.9 24.6H46.8Z"/></g><g><path d="M141.4 100V-0.3H228.3Q239.5 -0.3 247 4.4Q254.5 9 258.3 16.6Q262.1 24.2 262.1 32.9Q262.1 43 257.6 50.8Q253.2 58.6 244.6 63.3L264.4 100H223.8L208.6 68.7H177.4V100ZM177.4 43.7H215.6Q219.7 43.7 222.4 41.2Q225.2 38.6 225.2 34.1Q225.2 31 223.9 28.9Q222.6 26.8 220.5 25.7Q218.4 24.6 215.6 24.6H177.4Z"/></g><g><path d="M273.5 100V-0.3H354.1Q364 -0.3 371.6 4.2Q379.1 8.6 383.4 16.5Q387.6 24.5 387.6 34.8Q387.6 45.5 383.3 53.5Q379 61.5 371.4 65.9Q363.8 70.3 354.1 70.3H309.5V100ZM309.5 45.3H344Q349.6 45.3 352.3 42.7Q354.9 40.1 354.9 35Q354.9 31.5 353.7 29.2Q352.5 27 350.1 25.8Q347.7 24.6 344 24.6H309.5Z"/></g><g><path transform="translate(400 0) scale(2.65)" d="M2.6 0h10.800l-2.100 21.500h-6.600z"/></g><g><path transform="translate(396.400 59.100) scale(2.067)" d="M12 1.800c3.600 4.600 7.400 8.600 7.400 13a7.400 7.400 0 0 1-14.800 0c0-4.400 3.800-8.400 7.400-13zM10 11.200v6.400l5.200-3.200z"/></g><g class="n-t"><path transform="translate(96.4 128) scale(.062)" d="M42 400V57H204Q262 57 304 76Q345 95 367 133Q390 171 390 228Q390 285 367 324Q345 362 304 381Q262 400 204 400ZM122 335H202Q226 335 245 329Q265 322 278 310Q292 297 300 278Q307 260 307 235V222Q307 197 300 178Q292 159 278 147Q265 134 245 128Q226 121 202 121H122ZM449 400V137H509L515 180H519Q524 166 534 155Q543 144 557 137Q571 130 588 130Q597 130 605 132Q613 133 619 136V200H589Q572 200 559 205Q547 210 539 220Q531 230 527 243Q523 256 523 272V400ZM795 406Q748 406 714 391Q681 376 663 345Q645 314 645 268Q645 221 663 191Q681 161 714 146Q748 131 795 131Q842 131 876 146Q909 161 927 191Q945 221 945 268Q945 314 927 345Q909 376 876 391Q842 406 795 406ZM795 351Q820 351 836 342Q853 333 861 316Q869 298 869 274V263Q869 238 861 221Q853 204 836 195Q820 186 795 186Q770 186 754 195Q737 204 729 221Q721 238 721 263V274Q721 298 729 316Q737 333 754 342Q770 351 795 351ZM999 492V137H1059L1065 175H1069Q1085 151 1109 141Q1132 131 1161 131Q1197 131 1224 145Q1251 160 1266 191Q1281 221 1281 268Q1281 315 1266 346Q1251 376 1225 391Q1199 406 1164 406Q1146 406 1129 402Q1113 398 1099 390Q1086 382 1076 369H1073V492ZM1140 346Q1162 346 1177 338Q1192 329 1199 313Q1206 297 1206 273V264Q1206 240 1199 223Q1192 207 1177 199Q1162 190 1139 190Q1117 190 1102 199Q1087 208 1080 225Q1072 242 1072 265V271Q1072 289 1077 303Q1081 317 1089 326Q1098 336 1110 341Q1123 346 1140 346ZM1559 406Q1531 406 1514 398Q1496 389 1488 372Q1480 355 1480 330V192H1438V137H1482L1497 60H1554V137H1613V192H1554V319Q1554 335 1560 343Q1566 351 1584 351H1613V398Q1607 400 1597 402Q1587 404 1577 405Q1567 406 1559 406ZM1664 400V38H1737V169H1741Q1752 156 1766 147Q1781 139 1797 135Q1814 131 1832 131Q1864 131 1886 141Q1908 152 1920 174Q1931 196 1931 231V400H1857V243Q1857 229 1854 219Q1850 209 1843 203Q1836 196 1826 193Q1816 191 1804 191Q1786 191 1770 199Q1755 207 1746 221Q1737 235 1737 253V400ZM2134 406Q2087 406 2053 391Q2019 377 2002 346Q1984 316 1984 268Q1984 222 2001 191Q2019 161 2052 146Q2085 131 2132 131Q2178 131 2210 145Q2242 160 2259 190Q2275 219 2275 265V285H2060Q2061 308 2069 323Q2078 338 2094 345Q2111 353 2135 353Q2147 353 2158 350Q2170 347 2179 341Q2188 336 2194 327Q2200 319 2201 308H2274Q2274 331 2264 349Q2255 367 2236 380Q2217 393 2192 399Q2166 406 2134 406ZM2060 239H2198Q2198 225 2193 215Q2188 204 2180 198Q2171 191 2159 187Q2147 184 2133 184Q2112 184 2096 190Q2080 197 2072 209Q2063 221 2060 239ZM2456 400V137H2516L2521 177H2525Q2536 161 2551 151Q2566 141 2583 136Q2601 131 2619 131Q2649 131 2671 142Q2692 153 2703 177H2707Q2718 161 2733 151Q2748 141 2766 136Q2783 131 2802 131Q2832 131 2853 141Q2874 151 2886 173Q2897 195 2897 230V400H2823V242Q2823 228 2820 218Q2816 208 2810 202Q2804 196 2795 193Q2786 191 2775 191Q2758 191 2744 199Q2730 207 2721 221Q2713 235 2713 253V400H2640V242Q2640 228 2636 218Q2633 208 2626 202Q2620 196 2611 193Q2602 191 2591 191Q2574 191 2560 199Q2546 207 2538 221Q2529 235 2529 253V400ZM3059 406Q3011 406 2985 382Q2959 358 2959 306V137H3033V294Q3033 308 3037 318Q3040 328 3047 334Q3054 340 3064 343Q3074 346 3086 346Q3105 346 3120 338Q3135 330 3144 316Q3153 301 3153 283V137H3227V400H3167L3161 360H3157Q3146 376 3130 386Q3115 396 3097 401Q3078 406 3059 406ZM3414 406Q3385 406 3361 401Q3336 395 3318 385Q3300 375 3289 360Q3279 344 3279 325Q3279 322 3279 320Q3280 318 3280 317H3353Q3353 318 3353 319Q3353 320 3353 321Q3353 333 3362 341Q3371 348 3385 351Q3399 355 3415 355Q3429 355 3443 353Q3457 350 3467 345Q3476 339 3476 328Q3476 316 3465 310Q3453 304 3434 301Q3415 297 3390 293Q3370 289 3352 283Q3333 278 3318 269Q3304 261 3295 247Q3287 233 3287 212Q3287 191 3297 175Q3306 160 3324 150Q3341 140 3365 135Q3389 131 3417 131Q3443 131 3466 135Q3488 140 3505 149Q3522 159 3532 173Q3542 187 3542 204Q3542 207 3541 209Q3541 212 3541 213H3468V210Q3468 201 3461 195Q3454 188 3442 185Q3431 182 3416 182Q3408 182 3398 183Q3388 184 3380 187Q3371 189 3366 194Q3360 198 3360 205Q3360 214 3370 220Q3379 225 3395 228Q3411 231 3430 234Q3452 238 3473 243Q3494 248 3511 256Q3529 264 3539 279Q3549 294 3549 319Q3549 343 3539 360Q3530 377 3511 387Q3493 397 3469 402Q3444 406 3414 406ZM3602 97V38H3675V97ZM3602 400V137H3675V400ZM3877 406Q3830 406 3797 391Q3764 376 3747 345Q3730 315 3730 268Q3730 221 3747 191Q3765 161 3797 146Q3830 131 3877 131Q3906 131 3931 137Q3956 144 3975 157Q3994 171 4004 191Q4014 211 4014 238H3940Q3940 221 3932 209Q3924 198 3910 192Q3895 186 3876 186Q3853 186 3837 195Q3821 204 3813 221Q3806 238 3806 263V274Q3806 298 3814 316Q3822 333 3838 342Q3854 351 3879 351Q3898 351 3912 345Q3926 338 3935 326Q3943 314 3943 298H4014Q4014 325 4004 345Q3994 365 3975 379Q3957 392 3932 399Q3906 406 3877 406Z"/></g></svg></div><img class="n-a" alt="" src="intro/anello.webp?v=1">`;
  D.body.appendChild(o);
  const q = s => o.querySelector(s),
    Q = s => [...o.querySelectorAll(s)],
    nf = D.createElement("style");
  nf.textContent = "body{overflow:hidden!important}";
  D.head.appendChild(nf);
  /* Finché il film non si muove la Home si costruisce senza farsi disegnare: su Safari disegnarla teneva fermo il telefono due secondi e il film non faceva in tempo a partire.
     Torna appena il film parte, o con il logo semplice: l'uscita è più avanti in tutti e due i casi. */
  const sh = D.createElement("style");
  sh.textContent = "main,#mtl,#citta,.aura{display:none!important}";
  D.head.appendChild(sh);
  let dati = false,
    guarda = null;
  const mostra = () => {
    if (!sh.isConnected) return;
    sh.remove();
    /* chi si era misurato a Home nascosta si rimisura */
    requestAnimationFrame(() => dispatchEvent(new Event("resize")));
    if (guarda) setTimeout(guarda, 0);
    guarda = null;
  };
  let fatto = false,
    pronta = false,
    L = 0,
    film = null,
    W = innerWidth,
    HH = innerHeight;
  const T = [],
    dopo = (f, ms) => T.push(setTimeout(f, ms)),
    calmo = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const an = (e, k, da, dura, ea) => e.animate(k, { delay: da, duration: dura, easing: ea || "linear", fill: "both" });
  const togli = () => {
    T.forEach(clearTimeout);
    removeEventListener("pagehide", mai);
    removeEventListener("keydown", salta);
    if (film) film.via();
    fatto = "via";
    o.remove();
    nf.remove();
    mostra();
  };
  /* se la pagina si ricarica da sola per una versione nuova, l'intro riparte da capo */
  const mai = () => {
    try {
      sessionStorage.removeItem("jerks-in");
    } catch (_) {}
  };
  addEventListener("pagehide", mai);
  const salta = () => {
    if (fatto === "via") return;
    fatto = "via";
    mostra();
    o.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, fill: "forwards" });
    setTimeout(togli, 230);
  };
  o.addEventListener("click", salta);
  addEventListener("keydown", salta);

  /* ---- il film. Girato in 3D nella città di casse sotto la pioggia, la stessa della Home: muto, quattro secondi. Lo apre la parte del telefono fatta per i video:
     il caricamento della Home non lo fa scattare e non serve la scheda grafica.
     Si scarica a bassa precedenza e solo se fa in tempo: sennò parte il logo semplice. Intanto si vede la goccia appesa, che è il suo primo fotogramma.
     Tempi in secondi: SCRITTA arriva "Drop the music", ATTESA si sta fermi se la Home non è pronta, ESCE si apre la goccia. */
  const SCRITTA = 2.8,
    ATTESA = 3.48,
    ESCE = 3.56,
    /* per formato: cartella, larghezza e altezza del film, dov'è la goccia del punto esclamativo, dov'è e quanto è larga la scritta */
    FILM = {
      tel: { l: 900, a: 1950, gx: 824, gy: 1358, tx: 450, ty: 1570, tl: 437 },
      pc: { l: 1600, a: 900, gx: 1095, gy: 632, tx: 800, ty: 772, tl: 312 }
    },
    /* impronte dei file (prime 8 cifre dello sha256): con queste sw.js li tiene sul telefono e non li riscarica. Le scrive chi rifà il film */
    IMPR = {
      "tel.mp4": "8f5b4d0a",
      "tel-inizio.webp": "eb29e206",
      "tel-fine.webp": "339ab98f",
      "pc.mp4": "0d4895f8",
      "pc-inizio.webp": "60807a72",
      "pc-fine.webp": "ab5c22d7"
    };
  const accendi = () => {
    const nome = W > HH ? "pc" : "tel",
      F = FILM[nome],
      url = x => new URL(`intro/${nome}${x}?v=${IMPR[nome + x] || 1}`, D.baseURI).href,
      v = D.createElement("video"),
      st = new AbortController(),
      t0 = performance.now();
    let bl = "",
      parte = false,
      chiuso = false,
      scritta = false,
      fermo = 0;
    v.muted = v.playsInline = v.disableRemotePlayback = true;
    v.setAttribute("muted", "");
    v.setAttribute("playsinline", "");
    v.preload = "auto";
    v.className = "n-v";
    v.style.backgroundImage = `url("${url("-inizio.webp")}")`;
    q("svg").before(v);
    o.classList.add("film");
    /* il film riempie lo schermo tagliando i bordi: qui si ritrova dove sono finiti i suoi punti */
    const misura = () => {
      W = innerWidth;
      HH = innerHeight;
      const k = Math.max(W / F.l, HH / F.a),
        p = (x, y) => [W / 2 + (x - F.l / 2) * k, HH / 2 + (y - F.a / 2) * k],
        [x, y] = p(F.tx, F.ty),
        g = Q("svg g")[5],
        s = q("svg");
      /* nel disegno la scritta è larga 250 su 443 e sta a 143,7 dall'alto */
      const l = (F.tl * k * 443) / 250;
      s.style.cssText = `width:${l}px;height:${l * 0.2412}px;left:${x}px;top:${y - (l * (143.7 - 53.5)) / 443}px;margin:${-l * 0.1206}px 0 0 ${-l / 2}px`;
      g.style.visibility = "visible";
      return p(F.gx, F.gy);
    };
    misura();
    addEventListener("resize", misura);
    const via = () => {
      chiuso = true;
      st.abort();
      removeEventListener("resize", misura);
      v.pause();
      v.removeAttribute("src");
      if (bl) URL.revokeObjectURL(bl);
      film = null;
    };
    film = { via };
    /* niente film: il logo semplice sul fondo scuro */
    const no = x => {
      if (chiuso || fatto) return;
      console.info("intro semplice:", x);
      /* la prossima volta ci sarà: si scarica con calma, a Home già usata */
      if (!bl && !(navigator.connection && navigator.connection.saveData))
        setTimeout(() => fetch(url(".mp4"), { priority: "low" }).catch(() => {}), 12000);
      via();
      v.remove();
      o.classList.remove("film");
      q("svg").style.cssText = "";
      Q("svg g")[5].style.visibility = "";
      fine(logo(0));
    };
    const appare = () => {
      scritta = true;
      an(
        Q("svg g")[5],
        [
          { opacity: 0, transform: "translateY(9px)" },
          { opacity: 1, transform: "none" }
        ],
        0,
        380,
        "cubic-bezier(.2,.8,.2,1)"
      );
    };
    const passa = () => {
      if (chiuso || fatto) return;
      const t = v.currentTime;
      if (!scritta && t >= SCRITTA) appare();
      /* la Home non è pronta: loro due restano lì a sorridere, e l'inquadratura si avvicina piano */
      if (!fermo && t >= ATTESA && !aperta()) {
        fermo = 1;
        v.pause();
        v.animate([{ transform: "none" }, { transform: "scale(1.035)" }], { duration: 6000, easing: "ease-out", fill: "forwards" });
      }
      if (fermo && aperta()) {
        v.play().catch(() => {});
        return apri(misura());
      }
      if (!fermo && (t >= ESCE || v.ended)) return apri(misura());
      requestAnimationFrame(passa);
    };
    /* il telefono non fa partire i video da soli (iPhone in risparmio energetico): si vede la scena finale, ferma */
    const ferma = () => {
      mostra();
      const i = new Image();
      i.onload = () => {
        if (chiuso || fatto) return;
        v.style.backgroundImage = `url("${i.src}")`;
        v.removeAttribute("src");
        v.load();
        an(v, [{ opacity: 0 }, { opacity: 1 }], 0, 260);
        appare();
        const g = () => {
          if (chiuso || fatto) return;
          if (aperta()) return apri(misura());
          dopo(g, 80);
        };
        dopo(g, 1100);
      };
      i.onerror = () => no("scena ferma");
      i.src = url("-fine.webp");
    };
    /* Safari a volte è già partito e la risposta di play() arriva un secondo dopo: vale il primo segnale */
    const vai = () => {
      if (parte || chiuso) return;
      parte = true;
      requestAnimationFrame(passa);
      /* un attimo dopo il primo fotogramma, così lo scatto non si vede */
      dopo(mostra, 120);
    };
    (async () => {
      const r = await fetch(url(".mp4"), { signal: st.signal, priority: "low" });
      if (!r.ok) throw r.status;
      const tot = +r.headers.get("content-length") || 9e5,
        pz = [],
        le = r.body.getReader();
      let n = 0;
      for (;;) {
        const { done, value } = await le.read();
        if (done) break;
        pz.push(value);
        n += value.length;
        /* a questa velocità non arriva in tempo: si lascia la linea alla Home */
        const ms = performance.now() - t0;
        if (ms > 800 && ms * (tot / n) > 3400) throw "rete lenta";
      }
      if (chiuso) return;
      bl = URL.createObjectURL(new Blob(pz, { type: r.headers.get("content-type") || "video/mp4" }));
      v.src = bl;
      /* Safari a volte rifiuta il film al primo colpo mentre la Home si carica: un secondo tentativo, poi il logo */
      let rifiuti = 0;
      v.addEventListener("error", () => {
        if (parte || chiuso) return;
        if (rifiuti++) return no("video");
        v.src = bl;
        v.play().catch(() => {});
      });
      v.addEventListener("playing", vai);
      await v.play().then(vai, e => {
        if (chiuso || parte) return;
        if (e && e.name === "NotAllowedError") {
          parte = true;
          return ferma();
        }
        /* gli altri rifiuti li decide l'evento "error" qui sopra, o l'orologio */
      });
    })().catch(no);
    /* si aspetta che il film arrivi finché la Home non c'è, e che parta: mai oltre 2,6 secondi */
    dopo(function f() {
      if (v.currentTime > 0) vai();
      if (parte || chiuso) return;
      const ms = performance.now() - t0;
      if (ms > 2600 || (dati && !bl && ms > 1500)) return no("tardi");
      dopo(f, 80);
    }, 300);
  };

  /* ---- riserva: il logo semplice, che sboccia dal centro */
  const logo = B => {
    mostra();
    const G = Q("svg g"),
      k = q("svg").getBoundingClientRect().width / 443;
    an(q(".n-l"), [{ opacity: 0 }, { opacity: 1 }], 0, 400);
    const M = "cubic-bezier(.2,1.400,.35,1)";
    [0, 1, 2].forEach(i =>
      an(
        G[i],
        [
          { opacity: 0, transform: "scale(.05)" },
          { opacity: 1, offset: 0.12 },
          { opacity: 1, transform: "none" }
        ],
        B + [60, 0, 60][i],
        620,
        M
      )
    );
    an(
      G[3],
      [
        { opacity: 0, transform: "scale(.05)" },
        { opacity: 1, offset: 0.12 },
        { opacity: 1, transform: "none" }
      ],
      B + 110,
      620,
      M
    );
    /* la goccia del punto esclamativo sboccia per ultima */
    an(
      G[4],
      [
        { opacity: 0, transform: "scale(0)" },
        { opacity: 1, offset: 0.1 },
        { opacity: 1, transform: "none" }
      ],
      B + 470,
      440,
      "cubic-bezier(.3,2,.4,1)"
    );
    an(
      G[5],
      [
        { opacity: 0, transform: `translateY(${9 * k}px)` },
        { opacity: 1, transform: "none" }
      ],
      B + 640,
      420,
      "cubic-bezier(.2,.8,.2,1)"
    );
    return B + 1240;
  };
  /* ---- uscita: una goccia si apre sulla Home, con l'anello di vernice in 3D. Dal film parte dalla goccia del punto esclamativo (da), dal logo semplice dal centro */
  const buca = (k, x, y) => {
    const p = (a, b) => (x + a * k).toFixed(1) + " " + (y + b * k).toFixed(1),
      c = 4.087;
    return `path(evenodd,"M-9 -9H${W + 9}V${HH + 9}H-9ZM${p(0, -13)}C${p(3.6, -8.4)} ${p(7.4, -4.4)} ${p(7.4, 0)}C${p(7.4, c)} ${p(c, 7.4)} ${p(0, 7.4)}C${p(-c, 7.4)} ${p(-7.4, c)} ${p(-7.4, 0)}C${p(-7.4, -4.4)} ${p(-3.6, -8.4)} ${p(0, -13)}Z")`;
  };
  const aperta = () => pronta || performance.now() - L > 6000;
  const apri = da => {
    if (fatto) return;
    fatto = true;
    W = innerWidth;
    HH = innerHeight;
    o.style.cursor = "";
    const G = Q("svg g"),
      k = q("svg").getBoundingClientRect().width / 443,
      E = "cubic-bezier(.55,-.25,.9,.5)";
    if (calmo || !CSS.supports("clip-path", buca(1, 9, 9))) {
      fatto = false;
      return salta();
    }
    an(G[5], [{ opacity: 1 }, { opacity: 0 }], 0, 140);
    if (!da) {
      [0, 0, 0, 0, 199.7].forEach((x, i) =>
        an(
          G[i],
          [
            { opacity: 1, transform: "none" },
            { opacity: 1, offset: 0.85 },
            { opacity: 0, transform: i > 3 ? `translate(${-x * k}px,${-36 * k}px) scale(.04)` : "scale(.04)" }
          ],
          [20, 0, 20, 0, 0][i],
          330,
          E
        )
      );
      an(q(".n-l"), [{ opacity: 1 }, { opacity: 0 }], 150, 380);
    }
    /* K = quanto è grande il buco quando copre tutto lo schermo; l'anello è largo 21 volte K (il suo bordo di dentro copre quello del buco) e sta 2,63 K più in alto del centro del cerchio */
    const K = (Math.hypot(W, HH) / 2 / 7.4) * 1.08,
      [x, y] = da || [W / 2, HH / 2],
      N = [
        [da ? 1 : 0.01, x, y],
        [Math.min(W, HH) / (da ? 105 : 62), x + (W / 2 - x) * 0.1, y + (HH / 2 - y) * 0.06],
        [K, W / 2, HH / 2]
      ],
      T3 = f =>
        N.map((n, i) => ({
          ...f(...n),
          ...[{ easing: "cubic-bezier(.3,.8,.4,1)" }, { offset: 0.36, easing: "cubic-bezier(.7,0,.6,1)" }, {}][i]
        })),
      t = da ? 0 : 340,
      a = q(".n-a"),
      la = a.offsetWidth;
    a.style.visibility = "visible";
    an(
      a,
      T3((k, x, y) => ({ transform: `translate(${x}px,${y - 2.63 * k}px) scale(${(21 * k) / la})` })),
      t,
      760
    );
    an(
      q(".n-s"),
      T3((k, x, y) => ({ clipPath: buca(k, x, y) })),
      t,
      760
    );
    o.style.pointerEvents = "none";
    dopo(togli, t + 780);
  };
  /* quando la Home ha i dati si caricano subito anche le immagini delle prime due schermate */
  addEventListener(
    "jerks-dati",
    () => {
      dati = true;
      /* le foto si contano solo quando la Home si vede, sennò sembrano tutte arrivate */
      guarda = () => {
        const I = [...D.querySelectorAll("main img[loading=lazy]")].filter(i => {
          const r = i.getBoundingClientRect();
          return r.width && r.top < HH * 2.2 && r.left < W * 1.5;
        });
        I.forEach(i => {
          i.loading = "eager";
        });
        const p = I.filter(i => i.getBoundingClientRect().top < HH).map(i =>
          i.complete
            ? 0
            : new Promise(k => {
                i.addEventListener("load", k, { once: true });
                i.addEventListener("error", k, { once: true });
              })
        );
        Promise.all(p).then(() => {
          pronta = true;
        });
      };
      if (!sh.isConnected) setTimeout(guarda, 0);
    },
    { once: true }
  );
  const fine = ms => {
    dopo(function f() {
      if (aperta()) return apri();
      dopo(f, 80);
    }, ms);
  };
  L = performance.now();
  if (calmo) {
    mostra();
    Q("svg g").forEach(g => an(g, [{ opacity: 0 }, { opacity: 1 }], 0, 300));
    return fine(1100);
  }
  accendi();
  /* dispositivo troppo lento: non si tiene nessuno fuori dalla porta */
  dopo(() => fatto || salta(), 9000);
})();
