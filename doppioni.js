/* I DOPPIONI E LA VITA EXTRA (Luca, 2 gen 2027: "i doppioni li usiamo per avere vite extra quando perdiamo dei giochi e li bruciamo"), per ora solo in Trap Ten e Skate Drop.
   Qui il tasto e la scelta di cosa bruciare, uguali nei due giochi; quali doppioni ci sono lo dice app.js (DRPGIO.doppioni, brucia). Cosa dà la vita extra lo decide ogni gioco.
   Regole: una vita a partita, mai l'ultima copia, niente record e niente Gold Top con la vita extra. Lo stile sta in fondo ad album.css */
(() => {
  const D = window.DRPGIO,
    TINTA = { gold: ["#ffe9a8", "#f0a020"], trap: ["#ffffff", "#9fb0c6"], punk: ["#ffd0ec", "#ff3fa4"], lava: ["#d2f4ff", "#1f9dff"] },
    piano = () => matchMedia("(prefers-reduced-motion: reduce)").matches,
    aspetta = ms => new Promise(f => setTimeout(f, ms));
  /* la carta prende fuoco dal basso: il bordo mangiato sale, sotto non resta niente. s = l'elemento della carta */
  const fuoco = (s, k) =>
    new Promise(fatto => {
      if (piano()) return (s.style.opacity = 0), setTimeout(fatto, 200);
      const [c1, c2] = TINTA[k] || TINTA.gold,
        b = document.createElement("i"),
        N = 44,
        F = Array.from({ length: N }, () => Math.random()),
        a0 = Math.random() * 6,
        r = s.getBoundingClientRect(),
        t0 = performance.now(),
        D0 = 950;
      b.className = "dp-br";
      b.innerHTML = `<i style="background:#1a0703"></i><i style="background:#ff6a1e"></i><i style="background:${c1}"></i>`;
      b.style.setProperty("--c", c2);
      s.append(b);
      let sp = 0;
      const passo = t => {
        const u = Math.min(1, (t - t0) / D0),
          y = 106 - 120 * u * (0.55 + 0.45 * u),
          P = F.map((h, i) => [((i / (N - 1)) * 108 - 4).toFixed(1), y + Math.sin(a0 + i * 0.31 + u * 3) * 4.5 + Math.sin(i * 0.83 - u * 7) * 2 + h * 1.5, h]),
          su = P.map(([x, q]) => `${x}% ${q.toFixed(1)}%`);
        s.firstElementChild.style.clipPath = `polygon(-12% -12%, 112% -12%, ${[...su].reverse().join(",")})`;
        /* dal dentro: la parte annerita, la brace, il filo di luce */
        [[-5, 0.4], [-1.5, 1.3], [-0.1, 0.8]].forEach(([da, a], j) => (b.children[j].style.clipPath = `polygon(${P.map(([x, q, h]) => `${x}% ${(q + da * (0.5 + h)).toFixed(1)}%`).join(",")}, ${[...P].reverse().map(([x, q]) => `${x}% ${(q + a).toFixed(1)}%`).join(",")})`));
        if (u < 0.92 && t - sp > 38) {
          sp = t;
          const e = document.createElement("i");
          e.className = "dp-sc";
          e.style.cssText = `left:${8 + Math.random() * 84}%;top:${y}%;--x:${((Math.random() - 0.5) * 90).toFixed(0)}px;--y:${(-70 - Math.random() * r.height * 0.6).toFixed(0)}px;--c:${Math.random() < 0.5 ? c1 : "#ff8a3c"};--g:${(3 + Math.random() * 5).toFixed(1)}px`;
          s.append(e);
          setTimeout(() => e.remove(), 900);
        }
        if (u < 1) return requestAnimationFrame(passo);
        s.firstElementChild.style.opacity = 0;
        b.remove();
        setTimeout(fatto, 260);
      };
      requestAnimationFrame(passo);
    });
  window.DRPDOP = {
    /* il tasto nella schermata di chi ha perso; niente, se non c'è un doppione da bruciare */
    tasto: () => (D.doppioni().length ? '<button type="button" class="btn dp-t" data-vita><svg viewBox="0 0 30 26" aria-hidden="true"><rect x="2" y="4" width="14" height="20" rx="2.600" transform="rotate(-12 9 14)"/><rect x="12" y="3" width="14" height="20" rx="2.600" transform="rotate(7 19 13)"/></svg>Vita extra</button>' : ""),
    /* apre la scelta dentro a "dove". Torna la carta bruciata, o null se ci ripensa. suono(nome): "scelta" o "fuoco" */
    chiedi: (dove, suono = () => 0) =>
      new Promise(torna => {
        const L = D.doppioni();
        if (!L.length || dove.querySelector(".dp-f")) return torna(null);
        const prima = document.activeElement,
          e = document.createElement("div");
        let i = 0,
          via = false;
        e.className = "dp-f";
        e.setAttribute("role", "dialog");
        e.setAttribute("aria-modal", "true");
        e.setAttribute("aria-label", "Brucia un doppione");
        e.innerHTML = `<div class="dp-p"><h2>Brucia un doppione</h2><div class="dp-r${L.length < 3 ? " po" : ""}">${L.slice(0, 40)
          .map((c, n) => `<button type="button" data-n="${n}" aria-pressed="${!n}"><span class="dp-c">${D.faccia(c.k + "|" + c.a)}</span>${D.segno(c)}</button>`)
          .join("")}</div><button type="button" class="btn" data-si>Bruciala</button><button type="button" class="dp-x" data-no>Tienila</button></div>`;
        const chiudi = c => {
            removeEventListener("keydown", tasti, true);
            e.remove();
            if (!c && prima && prima.isConnected) prima.focus({ preventScroll: true });
            torna(c);
          },
          tasti = k => {
            /* se il gioco si è chiuso sotto, qui non resta niente */
            if (!e.isConnected) return removeEventListener("keydown", tasti, true);
            if (k.key !== "Escape") return k.stopPropagation();
            k.stopImmediatePropagation();
            k.preventDefault();
            via || chiudi(null);
          };
        ["pointerdown", "pointerup", "touchstart", "touchend", "mousedown"].forEach(x => e.addEventListener(x, q => q.stopPropagation()));
        e.addEventListener("click", async q => {
          q.stopPropagation();
          if (via) return;
          const b = q.target.closest("button");
          if (!b) return q.target === e && chiudi(null);
          if ("no" in b.dataset) return chiudi(null);
          if ("n" in b.dataset) {
            i = +b.dataset.n;
            e.querySelectorAll("[data-n]").forEach(x => x.setAttribute("aria-pressed", x === b));
            b.scrollIntoView({ inline: "center", block: "nearest", behavior: piano() ? "auto" : "smooth" });
            return suono("scelta");
          }
          const c = L[i];
          /* si scrive subito: chiudere l'app mentre brucia non la ridà */
          if (!D.brucia(c)) return chiudi(null);
          via = true;
          const o = e.querySelector(`[data-n="${i}"] .dp-c`),
            r = o.getBoundingClientRect(),
            g = document.createElement("div");
          g.className = "dp-g";
          g.innerHTML = o.outerHTML;
          e.append(g);
          const z = g.getBoundingClientRect();
          e.classList.add("arde");
          if (!piano()) g.animate([{ transform: `translate(${r.left + r.width / 2 - z.left - z.width / 2}px, ${r.top + r.height / 2 - z.top - z.height / 2}px) scale(${r.width / z.width})` }, { transform: "none" }], { duration: 380, easing: "cubic-bezier(.2,.9,.25,1)" });
          await aspetta(piano() ? 0 : 460);
          suono("fuoco");
          navigator.vibrate && navigator.vibrate([20, 30, 20, 30, 60]);
          await fuoco(g, c.k);
          e.isConnected ? chiudi(c) : (removeEventListener("keydown", tasti, true), torna(null));
        });
        addEventListener("keydown", tasti, true);
        dove.append(e);
        e.querySelector("[data-si]").focus({ preventScroll: true });
      })
  };
})();
