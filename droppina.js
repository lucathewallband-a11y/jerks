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
      ["Popcorn.", "Non mi schiero.", "Oh, sì."]
    ],
    [
      "Amori",
      /amor|innamorat|fidanzat|\bex\b|relazion|sposat|coppi|insieme a chi|sta con|cuore|crush|gelos/,
      /d amore|l amore con|e l amore|l amore non|cerca l amore|soldi o amore|innamorat|fidanzat|relazion|amante|ha amato|gelos|crush|la vita con|san valentino|ci prova|l amore per gaia/,
      ["Ahia.", "Lo dicono loro."]
    ],
    [
      "Soldi",
      /sold[io]|ricc|guadagn|euro|pagat|lusso|cachet|quanto (vale|prende|costa)|collan/,
      /\bsoldi\b|\beuro\b|milion|guadagn|collana|ricchezza|scommess/,
      ["Quanto?", "Conti loro."]
    ],
    [
      "Prima della fama",
      /inizi|prima (di|della)|infanzia|da piccol|da bambin|gavetta|scuola|lavor/,
      /\binizi\b|ha iniziato|com e partito|call center|a scuola|da scuola|da piccolo|gavetta|origini|infanzia|prima di essere famoso|secondo lavoro|prima di bando/,
      ["Nessuno nasce famoso."]
    ],
    ["Segreti", /segret|confess|verita|paur|vergogn|nascond/, /segret|obbligo o verita|tutta la verita|paura|vergogna|non sopporta|confidenze/, ["Shh.", "Resta tra noi."]],
    ["Famiglia", /famigli|madre|mamma|padre|papa|genitor|figli|nonn|fratell|sorell/, /famiglia|mamma|\bpapa\b|genitor|nonne/, ["A casa."]],
    ["Sanremo", /sanremo|festival|ariston/, /sanremo|festival|ariston/, ["Dietro le quinte."]]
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
    /* LEI PARLA POCO (Luca, 31 dic 2026: "la facciamo parlare un pochino di meno, dobbiamo dare 2 caratteri diversi"): da una a quattro parole, il resto lo dice con la faccia (u, vedi umore). Non spiega niente: l'app e la musica le spiega quello verde. */
    if (/\bcart[ae]\b|droppar|\bdroppa\b|puntat|fusion|come (si fa|funziona)|a cosa serve|spiega/.test(n)) return { t: "Lo spiega lui.", u: "noia", b: [LUI(/cart|fusion|puntat/.test(n) ? "carte" : /dropp/.test(n) ? "droppa" : ""), ...BASE()] };
    if (/\bdroppino\b|quello verde/.test(n)) return { t: "Lui parla. Io guardo.", u: "storto", b: BASE() };
    if (/chi sei|come ti chiami|sei (vera|un ?ai|una persona|un robot|umana)|cosa (fai|sai)/.test(n)) return { t: "Un programma col cappuccio.", b: BASE() };
    if (/(cosa|chi|che) (cosa )?ti (piace|fa impazzire)|tuo preferit|tuoi (gusti|preferit)|chi (ascolti|odi)|non ti piace/.test(n)) return { t: "Non si dice.", u: "felice", b: BASE() };
    if (A.length > 1) {
      const L = di(A[0]).filter(x => di(A[1]).includes(x)),
        [a, b] = A.map(k => dati().nomi.get(k));
      if (L.length) return { t: "Eccoli.", v: prendi(L), b: dopo(A[0]) };
      return { t: "Insieme no.", u: "storto", v: prendi([...prendi(di(A[0])).slice(0, 4), ...prendi(di(A[1])).slice(0, 4)].map(c => ({ c }))), b: [[a, a], [b, b], ...BASE()] };
    }
    if (A.length) {
      const k = A[0],
        a = dati().nomi.get(k),
        L = di(k),
        S = T && L.filter(x => T[2].test(x.t)),
        /* i suoi gusti si vedono solo dalla faccia, mai a parole */
        u = SUOI.test(a) ? "felice" : NO.includes(a) ? "no" : "";
      if (S && S.length) return { t: uno(T[3]), u, v: prendi(S), b: dopo(k, T) };
      if (T) return { t: "Questo no. Altro sì.", u: "storto", v: prendi(L), b: dopo(k) };
      return { t: u === "no" ? "Mh." : u ? "Siediti." : uno([a + ".", "Siediti.", "Tieni."]), u, v: prendi(L), b: dopo(k) };
    }
    if (T) return { t: uno(T[3]), v: prendi(tema(T)), b: dopo("", T) };
    if (/\b(ascolt[oai]\w*|canzon\w*|musica|playlist|classific\w*)\b/.test(n)) return { t: "Musica? Lui.", u: "noia", b: [LUI(null), ...BASE()] };
    if (/^(grazie|grande|brava|sei forte)\b/.test(n)) return { t: "Lo so.", u: "felice", b: BASE() };
    /* una parola che sta nei titoli: Fedez, Jovanotti, Napoli... */
    const W = n.split(" ").filter(w => w.length > 3 && !VUOTE.has(w)),
      P = W.length ? dati().filter(x => W.some(w => (" " + x.t + " ").includes(" " + w + " "))) : [];
    if (P.length) return { t: uno(["Guarda.", "Trovato."]), v: prendi(P), b: BASE() };
    if (/sorprend|caso|qualcosa|gossip|racconta|noia|annoi|dimmi|novit|cosa c/.test(n)) return { t: uno(["Questa.", "Fidati.", "Tieni."]), v: prendi(dati()), b: BASE() };
    if (/^(ciao|ehi|hey|we|bella|yo|salve|buongiorno|buonasera)\b/.test(n)) return { t: "Ciao. Chi?", b: BASE() };
    return { t: "Senza video non parlo.", u: "storto", b: BASE() };
  };
  /* da chi spiega: il suo giro guidato (DRPGIRO, goccia.js) se c'è, altrimenti in Home, dove sta lui */
  const LUI = passo => [
    "Vai da lui",
    () => {
      da = null;
      chiudi();
      if (passo !== null && window.DRPGIRO) return window.DRPGIRO(passo);
      location.hash = "";
      setTimeout(() => $("masc").scrollIntoView({ block: "center" }), 350);
    }
  ];

  /* ---------- il foglio ---------- */
  const foglio = document.createElement("div");
  foglio.className = "sheet";
  foglio.id = "dsheet";
  foglio.hidden = true;
  foglio.setAttribute("role", "dialog");
  foglio.setAttribute("aria-modal", "true");
  foglio.setAttribute("aria-label", "Assistente dei fatti");
  foglio.innerHTML = `<div class="sbox dpbox"><div class="dph"><span class="dpf"><span class="dpt">${FACCIA}</span></span><b></b><button type="button" class="dpoff" data-dpoff>Spegni</button><button type="button" class="sx" id="dpx" aria-label="Chiudi">×</button></div><p id="dpq" aria-live="polite"></p><div id="dpl"></div><div id="dpc"></div><form id="dpm"><input id="dpi" placeholder="Un nome, un fatto…" autocomplete="off" enterkeyhint="send" aria-label="Chiedi un fatto"><button aria-label="Chiedi"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M5 12h13M12.500 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/></svg></button></form></div>`;
  document.body.appendChild(foglio);
  const viso = foglio.querySelector(".dpf");
  let pun = 0,
    mostrate = [],
    da = null;
  /* ---------- la faccia ---------- */
  const mezzi = "M-27 0Q0-5 27 3Q22 21 0 21Q-23 20-27 0z",
    giu = "M-26 6Q0 17 26 6Q0 24-26 6z",
    tondi = "M0-23C16-23 25-12 25 0C25 13 15 23 0 23C-15 23-25 13-25 0C-25-12-16-23 0-23z",
    UM = {
      noia: [mezzi, mezzi],
      no: [mezzi, mezzi],
      storto: [mezzi, tondi],
      dorme: [giu, giu],
      oh: [tondi, tondi],
      felice: ["M-24 7Q-16-14 1-14Q18-14 24 7Q12-2 0-2Q-13-2-24 7z", "M-24 7Q-16-14 1-14Q18-14 24 7Q12-2 0-2Q-13-2-24 7z"]
    },
    faccia = FACCIA.match(/ d="([^"]+)"/)[1];
  const umore = (e, u, ms) => {
    if (!e) return;
    clearTimeout(e.umT);
    e.dataset.um = "";
    void e.offsetWidth;
    e.dataset.um = u || "";
    e.querySelectorAll("path").forEach((p, i) => p.setAttribute("d", u ? UM[u][i] : faccia));
    if (ms) e.umT = setTimeout(umore, ms, e, "");
  };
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
    pun = 0;
    umore(viso, r.u);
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
    /* gocce lucide come quelle dell'altro assistente (goccia.js), col suo giallo. Se manca il carattere restano i tasti semplici */
    if (window.DRPTASTO && document.fonts)
      document.fonts
        .load("800 20px Archivo")
        .then(() => [...$("dpc").children].forEach((b, i) => b.classList.contains("lucido") || DRPTASTO(b, i, "#ffc21a")))
        .catch(() => {});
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
      t: L.length ? "Ancora?" : uno(["Chi?", "Dimmi."]),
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
  /* se la tocchi: sgrana gli occhi, ti guarda storto, si nasconde nel cappuccio. Al quarto se ne va lei. Muta */
  viso.addEventListener("click", () => {
    pun++;
    navigator.vibrate && navigator.vibrate(8);
    if (pun > 3) return chiudi();
    if (pun === 3) {
      umore(viso, "storto");
      viso.dataset.um = "via";
      const n = (viso.umT = setTimeout(() => {
        if (viso.umT === n) ((pun = 0), umore(viso, "storto", 1600));
      }, 3200));
    } else umore(viso, pun === 1 ? "oh" : "storto", pun === 1 ? 700 : 1800);
  });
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
    b.setAttribute("aria-label", "Chiedi un fatto");
    b.innerHTML = `<span class="dpt">${FACCIA}</span>`;
    b.addEventListener("click", apri);
    return b;
  };
  const pb = tasto("dpb");
  document.querySelector(".dock").prepend(pb);
  const z = tasto("zdp");
  z.className = "zbtn";
  $("zap").insertBefore(z, $("zfav"));
  /* se nessuno tocca niente si addormenta. Al primo tocco sobbalza */
  let sonno = false,
    sonT = 0;
  const sveglia = () => {
    if (sonno) {
      sonno = false;
      [z, pb, viso].forEach(e => umore(e, "oh", 650));
    }
    clearTimeout(sonT);
    sonT = setTimeout(() => {
      if (document.hidden || !location.hash.startsWith("#curiosity") || document.body.classList.contains("dpno") || (!foglio.hidden && $("dpq").classList.contains("lu"))) return;
      sonno = true;
      [z, pb, viso].forEach(e => umore(e, "dorme"));
    }, window.DRPINAsonno || 45e3);
  };
  ["pointerdown", "touchstart", "wheel", "keydown", "hashchange"].forEach(k => addEventListener(k, sveglia, { passive: true, capture: true }));
  sveglia();
  /* droppi una clip: è contenta, un attimo */
  $("zdr").addEventListener("click", () => setTimeout(() => location.hash === "#curiosity" && $("zdr").classList.contains("on") && umore(z, "felice", 1900), 60));
  /* SPEGNI (Luca, 29 dic 2026: "bello visibile perché lei è ovunque, devi capire facilmente come spegnerla"): sotto a lei in DROP CURIOSITY, in cima alla pagina Curiosity e nel suo foglio. Resta spenta finché non la richiami da lì o da "Fatti" in Home. */
  const zx = document.createElement("button");
  zx.type = "button";
  zx.id = "zdpx";
  zx.className = "dpoff";
  zx.dataset.dpoff = "";
  zx.textContent = "Spegni";
  zx.setAttribute("aria-label", "Spegni l'assistente");
  z.after(zx);
  const cima = document.createElement("button");
  cima.type = "button";
  cima.id = "dptop";
  cima.className = "dpoff";
  document.querySelector("#cup .mvtop").append(cima);
  const accesa = si => {
    document.body.classList.toggle("dpno", !si);
    si ? localStorage.removeItem("jerks-dpno") : localStorage.setItem("jerks-dpno", "1");
    cima.textContent = si ? "Spegni" : "Accendi";
    cima.setAttribute("aria-label", cima.textContent + " l'assistente");
    cima.toggleAttribute("data-dpoff", si);
  };
  const saluta = () => {
    navigator.vibrate && navigator.vibrate([12, 40, 22]);
    chiudi();
    spegni();
    clearTimeout(dT);
    togliDi();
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
    DRPL.avvia(o, "goccia/droppina.webp?v=1", "", OCCHI, false, true).then(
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

  /* ---------- le sue gocce: cadono sul tasto vero, uno alla volta, e se ne vanno quando lo fai (Luca, 29 dic 2026: "attiva l'audio, scorri, prova a droppare"). Mai sopra al player. L'ultima cade sul tasto Droppa, che qui serve per le carte Curiosity. ---------- */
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
      if (h !== "#curiosity") return !scena && spegni();
      if (scena || document.body.classList.contains("cmon")) return gE && ((gP = ""), gE.remove());
      const id = window.zapCurId();
      if (id && !da) da = id;
      if (da && id && id !== da) scorso = true;
      if ($("unm").hidden) sentito = true;
      if (sentito && scorso && ($("zdr").classList.contains("on") || ++n > 60)) return spegni();
      metti(!sentito ? "audio" : !scorso ? "scorri" : "droppa");
    }, 250);
  };

  /* ---------- il suo carattere (Luca, 30 dic 2026: "una pazza", "ha un'anima sua", "tende a punirti"). Dispetti brevi, mai insulti, e non toglie mai niente. Spenta lei, spento tutto.
     1. Scorri troppo veloce: uno schizzo giallo in faccia, KEEP CALM!, e torni dov'eri. Il player intanto è fermo e nascosto (zapCalma in app.js). Se insisti cresce (Luca, 1 gen 2027: "ci vuole un keep calm molto più forte"): al secondo ti viene in faccia e ti riporta alla clip da cui eri partito a correre, al terzo BASTA! in nero e il nastro.
     2. Ogni tanto cambia lei la clip. Di rado, solo se il video si vede e la persona ha toccato l'app da poco: niente visualizzazioni a vuoto. Un tocco e torni a quella di prima. ---------- */
  const C = window.zapCalma,
    fermo = matchMedia("(prefers-reduced-motion:reduce)"),
    qui = () => location.hash === "#curiosity" && !document.hidden && !scena && !document.body.classList.contains("dpno"),
    occupato = corre => document.body.classList.contains("cmon") || !!document.querySelector((corre ? "" : "#drp, ") + ".sheet:not([hidden])") || !$("oro").hidden;
  /* [quante clip, in quanto tempo]: la corsa a raffica e quella più lenta ma senza guardare niente. Dopo il primo KEEP CALM! (per cinque minuti) ha meno pazienza. Nessuna pausa tra uno e l'altro: prima per 40 secondi si poteva correre quanto si voleva */
  const VELOCE = [
    [
      [5, 5000],
      [9, 14000]
    ],
    [
      [4, 4500],
      [6, 11000]
    ]
  ];
  let giri = [],
    keepE = null;
  /* un segreto è appena successo: chi raccoglie i segreti trovati ascolta questo evento */
  const nuovo = nome => !!window.DRPUOVA && window.DRPUOVA.da(nome);
  const uovo = nome => dispatchEvent(new CustomEvent("drp-uovo", { detail: nome }));
  /* muta = solo la macchia, senza scritta e senza lei, e sotto si passa alla clip dopo */
  /* foto = la tempesta: le copertine si appiccicano sul giallo una sopra l'altra, e lei in mezzo che gode */
  /* liv = 1 il primo, 2 in faccia e si torna a "da", 3 BASTA! e si chiude */
  const keep = (muta, foto, no, liv = 1, da) => {
    const o = document.createElement("div"),
      c = document.createElement("canvas"),
      g = c.getContext("2d"),
      W = innerWidth,
      H = innerHeight,
      D = Math.min(2, devicePixelRatio || 1),
      R = Math.hypot(W, H),
      piano = fermo.matches,
      T0 = performance.now(),
      TIENI = foto ? 2.7 : no ? 1.9 : muta ? 1.1 : [2, 3.3, 2.6][liv - 1],
      chiude = liv > 2,
      poi = muta ? C.dove() + 1 : liv === 2 ? da : undefined;
    let raf = 0;
    keepE = o;
    o.id = "dpkeep";
    muta ? o.setAttribute("aria-hidden", "true") : o.setAttribute("role", "status");
    /* lei nell'angolo che ti guarda male (Luca, 30 dic 2026): solo qui gli occhi sono storti, una palpebra più giù dell'altra. Buffa, non cattiva */ if (!muta) o.innerHTML = `<b>${chiude ? "BASTA!" : (liv > 1 ? "<small>HO DETTO</small>" : "") + "KEEP<br>CALM!"}</b><span class="dpm" aria-hidden="true"><img src="goccia/droppina.webp?v=1" alt=""><svg viewBox="0 0 460 552"><g class="m1"><path d="M-27 0Q0-5 27 3Q22 21 0 21Q-23 20-27 0z"/></g><g class="m2"><path d="M26-17Q3-17-24-6Q-25 22 1 23Q27 21 26-17z"/></g></svg></span>`;
    if (liv > 1) o.classList.add("forte", "l" + liv);
    if (foto) {
      o.classList.add("tem");
      /* sparse a griglia storta, così riempiono lo schermo e nessuna sta sola in un angolo */
      const nx = W > H ? 5 : 3,
        ny = W > H ? 3 : 6,
        l = Math.max(W / nx, ((H / ny) * 16) / 9) * 1.22,
        P = Array.from({ length: nx * ny }, (_, i) => i).sort(() => Math.random() - 0.5);
      o.innerHTML =
        P.map((p, i) => {
          const x = ((p % nx) + 0.5 + (Math.random() - 0.5) * 0.4) / nx,
            y = (Math.floor(p / nx) + 0.5 + (Math.random() - 0.5) * 0.4) / ny;
          return `<img class="fo" alt="" src="${foto[i % foto.length].src}" style="left:${(x * 100).toFixed(1)}%;top:${(y * 100).toFixed(1)}%;width:${l.toFixed(0)}px;--g:${((Math.random() - 0.5) * 34).toFixed(0)}deg;animation-delay:${(0.62 + (i / P.length) ** 0.7 * 1.25).toFixed(2)}s">`;
        }).join("") + `<span class="lei">${FACCIA}</span>`;
      o.querySelector(".lei svg").innerHTML = `<g transform="translate(187 280)"><path d="${OCCHI.felice}"/></g><g transform="translate(273 280)"><path d="${OCCHI.felice}"/></g>`;
    }
    /* lei che fa di no con la testa, e basta */
    if (no) o.innerHTML = `<span class="lei no">${FACCIA.replace(/<svg[\s\S]*<\/svg>/, `<svg viewBox="0 0 460 552"><g transform="translate(187 280)"><path d="M-27 0Q0-5 27 3Q22 21 0 21Q-23 20-27 0z"/></g><g transform="translate(273 280)"><path d="M26-3Q0-7-26 1Q-22 21 0 21Q24 20 26-3z"/></g></svg>`)}</span>`;
    o.prepend(c);
    c.width = W * D;
    c.height = H * D;
    g.scale(D, D);
    g.fillStyle = chiude ? "#0c0c0d" : "#ffc21a";
    document.body.appendChild(o);
    const via = () => {
      if (keepE !== o) return;
      keepE = null;
      cancelAnimationFrame(raf);
      removeEventListener("hashchange", via);
      o.remove();
      /* era il terzo in cinque minuti: niente clip, si chiude (nastro.js) */ if (chiude) window.DRPNAS.route();
      if (liv === 2) suo = poi !== C.dove();
      C.fine(poi);
      if (liv === 2) suo = false;
    };
    addEventListener("hashchange", via);
    if (piano) {
      o.classList.add("piano");
      C.sposta(poi ?? C.dove());
      setTimeout(via, liv === 2 ? 3000 : 1900);
      return;
    }
    /* bracci storti con la punta tonda e gocce staccate, diversi ogni volta */
    const k = () => Math.random(),
      B = Array.from({ length: 15 }, (_, i) => ({ a: ((i + k() * 0.7) / 15) * 6.283, l: 0.34 + k() * 0.4, w: 0.028 + k() * 0.035, s: 0.6 + k() * 0.7 })),
      S = Array.from({ length: 16 }, () => ({ a: k() * 6.283, l: 0.45 + k() * 0.55, r: 0.008 + k() * 0.024 })),
      F = Array.from({ length: 4 }, (_, i) => [k() * 6.283, (i + 1.3) * (1.1 + k() * 0.5)]),
      out = x => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3),
      cx = W / 2,
      cy = H * 0.46,
      tondo = (x, y, r) => {
        g.beginPath();
        g.arc(x, y, Math.max(0, r), 0, 6.2832);
        g.fill();
      };
    setTimeout(() => navigator.vibrate && navigator.vibrate(liv > 1 ? [70, 40, 70, 40, 160] : [35, 30, 15]), 230);
    const frame = () => {
      const t = (performance.now() - T0) / 1e3;
      if (t > TIENI + 0.6) return via();
      raf = requestAnimationFrame(frame);
      g.clearRect(0, 0, W, H);
      if (t < 0.24) {
        /* ti arriva addosso */
        const q = t / 0.24;
        return tondo(cx, cy + (1 - q) * H * 0.16, R * (0.012 + 0.16 * q * q * q));
      }
      if (t < TIENI) {
        const q = out((t - 0.24) / 0.2),
          p = out((t - 0.5) / 0.32),
          r = R * (0.16 + 0.1 * q + 0.42 * p);
        if (p >= 1) {
          /* lo scorrimento resta inchiodato, anche se il dito aveva già lanciato la pagina */
          C.sposta(poi ?? C.dove());
          return g.fillRect(0, 0, W, H);
        }
        tondo(cx, cy, r);
        B.forEach(b => {
          const L = r + R * b.l * 0.42 * q,
            w = R * b.w * (1 - 0.3 * q),
            x = Math.cos(b.a),
            y = Math.sin(b.a),
            m = r * 0.9,
            e = w * 2.6;
          g.beginPath();
          g.moveTo(cx + x * m - y * e, cy + y * m + x * e);
          g.quadraticCurveTo(cx + x * (r + w) - y * w * 0.5, cy + y * (r + w) + x * w * 0.5, cx + x * L - y * w * 0.5, cy + y * L + x * w * 0.5);
          g.lineTo(cx + x * L + y * w * 0.5, cy + y * L - x * w * 0.5);
          g.quadraticCurveTo(cx + x * (r + w) + y * w * 0.5, cy + y * (r + w) - x * w * 0.5, cx + x * m + y * e, cy + y * m - x * e);
          g.fill();
          tondo(cx + x * L, cy + y * L, w * b.s);
        });
        S.forEach(b => tondo(cx + Math.cos(b.a) * R * (0.12 + b.l * 0.6 * q), cy + Math.sin(b.a) * R * (0.12 + b.l * 0.6 * q), R * b.r * q));
        return;
      }
      C.sposta(poi ?? C.dove());
      /* cola via: il bordo di sopra scende a gocce */
      const q = (t - TIENI) / 0.6,
        giu = q * q * (H * 1.5),
        y = x => giu - H * 0.3 + F.reduce((n, [f, w]) => n + Math.sin((x / W) * 3.1 * w + f), 0) * H * 0.05 * Math.min(1, q * 2.5);
      g.beginPath();
      g.moveTo(0, H);
      for (let x = 0; x <= W + 8; x += 8) g.lineTo(x, y(x));
      g.lineTo(W, H);
      g.fill();
      o.style.setProperty("--giu", Math.max(0, giu - H * 0.2) + "px");
    };
    raf = requestAnimationFrame(frame);
  };
  /* la chiama app.js a ogni clip nuova. true = ferma tutto, arriva lo schizzo */
  window.DRPINAscorri = () => {
    togliDi();
    clearTimeout(dT);
    if (!qui() || keepE) return false;
    const n = performance.now();
    if (suo) {
      suo = false;
      return false;
    }
    giri = [...giri.filter(x => n - x[0] < 14e3), [n, C.dove()]];
    const gia = window.DRPNAS.quanti(),
      corsa = VELOCE[Math.min(1, gia)].find(([q, t]) => giri.length >= q && n - giri[giri.length - q][0] < t);
    /* anche chi droppa e scorre via: la goccia di "Droppata" non lo copre */
    if (corsa && !occupato(1)) {
      const da = giri[giri.length - corsa[0]][1];
      giri = [];
      const chiude = window.DRPNAS.segna();
      $("drp")?.remove();
      /* al ritorno la clip la sceglie lei: non conta come uno scorrimento */ keep(false, null, false, chiude ? 3 : gia ? 2 : 1, da);
      uovo("calma");
      return true;
    }
    forse();
    return false;
  };

  let dT = 0,
    dE = null,
    suo = false,
    quanti = 0,
    ultimo = performance.now(),
    toccato = performance.now();
  ["pointerdown", "touchstart", "wheel", "keydown"].forEach(k => addEventListener(k, () => (toccato = performance.now()), { passive: true, capture: true }));
  const togliDi = () => {
    dE && dE.remove();
    dE = null;
    $("zap").classList.remove("dpdi");
  };
  const cambia = () => {
    const n = performance.now();
    if (!qui() || occupato() || keepE || gP || fermo.matches || n - toccato > 45e3 || !C.va() || $("zdr").classList.contains("on")) return;
    const da = C.dove();
    quanti++;
    ultimo = n;
    navigator.vibrate && navigator.vibrate([10, 40, 10, 40, 25]);
    document.body.classList.add("dpride");
    setTimeout(() => {
      document.body.classList.remove("dpride");
      if (!qui() || occupato() || C.dove() !== da) return;
      suo = true;
      C.vaiA(da + 1);
      setTimeout(() => {
        suo = false;
        if (!qui() || C.dove() !== da + 1) return;
        const r = $("dropb").getBoundingClientRect(),
          b = document.createElement("button");
        togliDi();
        dE = b;
        b.type = "button";
        b.id = "dpdi";
        b.innerHTML = GO + "Indietro?";
        /* sul computer il tasto DROP sta nella barra di lato: lì la scritta va in basso a destra */
        b.style.cssText = r.left > innerWidth / 3 ? `right:${Math.max(8, innerWidth - r.right)}px;bottom:${innerHeight - r.top + 6}px` : "right:12px;bottom:12px";
        b.addEventListener("click", e => {
          e.stopPropagation();
          togliDi();
          suo = true;
          C.vaiA(da);
        });
        $("zap").appendChild(b);
        $("zap").classList.add("dpdi");
        setTimeout(() => dE === b && togliDi(), 7000);
      }, 900);
    }, 800);
  };
  /* al massimo quattro volte per visita, mai due di fila in meno di un minuto e mezzo */
  const forse = () => {
    if (quanti > 3 || performance.now() - ultimo < 75e3 || Math.random() > 0.35) return;
    dT = setTimeout(cambia, 8000 + Math.random() * 7000);
  };
  addEventListener("hashchange", () => {
    clearTimeout(dT);
    togliDi();
    giri = [];
  });
  window.DRPINAdispetto = cambia;

  /* ---------- DROP PUNK (Luca, 30 dic 2026): ogni tanto passa anche di qui, e ha i suoi gusti. Sui suoi preferiti impazzisce: entra nel tasto Droppa e scuote la testa. Sugli altri, di rado, una macchia gialla o un salto alla clip dopo.
     NESSUNA scritta e nessuna spiegazione, da nessuna parte: "sembra una cosa randomica, non si dice perché". Niente che possa offendere chi sta nel video. Per rivederla si torna su, e quella non la tocca più. ---------- */
  const SUOI = /(^|[^a-z0-9])(la sad|the[øo]|plant|fiks|naska|bnkr44|villabanks|articolo 31|dari)(?![a-z0-9])/i,
    piace = v => SUOI.test(v[2] + " " + v[1]),
    puo = () => $("zap").classList.contains("on") && !document.hidden && !scena && !document.body.matches(".dpno, .dgiro") && !keepE,
    inPunk = () => location.hash === "#punk" && puo() && !fermo.matches,
    /* piaciuto, droppato, o già pieno di altro: quello non si tocca */
    suoi = () => $("zdr").classList.contains("on") || $("zfav").classList.contains("on") || $("zfav").getAttribute("aria-pressed") === "true",
    tutto = () => {
      const t = $("ztip").querySelector(".on");
      return !t || !t.dataset.t;
    },
    fatte = new Set();
  let pT = 0,
    pE = null,
    nPunk = 0,
    uPunk = performance.now() - 40e3,
    uGioia = -1e9;
  const gioia = () => {
    if (!inPunk() || occupato() || pE) return;
    const b = $("zdr"),
      r = b.getBoundingClientRect();
    if (!r.width) return;
    uGioia = performance.now();
    fatte.add(C.chi()[0]);
    const o = document.createElement("div");
    pE = o;
    o.id = "dpgio";
    o.setAttribute("aria-hidden", "true");
    o.innerHTML = `<span class="dpt">${FACCIA}</span>`;
    o.querySelector("svg").innerHTML = `<g transform="translate(187 280)"><path d="${OCCHI.felice}"/></g><g transform="translate(273 280)"><path d="${OCCHI.felice}"/></g>`;
    o.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`;
    $("zap").appendChild(o);
    [250, 900, 1550].forEach(t => setTimeout(() => o.isConnected && window.zapSpruzza(b, "#ffc21a"), t));
    setTimeout(() => {
      o.remove();
      if (pE === o) pE = null;
    }, 2700);
  };
  const dispetto = come => {
    const v = C.chi();
    if (!v || !inPunk() || occupato() || pE || piace(v) || fatte.has(v[0]) || performance.now() - toccato > 45e3 || !C.va()) return;
    if (suoi() || !C.ce(C.dove() + 1)) return;
    fatte.add(v[0]);
    nPunk++;
    uPunk = performance.now();
    if (come) return C.salta(C.dove() + 1);
    C.ferma();
    keep(true);
  };
  /* L'IRRUZIONE (Luca, 31 dic 2026: "random entra in punk e ti spamma theo"): una volta per visita, quando le va, la tempesta di theø e poi quattro pezzi suoi di fila. Sempre zitta. Se ne esce subito: tornando su, o saltandone due di corsa, la fila torna quella di prima. */
  const THEO = /(^|[^a-z0-9])the[øo](?![a-z0-9])/i;
  let nClip = 0,
    irr = false,
    tem = null;
  /* i pezzi e le copertine della tempesta: prima quelli girati davvero, poi il resto; mai interviste */
  let irP = null;
  const irPronte = () => {
    if (irP && irP.L.length) return irP;
    const L = C.pezzi(x => THEO.test(x[2]) && x[5] === "mv" && !x[0].includes(":"))
      .map(x => [x[0], (x[16] ? 0 : 1) + Math.random() * 0.9])
      .sort((a, b) => a[1] - b[1])
      .map(x => x[0]);
    return (irP = { L, F: L.slice(0, 8).map(id => Object.assign(new Image(), { src: `https://i.ytimg.com/vi/${id}/mqdefault.jpg` })) });
  };
  const irrompi = () => {
    const v = C.chi();
    if (!v || irr || location.hash !== "#punk" || !puo() || occupato() || pE || (piace(v) && !nuovo("theo")) || performance.now() - toccato > 45e3 || !C.va() || suoi() || !tutto()) return;
    const { L, F } = irPronte();
    if (L.length < 3) return;
    irr = true;
    irP = null;
    const qui = v[0];
    /* parte solo con le copertine già arrivate: con poca rete niente tempesta vuota */
    Promise.race([Promise.all(F.map(f => f.decode().then(() => f, () => null))), new Promise(z => setTimeout(z, 4000))]).then(R => {
      R = (R || F.map(f => (f.complete && f.naturalWidth ? f : null))).filter(Boolean);
      const ora = C.chi();
      if (R.length < 3 || !ora || ora[0] !== qui || location.hash !== "#punk" || !puo() || occupato() || pE || !C.va()) {
        irr = false;
        if (nuovo("theo") && ++vani < 8) insisti(2500);
        return;
      }
      const n = C.infila(L.slice(0, 4));
      if (!n && !(nuovo("theo") && C.ce(C.dove() + 1))) return;
      fatte.add(qui);
      uPunk = performance.now();
      if (n) tem = { da: C.dove() + 1, a: C.dove() + n, t: 0, corsa: 0 };
      C.ferma();
      keep(true, R);
      uovo("theo");
    });
  };
  /* chi non l'ha ancora trovata: se in quel momento c'è la pubblicità, il video carica o è aperto qualcosa, non si rinuncia, si riprova finché la clip è quella */
  let iT = 0,
    vani = 0;
  const insisti = ms => {
    clearTimeout(iT);
    iT = setTimeout(() => {
      if (location.hash !== "#punk" || irr || !nuovo("theo")) return;
      irrompi();
      if (!irr) insisti(300);
    }, ms);
  };
  /* la chiama app.js a ogni clip nuova di DROP PUNK. Al massimo tre dispetti per visita, uno ogni cento secondi */
  window.DRPINApunk = () => {
    clearTimeout(pT);
    clearTimeout(iT);
    const v = C.chi(),
      n = performance.now();
    if (tem) {
      const d = C.dove();
      tem.corsa = tem.t && n - tem.t < 3500 ? tem.corsa + 1 : 0;
      tem.t = n;
      if (d > tem.a) tem = null;
      else if (d < tem.da || tem.corsa > 1) {
        tem = null;
        setTimeout(() => puo() && C.dove() === d && C.libera(), 400);
      }
    }
    if (!v) return;
    /* chi non l'ha ancora trovata la incontra appena passa alla seconda clip. Conta il posto nella fila: la prima clip passa quando questo file non è ancora arrivato */
    if (!irr && nuovo("theo")) {
      const d = C.dove();
      /* arriva appena la clip parte, mai dopo averla guardata: YouTube vieta di premiare chi guarda un video (Luca, 1 gen 2027). Sulla prima si preparano solo le copertine */
      if (d > 0) return insisti(250);
      if (location.hash === "#punk") irPronte();
    }
    if (!puo()) return;
    if (!irr && !piace(v) && !nuovo("theo") && ++nClip > 3 && Math.random() < 0.22) {
      pT = setTimeout(irrompi, 3500 + Math.random() * 6000);
      return;
    }
    if (!inPunk()) return;
    if (piace(v)) {
      if (!fatte.has(v[0]) && n - uGioia > 45e3) pT = setTimeout(gioia, 1500);
    } else if (nPunk < 3 && n - uPunk > 100e3 && Math.random() < 0.4) pT = setTimeout(dispetto, 4000 + Math.random() * 6000, Math.random() < 0.5);
  };
  addEventListener("hashchange", () => {
    clearTimeout(pT);
    clearTimeout(iT);
    tem = null;
    nClip = vani = 0;
  });
  /* QUESTO NO (Luca, 31 dic 2026): certi video, in qualunque DROP, non li vuole vedere: fa di no con la testa e passa oltre. Muta, il perché non si dice da nessuna parte, nemmeno qui. Tornando su, lo lascia stare. Al massimo tre per visita, uno al minuto. */
  let NO = ["Ditonellapiaga", "DrefGold", "Mecna"],
    sT = 0,
    nNo = 0,
    uNo = -1e9,
    portato = -1;
  const suNo = v => NO.length && !v[0].startsWith("tt:") && String(v[2]).split(/, | & | x /i).some(a => NO.includes(a.trim())),
    salta = () => {
      const v = C.chi();
      if (!v || !suNo(v) || !puo() || occupato() || pE || tem || gP || fatte.has(v[0]) || performance.now() - toccato > 45e3 || !C.va() || suoi() || !C.ce(C.dove() + 1)) return;
      fatte.add(v[0]);
      nNo++;
      uNo = uPunk = performance.now();
      clearTimeout(pT);
      clearTimeout(dT);
      C.ferma();
      keep(true, null, true);
      uovo("salta");
    };
  /* la chiama app.js a ogni clip nuova di ogni DROP */
  window.DRPINAsalta = () => {
    clearTimeout(sT);
    const v = C.chi();
    if (!v || !NO.length) return;
    if (suNo(v)) {
      /* chi non l'ha ancora trovato: se c'è la pubblicità o il video carica si riprova, finché la clip è questa */
      const prova = () => {
        salta();
        if (nuovo("salta") && !fatte.has(v[0]) && C.chi() === v && $("zap").classList.contains("on")) sT = setTimeout(prova, 1000);
      };
      if (nuovo("salta")) sT = setTimeout(prova, 2500);
      else if (puo() && nNo < 3 && performance.now() - uNo > 60e3 && !fatte.has(v[0])) sT = setTimeout(salta, 3500 + Math.random() * 2500);
      return;
    }
    /* chi non l'ha ancora trovato se ne vede arrivare uno presto. Se lo passa di corsa, dopo qualche clip ne arriva un altro */
    const d = C.dove();
    if (!puo() || d < 1 || (portato >= 0 && d < portato + 6) || tem || !nuovo("salta") || !tutto()) return;
    const L = C.pezzi(suNo).map(x => x[0]);
    if (L.length && C.infila([uno(L)])) portato = d;
  };
  addEventListener("hashchange", () => {
    clearTimeout(sT);
    portato = -1;
  });
  window.DRPINAno = L => (L && (NO = L), salta);
  window.DRPINApunkProva = { irrompi, gioia, dispetto, piace };
})();
