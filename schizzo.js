// Skizzo quando ti becca (Luca, 31 dic 2026: piccolo, tenero, "un birbantello che ti mette apposto se sbagli"). Si scarica solo alla prima frase da ban: la chiama app.js con zapFuria(k, motivo).
//   k 1 = fermo per 24 ore: arriva sorridente, legge la tua frase (scarabocchiata), si arrabbia, salta su e la copre con una pennellata. Poi tiene il broncio: pesta i piedi, sbuffa, e se lo tocchi strilla.
//   k 2 = account eliminato: fa i capricci sul serio, lancia vernice e la fa colare su tutto lo schermo.
// Arrabbiato come un bimbo che fa i capricci, mai inquietante (Luca: "un po' pestifero, ma non troppo").
// Si veste sul foglio #schizzo che c'è già in index.html: i testi li mette account.js. Rimprovera ma non insulta mai. Solo transform e opacity, niente lampi; con "riduci movimento" sta fermo.
(() => {
  const st = document.createElement("style");
  st.textContent = `
#schizzo.fur{background:#141414;overflow:hidden;align-items:center}
#schizzo.fur .sbox{position:relative;z-index:2;width:100%;max-width:560px;height:100%;max-height:none;border-radius:0;background:none;overflow:hidden auto;padding:calc(14px + var(--sat)) 20px calc(18px + var(--sab));animation:none;display:flex;flex-direction:column;align-items:center}
#schizzo.fur .sbox:before,#schizzo.fur .sbox:after{content:"";flex:1 0 0}
#schizzo.fur .sbox>.szf{display:none}
#schizzo.fur h3{font-size:22px;color:#fff;margin:0}
#schizzo.fur #szp{color:#d6d6da;margin-top:8px;font-size:15.500px}
#schizzo.fur .btn{margin-top:16px;flex:none;max-width:420px}
#schizzo.fur .invp{margin-top:12px}
.fu-s{position:absolute;inset:0;z-index:1;pointer-events:none}
.fu-s svg{position:absolute;overflow:visible}
.fu-n{flex:none;position:relative;width:min(88vw,400px);height:min(25vw,112px,14vh);user-select:none;-webkit-user-select:none}
.fu-t{position:absolute;inset:14% 4%;border-radius:18px;background:#2b2b2f;display:flex;align-items:center;justify-content:center}
.fu-t:after{content:"";position:absolute;left:26px;bottom:-9px;border:10px solid transparent;border-top-color:#2b2b2f;border-bottom:0}
.fu-t svg{width:74%;height:56%;overflow:visible;fill:none;stroke:#8a8a92;stroke-width:5;stroke-linecap:round;stroke-linejoin:round}
.fu-p{position:absolute;inset:0;overflow:hidden}
.fu-p div{position:absolute;inset:0}
.fu-p svg{position:absolute;inset:0;width:100%;height:100%}
.fu-u{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;gap:.24em;color:#fff;font:900 var(--f)/1 Archivo,system-ui,sans-serif;font-stretch:76%;letter-spacing:-.01em;white-space:nowrap;rotate:-2deg}
.fu-u span{display:inline-block}
.fu-f{flex:none;position:relative;z-index:2;width:min(66vw,300px,34vh);aspect-ratio:440/528;margin:-2px auto 6px;padding:0;border:0;background:none;color:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent;touch-action:manipulation;display:block;transform-origin:50% 100%}
.fu-c{position:absolute;inset:0;-webkit-mask:linear-gradient(#000 84%,transparent 99%);mask:linear-gradient(#000 84%,transparent 99%)}
.fu-c img{display:block;width:100%;height:100%}
.fu-v{position:absolute;left:27.500%;top:30.300%;width:45%;aspect-ratio:1;overflow:visible}
.fu-v g{transform-box:fill-box;transform-origin:50% 50%}
.fu-v .pu{transition:transform .12s ease-out}
.fu-v .ci{transition:transform .13s cubic-bezier(.3,1.6,.5,1),opacity .08s;opacity:0}
.fu-v .c1{transform:translate(-4px,-26px) rotate(-16deg)}
.fu-v .c2{transform:translate(4px,-26px) rotate(16deg)}
.fu-v .br,.fu-v .gr,.arr .fu-v .bo{opacity:0}
.arr .fu-v .ci{opacity:1;transform:none}
.arr .fu-v .br,.arr.url .fu-v .gr{opacity:1}
.arr.url .fu-v .br{opacity:0}
.fu-z{position:absolute;top:30%;width:15%;aspect-ratio:1;opacity:0;pointer-events:none}
.fu-z svg{display:block;width:100%;height:100%;fill:#f1ece2}
.fu-b{position:absolute;inset:0;z-index:4;pointer-events:none;transform:translateY(-125%)}
.fu-b i{position:absolute;inset:0;background:#0f7a3c}
.fu-b svg{position:absolute;left:0;top:99.800%;width:100%;height:20%;fill:#0f7a3c;display:block}
#schizzo.fuori{background:#0f7a3c}
#schizzo.fuori .fu-n,#schizzo.fuori .fu-s{display:none}
#schizzo.fuori #szp,#schizzo.fuori .invp,#schizzo.fuori .invp a{color:#fff}
@media (max-height:600px){#schizzo.fur h3{font-size:19px}#schizzo.fur #szp{font-size:14.500px;line-height:1.35}#schizzo.fur .btn{margin-top:12px}#schizzo.fur .sbox{padding-top:calc(6px + var(--sat));padding-bottom:calc(8px + var(--sab))}.fu-f{width:29vh}}
`;
  document.head.append(st);
  const $ = id => document.getElementById(id),
    S = $("schizzo"),
    B = S.querySelector(".sbox"),
    VERDE = "#14934a",
    fermo = () => matchMedia("(prefers-reduced-motion: reduce)").matches,
    caso = (a, b) => a + Math.random() * (b - a),
    trema = n => {
      try {
        navigator.vibrate && navigator.vibrate(n);
      } catch (_) {}
    };
  // Una macchia di vernice tonda, con le gocce scappate
  const macchia = () => {
    const n = 7,
      P = [...Array(n * 2)].map((_, i) => {
        const a = (i / n) * Math.PI,
          r = i % 2 ? caso(50, 58) : caso(66, 96);
        return [100 + Math.cos(a) * r, 100 + Math.sin(a) * r];
      }),
      m = (a, b) => `${((a[0] + b[0]) / 2).toFixed(1)} ${((a[1] + b[1]) / 2).toFixed(1)}`;
    let d = "M" + m(P.at(-1), P[0]);
    P.forEach((p, i) => (d += `Q${p[0].toFixed(1)} ${p[1].toFixed(1)} ${m(p, P[(i + 1) % P.length])}`));
    const g = [0, 1, 2].map(() => {
      const a = caso(0, 6.28),
        r = caso(100, 122);
      return `<circle cx="${(100 + Math.cos(a) * r).toFixed(1)}" cy="${(100 + Math.sin(a) * r).toFixed(1)}" r="${caso(3, 8).toFixed(1)}"/>`;
    });
    return `<path d="${d}Z"/>${g.join("")}`;
  };
  const occhio = x =>
    `<g class="oc"><ellipse cx="${x}" cy="92" rx="25" ry="29" fill="#fff"/><g class="pu"><ellipse cx="${x + 1}" cy="93" rx="19.500" ry="23.500" fill="url(#szi)"/><ellipse cx="${x + 1}" cy="93" rx="11" ry="14" fill="#07100a"/><circle cx="${x + 8}" cy="83" r="7.400" fill="#fff"/><circle cx="${x - 6}" cy="104" r="3.600" fill="#fff"/></g></g>`;
  const SBUFFO = `<svg viewBox="0 0 40 40"><circle cx="13" cy="24" r="10"/><circle cx="25" cy="18" r="12"/><circle cx="29" cy="29" r="8"/></svg>`;
  const FACCIA = `<span class="fu-c"><img src="skizzo/corpo.webp?v=1" alt="" width="440" height="528"></span><svg class="fu-v" viewBox="0 0 200 200" aria-hidden="true"><defs><radialGradient id="szi" cx=".5" cy=".72" r=".75"><stop offset="0" stop-color="#7dffa0"/><stop offset=".45" stop-color="#1fc65a"/><stop offset="1" stop-color="#06602a"/></radialGradient><clipPath id="szc"><ellipse cx="56" cy="92" rx="27.500" ry="31.500"/><ellipse cx="144" cy="92" rx="27.500" ry="31.500"/></clipPath></defs>${occhio(56)}${occhio(144)}
<g class="bo"><path d="M82 134Q100 150 121 131" stroke="#fff" stroke-width="5.500" stroke-linecap="round" fill="none"/><path d="M103.500 143L112 140L112.500 146Q109.500 150 105 148Z" fill="#fff" stroke="#fff" stroke-width="1.500" stroke-linejoin="round"/></g><g class="br"><path d="M80 147Q86 136 93 141T108 140Q115 134 122 146" stroke="#fff" stroke-width="5.500" stroke-linecap="round" stroke-linejoin="round" fill="none"/></g><g class="gr"><path d="M80 151C78 138 88 130 101 130C114 130 124 138 122 151C121 157 112 156 101 156C90 156 81 157 80 151Z" fill="#7a1f2b" stroke="#fff" stroke-width="5" stroke-linejoin="round"/><path d="M104 132.500H114L113 140Q109 143 105 140Z" fill="#fff"/></g>
<g clip-path="url(#szc)"><g class="ci c1"><path d="M20 50H92V84Q60 80 24 66Z" fill="#141516"/></g><g class="ci c2"><path d="M180 50H108V84Q140 80 176 66Z" fill="#141516"/></g></g><g class="ci c1"><path d="M33 64Q58 68 80 79" stroke="#fff" stroke-width="9" stroke-linecap="round" fill="none"/></g><g class="ci c2"><path d="M167 64Q142 68 120 79" stroke="#fff" stroke-width="9" stroke-linecap="round" fill="none"/></g></svg><span class="fu-z" style="left:4%">${SBUFFO}</span><span class="fu-z" style="right:4%">${SBUFFO}</span>`;
  // La tua frase, scarabocchiata: quello che hai scritto non si rilegge mai
  const NUVOLA = `<div class="fu-t"><svg viewBox="0 0 260 50"><path d="M4 30q10-26 20 0t20 0 20 0 20 0M106 14l24 24M130 14l-24 24M152 30q9-24 18 0t18 0 18 0M226 8v22M226 42v.500M244 8v22M244 42v.500"/></svg></div>
<div class="fu-p"><div><svg viewBox="0 0 400 112" preserveAspectRatio="none"><path fill="${VERDE}" d="M16 34C8 28 14 20 30 21L58 16C120 10 210 12 292 8L352 7C372 5 384 12 370 18L390 21C398 25 392 31 380 31L394 40C400 46 392 51 382 50L396 62C400 69 390 73 380 71L388 82C390 89 378 91 366 89L340 95C250 99 160 97 78 102L38 103C22 104 18 97 30 93L10 88C2 84 8 77 20 77L6 66C0 60 8 54 18 56L6 46C2 40 6 35 16 34Z"/><path d="M34 34C130 24 270 24 366 24M26 66C130 60 260 62 372 58M44 88C150 84 250 84 350 80" stroke="#1fb35d" stroke-width="3" stroke-linecap="round" fill="none" opacity=".7"/></svg><b class="fu-u"></b></div></div>`;
  const DICE = {
    bestemmie: ["Questa no!", "Sciacquati la bocca!", "Lassù ti sentono!"],
    fascismo: ["Qui no!", "Studia la storia!", "Mai più!"],
    razzismo: ["Questa no!", "Siamo tutti uguali!", "Chiedi scusa!"],
    omofobia: ["Questa no!", "Ognuno ama chi vuole!", "Chiedi scusa!"],
    minacce: ["Calmati!", "Giù le mani!", "Fai il bravo!"],
    abusi: ["Qui no!", "Mai!"],
    "": ["Questa no!", "Fai il bravo!", "Ti ho visto!"]
  };
  let N,
    F,
    M,
    D,
    giri = [],
    motivo = "",
    detto = 0,
    aperto = 0;
  const poi = (f, ms) => giri.push(setTimeout(f, ms));
  const anima = (e, k, o) => !fermo() && e && e.animate && e.animate(k, { easing: "ease-out", ...o });
  const dice = (t, ms = 0) => {
    const U = N.querySelector(".fu-u");
    U.textContent = "";
    U.style.setProperty(
      "--f",
      `min(${(158 / Math.max(t.length, 10)).toFixed(1)}vw, ${(700 / Math.max(t.length, 10)).toFixed(0)}px, 6.500vh)`
    );
    t.split(" ").forEach((p, i) => {
      const s = document.createElement("span");
      s.textContent = p;
      U.append(s);
      anima(
        s,
        [
          { transform: "translateY(14px) scale(.6)", opacity: 0 },
          { transform: "scale(1.08)", opacity: 1, offset: 0.7 },
          { transform: "none", opacity: 1 }
        ],
        { duration: 260, delay: ms + i * 70, fill: "backwards" }
      );
    });
  };
  const spruzza = (x, y, d, c, ms = 0) => {
    const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    s.setAttribute("viewBox", "0 0 200 200");
    s.innerHTML = macchia();
    s.style.cssText = `width:${d}px;height:${d}px;left:${x - d / 2}px;top:${y - d / 2}px;fill:${c}`;
    M.append(s);
    while (M.children.length > 12) M.firstChild.remove();
    anima(s, [{ transform: "scale(0)" }, { transform: "scale(1.14)", offset: 0.6 }, { transform: "none" }], {
      duration: 260,
      delay: ms,
      fill: "backwards"
    });
  };
  const bordi = () => {
    const w = innerWidth,
      h = innerHeight,
      G = Math.min(w, 700);
    [
      [0.02, 0.05, 0.26, VERDE],
      [1, 0.44, 0.2, "#eab02c"],
      [-0.01, 0.52, 0.15, "#f1ece2"],
      [0.99, 0.97, 0.22, VERDE]
    ].forEach(([x, y, d, c], i) => spruzza(w * x, h * y, G * d, c, i * 60));
  };
  const chiudiOcchi = (ms = 0) =>
    F.querySelectorAll(".oc").forEach(o =>
      anima(o, [{ transform: "none" }, { transform: "scale(1.06,.08)" }, { transform: "none" }], { duration: 190, delay: ms })
    );
  /* le nuvolette che gli escono dal cappuccio */ const sbuffa = () =>
    F &&
    F.querySelectorAll(".fu-z").forEach((e, i) => {
      const l = i ? 1 : -1;
      anima(
        e,
        [
          { transform: "scale(.3)", opacity: 0 },
          { transform: `translate(${l * 45}%,-15%) scale(1)`, opacity: 0.95, offset: 0.35 },
          { transform: `translate(${l * 130}%,-60%) scale(1.5)`, opacity: 0 }
        ],
        { duration: 620 }
      );
    });
  /* lo schermo sobbalza quando atterra */ const tonfo = (g = 1) => {
    anima(
      B,
      [0, 7, -4, 2, 0].map(y => ({ transform: y ? `translateY(${y * g}px)` : "none" })),
      { duration: 240 }
    );
    trema(18 * g);
  };
  /* strilla per ms, poi torna al broncio */ const strilla = ms => {
    F.classList.add("url");
    anima(
      F.querySelector(".gr"),
      [...Array(Math.round(ms / 90))].map((_, i) => ({ transform: i % 2 ? "scale(.94,.72)" : "scale(1.06,1.12)" })),
      { duration: ms, easing: "ease-in-out" }
    );
    poi(() => F && F.classList.remove("url"), ms);
  };
  /* pesta i piedi: n saltini di rabbia, un po' di qua e un po' di là */ const pesta = (n, h = 20, g = 1) => {
    if (fermo()) return;
    const K = [{ transform: "none" }],
      P = 230;
    for (let i = 0; i < n; i++) {
      const r = (i % 2 ? 1 : -1) * (4 + g * 2);
      K.push({ transform: `translateY(-${h}px) rotate(${r}deg) scale(.97,1.05)` }, { transform: `rotate(${r / 3}deg) scale(1.08,.88)` });
      poi(() => tonfo(g), P * (i + 1) - 15);
    }
    K.push({ transform: "none" });
    anima(F, K, { duration: P * n + 115, easing: "ease-in-out" });
  };
  /* tiene il broncio: pesta, sbuffa, si gira dall'altra parte, a caso */ const vive = () => {
    if (S.hidden) return via();
    const q = Math.floor(caso(0, 4));
    if (q === 0) pesta(2, 14, 0.6);
    if (q === 1) sbuffa();
    if (q === 2) {
      const l = Math.random() < 0.5 ? 0 : innerWidth,
        g = `rotate(${l ? 5 : -5}deg)`;
      guarda(l, 0);
      anima(F, [{ transform: "none" }, { transform: g, offset: 0.2 }, { transform: g, offset: 0.8 }, { transform: "none" }], {
        duration: 1100,
        easing: "ease-in-out"
      });
      poi(() => guarda(innerWidth / 2, innerHeight), 1000);
    }
    if (q === 3) chiudiOcchi();
    poi(vive, caso(1500, 2600));
  };
  const guarda = (x, y) => {
    if (!F) return;
    F.querySelectorAll(".pu").forEach(p => {
      const r = p.parentNode.getBoundingClientRect(),
        a = Math.atan2(y - r.top - r.height / 2, x - r.left - r.width / 2);
      p.style.transform = `translate(${(Math.cos(a) * 4.5).toFixed(1)}px,${(Math.sin(a) * 4.5).toFixed(1)}px)`;
    });
  };
  const segue = e => guarda(e.clientX, e.clientY);
  const lancia = (n, d0 = 44, d1 = 88) => {
    const w = innerWidth;
    for (let i = 0; i < n; i++)
      spruzza(
        Math.random() < 0.5 ? caso(-8, w * 0.07) : caso(w * 0.93, w + 8),
        caso(innerHeight * 0.05, innerHeight * 0.42),
        caso(d0, d1),
        [VERDE, "#eab02c", "#f1ece2"][Math.floor(caso(0, 3))],
        i * 90
      );
  };
  const tocca = () => {
    const L = DICE[motivo] || DICE[""];
    detto = (detto + 1) % L.length;
    dice(L[detto]);
    strilla(560);
    pesta(2, 24);
    sbuffa();
    if (aperto === 1) lancia(1);
  };
  const via = () => {
    giri.forEach(clearTimeout);
    giri = [];
    removeEventListener("pointermove", segue);
    [N, F, M, D].forEach(e => e && e.remove());
    N = F = M = D = null;
    S.classList.remove("fur", "fuori");
    aperto = 0;
  };
  /* il video che suona sotto si ferma: la scena copre tutto, e sopra a un player acceso non ci va niente */ const zitti = () =>
    document.querySelectorAll('iframe[src*="youtube"]').forEach(f => {
      try {
        f.contentWindow.postMessage('{"event":"command","func":"pauseVideo","args":""}', "*");
      } catch (_) {}
    });
  // I testi e il tasto arrivano dopo la pennellata, ma ci sono da subito per chi usa il lettore di schermo
  const testi = ms =>
    [$("szt"), $("szp"), $("szo"), $("sze")].forEach((e, i) =>
      anima(
        e,
        [
          { transform: "translateY(20px)", opacity: 0 },
          { transform: "none", opacity: 1 }
        ],
        { duration: 300, delay: ms + i * 70, fill: "backwards" }
      )
    );
  window.zapSchizzo = (k, perche) => {
    if (aperto) via();
    aperto = k;
    motivo = perche || "";
    detto = 0;
    zitti();
    S.classList.add("fur");
    N = document.createElement("div");
    N.className = "fu-n";
    N.setAttribute("aria-hidden", "true");
    N.innerHTML = NUVOLA;
    F = document.createElement("button");
    F.type = "button";
    F.className = "fu-f";
    F.setAttribute("aria-label", "Skizzo, il guardiano di DRP");
    F.innerHTML = FACCIA;
    F.addEventListener("click", tocca);
    M = document.createElement("div");
    M.className = "fu-s";
    B.prepend(N, F);
    S.prepend(M);
    B.scrollTop = 0;
    const L = DICE[motivo] || DICE[""];
    if (fermo()) {
      F.classList.add("arr");
      dice(L[0]);
      if (k === 2) {
        S.classList.add("fuori");
      } else bordi();
      return;
    }
    /* 1. la tua frase, e lui che spunta da sotto, tutto contento, a leggerla */ const n = N.getBoundingClientRect(),
      f = F.getBoundingClientRect(),
      T0 = 1380 /* prima di saltare si arrabbia */,
      T1 = 560;
    anima(
      N.querySelector(".fu-t"),
      [{ transform: "scale(.5)", opacity: 0 }, { transform: "scale(1.05)", opacity: 1, offset: 0.7 }, { transform: "none" }],
      {
        duration: 300
      }
    );
    guarda(n.left + n.width / 2, n.top);
    /* 2. salta e passa il pennello da sinistra a destra: la punta (93% e 52% della figura) segue il bordo della vernice */ const px =
        f.left + f.width * 0.93,
      dy = n.top + n.height * 0.5 - (f.top + f.height * 0.54),
      x0 = n.left - px,
      x1 = n.right - px,
      giu = innerHeight - f.top + 40,
      tot = 3200,
      q = ms => ms / tot,
      m = (x, y, r = 0, s = "") => `translate(${x.toFixed(0)}px,${y.toFixed(0)}px) rotate(${r}deg) ${s}`;
    anima(
      F,
      [
        { transform: m(0, giu), offset: 0, easing: "cubic-bezier(.2,1.3,.4,1)" },
        { transform: m(0, f.height * 0.12), offset: q(380) },
        { transform: m(0, f.height * 0.12), offset: q(700) },
        /* gli sale la rabbia: trema tutto */ ...[...Array(10)].map((_, i) => ({
          transform: m(i % 2 ? 4 : -4, f.height * (0.12 + i * 0.006), i % 2 ? 1.6 : -1.6, `scale(${1 + i * 0.008},${1 - i * 0.012})`),
          offset: q(760 + i * 58)
        })),
        { transform: m(0, f.height * 0.2, 0, "scale(1.1,.84)"), offset: q(T0), easing: "ease-out" },
        { transform: m(x0, dy, -7), offset: q(T0 + 330), easing: "linear" },
        { transform: m(x1, dy, 7), offset: q(T0 + 330 + T1), easing: "ease-in" },
        { transform: m(0, 0, 0, "scale(1.08,.9)"), offset: q(T0 + 330 + T1 + 330), easing: "ease-out" },
        { transform: m(0, -12, 0, "scale(.98,1.03)"), offset: q(T0 + 330 + T1 + 500), easing: "ease-in" },
        { transform: m(0, 0), offset: q(T0 + 330 + T1 + 640) },
        { transform: "none", offset: 1 }
      ],
      { duration: tot, easing: "linear" }
    );
    poi(() => {
      F.classList.add("arr");
      trema(30);
    }, 720);
    poi(sbuffa, 900);
    poi(() => strilla(330 + T1 + 500), T0);
    const P = N.querySelector(".fu-p"),
      o = { duration: T1, delay: T0 + 330, easing: "linear", fill: "backwards" };
    anima(P, [{ transform: "translateX(-100%)" }, { transform: "none" }], o);
    anima(P.firstChild, [{ transform: "translateX(100%)" }, { transform: "none" }], o);
    dice(L[0], T0 + 330 + T1 + 60);
    poi(
      () => {
        tonfo(1.6);
        bordi();
      },
      T0 + 330 + T1 + 330
    );
    const FINE = T0 + 330 + T1 + 420;
    poi(sbuffa, FINE + 300);
    if (k === 1) {
      testi(FINE);
      poi(() => addEventListener("pointermove", segue), FINE);
      poi(() => pesta(3), FINE + 480);
      poi(vive, FINE + 2300);
      return;
    }
    /* 3. account eliminato: capricci sul serio, lancia vernice dappertutto, poi la fa colare e copre lo schermo. Lui resta lì, col broncio */ testi(
      6350
    );
    poi(() => {
      pesta(6, 34, 1.5);
      strilla(1450);
      lancia(8, 60, 150);
    }, FINE + 250);
    poi(sbuffa, FINE + 900);
    D = document.createElement("div");
    D.className = "fu-b";
    D.innerHTML =
      '<i></i><svg viewBox="0 0 400 100" preserveAspectRatio="none"><path d="M0 0H400V38C392 60 374 60 366 38C360 22 344 24 340 44V78C338 98 314 98 312 78V40C306 24 288 24 282 40C274 60 254 58 248 38C240 22 226 24 222 42V62C220 80 198 80 196 62V36C188 20 172 22 166 38V86C164 104 140 102 138 84V40C132 24 116 24 110 40C102 60 84 58 78 40C70 24 58 26 54 44V66C52 82 32 82 30 66V40C24 26 8 26 0 40Z"/></svg>';
    S.append(D);
    anima(D, [{ transform: "translateY(-125%)" }, { transform: "none" }], {
      duration: 1150,
      delay: 4500,
      easing: "cubic-bezier(.5,0,.6,1)",
      fill: "both"
    });
    poi(() => {
      S.classList.add("fuori");
      trema(80);
      const g = anima(D, [{ opacity: 1 }, { opacity: 0 }], { duration: 350, fill: "forwards" }),
        r = () => D && (D.remove(), (D = null));
      if (g) g.onfinish = r;
      else r();
    }, 5700);
    poi(() => {
      strilla(400);
      pesta(2);
      sbuffa();
    }, 6300);
    poi(vive, 8200);
  };
  /* le immagini pronte prima della scena */ new Image().src = "skizzo/corpo.webp?v=1";
  new MutationObserver(() => S.hidden && aperto && via()).observe(S, { attributes: true, attributeFilter: ["hidden"] });
})();
