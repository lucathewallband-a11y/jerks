/* DROP PASS, SIMULAZIONE (Luca, 2 gen 2027: "la simulazione del tasto dove prendi il drop pass in home in alto"). La scarica app.js (zapPass) solo per gli account che account.js riconosce: a tutti gli altri non arriva nemmeno.
   È finta apposta: nessun prezzo, nessun pagamento, nessun dato chiesto. "Prendi" accende un segno su questo telefono ("jerks-dpf"): nei giochi i consigli diventano senza limite (passcoach.js).
   DRPPASS.metti(si) = tasto in Home sì o no; DRPPASS.pagina(si) = pagina #pass aperta o chiusa */
window.DRPPASS = (() => {
  "use strict";
  const D = document,
    preso = () => localStorage.getItem("jerks-dpf") === "1";
  let tasto, pag;
  const scrivi = () => {
    const si = preso();
    if (tasto) {
      tasto.classList.toggle("si", si);
      tasto.querySelector("span").textContent = si ? "Attivo" : "Prendi";
    }
    if (pag) {
      pag.querySelector(".dpl").classList.toggle("si", si);
      const b = pag.querySelector("#dpb");
      b.textContent = si ? "Togli" : "Prendi";
      b.classList.toggle("k", si);
      pag.querySelector(".dpn").textContent = si ? "Attivo per finta: non hai pagato niente." : "Simulazione: non paghi niente.";
    }
  };
  const fai = () => {
    /* il codice in fondo al pass è un equalizzatore */
    const barre = [9, 20, 13, 30, 24, 34, 17, 27, 11, 22, 32, 15, 25, 8].map((h, i) => `<rect x="${i * 6.7}" y="${34 - h}" width="4" height="${h}" rx="1"/>`).join("");
    pag = D.createElement("div");
    pag.id = "pasp";
    pag.className = "mvp";
    pag.setAttribute("aria-label", "Drop Pass");
    pag.innerHTML = `<div class="mvtop"><a href="#home" class="hbtn">← Home</a></div><div class="dpw">
<div class="dpl"><div class="dpc"><img src="pass/foto.webp?v=1" alt="" width="880" height="1000"><h1>DROP PASS</h1><p></p><svg viewBox="0 0 92 34" fill="currentColor" aria-hidden="true">${barre}</svg></div></div>
<ul class="dpd"><li>Ti dicono la mossa giusta, e perché. Senza pass, tre volte al giorno.</li><li>A fine partita vedi dove hai sbagliato.</li><li>Ogni mese hanno un vestito nuovo.</li></ul>
<div class="dpz"><p class="dpn" role="status"></p><button type="button" class="btn full" id="dpb"></button></div></div>`;
    const m = new Date().toLocaleDateString("it-IT", { month: "long", timeZone: "Europe/Rome" });
    pag.querySelector("p").textContent = m[0].toUpperCase() + m.slice(1);
    pag.querySelector("#dpb").addEventListener("click", () => {
      const si = !preso(),
        c = pag.querySelector(".dpl");
      si ? localStorage.setItem("jerks-dpf", "1") : localStorage.removeItem("jerks-dpf");
      scrivi();
      c.classList.toggle("ora", si);
      if (si) {
        pag.scrollTo({ top: 0, behavior: "smooth" });
        setTimeout(() => c.classList.remove("ora"), 750);
      }
    });
    D.getElementById("mvp").after(pag);
  };
  return {
    metti(si) {
      if (si && !tasto) {
        tasto = D.createElement("a");
        tasto.id = "dpas";
        tasto.href = "#pass";
        tasto.innerHTML = '<i class="dpm" aria-hidden="true"></i><b>Drop Pass</b><span></span>';
        D.querySelector("main").prepend(tasto);
        scrivi();
      } else if (!si && tasto) {
        tasto.remove();
        tasto = null;
      }
    },
    pagina(si) {
      if (!si && !pag) return;
      if (!pag) fai();
      scrivi();
      if (si && !pag.classList.contains("on")) pag.scrollTop = 0;
      pag.classList.toggle("on", si);
    }
  };
})();
