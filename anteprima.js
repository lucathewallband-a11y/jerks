/* L'ANTEPRIMA DEL GIOCO IN HOME (Luca, 1 gen 2027: "va bene essere discreti, però facciamoci un po' conoscere"): una battaglia vera in piccolo. Le carte volano dalla mano, il nemico prende il colore, Droppino, Droppina e Skizzo si danno il cambio.
   Si carica quando ci si avvicina (app.js, gioPorta). Solo transform e opacity; fuori schermo, nel gioco e con un video aperto sta ferma. Con "Riduci movimento" resta la scena in posa. */
window.DRPANTE = (g, K) => {
  "use strict";
  const COL = { gold: "#ffbe18", trap: "#e3e9f5", punk: "#ff4296", lava: "#26a0fa", cur: "#21e27c" },
    O = {
      lui: [186, "M-23-11Q-16-14-4-14L15-15Q25-15 24-6Q22 6 14 11Q-2 18-15 12Q-25 5-23-11z"],
      lei: [187, "M-24-1C-21-13-9-19 4-18C16-17 24-12 33-9C28-4 26 0 24 4C19 13 10 17 0 17C-14 17-24 10-24-1z"]
    },
    occhi = ([x, d]) => `<svg viewBox="0 0 460 552"><g><path transform="translate(${x} 280) scale(-1 1)" d="${d}"/><path transform="translate(273 280)" d="${d}"/></g></svg>`,
    NEM = ["ronzio", "skip", "fischio", "muto", "tormentone"],
    /* chi gioca la carta: a turno */ CHI = [1, 0, 2];
  const s = document.createElement("span");
  s.className = "an";
  s.setAttribute("aria-hidden", "true");
  s.innerHTML = `<i class="an-l"></i><span class="an-t"><img src="gioco/titolo-m.webp?v=1" alt=""></span><span class="an-h h0"><img src="goccia/droppina.webp?v=1" alt="">${occhi(O.lei)}</span><span class="an-h h2"><img src="skizzo/intero.webp?v=1" alt=""></span><span class="an-h h1"><img src="goccia/felpa-verde.webp?v=96" alt="">${occhi(O.lui)}</span><i class="an-o"></i><span class="an-n"><img src="gioco/${NEM[0]}.webp?v=1" alt=""></span><span class="an-s"></span><span class="an-m">${K.map(([k, h], i) => `<span class="an-k" style="--i:${i - (K.length - 1) / 2}">${h}</span>`).join("")}</span><b class="an-d"></b>`;
  g.prepend(s);
  const q = x => s.querySelector(x),
    H = [q(".h0"), q(".h1"), q(".h2")],
    C = [...s.querySelectorAll(".an-k")],
    nem = q(".an-n"),
    sch = q(".an-s"),
    dan = q(".an-d");
  K.forEach(([k]) => {
    const i = new Image();
    i.src = `gioco/ante/schizzo-${k}.webp?v=1`;
    i.alt = "";
    sch.append(i);
  });
  const macchie = [...sch.children];
  NEM.slice(1).forEach(n => (new Image().src = `gioco/${n}.webp?v=1`));
  if (matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  let n = 0,
    vede = false,
    t = 0,
    vita = 2,
    chi = 0;
  const R = (a, b) => a + Math.random() * (b - a);
  const colpo = () => {
    t = 0;
    if (!vede || document.hidden || /\b(zapping|giocando|gio-on)\b/.test(document.body.className)) return;
    const i = [2, 0, 4, 1, 3][n % 5] % C.length,
      c = C[i],
      h = H[CHI[n % 3]],
      w = s.offsetWidth,
      a = c.getBoundingClientRect(),
      b = nem.getBoundingClientRect(),
      dx = b.left + b.width / 2 - a.left - a.width / 2,
      dy = b.top + b.height / 2 - a.top - a.height / 2,
      base = getComputedStyle(c).transform,
      via = { easing: "cubic-bezier(.5,0,.9,.6)" };
    n++;
    /* la carta si alza, si fa guardare, parte */
    c.style.zIndex = 5;
    c.animate(
      [
        { transform: base, easing: "cubic-bezier(.2,.8,.3,1)" },
        { transform: `translate(0,${-w * 0.16}px) scale(1.5)`, offset: 0.26, easing: "ease-in-out" },
        { transform: `translate(${-dx * 0.06}px,${-w * 0.175}px) scale(1.52) rotate(-5deg)`, offset: 0.62, ...via },
        { transform: `translate(${dx}px,${dy}px) scale(.42) rotate(28deg)`, opacity: 1, offset: 0.985 },
        { transform: `translate(${dx}px,${dy}px) scale(.3) rotate(30deg)`, opacity: 0 }
      ],
      { duration: 1150, fill: "forwards" }
    );
    /* chi la gioca salta */
    h.animate([{ transform: "none" }, { transform: "scale(1.06,.92)", offset: 0.25 }, { transform: "translateY(-13%) scale(.97,1.05)", offset: 0.55 }, { transform: "scale(1.05,.95)", offset: 0.82 }, { transform: "none" }], { duration: 620, delay: 560, easing: "ease-in-out" });
    setTimeout(() => {
      const k = K[i][0],
        m = macchie[i],
        g0 = R(-40, 40),
        fine = --vita <= 0;
      m.animate(
        [
          { transform: `rotate(${g0}deg) scale(.15)`, opacity: 1, easing: "cubic-bezier(.1,.9,.3,1)" },
          { transform: `rotate(${g0}deg) scale(${fine ? 1.3 : 1})`, opacity: 1, offset: 0.24 },
          { transform: `rotate(${g0}deg) scale(${fine ? 1.34 : 1.03})`, opacity: 1, offset: 0.55, easing: "ease-in" },
          { transform: `translateY(14%) rotate(${g0}deg) scale(${fine ? 1.2 : 0.9},${fine ? 1.5 : 1.15})`, opacity: 0 }
        ],
        { duration: 900 }
      );
      for (let j = 0; j < 9; j++) {
        const o = document.createElement("i"),
          z = R(0.018, 0.045) * w,
          A = R(-2.9, 0.1),
          L = R(0.16, 0.42) * w;
        o.className = "an-g";
        o.style.cssText = `width:${z}px;height:${z * 1.25}px;--c:${COL[k]}`;
        sch.append(o);
        o.animate(
          [
            { transform: "translate(-50%,-50%)", easing: "cubic-bezier(.1,.7,.5,1)" },
            { transform: `translate(${Math.cos(A) * L * 0.8}px,${Math.sin(A) * L}px)`, offset: 0.45, easing: "cubic-bezier(.5,0,.9,.6)" },
            { transform: `translate(${Math.cos(A) * L * 1.15}px,${w * 0.34}px)` }
          ],
          { duration: R(650, 950), fill: "forwards" }
        );
        setTimeout(() => o.remove(), 940);
      }
      dan.textContent = [9, 12, 8, 14, 11][n % 5];
      dan.animate([{ transform: "scale(.3)", opacity: 0 }, { transform: "translateY(-30%) scale(1.25)", opacity: 1, offset: 0.2 }, { transform: "translateY(-40%) scale(1)", opacity: 1, offset: 0.6 }, { transform: "translateY(-95%)", opacity: 0 }], { duration: 950, easing: "ease-out" });
      if (!fine) return void nem.animate([{ transform: "none" }, { transform: "translateX(9%) rotate(9deg) scale(.9,1.08)", offset: 0.18 }, { transform: "translateX(-4%) rotate(-5deg)", offset: 0.5 }, { transform: "none" }], { duration: 460 });
      /* sciolto: sotto allo schizzo arriva il prossimo */
      vita = 2;
      nem.style.opacity = 0;
      setTimeout(() => {
        nem.firstChild.src = `gioco/${NEM[++chi % NEM.length]}.webp?v=1`;
        nem.style.opacity = "";
        nem.animate([{ transform: "translateY(-130%) scale(.9,1.12)", opacity: 0, easing: "cubic-bezier(.5,0,.9,.5)" }, { opacity: 1, offset: 0.25 }, { transform: "scale(1.16,.82)", opacity: 1, offset: 0.55 }, { transform: "translateY(-7%) scale(.96,1.05)", offset: 0.76 }, { transform: "none" }], { duration: 640 });
      }, 760);
    }, 1120);
    /* e ne pesca un'altra */
    setTimeout(() => {
      c.style.zIndex = "";
      c.getAnimations().forEach(x => x.cancel());
      c.animate([{ transform: "translateY(90%) rotate(0deg)", opacity: 0 }, { transform: base, opacity: 1 }], { duration: 420, easing: "cubic-bezier(.2,.9,.3,1.2)" });
    }, 1500);
    t = setTimeout(colpo, 2350);
  };
  const via = () => {
    g.classList.toggle("via", vede);
    if (vede && !t) t = setTimeout(colpo, 500);
  };
  new IntersectionObserver(([e]) => ((vede = e.isIntersecting), via()), { threshold: 0.35 }).observe(g);
  document.addEventListener("visibilitychange", via);
  /* tornati dal gioco o da un video */
  addEventListener("hashchange", () => setTimeout(via, 400));
};
