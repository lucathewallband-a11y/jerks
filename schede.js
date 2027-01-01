/* LA SEZIONE DELLE CARTE (Luca, 1 gen 2027: "non mi piace all'interno del gioco... mi devi fare all'interno una parte proprio stile Futbin", "bella dettagliata, abbastanza intuitiva per vedere le carte"): #carte in DRP. Cerca, filtri, ordine; una scheda per carta; il confronto tra due; combo, personaggi, nemici e gadget.
   Il nome sta in un punto solo, NOMESEZ in app.js; il logo è oro/drpcard.webp (grande) e oro/drpcard-p.webp (Home).
   Costo, effetti e gocce vengono da giocoregole.js, mai scritti a mano. Quanto si usano e quanto vincono: "pubblico/silence" (percentuali, le fa aggiorna/silence.py dalle righe di giococonta.js) e, a parte, giocosim.json, le partite del computer. Mai sommate. Dove manca un dato c'è un trattino.
   Indirizzi: #carte · #carte/nome · #carte/nome/altro. Stile in schede.css, tutto comincia per gxs- */
(() => {
  "use strict";
  const U = window.DRPSTURL || "https://firestore.googleapis.com/v1/projects/jerks-app/databases/(default)/documents",
    MAT = { gold: "Gold", trap: "Trap", punk: "Punk", lava: "Lava", cur: "Base", leg: "Leggendarie" },
    PORTE = { prendile: "pr", forti: "f", vinci: "ne" }, // #carte/prendile: le tre porte della striscia in Home
    TAB = { pr: "Prendile", f: "Più forti", q: "Quale prendo?", ne: "Come si vince", l: "Leggendarie", k: "Tutte le carte", w: "Combo", chi: "Personaggi", g: "Gadget" },
    PG = ["droppino", "droppina", "skizzo"],
    LIV = { tutti: "Tutti", 6: "Da 6", 8: "Da 8", 10: "Da 10" },
    PEZZO = 18,
    pc = n => (n == null ? "–" : n > 0 && n < 1 ? "<1%" : Math.round(n) + "%"),
    vir = n => (n == null ? "–" : String(Math.round(n * 10) / 10).replace(".", ",")),
    vlt = n => (n === 1 ? "volta" : "volte"),
    bar = (n, c = "") => `<i class="gxs-b${c}" aria-hidden="true"><i style="width:${n ? Math.max(2, Math.min(100, n)) : 0}%"></i></i>`,
    semp = s =>
      s
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, ""),
    lumaca = s => semp(s).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  /* come si mettono in fila: [nome nel menu, valore, scritta sotto alla carta, 1 = dal più piccolo] */
  const ORD = {
    f: ["Più forti", c => voto(c.id), c => [vt(c.id), "voto"]],
    u: ["Più usate", c => c.u, c => [pc(c.u), "delle partite"]],
    v: ["Più vincenti", c => c.v, c => [pc(c.v), "vittorie"]],
    s: ["Più scelte", c => c.s, c => [pc(c.s), "quando esce"]],
    d: ["Note", c => c.d, c => [c.d || "–", c.tt ? "note a tutti" : "note"]],
    b: ["Note per battito", c => c.db, c => [vir(c.db), "note a battito"]],
    sc: ["Scudo", c => c.sc, c => [c.sc || "–", "scudo"]],
    k: ["Colata", c => c.co, c => [c.co || "–", "Colata"]],
    n: ["Gocce", c => c.n, c => [c.n, c.n === 1 ? "goccia" : "gocce"]],
    c: ["Costo", c => c.c, c => [c.c, c.c === 1 ? "battito" : "battiti"], 1],
    a: ["Dalla A alla Z", null, c => [pc(c.u), "delle partite"]]
  };
  const FA = {
    d: ["Note", o => o === "d" || o === "da"],
    da: ["A tutti", o => o.length > 1 && o[1] === "a"],
    s: ["Scudo", o => o === "s" || o === "Ps"],
    k: ["Colata", o => o === "k" || o === "ka"],
    h: ["Hype", o => o === "h" || o === "Ph"],
    p: ["Carte in più", o => o === "p" || o === "Pp"],
    w: ["Stonato", o => o[0] === "w"],
    v: ["Scoperto", o => o[0] === "v"],
    P: ["Dura sempre", o => o[0] === "P"]
  };
  const GOC = { a: ["1 o 2", n => n < 3], b: ["3 o 4", n => n > 2 && n < 5], c: ["5, 6 o 7", n => n > 4 && n < 8] };
  let X = null, // gli attrezzi di app.js
    BOX = null,
    E = null,
    C = [], // tutte le carte, coi numeri che si stanno guardando
    CV = [], // le stesse, coi numeri delle partite vere
    DA = null,
    VERE = null,
    SIM = null,
    finte = false,
    liv = "tutti",
    tab = "pr",
    sfida = null, // si sta scegliendo con chi confrontarla
    su = 0,
    oss = null,
    dove = "",
    alto = 0;
  const F = { q: "", mat: "", c: "", fa: "", goc: "", chi: "", ord: "f", giu: false };

  const leggi = async () => {
    try {
      const r = await fetch(U + "/pubblico/silence", { cache: "no-store" });
      const x = r.ok && JSON.parse((await r.json()).fields.x.stringValue);
      return x && x.k.length ? x : null; // c'è già la riga ma ancora nessuna partita
    } catch (_) {
      return null;
    }
  };
  const elenco = D => {
    const H = new Map(((D && D.k) || []).map(r => [r[0], r]));
    return X.tutte.map(id => {
      const r = H.get(id) || [],
        m = X.G.mossa(id),
        som = f => m.e.reduce((t, [o, q, v = 1]) => t + (f.includes(o) ? q * v : 0), 0),
        d = som(["d", "da"]);
      return { id, k: m.k, a: id.split("|")[1], m, c: m.c, n: m.n, d, db: d ? d / Math.max(1, m.c) : 0, tt: m.e.some(x => x[0] === "da"), sc: som(["s"]), co: som(["k", "ka"]), u: r[1] ?? null, v: r[2] ?? null, s: r[3] ?? null, ch: r[4], q: r[5] ?? null, vc: r[6] };
    });
  };
  const nome = id => X.esc(X.D.nome(id)),
    link = id => "#carte/" + lumaca(id.split("|")[1]),
    trova = s => C.find(c => lumaca(c.a) === s),
    mini = id => `<span class="gxs-m">${X.D.faccia(id)}</span>`,
    piu = (a, b) => (b.q ?? 0) - (a.q ?? 0) || (b.u ?? 0) - (a.u ?? 0) || (a.id < b.id ? -1 : 1),
    OCCHI = "M-23-11Q-16-14-4-14L15-15Q25-15 24-6Q22 6 14 11Q-2 18-15 12Q-25 5-23-11z",
    OCCHIA = "M-24-1C-21-13-9-19 4-18C16-17 24-12 33-9C28-4 26 0 24 4C19 13 10 17 0 17C-14 17-24 10-24-1z",
    figura = c =>
      c === "skizzo"
        ? '<span class="gxs-fg"><img src="skizzo/intero.webp?v=1" alt=""></span>'
        : `<span class="gxs-fg"><img src="goccia/${c === "droppina" ? "droppina.webp?v=1" : "felpa-verde.webp?v=96"}" alt=""><svg viewBox="0 0 460 552" aria-hidden="true"><g transform="translate(${c === "droppina" ? 187 : 186} 280) scale(-1 1)"><path d="${c === "droppina" ? OCCHIA : OCCHI}"/></g><g transform="translate(273 280)"><path d="${c === "droppina" ? OCCHIA : OCCHI}"/></g></svg></span>`;

  /* ---------- in alto, e quali partite si guardano ---------- */
  const barra = (h, t) => `<div class="mvtop"><a href="${h}" class="hbtn">← ${t}</a></div>`;
  const scelta = () =>
    `<div class="gxs-fi"><div class="gxs-o gxs-du" role="group" aria-label="Quali partite"><button type="button" data-gf="" aria-pressed="${!finte}">Partite vere</button><button type="button" data-gf="1" aria-pressed="${finte}">Simulazione</button></div>${finte ? `<p>Le ha giocate il computer, non le persone.</p><div class="gxs-o gxs-qu" role="group" aria-label="Bravura">${["tutti", "6", "8", "10"].map(k => `<button type="button" data-gl="${k}" aria-pressed="${k === liv}">${LIV[k]}</button>`).join("")}</div>` : ""}</div>`;

  /* ---------- le carte ---------- */
  /* LE PIÙ USATE (Luca, 1 gen 2027: "fammi proprio una sezione in bella vista delle carte più utilizzate"): solo partite vere. Conta quante volte si giocano, non solo in quante partite */
  /* chi è spinto dalle regole del gioco (SPESSO in giocoregole.js) qui è scritto: se no "più usata" sembra solo merito suo */
  const aiuto = id => {
    const a = id.split("|")[1],
      q = id.startsWith("leg") ? 0 : X.G.SPESSO[a];
    return q ? `Parte con te ${Math.round(q * 10)} volte su 10` : "";
  };
  const prime = () => {
    const L = CV.filter(c => c.q).sort(piu).slice(0, 9);
    return L.length < 3
      ? ""
      : `<section class="gxs-top"><div class="gxs-th"><h2>Più usate</h2>${VERE.pochi ? "<span>Prime partite</span>" : ""}</div><div class="gxs-tr">${L.map((c, i) => `<a class="c-${c.k}" href="${link(c.id)}" aria-label="${i + 1}, ${nome(c.id)}, ${vir(c.q)} ${vlt(c.q)} a partita"><span class="gxs-g">${X.D.faccia(c.id)}</span><em>${i + 1}</em><b>${vir(c.q)}</b><small>${vlt(c.q)} a partita</small>${X.G.SPESSO[c.id.split("|")[1]] ? '<small class="gxs-ai">Parte con te</small>' : ""}</a>`).join("")}</div></section>`;
  };
  const passa = c =>
    /* chi cerca un nome lo trova, qualunque filtro ci sia */
    F.q.trim() ? semp(c.a).includes(semp(F.q.trim())) : (!F.mat || c.k === F.mat) &&
    (F.c === "" || c.c === +F.c) &&
    (!F.fa || c.m.e.some(x => FA[F.fa][1](x[0]))) &&
    (!F.goc || (c.k !== "leg" && GOC[F.goc][1](c.n))) &&
    (!F.chi || X.G.CHI[F.chi].k.includes(c.k));
  const fila = () => {
    const [, val, , su] = ORD[F.ord],
      ab = (a, b) => a.a.localeCompare(b.a, "it");
    return C.filter(passa).sort(val ? (a, b) => ((val(b) ?? -1) - (val(a) ?? -1)) * (su ? -1 : 1) || (b.q ?? 0) - (a.q ?? 0) || b.n - a.n || ab(a, b) : ab);
  };
  const tassello = c => {
    const [n, t] = ORD[F.ord][2](c);
    return `<a class="gxs-c1 c-${c.k}" href="${sfida ? link(sfida) + "/" + lumaca(c.a) : link(c.id)}"${sfida === c.id ? " hidden" : ""}>${mini(c.id)}<span class="gxs-v1"><b>${n}</b><small>${t}</small></span></a>`;
  };
  const quanti = () => ["c", "fa", "goc", "chi"].filter(k => F[k] !== "").length;
  const gr = (k, t, V) => `<div class="gxs-gr" role="group" aria-label="${t}"><b>${t}</b><div>${V.map(([v, n]) => `<button type="button" data-fk="${k}" data-fv="${v}" aria-pressed="${F[k] === v}">${n}</button>`).join("")}</div></div>`;
  const griglia = () => {
    if (oss) oss.disconnect();
    const L = fila(),
      g = E.querySelector(".gxs-gg"),
      z = E.querySelector(".gxs-z");
    g.innerHTML = "";
    E.querySelector(".gxs-nn").hidden = L.length > 0;
    let n = 0;
    /* un pezzo alla volta: ogni carta è fatta di decine di strati */
    const altre = () => {
      g.insertAdjacentHTML("beforeend", L.slice(n, n + PEZZO).map(tassello).join(""));
      n += PEZZO;
      /* si riguarda da capo: se il fondo è ancora vicino, l'avviso da solo non tornerebbe */
      oss.disconnect();
      if (n < L.length) oss.observe(z);
    };
    oss = new IntersectionObserver(([e]) => e.isIntersecting && altre(), { root: BOX, rootMargin: "900px 0px" });
    altre();
  };
  const filtri = () => {
    const q = quanti();
    E.querySelector(".gxs-fl").innerHTML = `<div class="gxs-q" role="group" aria-label="Materiale"><button type="button" data-fk="mat" data-fv="" aria-pressed="${!F.mat}">Tutte</button>${Object.entries(MAT).map(([k, n]) => `<button type="button" class="c-${k}" data-fk="mat" data-fv="${k}" aria-pressed="${F.mat === k}"><i></i>${n}</button>`).join("")}</div><div class="gxs-or"><label><span>Ordina</span><select aria-label="Ordina per">${Object.entries(ORD).map(([k, [n]]) => `<option value="${k}"${k === F.ord ? " selected" : ""}>${n}</option>`).join("")}</select></label><button type="button" data-giu aria-expanded="${F.giu}">Filtri${q ? `<em>${q}</em>` : ""}</button></div>${F.giu ? `<div class="gxs-pn">${gr("c", "Battiti", [0, 1, 2, 3].map(n => ["" + n, n]))}${gr("fa", "Cosa fa", Object.entries(FA).map(([k, [n]]) => [k, n]))}${gr("goc", "Gocce", Object.entries(GOC).map(([k, [n]]) => [k, n]))}${gr("chi", "Mazzo di", PG.map(k => [k, X.G.CHI[k].n]))}${q ? '<button type="button" class="btn k" data-togli>Togli i filtri</button>' : ""}</div>` : ""}`;
  };
  const carte = c => {
    c.innerHTML = `${sfida ? `<div class="gxs-sf">${mini(sfida)}<b>Contro chi?</b><button type="button" class="btn k" data-basta>Annulla</button></div>` : ""}<input class="gxs-ce" type="search" placeholder="Cerca un artista" aria-label="Cerca un artista" autocomplete="off" enterkeyhint="search" value="${X.esc(F.q)}">${sfida ? "" : prime()}${scelta()}<div class="gxs-fl"></div><div class="gxs-gg"></div><p class="gxs-nn" hidden>Nessuna carta così.</p><i class="gxs-z"></i>`;
    E.classList.toggle("cercando", !!F.q);
    filtri();
    griglia();
  };

  /* ---------- combo, personaggi, nemici, gadget ---------- */
  const dentro = id => X.tutte.includes(id);
  const coppie = id => (DA ? DA.w.filter(([a, b]) => dentro(a) && dentro(b) && (!id || a === id || b === id)) : []);
  const coppia = (a, b, n, v) => `<a class="gxs-w" href="${link(a)}/${lumaca(b.split("|")[1])}"><span class="gxs-d">${X.D.faccia(a)}${X.D.faccia(b)}</span><b>${nome(a)} + ${nome(b)}</b><span class="gxs-2"><span><strong>${pc(n)}</strong>delle partite</span><span><strong>${pc(v)}</strong>vittorie</span></span></a>`;
  const combo = c => {
    const W = coppie().slice(0, 24),
      T = DA.t.map(([d, L, p]) => [d, L.filter(dentro), p]).filter(t => t[1].length).slice(0, 3);
    c.innerHTML = `${T.length ? `<h2>I turni più forti</h2><div class="gxs-tu">${T.map(([d, L, p]) => `<div class="ch-${p}">${figura(p)}<p><strong>${d}</strong>note</p><span class="gxs-s">${L.slice(0, 6).map(id => `<a href="${link(id)}" aria-label="${nome(id)}">${mini(id)}</a>`).join("")}</span></div>`).join("")}</div>` : ""}${W.length ? `<h2>Giocate nello stesso turno</h2><div class="gxs-ww">${W.map(w => coppia(...w)).join("")}</div>` : ""}`;
  };
  const chi = c => {
    const H = new Map(DA.chi.map(r => [r[0], r])),
      V = DA.voti && DA.voti.some(Boolean) ? [["6", "Voto 6"], ["8", "Voto 8"], ["10", "Voto 10"], ["0", "Nessun voto"]].map(([k, n], i) => [k, n, DA.voti[i]]) : [];
    c.innerHTML = `<div class="gxs-h">${PG.map(k => H.get(k) || [k, 0, null, null])
      .sort((a, b) => b[1] - a[1])
      .map(([k, u, v, f]) => {
        const P = X.G.CHI[k],
          L = C.filter(x => x.ch && P.k.includes(x.k) && x.u).sort((a, b) => b.u * b.ch[PG.indexOf(k)] - a.u * a.ch[PG.indexOf(k)] || piu(a, b)).slice(0, 4);
        return `<div class="ch-${k}">${figura(k)}<div><b>${P.n}</b><p>${X.esc(P.d)}</p>${bar(u)}<dl><div><dt>Usato</dt><dd>${pc(u)}</dd></div><div><dt>Vince</dt><dd>${pc(v)}</dd></div><div><dt>Vita</dt><dd>${P.vita}</dd></div></dl>${L.length ? `<span class="gxs-s">${L.map(x => `<a href="${link(x.id)}" aria-label="${nome(x.id)}">${mini(x.id)}</a>`).join("")}</span>` : ""}</div></div>`;
      })
      .join("")}</div>${V.length ? `<h2>Contro il Silenzio</h2><div class="gxs-vo">${V.map(([k, n, v]) => `<div class="vo${k}"><b>${n}</b>${bar(v)}<strong>${pc(v)}</strong></div>`).join("")}</div>` : ""}`;
  };
  const gadget = c => {
    const H = new Map(DA.g.map(r => [r[0], r]));
    c.innerHTML = `<div class="gxs-h ga">${Object.entries(X.G.GADGET).map(([k, g]) => [k, g, ...(H.get(k) || [k, null, null]).slice(1)]).sort((a, b) => (b[2] ?? -1) - (a[2] ?? -1)).map(([, g, u, v]) => `<div><img src="${g.i}" alt="" loading="lazy"><div><b>${g.n}</b><p>${g.d}</p>${bar(u)}<dl><div><dt>Usato</dt><dd>${pc(u)}</dd></div><div><dt>Vince</dt><dd>${pc(v)}</dd></div></dl></div></div>`).join("")}</div>`;
  };

  /* ---------- LE PIÙ FORTI, QUALE PRENDO?, COME SI VINCE ----------
     Luca, 1 gen 2027: "essendo un gioco randomized non si riesce a capire come strutturare DRP CARD... per una persona che vuole migliorare", e poi "quali sono oggettivamente le più forti e non le più scelte".
     La forza non è quanto una carta piace: è la stessa battaglia giocata due volte dal computer, con lo stesso caso, una senza e una con quella carta nel mazzo (stats/forza/forza.js, quasi un milione e mezzo di confronti). giocoforza.json = quanta vita ti resta in più, per personaggio, in una battaglia normale e contro il Silenzio, e quanto cambia col mazzo che hai già. La chiave è quello che la carta fa: se in giocoregole.js cambia un numero, la carta resta senza voto finché non si rifà la misura, mai un voto vecchio.
     VOTO: 6 = averla o no è lo stesso. Un voto in più ogni 5 di vita a partita. Sotto il 6 allunga il mazzo e basta */
  let FO = null,
    eroe = "", // "" = tutti e tre
    MIA = null, // {chi, mazzo, f, tra, viva} per "Quale prendo?"
    metti = null; // si sta scegliendo una carta: "tra" o "mazzo"
  const sig = m => m.k + m.c + JSON.stringify(m.e) + (m.u || 0),
    VOTI = [10, 9, 8, 7, 6, 5, 4],
    tratti = m => {
      const o = k => m.e.some(x => k.includes(x[0])),
        a = o(["d", "da"]);
      return [a, o(["s"]) && !a, o(["h", "Ph"]), o(["k", "ka"]), o(["p", "Pp"]), m.c > 1, m.e.some(x => x[0] === "d" && x[2] > 1), m.e.some(x => x[0][0] === "P")].map(Number);
    },
    /* com'è fatto il mazzo: che parte è colpi, scudi, Hype, Colata, carte in più, carte care, colpi ripetuti, e quanto è lungo */
    fatto = L => {
      const T = L.map(([id, su]) => tratti(X.G.mossa(id, su))),
        n = T.length || 1,
        q = i => T.reduce((t, x) => t + x[i], 0) / n;
      return [q(0), q(1), q(2), q(3), q(4), q(5), q(6), (T.length - 13) / 10];
    };
  /* vita in più in una partita intera; M = {mazzo, f}: con quel mazzo, da quel piano in su */
  const vita = (id, chi, M) => {
    const m = X.G.mossa(id),
      r = FO && FO.v[sig(m)];
    if (!r) return null;
    if (!M) {
      const I = chi ? [PG.indexOf(chi)] : [0, 1, 2];
      return I.reduce((t, i) => t + FO.q * r[i] + r[i + 3], 0) / I.length;
    }
    const i = PG.indexOf(chi),
      resta = Math.max(0, 10 - M.f) * FO.p,
      P = M.mazzo.length > 5 ? perche(m, M) : [];
    return resta * r[i] + r[i + 3] + Math.max(-10, Math.min(10, P.reduce((t, x) => t + x[0], 0)));
  };
  /* le correzioni del mazzo, una per una: [quanta vita, tratto della carta, tratto del mazzo] */
  const perche = (m, M) => {
    const T = tratti(m),
      D = fatto(M.mazzo).map((x, i) => x - FO.m[i]),
      resta = Math.max(0, 10 - M.f) * FO.p;
    return T.flatMap((t, i) => D.map((d, j) => [t * d * (resta * FO.n[i][j] + FO.b[i][j]), i, j])).filter(x => x[0]);
  };
  const aVoto = v => (v == null ? null : Math.max(4, Math.min(10, 6 + v / 5))),
    voto = (id, chi = eroe) => aVoto(vita(id, chi)),
    vt = (id, chi = eroe) => { const v = voto(id, chi); return v == null ? "–" : Math.round(v); },
    segno = v => { const n = Math.round(v); return n > 0 ? "+" + n : n < 0 ? "−" + -n : "0"; };
  const forzaJson = async () => {
    if (!FO) FO = await X.D.forza().catch(() => null);
  };
  const eroi = () => `<div class="gxs-er" role="group" aria-label="Con chi giochi">${["", ...PG].map(k => `<button type="button" data-er="${k}" aria-pressed="${eroe === k}"${k ? ` class="ch-${k}"` : ""}>${k ? figura(k) : ""}<b>${k ? X.G.CHI[k].n : "Tutti"}</b></button>`).join("")}</div>`;
  const forti = c => {
    const L = X.tutte.filter(id => !F.mat || id.startsWith(F.mat + "|")).map(id => ({ id, v: vita(id, eroe) })).filter(x => x.v != null).sort((a, b) => b.v - a.v || (sig(X.G.mossa(a.id)) < sig(X.G.mossa(b.id)) ? -1 : 1));
    c.innerHTML = `${eroi()}<div class="gxs-q" role="group" aria-label="Materiale"><button type="button" data-fm="" aria-pressed="${!F.mat}">Tutte</button>${Object.entries(MAT).map(([k, n]) => `<button type="button" class="c-${k}" data-fm="${k}" aria-pressed="${F.mat === k}"><i></i>${n}</button>`).join("")}</div>
    <p class="gxs-sp"><b>Simulazione</b> Quanta vita ti salva in una partita. Stesso voto, stessa forza. Il voto è alla mossa, non all'artista.</p>
    ${VOTI.map(n => [n, L.filter(x => Math.round(aVoto(x.v)) === n)]).filter(x => x[1].length).map(([n, Q]) => `<section class="gxs-fa v${n}"><h2 aria-label="Voto ${n}">${n}</h2><div>${Q.map(x => `<a class="c-${x.id.split("|")[0]}" href="${link(x.id)}">${mini(x.id)}<b>${segno(x.v)}</b></a>`).join("")}</div></section>`).join("")}`;
    const s = c.querySelector(".v5, .v4");
    if (s) s.insertAdjacentHTML("beforebegin", '<p class="gxs-so">Da qui in giù, meglio lasciarle</p>');
  };

  /* la partita aperta nel gioco: personaggio, mazzo, piano e le carte che ti sta offrendo. Si legge e basta */
  const leggiMia = () => {
    let p = null;
    try {
      p = (JSON.parse(localStorage.getItem("jerks-gi") || "{}") || {}).p;
    } catch (_) {}
    const buone = L => (L || []).filter(id => X.tutte.includes(id)),
      viva = p && X.G.CHI[p.chi] && p.fase !== "fine" && Array.isArray(p.mazzo);
    return viva ? { chi: p.chi, mazzo: p.mazzo.filter(c => X.tutte.includes(c[0])).map(c => [c[0], c[1]]), f: p.f || 1, tra: p.fase === "premio" || (p.pr && !p.pr.preso) ? buone(p.pr && p.pr.carte) : [], viva: 1 } : { chi: "droppino", mazzo: [], f: 3, tra: [], viva: 0 };
  };
  /* perché, in una riga: prima il tuo mazzo, se conta davvero, altrimenti quello che la carta sa fare */
  const HAI = ["", "Hai già tanto scudo", "Hai già tanto Hype", "Hai già tanta Colata", "", "Hai già tante carte care"],
    /* solo i casi che hanno un senso anche per chi legge: [tratto della carta, tratto del mazzo, aiuta o no] */
    CHIARI = [[0, 1, 1], [1, 1, 0], [2, 2, 0], [3, 3, 0], [0, 3, 0], [5, 5, 0]];
  const dice = (id, v) => {
    const m = X.G.mossa(id),
      t = tratti(m),
      D = MIA.mazzo.length > 5 ? fatto(MIA.mazzo) : [],
      p = D.length && perche(m, MIA).filter(([q, i, j]) => Math.abs(q) >= 1.5 && q > 0 === v >= 0 && D[j] > FO.m[j] && CHIARI.some(c => c[0] === i && c[1] === j && !!c[2] === q > 0)).sort((a, b) => Math.abs(b[0]) - Math.abs(a[0]))[0];
    if (p) return HAI[p[2]] + (p[0] > 0 ? ", servono note" : "");
    if (v < 0.5) return v > -2.5 ? "Averla o no è uguale" : "Allunga il mazzo e basta";
    return t[7] ? "Vale per tutta la battaglia" : t[2] ? "Poi canti sempre più forte" : m.e.some(x => x[0][0] === "w") ? "Chi è Stonato ti toglie meno vita" : m.e.some(x => x[0][0] === "v") ? "Scoperto, ogni nota vale di più" : t[1] ? "Ti tiene in vita" : t[6] ? "L'Hype conta ogni volta che canta" : t[4] ? "Ne peschi subito un'altra" : m.c === 0 ? "Non costa battiti" : "Si sente subito";
  };
  const prendo = c => {
    MIA = MIA || leggiMia();
    if (metti) return pesca(c);
    const L = MIA.tra.map(id => ({ id, v: vita(id, MIA.chi, MIA) })).sort((a, b) => b.v - a.v),
      ok = L.length > 1,
      vince = ok && L[0].v > 0.5,
      pari = ok && L[1] && L[0].v - L[1].v < 1;
    c.innerHTML = `${MIA.viva ? `<div class="gxs-mi ch-${MIA.chi}">${figura(MIA.chi)}<b>La tua partita</b><button type="button" class="btn k" data-nuova>Un'altra</button></div>` : eroi().replace("gxs-er", "gxs-er tre").replaceAll("data-er", "data-mc").replace(/<button[^>]*data-mc=""[\s\S]*?<\/button>/, "").replace(`data-mc="${MIA.chi}" aria-pressed="false"`, `data-mc="${MIA.chi}" aria-pressed="true"`)}
    <h2>${ok ? (vince ? (pari ? "Una di queste due" : `Prendi ${nome(L[0].id)}`) : "Nessuna, grazie") : "Tra quali scegli?"}</h2>
    <div class="gxs-tq${ok ? " ok" : ""}">${(ok ? L : MIA.tra.map(id => ({ id }))).map((x, i) => `<div class="c-${x.id.split("|")[0]}${ok && vince && (!i || (i === 1 && pari)) ? " si" : ""}"><button type="button" data-via="${X.esc(x.id)}" aria-label="Togli ${nome(x.id)}">×</button>${mini(x.id)}${ok ? `<strong>${Math.round(aVoto(x.v))}</strong><small>${dice(x.id, x.v)}</small>` : ""}</div>`).join("")}${MIA.tra.length < 4 && !(ok && MIA.tra.length > 2) ? '<button type="button" class="gxs-bu" data-metti="tra"><i>+</i>Carta offerta</button>' : ""}${MIA.tra.length < 1 ? '<button type="button" class="gxs-bu" data-metti="tra" tabindex="-1"><i>+</i></button><button type="button" class="gxs-bu" data-metti="tra" tabindex="-1"><i>+</i></button>' : ""}</div>
    <h2>Il tuo mazzo</h2><div class="gxs-mz">${MIA.mazzo.map(([id, s], i) => `<div>${mini(id)}<button type="button" data-viam="${i}" aria-label="Togli ${nome(id)}">×</button></div>`).join("")}<button type="button" class="gxs-bu" data-metti="mazzo"><i>+</i>${MIA.mazzo.length ? "" : "Aggiungi"}</button></div>
    <p class="gxs-sp"><b>Simulazione</b> ${MIA.mazzo.length > 5 ? "Voto per questo mazzo." : "Con il tuo mazzo il consiglio diventa preciso."}</p>`;
  };
  const pesca = c => {
    c.innerHTML = `<div class="gxs-sf uno"><b>${metti === "tra" ? "Quale ti offre?" : "Cosa hai nel mazzo?"}</b><button type="button" class="btn k" data-fatto>${metti === "mazzo" ? "Fatto" : "Annulla"}</button></div><input class="gxs-ce" type="search" data-pe placeholder="Cerca un artista" aria-label="Cerca un artista" autocomplete="off" enterkeyhint="search"><div class="gxs-in pe"></div>`;
    pescaFila("");
  };
  const pescaFila = q => {
    const ho = new Set([...MIA.tra, ...MIA.mazzo.map(x => x[0])]),
      K = X.G.CHI[MIA.chi].k,
      L = X.tutte.filter(id => !ho.has(id) && semp(id.split("|")[1]).includes(semp(q.trim()))).sort((a, b) => K.includes(b.split("|")[0]) - K.includes(a.split("|")[0]) || a.split("|")[1].localeCompare(b.split("|")[1], "it"));
    E.querySelector(".pe").innerHTML = L.slice(0, q ? 24 : 36).map(id => `<button type="button" data-presa="${X.esc(id)}" aria-label="${nome(id)}">${mini(id)}</button>`).join("") || '<p class="gxs-nn">Nessuna carta così.</p>';
  };

  /* COME SI VINCE: cosa fa ogni nemico, coi numeri di giocoregole.js, e chi lo ferma (dalla stessa misura) */
  const DOVE = { ronzio: [1, 5], skip: [1, 9], muto: [1, 9], fischio: [1, 9], buffering: [3, 9], tacche: [3, 9], pausa: [6, 9], tormentone: [4, 9], playback: [4, 9] },
    CHEFARE = {
      ronzio: "Da solo è niente, in tre pesa. Riempine uno alla volta.",
      skip: "Quando si copre, il turno dopo peschi una carta in meno.",
      muto: "Quando si copre, il turno dopo hai un battito in meno.",
      buffering: "Due turni fermo, poi ti toglie tantissima vita. Prima canta, al terzo turno lo scudo.",
      fischio: "Ogni volta che canti per lui perdi 2 di vita.",
      tacche: "Parte piano e sale a ogni turno. Chiudila in fretta.",
      pausa: "Prima ti lascia Scoperto, poi ti toglie vita. Lo scudo tienilo per il secondo turno.",
      tormentone: "Più dura, più vita ti toglie. Hype e Scoperto per chiudere prima.",
      playback: "Ti rifà contro la tua voce più forte. Poche note quando sta per copiarti."
    },
    FASI = ["Carica, poi ti toglie tanta vita. Guarda cosa arriva e copriti.", "Zittisce il genere che hai suonato di più: al turno dopo costa un battito in più. Mescola.", "Un silenzio enorme che cala di 4 a ogni carta che giochi. Tante carte, anche piccole."];
  const mosse = (g, a, b) =>
    g
      .map(o => {
        const r = n => { const x = Math.round(n * a), y = Math.round(n * b); return x === y ? x : x + "-" + y; },
          P = [];
        if (o.a) P.push(`<b>${r(o.a[0])}${o.a[1] > 1 ? "×" + o.a[1] : ""}</b>`);
        if (o.copia) P.push("<b>Copia</b>");
        if (o.s) P.push(`Scudo ${r(o.s)}`);
        if (o.h) P.push("Hype");
        if (o.v) P.push("Ti scopre");
        if (o.w) P.push("Ti stona");
        if (o.q) P.push("Una carta in meno");
        if (o.b) P.push("Un battito in meno");
        if (o.z) P.push("Carte Silenzio");
        if (o.c && !o.h) P.unshift("Carica");
        return `<li${o.a || o.copia ? ' class="gxs-at"' : ""}>${P.join("<br>")}</li>`;
      })
      .join("");
  const contra = n => ((FO && FO.ne[n]) || []).map(s => X.tutte.find(id => sig(X.G.mossa(id)) === s)).filter(Boolean).slice(0, 5);
  const vinci = c => {
    const H = new Map(((VERE && VERE.ne) || []).map(r => [r[0], r]));
    c.innerHTML = `<div class="gxs-ne">${["silenzio", "playback", "tormentone", "pausa", "tacche", "buffering", "fischio", "muto", "skip", "ronzio"].map(n => {
      const N = X.G.NEMICI[n],
        [a, b] = (DOVE[n] || [0, 0]).map(f => (N.boss ? 1 : 1 + f * 0.034)),
        ko = H.get(n),
        C5 = contra(n);
      return `<section style="--c:${N.col}"><div class="gxs-n1"><img src="gioco/${n}.webp?v=2" alt="" loading="lazy"><div><h2>${N.n}</h2>${N.boss ? "" : `<p>${CHEFARE[n]}</p>`}</div></div>${N.fasi ? N.fasi.map((f, i) => `<div class="gxs-fs"><h3><b>${f.voto}</b>${f.n}</h3><p>${FASI[i]}</p><ol>${mosse(f.g, 1, 1)}</ol></div>`).join("") : `<ol>${mosse(N.g, a, b)}</ol>`}${C5.length ? `<h3>Chi lo ferma</h3><div class="gxs-s">${C5.map(id => `<a href="${link(id)}" aria-label="${nome(id)}">${mini(id)}</a>`).join("")}</div>` : ""}</section>`;
    }).join("")}</div>`;
  };

  /* ---------- LE LEGGENDARIE ----------
     Luca, 1 gen 2027: "per chi vuole sbloccare le leggendarie, un piccolo tutorial su come sbloccarle". Sono chiuse nei sette segreti (segreti.js, DRPUOVA). Un indizio a testa, a metà strada (Luca: "né troppo facili, come se fosse un tutorial, né troppo difficili che fai le cose poetiche"): dice dove guardare e cosa aspettarsi, mai il gesto preciso. La misura giusta è quella di ANNA ("è perfetta"). Se cambia un segreto in app.js o droppina.js, cambiare anche qui */
  const INDIZI = {
    cade: "Ha vinto Sanremo 2025. In Cerca, il titolo fa effetto.",
    salta: "Nei DROP c'è chi certi video non li vuole vedere.",
    theo: "In DROP PUNK c'è chi entra senza bussare.",
    buio: "In Home c'è una scritta trap che, a furia di toccarla, si spegne.",
    fiamme: "Nei Concerti c'è un titolo che scotta, se non lo molli.",
    calma: "In DROP CURIOSITY c'è chi non sopporta la fretta.",
    scontro: "In Home ci sono due che si guardano e non si sono mai incontrati."
  };
  /* IL FASCICOLO (Luca, 1 gen 2027: "in fondo a tutto un altro easter egg, un piccolo file dove se entri ti dice il tuo codice comportamentale, di come ti sei comportato su drop... e ti può dare tutti i suggerimenti, ma solo se ti sei comportato bene"). Lo tiene Skizzo, il guardiano.
     Guarda solo cose vere, già salvate e che può leggere solo chi le ha fatte: se Skizzo l'ha mai fermato, i suoi drop, i suoi commenti, i suoi concerti. Mai quanti video uno guarda. Non salva niente di nuovo.
     LA REGOLA (Luca, stesso giorno): "se all'interno del primo mese di drop non hai avuto nessun tipo di richiamo da Skizzo, puoi sbloccare sta cosa". VERDE = 30 giorni dall'iscrizione senza essere mai fermato.
     Chi viene fermato ricomincia il mese da quel giorno (GIALLO). BIANCO = il mese non è ancora finito. L'account di DRP vede sempre tutto. Se non si riesce a leggere non si giudica */
  const SOLUZIONI = {
      cade: "In Cerca scrivi balorda nostalgia.",
      salta: "Scorri un DROP qualsiasi. Quando Droppina fa di no con la testa, lasciala fare.",
      theo: "In DROP PUNK passa alla seconda clip.",
      buio: "In Home tocca 18 volte di fila la scritta Novità Trap.",
      fiamme: "In Concerti tieni premuto il titolo in alto.",
      calma: "In DROP CURIOSITY scorri cinque clip in meno di cinque secondi.",
      scontro: "In Home trascina Droppino addosso a Droppina."
    },
    GIORNI = 30;
  let fogli = false;
  const fascicolo = async c => {
    const g = t => new Date(t).toLocaleDateString("it-IT", { day: "numeric", month: "long" }),
      foglio = (nome, righe, colore, frase, sotto) =>
        `<div class="gxs-fo"><button type="button" class="hbtn" data-filevia>← Leggendarie</button><div class="gxs-fp"><img src="skizzo/intero.webp?v=1" alt="Skizzo" width="440" height="528"><h2>Codice comportamentale</h2><p class="gxs-fn">${nome}</p>${righe.length ? `<dl>${righe.map(([a, b, no], i) => `<div style="--i:${i}"><dt>${a}</dt><dd${no ? ' class="no"' : ""}>${b}</dd></div>`).join("")}</dl>` : ""}<div class="gxs-ti t-${colore}" style="--i:${righe.length + 1}">${{ v: "Verde", g: "Giallo", b: "Bianco", n: "Chi sei?" }[colore]}</div><p class="gxs-fr" style="--i:${righe.length + 2}">${frase}</p></div>${sotto || ""}</div>`;
    c.innerHTML = '<p class="gxs-nn">Skizzo sta leggendo.</p>';
    BOX.scrollTop = 0;
    const F = window.zapFascicolo ? await window.zapFascicolo().catch(() => undefined) : undefined;
    if (!fogli || !c.isConnected) return;
    if (F === undefined) return void (c.innerHTML = foglio("", [], "n", "Il tuo fascicolo adesso non si apre. Riprova tra poco."));
    if (!F) return void (c.innerHTML = foglio("", [], "n", "Senza un account non so come ti comporti.", '<a class="btn" href="#diary">Entra</a>'));
    const dr = ((window.zapDr && window.zapDr.get()) || []).filter(x => x[10] === ":").length,
      ct = (() => {
        try {
          return JSON.parse(localStorage.getItem("jerks-kc") || "[]").filter(x => !x.x).length;
        } catch (_) {
          return 0;
        }
      })(),
      fine = Math.max(F.da, F.fermo) + GIORNI * 864e5,
      resta = Math.ceil((fine - F.ora) / 864e5),
      col = F.capo || resta <= 0 ? "v" : F.fermo ? "g" : "b",
      righe = [
        ["Su DRP dal", g(F.da)],
        ["Fermato da Skizzo", F.fermo ? "Il " + g(F.fermo) : "Mai", col === "g"],
        ["Drop fatti", dr],
        ["Commenti scritti", F.commenti == null ? "–" : F.commenti > 29 ? "30 o più" : F.commenti],
        ["Concerti segnati", ct]
      ];
    c.innerHTML = foglio(
      X.esc(F.nome),
      righe,
      col,
      col === "v" ? "Un mese pulito. Queste te le meriti." : `${col === "g" ? "Ti ho dovuto fermare, quindi il mese riparte." : "Finora tutto bene."} ${resta === 1 ? "Manca 1 giorno" : `Mancano ${resta} giorni`}, poi ti dico come si sbloccano tutte.`,
      col === "v" && window.DRPUOVA ? `<h2>Come si sbloccano tutte</h2><div class="gxs-le">${window.DRPUOVA.ID.map(k => [k, "leg|" + window.DRPUOVA.carta(k)]).filter(([k, id]) => SOLUZIONI[k] && X.tutte.includes(id)).map(([k, id]) => `<section class="si"><a href="${link(id)}" aria-label="${nome(id)}">${mini(id)}</a><div><h2>${nome(id)}</h2><p>${SOLUZIONI[k]}</p>${window.DRPUOVA.ha(k) ? "<em>Ce l'hai</em>" : ""}</div></section>`).join("")}</div>` : ""
    );
  };
  /* come si prende ogni tipo di carta: una carta vera, una riga, il tasto che ti ci porta (Luca, 1 gen 2027: "ti spiega come vincere le carte"). Le regole intere stanno in regole.html, libro V */
  const prendile = c => {
    const di = k => X.tutte.find(id => id.startsWith(k + "|"));
    c.innerHTML = `<div class="gxs-le">${[
      [di("cur"), "Base", "Droppa una clip: è subito tua.", "#curiosity", "Droppa"],
      [di("gold"), "Gold", "Punta su un artista nel Diary. Se decolla, venerdì è tua.", "#diary", "Punta"],
      [X.D.fusUna(), "Fusione", "Hai la Base di tutti e due? Uniscili nella Top 50.", "#top50", "Unisci"],
      [di("trap"), "A sorpresa", "Batti il Silenzio e vinci una Gold che non hai.", "#gioco", "Gioca"],
      [di("leg"), "Leggendaria", "È nascosta dentro DRP. Trovala.", "", "Indizi"]
    ]
      .filter(r => r[0])
      .map(([id, n, t, h, b]) => `<section>${mini(id)}<div><h2>${n}</h2><p>${t}</p>${h ? `<a class="btn" href="${h}">${b}</a>` : `<button type="button" class="btn" data-gt="l">${b}</button>`}</div></section>`)
      .join("")}</div>`;
  };
  const leggende = c => {
    if (fogli) return void fascicolo(c);
    const U = window.DRPUOVA,
      L = U ? U.ID.map(k => [k, "leg|" + U.carta(k)]).filter(([k, id]) => INDIZI[k] && X.tutte.includes(id)).sort((a, b) => U.ha(a[0]) - U.ha(b[0])) : [];
    if (!L.length) return void (c.innerHTML = '<p class="gxs-nn">Per ora non ce ne sono.</p>');
    const n = L.filter(([k]) => U.ha(k)).length;
    c.innerHTML = `<div class="gxs-l0"><strong>${n}<small>/${L.length}</small></strong><ol><li><b>Cerca</b>Ogni carta è chiusa in un segreto, dentro DRP.</li><li><b>Apri</b>Quando lo trovi, il guscio si apre da solo.</li><li><b>Tieni</b>La carta è tua per sempre. Si trovano solo nel ${U.anno()}.</li></ol></div>
    <div class="gxs-le">${L.map(([k, id]) => {
      const si = U.ha(k);
      return `<section class="${si ? "si" : "no"}"><a href="${link(id)}" aria-label="${nome(id)}">${mini(id)}</a><div><h2>${nome(id)}</h2>${si ? "<em>Ce l'hai</em>" : `<p>${INDIZI[k]}</p>`}</div></section>`;
    }).join("")}</div>
    <h2>Dentro al gioco</h2><p class="gxs-sp">Lì puoi averle tutte in mano, anche senza averle trovate. A volte te ne offrono una quando vinci con Tormentone o Playback.</p>
    <button type="button" class="gxs-fil" data-file aria-label="tu.txt, un file"><i aria-hidden="true"></i>tu.txt</button>`;
  };

  /* ---------- una carta ---------- */
  const posto = (c, v) => C.filter(x => (v(x) || 0) > (v(c) || 0)).length + 1;
  const numero = (t, n, max, pos, col = "") => `<div><span>${t}</span><strong>${n}</strong>${max ? bar(max, col) : ""}${pos ? `<small>${pos}ª</small>` : ""}</div>`;
  const simili = c => {
    const ops = x => new Set(x.m.e.map(e => e[0])),
      A = ops(c);
    return C.filter(x => x.id !== c.id)
      .map(x => [x, [...ops(x)].reduce((t, o) => t + (A.has(o) ? 3 : -1), 0) - Math.abs(x.c - c.c) * 3 - Math.abs(x.n - c.n) * 0.7 + (x.k === c.k ? 1 : 0)])
      .sort((a, b) => b[1] - a[1] || piu(a[0], b[0]))
      .slice(0, 6)
      .map(x => x[0]);
  };
  const scheda = c => {
    const m = X.G.mossa(c.id, su),
      S = elenco1(c.id, su),
      P = X.G.CHI,
      W = coppie(c.id).slice(0, 4),
      suoi = PG.filter(k => P[k].k.includes(c.k)),
      tt = (k, v) => Math.max(1, ...C.map(v)),
      max = { d: tt("d", x => x.d), b: tt("b", x => x.db), sc: tt("sc", x => x.sc), co: tt("co", x => x.co) };
    E.innerHTML = `<div class="gxs-k c-${c.k}"><div class="gxs-k1">${X.D.faccia(c.id)}</div><div class="gxs-k2"><h1>${nome(c.id)}</h1><p class="gxs-tx">${X.G.testo(m)}</p><div class="gxs-o gxs-du" role="group" aria-label="Versione"><button type="button" data-su="0" aria-pressed="${!su}">Base</button><button type="button" data-su="1" aria-pressed="${!!su}">Potenziata</button></div>
    <div class="gxs-4">${numero("Battiti", m.c)}${numero("Gocce", c.k === "leg" ? "Max" : c.n)}${S.d ? numero("Note", S.d, (S.d / max.d) * 100, su ? 0 : posto(c, x => x.d)) + numero("A battito", vir(S.db), (S.db / max.b) * 100, su ? 0 : posto(c, x => x.db)) : ""}${S.sc ? numero("Scudo", S.sc, (S.sc / max.sc) * 100, su ? 0 : posto(c, x => x.sc)) : ""}${S.co ? numero("Colata", S.co, (S.co / max.co) * 100, su ? 0 : posto(c, x => x.co)) + numero("Note in tutto", (S.co * (S.co + 1)) / 2) : ""}${m.e
      .filter(([o]) => !["d", "da", "s", "k", "ka"].includes(o))
      .map(([o, n]) => `<div><span>${X.G.PAROLE[o[0] === "P" ? o[1] : o[0]] ? X.G.PAROLE[o[0] === "P" ? o[1] : o[0]][0] : "Vita"}</span><strong>${o === "x" ? "-" : "+"}${n}</strong>${o[0] === "P" ? "<small>a turno</small>" : ""}</div>`)
      .join("")}</div>
    <div class="gxs-az"><button type="button" class="btn" data-contro>Confronta</button><button type="button" class="btn k" data-ascolta>Ascolta</button>${c.k === "leg" && window.DRPUOVA ? '<button type="button" class="btn k" data-legg>Come si sblocca</button>' : ""}</div></div></div>
    ${FO && voto(c.id, "") != null ? `<h2>Forza</h2><div class="gxs-vv">${PG.map(k => `<div class="ch-${k}">${figura(k)}<strong>${vt(c.id, k)}</strong><small>${segno(vita(c.id, k))} vita</small></div>`).join("")}</div>` : ""}<h2>In partita</h2>${aiuto(c.id) ? `<p class="gxs-sp"><b>Regola del gioco</b> ${aiuto(c.id)}.</p>` : ""}${scelta()}<div class="gxs-3">${[["u", "delle partite la usano"], ["v", "di vittorie quando c'è"], ["s", "la sceglie quando esce"]].map(([k, t]) => `<div><strong>${pc(c[k])}</strong>${bar(c[k])}<span>${t}</span></div>`).join("")}</div>
    <div class="gxs-pp">${PG.map((k, i) => `<div class="ch-${k}">${figura(k)}<div><b>${P[k].n}</b>${suoi.includes(k) ? "<small>Nel suo mazzo</small>" : ""}</div><span><strong>${pc(c.ch ? c.ch[i] : null)}</strong>la usa</span><span><strong>${pc(c.vc ? c.vc[i] : null)}</strong>vince</span></div>`).join("")}</div>
    ${W.length ? `<h2>Insieme a</h2><div class="gxs-in">${W.map(([a, b, n]) => [a === c.id ? b : a, n]).map(([id, n]) => `<a href="${link(id)}">${mini(id)}<span class="gxs-v1"><b>${pc(n)}</b><small>delle partite</small></span></a>`).join("")}</div>` : ""}
    <h2>Simili</h2><div class="gxs-in">${simili(c).map(x => `<a href="${link(x.id)}" aria-label="${nome(x.id)}">${mini(x.id)}</a>`).join("")}</div>`;
  };
  const elenco1 = (id, su) => {
    const m = X.G.mossa(id, su),
      som = f => m.e.reduce((t, [o, q, v = 1]) => t + (f.includes(o) ? q * v : 0), 0),
      d = som(["d", "da"]);
    return { d, db: d / Math.max(1, m.c), sc: som(["s"]), co: som(["k", "ka"]) };
  };

  /* ---------- una contro l'altra ---------- */
  const contro = (a, b) => {
    const R = [
      ["Voto", x => voto(x.id, ""), x => (x == null ? "–" : Math.round(x))],
      ["Battiti", x => x.c, x => x, 1],
      ["Gocce", x => x.n, x => (x > 7 ? "Max" : x)],
      ["Note", x => x.d],
      ["Note a battito", x => x.db, vir],
      ["Scudo", x => x.sc],
      ["Colata", x => x.co],
      ["Usata", x => x.u, pc],
      ["Vince", x => x.v, pc],
      ["Scelta", x => x.s, pc]
    ].filter(([, f]) => f(a) || f(b));
    const testa = (c, o) => `<div class="c-${c.k}"><a href="${link(c.id)}" aria-label="${nome(c.id)}">${X.D.faccia(c.id)}</a><p>${X.G.testo(c.m)}</p><button type="button" class="btn k" data-cambia="${X.esc(o.id)}">Cambia</button></div>`,
      W = coppie(a.id).find(w => w[0] === b.id || w[1] === b.id);
    E.innerHTML = `<div class="gxs-vs">${testa(a, b)}${testa(b, a)}</div>${W ? `<p class="gxs-cb">Insieme nel ${pc(W[2])} delle partite</p>` : ""}${scelta()}<div class="gxs-vr">${R.map(([t, f, v = x => x || "–", giu]) => {
      const [x, y] = [f(a), f(b)],
        m = Math.max(x || 0, y || 0) || 1,
        vince = x == null || y == null || x === y ? 0 : (x > y) === !giu ? 1 : 2;
      return `<div><strong${vince === 1 ? ' class="si"' : ""}>${v(x)}</strong><span>${t}</span><strong${vince === 2 ? ' class="si"' : ""}>${v(y)}</strong><i class="gxs-sx"><i class="${vince === 1 ? "si" : ""}" style="width:${((x || 0) / m) * 100}%"></i></i><i><i class="${vince === 2 ? "si" : ""}" style="width:${((y || 0) / m) * 100}%"></i></i></div>`;
    }).join("")}</div>`;
  };

  /* ---------- si disegna ---------- */
  const numeri = async () => {
    if (finte && !SIM) SIM = await X.D.sim().catch(() => null);
    DA = finte ? SIM && SIM[liv] : VERE;
    C = finte ? elenco(DA) : CV;
  };
  const mostra = () => {
    if (oss) oss.disconnect();
    oss = null;
    const [s, t] = dove.split("/"),
      c = s && trova(s),
      d = t && trova(t);
    if (s && (!c || (t && !d))) return void location.replace("#carte");
    const pag = c ? (d && d !== c ? "vs" : "una") : "lista";
    BOX.innerHTML = `${barra(pag === "lista" ? (sfida ? link(sfida) : "#home") : pag === "vs" ? link(c.id) : "#carte", pag === "lista" ? (sfida ? nome(sfida) : "Home") : pag === "vs" ? nome(c.id) : X.NOME)}<div class="gxs p-${pag}"></div>`;
    E = BOX.querySelector(".gxs");
    if (pag === "una") return scheda(c);
    if (pag === "vs") return contro(c, d);
    E.innerHTML = `<h1 class="gxs-lo"><img src="oro/drpcard.webp?5" width="1200" height="338" alt="${X.NOME}"></h1>${sfida ? "" : `<div class="gxs-a" role="tablist" aria-label="Cosa guardi">${Object.entries(TAB).map(([k, n]) => `<button type="button" role="tab" data-gt="${k}" aria-selected="${k === tab}">${n}</button>`).join("")}</div>`}<div class="gxs-c"></div>`;
    const K = E.querySelector(".gxs-c"),
      acc = E.querySelector('[aria-selected="true"]');
    if (acc) acc.parentNode.scrollLeft = acc.offsetLeft + acc.offsetWidth + 60 - acc.parentNode.clientWidth;
    if (tab === "k" || sfida) return carte(K);
    const PAG = { pr: prendile, f: forti, q: prendo, ne: vinci, l: leggende };
    if (PAG[tab]) return PAG[tab](K);
    K.innerHTML = scelta() + "<div></div>";
    if (!DA) return void (K.lastChild.innerHTML = '<p class="gxs-nn">Ancora nessuna partita.</p>');
    ({ w: combo, chi, g: gadget })[tab](K.lastChild);
  };
  /* quante partite vere ci sono lo vede solo l'account di DRP */
  const tot = async () => {
    const t = window.zapSilence && (await window.zapSilence().catch(() => null)),
      h = E && E.isConnected && E.querySelector("h1");
    if (!t || !h) return;
    const oggi = new Date().toISOString().slice(0, 10) === t.giorno ? t.oggi : 0;
    h.insertAdjacentHTML("afterend", `<div class="gxs-3 gxs-nu"><div><strong>${t.n.toLocaleString("it-IT")}</strong><span>partite</span></div><div><strong>${oggi.toLocaleString("it-IT")}</strong><span>oggi</span></div><div><strong>${t.v.toLocaleString("it-IT")}</strong><span>vinte</span></div></div>`);
  };
  const tocco = async ev => {
    const b = ev.target.closest("button");
    if (!b) return;
    const d = b.dataset,
      [s] = dove.split("/");
    if ("gf" in d || d.gl) {
      const y = BOX.scrollTop;
      "gf" in d ? (finte = !!d.gf) : (liv = d.gl);
      await numeri();
      mostra();
      BOX.scrollTop = y;
    } else if (d.gt) (tab = d.gt), (fogli = false), (metti = null), (MIA = MIA && !MIA.viva ? MIA : null), mostra();
    else if ("file" in d || "filevia" in d) {
      fogli = "file" in d;
      mostra();
      if (!fogli) BOX.scrollTop = BOX.scrollHeight;
    } else if ("legg" in d) {
      tab = "l";
      alto = 0;
      location.hash = "#carte";
    } else if ("er" in d || "fm" in d) {
      const y = BOX.scrollTop;
      "er" in d ? (eroe = d.er) : (F.mat = d.fm);
      mostra();
      BOX.scrollTop = y;
    } else if ("mc" in d || "via" in d || d.viam || d.metti || "fatto" in d || d.presa || "nuova" in d) {
      const K = E.querySelector(".gxs-c"),
        y = BOX.scrollTop;
      if (d.presa && metti === "mazzo") {
        MIA.mazzo.push([d.presa, 0]);
        b.remove();
        return;
      }
      if (d.mc) MIA.chi = d.mc;
      else if ("via" in d) MIA.tra = MIA.tra.filter(x => x !== d.via);
      else if (d.viam) MIA.mazzo.splice(+d.viam, 1);
      else if (d.metti) metti = d.metti;
      else if (d.presa) MIA.tra.push(d.presa), (metti = MIA.tra.length < 3 ? "tra" : null);
      else if ("nuova" in d) MIA = { chi: MIA.chi, mazzo: [], f: 3, tra: [], viva: 0 };
      else metti = null;
      prendo(K);
      BOX.scrollTop = metti || d.presa ? 0 : y;
    }
    else if (d.fk) {
      F[d.fk] = F[d.fk] === d.fv ? "" : d.fv;
      filtri();
      griglia();
    } else if ("giu" in d) (F.giu = !F.giu), filtri();
    else if ("togli" in d) {
      F.c = F.fa = F.goc = F.chi = "";
      filtri();
      griglia();
    } else if (d.su) {
      const y = BOX.scrollTop;
      su = +d.su;
      mostra();
      BOX.scrollTop = y;
    } else if ("contro" in d || d.cambia) {
      sfida = d.cambia || trova(s).id;
      tab = "k";
      F.q = "";
      alto = 0;
      location.hash = "#carte";
    } else if ("basta" in d) {
      const id = sfida;
      sfida = null;
      location.hash = link(id);
    } else if ("ascolta" in d) X.D.ascolta(trova(s).id);
  };
  const scrivi = ev => {
    const t = ev.target;
    if ("pe" in t.dataset) pescaFila(t.value);
    else if (t.matches(".gxs-ce")) {
      F.q = t.value;
      E.classList.toggle("cercando", !!F.q);
      griglia();
    } else if (t.matches(".gxs-or select")) {
      F.ord = t.value;
      griglia();
    }
  };
  window.DRPSCH = {
    /* box = la pagina, x = gli attrezzi, sub = quello che c'è dopo #carte/ */
    apri: async (box, x, sub) => {
      if (PORTE[sub]) {
        tab = PORTE[sub];
        sfida = null;
        fogli = false;
        alto = 0;
        if (BOX) BOX.scrollTop = 0;
        sub = "";
      }
      const prima = dove,
        nuovo = !BOX;
      if (!nuovo && !prima) alto = BOX.scrollTop || alto;
      dove = sub;
      if (nuovo) {
        BOX = box;
        box.addEventListener("click", tocco);
        box.addEventListener("input", scrivi);
      }
      X = x;
      if (sub) sub.includes("/") && (sfida = null), sub !== prima && (su = 0);
      if (!CV.length) {
        VERE = await leggi();
        CV = elenco(VERE);
        await numeri();
      }
      await forzaJson();
      if (dove !== sub) return; // nel frattempo si è andati altrove
      mostra();
      BOX.scrollTop = sub ? 0 : sfida ? 0 : alto;
      if (!sub && !sfida) tot();
    },
    esci: () => {
      if (!dove && BOX) alto = BOX.scrollTop || alto;
      sfida = null;
      fogli = false;
    },
    /* la fila in Home */
    prime: async x => {
      X = x;
      if (!CV.length) {
        VERE = await leggi();
        CV = elenco(VERE);
        await numeri();
      }
      const L = CV.filter(c => c.q).sort(piu);
      return (L.length > 4 ? L : [...CV].sort((a, b) => b.n - a.n || piu(a, b))).slice(0, 10).map(c => `<a class="gxs-hm" href="${link(c.id)}" aria-label="${nome(c.id)}">${X.D.faccia(c.id)}</a>`).join("");
    }
  };
})();
