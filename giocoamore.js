/* LA PARTITA È UNA STORIA D'AMORE (Luca, 1 gen 2027: "farglielo come se fosse una storia d'amore, la narrativa della partita. Giocala sempre così").
   Quattro atti, decisi dal piano: 1 si incontrano (1-3), 2 innamorati (4-6), 3 le crepe (7-10), 4 il Silenzio se li mette in mezzo (boss). A ogni voto battuto (6, 8, 10) chi è finito nel nero ne esce un po'. Se vinci tornano insieme, se perdi si spezza il cuore.
   Lo raccontano le figure, la luce e un tema di chitarra che cambia con loro (audio/amore-*.mp3). Mai frasi, mai artisti: la coppia è Droppino e Droppina. Regole e numeri del gioco non c'entrano. */
window.DRPAM = ({ q, figura, muovi, schizza, onda, centro, SU, riga, B0, piano, P }) => {
  const LEI = { droppino: "droppina", droppina: "droppino", skizzo: "droppina" },
    /* la coppia è sempre Droppino e Droppina: con Skizzo in scena ci sono tutti e tre, e lui li riavvicina */
    tre = p => p.chi === "skizzo",
    lui = p => (tre(p) ? "droppino" : p.chi),
    COL = { droppino: "#18c76c", droppina: "#f4b41c", skizzo: "#e9e6df" },
    MIO = "M12 21.500C5.500 16 1.500 12 1.500 7.600A5.400 5.400 0 0 1 12 5.400L10.300 9 13.300 12 10.400 15.500 12.700 18.200z",
    SUO = "M12 21.500C18.500 16 22.500 12 22.500 7.600A5.400 5.400 0 0 0 12 5.400L10.300 9 13.300 12 10.400 15.500 12.700 18.200z";
  const atto = (p, boss = p.boss) => (boss ? 4 : p.f <= 3 ? 1 : p.f <= 6 ? 2 : 3),
    chi = p => LEI[p.chi] || "droppina",
    cuore = p => `<svg viewBox="0 0 24 24"><path d="${MIO}" fill="${COL[lui(p)]}"/><path d="${SUO}" fill="${COL[chi(p)]}"/></svg>`;
  const lei = () => q(".gx-ar .gx-lei:not(.gx-alt)"),
    alt = () => q(".gx-ar .gx-alt"); // solo con Skizzo
  /* il cuore: due metà di vernice, la tua e la sua. rotto = si stacca lungo la crepa */
  const batte = (pt, largo, rotto) => {
    if (piano.matches) return;
    const e = document.createElement("div"),
      o = { easing: "cubic-bezier(.2,.9,.3,1)", fill: "forwards" };
    e.className = "gx-cuo";
    e.setAttribute("aria-hidden", "true");
    e.style.cssText = `left:${pt[0]}px;top:${pt[1]}px;width:${largo}px`;
    e.innerHTML = cuore(P());
    B0.append(e);
    const [a, b] = e.querySelectorAll("path");
    if (rotto) {
      const giu = (x, r) => [{ transform: "none" }, { transform: `translateX(${x * 0.18}px) rotate(${r * 0.3}deg)`, offset: 0.25 }, { transform: `translate(${x}px,15px) rotate(${r}deg)`, opacity: 1, offset: 0.75 }, { transform: `translate(${x * 1.2}px,26px) rotate(${r * 1.5}deg)`, opacity: 0 }];
      muovi(a, giu(-5, -34), { ...o, duration: 1300 });
      muovi(b, giu(5, 34), { ...o, duration: 1300 });
    } else {
      muovi(a, [{ transform: "translate(-16px,3px) rotate(-40deg)", opacity: 0 }, { transform: "none", opacity: 1 }], { ...o, duration: 210, easing: "cubic-bezier(.5,0,1,.6)" });
      muovi(b, [{ transform: "translate(16px,3px) rotate(40deg)", opacity: 0 }, { transform: "none", opacity: 1 }], { ...o, duration: 210, easing: "cubic-bezier(.5,0,1,.6)" });
      muovi(e, [{ scale: 1 }, { scale: 1.3, offset: 0.24 }, { scale: 1, offset: 0.4 }, { scale: 1.18, offset: 0.55 }, { scale: 1, opacity: 1, offset: 0.75 }, { scale: 1.5, opacity: 0 }], { ...o, duration: 1070, delay: 200 });
    }
    setTimeout(() => e.remove(), 1320);
  };
  const salta = (e, k = 1) => muovi(q(".gx-fi", e), [{ transform: "none" }, { transform: "scale(1.1,.86)", offset: 0.16 }, { transform: `translateY(${-26 * k}%) scale(.93,1.1)`, offset: 0.5 }, { transform: "scale(1.08,.9)", offset: 0.8 }, { transform: "none" }], { duration: 430 });
  return {
    atto,
    lei: p => `<div class="gx-lei ch-${chi(p)}" data-at="${atto(p)}" aria-hidden="true">${figura(chi(p))}</div>${tre(p) ? `<div class="gx-lei gx-alt ch-droppino" data-at="${atto(p)}" aria-hidden="true">${figura("droppino")}</div>` : ""}<i class="gx-lum" aria-hidden="true"></i>`,
    /* comincia la battaglia: se è la prima dell'atto si vede cosa è cambiato tra loro */
    entra: (b, ancora) => {
      const p = P(),
        e = lei(),
        at = atto(p),
        primo = p.am !== at;
      p.am = at;
      if (!e || piano.matches) return;
      const f = q(".gx-fi", e),
        vivo = g => (...a) => ancora(b) && e.isConnected && g(...a),
        fra = (ms, g) => setTimeout(vivo(g), ms),
        lato = () => alt() || q(".gx-ga"), // chi le sta accanto
        io = () => centro(q(".gx-fi", lato()), 0.42),
        mezzo = () => ((x, y) => [(x[0] + y[0]) / 2, Math.min(x[1], y[1]) - 34])(io(), centro(e, 0.4));
      alt() && muovi(alt(), [{ transform: "translateY(60%) scale(.7)", opacity: 0 }, { transform: "translateY(-14%) scale(1.04)", opacity: 1, offset: 0.7 }, { transform: "none" }], { duration: 620, delay: 560, fill: "backwards" });
      if (at === 1) {
        muovi(e, [{ transform: "translateY(60%) scale(.7)", opacity: 0 }, { transform: "translateY(-14%) scale(1.04)", opacity: 1, offset: 0.7 }, { transform: "none" }], { duration: 620, delay: 760, fill: "backwards" });
        primo && fra(1700, () => (salta(e, 1), onda(centro(e, 0.9), COL[chi(p)], 60, 5, 0.34), setTimeout(vivo(() => salta(lato(), 0.7)), 214)));
      } else if (at === 2) {
        muovi(e, [{ transform: "translateX(190%)", opacity: 0 }, { opacity: 1, offset: 0.2 }, { transform: "translateX(-10%) rotate(-7deg)", offset: 0.8 }, { transform: "none" }], { duration: 620, delay: 820, fill: "backwards" });
        primo &&
          fra(1480, () => {
            const ms = riga(230, 3);
            SU.tra(ms, "batte");
            setTimeout(vivo(() => batte(mezzo(), 84)), ms - 210);
            setTimeout(vivo(() => (schizza(mezzo(), COL[lui(p)], 16, 1, 1), schizza(mezzo(), COL[chi(p)], 16, 1, 1), salta(e), salta(lato(), 0.6), tre(p) && salta(q(".gx-ga"), 0.7))), ms);
          });
      } else if (at === 3) {
        if (!primo) return void muovi(e, [{ opacity: 0 }, { opacity: 1 }], { duration: 700, delay: 500, fill: "backwards" });
        /* arriva vicino come prima, poi il cuore si rompe e si allontana */
        const r = riga(1500, 3);
        muovi(e, [{ transform: "translate(-52%,24%) scale(1.3)", filter: "none", opacity: 0 }, { opacity: 1, offset: 0.12 }, { transform: "translate(-52%,24%) scale(1.3)", filter: "none", offset: 0.6 }, { transform: "none" }], { duration: r + 1000, fill: "backwards", easing: "linear" });
        SU.tra(r, "spezza");
        fra(r, () => (batte(mezzo(), 84, 1), schizza(mezzo(), "#050607", 26, 1.3, 1), onda(mezzo(), "#8fb6d8", 120, 6)));
      } else {
        /* il Silenzio se lo porta via: dal tuo fianco al suo, e diventa nero */
        muovi(e, [{ transform: "translate(-45%,40%) scale(1.3)", filter: "none", opacity: 0 }, { opacity: 1, offset: 0.1 }, { transform: "translate(-45%,40%) scale(1.3)", filter: "none", offset: 0.45 }, { transform: "translate(12%,-6%) scale(.9)", offset: 0.85 }, { transform: "none" }], { duration: 1900, fill: "backwards" });
        fra(1250, () => schizza(centro(e), "#050607", 34, 1.3));
      }
    },
    /* quello che succede a te lo sente anche chi ti guarda */
    sente: (cosa, n) => {
      const e = lei();
      if (!e || piano.matches) return;
      const at = +e.dataset.at,
        vicini = at < 3 || +e.dataset.f > 1;
      if (cosa === "ahi") muovi(q(".gx-fi", e), [{ transform: "none" }, { transform: `translateX(-9%) rotate(-${5 + Math.min(8, n * 0.4)}deg) scale(.95)`, offset: 0.25 }, { transform: "none" }], { duration: 520 });
      else if (cosa === "colpo" && vicini && n > 7) salta(e, 0.6);
      else if (cosa === "vinta" && at < 3) {
        salta(e, 1.2);
        alt() && salta(alt(), 1);
        if (at === 2) batte([(centro(e)[0] + centro(alt() || e)[0]) / 2, e.getBoundingClientRect().top - 18], 46);
      }
    },
    /* un voto battuto: il nero si stacca e chi ami torna più vicino */
    libera: f => {
      const e = lei();
      if (!e) return;
      e.dataset.f = f;
      if (alt()) alt().dataset.f = f;
      if (piano.matches) return;
      const c = centro(e);
      schizza(c, "#050607", 30, 1.4);
      schizza(c, COL[chi(P())], 14 + f * 10, 1.2);
      onda(c, COL[chi(P())], 110, 8);
      salta(e, 0.8);
    },
    /* sulla mappa: prima accanto, poi attaccati, poi un piano più su che se ne va, alla fine dal Silenzio */
    mappa: (p, x, y, boss, H, su) => {
      const at = atto({ f: p.f + 1 }, boss),
        s = (l, t, c = "", k = "", f = figura(chi(p))) => `<span class="gx-lei2 a${at}${c}" style="left:${l}%;top:${t}px" aria-hidden="true">${k}${f}</span>`;
      const lato = x > 50 ? -1 : 1,
        D = figura("droppino");
      if (tre(p)) {
        /* uno per parte, poi vicini, poi lontani, poi lei dal Silenzio */
        if (at === 4) return s(50 + 24, su + 128) + s(x + lato * 12, y, " vic", "", D);
        if (!p.qui) return s(42, y + 52) + s(58, y + 52, "", "", D);
        return at === 2 ? s(x + lato * 12, y, "", "", D) + s(x + lato * 21, y, "", `<i class="gx-cu2 met${lato < 0 ? " de" : ""}">${cuore(p)}</i>`) : s(x + lato * (at === 1 ? 24 : 34), at === 1 ? y : y - H * 0.55) + s(x + lato * 12, y, at === 3 ? " vic" : "", "", D);
      }
      if (at === 4) return s(50 + 24, su + 128);
      if (!p.qui) return s(50, y + 52);
      return at === 1 ? s(x + lato * 15, y) : at === 2 ? s(x + lato * 10, y, "", `<i class="gx-cu2">${cuore(p)}</i>`) : s(x + lato * 24, y - H * 0.55);
    },
    fine: p => `${tre(p) ? `<span class="gx-lui gx-sin ch-droppino">${figura("droppino")}</span>` : ""}<span class="gx-lui ch-${chi(p)}">${figura(chi(p))}</span><span class="gx-cuf">${cuore(p)}</span>`
  };
};
