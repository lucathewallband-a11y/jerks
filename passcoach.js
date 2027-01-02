/* DROP PASS, L'ALLENATORE NEI GIOCHI (Luca, 2 gen 2027, scelto sulla scheda: "Sì, in tutti e tre i giochi" e "Riassunto e look mensili"). Lo scarica app.js solo per gli account del pass, insieme ai conti (passregole.js): per tutti gli altri i giochi restano identici.
   Dice la mossa e il perché, quando glielo si chiede. Mai nelle season. Una partita in cui ha parlato non vale per record e Gold Top: la prima volta lo chiede prima.
   Senza pass tre consigli al giorno: una coppia in Trap Ten, un turno in Drop the silence, una corsa in Skate Drop. Col pass nessun limite, il riassunto di dove si è sbagliato e i due vestiti col look del mese.
   I due non hanno un nome da leggere: parlano e basta */
window.DRPALL = (() => {
  "use strict";
  const D = document,
    PR = window.DRPPR,
    GRATIS = 3,
    VERDE = "#21e27c",
    GIALLO = "#ffb01f",
    LOOK = ["01", "02"], // i mesi già disegnati
    OC = { lui: [186, 273, "M-23-11Q-16-14-4-14L15-15Q25-15 24-6Q22 6 14 11Q-2 18-15 12Q-25 5-23-11z"], lei: [187, 273, "M-24-1C-21-13-9-19 4-18C16-17 24-12 33-9C28-4 26 0 24 4C19 13 10 17 0 17C-14 17-24 10-24-1z"] },
    leggi = (k, v) => {
      try {
        return JSON.parse(localStorage.getItem(k)) ?? v;
      } catch (_) {
        return v;
      }
    },
    tieni = (k, v) => {
      try {
        localStorage.setItem(k, JSON.stringify(v));
      } catch (_) {}
    },
    acceso = () => leggi("jerks-dpa", 0) === 1,
    preso = () => acceso() && leggi("jerks-dpf", 0) === 1,
    oggi = () => new Date().toLocaleDateString("sv", { timeZone: "Europe/Rome" }),
    usati = () => (o => (o.g === oggi() ? o.n : 0))(leggi("jerks-dpc", {})),
    resta = () => (preso() ? 1 / 0 : Math.max(0, GRATIS - usati())),
    usa = () => preso() || tieni("jerks-dpc", { g: oggi(), n: usati() + 1 }),
    /* il vestito del mese, solo col pass e solo se è già disegnato */
    look = c => (m => (preso() && LOOK.includes(m) && OC[c] ? `pass/look/${c}-${m}.webp?v=1` : ""))(oggi().slice(5, 7)),
    foto = c => look(c) || (c === "lei" ? "goccia/droppina.webp?v=1" : "goccia/felpa-verde.webp?v=96"),
    faccia = c => `<span class="dpa-f"><img src="${foto(c)}" alt="" draggable="false"><svg viewBox="0 0 460 552" aria-hidden="true"><path transform="translate(${OC[c][0]} 280) scale(-1 1)" d="${OC[c][2]}"/><path transform="translate(${OC[c][1]} 280)" d="${OC[c][2]}"/></svg></span>`;

  /* il tasto: la sua faccia, e quanti ne restano se non c'è il pass */
  const tasto = (cl, tocca) => {
    const b = D.createElement("button");
    b.type = "button";
    b.className = "dpa-b " + cl;
    b.setAttribute("aria-label", "Consiglio");
    b.innerHTML = faccia("lui") + '<b class="dpa-n"></b>';
    b.conta = () => ((b.lastChild.textContent = preso() ? "?" : resta()), b.classList.toggle("finiti", !resta()));
    b.conta();
    b.addEventListener("click", e => (e.stopPropagation(), tocca()));
    return b;
  };
  /* il fumetto: lui o lei, la mossa e il perché. o = {dove, chi, t, p, st: posizione, bt: [[scritta, cosa]], k} */
  const fumetto = o => {
    const e = D.createElement("div"),
      chi = o.chi || "lui";
    e.className = "dpa-q" + (o.k ? " " + o.k : "");
    e.setAttribute("role", "status");
    e.style.setProperty("--c", chi === "lei" ? GIALLO : VERDE);
    e.style.cssText += o.st || "";
    e.innerHTML = `${faccia(chi)}<div><p></p></div>`;
    e.dire = (t, p) => (e.querySelector("p").innerHTML = t + (p ? " " + p : ""));
    e.dire(o.t, o.p);
    if (o.bt) {
      const d = D.createElement("div");
      d.className = "dpa-bt";
      o.bt.forEach(([s, f], i) => {
        const b = D.createElement("button");
        b.type = "button";
        b.className = "btn" + (i ? " k" : "");
        b.textContent = s;
        b.addEventListener("click", x => (x.stopPropagation(), e.remove(), f && f()));
        d.append(b);
      });
      e.lastChild.append(d);
    }
    e.addEventListener("click", x => x.stopPropagation());
    o.dove.append(e);
    return e;
  };
  /* si può chiedere? La prima volta in ogni gioco dice cosa costa; finiti quelli di oggi lo dice, e porta al pass */
  const chiede = (gioco, cosa, o, poi, gia) => {
    if (!gia && !resta()) return fumetto({ ...o, t: "Per oggi i <b>consigli</b> sono finiti.", bt: [["Drop Pass", () => (location.hash = "#pass")], ["Chiudi"]] });
    const S = leggi("jerks-dpk", {});
    if (S[gioco]) return void poi();
    return fumetto({ ...o, t: cosa, bt: [["Dammelo", () => (tieni("jerks-dpk", { ...leggi("jerks-dpk", {}), [gioco]: 1 }), poi())], ["No", o.no]] });
  };
  const riquadro = (titolo, L) => (L.length ? `<div class="dpa-r"><h2>${titolo}</h2>${L.map(x => `<p>${x}</p>`).join("")}</div>` : "");

  /* ---------- TRAP TEN ----------
     G = {el, R, M(): il muro, libero(): si può toccare, casella(i), mostra(L, sotto): scorre fino a quelle casse, tasto(nome), segna(): da qui il muro non fa più record} */
  const trap = G => {
    const T = PR.trapten(G.R),
      V = {};
    let fu = null,
      segni = [];
    T.segna(V, "inizio", G.M());
    const pulisci = () => {
        fu && fu.remove();
        fu = null;
        segni.forEach(e => e.classList.remove("dpa-qui"));
        segni = [];
      },
      accendi = L => L.forEach(e => e && (e.classList.add("dpa-qui"), segni.push(e))),
      posto = () => {
        /* sopra ai tasti; col telefono di traverso i tasti stanno di fianco, e allora in fondo al muro */
        const r = G.el.querySelector(".tt-ba").getBoundingClientRect(),
          v = G.el.querySelector(".tt-vi").getBoundingClientRect(),
          lato = r.left >= v.right - 4;
        return lato ? `left:${Math.round(v.left)}px;right:${Math.round(innerWidth - v.right)}px;bottom:6px;` : `left:10px;right:10px;bottom:${Math.round(innerHeight - r.top + 6)}px;`;
      },
      dice = () => {
        if (!G.libero()) return;
        pulisci();
        const c = T.consiglio(G.M());
        if (!c) return;
        usa();
        G.segna();
        b.conta();
        fu = fumetto({ dove: G.el, st: posto(), t: c.t, p: c.p });
        const L = c.m || c.L || (c.lava >= 0 ? [c.lava] : []);
        accendi(L.map(G.casella));
        if (c.drop) accendi([G.tasto("drop")]);
        if (c.piu) accendi([G.tasto("piu")]);
        if (c.lava >= 0) accendi([G.tasto("lava")]);
        if (L.length) G.mostra(L.slice(0, 2), fu.offsetHeight + 14);
      },
      b = tasto("dpa-tt", () => {
        if (fu) return pulisci();
        if (!G.libero()) return;
        fu = chiede("trap", "Con un consiglio questo muro <b>non vale per il record</b>.", { dove: G.el, st: posto(), no: () => (fu = null) }, dice) || fu;
      });
    G.dove.append(b);
    G.dove.classList.add("con-dpa");
    return {
      coppia: (M, m) => T.segna(V, "coppia", M, m),
      piu: (M, N) => (T.segna(V, "piu", M), (V.A = N), (V.dopo = 1)),
      mossa: pulisci,
      fine: M => (pulisci(), b.remove(), preso() ? riquadro("Dove hai sbagliato", T.riassunto(V, M)) : ""),
      chiudi: () => (pulisci(), b.remove(), G.dove.classList.remove("con-dpa"))
    };
  };

  /* ---------- DROP THE SILENCE ----------
     G = {el, R regole, B(): la battaglia, P: la partita, piano, libero(), dove: la riga dei battiti, prima: il tasto Fine turno} */
  const lotta = G => {
    const S = PR.silenzio(G.R);
    let fu = null,
      chiesto = 0, // il turno in cui lo si è chiesto: fino a Fine turno il consiglio si aggiorna da solo
      inizio = null,
      t = 0;
    const via = () => {
        fu && fu.remove();
        fu = null;
        G.el.querySelectorAll(".dpa-i").forEach(e => e.remove());
        G.el.querySelectorAll(".dpa-qui").forEach(e => e.classList.remove("dpa-qui"));
      },
      chiudi = () => ((chiesto = 0), clearTimeout(t), via()),
      st = "left:112px;right:10px;top:calc(62px + env(safe-area-inset-top, 0px));",
      dice = () => {
        const B = G.B();
        if (!B || B.fine || !G.libero()) return void via();
        const c = S.consiglio(B);
        via();
        if (!c) return;
        fu = fumetto({ dove: G.el, k: "dpa-si", st, t: c.t, p: c.p });
        c.L.forEach((x, i) => {
          const e = G.el.querySelector(`.gx-mn [data-u="${x.u}"]`);
          if (!e) return;
          if (!i) e.classList.add("dpa-qui");
          if (c.L.length > 1) e.insertAdjacentHTML("beforeend", `<i class="dpa-i">${i + 1}</i>`);
        });
        const a = c.L.length && c.L[0].a;
        if (c.L.length && a >= 0 && G.R.vivi(B).length > 1) G.el.querySelector(`.gx-nm[data-a="${a}"]`).classList.add("dpa-qui");
        if (c.turbo) G.el.querySelector(".gx-spa").classList.add("dpa-qui");
        else if (!c.L.length) G.prima.classList.add("dpa-qui");
      },
      b = tasto("dpa-gx", () => {
        const B = G.B();
        if (fu) return chiudi();
        if (!B || B.fine || !G.libero()) return;
        fu =
          chiede("sil", "Con un consiglio questa salita <b>non vale per Gold Top</b>.", { dove: G.el, k: "dpa-si", st, no: () => (fu = null) }, () => {
            usa();
            b.conta();
            G.P.gara = G.P.co = 1;
            chiesto = B.turno;
            dice();
          }) || fu;
      });
    G.prima.before(b);
    const turno = () => (inizio = G.B() && !G.B().fine ? S.copia(G.B()) : null);
    turno();
    return {
      turno,
      /* la mano è cambiata: se si era chiesto in questo turno, il consiglio va avanti */
      mano: () => {
        if (!chiesto) return;
        via();
        clearTimeout(t);
        if (G.B() && G.B().turno === chiesto) t = setTimeout(dice, 420);
      },
      passa: () => {
        const B = G.B();
        chiudi();
        if (!inizio || !preso()) return;
        const s = S.sbaglio(inizio, B);
        inizio = null;
        if (!s || (s.c && !s.p)) return;
        G.P.er = [...(G.P.er || []), { f: G.piano, n: [...new Set(G.R.vivi(B).map(n => G.R.NEMICI[n.t].n))].slice(0, 2).join(" e "), c: s.c, p: s.p, q: s.q, L: s.L }].sort((a, b) => b.p - b.q - (a.p - a.q)).slice(0, 3);
      },
      chiudi
    };
  };
  const elenco = L => (L.length > 1 ? L.slice(0, -1).join(", ") + " e " + L[L.length - 1] : L[0]),
    /* a salita finita: le tre volte che è costato di più */
    salita = (p, nome) =>
      preso() && !p.st
        ? riquadro(
            "Dove hai perso vita",
            (p.er || []).map(x => {
              const c = !x.L.length ? "Senza giocare altro " : x.L.length > 4 ? "Con le carte che avevi " : `Con <b>${elenco(x.L.map(nome))}</b> `;
              return `<b>${x.f}, ${x.n}.</b> Hai perso ${x.p} di vita. ${c}${x.c ? "finiva lì" : x.q ? `ne perdevi ${x.q}` : "non perdevi niente"}.`;
            })
          )
        : "";

  /* ---------- SKATE DROP ----------
     Non si può fermare la corsa per chiedere: si accende prima, col tasto in alto o da chi ha appena perso. Da acceso parla dopo una caduta, la volta dopo che arriva la stessa cosa (chi salta davanti è quello di aiutanti.js).
     G = {el, R regole, Z: la corsa} */
  let skOn = false;
  const skate = G => {
    const K = PR.skate(G.R),
      V = { cad: [], vuoti: 0 },
      Z = G.Z,
      detti = {};
    let fu = null,
      t = 0,
      salto = null;
    const top = G.el.querySelector(".mvtop"),
      via = () => (clearTimeout(t), fu && fu.remove(), (fu = null)),
      dice = (a, p, ms, no) => {
        via();
        if (!no) {
          if (!Z.co) {
            if (!resta()) return spegni();
            usa();
            b.conta();
          }
          Z.co = Z.s.gara = 1;
        }
        fu = fumetto({ dove: G.el, k: "dpa-sk", t: a, p });
        t = setTimeout(via, ms);
      },
      mostra = () => b.setAttribute("aria-pressed", skOn),
      spegni = () => ((skOn = false), mostra(), via()),
      b = tasto("dpa-sm", () => {
        if (skOn) return spegni();
        if (!resta()) return dice("Per oggi i <b>consigli</b> sono finiti.", "", 2600, 1);
        skOn = true;
        mostra();
        dice("Consigli accesi.", "Se ne ricevi uno, la corsa non va nei record né in Gold Top.", 4200, 1);
      });
    top.querySelectorAll(".dpa-sm").forEach(e => e.remove());
    top.querySelector("[data-muto]").before(b);
    if (skOn && !resta()) skOn = false;
    mostra();
    const una = (k, a, p, ms = 3200) => skOn && !detti[k] && ((detti[k] = 1), dice(a, p, ms));
    return {
      get on() {
        return skOn;
      },
      /* l'ostacolo che l'ha già fatto cadere sta tornando */
      vede: c => skOn && dice(...K.consiglio(c), 9000),
      passato: () => (t = setTimeout(via, 250)),
      /* ogni fotogramma: quando è partito l'ultimo salto e quanto ha tenuto giù */
      dito: s => {
        if (s.ev.includes("salto")) salto = { x0: s.x0, t: 0, v: s.v, da: s.t };
        if (salto && s.tiene) salto.t = s.t - salto.da;
      },
      evento: e => {
        const s = Z.s;
        if (e === "cade" && s.colpa) V.cad.push([K.quale(s.colpa), K.colpa(s.colpa, salto && s.t - salto.da < 1.6 ? salto : { v: s.v })]), via();
        else if (e === "vuoto") V.vuoti++, una("vuoto", "<b>Non saltare a vuoto</b>.", "Ogni salto che non serve chiama la guardia.");
        else if (e === "addosso") una("addosso", "<b>Salta solo gli ostacoli</b>.", "Ognuno saltato bene la stacca.");
        else if (e.startsWith("birra") && s.ric <= 0) una("birra", "<b>Scorri a destra</b>.", "Con la spinta ti passa prima.");
      },
      perso: () => {
        via();
        b.remove();
        return { h: preso() ? riquadro("Dove hai sbagliato", K.riassunto(V)) : "", bt: !skOn && resta() && V.cad.length ? '<button type="button" class="btn k" data-consigli>Riprova coi consigli</button>' : "" };
      },
      chiudi: () => (via(), b.remove())
    };
  };
  const skAccendi = () => (skOn = true);
  return { acceso, preso, look, trap, lotta, salita, skate, skAccendi, resta };
})();
