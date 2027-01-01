/* LA SEZIONE DELLE CARTE (Luca, 1 gen 2027: "non mi piace all'interno del gioco... mi devi fare all'interno una parte proprio stile Futbin", "bella dettagliata, abbastanza intuitiva per vedere le carte"): #carte in DRP. Cerca, filtri, ordine; una scheda per carta; il confronto tra due; combo, personaggi, nemici e gadget.
   Il nome sta in un punto solo, NOMESEZ in app.js; il logo è oro/drpcard.webp (grande) e oro/drpcard-p.webp (Home).
   Costo, effetti e gocce vengono da giocoregole.js, mai scritti a mano. Quanto si usano e quanto vincono: "pubblico/silence" (percentuali, le fa aggiorna/silence.py dalle righe di giococonta.js) e, a parte, giocosim.json, le partite del computer. Mai sommate. Dove manca un dato c'è un trattino.
   Indirizzi: #carte · #carte/nome · #carte/nome/altro. Stile in schede.css, tutto comincia per gxs- */
(() => {
  "use strict";
  const U = window.DRPSTURL || "https://firestore.googleapis.com/v1/projects/jerks-app/databases/(default)/documents",
    MAT = { gold: "Gold", trap: "Trap", punk: "Punk", lava: "Lava", cur: "Base", leg: "Leggendarie" },
    TAB = { k: "Carte", w: "Combo", chi: "Personaggi", ne: "Nemici", g: "Gadget" },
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
    u: ["Più usate", c => c.u, c => [pc(c.u), "delle partite"]],
    v: ["Più vincenti", c => c.v, c => [pc(c.v), "vittorie"]],
    s: ["Più scelte", c => c.s, c => [pc(c.s), "quando esce"]],
    d: ["Danni", c => c.d, c => [c.d || "–", c.tt ? "danni a tutti" : "danni"]],
    b: ["Danni per battito", c => c.db, c => [vir(c.db), "danni a battito"]],
    sc: ["Scudo", c => c.sc, c => [c.sc || "–", "scudo"]],
    k: ["Colata", c => c.co, c => [c.co || "–", "Colata"]],
    n: ["Gocce", c => c.n, c => [c.n, c.n === 1 ? "goccia" : "gocce"]],
    c: ["Costo", c => c.c, c => [c.c, c.c === 1 ? "battito" : "battiti"], 1],
    a: ["Dalla A alla Z", null, c => [pc(c.u), "delle partite"]]
  };
  const FA = {
    d: ["Danni", o => o === "d" || o === "da"],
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
    tab = "k",
    sfida = null, // si sta scegliendo con chi confrontarla
    su = 0,
    oss = null,
    dove = "",
    alto = 0;
  const F = { q: "", mat: "", c: "", fa: "", goc: "", chi: "", ord: "u", giu: false };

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
  const prime = () => {
    const L = CV.filter(c => c.q).sort(piu).slice(0, 9);
    return L.length < 3
      ? ""
      : `<section class="gxs-top"><div class="gxs-th"><h2>Più usate</h2>${VERE.pochi ? "<span>Prime partite</span>" : ""}</div><div class="gxs-tr">${L.map((c, i) => `<a class="c-${c.k}" href="${link(c.id)}" aria-label="${i + 1}, ${nome(c.id)}, ${vir(c.q)} ${vlt(c.q)} a partita"><span class="gxs-g">${X.D.faccia(c.id)}</span><em>${i + 1}</em><b>${vir(c.q)}</b><small>${vlt(c.q)} a partita</small></a>`).join("")}</div></section>`;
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
    c.innerHTML = `${T.length ? `<h2>I turni più forti</h2><div class="gxs-tu">${T.map(([d, L, p]) => `<div class="ch-${p}">${figura(p)}<p><strong>${d}</strong>danni</p><span class="gxs-s">${L.slice(0, 6).map(id => `<a href="${link(id)}" aria-label="${nome(id)}">${mini(id)}</a>`).join("")}</span></div>`).join("")}</div>` : ""}${W.length ? `<h2>Giocate nello stesso turno</h2><div class="gxs-ww">${W.map(w => coppia(...w)).join("")}</div>` : ""}`;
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
  const nemici = c => {
    c.innerHTML = `<div class="gxs-h ne">${DA.ne.filter(r => X.G.NEMICI[r[0]]).map(([n, ko, vita, turni]) => `<div style="--c:${X.G.NEMICI[n].col}"><img src="gioco/${n}.webp?v=2" alt="" loading="lazy"><div><b>${X.G.NEMICI[n].n}</b>${bar(ko)}<dl><div><dt>Ti ferma</dt><dd>${pc(ko)}</dd></div><div><dt>Vita tolta</dt><dd>${vir(vita)}</dd></div><div><dt>Turni</dt><dd>${vir(turni)}</dd></div></dl></div></div>`).join("")}</div>`;
  };
  const gadget = c => {
    const H = new Map(DA.g.map(r => [r[0], r]));
    c.innerHTML = `<div class="gxs-h ga">${Object.entries(X.G.GADGET).map(([k, g]) => [k, g, ...(H.get(k) || [k, null, null]).slice(1)]).sort((a, b) => (b[2] ?? -1) - (a[2] ?? -1)).map(([, g, u, v]) => `<div><img src="${g.i}" alt="" loading="lazy"><div><b>${g.n}</b><p>${g.d}</p>${bar(u)}<dl><div><dt>Usato</dt><dd>${pc(u)}</dd></div><div><dt>Vince</dt><dd>${pc(v)}</dd></div></dl></div></div>`).join("")}</div>`;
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
    <div class="gxs-4">${numero("Battiti", m.c)}${numero("Gocce", c.k === "leg" ? "Max" : c.n)}${S.d ? numero("Danni", S.d, (S.d / max.d) * 100, su ? 0 : posto(c, x => x.d)) + numero("A battito", vir(S.db), (S.db / max.b) * 100, su ? 0 : posto(c, x => x.db)) : ""}${S.sc ? numero("Scudo", S.sc, (S.sc / max.sc) * 100, su ? 0 : posto(c, x => x.sc)) : ""}${S.co ? numero("Colata", S.co, (S.co / max.co) * 100, su ? 0 : posto(c, x => x.co)) + numero("Danni in tutto", (S.co * (S.co + 1)) / 2) : ""}${m.e
      .filter(([o]) => !["d", "da", "s", "k", "ka"].includes(o))
      .map(([o, n]) => `<div><span>${X.G.PAROLE[o[0] === "P" ? o[1] : o[0]] ? X.G.PAROLE[o[0] === "P" ? o[1] : o[0]][0] : "Vita"}</span><strong>${o === "x" ? "-" : "+"}${n}</strong>${o[0] === "P" ? "<small>a turno</small>" : ""}</div>`)
      .join("")}</div>
    <div class="gxs-az"><button type="button" class="btn" data-contro>Confronta</button><button type="button" class="btn k" data-ascolta>Ascolta</button></div></div></div>
    <h2>In partita</h2>${scelta()}<div class="gxs-3">${[["u", "delle partite la usano"], ["v", "di vittorie quando c'è"], ["s", "la sceglie quando esce"]].map(([k, t]) => `<div><strong>${pc(c[k])}</strong>${bar(c[k])}<span>${t}</span></div>`).join("")}</div>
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
      ["Battiti", x => x.c, x => x, 1],
      ["Gocce", x => x.n, x => (x > 7 ? "Max" : x)],
      ["Danni", x => x.d],
      ["Danni a battito", x => x.db, vir],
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
    E.innerHTML = `<h1 class="gxs-lo"><img src="oro/drpcard.webp?3" width="1200" height="323" alt="${X.NOME}"></h1>${sfida ? "" : `<div class="gxs-a" role="tablist" aria-label="Cosa guardi">${Object.entries(TAB).map(([k, n]) => `<button type="button" role="tab" data-gt="${k}" aria-selected="${k === tab}">${n}</button>`).join("")}</div>`}<div class="gxs-c"></div>`;
    const K = E.querySelector(".gxs-c"),
      acc = E.querySelector('[aria-selected="true"]');
    if (acc) acc.parentNode.scrollLeft = acc.offsetLeft + acc.offsetWidth + 60 - acc.parentNode.clientWidth;
    if (tab === "k" || sfida) return carte(K);
    K.innerHTML = scelta() + "<div></div>";
    if (!DA) return void (K.lastChild.innerHTML = '<p class="gxs-nn">Ancora nessuna partita.</p>');
    ({ w: combo, chi, ne: nemici, g: gadget })[tab](K.lastChild);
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
    } else if (d.gt) (tab = d.gt), mostra();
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
    if (t.matches(".gxs-ce")) {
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
      if (dove !== sub) return; // nel frattempo si è andati altrove
      mostra();
      BOX.scrollTop = sub ? 0 : sfida ? 0 : alto;
      if (!sub && !sfida) tot();
    },
    esci: () => {
      if (!dove && BOX) alto = BOX.scrollTop || alto;
      sfida = null;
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
