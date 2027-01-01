/* REGISTRA LA PARTITA IN VIDEO (Luca, 1 gen 2027: "un comando che parte dal computer, tipo un Mac, per registrare le tue partite"). Solo da computer: telefoni e tablet non lo permettono al sito.
   Ogni volta il browser chiede il permesso e fa scegliere cosa riprendere. Il video resta sul computer di chi gioca: qui non c'è nessun invio, da nessuna parte.
   L'audio non viene dallo schermo (Safari non lo dà): è quello del gioco, preso da giocosuoni.js. Mentre si registra il maxischermo sta spento: i videoclip sono degli artisti e non si copiano.
   DRPRIP(B0, SU, cambia): cambia() = è partita o finita. -> {puo, acceso, tocca, ferma, tempo} */
window.DRPRIP = (B0, SU, cambia) => {
  const N = navigator.mediaDevices,
    puo = !!(N && N.getDisplayMedia && window.MediaRecorder && matchMedia("(hover: hover) and (pointer: fine)").matches),
    /* mp4 per primo: sul Mac si apre con un doppio clic */
    TIPI = ["video/mp4;codecs=avc1.640033,mp4a.40.2", "video/mp4;codecs=avc1.42E01F,mp4a.40.2", "video/mp4", "video/webm;codecs=vp9,opus", "video/webm"],
    TETTO = 45 * 60; // secondi: oltre, il video pesa troppo per la memoria del browser
  let R = null,
    chiede = false,
    F = null, // il foglio col video pronto
    url = "";
  const dura = s => Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0"),
    tempo = () => dura(R ? (performance.now() - R.t) / 1000 : 0),
    resta = e => {
      e.preventDefault();
      e.returnValue = "";
    },
    via = () => {
      if (F) F.remove();
      F = null;
      URL.revokeObjectURL(url);
      R || removeEventListener("beforeunload", resta);
    },
    ferma = () => {
      if (!R || R.fine) return;
      R.fine = true;
      if (R.m.state !== "inactive") R.m.stop();
      else pronto();
    },
    pronto = () => {
      if (!R) return;
      const { pezzi, st, tipo, iv } = R;
      clearInterval(iv);
      st.getTracks().forEach(t => t.stop());
      SU.nastro(false);
      R = null;
      cambia();
      const b = new Blob(pezzi, { type: tipo.split(";")[0] });
      if (!b.size) return avviso("La registrazione è vuota. Riprova.");
      url = URL.createObjectURL(b);
      const d = new Date(),
        z = n => String(n).padStart(2, "0"),
        nome = `Drop the silence ${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())} ${z(d.getHours())}.${z(d.getMinutes())}.${/mp4/.test(tipo) ? "mp4" : "webm"}`;
      foglio(`<h2>Il tuo video è pronto</h2><video controls playsinline src="${url}"></video><a class="btn" data-salva download="${nome}" href="${url}">Salva il video</a><button type="button" class="btn k" data-butta>Butta via</button>`);
      let salvato = false;
      F.onclick = e => {
        if (e.target.closest("[data-salva]")) {
          salvato = true;
          const k = F.querySelector("[data-butta]");
          k.textContent = "Chiudi";
          delete k.dataset.sicuro;
        } else if (e.target.closest("[data-butta]")) {
          const k = e.target.closest("[data-butta]");
          /* un video perso non torna: si chiede una volta */
          if (salvato || k.dataset.sicuro) return via();
          k.dataset.sicuro = 1;
          k.textContent = "Sicuro? Tocca ancora";
        }
      };
    },
    foglio = h => {
      if (F) F.remove();
      F = document.createElement("div");
      F.className = "gx-rip2";
      F.innerHTML = `<div role="dialog" aria-modal="true">${h}</div>`;
      document.body.append(F);
      (F.querySelector(".btn") || F).focus();
    },
    avviso = t => {
      foglio(`<h2>${t}</h2><button type="button" class="btn" data-ok>Ho capito</button>`);
      F.onclick = e => e.target.closest("[data-ok]") && via();
    };
  const parti = async () => {
    if (!puo || R || chiede || F) return;
    chiede = true;
    let st;
    try {
      st = await N.getDisplayMedia({ video: { frameRate: { ideal: 30, max: 30 }, width: { max: 1920 }, height: { max: 1200 } }, audio: false, preferCurrentTab: true, selfBrowserSurface: "include", surfaceSwitching: "exclude" });
    } catch (e) {
      chiede = false;
      /* ha detto no: va bene così. Se è il sistema a bloccare, si dice dove si sblocca */
      if (e && /system/i.test(e.message || "")) avviso("Il Mac blocca la registrazione. Si sblocca in Impostazioni di Sistema, Privacy e sicurezza, Registrazione schermo.");
      return;
    }
    chiede = false;
    try {
      const v = st.getVideoTracks()[0],
        a = SU.nastro(true),
        s = new MediaStream(a ? [v, a] : [v]),
        tipo = TIPI.find(t => MediaRecorder.isTypeSupported(t)) || "",
        m = new MediaRecorder(s, { ...(tipo && { mimeType: tipo }), videoBitsPerSecond: 6e6, audioBitsPerSecond: 160e3 });
      R = { m, st, pezzi: [], t: performance.now(), tipo: m.mimeType || tipo || "video/mp4", fine: false };
      m.ondataavailable = e => e.data && e.data.size && R && R.pezzi.push(e.data);
      m.onstop = pronto;
      m.onerror = ferma;
      v.onended = ferma; // "Interrompi condivisione" del browser
      m.start(2000);
      R.iv = setInterval(() => {
        if (!R) return;
        B0.querySelectorAll(".gx-rb b").forEach(x => (x.textContent = tempo()));
        performance.now() - R.t > TETTO * 1000 && ferma();
      }, 500);
      addEventListener("beforeunload", resta);
    } catch (_) {
      st.getTracks().forEach(t => t.stop());
      SU.nastro(false);
      R = null;
      avviso("Questo browser non riesce a registrare. Prova con Chrome.");
    }
    cambia();
  };
  return { puo, acceso: () => !!R, tocca: () => (R ? ferma() : parti()), ferma, tempo };
};
