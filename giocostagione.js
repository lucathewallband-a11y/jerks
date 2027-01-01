/* DROP THE SILENCE, LA STAGIONE (Luca, 1 gen 2027: "lo facciamo seasonal con un deck personalizzabile... un limite di 50 carte dove tu le devi inserire, dal comune fino al platinum, senza la platinum e la leggendaria dello stesso artista").
   Le regole del mazzo stanno in giocoregole.js (STAG), qui ci sono la schermata della stagione e quella dove si fa il mazzo.
   Una stagione è un mese: dieci date, ogni data è una salita un po' più dura. A fine mese si riparte dalla prima e cambiano le carte prestate; mazzo e carte restano.
   Si usano le carte dell'album (D.mieS); chi ne ha poche completa con quelle prestate, uguali per tutti.
   S.mo = 1 se si sta giocando la stagione, S.pa = la partita dell'altro modo, messa da parte. S.se = {m "2027-01", g la prossima data}, S.mz = il mazzo, [carte] */
window.DRPST = X => {
  "use strict";
  const { G, D, q, SC, B0, esc, ico, GOC } = X,
    T = G.STAG,
    oggi = () => new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Rome" }),
    mese = () => oggi().slice(0, 7),
    nome = m => new Date(m + "-15T12:00").toLocaleDateString("it-IT", { month: "long" }),
    restano = () => {
      const [a, m, g] = oggi().split("-").map(Number);
      return new Date(a, m, 0).getDate() - g + 1;
    },
    se = () => {
      const S = X.S();
      if (!S.se || S.se.m !== mese()) S.se = { m: mese(), g: 1 };
      return S.se;
    };
  let mie = new Set(),
    pool = [],
    filtro = "";
  /* LE CARTE DELLA STAGIONE: S.vs = {mese: artista}, 0 = vinto e ancora da scegliere */
  const vinte = () => Object.values(X.S().vs || {}).filter(Boolean).map(a => "sta|" + a),
    attesa = () => Object.keys(X.S().vs || {}).find(m => !X.S().vs[m] && G.STAGIONI[m]) || "",
    premio = m => (G.STAGIONI[m] || []).map(a => "sta|" + a);
  let presa = "";
  /* IL PREMIO: le tre carte in fondo al viale, con tutte e dieci le porte accese. Una sta davanti, si tocca un'altra e passa avanti lei. v = si sceglie davvero */
  const trio = (m, v) => {
    const a = (X.S().vs || {})[m],
      L = a ? ["sta|" + a] : premio(m);
    presa = L[a ? 0 : 1] || L[0];
    return `<div class="sea pre"><div class="sea-w" aria-hidden="true"><canvas></canvas><canvas class="sea-l"></canvas><i></i><i></i></div><div class="sea-a"><h2>${v ? `Hai vinto ${nome(m)}` : a ? `La tua carta di ${nome(m)}` : `Vinci ${nome(m)}, una è tua`}</h2></div><div class="pre-c">${L.map(id => X.cartaH(id, 0, { at: `data-stella="${esc(id)}"` })).join("")}</div><div class="sea-b"><p class="pre-d"></p><button type="button" class="btn" ${v ? "data-tieni" : "data-via"}></button></div></div>`;
  };
  const davanti = E => {
    const C = [...E.querySelectorAll(".pre-c .gx-c")],
      k = C.findIndex(e => e.dataset.stella === presa);
    C.forEach((e, i) => {
      const d = C.length < 2 ? 0 : ((i - k + 1 + C.length) % C.length) - 1;
      e.dataset.po = d;
      e.setAttribute("aria-pressed", !d);
    });
    q(".pre-d", E).textContent = G.testo(G.mossa(presa, 0));
    q(".sea-b .btn", E).textContent = "tieni" in q(".sea-b .btn", E).dataset ? "Prendi " + G.artista(presa) : "Ok";
  };
  const lucePremio = E => {
    davanti(E);
    accendi(T.date + 1, 0, q(".sea-w", E), 1);
  };
  const scegli = () => {
    const m = attesa();
    if (!m) return X.titolo();
    X.scena("premio", trio(m, 1));
    lucePremio(SC);
    X.SU.fai("vinta");
  };
  /* quello che puoi mettere: prima le tue, poi le prestate; dalle più forti */
  const prepara = () => {
    mie = new Set([...vinte(), ...D.mieS()]);
    const ho = new Set([...mie].flatMap(G.artisti)),
      P = G.prestito(X.tutte(), se().m).filter(id => !ho.has(G.artista(id))),
      forti = L => L.sort((a, b) => G.peso(b) - G.peso(a) || (G.artista(a) < G.artista(b) ? -1 : 1));
    pool = [...forti([...mie]), ...forti(P)];
    const S = X.S(),
      ci = new Set(pool);
    S.mz = (S.mz || []).filter((id, i, L) => ci.has(id) && (!G.ePla(id) || L.findIndex(G.ePla) === i));
    /* chi arriva la prima volta ha già un mazzo con cui salire */
    if (!S.mz.length) S.mz = G.completa([], pool, X.chi());
  };
  const M = () => X.S().mz;
  const goccia = (n, c = "") => `<span class="st-g ${c}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${GOC}"/></svg><b>${n}</b></span>`;
  const scelta = st => `<div class="st-sc" role="group">${["Salita", "Stagione"].map((t, i) => `<button type="button" data-modo="${i}" aria-pressed="${i === st}">${t}</button>`).join("")}</div>`;
  /* L'INGRESSO (Luca, 1 gen 2027: "la season deve essere la cosa più figa del mondo"). Un luogo solo: il viale della città di casse sotto la pioggia, dieci porte d'acciaio grandi come palazzi, una per data, e in fondo il Silenzio.
     Le porte fatte restano verdi, quella di stasera batte in rosa, le altre sono spente. Immagini in gioco/season/ (pioggia/season.py e posa.py della cartella del progetto): la città, e per ogni porta la sola luce, in grigio, da colorare qui */
  const casa = p => {
    if (!p) prepara();
    const s = se(),
      g = p ? p.st.g : Math.min(s.g, T.date),
      L = M(),
      ok = G.regolare(L),
      tutte = s.g > T.date && !p,
      anno = L.find(G.ePla),
      forti = [...L].sort((a, b) => b.startsWith("sta|") - a.startsWith("sta|") || G.peso(b) - G.peso(a)).filter(id => id !== anno),
      tre = [forti[0], anno || forti[1], forti[anno ? 1 : 2]].filter(Boolean),
      vinta = (X.S().vs || {})[s.m],
      pr = premio(s.m),
      reg = G.SERATE[p ? p.st.r : G.serataDi(s.m, g)],
      f = G.spinte(p ? p.st.k : s.k),
      c = L.length && !ok ? stato(L) : "";
    setTimeout(accendi, 0, Math.min(s.g, T.date + 1), g);
    return `<div class="sea"><div class="sea-w" aria-hidden="true"><canvas></canvas><canvas class="sea-l"></canvas><i></i><i></i></div>
      <div class="sea-a">${scelta(1)}<h1>${nome(s.m)}</h1><p>${tutte ? "Tutte e dieci fatte" : restano() === 1 ? "Ultimo giorno" : `Ancora ${restano()} giorni`}</p></div>
      <div class="sea-b"><div class="sea-chi">${
        p ? `<span class="ch-${p.chi}">${X.figura(p.chi)}</span>` : Object.entries(G.CHI).map(([k, x]) => `<button type="button" data-chi="${k}" class="ch-${k}" aria-label="${x.n}, ${T.vita[k] || x.vita} di vita. ${esc(x.d)}" aria-pressed="${k === X.chi()}">${X.figura(k)}</button>`).join("")
      }</div>
      <button type="button" class="sea-r" data-serate><b>${reg.n}</b><span>${reg.d}</span></button>
      ${p ? "" : `<p class="sea-d"><b>${G.CHI[X.chi()].n}.</b> ${G.CHI[X.chi()].d}${f ? ` Il pubblico ti spinge: nemici più deboli del ${Math.round(f * 100)}%.` : ""}</p>`}
      <div class="sea-t">${p ? '<button type="button" class="sea-x" data-abbandona>Ricomincia</button>' : `<button type="button" class="sea-c" data-costruisci aria-label="Il tuo mazzo, ${G.pesa(L)} gocce su ${T.gocce}"><span>${tre.map(id => X.cartaH(id, 0, { tag: "span" })).join("")}</span><b>${c || "Mazzo"}</b></button>`}<button type="button" class="btn" ${p ? "data-riprendi" : "data-comincia" + (ok ? "" : " disabled")}>${p ? "Riprendi" : "Data " + g}</button>${pr.length ? `<button type="button" class="sea-c${attesa() ? " pronta" : ""}" ${attesa() ? "data-scelgo" : `data-bando="${s.m}"`}><span>${(vinta ? ["sta|" + vinta] : pr).map(id => X.cartaH(id, 0, { tag: "span" })).join("")}</span><b>${attesa() ? "Scegli" : vinta ? "Tua" : "Premio"}</b></button>` : ""}</div></div></div>`;
  };
  const foto = {},
    prendi = n => (foto[n] = foto[n] || new Promise(f => { const i = new Image(); i.onload = () => f(i); i.onerror = () => f(null); i.src = `gioco/season/${n}.webp?v=1`; }));
  /* la luce di una porta: il grigio diventa trasparenza, il colore è uno solo. [r, g, b] e quanto è bianca al centro */
  const tinta = (im, [r, g, b], bi = 0.75) => {
    const c = document.createElement("canvas"),
      x = ((c.width = im.width), (c.height = im.height), c.getContext("2d", { willReadFrequently: true }));
    x.drawImage(im, 0, 0);
    const D = x.getImageData(0, 0, c.width, c.height),
      d = D.data;
    for (let i = 0; i < d.length; i += 4) {
      const a = d[i] / 255,
        w = a * a * a * bi;
      d[i] = r + (255 - r) * w;
      d[i + 1] = g + (255 - g) * w;
      d[i + 2] = b + (255 - b) * w;
      d[i + 3] = Math.min(255, a * 290);
    }
    x.putImageData(D, 0, 0);
    return c;
  };
  const accendi = async (fatte, ora, W = q(".sea-w", SC), festa) => {
    if (!W) return;
    const [A, B] = W.querySelectorAll("canvas"),
      v = innerWidth > innerHeight ? "pc" : "tel",
      base = await prendi(v);
    if (!base || !W.isConnected) return;
    for (const c of [A, B]) (c.width = base.width), (c.height = base.height);
    const a = A.getContext("2d"),
      b = B.getContext("2d");
    a.drawImage(base, 0, 0);
    W.classList.add("su");
    const luci = await Promise.all(Array.from({ length: Math.min(T.date, Math.max(fatte - 1, ora)) }, (_, i) => prendi(v + "-" + i)));
    if (!W.isConnected) return;
    a.globalCompositeOperation = "lighter";
    a.globalAlpha = festa ? 0.4 : Math.min(0.26, 0.9 / fatte);
    luci.forEach((im, i) => im && i + 1 < fatte && i + 1 !== ora && a.drawImage(tinta(im, festa ? [[255, 176, 60], [255, 60, 160], [140, 90, 255], [60, 170, 255]][i % 4] : [20, 226, 112], 0.1), 0, 0, A.width, A.height));
    if (luci[ora - 1]) {
      a.globalAlpha = 1;
      a.drawImage(tinta(luci[ora - 1], [255, 24, 128], 0.12), 0, 0, A.width, A.height);
      b.globalAlpha = 0.6;
      b.drawImage(tinta(luci[ora - 1], [255, 50, 150], 0.5), 0, 0, B.width, B.height);
    }
    W.classList.add("ac");
  };
  /* si parte: si passa attraverso la porta */
  const entra = () =>
    new Promise(f => {
      const E = q(".sea", SC);
      if (!E || matchMedia("(prefers-reduced-motion: reduce)").matches) return f();
      E.classList.add("via");
      X.SU.fai("su");
      setTimeout(f, 820);
    });
  /* cosa manca perché il mazzo valga */
  const stato = L => {
    const c = T.carte - L.length,
      g = G.pesa(L) - T.gocce;
    return g > 0 ? `${g} ${g === 1 ? "goccia" : "gocce"} di troppo` : c > 0 ? (c === 1 ? "Manca una carta" : `Mancano ${c} carte`) : "";
  };
  /* ---------- il mazzo ---------- */
  /* IN ORDINE DI RARITÀ (Luca, 1 gen 2027: "il modo di scegliere le carte è confuso... mettimelo anche in ordine di rarità"): una sezione a testa, la stessa scala dell'album (kRaro in app.js); dentro, da chi ha più gocce. Sopra, due righe: la rarità porta alla sezione, cosa fanno le filtra */
  const RARE = [["pla", "Platinum"], ["sta", "Stagione"], ["leg", "Leggendarie"], ["fus", "Fusioni"], ["lava", "Lava"], ["punk", "Punk"], ["trap", "Trap"], ["gold", "Gold"], ["cur", "Base"]],
    materia = id => id.split("|")[0];
  const FIL = [["", "Tutte"], ["si", "Nel mazzo"], ["mie", "Le mie"], ["d", "Note"], ["k", "Colata"], ["s", "Scudi"], ["h", "Altre"]],
    barra = () => {
      const L = M(),
        g = G.pesa(L),
        b = (n, max, t, k) => `<div class="st-b ${k}${n > max ? " no" : n === max ? " pi" : ""}"><span><b>${n}</b> di ${max} ${t}</span><i style="--p:${Math.min(1, n / max)}"></i></div>`,
        m = stato(L);
      q(".st-ba", SC).innerHTML = b(L.length, T.carte, "carte", "ca") + b(g, T.gocce, "gocce", "go");
      /* quante ne hai di ogni mestiere e di ogni rarità, scritto dove si sceglie */
      SC.querySelectorAll("[data-fil]").forEach(e => {
        const k = e.dataset.fil;
        if (k.length === 1) e.querySelector("b").textContent = L.filter(id => G.mestiere(id) === k).length;
      });
      SC.querySelectorAll("[data-nr]").forEach(e => {
        const n = L.filter(id => materia(id) === e.dataset.nr).length;
        e.textContent = n ? n + " nel mazzo" : "";
      });
      const f = q("[data-fatto]", SC);
      f.textContent = m || "Fatto";
      f.classList.toggle("k", !!m);
    };
  const costruisci = () => {
    const si = new Set(M()),
      una = id => `<div class="st-c${si.has(id) ? " si" : ""}" data-c="${esc(id)}">${X.conTesto(id, G.ePla(id) ? 1 : 0, `data-metti="${esc(id)}"`)}<i class="st-ok" aria-hidden="true"></i><small>${mie.has(id) ? "" : "Prestata"}</small></div>`,
      pla = pool.filter(G.ePla);
    X.scena(
      "mazzo",
      `<div class="st-co"><div class="st-su"><h2>Il tuo mazzo</h2><div class="st-ba"></div><div class="st-fl" role="group" aria-label="Mostra">${FIL.map(([k, t]) => `<button type="button" data-fil="${k}" aria-pressed="${k === filtro}">${k.length === 1 ? `${ico(k)}${t} <b></b>` : t}</button>`).join("")}</div><div class="st-fl st-ra" role="group" aria-label="Vai alla rarità">${RARE.filter(([k]) => k === "pla" || pool.some(id => materia(id) === k)).map(([k, t]) => `<button type="button" data-rara="${k}" style="--t:${X.TINTA[k]}">${t}</button>`).join("")}</div></div><section class="st-an" data-sez="pla"><h3>Platinum, la carta dell'anno</h3>${pla.length ? `<div class="st-pl${pla.length < 3 ? " po" : ""}">${pla.map(una).join("")}</div><p class="st-di" role="status"></p>` : `<div class="st-nn"><span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${GOC}"/></svg></span><p>Ce l'ha chi completa le sette Leggendarie.</p></div>`}</section>${RARE.slice(1)
        .map(([k, t]) => [k, t, pool.filter(id => materia(id) === k)])
        .filter(x => x[2].length)
        .map(([k, t, L]) => `<section class="st-se" data-sez="${k}" style="--t:${X.TINTA[k]}"><h3>${t}<small data-nr="${k}"></small></h3><div class="gx-gr st-gr">${L.sort((a, b) => G.peso(b) - G.peso(a) || mie.has(b) - mie.has(a) || (G.artista(a) < G.artista(b) ? -1 : 1)).map(una).join("")}</div></section>`)
        .join("")}<p class="gx-de st-vu" hidden>Qui non c'è ancora niente</p><div class="gx-bt st-bt"><button type="button" class="btn k" data-svuota>Svuota</button><button type="button" class="btn k" data-completa>Completa</button><button type="button" class="btn" data-fatto></button></div></div>`
    );
    barra();
    anno();
    mostra();
  };
  const mostra = () => {
    const si = new Set(M());
    let n = 0;
    const an = q(".st-an", SC);
    an.hidden = filtro && !["si", "mie"].includes(filtro) ? true : filtro === "si" ? !M().some(G.ePla) : filtro === "mie" && !pool.some(G.ePla);
    SC.querySelectorAll(".st-c").forEach(e => {
      const id = e.dataset.c,
        ok = !filtro || (filtro === "si" ? si.has(id) : filtro === "mie" ? mie.has(id) : G.mestiere(id) === filtro);
      e.hidden = !ok;
      n += ok;
    });
    SC.querySelectorAll(".st-se").forEach(e => {
      e.hidden = !e.querySelector(".st-c:not([hidden])");
      q(`[data-rara="${e.dataset.sez}"]`, SC).disabled = e.hidden;
    });
    q('[data-rara="pla"]', SC).disabled = an.hidden;
    q(".st-vu", SC).hidden = n > 0;
  };
  /* cosa fa la Platinum scelta, a parole */
  const anno = () => {
    const id = M().find(G.ePla),
      e = q(".st-di", SC);
    if (e) e.textContent = id ? G.testo(G.mossa(id, 1)) : "Una per mazzo.";
  };
  const segna = () => {
    const si = new Set(M());
    SC.querySelectorAll(".st-c").forEach(e => {
      e.classList.toggle("si", si.has(e.dataset.c));
      e.querySelector(".gx-c").setAttribute("aria-pressed", si.has(e.dataset.c));
    });
    anno();
    barra();
    X.salva();
  };
  const dice = t => {
    const f = q("[data-fatto]", SC);
    X.muovi(q(".st-ba", SC), [{ transform: "none" }, { transform: "translateX(-9px)" }, { transform: "translateX(7px)" }, { transform: "none" }], { duration: 260 });
    f.textContent = t;
    f.classList.add("k");
  };
  const metti = (id, e) => {
    const S = X.S(),
      c = e.closest(".st-c"),
      i = S.mz.indexOf(id);
    if (i >= 0) S.mz.splice(i, 1);
    else {
      /* un artista, una carta (la Fusione vale per tutti e due): la Platinum prende il posto della Leggendaria, e al contrario */
      S.mz = S.mz.filter(x => !G.artisti(x).some(a => G.artisti(id).includes(a)) && !(G.ePla(x) && G.ePla(id))); // e di Platinum ce n'è una sola
      if (S.mz.length >= T.carte) return dice("Sono già 50: togline una");
      S.mz.push(id);
      const r = c.getBoundingClientRect();
      X.schizza([r.left + r.width / 2, r.top + r.height * 0.4], X.TINTA[id.split("|")[0]] || "#ffe9b0", 14, 0.9);
    }
    X.muovi(c.querySelector(".gx-c"), [{ transform: "none" }, { transform: i >= 0 ? "scale(.92)" : "translateY(-9px) scale(1.05)" }, { transform: "none" }], { duration: 240 });
    segna();
  };
  return {
    scelta,
    casa,
    entra,
    attesa,
    scegli,
    /* data fatta: si passa alla prossima. Solo nella stagione in cui è cominciata */
    fatta: p => {
      const s = se();
      if (p.st.m === s.m && p.st.g === s.g) p.ok ? (s.g++, (s.k = 0)) : (s.k = (s.k || 0) + 1);
      /* vinta la decima: il mese è tuo. Vale anche se il mese è finito mentre giocavi */
      const S = X.S();
      if (p.ok && p.st.g >= T.date && G.STAGIONI[p.st.m] && !(p.st.m in (S.vs ||= {}))) S.vs[p.st.m] = 0;
    },
    parti: chi => {
      const S = X.S();
      if (!G.regolare(S.mz || [])) return null;
      const p = G.stagione(chi, S.mz, (Math.random() * 2 ** 31) | 0, Math.min(se().g, T.date), se().m, se().k);
      return p;
    },
    /* i tocchi che sono della stagione: true = ci ha pensato lei */
    tocca: async (b, d) => {
      const S = X.S();
      if (d.modo) {
        if (+d.modo !== (S.mo || 0)) {
          [S.p, S.pa] = [S.pa || null, S.p || null];
          S.mo = +d.modo;
          X.salva();
        }
        X.titolo();
      } else if ("serate" in d) {
        const s = se();
        X.foglio(`<h2>Una regola per ogni data</h2><ol class="st-ser">${Array.from({ length: T.date }, (_, i) => [i + 1, G.SERATE[G.serataDi(s.m, i + 1)]]).map(([n, r]) => `<li${n === Math.min(s.g, T.date) ? ' class="ora"' : ""}><i>${n}</i><b>${r.n}</b><span>${r.d}</span></li>`).join("")}</ol><div class="gx-bt"><button type="button" class="btn" data-via>Ok</button></div>`);
      } else if (d.regola) X.foglio(`<h2>${G.SERATE[d.regola].n}</h2><p class="st-rd">${G.SERATE[d.regola].d}</p><div class="gx-bt"><button type="button" class="btn" data-via>Ok</button></div>`);
      else if ("scelgo" in d) scegli();
      else if (d.bando) {
        X.foglio(trio(d.bando), "pieno");
        lucePremio(q(".pre", B0));
      }
      else if (d.stella) {
        presa = d.stella;
        davanti(b.closest(".pre"));
        X.SU.fai("presa", 2);
      } else if ("tieni" in d) {
        const m = attesa(),
          e = presa && q('.pre-c [data-po="0"]', SC);
        if (!m || !e) return true;
        S.vs[m] = G.artista(presa);
        X.salva();
        b.disabled = true;
        const r = e.getBoundingClientRect(),
          p = [r.left + r.width / 2, r.top + r.height * 0.4];
        ["#f5b23a", "#ff3f9d", "#38b8ff", "#21e27c"].forEach((c, i) => setTimeout(() => X.schizza(p, c, 26, 1.7), i * 110));
        X.SU.fai("su");
        SC.querySelectorAll('.pre-c :not([data-po="0"])').forEach(x => x.classList.contains("gx-c") && X.muovi(x, [{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: "forwards" }));
        X.muovi(e, [{ transform: "none" }, { transform: "scale(1.16) rotate(-3deg)" }, { transform: "scale(1.06)" }], { duration: 700, fill: "forwards" });
        setTimeout(() => X.titolo(), 1300);
      } else if ("costruisci" in d) costruisci();
      else if (d.metti) metti(d.metti, b);
      else if ("fil" in d) {
        filtro = d.fil;
        SC.querySelectorAll("[data-fil]").forEach(x => x.setAttribute("aria-pressed", x === b));
        mostra();
      } else if (d.rara) {
        const e = q(`[data-sez="${d.rara}"]`, SC);
        e.style.scrollMarginTop = q(".st-su", SC).getBoundingClientRect().bottom + 4 + "px";
        e.scrollIntoView({ behavior: "smooth" });
      } else if ("svuota" in d) {
        S.mz = [];
        segna();
        mostra();
      } else if ("completa" in d) {
        const L = G.completa(S.mz, pool, X.chi());
        S.mz = L;
        segna();
        mostra();
        if (L.length < T.carte) dice("Troppe gocce: togline una grande");
      } else if ("fatto" in d) {
        if (G.regolare(S.mz)) X.titolo();
        else dice(stato(S.mz));
      } else return false;
      return true;
    }
  };
};
