// Commenti (Luca, 29 dic 2026: "sezione commenti in tutti i post in cui si riesce, per dare un minimo di interazione").
// Dove: sotto al video nella finestra, nel DROP e in Curiosity (foglio che si apre sotto al video, mai sopra: YouTube lo vieta), in fondo agli articoli
// del Magazine, sulle recensioni di "I vostri concerti". Nel Diary c'è l'attività: chi ti ha scritto e cosa hai scritto tu.
// I dati li prende account.js (zapCm), i titoli dei post app.js (DRPX.posto). Un post si indica con k: "v:VIDEO", "m:ARTICOLO", "c:RECENSIONE".
window.DRPC = (() => {
  const $ = i => document.getElementById(i),
    MAX = 300,
    PASSO = 20,
    // Insulti d'odio: si fermano qui, prima di partire. Il resto lo segnala chi legge.
    ODIO = /\b(negr[oi]|negr[ae]|froci[oa]?|ricchion[ei]|finocchi[oa]? di merda|terron[ei]|mongoloid[ei]|ebre[oi] di merda|zingar[oi] di merda|ucciditi)\b/i,
    LINK = /https?:|www\./i,
    CA = {}, // commenti già letti: k -> {L, q quando}
    NC = {}, // quanti: k -> [n, quando]
    BZ = {}, // testi lasciati a metà: k -> {x, r}
    MI = {}, // i miei cuori, in arrivo: k -> promessa
    APERTI = new Set(), // risposte aperte
    C = () => window.zapCm,
    dentro = () => window.zapOspite === false && !!C(),
    fresco = q => Date.now() - q < 12e4,
    vero = d => !(C() && C().bloccato(d.u)),
    kn = n => (n > 299 ? "300+" : n ? String(n) : "");
  const el = (tag, cls, testo) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (testo != null) e.textContent = testo;
    if (tag === "button") e.type = "button";
    return e;
  };
  /* prima si chiude la finestra del video, poi si va altrove: insieme si pestano i piedi col tasto Indietro */ const via = f => {
    $("csheet").hidden = true;
    if (!$("modal").classList.contains("on")) return f();
    $("mclose").click();
    let n = 0;
    const g = () => ($("modal").classList.contains("on") && n++ < 20 ? setTimeout(g, 60) : f());
    setTimeout(g, 60);
  };
  // Gli ultimi commenti letti restano sul telefono: riaprendo si vedono subito, e intanto si chiedono quelli nuovi (Luca, 29 dic 2026: "è apparso dopo un poco").
  // {io, P: {k: [quando, commenti]}, N: {utente: nickname}}. Si butta quando si esce o si cambia account.
  const TIENI = "jerks-cm";
  let TE = null;
  const tenuti = () => {
    const io = C().io();
    if (!TE)
      try {
        TE = JSON.parse(localStorage.getItem(TIENI));
      } catch (_) {}
    if (!TE || TE.io !== io || !TE.P || !TE.N) {
      localStorage.removeItem(TIENI);
      TE = { io, P: {}, N: {} };
    }
    return TE;
  };
  let teT = 0;
  const scrivi = () => {
    clearTimeout(teT);
    teT = setTimeout(() => {
      if (TE && dentro())
        try {
          localStorage.setItem(TIENI, JSON.stringify(TE));
        } catch (_) {}
    }, 300);
  };
  const conserva = k => {
    const t = tenuti();
    t.P[k] = [
      Date.now(),
      CA[k].L.slice(0, 60).map(({ id, u, x, t, r, a, h, m }) => ({ id, u, x, t: t ? t.toMillis() : Date.now(), r, a, h, m }))
    ];
    const P = Object.entries(t.P)
        .sort((a, b) => b[1][0] - a[1][0])
        .slice(0, 40),
      U = new Set(P.flatMap(([, x]) => x[1].map(d => d.u)));
    t.P = Object.fromEntries(P);
    t.N = Object.fromEntries(Object.entries(t.N).filter(([u]) => U.has(u)));
    scrivi();
  };
  const ripesca = k => {
    const p = tenuti().P[k];
    if (p && !CA[k]) CA[k] = { L: p[1].map(d => ({ ...d, k, t: { toMillis: () => d.t, toDate: () => new Date(d.t) } })), q: 0 };
  };
  /* un tasto che vuole due tocchi */ const due = (b, chiedi, fa) => {
    const testo = b.textContent;
    let t = 0;
    b.addEventListener("click", async () => {
      if (!t) {
        b.textContent = chiedi;
        t = setTimeout(() => {
          t = 0;
          b.textContent = testo;
        }, 4000);
        return;
      }
      clearTimeout(t);
      t = 0;
      b.disabled = true;
      if (await fa(b)) return;
      b.disabled = false;
      b.textContent = "Riprova";
    });
    return b;
  };
  const persona = (d, cls) => {
    const a = el("button", "cmav" + (cls || ""));
    a.setAttribute("aria-hidden", "true");
    a.tabIndex = -1;
    const n = el("button", "cmn", tenuti().N[d.u] || "…");
    C().faccia(a, null);
    C()
      .chi(d.u)
      .then(p => {
        /* senza rete non si sa: resta il nome di prima */ if (p === undefined) return;
        n.textContent = (p && p.n) || "Chi non c'è più";
        if (p && p.n && dentro() && tenuti().N[d.u] !== p.n) {
          tenuti().N[d.u] = p.n;
          scrivi();
        }
        C().faccia(a, p);
        if (!p) n.disabled = a.disabled = true;
      });
    const vai = () => via(() => C().apri(d.u));
    a.addEventListener("click", vai);
    n.addEventListener("click", vai);
    return [a, n];
  };

  // ---- Un blocco di commenti dentro un riquadro ----
  const BOX = new Set();
  const cerca = (k, id) => ((CA[k] && CA[k].L) || []).find(d => d.id === id);
  const conta = k => (CA[k] ? CA[k].L.filter(vero).length : NC[k] ? NC[k][0] : 0);
  const numeri = k => {
    const n = kn(conta(k));
    BOX.forEach(b => {
      if (b.dataset.k === k) {
        const s = b.querySelector(".cmh small");
        if (s) s.textContent = n;
        if (b.id === "cfog") $("ccnt").textContent = n;
      }
    });
    document.querySelectorAll("[data-cmk]").forEach(b => {
      if (b.dataset.cmk === k) b.querySelector("b").textContent = n;
    });
    if (k === dropK) $("zcn").textContent = n;
  };
  /* il cuore col numero di cuori ricevuti: d.h quanti, d.m se c'è il mio. Cambia subito, e torna indietro se non parte */ const cuore =
    d => {
      const b = el("button", "cmcu"),
        n = el("span"),
        mostra = () => {
          n.textContent = d.h > 0 ? d.h.toLocaleString("it-IT") : "";
          b.classList.toggle("on", !!d.m);
          b.setAttribute("aria-pressed", String(!!d.m));
          b.setAttribute("aria-label", "Mi piace, " + (d.h === 1 ? "1 cuore" : (d.h || 0) + " cuori"));
        },
        gira = () => {
          d.m = !d.m;
          d.h = Math.max(0, (d.h || 0) + (d.m ? 1 : -1));
          mostra();
        };
      b.innerHTML =
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5S3.5 15.6 3.5 9.4A4.6 4.6 0 0 1 12 7a4.6 4.6 0 0 1 8.5 2.4C20.5 15.6 12 20.5 12 20.5z"/></svg>';
      b.append(n);
      mostra();
      b.addEventListener("click", async () => {
        if (d.occ) return;
        d.occ = true;
        /* i miei cuori stanno ancora arrivando: prima si guarda se c'è già */ if (d.m == null && MI[d.k]) {
          const S = await MI[d.k];
          d.m = !!S && S.has(d.id);
        }
        gira();
        if (await C().cuore(d, d.m)) {
          piaQ = 0;
          if (CA[d.k]) conserva(d.k);
          if (!$("cmp").hidden) piaciuti();
        } else gira();
        d.occ = false;
      });
      return b;
    };
  const riga = (box, d, sotto) => {
    const k = box.dataset.k,
      r = el("div", "cmc"),
      [a, n] = persona(d),
      t = el("div", "cmt"),
      h = el("div", "cmw"),
      g = el("div", "cmg"),
      mio = d.u === C().io();
    r.dataset.cid = d.id;
    h.append(n, el("span", "", C().ago(d.t)));
    const p = el("p", "", d.x);
    /* risposta a una risposta: si dice a chi */ if (sotto && d.a) {
      const q = cerca(k, d.r);
      if (q && q.r) {
        const at = el("b", "", "");
        C()
          .chi(d.a)
          .then(x => x && x.n && (at.textContent = "@" + x.n + " "));
        p.prepend(at);
      }
    }
    const ri = el("button", "", "Rispondi");
    ri.addEventListener("click", () => {
      const z = BZ[k] || (BZ[k] = { x: "" });
      z.r = d.id;
      risposta(box);
      box.querySelector("textarea").focus();
    });
    g.append(ri, cuore(d));
    /* togliere si può, ma dietro ai tre puntini: il posto in vista è del cuore (Luca, 29 dic 2026) */ if (mio || C().capo()) {
      const m = el("button", "cmp", "⋯"),
        tg = due(el("button", "", "Togli"), "Tocca ancora per toglierlo", async () => {
          if (!(await C().togli(d.id))) return false;
          if (CA[k]) {
            CA[k].L = CA[k].L.filter(x => x.id !== d.id);
            conserva(k);
          }
          disegna(k);
          diaryQ = 0;
          return true;
        });
      tg.hidden = true;
      m.setAttribute("aria-label", "Altro");
      m.setAttribute("aria-expanded", "false");
      m.addEventListener("click", () => {
        tg.hidden = !tg.hidden;
        m.setAttribute("aria-expanded", String(!tg.hidden));
      });
      h.append(m);
      g.append(tg);
    }
    if (!mio)
      g.append(
        due(el("button", "", "Segnala"), "Tocca ancora per segnalarlo", async b => {
          if (!(await C().segnala(d.id))) return false;
          b.textContent = "Segnalato, grazie";
          return true;
        })
      );
    t.append(h, p, g);
    r.append(a, t);
    return r;
  };
  const lista = box => {
    const k = box.dataset.k,
      O = box.querySelector(".cml");
    if (!O) return;
    if (!CA[k]) return;
    const T = CA[k].L.filter(vero),
      M = new Map(T.map(d => [d.id, d])),
      /* il primo della catena: le risposte stanno tutte a un solo gradino */ capo = d => {
        let x = d,
          n = 0;
        while (x.r && M.has(x.r) && n++ < 50) x = M.get(x.r);
        return x;
      },
      F = new Map(),
      R = [];
    T.forEach(d => {
      const c = capo(d);
      if (c === d) R.push(d);
      else F.has(c.id) ? F.get(c.id).push(d) : F.set(c.id, [d]);
    });
    /* prima chi ha più cuori, a pari cuori il più nuovo (Luca, 29 dic 2026). Quello appena scritto sta in cima finché non si rilegge.
       Le risposte restano in ordine di tempo, se no il discorso non si segue */ R.sort((a, b) => !a.t - !b.t ? !b.t - !a.t : (b.h || 0) - (a.h || 0));
    const N = [],
      quanti = +box.dataset.n || PASSO;
    R.slice(0, quanti).forEach(d => {
      const b = riga(box, d);
      if (d.r) b.querySelector("p").before(el("small", "cmx", "Rispondeva a un commento tolto"));
      N.push(b);
      const S = (F.get(d.id) || []).reverse();
      if (!S.length) return;
      const q = el("div", "cmq"),
        tutte = S.length < 4 || APERTI.has(d.id);
      if (!tutte) {
        const p = S.length - 2,
          b = el("button", "cma2", "Vedi altre " + p + " risposte");
        b.addEventListener("click", () => {
          APERTI.add(d.id);
          lista(box);
        });
        q.append(b);
      }
      q.append(...(tutte ? S : S.slice(-2)).map(x => riga(box, x, true)));
      N.push(q);
    });
    if (R.length > quanti) {
      const b = el("button", "cma2", "Mostra altri commenti");
      b.addEventListener("click", () => {
        box.dataset.n = quanti + PASSO;
        lista(box);
      });
      N.push(b);
    }
    if (!N.length) N.push(el("p", "cme", "Ancora niente. Comincia tu."));
    O.replaceChildren(...N);
  };
  const disegna = k => {
    BOX.forEach(b => {
      if (!b.isConnected) BOX.delete(b);
      else if (b.dataset.k === k) lista(b);
    });
    numeri(k);
  };
  const risposta = box => {
    const k = box.dataset.k,
      z = BZ[k] || {},
      d = z.r && cerca(k, z.r),
      R = box.querySelector(".cmr");
    if (!R) return;
    R.hidden = !d;
    if (!d) return;
    const s = R.querySelector("span");
    s.textContent = "Rispondi…";
    C()
      .chi(d.u)
      .then(p => (s.textContent = d.u === C().io() ? "Rispondi al tuo commento" : "Rispondi a " + ((p && p.n) || "questo commento")));
  };
  const modulo = box => {
    const k = box.dataset.k,
      f = el("form", "cmf"),
      R = el("div", "cmr"),
      x = el("button", "", "×"),
      r = el("div", "cmi"),
      a = el("textarea"),
      b = el("button", "btn", "Invia"),
      m = el("p", "cmm"),
      alta = () => {
        a.style.height = "";
        a.style.height = Math.min(a.scrollHeight + 2, 132) + "px";
      };
    R.hidden = true;
    x.setAttribute("aria-label", "Non rispondere");
    R.append(el("span"), x);
    x.addEventListener("click", () => {
      if (BZ[k]) delete BZ[k].r;
      risposta(box);
    });
    a.rows = 1;
    a.maxLength = MAX;
    a.placeholder = "Di' la tua…";
    a.setAttribute("aria-label", "Scrivi un commento");
    a.value = (BZ[k] && BZ[k].x) || "";
    a.addEventListener("input", () => {
      (BZ[k] || (BZ[k] = {})).x = a.value;
      m.textContent = a.value.length > MAX - 40 ? MAX - a.value.length + " caratteri" : "";
      b.disabled = !a.value.trim();
      alta();
    });
    b.type = "submit";
    b.disabled = !a.value.trim();
    /* toccando Invia la tastiera non deve sparire e spostare il tasto sotto al dito */ b.addEventListener("mousedown", e => e.preventDefault());
    m.setAttribute("role", "status");
    f.addEventListener("submit", async e => {
      e.preventDefault();
      const t = a.value
        .replace(/[^\S\n]+/g, " ")
        .replace(/\s*\n\s*\n\s*/g, "\n")
        .trim();
      if (!t || b.disabled) return;
      if (LINK.test(t)) return void (m.textContent = "Niente link nei commenti.");
      if (ODIO.test(t)) return void (m.textContent = "Così non passa. Dillo senza offendere nessuno.");
      b.disabled = true;
      m.textContent = "";
      const d = await C().manda(k, t, BZ[k] && BZ[k].r ? cerca(k, BZ[k].r) : null);
      b.disabled = false;
      if (typeof d === "string") return void (m.textContent = d);
      delete BZ[k];
      a.value = "";
      b.disabled = true;
      alta();
      risposta(box);
      if (!CA[k]) CA[k] = { L: [], q: 0 };
      d.m = false;
      d.nuovo = true;
      CA[k].L.unshift(d);
      conserva(k);
      if (d.r) {
        let c = d;
        while (c && c.r) c = cerca(k, c.r);
        if (c) APERTI.add(c.id);
      }
      diaryQ = 0;
      disegna(k);
      const n = box.querySelector(`[data-cid="${d.id}"]`);
      if (n) {
        n.classList.add("nuovo");
        n.scrollIntoView({ block: "nearest" });
      }
    });
    r.append(a, b);
    f.append(R, r, m);
    return f;
  };
  /* mette i commenti di k dentro un riquadro */ const metti = async (box, k) => {
    if (!box) return;
    const io = dentro() ? C().io() : String(window.zapOspite);
    if (box.dataset.k === k && box.dataset.io === io && box.firstChild && (!CA[k] || fresco(CA[k].q))) return;
    const h = el("div", "cmh");
    if (box.dataset.k !== k) delete box.dataset.n;
    box.dataset.k = k;
    box.dataset.io = io;
    BOX.add(box);
    h.append(el("h3", "", "Commenti"), el("small", ""));
    if (!dentro()) {
      const v = el("div", "cmo");
      if (window.zapOspite) {
        const b = el("button", "btn", "Entra");
        b.addEventListener("click", () => via(() => (location.hash = "#diary")));
        v.append(el("p", "", "Entra per leggere i commenti e dire la tua."), b);
      }
      if (box.id === "cfog") $("ccnt").textContent = "";
      box.replaceChildren(h, v);
      return;
    }
    const L = el("div", "cml");
    L.append(el("p", "cme", "Un attimo…"));
    box.replaceChildren(h, modulo(box), L);
    ripesca(k);
    if (CA[k]) {
      lista(box);
      risposta(box);
      numeri(k);
      if (fresco(CA[k].q)) return;
    }
    const cuori = (MI[k] = C().miei(k));
    let D = null;
    /* se la rete manca si riprova da soli; quello che c'era resta dov'è */ for (const s of [0, 2, 5, 10]) {
      if (s) await new Promise(r => setTimeout(r, s * 1000));
      if (box.dataset.k !== k || box.dataset.io !== io || !L.isConnected) return;
      if ((D = await C().leggi(k))) break;
      if (!s && !CA[k]) L.replaceChildren(el("p", "cme", "La rete è lenta, ci riprovo…"));
    }
    if (!dentro() || C().io() !== io) return;
    if (D) {
      /* quello appena scritto resta anche se il server aveva già risposto; i miei cuori noti restano accesi mentre si ricontrollano */ const V = CA[k] ? CA[k].L : [],
        prima = new Map(V.map(d => [d.id, d])),
        ci = new Set(D.map(d => d.id));
      D.forEach(d => prima.has(d.id) && (d.m = prima.get(d.id).m));
      CA[k] = { L: [...V.filter(d => d.nuovo && !ci.has(d.id)), ...D], q: Date.now() };
      conserva(k);
      cuori.then(S => {
        if (!S || !CA[k] || !dentro() || C().io() !== io) return;
        let cambia = false;
        CA[k].L.forEach(d => {
          if (d.occ) return;
          const si = S.has(d.id);
          cambia = cambia || !!d.m !== si;
          d.m = si;
        });
        conserva(k);
        if (cambia) disegna(k);
      });
    }
    if (box.dataset.k !== k) return;
    if (!D && !CA[k]) {
      const b = el("button", "cma2", "Riprova");
      b.addEventListener("click", () => {
        box.replaceChildren();
        metti(box, k);
      });
      L.replaceChildren(el("p", "cme", "I commenti non si caricano."), b);
      return;
    }
    disegna(k);
    risposta(box);
  };

  // ---- Il foglio ----
  const foglio = (k, drop) => {
    const b = document.body.classList,
      sulVideo = drop || !$("cuv").hidden;
    b.toggle("cmon", !!sulVideo);
    $("cfog").replaceChildren();
    delete $("cfog").dataset.k;
    $("ccnt").textContent = kn(conta(k));
    $("csheet").hidden = false;
    if (drop) window.DRPX.piega();
    metti($("cfog"), k);
  };
  new MutationObserver(() => {
    if (!$("csheet").hidden || !document.body.classList.contains("cmon")) return;
    document.body.classList.remove("cmon");
    window.DRPX.piega();
  }).observe($("csheet"), { attributes: true, attributeFilter: ["hidden"] });
  /* col foglio aperto Esc chiude solo lui e le frecce non cambiano video; scrivendo, i tasti restano nel campo */ addEventListener(
    "keydown",
    e => {
      const su = !$("csheet").hidden,
        scrivo = e.target.closest && e.target.closest(".cm textarea");
      if (su && e.key === "Escape") {
        $("csheet").hidden = true;
        e.stopImmediatePropagation();
      } else if ((su || scrivo) && e.key !== "Escape" && e.key !== "Tab") e.stopImmediatePropagation();
    },
    true
  );
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-cmk]");
    if (b) foglio(b.dataset.cmk);
  });

  // ---- Quanti commenti, solo per i tasti che si vedono ----
  const chiedi = async k => {
    if (!dentro()) return;
    if (!(NC[k] && fresco(NC[k][1])) && !(CA[k] && fresco(CA[k].q))) NC[k] = [await C().conta(k), Date.now()];
    numeri(k);
  };
  const O = new IntersectionObserver(L =>
    L.forEach(e => {
      if (!e.isIntersecting) return;
      O.unobserve(e.target);
      chiedi(e.target.dataset.cmk);
    })
  );
  const conti = q =>
    q.querySelectorAll("[data-cmk]").forEach(b => {
      O.unobserve(b);
      O.observe(b);
    });
  let dropK = "",
    dropT = 0;
  const drop = id => {
    const k = "v:" + id;
    if (k === dropK) return;
    dropK = k;
    clearTimeout(dropT);
    $("zcn").textContent = kn(conta(k));
    /* chi scorre veloce non fa domande al server */ dropT = setTimeout(() => k === dropK && chiedi(k), 1200);
  };

  // ---- La finestra del video ----
  let finK = "";
  const finestra = id => {
    finK = id ? "v:" + id : "";
    const box = $("cmmod");
    if (id) metti(box, finK);
    else {
      box.replaceChildren();
      delete box.dataset.k;
      /* si torna sul Diary: lì intanto può essere cambiato qualcosa */ if ($("tu").classList.contains("on")) diary();
    }
  };
  /* sta scrivendo o leggendo i commenti sotto al video: il prossimo non parte da solo */ const occupato = () => {
    const box = $("cmmod"),
      a = box.querySelector("textarea");
    return !!finK && !!a && (document.activeElement === a || !!a.value.trim() || box.getBoundingClientRect().top < innerHeight * 0.45);
  };

  // ---- Diary: l'attività ----
  let diaryQ = 0,
    diaryN = 3,
    RI = null,
    SC = null,
    vistoPrima = -1;
  /* una riga dell'attività: chi (se non sono io), cosa ha fatto, il commento, il post. Toccandola si va al post */ const voce = (d, suo, cosa) => {
    const p = window.DRPX.posto(d.k),
      r = el("div", "cat" + (suo ? "" : " io")),
      [a, n] = persona(d),
      t = el("button", "cab"),
      h = el("span", "cah");
    h.append(suo ? n : "", el("span", "", cosa), el("time", "", C().ago(d.t)));
    if (suo) {
      /* il tasto grande apre il post, il nome non serve due volte */ const s = el("b", "", n.textContent);
      n.replaceWith(s);
      C()
        .chi(d.u)
        .then(q => q !== undefined && (s.textContent = (q && q.n) || "Chi non c'è più"));
    }
    t.append(h, el("q", "", d.x), el("small", "", p ? p.t : "Il post non c'è più"));
    t.disabled = !p;
    t.addEventListener("click", () => {
      /* si torna sul post, e si vedono subito i commenti */ delete CA[d.k];
      $("carch").hidden = true;
      p.apri();
      if (d.k[0] !== "c") setTimeout(() => porta(d.k), 700);
    });
    r.append(a, t);
    return r;
  };
  const ora = d => (d.t && d.t.toMillis ? d.t.toMillis() : Date.now()),
    dice = (d, suo) => (suo ? (d.r ? " ti ha risposto" : d.k[0] === "c" ? " sulla tua recensione" : " sul tuo articolo") : d.r ? "Hai risposto" : "Hai scritto"),
    altri = fa => {
      const b = el("button", "sos", "Mostra altri");
      b.addEventListener("click", fa);
      return b;
    };
  /* in vista solo chi mi scrive; i miei, i piaciuti e l'archivio stanno chiusi sotto (Luca, 29 dic 2026) */ const attivita = () => {
    const B = $("cma"),
      z = $("dp-commenti");
    z.hidden = !dentro();
    if (z.hidden) return;
    if (!RI && !SC) return void B.replaceChildren(el("p", "empty", "Un attimo…"));
    const L = (RI || []).filter(vero),
      N = L.slice(0, diaryN).map(d => {
        const r = voce(d, true, dice(d, true));
        if (ora(d) > vistoPrima) r.append(el("em", "", "Nuovo"));
        return r;
      });
    if (L.length > diaryN)
      N.push(
        altri(() => {
          diaryN += 12;
          attivita();
        })
      );
    if (!N.length) N.push(el("p", "empty", "Qui trovi chi ti risponde. Apri un video e di' la tua."));
    B.replaceChildren(...N);
    const M = (SC || []).slice(0, 6).map(d => voce(d, false, dice(d, false)));
    if (SC && SC.length > 6) {
      const b = el("button", "sos", "Vedi tutti");
      b.addEventListener("click", archivio);
      M.push(b);
    }
    $("cmb").replaceChildren(...(M.length ? M : [el("p", "empty", SC ? "Non hai ancora scritto niente." : "Un attimo…")]));
  };
  /* Archivio: tutto quello che ho scritto e che mi hanno scritto, dal più nuovo, diviso per mese. Si legge a pezzi */ let arN = 0;
  const archivio = async () => {
    const B = $("carl"),
      io = C().io(),
      n = ++arN,
      qui = () => n === arN && dentro() && io === C().io() && !$("carch").hidden,
      F = { u: { L: [], fine: false }, a: { L: [], fine: false } },
      carica = async () => {
        const R = await Promise.all(
          Object.entries(F).map(async ([campo, f]) => {
            if (f.fine) return true;
            const p = await C().archivio(campo, f.L.length ? f.L[f.L.length - 1].id : "");
            if (!p) return false;
            f.L.push(...p.L);
            f.fine = p.fine;
            return true;
          })
        );
        return R.every(Boolean);
      },
      mostra = async () => {
        const bene = await carica();
        if (!qui()) return;
        /* le due file arrivano a pezzi: si mostra solo fin dove sono complete tutte e due */ const fin = Object.values(F)
            .filter(f => !f.fine)
            .map(f => (f.L.length ? f.L[f.L.length - 1].id : ""))
            .sort()[0],
          V = [...F.u.L.map(d => [d, false]), ...F.a.L.filter(vero).map(d => [d, true])]
            .filter(x => fin === undefined || x[0].id <= fin)
            .sort((a, b) => (a[0].id < b[0].id ? -1 : 1)),
          N = [];
        let mese = "";
        V.forEach(([d, suo]) => {
          const m = new Date(ora(d)).toLocaleDateString("it-IT", { month: "long", year: "numeric" });
          if (m !== mese) N.push(el("h4", "", (mese = m)));
          N.push(voce(d, suo, dice(d, suo)));
        });
        if (!bene) N.push(el("p", "empty", "La rete non risponde."));
        if (!bene || fin !== undefined) {
          const b = altri(() => {
            b.disabled = true;
            mostra();
          });
          if (!bene) b.textContent = "Riprova";
          N.push(b);
        }
        if (!N.length) N.push(el("p", "empty", "Ancora vuoto. Qui resta tutto quello che scrivi e chi ti risponde."));
        B.replaceChildren(...N);
      };
    B.replaceChildren(el("p", "empty", "Un attimo…"));
    B.scrollTop = 0;
    $("carch").hidden = false;
    mostra();
  };
  /* i commenti a cui ho messo il cuore: chiusi, si leggono solo aprendoli, così il Diary resta leggero (Luca, 29 dic 2026) */ let piaQ = 0,
    piaN = 6;
  const piaciuti = async () => {
    const B = $("cmp"),
      io = C().io();
    if (fresco(piaQ)) return;
    piaQ = Date.now();
    if (!B.firstChild) B.replaceChildren(el("p", "empty", "Un attimo…"));
    const L = await C().piaciuti();
    if (!dentro() || io !== C().io()) return;
    if (!L) {
      piaQ = 0;
      return void B.replaceChildren(el("p", "empty", "Non si caricano. Chiudi e riprova."));
    }
    const V = L.filter(vero),
      mostra = () => {
        const N = V.slice(0, piaN).map(d => voce(d, true, ""));
        if (V.length > piaN)
          N.push(
            altri(() => {
              piaN += 12;
              mostra();
            })
          );
        B.replaceChildren(...(N.length ? N : [el("p", "empty", "Ancora niente. Metti un cuore a un commento e lo ritrovi qui.")]));
      };
    mostra();
  };
  const apriRiga = (tasto, riquadro, si) => {
      $(riquadro).hidden = !si;
      $(tasto).setAttribute("aria-expanded", String(si));
    },
    apriPia = si => {
      apriRiga("cmu", "cmp", si);
      if (si) piaciuti();
    };
  $("cmu").addEventListener("click", () => apriPia($("cmp").hidden));
  $("cmub").addEventListener("click", () => apriRiga("cmub", "cmb", $("cmb").hidden));
  $("cmua").addEventListener("click", archivio);
  const porta = k => {
    const b = [...BOX].find(b => b.isConnected && b.dataset.k === k && b.id !== "cfog" && b.offsetHeight);
    if (b) b.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" });
  };
  const ricevuti = async () => {
    const r = await C().ricevuti();
    if (!r) return;
    RI = r.L;
    /* quello che era nuovo entrando resta segnato finché si sta qui */ if (vistoPrima < 0) vistoPrima = r.v;
  };
  const diary = async () => {
    if (!dentro()) return;
    attivita();
    if (!$("cmp").hidden) piaciuti();
    if (fresco(diaryQ)) return;
    diaryQ = Date.now();
    const io = C().io(),
      [, S] = await Promise.all([ricevuti(), C().scritti()]);
    if (!dentro() || io !== C().io()) return;
    if (S) SC = S;
    if (!RI) RI = [];
    if (!S) diaryQ = 0;
    attivita();
    if (C().capo()) segnalati();
  };
  /* visti quando la sezione è davvero sullo schermo */ new IntersectionObserver(L => L[0].isIntersecting && RI && dentro() && C().visto(), { threshold: 0.2 }).observe($("cma"));

  // ---- Solo per l'account di DRP: i commenti segnalati ----
  const segnalati = async () => {
    const S = await C().segnalati(),
      B = $("cms");
    /* già tolti: la segnalazione si chiude da sola */ S.filter(s => !s.d).forEach(s => C().chiudi(s.R));
    const V = S.filter(s => s.d);
    B.hidden = !V.length;
    B.replaceChildren(
      el("h4", "", "Segnalati, li vedi solo tu"),
      ...V.map(s => {
        const r = el("div", "cat"),
          t = el("div", "cab"),
          h = el("span", "cah"),
          [a, n] = persona(s.d),
          p = window.DRPX.posto(s.d.k),
          g = el("div", "cag"),
          ok = el("button", "sos", "Lascia");
        h.append(n, el("time", "", s.n === 1 ? "1 segnalazione" : s.n + " segnalazioni"));
        ok.addEventListener("click", async () => (await C().chiudi(s.R)) && r.remove());
        g.append(
          due(el("button", "sos si", "Togli"), "Sicuro?", async () => {
            if (!(await C().togli(s.id))) return false;
            C().chiudi(s.R);
            r.remove();
            return true;
          }),
          ok
        );
        t.append(h, el("q", "", s.d.x), el("small", "", p ? p.t : "Il post non c'è più"), g);
        r.append(a, t);
        return r;
      })
    );
  };

  return {
    metti,
    foglio,
    conti,
    drop,
    finestra,
    occupato,
    diary,
    blocchi: () => {
      Object.keys(CA).forEach(disegna);
      attivita();
    },
    /* è entrato o uscito qualcuno */ entrato: si => {
      TE = null;
      if (!si) localStorage.removeItem(TIENI);
      BOX.forEach(b => delete b.dataset.io);
      Object.keys(CA).forEach(k => delete CA[k]);
      Object.keys(NC).forEach(k => delete NC[k]);
      RI = SC = null;
      vistoPrima = -1;
      diaryQ = piaQ = 0;
      piaN = 6;
      $("cmp").replaceChildren();
      apriPia(false);
      apriRiga("cmub", "cmb", false);
      $("carch").hidden = true;
      $("cms").hidden = true;
      dropK = "";
      $("zcn").textContent = "";
      attivita();
      BOX.forEach(b => (b.isConnected && b.dataset.k ? metti(b, b.dataset.k) : BOX.delete(b)));
      if (!si) return;
      if ($("zap").classList.contains("on") && window.zapCurId()) drop(window.zapCurId());
      ricevuti().then(() => $("tu").classList.contains("on") && diary());
    }
  };
})();
