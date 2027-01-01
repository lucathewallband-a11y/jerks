/* IL TEMPO DI UNA PARTITA È L'ACQUA (Luca, 1 gen 2027: "25 minuti... gocce azzurrine che si riempiono come acqua all'interno della partita, e quando si riempie perdi"). Niente orologio: ogni goccia che cade alza il livello, e il livello dice quanto manca.
   L'acqua sta dietro a nemici, carte e scritte. Solo immagini ferme che scorrono (transform): non pesa sul telefono.
   DRPAQ({ piano }) -> { el, livello, goccia, sale, vuota } ; v = 0 vuota, 1 piena. Il conto del tempo sta in gioco.js */
window.DRPAQ = D0 => {
  "use strict";
  const piano = D0.piano;
  const el = document.createElement("div");
  el.className = "gx-mare";
  el.setAttribute("aria-hidden", "true");
  el.innerHTML = '<div class="am-su"><i class="am-dietro"></i><i class="am-pelo"></i><i class="am-corpo"></i></div>';
  const SU = el.firstChild,
    dove = v => (1 - v) * 100;
  let v = 0;
  const livello = (n, ms = 900) => {
    v = Math.max(0, Math.min(1.12, n));
    SU.style.transition = ms && !piano.matches ? `transform ${ms}ms cubic-bezier(.3,1.5,.5,1)` : "none";
    SU.style.transform = `translateY(${dove(v).toFixed(2)}%)`;
  };
  livello(0, 0);
  return {
    el,
    livello,
    /* una goccia azzurra cade dall'alto, tocca il pelo dell'acqua, fa il cerchio e l'acqua sale a n */
    goccia(n) {
      if (piano.matches || !el.isConnected || !el.clientHeight) return livello(n);
      const H = el.clientHeight,
        y = (dove(v) / 100) * H,
        x = 6 + Math.random() * 88,
        g = document.createElement("i"),
        ms = 260 + Math.sqrt(Math.max(0, y) / H) * 620;
      g.className = "am-goccia";
      g.style.left = x + "%";
      el.append(g);
      g.animate([{ transform: "translateY(-40px)" }, { transform: `translateY(${y - 22}px) scale(.9,1.12)` }], { duration: ms, easing: "cubic-bezier(.45,0,.95,.6)", fill: "both" }).finished.then(
        () => {
          g.remove();
          livello(n);
          const c = document.createElement("i");
          c.className = "am-cerchio";
          c.style.cssText = `left:${x}%;top:${y}px`;
          el.append(c);
          setTimeout(() => c.remove(), 1000);
        },
        () => g.remove()
      );
    },
    /* il tempo è finito: l'acqua viene davanti e copre tutto */
    sale(ms) {
      el.classList.add("sopra");
      SU.style.transition = `transform ${ms}ms cubic-bezier(.5,0,.8,.7)`;
      SU.style.transform = "translateY(-14%)";
    },
    vuota() {
      el.classList.remove("sopra", "poco", "pochissimo");
      livello(0, 0);
    }
  };
};
