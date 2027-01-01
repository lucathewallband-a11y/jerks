/* LE STATS DI DROP THE SILENCE (Luca, 1 gen 2027: "me lo fai tipo Futbin"): tutte le carte del gioco, quanto si usano, quanto vincono, quanto vengono scelte; poi combo, personaggi, nemici e gadget.
   Legge solo "pubblico/silence" (percentuali, le fa aggiorna/silence.py dalle righe di giococonta.js). Quante partite sono lo vede solo l'account di DRP (silence/tot).
   Finché non ci sono dati c'è un trattino: mai numeri finti. Stile in giocostat.css, tutto comincia per gxs- */
(() => {
  "use strict";
  const U = window.DRPSTURL || "https://firestore.googleapis.com/v1/projects/jerks-app/databases/(default)/documents",
    MAT = { gold: "Gold", trap: "Trap", punk: "Punk", lava: "Lava", cur: "Base", leg: "Leggendaria" },
    TAB = { k: "Carte", w: "Combo", chi: "Personaggi", ne: "Nemici", g: "Gadget" },
    VOCI = { u: ["Usate", "delle partite"], v: ["Vincenti", "vittorie"], s: ["Scelte", "quando esce"] },
    PEZZO = 24,
    pc = n => (n == null ? "–" : n > 0 && n < 1 ? "<1%" : Math.round(n) + "%"),
    vir = n => String(n).replace(".", ","),
    bar = (n, c = "") => `<i class="gxs-b${c}" aria-hidden="true"><i style="width:${n ? Math.max(2, Math.min(100, n)) : 0}%"></i></i>`;
  let X = null, // gli attrezzi di gioco.js
    E = null,
    DA = null, // quello che si vede
    VERE = null, // le partite vere
    SIM = null, // quelle simulate, mai mischiate alle vere
    finte = false,
    liv = "tutti",
    C = [],
    CV = [], // le carte delle partite vere: le usa la fila in cima, anche mentre si guarda la simulazione
    tab = "k",
    mat = "",
    voce = "u",
    oss = null;
  const leggi = async () => {
    try {
      const r = await fetch(U + "/pubblico/silence", { cache: "no-store" });
      const x = r.ok && JSON.parse((await r.json()).fields.x.stringValue);
      return x && x.k.length ? x : null; // c'è già la riga ma ancora nessuna partita
    } catch (_) {
      return null;
    }
  };
  const mini = id => `<span class="gxs-m">${X.D.faccia(id)}</span>`,
    nome = id => X.esc(X.D.nome(id)),
    vuoto = `<div class="gxs-v">${["droppino", "droppina", "skizzo"].map(c => `<span class="ch-${c}">${c}</span>`).join("")}<b>Qui parlano le partite.</b><button type="button" class="btn" data-indietro>Gioca la prima</button></div>`;

  /* ---------- le carte ---------- */
  const lista = () =>
    C.filter(c => !mat || c.k === mat).sort((a, b) => (b[voce] ?? -1) - (a[voce] ?? -1) || (b.u ?? -1) - (a.u ?? -1) || (b.q ?? 0) - (a.q ?? 0) || b.m.n - a.m.n || (a.id < b.id ? -1 : 1));
  const riga = (c, i) => `<button type="button" class="gxs-r c-${c.k}" data-gs="${X.esc(c.id)}"><em>${c[voce] == null ? "" : i + 1}</em>${mini(c.id)}<span class="gxs-n"><b>${nome(c.id)}</b><small>${MAT[c.k]}, ${c.m.c === 1 ? "1 battito" : c.m.c + " battiti"}</small>${bar(c[voce])}</span>${Object.keys(VOCI).map(v => `<strong${v === voce ? ' class="si"' : ""}>${pc(c[v])}</strong>`).join("")}</button>`;
  const carte = () => {
    const L = lista(),
      P = L.slice(0, 3).filter(c => c[voce]),
      podio = P.length === 3 && (finte || voce !== "u" || !!mat || !E.querySelector(".gxs-tr")), // le più usate vere sono già in cima
      R = podio ? L.slice(3) : L,
      da = podio ? 3 : 0;
    E.querySelector(".gxs-c").innerHTML = `<div class="gxs-f"><div class="gxs-o" role="group" aria-label="Ordina per">${Object.entries(VOCI).map(([k, [n]]) => `<button type="button" data-gv="${k}" aria-pressed="${k === voce}">${n}</button>`).join("")}</div><div class="gxs-q" role="group" aria-label="Materiale"><button type="button" data-gm="" aria-pressed="${!mat}">Tutte</button>${Object.entries(MAT).filter(([k]) => C.some(c => c.k === k)).map(([k, n]) => `<button type="button" class="c-${k}" data-gm="${k}" aria-pressed="${mat === k}"><i></i>${n}</button>`).join("")}</div></div>${
      podio ? `<div class="gxs-p">${[1, 0, 2].map(i => `<button type="button" class="c-${P[i].k} p${i}" data-gs="${X.esc(P[i].id)}" aria-label="${i + 1}, ${nome(P[i].id)}, ${pc(P[i][voce])}"><span class="gxs-g">${X.D.faccia(P[i].id)}</span><b>${pc(P[i][voce])}</b><small>${VOCI[voce][1]}</small></button>`).join("")}</div>` : ""
    }<div class="gxs-l"><div class="gxs-t" aria-hidden="true"><span></span>${Object.entries(VOCI).map(([k, [n]]) => `<span${k === voce ? ' class="si"' : ""}>${n}</span>`).join("")}</div></div><i class="gxs-z"></i>`;
    /* un pezzo alla volta: ogni carta è fatta di decine di strati */
    const l = E.querySelector(".gxs-l"),
      z = E.querySelector(".gxs-z");
    let n = 0;
    const altre = () => {
      l.insertAdjacentHTML("beforeend", R.slice(n, n + PEZZO).map((c, i) => riga(c, da + n + i)).join(""));
      n += PEZZO;
      if (n >= R.length) oss.disconnect();
    };
    oss = new IntersectionObserver(([e]) => e.isIntersecting && altre(), { root: E.parentNode, rootMargin: "600px 0px" });
    altre();
    if (n < R.length) oss.observe(z);
  };

  /* ---------- le combo ---------- */
  const coppia = (a, b, n, v) => `<button type="button" class="gxs-w" data-gs="${X.esc(a)}" data-gs2="${X.esc(b)}"><span class="gxs-d">${X.D.faccia(a)}${X.D.faccia(b)}</span><b>${nome(a)} + ${nome(b)}</b><span class="gxs-2"><span><strong>${pc(n)}</strong>delle partite</span><span><strong>${pc(v)}</strong>vittorie</span></span></button>`;
  const combo = () => {
    const W = DA.w.filter(([a, b]) => !X.D.fuori(a) && !X.D.fuori(b)).slice(0, 24),
      T = DA.t.map(([d, L, c]) => [d, L.filter(id => !X.D.fuori(id)), c]).filter(t => t[1].length).slice(0, 3);
    E.querySelector(".gxs-c").innerHTML = `${T.length ? `<h3>I turni più forti</h3><div class="gxs-tu">${T.map(([d, L, c]) => `<div class="ch-${c}">${X.figura(c)}<p><strong>${d}</strong>danni</p><span class="gxs-s">${L.slice(0, 6).map(mini).join("")}</span></div>`).join("")}</div>` : ""}${W.length ? `<h3>Giocate nello stesso turno</h3><div class="gxs-ww">${W.map(w => coppia(...w)).join("")}</div>` : ""}` || vuoto;
  };

  /* ---------- personaggi, nemici, gadget ---------- */
  const chi = () => {
    const V = DA.voti && DA.voti.some(Boolean) ? [["6", "Voto 6"], ["8", "Voto 8"], ["10", "Voto 10"], ["0", "Nessun voto"]].map(([k, n], i) => [k, n, DA.voti[i]]) : [];
    E.querySelector(".gxs-c").innerHTML = `<div class="gxs-h">${DA.chi.map(([c, u, v, f]) => `<div class="ch-${c}">${X.figura(c)}<div><b>${X.G.CHI[c].n}</b>${bar(u)}<dl><div><dt>Usato</dt><dd>${pc(u)}</dd></div><div><dt>Vince</dt><dd>${pc(v)}</dd></div><div><dt>Piano medio</dt><dd>${vir(f)}</dd></div></dl></div></div>`).join("")}</div>${V.length ? `<h3>Contro il Silenzio</h3><div class="gxs-vo">${V.map(([k, n, q]) => `<div class="vo${k}"><b>${n}</b>${bar(q)}<strong>${pc(q)}</strong></div>`).join("")}</div>` : ""}`;
  };
  const nemici = () => {
    E.querySelector(".gxs-c").innerHTML = `<div class="gxs-h ne">${DA.ne.map(([n, ko, vita, turni]) => `<div style="--c:${X.G.NEMICI[n].col}"><img src="gioco/${n}.webp?v=2" alt="" loading="lazy"><div><b>${X.G.NEMICI[n].n}</b>${bar(ko)}<dl><div><dt>Ti ferma</dt><dd>${pc(ko)}</dd></div><div><dt>Vita tolta</dt><dd>${vir(vita)}</dd></div><div><dt>Turni</dt><dd>${vir(turni)}</dd></div></dl></div></div>`).join("")}</div>`;
  };
  const gadget = () => {
    const H = new Map(DA.g.map(r => [r[0], r]));
    E.querySelector(".gxs-c").innerHTML = `<div class="gxs-h ga">${Object.entries(X.G.GADGET).map(([k, g]) => [k, g, ...(H.get(k) || [k, null, null]).slice(1)]).sort((a, b) => (b[2] ?? -1) - (a[2] ?? -1)).map(([, g, u, v]) => `<div><img src="${g.i}" alt="" loading="lazy"><div><b>${g.n}</b><p>${g.d}</p>${bar(u)}<dl><div><dt>Usato</dt><dd>${pc(u)}</dd></div><div><dt>Vince</dt><dd>${pc(v)}</dd></div></dl></div></div>`).join("")}</div>`;
  };
  /* LA SIMULAZIONE (Luca, 1 gen 2027: "fai una simulazione... come se ci fossero dei giocatori che giocano da 6, da 8 e da 10"): giocosim.json, 3.000 partite a livello giocate dal computer. Sta a parte e lo dice sempre */
  const LIV = { tutti: "Tutti", 6: "Da 6", 8: "Da 8", 10: "Da 10" };
  const elenco = D => {
    const H = new Map(((D && D.k) || []).map(r => [r[0], r]));
    return X.tutte().map(id => {
      const r = H.get(id) || [];
      return { id, k: id.split("|")[0], m: X.G.mossa(id), u: r[1] ?? null, v: r[2] ?? null, s: r[3] ?? null, ch: r[4], q: r[5] ?? null };
    });
  };
  const piu = (a, b) => b.q - a.q || b.u - a.u || (a.id < b.id ? -1 : 1);
  /* LE PIÙ USATE (Luca, 1 gen 2027: "fammi proprio una sezione in bella vista delle carte più utilizzate"): in cima a tutto, solo partite vere. Conta quante volte si giocano, non solo in quante partite */
  const prime = () => {
    const L = CV.filter(c => c.q).sort(piu).slice(0, 9);
    if (L.length < 3) return;
    E.querySelector(".gxs-top").innerHTML = `<div class="gxs-th"><h3>Carte più usate</h3>${VERE.pochi ? "<span>Prime partite</span>" : ""}</div><div class="gxs-tr">${L.map((c, i) => `<button type="button" class="c-${c.k}" data-gs="${X.esc(c.id)}" data-vera aria-label="${i + 1}, ${nome(c.id)}, ${vir(c.q)} volte a partita"><span class="gxs-g">${X.D.faccia(c.id)}</span><em>${i + 1}</em><b>${vir(c.q)}</b><small>${c.q === 1 ? "volta" : "volte"} a partita</small></button>`).join("")}</div>`;
  };
  const prendi = async () => {
    const e = E;
    if (finte && !SIM) SIM = await X.D.sim().catch(() => null);
    if (e !== E || !e.isConnected) return;
    DA = finte ? SIM && SIM[liv] : VERE;
    C = finte ? elenco(DA) : CV;
    e.classList.toggle("sim", finte);
    e.querySelector(".gxs-fi").innerHTML = `<div class="gxs-o gxs-du" role="group" aria-label="Quali partite"><button type="button" data-gf="" aria-pressed="${!finte}">Partite vere</button><button type="button" data-gf="1" aria-pressed="${finte}">Simulazione</button></div>${finte ? `<p>Le ha giocate il computer, non le persone.</p><div class="gxs-o gxs-qu" role="group" aria-label="Bravura">${["tutti", "6", "8", "10"].map(k => `<button type="button" data-gl="${k}" aria-pressed="${liv === k}">${LIV[k]}</button>`).join("")}</div>` : ""}`;
    mostra();
  };
  const mostra = () => {
    if (oss) oss.disconnect();
    E.querySelectorAll("[data-gt]").forEach(b => b.setAttribute("aria-selected", b.dataset.gt === tab));
    if (tab === "k") return carte();
    if (!DA) return void (E.querySelector(".gxs-c").innerHTML = vuoto.replace(/<span class="ch-(\w+)">\w+<\/span>/g, (_, c) => `<span class="ch-${c}">${X.figura(c)}</span>`));
    ({ w: combo, chi, ne: nemici, g: gadget })[tab]();
  };

  /* ---------- una carta da vicino ---------- */
  const scheda = (id, vera) => {
    const D = vera ? VERE : DA,
      Q = vera ? CV : C,
      c = Q.find(c => c.id === id);
    if (!c) return;
    const W = D ? D.w.filter(w => (w[0] === id || w[1] === id) && !X.D.fuori(w[0]) && !X.D.fuori(w[1])).slice(0, 3) : [],
      P = Q.filter(x => x.u != null).sort(piu).findIndex(x => x.id === id) + 1;
    X.foglio(
      `<div class="gxs-k c-${c.k}"><div class="gxs-k1">${X.cartaH(id, 0, { tag: "div" })}</div><div class="gxs-k2"><h2>${nome(id)}</h2><p>${X.G.testo(c.m)}</p>${P ? `<p class="gxs-pos"><strong>${P}ª</strong> più usata</p>` : ""}</div></div><div class="gxs-3">${Object.entries(VOCI).map(([k, [, t]]) => `<div><strong>${pc(c[k])}</strong>${bar(c[k])}<span>${{ u: "delle partite la usano", v: "di vittorie quando c'è", s: "la sceglie quando esce" }[k]}</span></div>`).join("")}</div>${
        c.ch ? `<h3>Chi la gioca</h3><div class="gxs-vo">${["droppino", "droppina", "skizzo"].map((k, i) => `<div class="ch-${k}"><b>${X.G.CHI[k].n}</b>${bar(c.ch[i])}<strong>${pc(c.ch[i])}</strong></div>`).join("")}</div>` : ""
      }${W.length ? `<h3>Insieme a</h3><div class="gxs-s gr">${W.map(w => mini(w[0] === id ? w[1] : w[0])).join("")}</div>` : ""}<button type="button" class="btn k" data-via>Chiudi</button>`,
      "gxs-fo"
    );
  };
  const tot = async () => {
    const t = window.zapSilence && (await window.zapSilence().catch(() => null));
    if (!t || !E || !E.isConnected) return;
    const oggi = new Date().toISOString().slice(0, 10) === t.giorno ? t.oggi : 0;
    E.querySelector(".gxs-tt").insertAdjacentHTML("afterend", `<div class="gxs-3 gxs-nu"><div><strong>${t.n.toLocaleString("it-IT")}</strong><span>partite</span></div><div><strong>${oggi.toLocaleString("it-IT")}</strong><span>oggi</span></div><div><strong>${t.v.toLocaleString("it-IT")}</strong><span>vinte</span></div></div>`);
  };
  window.DRPSTAT = {
    apri: async x => {
      X = x;
      X.scena("stats", `<div class="gxs"><h2 class="gxs-tt">Stats</h2><section class="gxs-top"></section><div class="gxs-fi"></div><div class="gxs-a" role="tablist" aria-label="Classifiche">${Object.entries(TAB).map(([k, n]) => `<button type="button" role="tab" data-gt="${k}">${n}</button>`).join("")}</div><div class="gxs-c"></div></div>`);
      const e = (E = X.SC.querySelector(".gxs"));
      e.addEventListener("click", ev => {
        const b = ev.target.closest("[data-gt],[data-gv],[data-gm],[data-gs],[data-gf],[data-gl]");
        if (!b) return;
        const d = b.dataset;
        if (d.gs) return scheda(d.gs, "vera" in d);
        if ("gf" in d) return (finte = !!d.gf), void prendi();
        if (d.gl) return (liv = d.gl), void prendi();
        if (d.gt) tab = d.gt;
        else if (d.gv) voce = d.gv;
        else mat = d.gm;
        mostra();
      });
      tot();
      VERE = await leggi();
      if (!VERE) finte = true; // finché non ce ne sono di vere
      if (E !== e || !e.isConnected) return;
      CV = elenco(VERE);
      prime();
      await prendi();
    }
  };
})();
