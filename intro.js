/* Parte solo all'apertura dalla Home, una volta per apertura. Intanto sotto l'app si carica: il logo resta finché la Home è pronta (al massimo 6 secondi). Un tocco la salta. */
(() => {
  "use strict";
  const D = document,
    H = D.documentElement;
  try {
    if ((location.hash && location.hash !== "#home") || sessionStorage.getItem("jerks-in") || !Element.prototype.animate) return;
    sessionStorage.setItem("jerks-in", "1");
  } catch (_) {
    return;
  }
  const o = D.createElement("div");
  o.id = "in";
  o.setAttribute("aria-hidden", "true");
  o.innerHTML = `<i class="n-r"></i><i class="n-b"></i><i class="n-l"></i><i class="n-c"><i class="n-d"><i class="n-f"><b></b></i></i><i class="n-o"></i></i><i class="n-a"></i>${'<i class="n-s"></i>'.repeat(10)}<svg viewBox="0 0 443 107"><g><path d="M10.8 100V-0.3H69.1Q87.8 -0.3 101.3 5.5Q114.9 11.4 122.2 22.6Q129.4 33.8 129.4 49.9Q129.4 65.9 122.2 77.1Q114.9 88.3 101.3 94.2Q87.8 100 69.1 100ZM46.8 75.1H66.9Q72.9 75.1 77.6 73.3Q82.2 71.6 85.6 68.4Q88.9 65.3 90.7 61Q92.4 56.7 92.4 51.5V48Q92.4 42.7 90.7 38.5Q88.9 34.3 85.6 31.1Q82.2 28 77.6 26.3Q72.9 24.6 66.9 24.6H46.8Z"/></g><g><path d="M141.4 100V-0.3H228.3Q239.5 -0.3 247 4.4Q254.5 9 258.3 16.6Q262.1 24.2 262.1 32.9Q262.1 43 257.6 50.8Q253.2 58.6 244.6 63.3L264.4 100H223.8L208.6 68.7H177.4V100ZM177.4 43.7H215.6Q219.7 43.7 222.4 41.2Q225.2 38.6 225.2 34.1Q225.2 31 223.9 28.9Q222.6 26.8 220.5 25.7Q218.4 24.6 215.6 24.6H177.4Z"/></g><g><path d="M273.5 100V-0.3H354.1Q364 -0.3 371.6 4.2Q379.1 8.6 383.4 16.5Q387.6 24.5 387.6 34.8Q387.6 45.5 383.3 53.5Q379 61.5 371.4 65.9Q363.8 70.3 354.1 70.3H309.5V100ZM309.5 45.3H344Q349.6 45.3 352.3 42.7Q354.9 40.1 354.9 35Q354.9 31.5 353.7 29.2Q352.5 27 350.1 25.8Q347.7 24.6 344 24.6H309.5Z"/></g><g><path transform="translate(400 0) scale(2.65)" d="M2.6 0h10.800l-2.100 21.500h-6.600z"/></g><g><path transform="translate(396.400 59.100) scale(2.067)" d="M12 1.800c3.600 4.600 7.400 8.600 7.400 13a7.400 7.400 0 0 1-14.800 0c0-4.400 3.800-8.400 7.400-13zM10 11.200v6.400l5.200-3.200z"/></g><g class="n-t"><path transform="translate(69.8 128) scale(.062)" d="M211 406Q155 406 117 389Q79 371 59 338Q40 304 40 256V57H120V253Q120 296 144 319Q168 341 211 341Q255 341 279 319Q303 296 303 253V57H384V256Q384 304 364 338Q344 371 306 389Q268 406 211 406ZM457 400V137H517L522 177H526Q538 161 553 151Q569 141 587 136Q605 131 625 131Q657 131 679 141Q701 152 713 174Q724 196 724 231V400H650V243Q650 229 647 219Q643 209 636 203Q629 196 619 193Q609 191 597 191Q579 191 563 199Q548 207 539 221Q530 235 530 253V400ZM999 406Q981 406 963 403Q946 399 931 391Q917 383 909 368Q901 353 901 330Q901 301 915 283Q930 265 956 255Q983 246 1020 243Q1057 240 1100 240V225Q1100 211 1094 202Q1089 193 1076 189Q1064 184 1042 184Q1024 184 1011 187Q998 191 992 197Q985 203 985 211V216H912Q911 214 911 212Q911 210 911 207Q911 184 927 167Q943 150 972 140Q1002 131 1045 131Q1087 131 1115 140Q1144 149 1159 168Q1174 187 1174 217V332Q1174 341 1179 346Q1183 351 1191 351H1212V397Q1206 400 1194 403Q1182 406 1166 406Q1148 406 1135 401Q1123 396 1116 388Q1110 379 1107 368H1103Q1092 380 1076 388Q1061 397 1042 401Q1022 406 999 406ZM1021 352Q1035 352 1049 348Q1063 345 1075 338Q1086 331 1093 321Q1100 311 1100 298V284Q1060 284 1032 288Q1004 292 989 300Q975 309 975 325Q975 335 981 341Q987 347 998 349Q1008 352 1021 352ZM1247 400V137H1307L1312 177H1316Q1328 161 1343 151Q1359 141 1377 136Q1395 131 1415 131Q1447 131 1469 141Q1491 152 1503 174Q1514 196 1514 231V400H1440V243Q1440 229 1437 219Q1433 209 1426 203Q1419 196 1409 193Q1399 191 1387 191Q1369 191 1353 199Q1338 207 1329 221Q1320 235 1320 253V400ZM1579 400V137H1639L1644 177H1648Q1660 161 1675 151Q1691 141 1709 136Q1727 131 1747 131Q1779 131 1801 141Q1823 152 1835 174Q1846 196 1846 231V400H1772V243Q1772 229 1769 219Q1765 209 1758 203Q1751 196 1741 193Q1731 191 1719 191Q1701 191 1685 199Q1670 207 1661 221Q1652 235 1652 253V400ZM2048 406Q2001 406 1968 391Q1934 376 1916 345Q1899 314 1899 268Q1899 221 1916 191Q1934 161 1968 146Q2001 131 2048 131Q2096 131 2129 146Q2163 161 2180 191Q2198 221 2198 268Q2198 314 2180 345Q2163 376 2129 391Q2096 406 2048 406ZM2048 351Q2073 351 2090 342Q2106 333 2114 316Q2122 298 2122 274V263Q2122 238 2114 221Q2106 204 2090 195Q2073 186 2048 186Q2024 186 2007 195Q1991 204 1983 221Q1975 238 1975 263V274Q1975 298 1983 316Q1991 333 2007 342Q2024 351 2048 351ZM2487 406Q2451 406 2424 391Q2397 376 2382 346Q2367 315 2367 268Q2367 221 2382 191Q2397 160 2423 145Q2450 131 2484 131Q2503 131 2519 135Q2536 139 2549 147Q2562 155 2572 167H2575V38H2649V400H2589L2583 362H2579Q2563 385 2540 396Q2516 406 2487 406ZM2509 346Q2531 346 2546 337Q2561 329 2568 312Q2576 295 2576 272V266Q2576 248 2571 234Q2567 220 2559 210Q2550 201 2538 195Q2525 190 2508 190Q2486 190 2471 199Q2456 207 2449 223Q2442 240 2442 264V273Q2442 297 2449 313Q2456 330 2471 338Q2486 346 2509 346ZM2715 97V38H2789V97ZM2715 400V137H2789V400ZM2981 400V137H3041L3047 177H3051Q3062 161 3077 151Q3091 141 3109 136Q3126 131 3144 131Q3175 131 3196 142Q3218 153 3228 177H3232Q3244 161 3259 151Q3273 141 3291 136Q3309 131 3327 131Q3358 131 3379 141Q3400 151 3411 173Q3422 195 3422 230V400H3349V242Q3349 228 3345 218Q3342 208 3335 202Q3329 196 3320 193Q3311 191 3300 191Q3283 191 3269 199Q3255 207 3247 221Q3239 235 3239 253V400H3165V242Q3165 228 3162 218Q3158 208 3152 202Q3146 196 3137 193Q3128 191 3116 191Q3100 191 3085 199Q3071 207 3063 221Q3055 235 3055 253V400ZM3584 406Q3537 406 3511 382Q3485 358 3485 306V137H3559V294Q3559 308 3562 318Q3566 328 3573 334Q3580 340 3590 343Q3600 346 3612 346Q3630 346 3645 338Q3660 330 3670 316Q3679 301 3679 283V137H3752V400H3692L3687 360H3683Q3672 376 3656 386Q3640 396 3622 401Q3604 406 3584 406ZM3939 406Q3911 406 3886 401Q3862 395 3844 385Q3825 375 3815 360Q3805 344 3805 325Q3805 322 3805 320Q3805 318 3805 317H3879Q3879 318 3879 319Q3878 320 3878 321Q3879 333 3887 341Q3896 348 3910 351Q3924 355 3940 355Q3955 355 3969 353Q3983 350 3992 345Q4001 339 4001 328Q4001 316 3990 310Q3979 304 3959 301Q3940 297 3916 293Q3896 289 3877 283Q3859 278 3844 269Q3829 261 3821 247Q3812 233 3812 212Q3812 191 3822 175Q3832 160 3849 150Q3867 140 3891 135Q3915 131 3943 131Q3969 131 3991 135Q4014 140 4031 149Q4048 159 4057 173Q4067 187 4067 204Q4067 207 4067 209Q4067 212 4067 213H3994V210Q3994 201 3987 195Q3980 188 3968 185Q3956 182 3941 182Q3933 182 3924 183Q3914 184 3905 187Q3897 189 3891 194Q3886 198 3886 205Q3886 214 3895 220Q3905 225 3921 228Q3937 231 3956 234Q3977 238 3998 243Q4020 248 4037 256Q4054 264 4064 279Q4075 294 4075 319Q4075 343 4065 360Q4055 377 4037 387Q4019 397 3994 402Q3969 406 3939 406ZM4127 97V38H4201V97ZM4127 400V137H4201V400ZM4402 406Q4355 406 4323 391Q4290 376 4273 345Q4255 315 4255 268Q4255 221 4273 191Q4290 161 4323 146Q4356 131 4402 131Q4432 131 4457 137Q4482 144 4501 157Q4519 171 4529 191Q4540 211 4540 238H4465Q4465 221 4457 209Q4449 198 4435 192Q4421 186 4402 186Q4378 186 4363 195Q4347 204 4339 221Q4331 238 4331 263V274Q4331 298 4339 316Q4347 333 4363 342Q4380 351 4404 351Q4423 351 4438 345Q4452 338 4460 326Q4469 314 4469 298H4540Q4540 325 4529 345Q4519 365 4501 379Q4482 392 4457 399Q4432 406 4402 406ZM4679 406Q4661 406 4643 403Q4626 399 4611 391Q4597 383 4589 368Q4581 353 4581 330Q4581 301 4595 283Q4610 265 4636 255Q4663 246 4700 243Q4737 240 4780 240V225Q4780 211 4774 202Q4769 193 4756 189Q4744 184 4722 184Q4704 184 4691 187Q4678 191 4672 197Q4665 203 4665 211V216H4592Q4591 214 4591 212Q4591 210 4591 207Q4591 184 4607 167Q4623 150 4652 140Q4682 131 4725 131Q4767 131 4795 140Q4824 149 4839 168Q4854 187 4854 217V332Q4854 341 4859 346Q4863 351 4871 351H4892V397Q4886 400 4874 403Q4862 406 4846 406Q4828 406 4815 401Q4803 396 4796 388Q4790 379 4787 368H4783Q4772 380 4756 388Q4741 397 4722 401Q4702 406 4679 406ZM4701 352Q4715 352 4729 348Q4743 345 4755 338Q4766 331 4773 321Q4780 311 4780 298V284Q4740 284 4712 288Q4684 292 4669 300Q4655 309 4655 325Q4655 335 4661 341Q4667 347 4678 349Q4688 352 4701 352Z"/></g></svg><i class="n-g"></i>`;
  D.body.appendChild(o);
  const S = o.style,
    q = s => o.querySelector(s),
    Q = s => [...o.querySelectorAll(s)],
    nf = D.createElement("style");
  nf.textContent = "body{overflow:hidden!important}";
  D.head.appendChild(nf);
  let fatto = false,
    pronta = false,
    L = 0,
    A = [],
    W = innerWidth,
    HH = innerHeight;
  const T = [],
    dopo = (f, ms) => T.push(setTimeout(f, ms)),
    calmo = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const an = (e, k, da, dura, ea) => {
    const a = e.animate(k, { delay: da, duration: dura, easing: ea || "linear", fill: "both" });
    A.push(a);
    return a;
  };
  const togli = () => {
    T.forEach(clearTimeout);
    removeEventListener("pagehide", mai);
    removeEventListener("keydown", salta);
    o.remove();
    nf.remove();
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
    o.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, fill: "forwards" });
    setTimeout(togli, 230);
  };
  o.addEventListener("click", salta);
  addEventListener("keydown", salta);
  /* ---- 1. Drop attraversa lo schermo: arriva di corsa, rallenta, ti guarda, riparte */
  const giro = da => {
    const c = q(".n-c"),
      w = c.offsetWidth,
      u = w / 3.1,
      X = v => `translate3d(${Math.round(v)}px,0,0)`;
    an(q(".n-l"), [{ opacity: 0 }, { opacity: 1 }], 0, 700);
    c.style.opacity = 1;
    an(
      c,
      [
        { transform: X(-W / 2 - 3.2 * u), easing: "cubic-bezier(.15,.75,.5,.97)" },
        { transform: X(-W * 0.06), offset: 0.32, easing: "linear" },
        { transform: X(W * 0.05), offset: 0.56, easing: "cubic-bezier(.6,.06,.85,.6)" },
        { transform: X(W / 2 + 13.4 * u) }
      ],
      da,
      2000
    );
    an(
      q(".n-d"),
      [
        { transform: "translateY(4%) rotate(9deg)" },
        { transform: "translateY(-2%) rotate(5deg)", offset: 0.16, easing: "ease-in-out" },
        { transform: "translateY(1%) rotate(-5deg)", offset: 0.36, easing: "ease-in-out" },
        { transform: "translateY(-2%)", offset: 0.46, easing: "ease-in-out" },
        { transform: "translateY(1%) rotate(-4deg)", offset: 0.57, easing: "ease-in" },
        { transform: "translateY(-1%) rotate(12deg)", offset: 0.72 },
        { transform: "translateY(0) rotate(12deg)" }
      ],
      da,
      2000
    );
    an(
      q(".n-o"),
      [
        { transform: "none" },
        { transform: "translateY(3%) scaleY(.94)", offset: 0.2, easing: "ease-in-out" },
        { transform: "translateY(-3%) scaleY(1.07)", offset: 0.42, easing: "ease-in-out" },
        { transform: "translateY(2%) scaleY(.95)", offset: 0.62, easing: "ease-in-out" },
        { transform: "none" }
      ],
      da,
      2000
    );
    /* le nove pose: di lato, si gira, ti guarda, sorride, si rigira */
    const P = [[0, 0]];
    for (let i = 1; i < 8; i++) P.push([0.155 + i * 0.022, i]);
    P.push([0.41, 8]);
    for (let i = 7; i >= 0; i--) P.push([0.535 + (7 - i) * 0.018, i]);
    an(
      q(".n-f b"),
      [...P, [1, 0]].map(([t, i]) => ({
        transform: `translate3d(${((-i * 100) / 9).toFixed(3)}%,0,0)`,
        offset: t,
        easing: "steps(1,end)"
      })),
      da,
      2000
    );
    return da + 1600;
  };
  /* ---- 2. la goccia rimasta indietro scoppia al centro: esce il logo */
  const logo = (da, dopoGiro) => {
    const G = Q("svg g"),
      g = q(".n-g"),
      l = q("svg").getBoundingClientRect(),
      k = l.width / 443;
    if (!dopoGiro) an(q(".n-l"), [{ opacity: 0 }, { opacity: 1 }], 0, 400);
    an(
      g,
      [
        { opacity: 0, transform: `translate(${(-W * 0.3) | 0}px,${(HH * 0.1) | 0}px) scale(.25) rotate(70deg)` },
        { opacity: 1, offset: 0.12 },
        { opacity: 1, transform: "translate(0,-34px) scale(1.05,1.1)", offset: 0.5, easing: "ease-in" },
        { opacity: 1, transform: "translate(0,0) scale(1.3,.8)", offset: 0.72, easing: "ease-out" },
        { opacity: 1, transform: "translate(0,0) scale(.86,1.2)", offset: 0.88, easing: "ease-in" },
        { opacity: 1, transform: "scale(1.55)", offset: 0.97 },
        { opacity: 0, transform: "scale(1.7)" }
      ],
      da,
      640,
      "cubic-bezier(.3,.6,.5,1)"
    );
    const B = da + 590;
    an(
      q(".n-a"),
      [
        { opacity: 0, transform: "scale(.05)" },
        { opacity: 0.9, offset: 0.05 },
        { opacity: 0, transform: "scale(1.500)" }
      ],
      B,
      800,
      "cubic-bezier(.1,.7,.3,1)"
    );
    Q(".n-s").forEach((s, i) => {
      const a = (i / 10) * 6.283 + 0.3,
        r = Math.min(W, 560) * (0.34 + (0.13 * ((i * 7) % 4)) / 3),
        z = 0.5 + ((i * 3) % 4) * 0.3;
      an(
        s,
        [
          { opacity: 0, transform: "scale(1)" },
          { opacity: 1, offset: 0.03 },
          { opacity: 1, offset: 0.6 },
          { opacity: 0, transform: `translate(${(Math.cos(a) * r) | 0}px,${(Math.sin(a) * r) | 0}px) scale(${z * 0.4})` }
        ],
        B,
        760,
        "cubic-bezier(.1,.75,.3,1)"
      );
    });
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
  /* ---- 3. il logo torna nel centro e da lì si apre una goccia sulla Home */
  const buca = (k, x, y) => {
    const p = (a, b) => (x + a * k).toFixed(1) + " " + (y + b * k).toFixed(1),
      c = 4.087;
    return `path(evenodd,"M-9 -9H${W + 9}V${HH + 9}H-9ZM${p(0, -13)}C${p(3.6, -8.4)} ${p(7.4, -4.4)} ${p(7.4, 0)}C${p(7.4, c)} ${p(c, 7.4)} ${p(0, 7.4)}C${p(-c, 7.4)} ${p(-7.4, c)} ${p(-7.4, 0)}C${p(-7.4, -4.4)} ${p(-3.6, -8.4)} ${p(0, -13)}Z")`;
  };
  const apri = () => {
    if (fatto) return;
    fatto = true;
    A = [];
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
    const K = (Math.hypot(W, HH) / 2 / 7.4) * 1.08,
      x = W / 2,
      y = HH / 2,
      ap = (e, da) =>
        an(
          e,
          [
            { clipPath: buca(0.01, x, y), easing: "cubic-bezier(.3,.8,.4,1)" },
            { clipPath: buca(8, x, y), offset: 0.32, easing: "cubic-bezier(.7,0,.6,1)" },
            { clipPath: buca(K, x, y) }
          ],
          da,
          760
        );
    q(".n-r").style.visibility = "visible";
    ap(q(".n-r"), 362);
    const a = ap(q(".n-b"), 340);
    o.style.pointerEvents = "none";
    A[A.length - 1].onfinish = null;
    dopo(togli, 1160);
  };
  /* quando la Home ha i dati si caricano subito anche le immagini delle prime due schermate */
  addEventListener(
    "jerks-dati",
    () =>
      setTimeout(() => {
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
      }, 0),
    { once: true }
  );
  const fine = ms => {
    dopo(function f() {
      if (pronta || performance.now() - L > 6000) return apri();
      dopo(f, 80);
    }, ms);
  };
  const via = ok => {
    if (L || fatto) return;
    L = performance.now();
    if (calmo) {
      Q("svg g").forEach(g => an(g, [{ opacity: 0 }, { opacity: 1 }], 0, 300));
      return fine(1100);
    }
    fine(ok ? logo(giro(60), 1) : logo(0, 0));
  };
  const V = "?v=101",
    im = [
      ["corsa", ".n-f b"],
      ["onda", ".n-o"],
      ["goccia-3d", ".n-g"]
    ].map(([n, s]) => {
      const i = new Image();
      i.src = "goccia/" + n + ".webp" + V;
      q(s).style.backgroundImage = `url("${i.src}")`;
      return i.decode();
    });
  Promise.all(im).then(
    () => via(true),
    () => via(false)
  );
  setTimeout(() => via(false), 1800);
  window.DRPI = {
    get A() {
      return A;
    },
    apri
  };
})();
