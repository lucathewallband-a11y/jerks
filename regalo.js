/* LA CARTA IN REGALO PER IL 2027 (Luca, 31 dic 2026: "se sei un utente registrato prima della mezzanotte, ti esce appena apri drop una schermata dove puoi scegliere una carta", "scrivi il nome del tuo artista, te le scegli tra le varie carte... come regalo di buon anno nuovo").
   Una sola a testa, tra Gold, Trap, Punk e Lava: niente Carte base, Fusioni o Leggendarie. Chi ha il biglietto e se l'ha già usato lo dice Firestore ("regali/{utente}", account.js), non il telefono. Chi chiude senza scegliere la ritrova alla prossima apertura, fino al 6 gennaio.
   DRPRGL(D): D = {carte, ha: chiavi che ha già, html, chiave, scegli: c => Promise, fatta: c => {}, prova}. Finita la festa si possono togliere questo file, regalo.css e i pezzi "regalo" in app.js e account.js. */
(() => {
  const NOMI = { gold: "Gold", trap: "Trap", punk: "Punk", lava: "Lava" },
    piatto = s =>
      s
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .replace(/[^\p{L}\p{N}]/gu, ""),
    PASSO = 24;
  window.DRPRGL = D => {
    if (document.getElementById("rgl")) return;
    const o = document.createElement("div"),
      q = s => o.querySelector(s),
      prima = document.activeElement,
      /* il nome senza spazi e accenti: "tha supreme" e "thasupreme" sono la stessa ricerca */ C = D.carte.map(c => ({ c, n: piatto(c.a), k: D.chiave(c) })),
      vers = a => C.filter(x => x.c.a === a);
    let m = "",
      L = C,
      n = 0,
      sua = null,
      invia = false;
    o.id = "rgl";
    o.tabIndex = -1;
    o.className = "sheet";
    o.setAttribute("role", "dialog");
    o.setAttribute("aria-modal", "true");
    o.setAttribute("aria-labelledby", "rglt");
    o.innerHTML = `<div class="rgs"><div class="rgt"><h2 id="rglt">Buon 2027.<b>Una carta è tua.</b></h2><button type="button" class="rgx">Dopo</button></div><p>${D.prova ? "Prova: non salva niente." : "Te la regala DRP. Scegli il tuo artista: è una sola, e resta tua per sempre."}</p><div class="rgf"><input type="search" placeholder="Scrivi il tuo artista" maxlength="30" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="search" aria-label="Scrivi il tuo artista"><div class="rgm" role="group" aria-label="Tipo di carta">${[["", "Tutte"], ...Object.entries(NOMI)].map(([k, t]) => `<button type="button" data-m="${k}" aria-pressed="${!k}">${t}</button>`).join("")}</div></div><div class="rgg"></div><div class="rgn" role="status" hidden>Nessuna carta con questo nome.</div><i class="rgq" aria-hidden="true"></i></div><div class="rgd" hidden><div class="rgc"></div><div class="rgv" role="group" aria-label="Le sue carte"></div><p role="status"></p><div class="rgb"><button type="button" class="btn">Prendila</button><button type="button" class="btn k">Ne guardo altre</button></div></div>`;
    const S = q(".rgs"),
      G = q(".rgg"),
      X = q(".rgd"),
      T = q(".rgd p"),
      B = q(".rgb .btn"),
      /* un po' alla volta: tutte insieme sono centinaia di foto */ altre = () => {
        const P = L.slice(n, n + PASSO);
        G.insertAdjacentHTML("beforeend", P.map((x, i) => `<button type="button" data-i="${C.indexOf(x)}"${D.ha.has(x.k) ? " disabled" : ""}>${D.html(x.c, n + i)}</button>`).join(""));
        [...G.children].slice(n).forEach((b, i) => b.setAttribute("aria-label", `${P[i].c.a}, carta ${NOMI[P[i].c.k]}${b.disabled ? ", ce l'hai già" : ""}`));
        n += P.length;
      },
      filtra = () => {
        const t = piatto(q("input").value);
        L = C.filter(x => (!m || x.c.k === m) && x.n.includes(t));
        /* chi comincia così sta davanti */ if (t) L.sort((a, b) => b.n.startsWith(t) - a.n.startsWith(t));
        n = 0;
        G.innerHTML = "";
        altre();
        q(".rgn").hidden = !!L.length;
        o.dataset.k = m;
      },
      /* la carta in grande, con le altre versioni dello stesso artista */ grande = x => {
        sua = x;
        o.dataset.k = x.c.k;
        const c = q(".rgc").cloneNode(false);
        c.innerHTML = D.html(x.c, 0);
        q(".rgc").replaceWith(c);
        const V = vers(x.c.a);
        q(".rgv").hidden = V.length < 2;
        q(".rgv").innerHTML = V.map(y => `<button type="button" data-i="${C.indexOf(y)}" aria-pressed="${y === x}"${D.ha.has(y.k) ? " disabled" : ""}>${NOMI[y.c.k]}</button>`).join("");
        T.textContent = "Una sola. Dopo non si cambia.";
        B.textContent = "Prendila";
        B.disabled = false;
        S.inert = true;
        if (X.hidden) {
          X.hidden = false;
          B.focus({ preventScroll: true });
        }
      },
      indietro = () => {
        if (invia) return;
        X.hidden = true;
        S.inert = false;
        o.dataset.k = m;
        const b = sua && G.querySelector(`[data-i="${C.indexOf(sua)}"]`);
        if (b) b.focus({ preventScroll: true });
      },
      chiudi = () => {
        occhio.disconnect();
        removeEventListener("keydown", tasto, true);
        removeEventListener("hashchange", chiudi);
        o.remove();
        if (prima && prima.isConnected) prima.focus({ preventScroll: true });
      },
      tasto = e => {
        if (e.key !== "Escape") return;
        e.stopPropagation();
        if (invia) return;
        X.hidden ? chiudi() : indietro();
      },
      occhio = new IntersectionObserver(E => E.some(e => e.isIntersecting) && n < L.length && altre(), { root: S, rootMargin: "600px" });
    o.addEventListener("click", async e => {
      const b = e.target.closest("button");
      if (!b || b.disabled || invia) return;
      if (b.dataset.i) return grande(C[+b.dataset.i]);
      if (b.matches(".rgx")) return chiudi();
      if (b.dataset.m !== undefined) {
        m = b.dataset.m;
        o.querySelectorAll("[data-m]").forEach(y => y.setAttribute("aria-pressed", y === b));
        filtra();
        return;
      }
      if (b !== B) return indietro();
      invia = true;
      B.disabled = true;
      B.textContent = "Un attimo…";
      o.querySelectorAll(".rgv button, .rgb .k").forEach(y => (y.disabled = true));
      const c = sua.c;
      let no = "";
      try {
        no = (await D.scegli(c)) || "";
      } catch (_) {
        no = "Non è andata. Controlla la rete e riprova.";
      }
      invia = false;
      if (!o.isConnected) return no || D.fatta(c);
      if (no) {
        grande(sua);
        q(".rgb .k").disabled = false;
        T.textContent = no;
        return;
      }
      chiudi();
      D.fatta(c);
    });
    q("input").addEventListener("input", filtra);
    q("input").addEventListener("keydown", e => e.key === "Enter" && e.target.blur());
    filtra();
    document.body.append(o);
    occhio.observe(q(".rgq"));
    addEventListener("keydown", tasto, true);
    addEventListener("hashchange", chiudi);
    o.focus({ preventScroll: true });
  };
})();
