/* IL MAXISCHERMO DI DROP THE SILENCE (Luca, 1 gen 2027: "quando utilizziamo una carta molte volte mi piacerebbe partire il pezzo di quel cantante... una cosa fighissima").
   Tre volte la stessa carta e lo schermo del palco si accende col videoclip di quell'artista: la musica del gioco si fa da parte.
   REGOLE DI YOUTUBE, da non toccare: è il player ufficiale, sempre VISIBILE mentre suona, mai più piccolo di 200 x 200, coi suoi comandi, senza niente sopra (la vernice e i numeri gli passano sotto). Mai nascosto, mai solo audio, mai un premio per chi guarda.
   Lo spazio: sul computer sta in mezzo ai due; sul telefono sta sopra e chi combatte si stringe (.mx), se serve sparisce la barra in alto (.bas). Se non ci sta lo stesso non esce.
   iPhone: può non lasciar partire l'audio da solo. Allora nel player resta il tasto di YouTube: chi non lo tocca in 12 secondi torna a giocare a schermo intero.
   DRPMAX(B0, SU, D): D.pezzo(id) = {id, da} o null, D.casa() = indirizzo del player */
window.DRPMAX = (B0, SU, D) => {
  const q = s => B0.querySelector(s),
    W = document.createElement("div");
  W.className = "gx-max";
  W.hidden = true;
  W.innerHTML = '<div class="gx-mv"></div>';
  B0.append(W);
  /* il bagliore sta dietro alla battaglia, così non vela i numeri */
  const L = document.createElement("i");
  L.className = "gx-mg";
  L.hidden = true;
  B0.prepend(L);
  let f = null, // il player: uno solo, resta lo stesso tra un pezzo e l'altro (su iPhone un player già toccato può ripartire con l'audio)
    vid = "",
    acceso = false,
    suona = false,
    vivo = false,
    mai = 0, // quante volte non è stato voluto: a due smette, fino alla prossima apertura
    T = [];
  const poi = (g, ms) => T.push(setTimeout(g, ms)),
    di = (func, ...args) => {
      try {
        f.contentWindow.postMessage(JSON.stringify({ event: "command", func, args, id: 7, channel: "widget" }), "*");
      } catch (_) {}
    },
    bussa = () => {
      try {
        f.contentWindow.postMessage(JSON.stringify({ event: "listening", id: 7, channel: "widget" }), "*");
      } catch (_) {}
    };
  /* dove sta: false = non c'è posto */
  const misura = () => {
    const ar = q(".gx-ar"),
      cm = q(".gx-cm");
    if (!ar || !cm) return false;
    B0.classList.remove("mx", "bas");
    /* le carte in mano restano grandi uguali */
    const mn = q(".gx-mn");
    mn.style.flex = "";
    const mh = mn.offsetHeight;
    ar.style.removeProperty("--fh");
    ar.style.paddingTop = "";
    let r = ar.getBoundingClientRect();
    const ga = q(".gx-ga").getBoundingClientRect(),
      nm = Math.min(...[...B0.querySelectorAll(".gx-nm")].map(e => e.getBoundingClientRect().left)),
      buco = nm - ga.right - 28;
    let w, h, x, y;
    if (buco >= 356 && r.height > 216) {
      w = Math.min(buco, 560, ((r.height - 16) * 16) / 9);
      h = (w * 9) / 16;
      x = ga.right + 14 + (buco - w) / 2;
      y = r.top + 6;
    } else {
      B0.classList.add("mx");
      mn.style.flex = `0 0 ${mh}px`;
      w = Math.min(innerWidth - 4, 520);
      h = Math.max(200, (w * 9) / 16);
      const resta = () => (r = ar.getBoundingClientRect()).height - h - 10;
      let R = resta();
      if (R < 230) {
        B0.classList.add("bas");
        R = resta();
      }
      if (R < 178 || w < 200) return B0.classList.remove("mx", "bas"), (mn.style.flex = ""), false;
      x = (innerWidth - w) / 2;
      y = r.top + 5;
      ar.style.paddingTop = h + 8 + "px";
      ar.style.setProperty("--fh", Math.min(260, R - 96) + "px");
      q(".gx-sc").style.setProperty("--dt", cm.offsetTop + "px");
    }
    [W, L].forEach(e => Object.assign(e.style, { left: x + "px", top: y + "px", width: w + "px", height: h + "px" }));
    return true;
  };
  const spegni = voluto => {
    if (!acceso) return;
    acceso = false;
    suona = false;
    T.forEach(clearTimeout);
    T = [];
    if (voluto) mai += 1;
    di("pauseVideo");
    W.hidden = L.hidden = true;
    B0.classList.remove("mx", "bas", "max");
    const ar = q(".gx-ar"),
      x = q(".gx-spe");
    if (ar) (ar.style.paddingTop = ""), (q(".gx-mn").style.flex = "");
    if (x) x.remove();
    SU.abbassa(false);
  };
  addEventListener("message", e => {
    if (!f || e.source !== f.contentWindow || !/^https:\/\/www\.youtube(-nocookie)?\.com$/.test(e.origin)) return;
    let d;
    try {
      d = JSON.parse(e.data);
    } catch (_) {
      return;
    }
    vivo = true;
    const s = d.event === "onStateChange" ? d.info : d.event === "infoDelivery" && d.info ? d.info.playerState : undefined;
    if (d.event === "onError" || (d.event === "infoDelivery" && d.info && d.info.videoData && d.info.videoData.errorCode)) return spegni();
    if (d.event === "onAutoplayBlocked") return void SU.abbassa(false);
    if (!acceso) return void (s === 1 && di("pauseVideo"));
    /* parte (o parte la pubblicità, che ha un audio suo): il gioco tace */
    if (s === 1 || s === 3 || (d.info && d.info.currentTime > 0 && s === undefined && suona)) {
      if (s === 1) suona = true;
      SU.abbassa(true);
    }
    /* messo in pausa a mano: torna la musica del gioco */
    if (s === 2) SU.abbassa(false);
    if (s === 0) spegni();
  });
  const accendi = id => {
    if (acceso || mai > 1) return false;
    const p = D.pezzo(id);
    if (!p || !misura()) return false;
    acceso = true;
    suona = false;
    vivo = false;
    vid = p.id;
    [W, L].forEach(e => e.style.setProperty("--t", p.c));
    W.hidden = L.hidden = false;
    B0.classList.add("max");
    const b = document.createElement("button");
    b.type = "button";
    b.className = "gx-spe";
    b.dataset.schermo = "";
    b.setAttribute("aria-label", "Spegni il maxischermo");
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
    q(".gx-pa").before(b);
    if (f) di("loadVideoById", { videoId: vid, startSeconds: p.da });
    else {
      f = document.createElement("iframe");
      f.title = "Maxischermo";
      f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
      f.allowFullscreen = true;
      f.referrerPolicy = "strict-origin-when-cross-origin";
      f.src = `${D.casa()}/embed/${vid}?autoplay=1&playsinline=1&rel=0&iv_load_policy=3&enablejsapi=1&start=${p.da}&origin=${encodeURIComponent(location.origin)}`;
      f.addEventListener("load", () => (bussa(), ["onStateChange", "onError", "onAutoplayBlocked"].forEach(n => di("addEventListener", n))));
      W.firstChild.append(f);
    }
    for (let m = 300; m < 8000; m += 500) poi(() => vivo || bussa(), m);
    /* YouTube non risponde (rete, blocchi): lo schermo nero non resta lì */
    poi(() => vivo || spegni(), 9000);
    poi(() => suona || spegni(true), 14000);
    return true;
  };
  addEventListener("resize", () => acceso && (misura() || spegni()));
  return { accendi, spegni, acceso: () => acceso };
};
