// Scambi di carte (Luca, 31 dic 2026: "fammelo in base a come fanno gli scambi in NBA, devono essere sempre bilanciati: una carta da 7 puoi scambiarla con 7 carte da 1").
// Conta la somma delle gocce, non quante carte sono. Solo tra amici; quella che dai la perdi davvero. Gold (Trap, Punk e Lava comprese) contro Gold, Carte base contro Carte base, Fusioni contro Fusioni. Mai Leggendarie e Platinum.
// Qui c'è solo il tavolo. I dati li dà account.js (DRPSCD), le carte le disegna app.js (zapOro.scCarte). Che sia tutto in regola lo decide Firestore (firestore.rules, "SCAMBI").
(() => {
  const D = window.DRPSCD,
    MAX = 7,
    GOC =
      '<svg viewBox="4 1 16 22" aria-hidden="true"><path d="M12 1.8c3.6 4.6 7.4 8.6 7.4 13a7.4 7.4 0 0 1-14.8 0c0-4.4 3.8-8.4 7.4-13z"/></svg>',
    art = k => k.slice(0, k.lastIndexOf("|")),
    TIPI = ["Gold", "Carte base", "Fusioni"],
    tipoDi = k => ({ cur: 1, fus: 2 })[k.slice(k.lastIndexOf("|") + 1)] || 0,
    esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]),
    S = document.createElement("div");
  S.className = "sheet";
  S.id = "scx";
  S.hidden = true;
  S.innerHTML = `<div class="sbox tall" role="dialog" aria-modal="true" aria-labelledby="sct"><div class="shd"><b id="sct"></b><button type="button" class="sx" data-close="scx" aria-label="Chiudi">×</button></div>
<div class="scv" id="scv"><div class="scl"><i></i><div class="scm"></div></div><div class="scl"><i></i><div class="scm"></div></div><span class="sci" aria-hidden="true">${GOC}</span></div>
<div class="sct" id="scg" role="group" aria-label="Di chi sono le carte"><button type="button" data-l="0">Dai</button><button type="button" data-l="1">Prendi</button></div><div class="sck" id="sck" role="group" aria-label="Che carte" hidden></div><p class="scp" id="scdi" role="status"></p>
<div class="scc" id="scc"></div><div class="scb" id="scb"></div></div>`;
  document.body.append(S);
  const $ = i => document.getElementById(i),
    [LA, LB] = S.querySelectorAll(".scl");
  let giro = 0,
    u = "",
    n = "",
    G = {},
    C = [[], []], // le carte: le mie, le sue
    X = [new Set(), new Set()], // scelte: do, prendo
    lato = 0,
    tipo = 0, // si scambia un tipo alla volta
    riga = null; // lo scambio che si sta guardando, se c'è
  const g = k => G[art(k)] || 1,
    somma = L => [...L].reduce((t, a) => t + g(a), 0),
    gocce = k => (k === 1 ? "una goccia" : k + " gocce");
  /* la vernice sale da tutti e due i lati: in pari i due livelli si toccano e diventa una sola */
  const bilancia = () => {
    const A = somma(X[0]),
      B = somma(X[1]),
      m = Math.max(A, B, 7);
    [
      [LA, A, 0],
      [LB, B, 1]
    ].forEach(([e, s, i]) => {
      e.style.setProperty("--h", s ? 14 + (s / m) * 72 + "%" : "0%");
      const T = [...X[i]].map(a => C[i].find(c => c.a === a)).filter(Boolean),
        k = T.map(c => c.a).join("|"),
        M = e.lastElementChild;
      if (M.dataset.k === k) return;
      M.dataset.k = k;
      M.style.setProperty("--n", T.length);
      M.innerHTML = T.map(
        c =>
          `<button type="button" data-via="${esc(c.a)}" data-l="${i}" aria-label="${riga ? "" : "Togli "}${esc(art(c.a))}"${riga ? " disabled" : ""}>${c.h}</button>`
      ).join("");
    });
    const pari = A > 0 && A === B;
    $("scv").classList.toggle("pari", pari);
    return [A, B, pari];
  };
  const tasti = (...L) =>
    $("scb").replaceChildren(
      ...L.map(([t, k, f, no]) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "btn" + (k ? " " + k : "");
        b.textContent = t;
        b.disabled = !!no;
        b.addEventListener("click", () => f(b));
        return b;
      })
    );
  const scelta = () => {
    const [A, B, pari] = bilancia(),
      d = Math.abs(A - B);
    $("scdi").textContent = pari
      ? "In pari. Si può fare."
      : !A && !B
        ? "Contano le gocce, non quante carte metti. I due lati devono pareggiare."
        : `${d === 1 ? "Manca" : "Mancano"} ${gocce(d)} ${A < B ? "dalla tua parte" : "dalla parte di " + n}.`;
    S.querySelectorAll("#scg button").forEach(b => b.setAttribute("aria-pressed", +b.dataset.l === lato));
    const c = $("scc"),
      k = u + lato + tipo;
    $("sck").querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", +b.dataset.t === tipo));
    if (c.dataset.k !== k) {
      c.dataset.k = k;
      const ha = new Set([...C[1 - lato].map(x => x.a), ...(lato ? window.zapOro.scHo() : [])]);
      const L = C[lato].filter(x => tipoDi(x.a) === tipo).map(x => ({ ...x, no: ha.has(x.a) })).sort((x, y) => x.no - y.no || g(y.a) - g(x.a) || (x.a < y.a ? -1 : 1));
      c.innerHTML = L.length
        ? L.map(
            x =>
              `<button type="button" data-sc="${esc(x.a)}" aria-pressed="false" aria-label="${esc(art(x.a))}, ${gocce(g(x.a))}"${x.no ? ` disabled data-no="${lato ? "Ce l'hai già" : "Ce l'ha già"}"` : ""}>${x.h}</button>`
          ).join("")
        : tipo
          ? `<p class="mvno">${lato ? esc(n) + " non ne ha ancora." : "Non ne hai ancora."}</p>`
          : `<p class="mvno">${lato ? esc(n) + " non ha ancora carte da scambiare." : "Non hai ancora carte da scambiare. Le Gold Card si vincono scovando gli artisti prima degli altri."}</p>`;
      c.scrollTop = 0;
    }
    c.querySelectorAll("[data-sc]").forEach(b => b.setAttribute("aria-pressed", X[lato].has(b.dataset.sc)));
    c.classList.toggle("pieno", X[lato].size >= MAX);
    tasti(["Proponi lo scambio", "", proponi, !pari]);
  };
  const muovi = (a, l) => {
    if (X[l].has(a)) X[l].delete(a);
    else if (X[l].size < MAX) X[l].add(a);
    else return void ($("scdi").textContent = "Al massimo sette carte per lato.");
    scelta();
  };
  $("scc").addEventListener("click", e => {
    const b = e.target.closest("[data-sc]");
    if (b && !b.disabled) muovi(b.dataset.sc, lato);
  });
  $("scv").addEventListener("click", e => {
    const b = e.target.closest("[data-via]");
    if (b && !riga) muovi(b.dataset.via, +b.dataset.l);
  });
  $("scg").addEventListener("click", e => {
    const b = e.target.closest("button");
    if (!b) return;
    lato = +b.dataset.l;
    scelta();
  });
  $("sck").addEventListener("click", e => {
    const b = e.target.closest("button");
    if (!b || +b.dataset.t === tipo) return;
    tipo = +b.dataset.t;
    X = [new Set(), new Set()];
    scelta();
  });
  const prova = async (b, f, ok) => {
    const t = b.textContent,
      io = giro;
    S.querySelectorAll("#scb button").forEach(x => (x.disabled = true));
    b.textContent = "Un attimo…";
    let m = "";
    try {
      m = await f();
    } catch (e) {
      console.warn("jerks scambi", e);
      m = "Non è andata. Riprova.";
    }
    if (!m) {
      if (io === giro) S.hidden = true;
      return ok && ok();
    }
    if (io !== giro) return;
    S.querySelectorAll("#scb button").forEach(x => (x.disabled = false));
    b.textContent = t;
    $("scdi").textContent = m;
  };
  const proponi = b => prova(b, () => D.proponi(u, [...X[0]], [...X[1]]));
  const apri = async (id, nome) => {
    const io = ++giro;
    u = id;
    n = nome;
    C = [[], []];
    X = [new Set(), new Set()];
    $("scc").dataset.k = "";
    $("scc").innerHTML = $("scb").innerHTML = "";
    $("sct").textContent = "Scambio con " + n;
    S.querySelectorAll("#scg button").forEach((b, i) => {
      b.disabled = !!riga;
      b.setAttribute("aria-label", i ? "Prendi: le carte di " + n : "Dai: le tue carte");
      b.removeAttribute("aria-pressed");
    });
    $("sck").hidden = true;
    bilancia();
    $("scdi").textContent = "Un attimo…";
    S.classList.toggle("gua", !!riga);
    S.hidden = false;
    try {
      const [mie, sue, gg] = await Promise.all([D.registro(D.io()), D.registro(id), D.gocce()]);
      if (io !== giro) return false;
      G = gg;
      C = [window.zapOro.scCarte(mie, G), window.zapOro.scCarte(sue, G)];
      return true;
    } catch (e) {
      console.warn("jerks scambi", e);
      if (io === giro) $("scdi").textContent = "Non riesco a leggere le carte. Riprova tra poco.";
      return false;
    }
  };
  window.DRPSC = {
    nuovo: async (id, nome) => {
      riga = null;
      lato = 0;
      if (!(await apri(id, nome))) return;
      const ho = [0, 1, 2].map(k => C.map(L => L.some(x => tipoDi(x.a) === k))),
        ci = [0, 1, 2].filter(k => ho[k][0] || ho[k][1]);
      /* si parte da un tipo che hanno tutti e due */
      tipo = [0, 1, 2].find(k => ho[k][0] && ho[k][1]) ?? ci[0] ?? 0;
      $("sck").hidden = ci.length < 2;
      $("sck").innerHTML = ci.map(k => `<button type="button" data-t="${k}">${TIPI[k]}</button>`).join("");
      scelta();
    },
    /* uno scambio già proposto: x = la riga, mia = l'ho proposto io */
    guarda: async (x, nome, mia) => {
      riga = x;
      if (!(await apri(mia ? x.b : x.a, nome))) return;
      const [do_, pr] = mia ? [x.d, x.r] : [x.r, x.d];
      X = [new Set(do_), new Set(pr)];
      const [, , pari] = bilancia(),
        ha = (l, L) => L.every(a => C[l].some(c => c.a === a)),
        doppia = do_.some(a => C[1].some(c => c.a === a)) || pr.some(a => C[0].some(c => c.a === a)),
        buona = pari && ha(0, do_) && ha(1, pr) && !doppia;
      $("scdi").textContent = buona
        ? mia
          ? `Aspetta la risposta di ${n}. Ha tre giorni dalla proposta.`
          : "In pari. Le carte che dai le perdi davvero."
        : pari
          ? "Le carte sono cambiate: questo scambio non si può più fare."
          : "Le gocce o le carte sono cambiate: i due lati non pareggiano più.";
      if (mia) return tasti(["Ritira la proposta", "k", b => prova(b, () => D.via(x))]);
      let sicuro = false;
      tasti(
        ...(buona
          ? [
              [
                "Accetta",
                "",
                b => {
                  if (sicuro) return prova(b, () => D.accetta(x));
                  sicuro = true;
                  b.textContent = "Sicuro? Non si torna indietro";
                }
              ]
            ]
          : []),
        ["No, grazie", "k", b => prova(b, () => D.rifiuta(x))]
      );
    }
  };
})();
