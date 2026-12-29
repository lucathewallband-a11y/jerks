// Droppina, l'assistente di DROP CURIOSITY (Luca, 29 dic 2026): "si fa soltanto su drop curiosity e parla soltanto del gossip".
// Regola: su persone vere non inventa niente. Trova le clip di curiosity.json e ripete solo titolo e canale: il fatto lo racconta il video.
// Non si apre mai da sola. In DROP CURIOSITY il foglio sta sotto al video, mai sopra al player: lo vieta YouTube.
(() => {
  const X = window.DRPX,
    $ = i => document.getElementById(i),
    esc = X.esc,
    nz = t =>
      String(t || "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .replace(/[^a-z0-9$]+/g, " ")
        .trim(),
    uno = a => a[Math.floor(Math.random() * a.length)],
    mischia = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(x => x[1]);
  const FACCIA = window.DRPINA;

  /* ---------- cosa sa ---------- */
  /* [nome del tasto, come lo chiede la gente, cosa cercare nei titoli, frasi] */
  const TEMI = [
    [
      "Dissing",
      /diss|beef|\blit[ei]|litig|odia|nemic|contro|faid|frecciat|polemic|scazz/,
      /\bdiss|\bbeef|^(lui |lei )?contro (?!un)|: contro|\blui contro|\blei contro|\blite\b|litigat|polemic|duello|attacco|hater/,
      ["Prendi i popcorn.", "Qui volano gli stracci.", "Io non prendo le parti. Guardo."]
    ],
    [
      "Amori",
      /amor|innamorat|fidanzat|\bex\b|relazion|sposat|coppi|insieme a chi|sta con|cuore|crush|gelos/,
      /d amore|l amore con|e l amore|l amore non|cerca l amore|soldi o amore|innamorat|fidanzat|relazion|amante|ha amato|gelos|crush|la vita con|san valentino|ci prova|l amore per gaia/,
      ["Di cuore si parla sempre volentieri.", "Lo dicono loro, io ascolto e basta.", "Amore, più o meno."]
    ],
    [
      "Soldi",
      /sold[io]|ricc|guadagn|euro|pagat|lusso|cachet|quanto (vale|prende|costa)|collan/,
      /\bsoldi\b|\beuro\b|milion|guadagn|collana|ricchezza|scommess/,
      ["Parliamo di soldi, che nessuno lo fa.", "I conti in tasca, ma se li fanno da soli."]
    ],
    [
      "Prima della fama",
      /inizi|prima (di|della)|infanzia|da piccol|da bambin|gavetta|scuola|lavor/,
      /\binizi\b|ha iniziato|com e partito|call center|a scuola|da scuola|da piccolo|gavetta|origini|infanzia|prima di essere famoso|secondo lavoro|prima di bando/,
      ["Prima di tutto questo c'era altro.", "Nessuno nasce famoso."]
    ],
    ["Segreti", /segret|confess|verita|paur|vergogn|nascond/, /segret|obbligo o verita|tutta la verita|paura|vergogna|non sopporta|confidenze/, ["Resta tra noi. E YouTube.", "Orecchie aperte."]],
    ["Famiglia", /famigli|madre|mamma|padre|papa|genitor|figli|nonn|fratell|sorell/, /famiglia|mamma|\bpapa\b|genitor|nonne/, ["Quelli che li conoscono da prima.", "Si torna sempre a casa."]],
    ["Sanremo", /sanremo|festival|ariston/, /sanremo|festival|ariston/, ["Il Festival, visto da dietro.", "Sanremo è Sanremo, ma dietro le quinte è meglio."]]
  ];
  const AIUTO =
    /suicid|uccider(mi|e me)|ammazzar(mi|e me)|m ammazzo|mi ammazzo|mi uccido|farla finita|togliermi la vita|(voglio|vorrei) morire|non voglio (piu )?vivere|farmi (del )?male|autolesion|mi taglio/;
  const VUOTE = new Set(
    "della delle dello degli dalla sulla nella alla sono cosa come quando dove perche quale quali vero dimmi fammi raccontami vedere sapere qualcosa altro altri altre tutto tutti gossip curiosity droppina clip video storia storie fatti fatto parla parlami parlano dice dicono anche ancora voglio vorrei artista artisti cantante news novita questo questa quello quella loro chi con per che del dei gli una uno".split(
      " "
    )
  );
  let N = null;
  const clip = () => X.CU(),
    /* [clip, artisti, titolo pulito] */
    dati = () => {
      const C = clip();
      if (!N || N.C !== C) {
        N = C.map(c => ({ c, a: c.artista.split(/\s*(?:,|&| e )\s*/).map(nz).concat(nz(c.artista)), t: nz(c.titolo) }));
        N.C = C;
        N.nomi = new Map();
        C.forEach(c => c.artista.split(/\s*(?:,|&)\s*/).forEach(a => nz(a) && N.nomi.set(nz(a), a)));
      }
      return N;
    };
  const dist = (a, b) => {
    if (Math.abs(a.length - b.length) > 2) return 9;
    let p = [...Array(b.length + 1).keys()];
    for (let i = 1; i <= a.length; i++) {
      const c = [i];
      for (let j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      p = c;
    }
    return p[b.length];
  };
  /* gli artisti nominati nella domanda, anche scritti un po' male */
  const chi = n => {
    let r = " " + n + " ";
    const out = [],
      K = [...dati().nomi.keys()].sort((a, b) => b.length - a.length);
    K.forEach(k => {
      if (r.includes(" " + k + " ") && (k.length > 3 || n === k || k === "gue" || k === "lda" || k === "izi")) {
        out.push(k);
        r = r.replace(" " + k + " ", " | ");
      }
    });
    if (out.length) return out;
    const W = n.split(" ").filter(w => w && !VUOTE.has(w)),
      G = W.concat(W.slice(1).map((w, i) => W[i] + " " + w), W.slice(1).map((w, i) => W[i] + w));
    for (const g of G) {
      if (g.length < 5) continue;
      const k = K.find(k => k.length > 4 && k[0] === g[0] && Math.min(dist(k, g), dist(k.replace(/ /g, ""), g)) <= (k.length > 7 ? 2 : 1));
      if (k) return [k];
    }
    return [];
  };
  const visti = new Set();
  /* prima quelle non ancora mostrate, mai più di otto */
  const prendi = L => {
    const a = mischia(L),
      r = [...a.filter(x => !visti.has(x.c.id)), ...a.filter(x => visti.has(x.c.id))].slice(0, 8);
    r.forEach(x => visti.add(x.c.id));
    return r.map(x => x.c);
  };
  const di = k => dati().filter(x => x.a.includes(k) || (k.length > 3 && (" " + x.t + " ").includes(" " + k + " "))),
    tema = T => dati().filter(x => T[2].test(x.t));
  const attuale = () => {
    const id = $("zap").classList.contains("on") && window.zapCurId();
    return id ? clip().find(c => c.id === id) : null;
  };
  const BASE = () => {
    const c = attuale(),
      B = mischia(TEMI).map(T => [T[0], T[0]]);
    B.unshift(["Sorprendimi", "sorprendimi"]);
    if (c && di(nz(c.artista)).length > 1) B.unshift(["Altro su " + c.artista, c.artista]);
    return B;
  };
  /* I tasti dopo una risposta: solo quelli che portano a qualcosa */
  const dopo = (k, T) => {
    const B = [];
    if (k) {
      const L = di(k);
      TEMI.forEach(t => t !== T && L.some(x => t[2].test(x.t)) && B.push([t[0], dati().nomi.get(k) + " " + t[0]]));
      if (L.length > 8) B.unshift(["Ancora " + dati().nomi.get(k), dati().nomi.get(k)]);
    } else if (T) B.push(["Ancora " + T[0].toLowerCase(), T[0]]);
    return [...B, ...BASE()].filter((b, i, a) => a.findIndex(x => x[0] === b[0]) === i).slice(0, 7);
  };
  const rispondi = q => {
    const n = nz(q);
    if (AIUTO.test(n))
      return {
        t: "Se stai male davvero, non restare in silenzio. Telefono Azzurro risponde sempre al 19696, Telefono Amico allo 02 2327 2327. In pericolo chiama il 112. Parlane anche con qualcuno di cui ti fidi.",
        b: [
          ["Chiama 19696", () => (location.href = "tel:19696")],
          ["Chiama 112", () => (location.href = "tel:112")]
        ]
      };
    const A = chi(n),
      T = TEMI.find(t => t[1].test(n));
    if (/\bdroppino\b/.test(n)) return { t: "Droppino? Lui la musica, io i fatti. Lavoriamo bene perché non ci pestiamo i piedi.", b: BASE() };
    if (/chi sei|come ti chiami|sei (vera|un ?ai|una persona|un robot|umana)|cosa (fai|sai)/.test(n))
      return { t: "Droppina, un programma col cappuccio. So quello che gli artisti hanno detto davanti a una telecamera. Il resto sono voci, e le voci non le porto.", b: BASE() };
    if (A.length > 1) {
      const L = di(A[0]).filter(x => di(A[1]).includes(x)),
        [a, b] = A.map(k => dati().nomi.get(k));
      if (L.length) return { t: `${a} e ${b}. Ecco cosa c'è.`, v: prendi(L), b: dopo(A[0]) };
      return { t: `${a} e ${b} insieme non li ho. Uno alla volta sì.`, v: prendi([...prendi(di(A[0])).slice(0, 4), ...prendi(di(A[1])).slice(0, 4)].map(c => ({ c }))), b: [[a, a], [b, b], ...BASE()] };
    }
    if (A.length) {
      const k = A[0],
        a = dati().nomi.get(k),
        L = di(k),
        S = T && L.filter(x => T[2].test(x.t));
      if (S && S.length) return { t: `${a}. ${uno(T[3])}`, v: prendi(S), b: dopo(k, T) };
      if (T) return { t: `Su questo di ${a} non ho video, e io non invento. Però c'è altro.`, v: prendi(L), b: dopo(k) };
      return { t: uno([`${a}? Siediti.`, `${a}, ecco cosa ho.`, `Su ${a} qualcosa so.`]), v: prendi(L), b: dopo(k) };
    }
    if (T) return { t: uno(T[3]), v: prendi(tema(T)), b: dopo("", T) };
    /* una parola che sta nei titoli: Fedez, Jovanotti, Napoli... */
    const W = n.split(" ").filter(w => w.length > 3 && !VUOTE.has(w)),
      P = W.length ? dati().filter(x => W.some(w => (" " + x.t + " ").includes(" " + w + " "))) : [];
    if (P.length) return { t: uno(["Qualcosa l'ho trovato.", "Guarda qua."]), v: prendi(P), b: BASE() };
    if (/ascolt|canzon|musica|brano|album|concert|playlist|classific/.test(n)) return { t: "Per la musica c'è Droppino, lo trovi in Home. Io faccio i fatti.", b: BASE() };
    if (/sorprend|caso|qualcosa|gossip|racconta|noia|annoi|dimmi|novit|cosa c/.test(n)) return { t: uno(["Questa la sapevi?", "Pesco io.", "Fidati."]), v: prendi(dati()), b: BASE() };
    if (/^(ciao|ehi|hey|we|bella|yo|salve|buongiorno|buonasera)\b/.test(n)) return { t: "Ciao. Dimmi un nome e vediamo cosa ha combinato.", b: BASE() };
    if (/grazie|grande|brava|sei forte/.test(n)) return { t: "Lo so. Andiamo avanti?", b: BASE() };
    return { t: "Su questo non ho un video, e senza video non parlo. Prova con un artista.", b: BASE() };
  };

  /* ---------- il foglio ---------- */
  const foglio = document.createElement("div");
  foglio.className = "sheet";
  foglio.id = "dsheet";
  foglio.hidden = true;
  foglio.setAttribute("role", "dialog");
  foglio.setAttribute("aria-modal", "true");
  foglio.setAttribute("aria-label", "Droppina");
  foglio.innerHTML = `<div class="sbox dpbox"><div class="dph"><span class="dpf"><span class="dpt">${FACCIA}</span></span><b>Droppina</b><button type="button" class="dpoff" data-dpoff>Spegni</button><button type="button" class="sx" id="dpx" aria-label="Chiudi">×</button></div><p id="dpq" aria-live="polite"></p><div id="dpl"></div><div id="dpc"></div><form id="dpm"><input id="dpi" placeholder="Un nome, un fatto…" autocomplete="off" enterkeyhint="send" aria-label="Chiedi a Droppina"><button aria-label="Chiedi"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M5 12h13M12.500 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/></svg></button></form></div>`;
  document.body.appendChild(foglio);
  let mostrate = [],
    da = null;
  const nelDrop = () => $("zap").classList.contains("on");
  const chiudi = () => {
    if (foglio.hidden) return;
    foglio.hidden = true;
    if (document.body.classList.contains("cmon")) {
      document.body.classList.remove("cmon");
      X.piega();
    }
    if (da && da.isConnected) da.focus({ preventScroll: true });
  };
  const parla = r => {
    mostrate = r.v || [];
    $("dpq").textContent = r.t;
    $("dpq").classList.toggle("lu", r.t.length > 110);
    $("dpl").innerHTML = mostrate
      .map(
        (x, i) =>
          `<button type="button" class="cuc" data-dp="${i}"><span class="cui"><img loading="lazy" alt=""${x.v ? "" : ' class="z"'} src="https://i.ytimg.com/vi/${x.id}/${x.v ? "oardefault" : "hq2"}.jpg"></span><b>${esc(x.artista)}</b><small>${esc(x.titolo)}</small></button>`
      )
      .join("");
    $("dpc").replaceChildren(
      ...(r.b || []).map(([t, a]) => {
        const b = document.createElement("button");
        b.type = "button";
        b.textContent = t;
        b.addEventListener("click", () => (typeof a === "function" ? a() : parla(rispondi(a))));
        return b;
      })
    );
    $("dpl").scrollLeft = $("dpc").scrollLeft = 0;
  };
  const apri = e => {
    if (e) {
      e.stopPropagation();
      da = e.currentTarget;
    }
    const c = attuale();
    /* durante una clip mostra subito le altre dello stesso artista */
    const L = c ? di(nz(c.artista)).filter(x => x.c !== c) : [];
    parla({
      t: L.length ? `${c.artista}, sì. Ne vuoi ancora?` : uno(["Sono Droppina. Di chi vuoi sapere?", "Sono Droppina. Dimmi un nome."]),
      v: prendi(L),
      b: BASE()
    });
    foglio.hidden = false;
    if (nelDrop()) {
      document.body.classList.add("cmon");
      X.piega();
    }
    $("dpx").focus({ preventScroll: true });
  };
  window.DRPINAapri = apri;
  $("dpx").addEventListener("click", chiudi);
  foglio.addEventListener("click", e => {
    if (e.target === foglio) return chiudi();
    const b = e.target.closest("[data-dp]");
    if (!b) return;
    const i = +b.dataset.dp,
      x = mostrate[i];
    /* nel DROP parte subito quella scelta, poi le altre della risposta */
    const inDrop = nelDrop();
    da = null;
    chiudi();
    if (inDrop) X.cuDopo([x, ...mostrate.filter(y => y !== x)].map(y => y.id));
    else X.cuApri(clip().indexOf(x));
  });
  $("dpm").addEventListener("submit", e => {
    e.preventDefault();
    const t = $("dpi").value.trim();
    if (!t) return;
    $("dpi").value = "";
    if (matchMedia("(pointer:coarse)").matches) $("dpi").blur();
    parla(rispondi(t));
  });
  /* col foglio aperto Esc chiude solo lui e le frecce non cambiano video */
  addEventListener(
    "keydown",
    e => {
      if (foglio.hidden) return;
      if (e.key === "Escape") chiudi();
      if (e.key !== "Tab" && e.key !== "Enter") e.stopImmediatePropagation();
    },
    true
  );
  addEventListener("hashchange", chiudi);

  /* ---------- i suoi due tasti ---------- */
  const tasto = id => {
    const b = document.createElement("button");
    b.type = "button";
    b.id = id;
    b.setAttribute("aria-label", "Droppina, chiedi un fatto");
    b.innerHTML = `<span class="dpt">${FACCIA}</span>`;
    b.addEventListener("click", apri);
    return b;
  };
  document.querySelector(".dock").prepend(tasto("dpb"));
  const z = tasto("zdp");
  z.className = "zbtn";
  $("zap").insertBefore(z, $("zfav"));
  /* SPEGNI (Luca, 29 dic 2026: "bello visibile perché lei è ovunque, devi capire facilmente come spegnerla"): sotto a lei in DROP CURIOSITY, in cima alla pagina Curiosity e nel suo foglio. Resta spenta finché non la richiami da lì o da "Fatti" in Home. */
  const zx = document.createElement("button");
  zx.type = "button";
  zx.id = "zdpx";
  zx.className = "dpoff";
  zx.dataset.dpoff = "";
  zx.textContent = "Spegni";
  zx.setAttribute("aria-label", "Spegni Droppina");
  z.after(zx);
  const cima = document.createElement("button");
  cima.type = "button";
  cima.id = "dptop";
  cima.className = "dpoff";
  document.querySelector("#cup .mvtop").append(cima);
  const accesa = si => {
    document.body.classList.toggle("dpno", !si);
    si ? localStorage.removeItem("jerks-dpno") : localStorage.setItem("jerks-dpno", "1");
    cima.innerHTML = (si ? "Spegni" : "Accendi") + "<span> Droppina</span>";
    cima.setAttribute("aria-label", cima.textContent);
    cima.toggleAttribute("data-dpoff", si);
  };
  const saluta = () => {
    navigator.vibrate && navigator.vibrate([12, 40, 22]);
    chiudi();
    spegni();
    document.body.classList.add("dpciao");
    setTimeout(() => {
      document.body.classList.remove("dpciao");
      accesa(false);
    }, 420);
  };
  document.addEventListener("click", e => {
    if (e.target.closest("[data-dpoff]")) {
      e.stopPropagation();
      saluta();
    } else if (e.target.closest("#dptop")) {
      accesa(true);
      apri();
    }
  });
  accesa(!localStorage.getItem("jerks-dpno"));
  window.DRPINAprova = rispondi;

  /* ---------- l'entrata: la scena di liquido di Droppino, che qui allaga lo schermo e si apre su DROP CURIOSITY ---------- */
  const OCCHI = { "": FACCIA.match(/ d="([^"]+)"/)[1], felice: "M-24 7Q-16-14 1-14Q18-14 24 7Q12-2 0-2Q-13-2-24 7z" };
  let scena = null;
  window.DRPINAentra = vai => {
    if (scena) return;
    accesa(true);
    navigator.vibrate && navigator.vibrate(8);
    const arriva = () => {
      vai();
      gocce();
    };
    if (!window.DRPL || !DRPL.TUFFO || matchMedia("(prefers-reduced-motion:reduce)").matches) return arriva();
    const o = document.createElement("div"),
      T = [],
      fra = (s, f) => T.push(setTimeout(f, s * 1e3));
    let ferma = null,
      andata = false,
      chiusa = false;
    scena = o;
    o.id = "dpsc";
    o.setAttribute("aria-hidden", "true");
    const passa = () => {
      if (andata) return;
      andata = true;
      arriva();
    };
    const via = () => {
      if (chiusa) return;
      chiusa = true;
      T.forEach(clearTimeout);
      passa();
      ferma && ferma();
      o.remove();
      scena = null;
    };
    document.body.appendChild(o);
    o.addEventListener("click", via);
    /* se il telefono non ce la fa o ci mette troppo, si entra e basta */
    const tardi = setTimeout(via, 1200);
    DRPL.avvia(o, "goccia/droppina.webp?v=1", "DROPPINA", OCCHI, false, true).then(
      f => {
        clearTimeout(tardi);
        if (chiusa) return f && f();
        if (!f) return via();
        ferma = f;
        o.classList.add("via");
        const v = k => navigator.vibrate && navigator.vibrate(k);
        fra(0.47, () => v([22, 40, 12]));
        fra(2.08, () => v(14));
        fra(3.7, () => v([10, 30, 30]));
        fra(DRPL.VARCO, passa);
        fra(DRPL.FINE, via);
      },
      () => {
        clearTimeout(tardi);
        via();
      }
    );
  };

  /* ---------- le sue gocce: cadono sul tasto vero, uno alla volta, e se ne vanno quando lo fai (Luca, 29 dic 2026: "attiva l'audio, scorri, prova a droppare"). Mai sopra al player. In DROP CURIOSITY non si droppa: l'ultima porta nel DROP e cade sul tasto Droppa. ---------- */
  const GO = '<svg viewBox="4 1 16 22" aria-hidden="true"><path d="M12 1.8c3.6 4.6 7.4 8.6 7.4 13a7.4 7.4 0 0 1-14.8 0c0-4.4 3.8-8.4 7.4-13z"/></svg>';
  let gT = 0,
    gE = null,
    gP = "";
  const spegni = () => {
    clearInterval(gT);
    gE && gE.remove();
    gE = null;
    gP = "";
    $("zap").classList.remove("cong");
  };
  /* [scritta, su quale tasto, cosa fa toccando la scritta] */
  const PASSI = {
    audio: ["", "unm"],
    scorri: ["Scorri", "dropb", () => $("feed").scrollBy({ top: $("feed").clientHeight, behavior: "smooth" })],
    drop: ["Prova a droppare", "dropb", () => (location.hash = "#drop")],
    droppa: ["", "zdr"]
  };
  const metti = k => {
    const [t, i, f] = PASSI[k],
      r = $(i).getBoundingClientRect();
    if (gP !== k) {
      gE && gE.remove();
      gP = k;
      gE = document.createElement("div");
      gE.className = "dpg " + k;
      gE.innerHTML = `<i class="dpg-o"></i><i class="dpg-c">${GO}</i>${t ? `<button type="button">${GO}${t}</button>` : ""}`;
      f &&
        gE.lastElementChild.addEventListener("click", e => {
          e.stopPropagation();
          f();
        });
      $("zap").appendChild(gE);
    }
    gE.hidden = !r.width;
    gE.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`;
  };
  const gocce = () => {
    spegni();
    $("zap").classList.add("cong");
    let da = null,
      scorso = false,
      sentito = false,
      n = 0;
    gT = setInterval(() => {
      const h = location.hash;
      if (h === "#drop" && gP && (gP === "drop" || gP === "droppa")) {
        if ($("zdr").classList.contains("on") || ++n > 60) return spegni();
        return metti("droppa");
      }
      if (h !== "#curiosity") return !scena && spegni();
      if (scena || document.body.classList.contains("cmon")) return gE && ((gP = ""), gE.remove());
      const id = window.zapCurId();
      if (id && !da) da = id;
      if (da && id && id !== da) scorso = true;
      if ($("unm").hidden) sentito = true;
      metti(!sentito ? "audio" : !scorso ? "scorri" : "drop");
    }, 250);
  };
  /* dentro a un DROP il tasto verde passa al prossimo: con la goccia sopra porta nel DROP */
  $("dropb").addEventListener(
    "click",
    e => {
      if (gP !== "drop") return;
      e.preventDefault();
      e.stopImmediatePropagation();
      location.hash = "#drop";
    },
    true
  );
})();
