// Skizzo quando ti becca (Luca, 31 dic 2026: piccolo, tenero, "un birbantello che ti mette apposto se sbagli"). Si scarica solo alla prima frase da ban: la chiama app.js con zapFuria(k, motivo).
//   k 1 = fermo per 24 ore: arriva sorridente, legge la tua frase (scarabocchiata), si arrabbia, salta su e la copre con una pennellata. Poi tiene il broncio: pesta i piedi, sbuffa, e se lo tocchi strilla.
//   k 2 = account eliminato: fa i capricci sul serio, lancia vernice e la fa colare su tutto lo schermo.
// Arrabbiato come un bimbo che fa i capricci, mai inquietante (Luca: "un po' pestifero, ma non troppo").
// In fondo c'è la casellina "Chiedi a Skizzo" (zapCasella) e il parere che esce anche sotto ai commenti (zapParere).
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
.szv{position:relative;flex:none;width:var(--w,132px);aspect-ratio:440/528}
.szv .fu-c{-webkit-mask:linear-gradient(#000 86%,transparent);mask:linear-gradient(#000 86%,transparent)}
.szp{display:flex;align-items:center;gap:12px;min-height:84px;padding:8px 0}
.szp>div:last-child{flex:1;min-width:0}
.szp b{display:block;font-size:17px;line-height:1.25;color:var(--ink,#fff)}
.szp p{margin:4px 0 0;font-size:15px;line-height:1.4;color:var(--mut,#b3b3b8)}
.szp p.br{color:var(--ink,#fff);font-weight:650}
.szp a{color:inherit;display:inline-block;padding:4px 0}
.szp.gig{flex-direction:column;text-align:center;gap:4px}
.szp.gig>div:last-child{flex:none;width:100%}
.szp.gig b{font-size:22px}
.sal{position:fixed;inset:0;z-index:97;overflow:hidden;background:rgba(0,0,0,.6);color:#101012;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:calc(12px + var(--sat)) 20px calc(16px + var(--sab));text-align:center;--h:min(55vh,620px,112vw)}
.sal>*{position:relative}
.sal .sal-m{position:absolute;left:calc(50% - 100px);top:calc(50% - 100px);width:200px;height:200px}
.sal .szv{--w:calc(var(--h)*.833);margin-top:-4.5vh}
.sal-t{flex:none;font:900 min(27vw,17vh,170px)/.86 Archivo,system-ui,sans-serif;font-stretch:76%;letter-spacing:-.02em;text-transform:uppercase}
.sal.bra .sal-t{visibility:hidden}
.sal-d{flex:none;max-width:460px;min-height:128px}
.sal-h{display:block;font:850 24px/1.15 Archivo,system-ui,sans-serif;font-stretch:112%}
.sal-d p{margin:8px 0 0;font-size:16px;line-height:1.35;font-weight:550}
.sal-d .sal-b{font-weight:750}
.sal .btn{flex:none;margin-top:14px;max-width:340px}
@media (max-height:620px){.sal{--h:44vh}.sal-t{font-size:min(22vw,14vh)}.sal-h{font-size:20px}.sal-d{min-height:104px}.sal-d p{font-size:15px;margin-top:5px}}
#szkf{z-index:96}
#szkf textarea{display:block;width:100%;box-sizing:border-box;min-height:104px;padding:14px;border:0;border-radius:var(--r,14px);background:var(--s2,#26262a);color:#fff;font:500 16px/1.45 Archivo,system-ui,sans-serif;resize:none}
#szkf textarea::placeholder{color:#b3b3b8;opacity:1}
#szkf .btn{margin-top:12px}
#szkf .szl{display:block;min-height:44px;margin:6px 0 0;padding:0;border:0;background:none;color:#d6d6da;font:600 15px/1.3 Archivo,system-ui,sans-serif;text-decoration:underline;text-underline-offset:3px;cursor:pointer}
#szkf .szn{margin:12px 0 0;font-size:13px;line-height:1.45;color:var(--mut,#b3b3b8)}
#szkf .cat{margin-top:10px}
#szkf .msg{margin:10px 0 0;font-size:15px;line-height:1.4;color:#d6d6da}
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
  // ---- La casellina (Luca, 31 dic 2026): gli fai leggere un testo prima di pubblicarlo. Sorride se va bene; se no si arrabbia, poi è contento che hai controllato ----
  const el = (t, c, x) => {
      const e = document.createElement(t);
      if (c) e.className = c;
      if (x) e.textContent = x;
      return e;
    },
    MALE =
      /\b(suicid\w*|ammazzarmi|uccidermi|farla finita|tagliarmi|farmi (del )?male|voglio (morire|sparire)|vorrei (morire|sparire)|non voglio (piu )?vivere|autolesion\w*)\b/;
  /* trema di rabbia e sbuffa */ const infuria = (V, ms) => {
    anima(
      V,
      [
        { transform: "scale(.45)", easing: "cubic-bezier(.2,1.4,.4,1)" },
        { transform: "scale(1.08)", offset: 0.22 },
        ...[...Array(14)].map((_, i) => ({
          transform: `translate(${i % 2 ? 2 : -2}%,${i % 4 ? 0 : -2}%) rotate(${i % 2 ? 3 : -3}deg) scale(1.05)`,
          offset: 0.28 + i * 0.05
        })),
        { transform: "none" }
      ],
      { duration: ms + 300, easing: "linear" }
    );
    V.querySelectorAll(".fu-z").forEach((e, i) =>
      anima(
        e,
        [
          { transform: "scale(.3)", opacity: 0 },
          { transform: `translate(${i ? 30 : -30}%,-20%)`, opacity: 0.95, offset: 0.35 },
          { transform: `translate(${i ? 70 : -70}%,-60%) scale(1.4)`, opacity: 0 }
        ],
        { duration: 800, delay: 350, iterations: 2 }
      )
    );
  };
  /* L'allarme della casellina (Luca, 31 dic 2026: "un po' più di alert, dagli un po' di grandezza"): Skizzo enorme sull'arancione che grida Alt!, poi si calma, diventa tutto verde e ti dice che hai fatto bene a chiedere.
     Non è la scena del ban: niente pennellata, niente broncio, e finisce col sorriso */ const allarme = (frase, bravo) => {
    const A = el("div", "sal arr url"),
      V = el("div", "szv"),
      t = el("b", "sal-t", "Alt!"),
      h = el("b", "sal-h", "Questo no!"),
      p = el("p", "", frase),
      q = el("p", "sal-b"),
      D = el("div", "sal-d"),
      go = el("button", "btn", "Ho capito"),
      prima = document.activeElement,
      giri = [];
    A.setAttribute("role", "alertdialog");
    A.setAttribute("aria-modal", "true");
    A.setAttribute("aria-label", "Skizzo dice di no");
    V.innerHTML = FACCIA;
    V.setAttribute("aria-hidden", "true");
    t.setAttribute("aria-hidden", "true");
    D.setAttribute("role", "status");
    go.type = "button";
    D.append(h, p, q);
    A.append(t, V, D, go);
    /* una macchia che si allarga fino a coprire tutto, poi diventa lo sfondo: ingrandire un disegno piccolo non pesa */ const tinta = (
      c,
      ms
    ) => {
      const m = document.createElementNS("http://www.w3.org/2000/svg", "svg"),
        copre = (Math.hypot(innerWidth, innerHeight) / 2 / 60) * 1.25,
        fatto = () => (m.remove(), (A.style.background = c));
      m.setAttribute("viewBox", "0 0 200 200");
      m.setAttribute("class", "sal-m");
      m.innerHTML = macchia();
      m.style.fill = c;
      A.prepend(m);
      const a = anima(m, [{ transform: "scale(.2)" }, { transform: `scale(${copre.toFixed(1)})` }], {
        duration: ms,
        easing: "ease-in",
        fill: "forwards"
      });
      if (a) a.onfinish = fatto;
      else fatto();
    };
    const chiudi = () => {
      giri.forEach(clearTimeout);
      removeEventListener("keydown", tasto, true);
      A.remove();
      if (prima && prima.isConnected) prima.focus({ preventScroll: true });
    };
    const tasto = e => {
      if (e.key === "Tab") return (e.preventDefault(), go.focus());
      if (e.key !== "Escape") return;
      e.stopPropagation();
      chiudi();
    };
    addEventListener("keydown", tasto, true);
    go.addEventListener("click", chiudi);
    document.body.append(A);
    go.focus({ preventScroll: true });
    tinta("#ff8a14", 260);
    trema([60, 40, 60, 40, 140]);
    infuria(V, 1300);
    anima(
      t,
      [
        { transform: "scale(2.6) rotate(-9deg)", opacity: 0 },
        { transform: "scale(.92) rotate(-3deg)", opacity: 1, offset: 0.6 },
        { transform: "none", opacity: 1 }
      ],
      { duration: 340, delay: 180, fill: "backwards" }
    );
    anima(
      A,
      [0, 9, -6, 4, -2, 0].map(x => ({ transform: x ? `translate(${x}px,${-x / 2}px)` : "none" })),
      { duration: 300, delay: 360 }
    );
    giri.push(setTimeout(() => A.classList.remove("url"), 1500));
    giri.push(
      setTimeout(
        () => {
          tinta("#1fce6d", 420);
          A.classList.remove("arr");
          A.classList.add("bra");
          h.textContent = "Hai fatto bene a chiedermelo.";
          q.textContent = bravo;
          anima(
            V,
            [
              { transform: "none" },
              { transform: "translateY(-7%) rotate(3deg)" },
              { transform: "scale(1.05,.94)" },
              { transform: "translateY(-3%) rotate(-2deg)" },
              { transform: "none" }
            ],
            { duration: 760 }
          );
          [h, q].forEach((e, i) =>
            anima(
              e,
              [
                { transform: "translateY(14px)", opacity: 0 },
                { transform: "none", opacity: 1 }
              ],
              { duration: 280, delay: 120 + i * 90, fill: "backwards" }
            )
          );
        },
        fermo() ? 1200 : 2300
      )
    );
  };
  /* il parere dentro a qualunque riquadro: la faccia e due righe. bene = cosa fare se va bene. Torna il verdetto */ window.zapParere =
    async (dove, t, bene) => {
      const R = el("div", "szp"),
        V = el("div", "szv"),
        T = el("div"),
        b = el("b", "", "Fammi leggere…"),
        p = el("p"),
        vivo = () => R.isConnected && R.parentNode === dove;
      V.innerHTML = FACCIA;
      V.setAttribute("aria-hidden", "true");
      T.setAttribute("role", "status");
      T.append(b, p);
      R.append(V, T);
      dove.replaceChildren(R);
      const pu = V.querySelectorAll(".pu"),
        occhi = (x, y) => pu.forEach(e => (e.style.transform = `translate(${x}px,${y}px)`)),
        salto = () =>
          anima(
            V,
            [
              { transform: "none" },
              { transform: "translateY(-10px) rotate(3deg)" },
              { transform: "scale(1.05,.94)" },
              { transform: "none" }
            ],
            {
              duration: 460
            }
          ),
        /* legge: gli occhi vanno da sinistra a destra */ legge = setInterval(
          () => occhi((Math.floor(Date.now() / 260) % 4) * 3 - 4, 4),
          130
        );
      if (dove.id === "szkp") V.style.setProperty("--w", "min(150px,38vw)");
      else V.style.setProperty("--w", "84px");
      const [r] = await Promise.all([window.zapCm.prova(t).catch(() => ({ no: -1 })), new Promise(f => setTimeout(f, fermo() ? 0 : 900))]);
      clearInterval(legge);
      occhi(0, 0);
      if (!vivo()) return null;
      const x = t
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");
      if (r.no <= 0 && MALE.test(x)) {
        b.textContent = "Questo non è da fermare.";
        /* qui niente sorrisino */ V.querySelector(".bo").style.opacity = 0;
        p.append("Se stai male davvero, non restare in silenzio. Telefono Azzurro: ");
        const n = (t, h) => {
          const a = el("a", "", t);
          a.href = "tel:" + h;
          return a;
        };
        p.append(n("19696", "19696"), ". Telefono Amico: ", n("02 2327 2327", "0223272327"), ". In pericolo: ", n("112", "112"), ".");
      } else if (r.no === 0) {
        b.textContent = "Va bene!";
        p.textContent = "Puoi pubblicarlo. " + bene;
        salto();
      } else if (r.no < 0) {
        b.textContent = r.no === -2 ? "Per oggi basta." : "Adesso non riesco a leggerlo.";
        p.textContent = r.no === -2 ? "Ne ho letti venti dei tuoi. Domani ricomincio." : "Riprova tra poco.";
      } else {
        b.textContent = "Questo no!";
        p.textContent = r.frase;
        const bravo = r.no === 2 ? "Così non hai rischiato il ban." : "Niente ban, ma così non parte.",
          fine = () => T.append(el("p", "br", "Hai fatto bene a chiedermelo. " + bravo));
        if (dove.id === "szkp") {
          fine();
          if (!K.hidden) allarme(r.frase, bravo);
          return r.no;
        }
        /* sotto a un commento c'è il player acceso, e sopra non ci va niente: qui diventa grande al suo posto */ R.classList.add(
          "gig",
          "arr",
          "url"
        );
        V.style.setProperty("--w", "min(230px,60vw)");
        R.scrollIntoView({ block: "nearest" });
        trema([40, 40, 40, 40, 90]);
        infuria(V, 1000);
        setTimeout(() => R.classList.remove("url"), 1300);
        /* ce l'ha con la frase, non con te */ setTimeout(
          () => {
            if (!vivo()) return;
            R.classList.remove("arr");
            fine();
            salto();
          },
          fermo() ? 0 : 1900
        );
      }
      return r.no;
    };
  let K;
  window.zapCasella = testo => {
    if (!K) {
      K = el("div", "sheet");
      K.id = "szkf";
      K.hidden = true;
      K.setAttribute("role", "dialog");
      K.setAttribute("aria-modal", "true");
      K.setAttribute("aria-label", "Chiedi a Skizzo");
      K.innerHTML = `<div class="sbox"><div class="shd"><b>Chiedi a Skizzo</b><button type="button" class="sx" data-close="szkf" aria-label="Chiudi">×</button></div><div id="szkp"></div><form novalidate><textarea maxlength="1500" placeholder="Scrivi o incolla un commento" aria-label="Il testo da far leggere a Skizzo"></textarea><button type="submit" class="btn">Fallo leggere</button></form><div id="szks"></div><p class="szn">Qui non si banna nessuno. Il testo lo legge anche un'AI: se lo ferma, lo vede chi fa DRP. <a href="privacy.html" style="color:inherit">Privacy</a></p></div>`;
      document.body.append(K);
      const a = K.querySelector("textarea"),
        P = K.querySelector("#szkp"),
        Z = K.querySelector("#szks"),
        go = K.querySelector(".btn");
      K.addEventListener("click", e => e.target === K && (K.hidden = true));
      addEventListener("keydown", e => {
        if (e.key === "Escape" && !K.hidden) K.hidden = true;
      });
      const saluta = () => {
        P.innerHTML = `<div class="szp"><div class="szv" aria-hidden="true" style="--w:min(150px,38vw)">${FACCIA}</div><div><b>Hai un dubbio?</b><p>Dallo a me prima di pubblicarlo. Se qualcuno ha scritto qualcosa che mi è scappato, incollalo qui.</p></div></div>`;
        Z.replaceChildren();
      };
      K.saluta = saluta;
      a.addEventListener("input", () => (Z.replaceChildren(), P.querySelector(".szp") && K.letto && (saluta(), (K.letto = false))));
      K.querySelector("form").addEventListener("submit", async e => {
        e.preventDefault();
        const t = window.DRPC.pulisci(a.value);
        if (!t || go.disabled) return void a.focus();
        /* senza account l'AI non risponde: si entra dal Diary */ if (window.zapOspite !== false) {
          Z.replaceChildren(el("p", "msg", "Entra nel tuo account e te lo leggo."));
          const b = el("button", "btn k", "Entra");
          b.type = "button";
          b.addEventListener("click", () => ((K.hidden = true), window.DRPENTRA ? window.DRPENTRA() : (location.hash = "#diary")));
          Z.append(b);
          return;
        }
        go.disabled = true;
        Z.replaceChildren();
        a.blur();
        K.letto = true;
        K.firstChild.scrollTop = 0;
        const r = await window.zapParere(P, t, "");
        go.disabled = false;
        if (r === null || window.DRPC.pulisci(a.value) !== t) return;
        const s = el("button", "szl", "L'ha scritto un altro? Segnalalo");
        s.type = "button";
        s.addEventListener("click", () => segnala(Z, t));
        Z.replaceChildren(s);
      });
    }
    const a = K.querySelector("textarea");
    if (testo) a.value = testo;
    K.saluta();
    K.letto = false;
    K.hidden = false;
    K.firstChild.scrollTop = 0;
  };
  /* si cerca il commento scritto proprio così: la segnalazione deve dire quale, sennò chi fa DRP non può toglierlo */ const segnala =
    async (Z, t) => {
      const C = window.zapCm;
      Z.replaceChildren(el("p", "msg", "Lo cerco tra i commenti…"));
      const L = await C.uguali(t);
      if (!L) return Z.replaceChildren(el("p", "msg", "La rete non va. Riprova tra poco."));
      if (!L.length) {
        const p = el(
            "p",
            "msg",
            "Non lo trovo scritto così. Incollalo tutto intero, o tocca Segnala sotto al commento. Se sta da un'altra parte "
          ),
          m = el("a", "", "scrivi a chi fa DRP");
        m.style.color = "#fff";
        m.href =
          "mailto:drp.italia.app@gmail.com?subject=" + encodeURIComponent("Segnalazione da Skizzo") + "&body=" + encodeURIComponent(t);
        p.append(m, ".");
        return Z.replaceChildren(p);
      }
      Z.replaceChildren(
        el("p", "msg", L.length === 1 ? "Trovato." : "Ne ho trovati " + L.length + ". Quale?"),
        ...L.map(d => {
          const r = el("div", "cat"),
            c = el("div", "cab"),
            h = el("span", "cah"),
            g = el("div", "cag"),
            p = window.DRPX.posto(d.k),
            [a, n] = window.DRPC.persona(d);
          h.append(n, el("time", "", d.t ? C.ago(d.t) : ""));
          g.append(
            window.DRPC.due(el("button", "sos si", "Segnala"), "Tocca ancora per segnalarlo", async b => {
              if (!(await C.segnala(d.id))) return false;
              b.textContent = "Segnalato, grazie";
              b.disabled = true;
              return true;
            })
          );
          c.append(h, el("small", "", p ? p.t : ""), g);
          r.append(a, c);
          return r;
        })
      );
    };
  /* le immagini pronte prima della scena */ new Image().src = "skizzo/corpo.webp?v=1";
  new MutationObserver(() => S.hidden && aperto && via()).observe(S, { attributes: true, attributeFilter: ["hidden"] });
})();
