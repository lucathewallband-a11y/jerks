// La faccia di Schizzo quando ti becca (Luca, 30 dic 2026: "deve essere un pazzo fottuto"). Si scarica solo alla prima frase da ban: la chiama app.js con zapFuria(k, motivo).
//   k 1 = fermo per 24 ore: buio, due occhi, ti arriva addosso, lo schermo trema e si riempie di vernice. Ti segue con gli occhi, e se lo tocchi urla.
//   k 2 = account eliminato: si mangia lo schermo.
// Si veste sul foglio #schizzo che c'è già in index.html: i testi li mette account.js. Urla, ma non insulta mai chi legge. Solo transform e opacity, niente lampi; con "riduci movimento" sta fermo.
(() => {
  const st = document.createElement("style");
  st.textContent = `
#schizzo.fur{background:#0a0a0b;overflow:hidden;align-items:center}
#schizzo.fur .sbox{position:relative;z-index:2;width:100%;max-width:560px;height:100%;max-height:none;border-radius:0;background:none;overflow:hidden auto;padding:calc(14px + var(--sat)) 20px calc(18px + var(--sab));animation:none;display:flex;flex-direction:column;align-items:center}
#schizzo.fur .sbox:before,#schizzo.fur .sbox:after{content:"";flex:1 0 0}
#schizzo.fur .sbox>.szf{display:none}
#schizzo.fur h3{font-size:22px;color:#fff;margin:0}
#schizzo.fur #szp{color:#d6d6da;margin-top:8px;font-size:15.500px}
#schizzo.fur .btn{margin-top:16px;flex:none;max-width:420px}
#schizzo.fur .invp{margin-top:12px}
.fu-s{position:absolute;inset:0;z-index:1;pointer-events:none}
.fu-s svg{position:absolute;overflow:visible;fill:#f6f6f7}
.fu-u{flex:none;margin:0 0 -4px;color:#fff;font:900 var(--f)/.84 Archivo,system-ui,sans-serif;font-stretch:62%;letter-spacing:-.01em;text-transform:uppercase;text-align:center;rotate:-5deg;user-select:none;-webkit-user-select:none;position:relative;z-index:2}
.fu-u span{display:inline-block;white-space:nowrap}
.fu-u i{display:inline-block;font-style:normal;rotate:var(--r)}
.fu-f{flex:none;width:min(86vw,400px,43vh);aspect-ratio:1;margin:0 auto 14px;padding:0;border:0;background:none;color:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent;touch-action:manipulation;display:block}
.fu-f svg{display:block;width:100%;height:100%;overflow:visible}
.fu-f g{transform-box:fill-box;transform-origin:50% 50%}
.fu-f .bo{transform-origin:50% 12%}
.fu-f .pu{transition:transform .09s linear}
.fu-b{position:absolute;inset:0;z-index:4;pointer-events:none}
.fu-b div{position:absolute;left:0;right:0;height:54%;background:#f6f6f7}
.fu-b div:first-child{top:0;transform:translateY(-104%)}
.fu-b div:last-child{bottom:0;transform:translateY(104%)}
.fu-b svg{position:absolute;left:0;width:100%;height:9vh;fill:#f6f6f7;display:block}
.fu-b div:first-child svg{top:99.6%}
.fu-b div:last-child svg{bottom:99.6%}
#schizzo.fuori{background:#f6f6f7}
#schizzo.fuori .fu-f,#schizzo.fuori .fu-s{display:none}
#schizzo.fuori .fu-u{color:#0a0a0b;margin-bottom:22px}
#schizzo.fuori h3{color:#0a0a0b}
#schizzo.fuori #szp,#schizzo.fuori .invp{color:#3b3b40}
#schizzo.fuori .invp a{color:#0a0a0b}
#schizzo.fuori .btn{background:#0a0a0b;color:#fff}
@media (max-height:600px){#schizzo.fur h3{font-size:19px}#schizzo.fur #szp{font-size:14.500px;line-height:1.35}#schizzo.fur .btn{margin-top:12px}#schizzo.fur .sbox{padding-top:calc(6px + var(--sat));padding-bottom:calc(8px + var(--sab))}.fu-f{width:36vh}}
`;
  document.head.append(st);
  const $ = id => document.getElementById(id),
    S = $("schizzo"),
    B = S.querySelector(".sbox"),
    fermo = () => matchMedia("(prefers-reduced-motion: reduce)").matches,
    caso = (a, b) => a + Math.random() * (b - a),
    trema = n => {
      try {
        navigator.vibrate && navigator.vibrate(n);
      } catch (_) {}
    };
  // Una macchia di vernice: n punte di lunghezza diversa, con le gocce scappate
  const macchia = (n, min, max, seme, valle = 0.8) => {
    let s = seme;
    const c = () => (s = (s * 16807) % 2147483647) / 2147483647,
      p = (a, r) => (100 + Math.cos(a) * r).toFixed(1) + " " + (100 + Math.sin(a) * r).toFixed(1);
    let d = "",
      g = "";
    const P = [...Array(n)].map((_, i) => [
        ((i + (c() - 0.5) * 0.4) / n) * 6.2832,
        min + (max - min) * (i % 2 ? c() * 0.35 : 0.45 + c() * 0.55)
      ]),
      w = 6.2832 / n;
    P.forEach(([a, r], i) => {
      const [b, q] = P[(i + 1) % n],
        z = i === n - 1 ? b + 6.2832 : b,
        m = (a + z) / 2,
        v = min * valle;
      d +=
        (i ? "" : "M" + p(a - w * 0.13, r)) +
        "Q" +
        p(a, r * 1.09) +
        " " +
        p(a + w * 0.13, r) +
        "C" +
        p(a + w * 0.16, (r + v) / 2) +
        " " +
        p(m - w * 0.12, v) +
        " " +
        p(m, v) +
        "C" +
        p(m + w * 0.12, v) +
        " " +
        p(z - w * 0.16, (q + v) / 2) +
        " " +
        p(z - w * 0.13, q);
      if (c() > 0.6)
        g += `<circle cx="${(100 + Math.cos(a) * r * 1.25).toFixed(1)}" cy="${(100 + Math.sin(a) * r * 1.25).toFixed(1)}" r="${(2 + c() * 4).toFixed(1)}"/>`;
    });
    return `<path d="${d}Z"/>` + g;
  };
  const denti = (x0, x1, y, h, n, su) => {
    let d = `M${x0} ${y}`;
    const w = (x1 - x0) / n;
    for (let i = 0; i < n; i++)
      d += `L${(x0 + w * (i + 0.5)).toFixed(1)} ${y + (su ? h : -h) * (i % 2 ? 0.72 : 1)}L${(x0 + w * (i + 1)).toFixed(1)} ${y}`;
    return d + "Z";
  };
  const FACCIA = `<svg viewBox="0 0 200 200" aria-hidden="true"><g class="tu"><g class="co" fill="#f6f6f7">${macchia(17, 80, 106, 77, 0.94)}</g>
<g class="oo"><g class="o1"><circle cx="68" cy="72" r="25" fill="#0a0a0b"/><circle cx="68" cy="72" r="20.500" fill="#f6f6f7"/><path d="M50 66l9 4M52 82l8-4M86 80l-8-4" stroke="#21e27c" stroke-width="1.800" fill="none" stroke-linecap="round"/><g class="pu"><circle cx="68" cy="72" r="6" fill="#0a0a0b"/></g></g>
<g class="o2"><circle cx="130" cy="75" r="18" fill="#0a0a0b"/><circle cx="130" cy="75" r="13.500" fill="#f6f6f7"/><g class="pu"><circle cx="130" cy="75" r="3.200" fill="#0a0a0b"/></g></g>
<path class="ci" d="M36 40L92 57l-3 10L36 54zM158 45l-48 14 4 9 46-9z" fill="#0a0a0b"/></g>
<g class="bo"><path d="M45 104Q100 92 157 102Q160 158 103 161Q42 158 45 104Z" fill="#0a0a0b"/><path d="M70 149Q86 124 105 135Q128 126 134 147Q122 157.500 103 158Q84 157 70 149Z" fill="#21e27c"/><path d="M104 138L102.500 154" stroke="#0a0a0b" stroke-width="2.500" stroke-linecap="round"/><path d="${denti(49, 154, 100.5, 19, 8, true)}" fill="#f6f6f7"/><path d="${denti(65, 140, 157, 13, 7, false)}" fill="#f6f6f7"/></g></g></svg>`;
  const URLA = {
    bestemmie: ["Beccato!", "Sciacquati la bocca!", "No no no no!", "Ma ti senti?!", "Nemmeno per scherzo!"],
    fascismo: ["Qui no!", "È finita nel '45!", "Mai più!", "Studia la storia!", "Fuori da DRP!"],
    razzismo: ["Ma che dici?!", "Siamo tutti uguali!", "Qui no!", "Rimangiatelo!", "Mai su DRP!"],
    omofobia: ["Ma che dici?!", "Ognuno ama chi vuole!", "Qui no!", "Rimangiatelo!", "Mai su DRP!"],
    minacce: ["Giù le mani!", "Ti ho visto!", "Calmati!", "Qui comando io!", "Provaci con me!"],
    abusi: ["Fuori!", "Ti ho visto!", "Mai!", "Qui no!"],
    "": ["Beccato!", "Ti ho visto!", "Così no!", "Rimangiatelo!"]
  };
  let U,
    F,
    M,
    D,
    giri = [],
    motivo = "",
    detto = 0,
    aperto = 0;
  const poi = (f, ms) => giri.push(setTimeout(f, ms));
  const anima = (e, k, o) => !fermo() && e && e.animate && e.animate(k, { easing: "ease-out", ...o });
  const urla = (t, ms = 0) => {
    U.textContent = "";
    const parole = t.split(" "),
      lungo = Math.max(...parole.map(p => p.length));
    U.style.setProperty(
      "--f",
      `min(${Math.min(27, 128 / lungo).toFixed(1)}vw, ${t.length > 14 ? 10 : 14}vh, ${Math.min(124, 700 / lungo).toFixed(0)}px)`
    );
    let n = 0;
    parole.forEach((p, j) => {
      if (j) U.append(" ");
      const s = document.createElement("span");
      [...p].forEach(c => {
        const i = document.createElement("i");
        i.textContent = c;
        i.style.setProperty("--r", caso(-7, 7).toFixed(1) + "deg");
        s.append(i);
        anima(
          i,
          [
            { transform: "scale(3.4)", opacity: 0 },
            { transform: "scale(.86)", opacity: 1, offset: 0.7 },
            { transform: "none", opacity: 1 }
          ],
          { duration: 230, delay: ms + n++ * 34, fill: "backwards" }
        );
      });
      U.append(s);
    });
  };
  const scossa = (g = 1) =>
    anima(
      B,
      [...Array(9)].map((_, i) => ({
        transform:
          i === 8
            ? "none"
            : `translate(${(caso(-13, 13) * g * (1 - i / 9)).toFixed(1)}px,${(caso(-12, 12) * g * (1 - i / 9)).toFixed(1)}px) rotate(${(caso(-1.6, 1.6) * g * (1 - i / 9)).toFixed(2)}deg)`
      })),
      { duration: 460, easing: "linear" }
    );
  const spruzza = (x, y, d, ms = 0) => {
    const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    s.setAttribute("viewBox", "0 0 200 200");
    s.innerHTML = macchia(9 + Math.floor(caso(0, 7)), 44, 98, Math.floor(caso(1, 1e6)));
    s.style.cssText = `width:${d}px;height:${d}px;left:${x - d / 2}px;top:${y - d / 2}px;rotate:${caso(0, 360).toFixed(0)}deg`;
    M.append(s);
    while (M.children.length > 16) M.firstChild.remove();
    anima(s, [{ transform: "scale(0)" }, { transform: "scale(1.18)", offset: 0.6 }, { transform: "none" }], {
      duration: 240,
      delay: ms,
      fill: "backwards"
    });
  };
  const bocca = n =>
    anima(
      F.querySelector(".bo"),
      [...Array(n * 2 + 1)].map((_, i) => ({ transform: i % 2 ? "scale(.94,.5)" : "scale(1.05,1.08)" })),
      { duration: n * 170, easing: "ease-in-out" }
    );
  /* gli tremano gli occhi, scatta di lato, apre la bocca: a caso, mai due volte uguale */ const tic = () => {
    if (S.hidden) return via();
    const t = F.querySelector(".tu"),
      q = Math.floor(caso(0, 4));
    if (q === 0)
      anima(t, [{ transform: "none" }, { transform: `rotate(${caso(-16, 16)}deg) scale(1.07)` }, { transform: "none" }], { duration: 260 });
    if (q === 1)
      anima(
        t,
        [...Array(7)].map((_, i) => ({ transform: i % 6 ? `translate(${caso(-3, 3)}px,${caso(-3, 3)}px)` : "none" })),
        { duration: 330, easing: "linear" }
      );
    if (q === 2) bocca(3);
    if (q === 3)
      anima(
        F.querySelector(".o1"),
        [{ transform: "none" }, { transform: "scale(1.32)" }, { transform: "scale(.8)" }, { transform: "none" }],
        { duration: 420 }
      );
    poi(tic, caso(500, 1500));
  };
  const guarda = (x, y) => {
    if (!F) return;
    F.querySelectorAll(".pu").forEach((p, i) => {
      const r = p.parentNode.getBoundingClientRect(),
        a = Math.atan2(y - r.top - r.height / 2, x - r.left - r.width / 2),
        m = i ? 7.5 : 12;
      p.style.transform = `translate(${(Math.cos(a) * m).toFixed(1)}px,${(Math.sin(a) * m).toFixed(1)}px)`;
    });
  };
  const segue = e => guarda(e.clientX, e.clientY);
  const tocca = e => {
    const L = URLA[motivo] || URLA[""];
    detto = (detto + 1) % L.length;
    urla(L[detto]);
    bocca(3);
    scossa(0.7);
    trema([30, 30, 60]);
    anima(
      F,
      [
        { transform: "none" },
        { transform: "scale(1.2,.72)" },
        { transform: "scale(.86,1.2)" },
        { transform: "scale(1.05,.96)" },
        { transform: "none" }
      ],
      { duration: 420 }
    );
    const w = innerWidth,
      h = innerHeight;
    spruzza(Math.random() < 0.5 ? caso(-10, w * 0.1) : caso(w * 0.9, w + 10), caso(0, h * 0.5), caso(60, 130));
  };
  const via = () => {
    giri.forEach(clearTimeout);
    giri = [];
    removeEventListener("pointermove", segue);
    [U, F, M, D].forEach(e => e && e.remove());
    U = F = M = D = null;
    S.classList.remove("fur", "fuori");
    aperto = 0;
  };
  /* il video che suona sotto si ferma: Schizzo copre tutto, e sopra a un player acceso non ci va niente */ const zitti = () =>
    document.querySelectorAll('iframe[src*="youtube"]').forEach(f => {
      try {
        f.contentWindow.postMessage('{"event":"command","func":"pauseVideo","args":""}', "*");
      } catch (_) {}
    });
  // I testi e il tasto arrivano dopo l'urlo, ma ci sono da subito per chi usa il lettore di schermo
  const testi = ms =>
    [$("szt"), $("szp"), $("szo"), $("sze")].forEach((e, i) =>
      anima(
        e,
        [
          { transform: "translateY(26px)", opacity: 0 },
          { transform: "none", opacity: 1 }
        ],
        { duration: 300, delay: ms + i * 70, fill: "backwards" }
      )
    );
  const fuori = () => {
    S.classList.add("fuori");
    urla("Sei fuori.");
    trema(200);
  };
  window.zapSchizzo = (k, perche) => {
    if (aperto) via();
    aperto = k;
    motivo = perche || "";
    detto = 0;
    zitti();
    S.classList.add("fur");
    U = document.createElement("div");
    U.className = "fu-u";
    U.setAttribute("aria-hidden", "true");
    F = document.createElement("button");
    F.type = "button";
    F.className = "fu-f";
    F.setAttribute("aria-label", "Schizzo, il guardiano di DRP");
    F.innerHTML = FACCIA;
    F.addEventListener("click", tocca);
    M = document.createElement("div");
    M.className = "fu-s";
    B.prepend(U, F);
    S.prepend(M);
    B.scrollTop = 0;
    const w = innerWidth,
      h = innerHeight,
      L = URLA[motivo] || URLA[""];
    if (fermo()) {
      if (k === 2) return fuori();
      urla(L[0]);
      [
        [0, 0.04],
        [1, 0.12],
        [0, 0.6],
        [1, 0.52]
      ].forEach(([x, y]) => spruzza(w * x, h * y, 130));
      return;
    }
    addEventListener("pointermove", segue);
    /* 1. il buio e due occhi che ti cercano */ const co = F.querySelector(".co"),
      bo = F.querySelector(".bo"),
      oo = F.querySelector(".oo"),
      BUIO = 620;
    [co, bo].forEach(e => anima(e, [{ opacity: 0 }, { opacity: 0 }], { duration: BUIO, fill: "backwards" }));
    F.querySelector(".ci").animate &&
      anima(oo, [{ transform: "scale(1,0)" }, { transform: "none", offset: 0.25 }, { transform: "none" }], { duration: 420 });
    [
      [0, h * 0.4],
      [w, h * 0.4],
      [w / 2, h]
    ].forEach(([x, y], i) => poi(() => guarda(x, y), 60 + i * 190));
    /* 2. ti arriva addosso */ anima(
      F,
      [
        { transform: "scale(.72)", offset: 0 },
        { transform: "scale(.6)", offset: 0.62, easing: "cubic-bezier(.7,0,1,.6)" },
        { transform: "scale(3.3) rotate(9deg)", offset: 0.8 },
        { transform: "scale(.82) rotate(-7deg)", offset: 0.92 },
        { transform: "none", offset: 1 }
      ],
      { duration: 1000, easing: "linear" }
    );
    poi(() => {
      scossa(1.5);
      trema([90, 40, 160, 40, 90]);
      const G = Math.min(w, 700);
      [
        [0.02, 0.03, 0.42],
        [0.98, 0.09, 0.34],
        [0, 0.42, 0.24],
        [1, 0.38, 0.3],
        [-0.02, 0.74, 0.1],
        [1.02, 0.68, 0.1],
        [0.12, 0.98, 0.3],
        [0.94, 0.99, 0.36]
      ].forEach(([x, y, d], i) => spruzza(w * x, h * y, G * d, i * 38));
      bocca(6);
    }, 800);
    urla(L[0], 860);
    if (k === 1) {
      testi(1500);
      poi(tic, 2100);
      return;
    }
    /* 3. account eliminato: si mangia lo schermo in due morsi */ testi(3500);
    D = document.createElement("div");
    D.className = "fu-b";
    const z = su => `<svg viewBox="0 0 120 20" preserveAspectRatio="none"><path d="${denti(0, 120, su ? 0 : 20, 19, 9, su)}"/></svg>`;
    D.innerHTML = `<div>${z(true)}</div><div>${z(false)}</div>`;
    S.append(D);
    [...D.children].forEach((e, i) => {
      const f = i ? 104 : -104,
        y = v => ({ transform: `translateY(${(f * v).toFixed(1)}%)` });
      const a = anima(
        e,
        [
          { ...y(1.2), offset: 0 },
          { ...y(0.36), offset: 0.2 },
          { ...y(0.62), offset: 0.42 },
          { ...y(0), offset: 0.6 },
          { ...y(0), offset: 0.74 },
          { ...y(1.2), offset: 1 }
        ],
        { duration: 1500, delay: 1900, easing: "ease-in", fill: "both" }
      );
      if (a && i) a.onfinish = () => D && (D.remove(), (D = null));
    });
    poi(() => scossa(1), 2200);
    poi(() => {
      trema([120, 60, 200]);
      fuori();
    }, 2850);
  };
  new MutationObserver(() => S.hidden && aperto && via()).observe(S, { attributes: true, attributeFilter: ["hidden"] });
})();
