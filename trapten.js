/* TRAP TEN, il gioco di Trap Zone (Luca, 2 gen 2027: "un gioco simile a questo però in stile drop dove vinci carte trapzone"). Le regole stanno in traptenregole.js, i suoni sono quelli di Drop the silence (giocosuoni.js): ogni coppia è la nota dopo della melodia, col suono trap.
   Un muro finito = una carta Trap che non hai, una per livello. Passa da DRPGIO.premi / prendi come quella degli altri giochi: sta nell'album di chi la vince.
   Salvataggio in "jerks-gi", voce tt = {l livelli vinti, r record, t tentativi, p muro lasciato a metà}; nell'account va quando si esce, si aggiungono numeri o si finisce. A ogni mossa resta solo sul telefono ("jerks-ttp") */
(() => {
  const R = window.DRPTENR,
    D = window.DRPGIO,
    C = R.C,
    MUTO = "jerks-ttm",
    QUI = "jerks-ttp",
    GOC = "M12 1.6c3.5 4.9 7.6 9.2 7.6 14a7.6 7.6 0 0 1-15.2 0c0-4.800 4.100-9.100 7.600-14z",
    q = (s, e = el) => e.querySelector(s),
    num = n => n.toLocaleString("it-IT", { useGrouping: "always" }),
    leggi = (k, v) => {
      try {
        return JSON.parse(localStorage.getItem(k)) ?? v;
      } catch (_) {
        return v;
      }
    },
    tieni = (k, v) => {
      try {
        v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v));
      } catch (_) {}
    },
    piano = () => matchMedia("(prefers-reduced-motion: reduce)").matches,
    vibra = n => navigator.vibrate && navigator.vibrate(n);
  let el = null,
    vivo = false,
    muto = leggi(MUTO, 0),
    S = {}, // {l, r, t, p}
    M = null, // il muro
    K = [], // le caselle in pagina, nell'ordine del muro
    su = -1, // quella scelta
    blocco = false, // mentre una fila cade
    fila = 0, // coppie una dietro l'altra, per la melodia
    sc0 = 0,
    cane = 0,
    vinta = null;
  const SU = window.DRPSU(() => !!muto);

  /* ---------- salvataggio ---------- */
  const carica = () => {
      const o = D.leggi().tt || {},
        x = leggi(QUI, null);
      S = { l: Math.max(0, o.l | 0), r: Math.max(0, o.r | 0), t: Math.max(0, o.t | 0), p: R.buono(o.p) ? o.p : null };
      /* il telefono sa le ultime mosse, l'account sa se si è andati avanti altrove */
      if (x && x.w >= (o.w || 0) && R.buono(x.p)) S.p = x.p;
      if (S.p && S.p.l !== S.l + 1) S.p = null;
    },
    salva = () => {
      const w = Date.now();
      tieni(QUI, S.p ? { w, p: S.p } : null);
      D.salva({ ...D.leggi(), t: w, tt: { l: S.l, r: S.r, t: S.t, w, ...(S.p ? { p: S.p } : {}) } });
    },
    biglietto = l => "tt-" + l,
    presa = l => (D.leggi().c || []).some(x => x[0] === biglietto(l));

  /* ---------- pezzi ---------- */
  const scena = (n, h) => {
      el.dataset.s = n;
      q(".tt-s").innerHTML = h;
      q(".tt-s").scrollTop = 0;
      const a = q(".hbtn[href]");
      a.textContent = n === "titolo" ? "← Home" : "← Trap Ten";
      a.setAttribute("href", n === "titolo" ? "#home" : "#trapten");
    },
    palio = () => (D.premi("trap").length && !presa(S.l + 1) ? `<span class="tt-pr" aria-hidden="true">${D.faccia("trap|?")}<i></i><b>?</b></span>` : ""),
    titolo = () => {
      M = null;
      vinta = null;
      carica();
      SU.musica("mappa");
      const c = palio();
      scena(
        "titolo",
        `<div class="tt-ti"><h1><img src="ten/titolo.webp?v=1" width="856" height="533" alt="Trap Ten"></h1><div class="tt-mu" aria-hidden="true"><img src="ten/muro.webp?v=1" alt=""></div><div class="tt-gi"><p><b>Livello ${S.l + 1}</b>Uguali, o che fanno 10</p><div class="tt-ta">${S.p ? '<button type="button" class="tt-x" data-ricomincia>Ricomincia</button>' : "<span></span>"}<button type="button" class="btn tt-go" data-gioca>${S.p ? "Riprendi" : "Gioca"}</button>${c ? `<span class="tt-pa">${c}<b>Premio</b></span>` : "<span></span>"}</div></div></div>`
      );
    };

  /* ---------- il muro ---------- */
  const ICO = {
      piu: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v16M4 12h16"/></svg>',
      luce: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 17.500h6M10 21h4M8.300 14.500a6.500 6.500 0 1 1 7.400 0c-.5.5-.7 1.200-.7 3H9c0-1.800-.2-2.500-.7-3z"/></svg>',
      coppa: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3M12 14v3.500M8.500 20h7"/></svg>'
    },
    gioca = nuovo => {
      if (nuovo || !S.p) {
        nuovo && S.t++;
        S.p = R.nuovo(S.l + 1, S.t);
        salva();
      }
      M = S.p;
      su = -1;
      fila = 0;
      blocco = false;
      vinta = null;
      SU.capo();
      SU.musica("lotta");
      const c = palio();
      scena(
        "muro",
        `<div class="tt-ca"><span>Livello<b>${M.l}</b></span><strong aria-live="polite">${num(M.p)}</strong><span class="de">Record<b data-rec>${ICO.coppa}${num(S.r)}</b></span></div><ol class="tt-nu" aria-label="Numeri rimasti">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<li data-d="${n}"><svg viewBox="0 0 24 25" aria-hidden="true"><path d="${GOC}"/></svg><b>${n}</b></li>`).join("")}</ol><div class="tt-vi"><div class="tt-gr"></div></div><div class="tt-ba">${c || "<span></span>"}<button type="button" class="tt-to" data-piu>${ICO.piu}<b></b></button><button type="button" class="tt-to" data-luce>${ICO.luce}<b></b></button></div>`
      );
      K = [...M.n].map((n, i) => casella(n, M.s[i] === "1", i >= M.f && M.f));
      q(".tt-gr").append(...K);
      posa();
      stato();
      if (R.perso(M)) return fine();
      /* la prima volta di sempre: una coppia si accende da sola, così si capisce senza leggere */
      if (!S.l && !M.p) setTimeout(() => vivo && M && !M.p && su < 0 && accendi(), 900);
    },
    casella = (n, sp, nu) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "tt-c" + (sp ? " sp" : "") + (nu ? " nu" : "");
      b.disabled = !!sp;
      b.innerHTML = `<b>${n}</b>`;
      return b;
    },
    /* ogni cassa al suo posto: quando una fila cade scorrono da sole */
    posa = () => {
      K.forEach((b, i) => {
        const r = Math.floor(i / C),
          c = i % C;
        b.style.transform = `translate(${c * 100}%, ${r * 100}%)`;
        b.setAttribute("aria-label", `${M.n[i]}, fila ${r + 1}, posto ${c + 1}`);
      });
      const v = q(".tt-vi"),
        lato = v.clientWidth / C;
      q(".tt-gr").style.height = Math.max(Math.ceil(K.length / C) + 1, Math.floor(v.clientHeight / lato)) * lato + "px";
    },
    stato = () => {
      const T = R.restano(M);
      let finiti = 0;
      el.querySelectorAll(".tt-nu li").forEach((e, i) => {
        e.classList.toggle("ok", !T[i]);
        finiti += !T[i];
      });
      const pr = q(".tt-pr");
      pr && pr.style.setProperty("--su", finiti / 9);
      q(".tt-ca strong").textContent = num(M.p);
      if (M.p > S.r) q("[data-rec]").innerHTML = ICO.coppa + num(M.p);
      const fermo = !R.mosse(M).length;
      [["piu", M.a, "Aggiungi i numeri rimasti"], ["luce", M.i, "Mostra una coppia"]].forEach(([k, n, t]) => {
        const b = q(`[data-${k}]`);
        q("b", b).textContent = n;
        b.setAttribute("aria-label", `${t}: ${n}`);
        b.disabled = !n || (k === "luce" && fermo);
      });
      q("[data-piu]").classList.toggle("qui", fermo && M.a > 0);
    },
    scegli = i => {
      if (su >= 0 && K[su]) K[su].classList.remove("su");
      su = i;
      if (i >= 0) K[i].classList.add("su");
    },
    spegniLuce = () => el.querySelectorAll(".tt-c.ai").forEach(b => b.classList.remove("ai"));
  const tocca = b => {
    const i = K.indexOf(b);
    if (blocco || i < 0 || M.s[i] !== "0") return;
    spegniLuce();
    if (su === i) return scegli(-1), SU.fai("tocco");
    if (su < 0) return scegli(i), SU.fai("presa", i % 3), vibra(6);
    const e = R.spegni(M, su, i);
    if (!e) {
      /* non va: si riparte da quella appena toccata, e se i numeri andavano bene ma non si vedono lo dice la scossa */
      const a = K[su],
        vanno = R.va(M.n[su], M.n[i]);
      scegli(i);
      SU.fai(vanno ? "no" : "presa", i % 3);
      if (vanno) for (const x of [a, b]) x.classList.remove("no"), void x.offsetWidth, x.classList.add("no");
      return;
    }
    coppia(e, su, i);
  };
  /* la vernice che unisce le due casse: dritta, o a capo se si legge di seguito */
  const filo = (i, j) => {
    if (i > j) [i, j] = [j, i];
    const P = k => [(k % C) + 0.5, Math.floor(k / C) + 0.5],
      [x0, y0] = P(i),
      [x1, y1] = P(j),
      L = R.strada(i, j).giro ? [[x0, y0, C + 0.2, y0], ...Array.from({ length: y1 - y0 - 1 }, (_, n) => [-0.2, y0 + n + 1, C + 0.2, y0 + n + 1]), [-0.2, y1, x1, y1]] : [[x0, y0, x1, y1]],
      g = q(".tt-gr"),
      s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    s.setAttribute("class", "tt-fi");
    s.setAttribute("viewBox", `0 0 ${C} ${g.clientHeight / (g.clientWidth / C)}`);
    s.innerHTML = L.map(([a, b, c, d]) => {
      const l = Math.hypot(c - a, d - b) || 0.01,
        col = Array.from({ length: Math.min(6, Math.ceil(l * 1.3)) }, (_, n, t = (n + 0.35 + Math.random() * 0.4) / Math.min(6, Math.ceil(l * 1.3))) => `<path class="go" d="M${a + (c - a) * t} ${b + (d - b) * t}v${0.22 + Math.random() * 0.34}"/>`).join("");
      return `${col}<path class="li" style="--l:${l}" d="M${a} ${b}L${c} ${d}"/><path class="lu" style="--l:${l}" d="M${a} ${b - 0.04}L${c} ${d - 0.04}"/>`;
    }).join("");
    g.append(s);
    setTimeout(() => s.remove(), 620);
  };
  const volano = (n, i) => {
    const b = document.createElement("b");
    b.className = "tt-pu";
    b.textContent = "+" + n;
    b.style.left = ((i % C) + 0.5) * (100 / C) + "%";
    b.style.top = Math.floor(i / C) * (q(".tt-gr").clientWidth / C) + "px";
    q(".tt-gr").append(b);
    setTimeout(() => b.remove(), 900);
  };
  const coppia = (e, i, j) => {
    const due = [K[i], K[j]];
    scegli(-1);
    filo(i, j);
    volano(e.su, j);
    for (const b of due) {
      b.classList.add("sp", "va");
      b.disabled = true;
      setTimeout(() => b.classList.remove("va"), 520);
    }
    SU.bene(e.q ? 0.5 : 0.25);
    SU.fai("carta", "trap", ++fila);
    vibra(e.file.length ? [12, 40, 26] : 12);
    M = S.p = e.M;
    tieni(QUI, { w: Date.now(), p: e.vuoto ? null : M });
    if (!e.file.length) return dopo(e);
    /* la fila si accende di cromo e cade */
    blocco = true;
    const via = K.filter((_, k) => e.file.includes(Math.floor(k / C)));
    setTimeout(() => {
      if (!vivo || S.p !== M) return;
      SU.fai("giu");
      via.forEach((b, k) => {
        b.style.setProperty("--n", k % C);
        b.classList.add("giu");
      });
    }, 240);
    setTimeout(() => {
      if (!vivo || S.p !== M) return;
      via.forEach(b => b.remove());
      K = K.filter(b => !via.includes(b));
      blocco = false;
      posa();
      dopo(e);
    }, piano() ? 300 : 640);
    stato();
  };
  const dopo = e => {
    if (e.vuoto) return vittoria();
    stato();
    if (R.perso(M)) return fine();
    if (!R.mosse(M).length) SU.calmo();
  };
  const aggiungi = () => {
    const N = R.aggiungi(M);
    if (!N || blocco) return;
    spegniLuce();
    scegli(-1);
    const da = M.n.length;
    M = S.p = N;
    K.forEach(b => b.classList.remove("nu"));
    const L = [...N.n.slice(da)].map((n, k) => {
      const b = casella(n, 0, 1);
      b.style.setProperty("--n", Math.min(k, 40));
      b.classList.add("arr");
      setTimeout(() => b.classList.remove("arr"), 1200);
      return b;
    });
    K.push(...L);
    q(".tt-gr").append(...L);
    posa();
    SU.bene(-1);
    SU.fai("pesca", 5);
    fila = 0;
    salva();
    stato();
    /* se sono nati sotto al bordo si va a vederli */
    const v = q(".tt-vi"),
      y = Math.floor(da / C) * (v.clientWidth / C);
    if (y + 60 > v.scrollTop + v.clientHeight) v.scrollTo({ top: y - v.clientHeight * 0.5, behavior: piano() ? "auto" : "smooth" });
    if (R.perso(M)) fine();
  };
  /* la coppia che lascia più strade aperte */
  const migliore = () => {
    let b = -1,
      m = null;
    for (const x of R.mosse(M).slice(0, 40)) {
      const e = R.spegni(M, ...x),
        v = (e.vuoto ? 1e6 : 0) + e.file.length * 3 + R.mosse(e.M).length + e.finiti.length * 1.5;
      if (v > b) (b = v), (m = x);
    }
    return m;
  };
  const accendi = () => {
      const m = migliore();
      if (!m) return;
      spegniLuce();
      scegli(-1);
      m.forEach(i => K[i].classList.add("ai"));
      const v = q(".tt-vi"),
        y = Math.floor(m[0] / C) * (v.clientWidth / C);
      if (y < v.scrollTop || y + 50 > v.scrollTop + v.clientHeight) v.scrollTo({ top: y - 80, behavior: piano() ? "auto" : "smooth" });
    },
    aiuto = () => {
      if (blocco || !M.i || !R.mosse(M).length || q(".tt-c.ai")) return;
      M = S.p = { ...M, i: M.i - 1 };
      tieni(QUI, { w: Date.now(), p: M });
      accendi();
      SU.fai("mira");
      stato();
    };

  /* ---------- finali ---------- */
  const vittoria = () => {
    blocco = true;
    const l = M.l,
      p = M.p,
      rec = p > S.r,
      w = biglietto(l),
      L = presa(l) ? [] : D.premi("trap"),
      c = L.length ? L[Math.floor(Math.random() * L.length)] : null;
    S = { l, r: Math.max(S.r, p), t: 0, p: null };
    salva();
    /* scritta subito: chiudere a metà non la cambia */
    if (c) D.prendi(w, c);
    vinta = c;
    stato();
    colata(() => {
      SU.fai("vinta");
      scena(
        "vinta",
        `<div class="tt-fn">${c ? `<div class="tt-carta">${D.faccia(c.k + "|" + c.a)}</div>` : ""}<div class="tt-pt"><b>${num(p)}</b>${rec ? "<span>Record</span>" : ""}</div><div class="tt-bt">${c ? (D.ospite() ? '<button type="button" class="btn" data-entra>Entra e tienila</button>' : '<button type="button" class="btn" data-album>Mettila nell\'album</button>') : ""}<button type="button" class="btn${c ? " k" : ""}" data-gioca>Livello ${l + 1}</button></div></div>`
      );
    });
  };
  const fine = () => {
    blocco = true;
    const n = R.accese(M);
    S = { ...S, r: Math.max(S.r, M.p), t: S.t + 1, p: null };
    salva();
    spegniLuce();
    const io = M;
    setTimeout(() => {
      if (!vivo || M !== io) return;
      SU.fai("persa");
      el.dataset.s = "persa";
      q(".tt-ba").innerHTML = `<div class="tt-ko"><p>${n === 1 ? "Ne restava 1" : "Ne restavano " + n}</p><button type="button" class="btn" data-gioca>Riprova</button></div>`;
      q(".tt-ko .btn").focus({ preventScroll: true });
    }, 700);
  };
  /* la vernice d'argento che copre il muro vuoto e scopre la carta */
  const colata = poi => {
    const c = q(".tt-co");
    if (piano()) return poi();
    c.innerHTML = Array.from({ length: 9 }, (_, i) => `<i style="left:${i * 11.1 - 0.5}%;--h:${[16, 30, 12, 24, 36, 14, 27, 18, 22][i]}vh"></i>`).join("");
    c.classList.add("giu");
    SU.fai("colata");
    clearTimeout(cane);
    cane = setTimeout(() => vivo && poi(), 560);
    setTimeout(() => c.classList.remove("giu"), 1400);
  };

  /* ---------- come si gioca: tre disegni ---------- */
  const mini = (n, acc, w, giro) =>
      `<div class="tt-mi" style="--w:${w}" aria-hidden="true">${[...n].map((x, i) => `<i class="tt-c${x === "." ? " sp" : ""}${acc.includes(i) ? " ai" : ""}"><b>${x === "." ? "" : x}</b></i>`).join("")}<svg viewBox="0 0 ${w} ${n.length / w}">${(a => a.map(d => `<path d="${d}"/>`).join(""))(giro || [`M${(acc[0] % w) + 0.5} ${Math.floor(acc[0] / w) + 0.5}L${(acc[1] % w) + 0.5} ${Math.floor(acc[1] / w) + 0.5}`])}</svg></div>`,
    come = () => {
      if (q(".tt-re")) return q(".tt-re").remove();
      const d = document.createElement("div");
      d.className = "tt-re";
      d.setAttribute("role", "dialog");
      d.setAttribute("aria-label", "Come si gioca");
      d.innerHTML = `<div><section>${mini("77", [0, 1], 2)}${mini("46", [0, 1], 2)}<p>Uguali, o che fanno 10</p></section><section>${mini("3..7", [0, 3], 4)}${mini("8.5.2.419", [0, 4], 3, ["M.5 .5L1.5 1.5"])}<p>Anche da lontano, se in mezzo è spento</p></section><section>${mini("5279.16", [3, 5], 4, ["M3.5 .5H4.2", "M-.2 1.5H1.5"])}<p>Anche a capo, sulla fila sotto</p></section><section><span class="tt-to">${ICO.piu}</span><p>Riscrive in fondo i numeri rimasti</p></section><button type="button" class="btn" data-ok>Ok</button></div>`;
      el.append(d);
      q("[data-ok]", d).focus({ preventScroll: true });
    };

  const clicca = e => {
    SU.sveglia();
    const b = e.target.closest("button, a"),
      d = b && b.dataset;
    if (!b) return e.target.classList.contains("tt-re") && come();
    if (b.classList.contains("tt-c")) return tocca(b);
    if (b.getAttribute("href") === "#trapten") {
      /* dal muro al menu: il muro resta lì, lo si riprende */
      e.preventDefault();
      if (S.p) salva();
      SU.fai("tocco");
      return titolo();
    }
    if ("muto" in d) {
      muto = muto ? 0 : 1;
      tieni(MUTO, muto);
      b.setAttribute("aria-pressed", !!muto);
      return muto ? SU.zitti() : SU.accendi();
    }
    if ("come" in d || "ok" in d) return SU.fai("tocco"), come();
    if ("gioca" in d) return SU.fai("via"), gioca();
    if ("ricomincia" in d) return SU.fai("via"), gioca(1);
    if ("piu" in d) return aggiungi();
    if ("luce" in d) return aiuto();
    if ("entra" in d) return D.entra();
    if ("album" in d && vinta) D.album(vinta, q(".tt-carta").getBoundingClientRect());
  };
  const tasti = e => {
      if (e.key !== "Escape") return;
      if (q(".tt-re")) come();
      else if (el.dataset.s === "titolo") location.hash = "#home";
      else q(".hbtn[href]").click();
    },
    misura = () => M && q(".tt-gr") && posa(),
    nascosta = () => document.hidden && vivo && M && S.p && salva();

  window.DRPTEN = {
    apri: () => {
      if (vivo) return;
      vivo = true;
      sc0 = scrollY;
      if (!el) {
        el = document.createElement("div");
        el.id = "ttp";
        el.innerHTML = `<div class="tt-bg" aria-hidden="true"><i></i><i></i></div><div class="mvtop"><a href="#home" class="hbtn">← Home</a><span></span><button type="button" class="hbtn tt-ic" data-come aria-label="Come si gioca">?</button><button type="button" class="hbtn tt-ic" data-muto aria-label="Suoni spenti" aria-pressed="${!!muto}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.500h3.600L12.500 5v14l-4.900-4.500H4z" fill="currentColor"/><path class="on" d="M15.600 9a4.400 4.400 0 0 1 0 6M18.200 6.600a8 8 0 0 1 0 10.800"/><path class="of" d="M16 9.500l5 5M21 9.500l-5 5"/></svg></button></div><div class="tt-s"></div><div class="tt-co" aria-hidden="true"></div>`;
        el.addEventListener("click", clicca);
      }
      document.body.append(el);
      document.body.classList.add("gio-on", "tt-on");
      addEventListener("keydown", tasti);
      addEventListener("resize", misura);
      document.addEventListener("visibilitychange", nascosta);
      SU.apri();
      titolo();
    },
    chiudi: () => {
      if (!vivo) return;
      if (M && S.p) salva();
      vivo = false;
      clearTimeout(cane);
      SU.chiudi();
      removeEventListener("keydown", tasti);
      removeEventListener("resize", misura);
      document.removeEventListener("visibilitychange", nascosta);
      document.body.classList.remove("gio-on", "tt-on");
      q(".tt-re") && q(".tt-re").remove();
      el.remove();
      M = null;
      K = [];
      scrollTo(0, sc0);
    },
    /* solo per le prove */
    stato: () => ({ M, S, blocco }),
    migliore: () => M && migliore()
  };
})();
