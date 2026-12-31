/* Misuratore di velocità (Luca, 31 dic 2026: "guarda che l'ho provata, è molto lenta"): si apre dal link con #misura, scorre la Home da solo e scrive i tempi veri di questo telefono. Non manda niente a nessuno: il risultato resta sullo schermo. */
(() => {
  "use strict";
  const D = document,
    dormi = ms => new Promise(r => setTimeout(r, ms)),
    P = D.createElement("div"),
    stile = D.createElement("style");
  let buchi = [];
  const nato = performance.now();
  P.setAttribute("role", "status");
  P.style.cssText = "position:fixed;z-index:9999;left:12px;right:12px;bottom:calc(96px + env(safe-area-inset-bottom));padding:14px 16px;border-radius:16px;background:#0b0c0e;color:#fff;font:700 17px/1.35 system-ui;box-shadow:0 0 0 2px #1fdd75";
  P.textContent = "Misuro la velocità. Non toccare lo schermo per mezzo minuto.";
  D.body.append(P);
  D.head.append(stile);
  /* quanto resta bloccato il telefono */
  let l = performance.now();
  const spia = setInterval(() => {
    const n = performance.now();
    if (n - l > 120 && !D.hidden) buchi.push([Math.round(l / 100) / 10, Math.round(n - l)]);
    l = n;
  }, 20);
  const giri = (ms, passo) =>
    new Promise(ok => {
      const F = [],
        t0 = performance.now();
      let a = t0;
      const g = n => {
        n = performance.now();
        F.push(n - a);
        a = n;
        if (passo) scrollBy(0, passo);
        n - t0 < ms ? requestAnimationFrame(g) : ok(F.slice(2));
      };
      requestAnimationFrame(g);
    });
  const dice = F => {
    if (!F.length) return "schermo bloccato per tutto il tempo";
    const m = F.reduce((a, b) => a + b, 0) / F.length,
      s = [...F].sort((a, b) => a - b);
    return `${Math.round(1000 / m)} al secondo, scatto più lungo ${Math.round(s[s.length - 1])}, lenti ${Math.round((F.filter(x => x > 34).length / F.length) * 100)}%`;
  };
  const corsa = async () => {
    scrollTo(0, 0);
    await dormi(900);
    return dice(await giri(4200, 22));
  };
  (async () => {
    const T0 = performance.now(),
      R = [],
      Q = (window.DRPQ && DRPQ.prova) || {};
    while (D.querySelector("#in,.tonda") && performance.now() - T0 < 15000) await dormi(200);
    const intro = performance.now();
    await dormi(8000);
    const nav = performance.getEntriesByType("navigation")[0] || {},
      s = x => (x ? (x / 1000).toFixed(1) + "s" : "non ancora"),
      peso = performance.getEntriesByType("resource").reduce((a, r) => a + (r.transferSize || 0), nav.transferSize || 0);
    R.push("Versione " + VER + ", iOS " + ((/OS (\d+[_\d]*)/.exec(navigator.userAgent) || [])[1] || "?").replace(/_/g, ".") + (navigator.standalone ? ", icona" : ", browser") + ", " + innerWidth + "x" + innerHeight + "@" + devicePixelRatio);
    R.push(`Apertura: pagina ${s(nav.domContentLoadedEventEnd)}, Home piena ${s(window.DRPDATI)}, intro finita ${s(intro)}, vernici ${s(window.DRPQ && DRPQ.pronta)}, tutto ${s(nav.loadEventEnd)}, scaricati ${(peso / 1e6).toFixed(1)} MB, pezzi ${D.querySelectorAll("*").length}`);
    R.push(`Blocchi (da ${s(nato)}): ` + (buchi.length ? buchi.sort((a, b) => b[1] - a[1]).slice(0, 6).map(b => `${b[1]} a ${b[0]}s`).join(", ") : "nessuno"));
    scrollTo(0, 0);
    await dormi(800);
    R.push("Fermo in alto: " + dice(await giri(2500, 0)));
    R.push("Primo scorrimento: " + (await corsa()));
    R.push("Secondo: " + (await corsa()));
    Q.ferma = 1;
    stile.textContent = "canvas{display:none!important}";
    R.push("Senza vernice: " + (await corsa()));
    stile.textContent = "";
    Q.ferma = 0;
    clearInterval(spia);
    scrollTo(0, 0);
    P.style.cssText += ";top:12px;bottom:auto;max-height:calc(100% - 24px);overflow:auto;font-weight:600;font-size:15px";
    P.textContent = "";
    const h = D.createElement("b"),
      x = D.createElement("div"),
      b = D.createElement("button");
    h.textContent = "Fatto. Manda a Claude una foto di questa schermata.";
    h.style.cssText = "display:block;font-size:19px;margin-bottom:8px;color:#1fdd75";
    x.style.whiteSpace = "pre-wrap";
    x.textContent = R.join("\n");
    b.type = "button";
    b.className = "btn";
    b.style.marginTop = "12px";
    b.textContent = "Copia il testo";
    b.onclick = () => navigator.clipboard.writeText(R.join("\n")).then(() => (b.textContent = "Copiato"), () => (b.textContent = "Fai una foto"));
    P.append(h, x, b);
    window.DRPMIS = R;
  })();
})();
