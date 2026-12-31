/* Il giro del DROP (Luca, 31 dic 2026: "ti porta sulla schermata del drop, quello verde, e ti spiega le varie cose, attenzionando con le gocce i vari tasti, con delle scritte che non siano troppo invasive, in modo lineare").
   Lo fa lui, col cappuccio: calmo, riservato, una cosa alla volta. Una goccia cade sul tasto vero, lui lo guarda e dice una frase. Se lo tocchi hai capito e si va avanti; se no c'è "Avanti".
   Non copre mai il video né i tasti: la frase cerca da sola il posto libero più vicino, e se non c'è prende quello del titolo.
   Mentre c'è il giro il body ha la classe "dgiro": l'altra sta ferma. Si apre con window.DRPGIRO(passo) (app.js), solo in #drop. */
(() => {
  "use strict";
  const $ = i => document.getElementById(i),
    qs = s => document.querySelector(s),
    fermo = matchMedia("(prefers-reduced-motion:reduce)").matches,
    OCCHI = {
      "": "M-23-11Q-16-14-4-14L15-15Q25-15 24-6Q22 6 14 11Q-2 18-15 12Q-25 5-23-11z",
      felice: "M-24 7Q-16-14 1-14Q18-14 24 7Q12-2 0-2Q-13-2-24 7z"
    },
    GOCCIA = '<svg viewBox="4 1 16 22"><path d="M12 1.8c3.6 4.6 7.4 8.6 7.4 13a7.4 7.4 0 0 1-14.8 0c0-4.4 3.8-8.4 7.4-13z"/></svg>',
    si = i => () => $(i).getBoundingClientRect().width > 0;
  let D0 = "";
  const droppato = () => $("zdr").classList.contains("on"),
    diary = () => qs('nav.tab a[href="#diary"]');
  /* [nome, dove cade la goccia, frase, serve?, quando è fatto da solo, cosa fa "Avanti"] */
  const PASSI = [
    ["ciao", null, "Questo è il DROP. Un video, poi un altro. Te lo spiego con calma."],
    ["audio", () => $("unm"), "Prima l'audio. Tocca qui.", si("unm"), () => !si("unm")()],
    ["scorri", () => $("dropb"), "Non ti prende? Scorri in su. Ne arriva un altro.", null, () => window.zapCurId() !== D0, () => $("feed").scrollBy({ top: $("feed").clientHeight, behavior: "smooth" })],
    ["droppa", () => $("zdr"), "Ti gasa? Droppalo. Vuol dire: questo è mio.", null, droppato],
    ["diary", diary, () => (droppato() ? "Visto dov'è caduto? Nel tuo Diary. I tuoi drop stanno lì." : "Quello che droppi cade qui, nel tuo Diary.")],
    ["carte", diary, "Da lì punti sull'artista, e se in tanti ci credono vinci la sua Gold. Le carte base sono più facili: droppi in DROP CURIOSITY e sono tue."],
    ["cuore", () => $("zfav"), "Il cuore è per te: lo salvi e lo ritrovi. Il drop è per tutti.", si("zfav")],
    ["commenti", () => $("zcom"), "Qui dici la tua. Può anche non piacerti, basta dirlo bene.", si("zcom")],
    ["condividi", () => $("zshare"), "E questo lo mandi a chi lo deve sentire.", si("zshare")],
    ["fine", null, "Tutto qui. Io parlo poco. Quando esci mi trovi nella barra."]
  ];
  let E = null;
  const chiudi = () => {
    if (!E) return;
    clearInterval(E.T);
    clearTimeout(E.t);
    removeEventListener("keydown", tasti, true);
    removeEventListener("resize", metti);
    document.body.classList.remove("dgiro", "dgtit");
    E.f.remove();
    E.g.remove();
    E = null;
  };
  const tasti = e => {
    if (e.key !== "Escape") return;
    e.stopPropagation();
    chiudi();
  };
  const rett = e => {
    const r = e && e.getBoundingClientRect();
    return r && r.width > 1 && r.height > 1 && getComputedStyle(e).visibility !== "hidden" ? r : null;
  };
  const slide = () =>
    [...document.querySelectorAll("#slides .sl")].find(s => Math.abs(s.getBoundingClientRect().top - $("feed").getBoundingClientRect().top) < 60);
  /* il posto libero più vicino al tasto: mai sul video, mai sui tasti, mai sulla barra */
  const cerca = titolo => {
    const O = ["tv", "zout", "snd", "unm", "zdr", "zfav", "zcom", "zshare", "ztip", "zsrc", "zprog"].map(i => rett($(i))).filter(Boolean),
      s = slide(),
      m = 8,
      b = E.meta && rett(E.meta),
      dock = rett(qs(".dock")),
      lato = dock && dock.height > innerHeight * 0.6;
    s && O.push(rett(s.querySelector(".vid")));
    s && titolo && O.push(rett(s.querySelector(".info")));
    const L = lato ? dock.right + m : m,
      G = dock && !lato ? dock.top - m : innerHeight - m,
      P = O.filter(Boolean),
      cx = b ? b.left + b.width / 2 : innerWidth / 2,
      cy = b ? b.top + b.height / 2 : innerHeight * 0.7;
    let meglio = null;
    for (const w of [270, 236, 206, 180, 158, 146, 330]) {
      if (w > innerWidth - L - m) continue;
      E.f.style.width = w + "px";
      const h = E.f.offsetHeight;
      for (let y = m; y + h <= G; y += 6)
        for (let x = L; x + w <= innerWidth - m; x += 6) {
          if (P.some(r => x < r.right + 7 && x + w > r.left - 7 && y < r.bottom + 7 && y + h > r.top - 7)) continue;
          /* vicino al tasto, e non troppo stretta */
          const d = Math.hypot(Math.max(x - cx, 0, cx - x - w), Math.max(y - cy, 0, cy - y - h)) + Math.abs(270 - w) * 0.35;
          if (!meglio || d < meglio.d) meglio = { x, y, w, h, d };
        }
    }
    return meglio;
  };
  const metti = () => {
    if (!E) return;
    const r = E.meta && rett(E.meta);
    /* schermi piccoli: prima si prende il posto del titolo, poi si scrive anche più piccolo */
    let p = null;
    for (const [titolo, stretta] of [
      [true, false],
      [false, false],
      [true, true],
      [false, true]
    ]) {
      E.f.classList.toggle("st", stretta);
      if ((p = cerca(titolo))) {
        document.body.classList.toggle("dgtit", !titolo);
        break;
      }
    }
    E.f.classList.toggle("su", !!p);
    if (p) {
      E.f.style.width = p.w + "px";
      E.f.style.transform = `translate(${p.x}px,${p.y}px)`;
    }
    E.g.hidden = !r;
    if (!r || !p) return;
    E.g.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`;
    /* guarda il tasto */
    const a = Math.atan2(r.top + r.height / 2 - p.y - 30, r.left + r.width / 2 - p.x - 30);
    E.f.querySelector(".dg-o").style.transform = `translate(${Math.cos(a) * 12}px,${Math.sin(a) * 9}px)`;
  };
  const occhi = u => E && E.f.querySelectorAll(".dg-l path").forEach(e => e.setAttribute("d", OCCHI[u]));
  const impronta = () =>
    [E.meta, $("tv"), $("zdr"), $("zshare")].map(e => {
      const r = e && e.getBoundingClientRect();
      return r ? [r.left | 0, r.top | 0, r.width | 0, r.height | 0] : 0;
    }).join();
  const mostra = n => {
    while (PASSI[n] && PASSI[n][3] && !PASSI[n][3]()) n++;
    const P = PASSI[n];
    if (!P) return chiudi();
    clearTimeout(E.t);
    E.n = n;
    E.va = false;
    E.nato = Date.now();
    E.meta = P[1] ? P[1]() : null;
    D0 = window.zapCurId();
    E.gia = !!(P[4] && P[4]());
    const ultimo = P[0] === "fine",
      B = ultimo
        ? [["Il resto dell'app", () => (chiudi(), window.zapGoccia.resto())], ["Resto qui", chiudi]]
        : [[n ? "Avanti" : "Vai", () => (P[5] && P[5](), avanti())], ["Basta così", chiudi]];
    E.f.classList.remove("su");
    E.f.querySelector("p").textContent = typeof P[2] === "function" ? P[2]() : P[2];
    E.f.querySelector(".dg-o").style.transform = "";
    E.f.querySelector(".dg-b").replaceChildren(
      ...B.map(([t, f]) => {
        const b = document.createElement("button");
        b.type = "button";
        b.textContent = t;
        b.addEventListener("click", f);
        return b;
      })
    );
    occhi(ultimo ? "felice" : "");
    /* la goccia ricomincia a cadere sul tasto nuovo */
    const g = E.g.cloneNode(true);
    E.g.replaceWith(g);
    E.g = g;
    g.dataset.p = P[0];
    E.dove = impronta();
    metti();
  };
  const avanti = (dopo = 0) => {
    if (!E || E.va) return;
    E.va = true;
    occhi("felice");
    E.g.hidden = true;
    E.t = setTimeout(() => E && mostra(E.n + 1), dopo || (fermo ? 0 : 260));
  };
  const occupato = () => document.body.classList.contains("cmon") || !!qs("#drp,.sheet:not([hidden]),#dpkeep,.gs-l") || !$("oro").hidden;
  const giro = () => {
    if (location.hash !== "#drop" || !$("zap").classList.contains("on")) return Date.now() - E.apre > 1500 && chiudi();
    const o = occupato();
    E.f.classList.toggle("via", o);
    E.g.classList.toggle("via", o);
    if (o) return;
    const P = PASSI[E.n];
    /* "Droppata!" finisce la sua scena, poi si va avanti */
    if (!E.va && P[4] && !E.gia && P[4]()) return avanti(P[0] === "droppa" ? 500 : 420);
    const d = impronta();
    if (d !== E.dove) {
      E.dove = d;
      metti();
    }
  };
  window.DRPGIRO.apri = passo => {
    chiudi();
    const f = document.createElement("div"),
      g = document.createElement("div");
    f.id = "dgf";
    f.setAttribute("role", "dialog");
    f.setAttribute("aria-label", "Come funziona il DROP");
    f.innerHTML = `<span class="dg-l" aria-hidden="true"><img src="goccia/felpa-verde.webp?v=96" alt=""><svg viewBox="0 0 460 552"><g class="dg-o"><g class="dg-s"><g transform="translate(186 280) scale(-1 1)"><path/></g><g transform="translate(273 280)"><path/></g></g></g></svg></span><p aria-live="polite"></p><div class="dg-b"></div>`;
    g.className = "dg-g";
    g.setAttribute("aria-hidden", "true");
    g.innerHTML = `<i class="dg-a"></i><i class="dg-c">${GOCCIA}</i>`;
    $("zap").append(f);
    /* sopra alla barra in basso, se no sul Diary non si vedrebbe */ document.body.append(g);
    ["click", "pointerup", "touchend"].forEach(k => f.addEventListener(k, e => e.stopPropagation()));
    document.body.classList.add("dgiro");
    E = { f, g, n: 0, apre: Date.now() };
    addEventListener("keydown", tasti, true);
    addEventListener("resize", metti);
    /* i tasti che non dicono da soli di essere stati toccati */
    E.T = setInterval(giro, 200);
    mostra(Math.max(0, PASSI.findIndex(p => p[0] === passo)));
  };
  ["zfav", "zcom", "zshare"].forEach(i =>
    $(i).addEventListener("click", () => E && E.meta === $(i) && setTimeout(() => {
      /* se si è aperto un foglio si aspetta che lo chiuda */
      const t = setInterval(() => {
        if (E && occupato()) return;
        clearInterval(t);
        avanti(500);
      }, 200);
    }, 350))
  );
})();
