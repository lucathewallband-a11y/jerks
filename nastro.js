// Il nastro "VIETATO L'ACCESSO" su DROP CURIOSITY (Luca, 31 dic 2026: "dopo che in 5 minuti prendi 3 keep calm, fai che ti blocca la sezione curiosity per un quarto d'ora", "vietato l'accesso, cross the line sopra il coso, una bella animazione", "se clicchi sopra chiedi a Droppina cosa è successo, lei ti dice perché ti ha chiuso").
// Il conto sta in app.js (window.DRPNAS): questo file e nastro.css si caricano solo quando c'è da chiudere. Mai sopra a un player: con la sezione chiusa il DROP non è proprio acceso.
(() => {
  const N = window.DRPNAS,
    $ = i => document.getElementById(i),
    B = document.querySelector(".dropcu"),
    P = $("nasp"),
    piano = matchMedia("(prefers-reduced-motion:reduce)"),
    /* r pendenza, y altezza in %, da che lato entra, quando */
    striscia = (t, r, y, da, d) => `<i class="nt" style="--r:${r}deg;--y:${y}%;--da:${da};--d:${d}s"><u>${(t + "<s></s>").repeat(8)}</u></i>`,
    V = "VIETATO L'ACCESSO",
    O = "NON OLTREPASSARE",
    tempo = () => {
      const s = Math.max(0, Math.ceil(N.manca() / 1000));
      return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
    },
    minuti = () => {
      const m = Math.max(1, Math.ceil(N.manca() / 6e4));
      return m > 1 ? `tra ${m} minuti` : "tra un minuto";
    };

  /* ---------- in Home, sopra al tasto giallo ---------- */
  let H = null;
  const testoB = B.querySelector("small"),
    primaB = testoB.textContent;
  const casa = () => {
    if (H) return;
    H = document.createElement("span");
    H.className = "nst";
    H.setAttribute("aria-hidden", "true");
    H.innerHTML = striscia(V, -7, 27, -1, 0.15) + striscia(O, 6, 55, 1, 0.4);
    B.append(H);
    B.classList.add("nch");
    B.setAttribute("aria-label", "DROP CURIOSITY è chiuso. Chiedi che è successo");
    /* il nastro si tira quando lo vedi, non prima */
    const o = new IntersectionObserver(
      L => {
        if (!L.some(e => e.isIntersecting)) return;
        o.disconnect();
        H && H.classList.add("tira");
      },
      { threshold: 0.4 }
    );
    o.observe(B);
  };

  /* ---------- la pagina chiusa: lei dietro al nastro ---------- */
  /* solo cose che riguardano come scorri: niente offese, niente su nessun artista */
  const DICE = [
      () => `Tre KEEP CALM! in cinque minuti. Andavi così veloce che non hai sentito una parola. Ho chiuso io. Riapro ${minuti()}.`,
      () => "Ogni clip è qualcuno che racconta una cosa sua. Tu la lanciavi via. No.",
      () => `Se insisti il tempo non passa prima. Ho provato. Riapro ${minuti()}.`,
      () => "Quando riapro, una alla volta. Fino in fondo."
    ];
  let giro = 0,
    scrive = 0;
  const chiedi = () => {
    if (!P.querySelector(".nlei")) return;
    clearInterval(scrive);
    const io = P.querySelector(".nio"),
      lei = P.querySelector(".nlei"),
      t = DICE[Math.min(giro++, 1 + ((giro - 2) % 3))]();
    P.classList.add("parla");
    io.textContent = giro === 1 ? "Che è successo?" : giro === 2 ? "Dai, apri." : "Eddai.";
    lei.innerHTML = `<span class="nvh"></span><span aria-hidden="true"></span>`;
    lei.firstChild.textContent = t;
    const s = lei.lastChild;
    [io, lei].forEach(e => {
      e.classList.remove("su");
      void e.offsetWidth;
      e.classList.add("su");
    });
    P.querySelector(".nch2").textContent = "Dai, apri";
    if (piano.matches) return void (s.textContent = t);
    let i = -16;
    scrive = setInterval(() => {
      i += 1;
      if (i > 0) s.textContent = t.slice(0, i);
      if (i >= t.length) clearInterval(scrive);
    }, 26);
  };
  const scuoti = e => {
    navigator.vibrate && navigator.vibrate([14, 40, 14]);
    const t = e.target.closest && e.target.closest(".nt");
    if (t && !piano.matches) t.animate([{ translate: "0 0" }, { translate: "0 9px" }, { translate: "0 -6px" }, { translate: "0 3px" }, { translate: "0 0" }], { duration: 420, easing: "ease-out" });
  };
  const pagina = () => {
    giro = 0;
    clearInterval(scrive);
    P.classList.remove("parla", "libera");
    P.innerHTML = `<div class="mvtop"><a href="#home" class="hbtn">← Home</a></div><div class="nas">
<div class="npa"><p class="nio"></p><p class="nlei" aria-live="polite"></p></div>
<div class="nsc"><button type="button" class="nfa" aria-label="Chiedi che è successo"><img src="goccia/droppina.webp?v=1" alt="" width="440" height="528"><svg viewBox="0 0 460 552" aria-hidden="true"><path transform="translate(187 280)" d="M-27 0Q0-5 27 3Q22 21 0 21Q-23 20-27 0z"/><path transform="translate(273 280)" d="M26-17Q3-17-24-6Q-25 22 1 23Q27 21 26-17z"/></svg></button><div class="nst" aria-hidden="true">${striscia(O, 6, 70, 1, 0.2)}${striscia(V, -6, 82, -1, 0.42)}${striscia(O, 3, 97, 1, 0.62)}</div></div>
<h1 class="nvh">DROP CURIOSITY è chiuso</h1><p class="nte"><time role="timer">${tempo()}</time></p>
<div class="nbt"><button type="button" class="btn nch2">Che è successo?</button><a class="btn k" href="#drop">Vai al DROP</a>${N.capo() ? '<button type="button" class="nap">Apri lo stesso</button>' : ""}</div></div>`;
    P.querySelectorAll(".nst").forEach(e => e.classList.add("tira"));
    P.scrollTop = 0;
  };
  P.addEventListener("click", e => {
    if (e.target.closest(".nap")) return N.apri();
    if (e.target.closest(".nen")) return N.entra();
    if (P.classList.contains("libera")) return;
    if (e.target.closest(".nfa, .nst, .nch2")) {
      scuoti(e);
      chiedi();
    }
  });

  /* ---------- il tempo ---------- */
  let orologio = 0;
  const batti = () => {
    if (!N.chiuso()) return riapri();
    const t = tempo(),
      p = P.querySelector("time");
    if (testoB.textContent !== "Riapre tra " + t) testoB.textContent = "Riapre tra " + t;
    if (p && P.classList.contains("on")) p.textContent = t;
  };
  /* finito il tempo il nastro si spezza e cade */
  const riapri = () => {
    clearInterval(orologio);
    orologio = 0;
    clearInterval(scrive);
    testoB.textContent = primaB;
    B.classList.remove("nch");
    B.removeAttribute("aria-label");
    if (H) {
      const h = H;
      H = null;
      h.classList.add("cade");
      setTimeout(() => h.remove(), piano.matches ? 0 : 900);
    }
    if (!P.classList.contains("on")) return;
    P.classList.remove("parla");
    P.classList.add("libera");
    P.querySelector(".nst").classList.add("cade");
    P.querySelector(".nte").textContent = "Una alla volta.";
    P.querySelector(".nbt").innerHTML = '<button type="button" class="btn nen">Entra</button>';
  };
  N.disegna = (dentro, chiede) => {
    if (!N.chiuso()) return;
    casa();
    if (dentro) {
      N.chiede = false;
      pagina();
      if (chiede) setTimeout(() => P.classList.contains("on") && !giro && chiedi(), piano.matches ? 0 : 1050);
    }
    clearInterval(orologio);
    orologio = setInterval(batti, 1000);
    batti();
  };
  N.disegna(P.classList.contains("on"), N.chiede);
})();
