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
    c.append(...fondo.children);
    p.className = "pgg";
    p.innerHTML = "<i></i><i></i>";
    fondo.append(c, p);
    /* scorrendo si scende dai tetti alla strada: si sposta un'immagine già pronta, non si ridisegna */
    let g = 0;
    const scendi = () => {
      g = 0;
      const h = D.documentElement.scrollHeight - innerHeight;
      c.style.transform = `translate3d(0,${(-33.333 * Math.min(1, Math.max(0, h > 0 ? 0.28 + (0.72 * scrollY) / h : 1))).toFixed(3)}%,0)`;
    };
    addEventListener("scroll", () => g || (g = requestAnimationFrame(scendi)), { passive: true });
    addEventListener("resize", scendi);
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
