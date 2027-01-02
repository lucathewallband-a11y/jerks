// Commenti (Luca, 29 dic 2026: "sezione commenti in tutti i post in cui si riesce, per dare un minimo di interazione").
// Dove: sotto al video nella finestra, nel DROP e in Curiosity (foglio che si apre sotto al video, mai sopra: YouTube lo vieta), in fondo agli articoli
// del Magazine, sulle recensioni di "I vostri concerti". Nel Diary c'è l'attività: chi ti ha scritto e cosa hai scritto tu.
// I dati li prende account.js (zapCm), i titoli dei post app.js (DRPX.posto). Un post si indica con k: "v:VIDEO", "m:ARTICOLO", "c:RECENSIONE".
window.DRPC = (() => {
  const $ = i => document.getElementById(i),
    MAX = 300,
    PASSO = 20,
    LINK = /https?:|www\./i,
    CA = {}, // commenti già letti: k -> {L, q quando, R l'ordine in cui si vedono finché il post resta aperto}
    NC = {}, // quanti: k -> [n, quando]
    BZ = {}, // testi lasciati a metà: k -> {x, r}. Copia in localStorage: se la pagina si ricarica non si perdono
    VI = {}, // post seguiti dal vivo: k -> {via, q}
    MI = {}, // i miei cuori, in arrivo: k -> promessa
    APERTI = new Set(), // risposte aperte
    C = () => window.zapCm,
    dentro = () => window.zapOspite === false && !!C(),
    fresco = q => Date.now() - q < 12e4,
    // bestemmie, fascismo e odio li ferma Skizzo (pulito.js) prima che partano; quelli già scritti non si vedono
    vero = d => !(C() && C().bloccato(d.u)) && !window.PULITO.guarda(d.x),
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
  // {io, P: {k: [quando, commenti]}, N: {utente: nickname}, B: {k: testo a metà}}. Si butta quando si esce o si cambia account.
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
  /* i testi a metà sono di chi li ha scritti: cambiando account si ricomincia */ const bozze = () => {
    Object.keys(BZ).forEach(k => delete BZ[k]);
    if (dentro()) Object.assign(BZ, tenuti().B);
  };
  const bozza = () => {
    if (!dentro()) return;
    tenuti().B = Object.fromEntries(
      Object.entries(BZ)
        .filter(([, z]) => z.x && z.x.trim())
        .slice(-10)
    );
    scrivi();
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
  /* vale il numero più fresco dei due */ const conta = k =>
    CA[k] && !(NC[k] && NC[k][1] > CA[k].q) ? CA[k].L.filter(vero).length : NC[k] ? NC[k][0] : 0;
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
        delete d.hs;
        d.toc = true;
        gira();
        const bene = await C().cuore(d, d.m);
        if (!bene) gira();
        d.occ = false;
        /* intanto il server ha detto il numero vero */ if (d.hs != null) d.h = d.hs;
        mostra();
        if (!bene) return;
        piaQ = 0;
        if (CA[d.k]) conserva(d.k);
        if (!$("cmp").hidden) piaciuti();
      });
      b.mostra = mostra;
      return b;
    };
  const riga = (box, d, sotto) => {
    const k = box.dataset.k,
      r = el("div", "cmc"),
      [a, n] = persona(d),
      t = el("div", "cmt"),
      h = el("div", "cmw"),
      g = el("div", "cmg"),
      quando = el("span"),
      cu = cuore(d),
      mio = d.u === C().io();
    r.dataset.cid = d.id;
    /* dal vivo la riga resta la stessa e cambiano solo cuori e tempo */ r.mostra = () => {
      quando.textContent = C().ago(d.t);
      if (!d.occ) cu.mostra();
    };
    r.mostra();
    h.append(n, quando);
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
      bozza();
      risposta(box);
      box.querySelector("textarea").focus();
    });
    g.append(ri, cu);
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
    /* prima chi ha più cuori, a pari cuori il più nuovo (Luca, 29 dic 2026). L'ordine si decide aprendo il post e poi resta fermo: dal vivo le righe non scappano da sotto al dito.
       Chi arriva intanto, e quello appena scritto, sta in cima. Le risposte restano in ordine di tempo, se no il discorso non si segue */ if (!CA[k].R)
      CA[k].R = R.filter(d => !d.nuovo)
        .sort((a, b) => (b.h || 0) - (a.h || 0))
        .map(d => d.id);
    const PO = new Map(CA[k].R.map((id, i) => [id, i])),
      dove = d => (PO.has(d.id) ? PO.get(d.id) : -1);
    R.sort((a, b) => dove(a) - dove(b));
    const VR = box.righe || (box.righe = new Map()),
      firma = [],
      monta = [],
      /* la stessa riga si riusa: rifarla chiuderebbe quello che uno sta toccando */ fila = (d, sotto) => {
        const q = sotto && d.a && cerca(k, d.r),
          come = (sotto ? "s" : "") + (q && q.r ? "@" : "") + (d.r && !sotto ? "x" : "");
        let v = VR.get(d.id);
        if (!v || v.d !== d || v.come !== come) {
          v = { d, come, e: riga(box, d, sotto) };
          if (d.r && !sotto) v.e.querySelector("p").before(el("small", "cmx", "Rispondeva a un commento tolto"));
          VR.set(d.id, v);
        } else v.e.mostra();
        firma.push(d.id + come);
        return v.e;
      };
    const N = [],
      quanti = +box.dataset.n || PASSO;
    R.slice(0, quanti).forEach(d => {
      N.push(fila(d));
      const S = (F.get(d.id) || []).reverse();
      if (!S.length) return;
      const q = el("div", "cmq"),
        tutte = S.length < 4 || APERTI.has(d.id);
      if (!tutte) {
        const p = S.length - 2;
        firma.push("+" + p);
        const b = el("button", "cma2", "Vedi altre " + p + " risposte");
        b.addEventListener("click", () => {
          APERTI.add(d.id);
          lista(box);
        });
        q.append(b);
      }
      const V = (tutte ? S : S.slice(-2)).map(x => fila(x, true));
      /* solo se si ridisegna davvero: appenderle qui le toglierebbe dalla pagina */ monta.push(() => q.append(...V));
      N.push(q);
    });
    if (R.length > quanti) {
      const b = el("button", "cma2", "Mostra altri commenti");
      b.addEventListener("click", () => {
        box.dataset.n = quanti + PASSO;
        lista(box);
      });
      firma.push("altri");
      N.push(b);
    }
    if (!N.length) N.push(el("p", "cme", "Ancora niente. Comincia tu."));
    const f = firma.join() || "vuoto";
    if (O.firma !== f || !O.firstChild) {
      /* chi sta leggendo più in basso non deve sentirsi spostare la pagina */ const fermo = [...O.querySelectorAll("[data-cid]")].find(
          e => e.getBoundingClientRect().bottom > 60
        ),
        prima = fermo && fermo !== O.querySelector("[data-cid]") ? fermo.getBoundingClientRect().top : null;
      O.firma = f;
      monta.forEach(x => x());
      O.replaceChildren(...N);
      if (prima !== null && fermo.isConnected) {
        const di = fermo.getBoundingClientRect().top - prima;
        let P = O.parentElement;
        while (P && !(P.scrollHeight > P.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(P).overflowY))) P = P.parentElement;
        if (P && Math.abs(di) > 1) P.scrollTop += di;
      }
    }
    mira(box);
  };
  // ---- Dritti a un commento: dal Diary, dall'archivio, da un avviso sul telefono ----
  let MR = null;
  const mira = box => {
    if (!MR || MR.k !== box.dataset.k) return;
    const k = MR.k,
      id = MR.id,
      d = cerca(k, id);
    if (!d) return;
    if (!box.querySelector(`[data-cid="${id}"]`)) {
      /* sta dentro a una conversazione chiusa, o più in basso dei primi venti */ let c = d,
        n = 0;
      while (c.r && cerca(k, c.r) && n++ < 50) c = cerca(k, c.r);
      if (!APERTI.has(c.id)) {
        APERTI.add(c.id);
        return lista(box);
      }
      if ((+box.dataset.n || PASSO) < CA[k].L.length) {
        box.dataset.n = CA[k].L.length;
        return lista(box);
      }
      return;
    }
    const m = MR;
    clearTimeout(m.t);
    /* la finestra deve finire di aprirsi */ m.t = setTimeout(
      () => {
        const e = MR === m && box.isConnected && box.dataset.k === k && box.querySelector(`[data-cid="${id}"]`);
        if (!e || !e.offsetHeight) return;
        MR = null;
        e.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" });
        e.classList.remove("nuovo");
        void e.offsetWidth;
        e.classList.add("nuovo");
      },
      Math.max(0, m.da + 700 - Date.now())
    );
  };
  /* p = il post (DRPX.posto). Se il commento non c'è più si arriva almeno alla sezione */ const portami = (p, k, id) => {
    const m = (MR = { k, id, da: Date.now() });
    /* si riparte dall'ordine giusto e dal server */ if (CA[k]) CA[k].R = null;
    p.apri();
    if (k[0] !== "c") setTimeout(() => MR === m && porta(k), 650);
    setTimeout(() => MR === m && (MR = null), 12000);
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
  const pulisci = t =>
    t
      .replace(/[^\S\n]+/g, " ")
      .replace(/\s*\n\s*\n\s*/g, "\n")
      .trim();
  const modulo = box => {
    const k = box.dataset.k,
      f = el("form", "cmf"),
      R = el("div", "cmr"),
      x = el("button", "", "×"),
      r = el("div", "cmi"),
      a = el("textarea"),
      b = el("button", "btn", "Invia"),
      m = el("p", "cmm"),
      /* prima di mandarlo può farlo leggere a Skizzo: il parere esce qui sotto, niente finestre sopra al video */ z = el("button", "cmz"),
      zp = el("div"),
      alta = () => {
        a.style.height = "";
        a.style.height = Math.min(a.scrollHeight + 2, 132) + "px";
      };
    R.hidden = true;
    x.setAttribute("aria-label", "Non rispondere");
    R.append(el("span"), x);
    x.addEventListener("click", () => {
      if (BZ[k]) delete BZ[k].r;
      bozza();
      risposta(box);
    });
    a.rows = 1;
    a.maxLength = MAX;
    a.placeholder = "Di' la tua…";
    a.setAttribute("aria-label", "Scrivi un commento");
    a.value = (BZ[k] && BZ[k].x) || "";
    const faccina = el("img");
    faccina.src = "skizzo/intero.webp?v=1";
    faccina.alt = "";
    z.type = "button";
    z.append(faccina, "Va bene? Chiedi a Skizzo");
    z.hidden = !a.value.trim();
    z.addEventListener("mousedown", e => e.preventDefault());
    z.addEventListener("click", async () => {
      const t = pulisci(a.value);
      if (!t || a.readOnly) return;
      m.textContent = "";
      await window.zapFuria();
      if (window.zapParere) window.zapParere(zp, t, "Tocca Invia.");
    });
    a.addEventListener("input", () => {
      zp.replaceChildren();
      z.hidden = !a.value.trim();
      (BZ[k] || (BZ[k] = {})).x = a.value;
      bozza();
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
      const t = pulisci(a.value);
      if (!t || b.disabled) return;
      if (LINK.test(t)) return void (m.textContent = "Niente link nei commenti.");
      b.disabled = true;
      const no = await C().schizzo(t);
      b.disabled = false;
      if (no) return void (m.textContent = no);
      if (!dentro()) return;
      /* la risposta a un commento appena tolto non deve uscire come commento a sé */ const suo = BZ[k] && BZ[k].r,
        p = suo ? cerca(k, suo) : null;
      if (suo && !p) {
        if (!CA[k] || !CA[k].q) return void (m.textContent = "Un attimo, i commenti stanno arrivando.");
        delete BZ[k].r;
        bozza();
        risposta(box);
        return void (m.textContent = "Il commento a cui rispondevi è stato tolto. Tocca Invia per scriverlo a parte.");
      }
      b.disabled = a.readOnly = true;
      m.textContent = "";
      const io = C().io(),
        /* con poca rete parte lo stesso appena può: dirlo, invece di lasciare il tasto muto */ lento = setTimeout(
          () => (m.textContent = "La rete è lenta. Aspetta, sta partendo…"),
          6000
        ),
        r = await C().manda(k, t, p);
      clearTimeout(lento);
      a.readOnly = false;
      b.disabled = false;
      if (!dentro() || C().io() !== io) return;
      if (typeof r === "string") return void (m.textContent = r);
      m.textContent = "";
      delete BZ[k];
      bozza();
      a.value = "";
      z.hidden = true;
      zp.replaceChildren();
      b.disabled = true;
      alta();
      if (!CA[k]) CA[k] = { L: [], q: 0, R: [] };
      /* dal vivo può essere già arrivato */ let d = cerca(k, r.id);
      if (!d) {
        d = r;
        d.nuovo = true;
        CA[k].L.unshift(d);
      }
      d.m = false;
      CA[k].q = Date.now();
      conserva(k);
      /* intanto può essere passato a un altro video */ if (box.dataset.k !== k || !f.isConnected) return void numeri(k);
      risposta(box);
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
    f.append(R, r, z, zp, m);
    return f;
  };
  // ---- Dal vivo (30 dic 2026): finché i commenti sono sullo schermo quelli nuovi, i tolti e i cuori arrivano da soli ----
  const visibile = b => b.isConnected && b.dataset.k && b.querySelector(".cml") && b.offsetHeight > 0;
  const arrivati = (k, D) => {
    const v = VI[k],
      V = new Map(CA[k] ? CA[k].L.map(d => [d.id, d]) : []),
      ci = new Set(D.map(d => d.id));
    /* lo stesso commento resta lo stesso oggetto: i tasti già disegnati continuano a valere */ const L = D.map(n => {
      const d = V.get(n.id);
      if (!d) return n;
      const { h, ...resto } = n;
      Object.assign(d, resto, { nuovo: false });
      d.hs = h || 0;
      if (!d.occ) d.h = d.hs;
      return d;
    });
    /* appena scritto, e il server non l'ha ancora detto */ const miei = [...V.values()].filter(d => d.nuovo && !ci.has(d.id));
    /* la prima volta si rimette in ordine: la copia sul telefono può essere vecchia */ CA[k] = {
      L: [...miei, ...L],
      q: Date.now(),
      R: v.primo || !CA[k] ? null : CA[k].R
    };
    v.primo = false;
    v.q = Date.now();
    if (v.S) CA[k].L.forEach(d => d.m == null && (d.m = v.S.has(d.id)));
    conserva(k);
    disegna(k);
    BOX.forEach(b => b.dataset.k === k && risposta(b));
  };
  const ascolta = k => {
    if (VI[k] || !dentro()) return;
    const io = C().io(),
      v = (VI[k] = { via: null, primo: true, da: Date.now(), q: 0 }),
      valgo = () => VI[k] === v && dentro() && C().io() === io;
    v.via = C().ascolta(k, D => {
      if (!valgo()) return;
      /* il server ha chiuso: si riprova al giro dopo */ if (!D) {
        v.rotto = Date.now();
        return;
      }
      arrivati(k, D);
    });
    if (CA[k]) CA[k].L.forEach(d => (d.toc = false));
    MI[k] = C().miei(k);
    MI[k].then(S => {
      if (!S || !valgo()) return;
      v.S = S;
      segnaMiei(k);
    });
  };
  const segnaMiei = k => {
    const S = VI[k] && VI[k].S;
    if (!S || !CA[k]) return;
    CA[k].L.forEach(d => {
      /* toccati da poco: vale quello che si vede */ if (!d.occ && !d.toc) d.m = S.has(d.id);
    });
    conserva(k);
    disegna(k);
  };
  const lascia = k => {
    if (VI[k] && VI[k].via) VI[k].via();
    delete VI[k];
  };
  const muta = (b, testo, riprova) => {
    const L = b.querySelector(".cml");
    if (!L || CA[b.dataset.k] || L.dataset.t === testo) return;
    L.dataset.t = testo;
    L.replaceChildren(el("p", "cme", testo));
    if (!riprova) return;
    const t = el("button", "cma2", "Riprova");
    t.addEventListener("click", () => {
      delete L.dataset.t;
      L.replaceChildren(el("p", "cme", "Un attimo…"));
      lascia(b.dataset.k);
      ascolta(b.dataset.k);
    });
    L.append(t);
  };
  /* chi non si vede più non si segue, chi torna sullo schermo riparte */ const ronda = () => {
    const S = new Set();
    BOX.forEach(b => {
      if (!b.isConnected) return BOX.delete(b);
      if (visibile(b)) S.add(b.dataset.k);
    });
    Object.keys(VI).forEach(k => {
      const v = VI[k];
      if (!S.has(k) || (v.rotto && Date.now() - v.rotto > 8000)) lascia(k);
    });
    if (!dentro()) return;
    S.forEach(ascolta);
    BOX.forEach(b => {
      const v = visibile(b) && VI[b.dataset.k],
        da = v ? Date.now() - v.da : 0;
      if (v && !v.q && da > 2500) muta(b, da > 2e4 ? "I commenti non si caricano." : "La rete è lenta, ci riprovo…", da > 2e4);
      if (!v) return;
      b.querySelectorAll("[data-cid]").forEach(r => r.mostra && r.mostra());
      mira(b);
    });
  };
  setInterval(ronda, 2500);
  /* mette i commenti di k dentro un riquadro */ const metti = (box, k) => {
    if (!box) return;
    const io = dentro() ? C().io() : String(window.zapOspite);
    if (box.dataset.k === k && box.dataset.io === io && box.firstChild) return void (dentro() && ascolta(k));
    const h = el("div", "cmh"),
      prima = box.dataset.k;
    if (prima !== k) delete box.dataset.n;
    box.dataset.k = k;
    box.dataset.io = io;
    box.righe = null;
    BOX.add(box);
    if (prima && prima !== k && ![...BOX].some(b => b !== box && b.dataset.k === prima)) lascia(prima);
    h.append(el("h3", "", "Commenti"), el("small", ""));
    if (!dentro()) {
      const v = el("div", "cmo");
      if (window.zapOspite) {
        const b = el("button", "btn", "Entra");
        b.addEventListener("click", () => via(() => (window.DRPENTRA ? window.DRPENTRA() : (location.hash = "#diary"))));
        v.append(el("p", "", "Entra per leggere i commenti e dire la tua."), b);
      } else window.DRPATT(v);
      if (box.id === "cfog") $("ccnt").textContent = "";
      box.replaceChildren(h, v);
      return;
    }
    const L = el("div", "cml");
    L.append(el("p", "cme", "Un attimo…"));
    box.replaceChildren(h, modulo(box), L);
    ripesca(k);
    if (CA[k]) {
      CA[k].R = null;
      lista(box);
      risposta(box);
      numeri(k);
    }
    ascolta(k);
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
    if (!VI[k] && !(NC[k] && fresco(NC[k][1])) && !(CA[k] && fresco(CA[k].q))) {
      const n = await C().conta(k);
      /* null = non si sa: non è zero, si richiede la prossima volta */ if (n != null && !VI[k]) NC[k] = [n, Date.now()];
    }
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
    vistoPrima = -1,
    /* il server non risponde: si dice, non si fa finta che sia vuoto */ guasto = false,
    guT = 0,
    guN = 0;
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
      $("carch").hidden = true;
      portami(p, d.k, d.id);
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
    const manca = () => {
      const p = el("p", "empty", "Non si carica, la rete è lenta. "),
        b = el("button", "sos", "Riprova");
      b.addEventListener("click", () => {
        guN = 0;
        diaryQ = 0;
        guasto = false;
        diary();
      });
      p.append(b);
      return p;
    };
    if (!RI && !SC && !guasto) return void B.replaceChildren(el("p", "empty", "Un attimo…"));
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
    if (!N.length) N.push(RI ? el("p", "empty", "Qui trovi chi ti risponde. Apri un video e di' la tua.") : guasto ? manca() : el("p", "empty", "Un attimo…"));
    B.replaceChildren(...N);
    const M = (SC || []).slice(0, 6).map(d => voce(d, false, dice(d, false)));
    if (SC && SC.length > 6) {
      const b = el("button", "sos", "Vedi tutti");
      b.addEventListener("click", archivio);
      M.push(b);
    }
    $("cmb").replaceChildren(...(M.length ? M : [SC ? el("p", "empty", "Non hai ancora scritto niente.") : guasto ? manca() : el("p", "empty", "Un attimo…")]));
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
  const inVista = () => {
    const r = $("cma").getBoundingClientRect();
    return r.height > 0 && r.top < innerHeight - 40 && r.bottom > 40;
  };
  /* chi mi scrive arriva dal vivo: il numero sul Diary e la lista si aggiornano da soli */ const ricevuti = r => {
    if (!dentro()) return;
    RI = r.L;
    /* quello che era nuovo entrando resta segnato finché si sta qui */ if (vistoPrima < 0) vistoPrima = r.v;
    if (!$("tu").classList.contains("on")) return;
    attivita();
    if (inVista() && !document.hidden) C().visto();
  };
  const diary = async () => {
    if (!dentro()) return;
    attivita();
    if (!$("cmp").hidden) piaciuti();
    if (fresco(diaryQ) && RI) return;
    const io = C().io(),
      S = fresco(diaryQ) && SC ? SC : await ((diaryQ = Date.now()), C().scritti());
    if (!dentro() || io !== C().io()) return;
    if (S) SC = S;
    else diaryQ = 0;
    /* chi mi ha scritto arriva per conto suo (ricevuti): qui si aspetta un poco e, se non c'è, si dice */ clearTimeout(guT);
    if (S && RI) {
      guasto = false;
      guN = 0;
    } else {
      if (guN) guasto = true;
      if (guN++ < 6) guT = setTimeout(() => $("tu").classList.contains("on") && diary(), 4000);
    }
    attivita();
    if (C().capo()) segnalati();
  };
  /* visti quando la sezione è davvero sullo schermo */ new IntersectionObserver(L => L[0].isIntersecting && RI && dentro() && C().visto(), { threshold: 0.2 }).observe($("cma"));
  /* "#c-<commento>": da un avviso si arriva a quel commento, qualunque sia il post */ const vai = async id => {
    const aspetta = async (f, ms) => {
        for (const t = Date.now(); !f() && Date.now() - t < ms; ) await new Promise(r => setTimeout(r, 150));
        return f();
      },
      diario = () => (location.hash = "#diary/commenti");
    await aspetta(() => dentro() || window.zapOspite === true, 15000);
    if (!dentro()) return diario();
    let d = await C().uno(id);
    if (d === undefined) {
      await new Promise(r => setTimeout(r, 2500));
      d = dentro() ? await C().uno(id) : null;
    }
    if (!d) return diario();
    /* articoli e Curiosity si caricano dopo i video */ const p = await aspetta(() => window.DRPX && window.DRPX.posto(d.k), 6000);
    if (!p) return diario();
    via(() => portami(p, d.k, d.id));
  };

  // ---- Solo per l'account di DRP: i commenti segnalati ----
  const segnalati = async () => {
    const S = await C().segnalati(),
      B = $("cms");
    /* già tolti: la segnalazione si chiude da sola */ S.filter(s => !s.d).forEach(s => C().chiudi(s.R));
    const V = S.filter(s => s.d);
    const [Z, A] = await Promise.all([C().fermati(), C().fermiAI()]);
    B.hidden = !V.length && !Z.length && !A.length;
    B.replaceChildren(
      ...(Z.length ? [el("h4", "", "Fermati da Skizzo, li vedi solo tu")] : []),
      ...Z.map(z => {
        const r = el("div", "cat"),
          t = el("div", "cab"),
          h = el("span", "cah"),
          g = el("div", "cag");
        h.append(el("b", "", z.n === 2 ? "Account eliminato" : "Fermo 24 ore"), el("time", "", z.t ? z.t.toDate().toLocaleString("it-IT") : ""));
        g.append(due(el("button", "sos", "Riammetti"), "Sicuro?", async () => (await C().riammetti(z.id)) && (r.remove(), true)));
        t.append(h, el("q", "", z.x), g);
        r.append(t);
        return r;
      }),
      ...(A.length ? [el("h4", "", "Fermati dall'AI, senza ban. Anche quelli solo provati con Skizzo")] : []),
      ...A.map(z => {
        const r = el("div", "cat"),
          t = el("div", "cab"),
          h = el("span", "cah"),
          g = el("div", "cag"),
          [a, n] = persona(z),
          ok = el("button", "sos", "Visto");
        h.append(n, el("time", "", new Date(z.t).toLocaleString("it-IT")));
        ok.addEventListener("click", async () => (await C().viaAI(z.id)) && r.remove());
        g.append(ok);
        t.append(h, el("q", "", z.x), g);
        r.append(a, t);
        return r;
      }),
      ...(V.length ? [el("h4", "", "Segnalati, li vedi solo tu")] : []),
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
    pulisci,
    persona,
    due,
    metti,
    foglio,
    conti,
    drop,
    finestra,
    occupato,
    diary,
    ricevuti,
    vai,
    /* sta leggendo o scrivendo: la pagina non si ricarica da sola */ aperto: () =>
      !$("csheet").hidden || !$("carch").hidden || [...BOX].some(b => b.isConnected && b.offsetHeight && b.querySelector("textarea") && b.querySelector("textarea").value.trim()),
    blocchi: () => {
      Object.keys(CA).forEach(disegna);
      attivita();
    },
    /* è entrato o uscito qualcuno */ entrato: si => {
      TE = null;
      if (!si) localStorage.removeItem(TIENI);
      BOX.forEach(b => delete b.dataset.io);
      Object.keys(VI).forEach(lascia);
      MR = null;
      guasto = false;
      guN = 0;
      clearTimeout(guT);
      bozze();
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
      [...BOX].forEach(b => (b.isConnected && b.dataset.k ? metti(b, b.dataset.k) : BOX.delete(b)));
      if (!si) return;
      if ($("zap").classList.contains("on") && window.zapCurId()) drop(window.zapCurId());
      if ($("tu").classList.contains("on")) diary();
    }
  };
})();
