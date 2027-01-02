/* IL TRAILER DI DRP (Luca, 2 gen 2027: "il video di presentazione di quando uno apre Drop per la prima volta, gli racconti la storia e poi mettila in testa come se fosse il trailer").
   - La prima volta che si apre DRP parte lui al posto dell'intro: finisce sullo stesso logo, quindi mai due film di fila. Dalla seconda volta c'è l'intro corta.
   - In testa alla Home c'è la finestra (#trl) per rivederlo e mandarlo: il link è trailer/, una pagina che vive da sola.
   I telefoni non fanno partire i video con l'audio: parte muto, con le scritte, e "Audio" lo accende da capo.
   Va caricato prima di intro.js. Il film e le immagini li fa /mnt/project-files/jerks/trailer/. */
(() => {
  "use strict";
  const D = document,
    FILM = "trailer/trailer.mp4?v=3",
    PRIMO = "trailer/inizio.webp?v=2",
    VISTO = "jerks-trailer";
  const sa = (k, v) => {
    try {
      localStorage.setItem(k, v);
    } catch (_) {}
  };
  let su = null;
  /* apre il film a tutto schermo. o.audio: si parte con l'audio (solo dopo un tocco); o.fine: cosa fare quando si chiude; o.attesa: dopo quanti ms senza immagini si lascia perdere */
  const apri = (o = {}) => {
    if (su) return;
    const e = (su = D.createElement("div")),
      torna = D.activeElement;
    e.id = "trf";
    e.setAttribute("role", "dialog");
    e.setAttribute("aria-modal", "true");
    e.setAttribute("aria-label", "Il trailer di DRP");
    e.tabIndex = -1;
    e.innerHTML = `<div class="trf-s"></div><video playsinline preload="auto" disableremoteplayback></video><button type="button" class="trf-a">Audio</button><button type="button" class="trf-x">Salta</button><i></i>`;
    const v = e.querySelector("video"),
      a = e.querySelector(".trf-a"),
      x = e.querySelector(".trf-x"),
      b = e.querySelector("i"),
      st = D.createElement("style");
    e.querySelector(".trf-s").style.backgroundImage = `url("${PRIMO}")`;
    v.poster = PRIMO;
    /* sotto al film la Home non si disegna: su Safari gli toglieva il processore e non partiva */
    st.textContent = "html,body{overflow:hidden!important}" + (o.attesa ? "main,#mtl,#citta,.aura{display:none!important}" : "");
    D.head.append(st);
    D.body.append(e);
    let chiuso = false,
      mosso = false,
      t;
    const chiudi = () => {
      if (chiuso) return;
      chiuso = true;
      clearTimeout(t);
      sa(VISTO, "1");
      removeEventListener("keydown", tasti);
      st.remove();
      v.pause();
      /* prima la Home si disegna sotto, poi il film si toglie: chi si era misurato a Home nascosta si rimisura */
      requestAnimationFrame(() => {
        if (o.attesa) dispatchEvent(new Event("resize"));
        setTimeout(() => e.classList.add("via"), o.attesa ? 120 : 0);
        setTimeout(() => {
          v.removeAttribute("src");
          v.load();
          e.remove();
          su = null;
        }, 520);
      });
      if (torna && torna.focus && torna !== D.body) torna.focus({ preventScroll: true });
      if (o.fine) o.fine();
    };
    const tasti = k => {
      if (k.key === "Escape") return chiudi();
      /* il fuoco resta dentro alla finestra */
      if (k.key === "Tab") {
        k.preventDefault();
        (D.activeElement === x && !a.hidden ? a : x).focus();
      }
    };
    const passa = () => {
      if (chiuso) return;
      if (v.duration) b.style.transform = `scaleX(${v.currentTime / v.duration})`;
      requestAnimationFrame(passa);
    };
    addEventListener("keydown", tasti);
    x.addEventListener("click", chiudi);
    a.addEventListener("click", () => {
      v.muted = false;
      a.hidden = true;
      x.focus({ preventScroll: true });
      if (v.currentTime < 12) v.currentTime = 0;
      v.play().catch(() => {});
    });
    v.addEventListener("playing", () => {
      if (!mosso) requestAnimationFrame(passa);
      mosso = true;
      clearTimeout(t);
    });
    v.addEventListener("ended", chiudi);
    v.addEventListener("error", chiudi);
    v.muted = !o.audio;
    a.hidden = !!o.audio;
    v.src = FILM;
    const muto = () => {
      v.muted = true;
      a.hidden = false;
      /* nemmeno muto (iPhone in risparmio energetico): il tasto "Audio" lo fa partire col dito */
      return v.play().catch(() => {
        if (o.attesa) chiudi();
      });
    };
    v.play().catch(() => (chiuso ? 0 : muto()));
    /* rete lenta: si entra lo stesso, il film resta in testa alla Home */
    if (o.attesa) t = setTimeout(() => mosso || chiudi(), o.attesa);
    e.focus({ preventScroll: true });
  };
  const manda = async b => {
    const url = new URL("trailer/", location.href.split("#")[0]).href;
    if (navigator.share) return navigator.share({ title: "DRP", url }).catch(() => {});
    try {
      await navigator.clipboard.writeText(url);
      b.textContent = "Link copiato";
      setTimeout(() => (b.textContent = "Manda"), 1800);
    } catch (_) {
      prompt("Copia il link", url);
    }
  };
  D.addEventListener("click", e => {
    const t = e.target.closest && e.target.closest("[data-trailer]");
    if (!t) return;
    t.dataset.trailer === "manda" ? manda(t) : apri({ audio: true });
  });
  window.DRPTRAILER = { apri };
  /* la prima volta: nessuna traccia di DRP su questo telefono, si apre dalla Home e non si sta risparmiando traffico */
  let nuovo = false;
  try {
    const q = navigator.connection;
    nuovo =
      (!location.hash || location.hash === "#home") &&
      !sessionStorage.getItem("jerks-in") &&
      !localStorage.getItem(VISTO) &&
      (sessionStorage.getItem("jerks-tr") || !Object.keys(localStorage).some(k => k.startsWith("jerks"))) &&
      !(q && q.saveData) &&
      !matchMedia("(prefers-reduced-motion:reduce)").matches;
    /* l'intro corta si fa da parte */
    if (nuovo) {
      sessionStorage.setItem("jerks-in", "1");
      sessionStorage.setItem("jerks-tr", "1");
      /* se la pagina si ricarica da sola per una versione nuova, il trailer riparte da capo */
      addEventListener("pagehide", () => {
        try {
          if (!localStorage.getItem(VISTO)) sessionStorage.removeItem("jerks-in");
        } catch (_) {}
      });
    }
  } catch (_) {}
  if (nuovo) apri({ attesa: 7000 });
})();
