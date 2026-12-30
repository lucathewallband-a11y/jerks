/* DRP di metallo (metallo.css): mette le lastre colorate dietro alla Home e le cambia mentre scorri, una sezione un colore. IN PROVA: per ora lo accende solo l'account di Luca (metalloSi in app.js) */
(() => {
  "use strict";
  const D = document;
  D.documentElement.classList.add("metallo");
  /* sezione: colore. Chi non c'è resta acciaio */
  const DOVE = { due: "#1fd476", masc: "#1fd476", ytp: "#1fd476", ctk: "#e0327c", merch: "#8fa3c4", shop: "#6f8fd0", vos: "#1fd476", trz: "#aab6cf", udg: "#e83e86", pkz: "#e83e86", lvz: "#1f8fd8", dmg: "#9a6bff", apd: "#1fd476", t10: "#c98324" };
  const fondo = D.createElement("div"),
    L = {};
  fondo.id = "mtl";
  fondo.setAttribute("aria-hidden", "true");
  for (const c of new Set(Object.values(DOVE))) {
    const i = D.createElement("i");
    i.style.setProperty("--m", c);
    fondo.append((L[c] = i));
  }
  D.body.prepend(fondo);
  const dentro = new Set();
  const vedi = () => {
    const e = [...dentro].pop(),
      c = e && DOVE[e.classList.contains("due") ? "due" : e.id];
    for (const k in L) L[k].classList.toggle("si", k === c);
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
  const m = D.querySelector('meta[name="theme-color"]');
  if (m) m.content = "#15171b";
})();
