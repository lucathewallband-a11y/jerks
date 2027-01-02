/* TRAP TEN, LA SEASON (Luca, 2 gen 2027: "anche sugli altri due fai le season in stile Drop the silence").
   Un mese, dieci date. Il luogo è il muro del gioco diventato una gradinata di casse nel viale sotto la pioggia: dieci file da nove, si parte dal basso e ogni data vinta accende la sua. Chi arriva in cima sceglie UNA carta su tre, sua per sempre: si vince solo così e non ha doppioni.
   Le regole di ogni data e le carte di ogni mese stanno in traptenregole.js (DATE, PREMI), il muro si gioca in trapten.js.
   In "jerks-gi", voce tt: se = {m "2027-01", g la prossima data, t quante volte si è persa, p il muro a metà}, vs = {mese: artista, "" = vinto e ancora da scegliere}. Da due telefoni li unisce giUnisci (app.js).
   Immagini in ten/season/, fatte da jerks/trapten/season/ nella cartella del progetto */
window.DRPTENS = X => {
  "use strict";
  const { R, D, q, SU } = X,
    DATE = R.DATE.length,
    IM = f => `ten/season/${f}.webp?v=1`,
    /* dove sta ogni fila nel disegno, dal basso: [sinistra, sopra, destra, sotto], da 0 a 1 */
    FILE = {
      tel: [[0.0529, 0.7291, 0.9471, 0.7749], [0.0836, 0.6516, 0.9164, 0.6943], [0.1103, 0.584, 0.8897, 0.624], [0.1339, 0.5246, 0.8661, 0.5622], [0.1547, 0.472, 0.8453, 0.5074], [0.1733, 0.425, 0.8267, 0.4585], [0.19, 0.3829, 0.81, 0.4147], [0.205, 0.3448, 0.795, 0.375], [0.2187, 0.3102, 0.7813, 0.3391], [0.2312, 0.2788, 0.7688, 0.3063]],
      pc: [[0.371, 0.7291, 0.629, 0.7749], [0.3799, 0.6516, 0.6201, 0.6943], [0.3876, 0.584, 0.6124, 0.624], [0.3944, 0.5246, 0.6056, 0.5622], [0.4004, 0.472, 0.5996, 0.5074], [0.4058, 0.425, 0.5942, 0.4585], [0.4106, 0.3829, 0.5894, 0.4147], [0.4149, 0.3448, 0.5851, 0.375], [0.4189, 0.3102, 0.5811, 0.3391], [0.4225, 0.2788, 0.5775, 0.3063]]
    },
    MIS = { tel: [780, 1690], pc: [1680, 1050] },
    VERDE = [20, 226, 112],
    ROSA = [255, 24, 128],
    FESTA = [[255, 176, 60], [255, 60, 160], [140, 90, 255], [60, 170, 255]],
    oggi = () => window.DRPTENOGGI || new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Rome" }),
    mese = () => oggi().slice(0, 7),
    nome = (m = mese()) => new Date(m + "-15T12:00").toLocaleDateString("it-IT", { month: "long" }),
    restano = () => {
      const [a, m, g] = oggi().split("-").map(Number);
      return new Date(a, m, 0).getDate() - g + 1;
    };
  let presa = "";
  /* la season di adesso. Un mese nuovo riparte dalla prima data */
  const z = () => {
      const S = X.S();
      if (!S.se || S.se.m !== mese()) S.se = { m: mese(), g: 1, t: 0 };
      return S.se;
    },
    carica = (tel, w) => {
      const S = X.S(),
        o = S.se;
      S.vs = Object.fromEntries(Object.entries(S.vs && typeof S.vs === "object" ? S.vs : {}).filter(([m, a]) => /^\d{4}-\d\d$/.test(m) && typeof a === "string"));
      S.se = o && /^\d{4}-\d\d$/.test(o.m) ? { m: o.m, g: Math.min(DATE + 1, Math.max(1, o.g | 0)), t: Math.max(0, o.t | 0), ...(o.p && o.p.se && X.buono(o.p) ? { p: o.p } : {}) } : null;
      const s = z();
      if (tel && tel.w >= w && tel.m === s.m && tel.g === s.g && X.buono(tel.p)) s.p = tel.p;
      if (s.p && s.p.l !== s.g) delete s.p;
    },
    attesa = () => Object.keys(X.S().vs).find(m => !X.S().vs[m]) || "",
    /* le tre del mese, senza quelle già mie (un altro anno) */
    premio = m => (L => (L.length ? L : R.PREMI[m.slice(5)]))(R.PREMI[m.slice(5)].filter(a => !Object.values(X.S().vs).includes(a))),
    faccia = a => `<span class="tt-sta">${D.faccia("sta|" + a)}</span>`,
    regola = () => [R.DATE[Math.min(z().g, DATE) - 1].n, R.DATE[Math.min(z().g, DATE) - 1].d],
    scelta = st => `<div class="tt-mod" role="group">${["Livelli", "Season"].map((t, i) => `<button type="button" data-${i ? "season" : "livelli"} aria-pressed="${i === st}">${t}</button>`).join("")}</div>`;

  /* ---------- la gradinata ---------- */
  const foto = {},
    prendi = f =>
      (foto[f] =
        foto[f] ||
        new Promise(ok => {
          const i = new Image();
          i.onload = () => ok(i);
          i.onerror = () => {
            delete foto[f];
            ok(null);
          };
          i.src = IM(f);
        }));
  /* la luce di una fila: il grigio diventa trasparenza, il colore è uno solo */
  const tinta = (im, [r, g, b], bi) => {
    const c = document.createElement("canvas"),
      x = ((c.width = im.width), (c.height = im.height), c.getContext("2d", { willReadFrequently: true }));
    x.drawImage(im, 0, 0);
    const P = x.getImageData(0, 0, c.width, c.height),
      d = P.data;
    for (let i = 0; i < d.length; i += 4) {
      const a = d[i] / 255,
        w = a * a * a * bi;
      d[i] = r + (255 - r) * w;
      d[i + 1] = g + (255 - g) * w;
      d[i + 2] = b + (255 - b) * w;
      d[i + 3] = Math.min(255, a * 290);
    }
    x.putImageData(P, 0, 0);
    return c;
  };
  /* la gradinata sta tutta tra il titolo e i tasti: la sua misura la decide lo spazio. Il disegno stretto se copre lo schermo, se no quello largo */
  const posto = () => {
    const E = q(".tt-se"),
      W = E.clientWidth,
      H = E.clientHeight,
      lato = W > H && H < 520,
      su = lato ? 8 : q(".tt-se-a").offsetHeight + 4,
      giu = lato ? 12 : q(".tt-se-b").offsetHeight + 6,
      cima = H < 700 && !lato ? 0.25 : 0.15, // dove comincia la goccia in cima; sui telefoni bassi sta dietro al titolo
      h0 = Math.max(240, (H - su - giu) / (0.775 - cima)),
      pieno = (W * MIS.tel[1]) / MIS.tel[0], // quanto è alto il disegno stretto quando copre lo schermo: se manca poco si allarga
      v = !lato && pieno <= h0 * 1.14 ? "tel" : "pc",
      h = v === "tel" ? Math.max(h0, pieno) : h0,
      w = (h * MIS[v][0]) / MIS[v][1],
      x = (lato && q(".tt-io", E) ? W * 0.34 : W / 2) - w / 2,
      y = H - giu - h * 0.775;
    q(".tt-se-w", E).classList.toggle("pc", v === "pc");
    q(".tt-se-w", E).style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px`;
    return { v, w, h, x, y };
  };
  const accendi = async (fatte, ora, festa) => {
    const E = q(".tt-se"),
      P = posto(),
      w = q(".tt-se-w", E),
      n = (w.n = (w.n || 0) + 1),
      vivo = () => E.isConnected && w.n === n;
    q(".tt-se-f", E).innerHTML = festa
      ? ""
      : R.DATE.map((r, i) => {
          const [a, b, c, d] = FILE[P.v][i],
            g = i + 1;
          return `<button type="button" class="tt-da${g < ora || fatte >= g ? " si" : g === ora ? " ora" : ""}" data-data="${g}" style="left:${(P.x + a * P.w).toFixed(1)}px;top:${(P.y + b * P.h).toFixed(1)}px;width:${((c - a) * P.w).toFixed(1)}px;height:${((d - b) * P.h).toFixed(1)}px" aria-label="Data ${g}, ${r.n}"${g === ora ? ' aria-current="step"' : ""}><b>${g}</b></button>`;
        }).join("");
    const [base, ...luci] = await Promise.all([prendi(P.v), ...Array.from({ length: Math.min(DATE + (fatte >= DATE || festa ? 1 : 0), Math.max(fatte, ora) + (fatte >= DATE ? 1 : 0)) }, (_, i) => prendi(P.v + "-" + i))]);
    if (!base || !vivo()) return;
    const [A, B] = w.querySelectorAll("canvas");
    for (const c of [A, B]) (c.width = base.width), (c.height = base.height);
    const a = A.getContext("2d"),
      b = B.getContext("2d");
    a.drawImage(base, 0, 0);
    a.globalCompositeOperation = "lighter";
    luci.forEach((im, i) => {
      if (!im || i + 1 > fatte + (fatte >= DATE)) return;
      a.globalAlpha = festa ? 0.7 : Math.max(0.4, 0.82 - fatte * 0.045); // più file accese, meno abbagliano
      a.drawImage(tinta(im, festa ? FESTA[i % 4] : VERDE, 0.3), 0, 0, A.width, A.height);
    });
    if (!festa && ora <= DATE && luci[ora - 1]) {
      const p = tinta(luci[ora - 1], ROSA, 0.3);
      a.globalAlpha = 0.55;
      a.drawImage(p, 0, 0, A.width, A.height);
      b.drawImage(p, 0, 0, B.width, B.height);
    }
    w.classList.add("su");
  };
  /* Droppino sulla fila dove si è arrivati. Dopo una vittoria ci salta sopra */
  const omino = (ora, da) => {
    const io = q(".tt-se .tt-io"),
      dove = g => {
        const e = q(`.tt-se [data-data="${Math.min(g, DATE)}"]`);
        return e ? [e.offsetLeft + (e.offsetWidth * 7.5) / 9, e.offsetTop + e.offsetHeight * 0.16, e.offsetHeight * 1.25] : [0, 0, 30];
      },
      [x, y, w] = dove(ora);
    io.style.cssText = `left:${x}px;top:${y}px;width:${Math.max(26, w)}px`;
    if (!da || X.piano()) return;
    const [a, b] = dove(da),
      dx = a - x,
      dy = b - y;
    io.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: `translate(${dx}px,${dy}px) scale(1.16,.8)`, offset: 0.25 }, { transform: `translate(${dx * 0.5}px,${dy - Math.max(50, -dy * 0.3)}px) scale(.94,1.12)`, offset: 0.62 }, { transform: "scale(1.14,.84)", offset: 0.86 }, { transform: "none" }], { duration: 760, delay: 420, fill: "backwards", easing: "ease-in-out" });
  };
  const fondo = h => `<div class="tt-se"><div class="tt-se-w" aria-hidden="true"><canvas></canvas><canvas></canvas></div><div class="tt-se-p" aria-hidden="true"><i></i><i></i></div>${h}</div>`;
  const mostra = g => {
    const s = z(),
      r = R.DATE[g - 1];
    q(".tt-se-r").innerHTML = `<b>${g === s.g ? "" : g + ". "}${r.n}</b><span>${r.d}</span>`;
    q(".tt-se-f").querySelectorAll(".tt-da").forEach((e, i) => e.classList.toggle("vede", i + 1 === g && g !== s.g));
  };
  const casa = vinta => {
    X.ferma();
    X.mia(true);
    const m = attesa();
    if (m) return scegli(m, 1);
    const s = z(),
      fatte = s.g - 1,
      tutte = fatte >= DATE,
      a = X.S().vs[s.m],
      gg = restano();
    SU.musica("mappa");
    X.scena(
      "stagione",
      fondo(`<div class="tt-se-f"></div><span class="tt-io" aria-hidden="true"><img src="goccia/felpa-verde.webp?v=96" alt=""><svg viewBox="0 0 460 552"><g transform="translate(186 280) scale(-1 1)"><path d="${X.occhi}"/></g><g transform="translate(273 280)"><path d="${X.occhi}"/></g></svg></span>
      <div class="tt-se-a">${scelta(1)}<h1>${nome()}</h1><p>${tutte ? "Tutte e dieci fatte" : `Data ${s.g}, ` + (gg === 1 ? "ultimo giorno" : `ancora ${gg} giorni`)}</p></div>
      <div class="tt-se-b"><p class="tt-se-r" aria-live="polite"></p><div class="tt-se-t"><button type="button" class="tt-se-c" data-premio><span>${(a ? [a] : premio(s.m)).map(faccia).join("")}</span><b>${a ? "La tua carta" : "Una è tua"}</b></button>${tutte ? "" : `<button type="button" class="btn tt-go" data-gioca>${s.p ? "Riprendi" : "Gioca"}</button>`}</div></div>`)
    );
    accendi(fatte, s.g);
    omino(s.g, vinta && s.g > 1 ? s.g - 1 : 0);
    if (!tutte) mostra(s.g);
    if (vinta) {
      const e = q(`.tt-se [data-data="${s.g - 1}"]`);
      e && !X.piano() && [1.5, 4.5, 7.5].forEach((k, i) => setTimeout(() => X.vivo() && e.isConnected && X.schizza([e.offsetLeft + (e.offsetWidth * k) / 9, q(".tt-se").getBoundingClientRect().top + e.offsetTop + e.offsetHeight / 2], X.VD, 20, 0.8), 260 + i * 110));
    }
  };

  /* ---------- il premio: tre carte, una sola è tua ---------- */
  const davanti = () => {
    const C = [...q(".tt-se").querySelectorAll(".tt-se-3 > button")],
      k = C.findIndex(e => e.dataset.stella === presa);
    C.forEach((e, i) => {
      const d = C.length < 2 ? 0 : ((i - k + 1 + C.length) % C.length) - 1;
      e.dataset.po = d;
      e.setAttribute("aria-pressed", !d);
    });
    const t = q(".tt-se [data-tieni]");
    if (t) t.textContent = "Prendi " + presa;
  };
  const scegli = (m, davvero) => {
    const a = X.S().vs[m],
      L = a ? [a] : premio(m);
    presa = L[a ? 0 : 1] || L[0];
    X.scena(
      "premio",
      fondo(`<div class="tt-se-f"></div><div class="tt-se-a"><h2>${davvero ? `Hai vinto ${nome(m)}` : a ? `La tua carta di ${nome(m)}` : `Vinci ${nome(m)}, una è tua`}</h2></div>
      <div class="tt-se-3">${L.map(n => `<button type="button" data-stella="${n}" aria-label="${n}">${faccia(n)}</button>`).join("")}</div>
      <div class="tt-se-b"><button type="button" class="btn tt-go" ${davvero ? "data-tieni" : "data-season"}>${davvero ? "" : "Ok"}</button></div>`)
    );
    davanti();
    accendi(DATE, DATE + 1, 1);
    SU.fai(davvero ? "vinta" : "tocco");
  };
  const tieni = b => {
    const m = attesa(),
      e = q('.tt-se-3 [data-po="0"]');
    if (!m || !e) return;
    X.S().vs[m] = presa;
    X.salva();
    b.disabled = true;
    const r = e.getBoundingClientRect(),
      p = [r.left + r.width / 2, r.top + r.height * 0.4];
    X.piano() || ["#f5b23a", "#ff3f9d", "#38b8ff", X.VD].forEach((c, i) => setTimeout(() => X.vivo() && X.schizza(p, c, 26, 1.7), i * 110));
    SU.fai("vinta");
    q(".tt-se").classList.add("presa");
    setTimeout(() => X.vivo() && e.isConnected && casa(), 1700);
  };

  return {
    z,
    carica,
    casa,
    regola,
    nome: () => (n => n[0].toUpperCase() + n.slice(1))(nome(z().m)),
    scelta,
    coperta: () => X.coperta(0, z().g - 1, "sta|?"),
    muro: nuovo => {
      const s = z();
      if (s.g > DATE) s.g = DATE;
      if (nuovo) s.t++;
      if (nuovo || !s.p) {
        s.p = R.data(s.m, s.g, s.t, +(localStorage.getItem("jerks-ttd") === "1"));
        X.salva();
      }
      return s.p;
    },
    /* data fatta. Torna true se era l'ultima: il mese è tuo, anche se è finito mentre giocavi */
    fatta: () => {
      const S = X.S(),
        s = S.se,
        ultima = s.g >= DATE;
      if (ultima && !(s.m in S.vs)) S.vs[s.m] = "";
      S.se = { m: s.m, g: s.g + 1, t: 0 };
      return ultima;
    },
    persa: () => {
      const s = X.S().se;
      s.t++;
      delete s.p;
    },
    misura: () => {
      const s = z(),
        casaE = q(".tt-se .tt-io");
      casaE ? (accendi(s.g - 1, s.g), omino(s.g)) : accendi(DATE, DATE + 1, 1);
    },
    tocca: (b, d) => {
      if ("season" in d) return SU.fai("tocco"), casa(), true;
      if ("premio" in d) return scegli(z().m), true;
      if ("tieni" in d) return tieni(b), true;
      if (d.stella) return (presa = d.stella), davanti(), SU.fai("presa", 2), true;
      if (d.data) {
        const g = +d.data,
          s = z();
        SU.fai("tocco");
        if (g === s.g && b.classList.contains("ora") && !b.classList.contains("vede") && q(".tt-se-r b").textContent === R.DATE[g - 1].n) return X.gioca(), true;
        return mostra(g), true;
      }
      return false;
    }
  };
};
