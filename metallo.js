/* DRP di metallo (metallo.css): mette le lastre colorate dietro alla Home e le cambia mentre scorri, una sezione un colore */
(() => {
  "use strict";
  const D = document;
  /* sezione: colore. Chi non c'è resta acciaio */
  const DOVE = { due: "#1fd476", masc: "#1fd476", ytp: "#1fd476", ctk: "#e0327c", merch: "#8fa3c4", shop: "#6f8fd0", vos: "#1fd476", cuho: "#b8741a", trz: "#aab6cf", udg: "#e83e86", pkz: "#e83e86", lvz: "#1f8fd8", dmg: "#9a6bff", apd: "#1fd476", t10: "#c98324", cadp: "#c98324", scout: "#c98324" };
  const fondo = D.createElement("div"),
    L = {};
  fondo.id = "mtl";
  fondo.setAttribute("aria-hidden", "true");
  for (const c of new Set(Object.values(DOVE))) {
    const i = D.createElement("i");
    i.style.setProperty("--m", c);
    fondo.append((L[c] = i));
  }
  /* il mondo di pioggia (pioggia.css): la città sta qui dietro, le lastre diventano la luce che prende il colore della sezione */
  if (D.documentElement.classList.contains("notte")) {
    const c = D.createElement("div"),
      p = D.createElement("div");
    c.id = "citta";
    const luci = D.createElement("div");
    luci.className = "luci";
    luci.append(...fondo.children);
    c.append(luci);
    c.insertAdjacentHTML("beforeend", '<div class="onda"></div><div class="nebbia"></div><div class="bagliore"></div><div class="cerchi">' + [[8, 4, 0], [58, 7, 0.9], [34, 2, 1.7], [76, 3, 2.2], [20, 9, 1.3]].map(([x, y, t]) => `<b style="left:${x}%;bottom:${y}%;animation-delay:-${t}s"></b>`).join("") + "</div>");
    p.className = "pgg";
    p.innerHTML = "<i></i><i></i>";
    const v = D.createElement("div");
    v.className = "velo";
    fondo.append(c, v, p);
    /* si parte dalla strada, coi riflessi, e scorrendo si sale verso i tetti: si sposta un'immagine già pronta, non si ridisegna */
    let g = 0,
      lato = 0;
    const scendi = () => {
      g = 0;
      v.style.opacity = Math.min(1, scrollY / innerHeight).toFixed(2); // all'apertura è accesa, più giù si abbassa: lì si legge
      const h = D.documentElement.scrollHeight - innerHeight;
      c.style.transform = `translate3d(${lato}%,${(-33.333 * Math.min(1, Math.max(0, h > 0 ? 1 - (0.8 * scrollY) / h : 1))).toFixed(3)}%,0)`;
    };
    addEventListener("scroll", () => g || (g = requestAnimationFrame(scendi)), { passive: true });
    addEventListener("resize", scendi);
    /* con un'altra pagina sopra la città non si vede: si ferma */
    addEventListener("hashchange", () => setTimeout(() => fondo.classList.toggle("sotto", !!D.querySelector(".mvp.on, .dv.on")), 400));
    /* col mouse la città si sposta appena, come quando giri la testa */
    if (matchMedia("(hover:hover) and (prefers-reduced-motion:no-preference)").matches) addEventListener("pointermove", e => ((lato = ((0.5 - e.clientX / innerWidth) * 3.4).toFixed(2)), g || (g = requestAnimationFrame(scendi))), { passive: true });
    /* se il telefono fatica mentre scorri, pioggia e luci si fermano da sole (.piano) e non ripartono */
    let n = 0,
      t0 = 0,
      lenti = 0;
    const conta = t => {
      if (t0 && t - t0 < 400) {
        n++;
        if (t - t0 > 27) lenti++;
      }
      t0 = t;
      if (n < 90) return requestAnimationFrame(conta);
      if (lenti > 40) return fondo.classList.add("piano");
      n = lenti = t0 = 0;
      setTimeout(() => addEventListener("scroll", () => requestAnimationFrame(conta), { once: true, passive: true }), 4000);
    };
    addEventListener("scroll", () => requestAnimationFrame(conta), { once: true, passive: true });
    scendi();
  }
  D.body.prepend(fondo);
  const dentro = new Set();
  const vedi = () => {
    const e = [...dentro].pop(),
      c = e && DOVE[e.classList.contains("due") ? "due" : e.id];
    for (const k in L) L[k].classList.toggle("qui", k === c); // un nome solo suo: con "si", usato in un :has(), ogni cambio faceva ricontrollare tutta la pagina
  };
  /* conta la sezione che passa a metà schermo */
  const o = new IntersectionObserver(
    E => {
      E.forEach(e => dentro[e.isIntersecting ? "add" : "delete"](e.target));
      vedi();
    },
    { rootMargin: "-48% 0px -48% 0px" }
  );
  for (const k in DOVE) {
    const e = k === "due" ? D.querySelector(".due") : D.getElementById(k);
    e && o.observe(e);
  }
  /* Le sezioni lontane si spengono (Luca, 31 dic 2026: "non devono esserci rallentamenti"): il posto resta identico, ma il telefono non disegna, non anima e non tiene in memoria quello che non vedi. Tornano prima di arrivarci */
  const m = D.querySelector("main.wrap"),
    s = new IntersectionObserver(E =>
        E.forEach(e => {
          /* mai le carte ritagliate con la maschera (le Leggendarie già tagliate, .tg, sì): Safari, quando le riaccende, perde la sagoma che ritaglia il volto e lascia un buco (iPhone di Luca, 31 dic 2026) */
          const via = !e.isIntersecting && !e.target.querySelector(".dc, .lgf img:not(.tg)");
          if (e.target.classList.contains("lont") === via) return;
          e.target.classList.toggle("lont", via);
          dispatchEvent(new CustomEvent("drp-lont", { detail: [e.target, via] })); // la vernice (liquido.js) guarda solo le vicine
        }), { rootMargin: "1100px 0px" });
  /* il punto a goccia di ogni capitolo cade una volta sola, quando lo raggiungi */
  if (m && !matchMedia("(prefers-reduced-motion:reduce)").matches) {
    const c = new IntersectionObserver(E => E.forEach(e => e.isIntersecting && (c.unobserve(e.target), e.target.classList.replace("su", "giu"))), { rootMargin: "0px 0px -18% 0px" });
    m.querySelectorAll(".at").forEach(e => (e.classList.add("su"), c.observe(e)));
  }
  if (m) {
    const nuove = L => L.forEach(e => e.nodeType === 1 && s.observe(e));
    nuove([...m.children].flatMap(e => (e.id === "rows" ? [...e.children] : [e])));
    const nate = new MutationObserver(M => M.forEach(x => nuove(x.addedNodes)));
    [m, D.getElementById("rows")].forEach(e => e && nate.observe(e, { childList: true }));
  }
})();
