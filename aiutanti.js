/* I DUE ASSISTENTI NEI GIOCHINI (Luca, 2 gen 2027: "un po' più presenti anche nei giochi come aiuto e suggerimenti"). Solo in Trap Ten e Skate Drop: in Drop the silence "già ci stanno".
   Non parlano e non spiegano: guardano, lasciano cadere una goccia, saltano per primi. Quello verde aiuta, calmo; quella gialla reagisce. Regole, punti e difficoltà non passano di qui.
   UTILI E NON FASTIDIOSI (Luca, 2 gen 2027): mai davanti al gioco; chi ignora un aiuto non lo riceve più fino al muro o alla corsa dopo; un tocco e chi è stato toccato se ne va finché l'app resta aperta ("jerks-aiuv").
   DRPAIU.coppia = i due in pagina (Trap Ten), DRPAIU.strada = i due disegnati sulla strada (Skate Drop). Si spengono dal "?" di Trap Ten e valgono per tutti e due i giochi ("jerks-aiu"); lei resta spenta anche se è stata spenta in Curiosity ("jerks-dpno") */
(() => {
  const NO = "jerks-aiu",
    leggi = k => {
      try {
        return localStorage.getItem(k);
      } catch (_) {
        return null;
      }
    },
    acceso = () => leggi(NO) !== "0",
    andati = () => {
      try {
        return sessionStorage.getItem("jerks-aiuv") || "";
      } catch (_) {
        return "";
      }
    },
    lui_ = () => !andati().includes("lui"),
    lei = () => !leggi("jerks-dpno") && !andati().includes("lei"),
    piano = () => matchMedia("(prefers-reduced-motion: reduce)").matches,
    VERDE = "#21e27c",
    GIALLO = "#ffb01f",
    FOTO = { lui: "goccia/felpa-verde.webp?v=96", lei: "goccia/droppina.webp?v=1" },
    foto = c => (window.DRPALL && window.DRPALL.look(c)) || FOTO[c], // col Drop Pass hanno il vestito del mese
    /* gli occhi di sempre, e le facce di lei (le stesse di droppina.js) */
    BASE = { lui: "M-23-11Q-16-14-4-14L15-15Q25-15 24-6Q22 6 14 11Q-2 18-15 12Q-25 5-23-11z", lei: "M-24-1C-21-13-9-19 4-18C16-17 24-12 33-9C28-4 26 0 24 4C19 13 10 17 0 17C-14 17-24 10-24-1z" },
    MEZZI = "M-27 0Q0-5 27 3Q22 21 0 21Q-23 20-27 0z",
    TONDI = "M0-23C16-23 25-12 25 0C25 13 15 23 0 23C-15 23-25 13-25 0C-25-12-16-23 0-23z",
    GIU = "M-26 6Q0 17 26 6Q0 24-26 6z",
    SU = "M-24 7Q-16-14 1-14Q18-14 24 7Q12-2 0-2Q-13-2-24 7z",
    UM = { storto: [MEZZI, TONDI], no: [MEZZI, MEZZI], oh: [TONDI, TONDI], dorme: [GIU, GIU], felice: [SU, SU] },
    POSTO = { lui: [186, 273], lei: [187, 273] };

  /* ---------- in pagina ---------- */
  const STILE = `.aiu{position:absolute;bottom:2px;z-index:1;width:clamp(44px,10.4dvh,92px);aspect-ratio:460/500;padding:0;border:0;background:none;overflow:hidden;cursor:pointer;-webkit-tap-highlight-color:transparent;-webkit-mask-image:linear-gradient(#000 82%,transparent);mask-image:linear-gradient(#000 82%,transparent)}
.aiu-lui{left:14px}.aiu-lei{right:14px}
.aiu>span{position:absolute;left:0;top:0;width:100%;aspect-ratio:460/552;transform-origin:50% 100%;animation:aiusu .5s cubic-bezier(.2,1.3,.4,1) both}
.aiu-lei>span{animation-delay:.12s}
.aiu img,.aiu svg{position:absolute;inset:0;width:100%;height:100%;object-fit:contain}
.aiu path{fill:#fff}
.aiu .oc{transition:transform .22s ease-out}
.aiu .bt{transform-box:fill-box;transform-origin:50% 50%}
.aiu:focus-visible{outline:2px solid #fff;outline-offset:-2px;border-radius:12px}
@keyframes aiusu{from{transform:translateY(104%)}}
.tt-ca.con-aiu{position:relative}.tt-ca.con-aiu>span:not(.tt-pr){align-self:start;padding-top:4px}
.tt-c.bagna::after{content:"";position:absolute;inset:5%;z-index:2;border-radius:50%;pointer-events:none;box-shadow:0 0 0 3px ${VERDE},0 0 18px ${VERDE};animation:aiuba 1.5s ease-in-out infinite alternate}
@keyframes aiuba{from{opacity:.55}to{opacity:1}}
.aiu-sp{display:block;width:100%;min-height:44px;padding:8px;border:0;background:none;color:#cfd8e2;font:inherit;font-size:15px;font-weight:750;text-decoration:underline;text-underline-offset:4px;cursor:pointer}
@media (min-aspect-ratio:1/1) and (max-height:519px){.aiu{display:none}}`;
  let messo = 0;
  const stile = () => {
    if (messo) return;
    messo = 1;
    const s = document.createElement("style");
    s.textContent = STILE;
    document.head.append(s);
  };
  /* dove = il riquadro in cui si affacciano, lui a sinistra e lei a destra */
  const coppia = dove => {
    stile();
    const E = {},
      figura = c => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "aiu aiu-" + c;
        b.tabIndex = -1;
        b.setAttribute("aria-hidden", "true");
        b.innerHTML = `<span><img src="${foto(c)}" alt="" draggable="false"><svg viewBox="0 0 460 552"><g class="oc">${POSTO[c].map((x, i) => `<g transform="translate(${x} 280)${i ? "" : " scale(-1 1)"}"><path class="bt" d="${BASE[c]}"/></g>`).join("")}</g></svg></span>`;
        dove.append(b);
        return b;
      };
    dove.classList.add("con-aiu");
    if (lui_()) E.lui = figura("lui");
    if (lei()) E.lei = figura("lei");
    const corpo = c => E[c] && E[c].firstChild,
      muovi = (c, k, o) => corpo(c) && !piano() && corpo(c).animate(k, o),
      umore = (c, u, ms) => {
        const e = E[c];
        if (!e) return;
        clearTimeout(e.t);
        e.u = u || "";
        e.querySelectorAll("path").forEach((p, i) => p.setAttribute("d", u ? UM[u][i] : BASE[c]));
        if (ms) e.t = setTimeout(umore, ms, c, "");
      },
      /* gli occhi vanno verso un punto dello schermo */
      guarda = p => {
        for (const c in E) {
          const o = E[c].querySelector(".oc");
          if (!p) o.style.transform = "";
          else {
            const r = E[c].getBoundingClientRect(),
              dx = p[0] - r.left - r.width / 2,
              dy = p[1] - r.top - r.height / 2,
              d = Math.hypot(dx, dy) || 1;
            o.style.transform = `translate(${(dx / d) * 20}px,${(dy / d) * 17}px)`;
          }
        }
      },
      salta = (c, n = 1) => muovi(c, [{ transform: "none" }, { transform: "scale(1.1,.84)", offset: 0.2 }, { transform: "translateY(-9%) scale(.95,1.08)", offset: 0.5 }, { transform: "scale(1.06,.93)", offset: 0.82 }, { transform: "none" }], { duration: 360, iterations: n, easing: "ease-out" }),
      scuote = c => muovi(c, [{ transform: "none" }, { transform: "rotate(-7deg)" }, { transform: "rotate(7deg)" }, { transform: "rotate(-5deg)" }, { transform: "none" }], { duration: 480 }),
      /* da dove parte la goccia: la punta del cappuccio */
      punta = c => {
        const r = (E[c] || E.lui || E.lei).getBoundingClientRect();
        return [r.left + r.width * (c === "lei" && E.lei ? 0.3 : 0.68), r.top + r.height * 0.12];
      },
      batte = setInterval(() => {
        if (document.hidden || piano()) return;
        for (const c in E) if (!E[c].u && Math.random() < 0.55) E[c].querySelectorAll(".bt").forEach(p => p.animate([{ transform: "scaleY(1)" }, { transform: "scaleY(.08)" }, { transform: "scaleY(1)" }], { duration: 170, delay: c === "lei" ? 260 : 0 }));
      }, 3100);
    return {
      E,
      umore,
      guarda,
      salta,
      scuote,
      punta,
      colore: c => (c === "lei" && E.lei ? GIALLO : VERDE),
      c: c => (E[c] ? c : "lui"),
      /* toccato: sgrana gli occhi, scende dietro al muro e non torna */
      manda: c => {
        const e = E[c];
        if (!e) return;
        umore(c, "oh");
        clearTimeout(e.t);
        delete E[c];
        e.style.pointerEvents = "none";
        try {
          sessionStorage.setItem("jerks-aiuv", andati() + c + ",");
        } catch (_) {}
        if (piano()) return e.remove();
        e.firstChild.animate([{ transform: "none" }, { transform: "translateY(-6%) scale(.96,1.06)", offset: 0.3 }, { transform: "translateY(106%)" }], { duration: 380, easing: "ease-in", fill: "forwards" });
        setTimeout(() => e.remove(), 400);
      },
      via: () => {
        clearInterval(batte);
        for (const c in E) clearTimeout(E[c].t), E[c].remove();
        dove.classList.remove("con-aiu");
      }
    };
  };

  /* ---------- TRAP TEN ----------
     Il gioco dice solo cosa succede; qui si decide chi si muove. G = {dove, aiuta: si può dare una mano in questo muro, stato() -> {fermo, mosse, sola, piu, lava, drop}, cassa() -> una delle due da unire, centro(i), tasto(nome), goccia(da, a, colore), vivo()} */
  const GUARDA = 9, // secondi fermi: lui gira gli occhi da quella parte
    GOCCIA = 18, // e poi ci lascia cadere una goccia, su una cassa sola
    SONNO = 50,
    VOLTE = 3; // gocce sulle casse, per ogni muro; se una viene ignorata non ne cadono altre
  const trap = G => {
    if (!acceso()) return null;
    const A = coppia(G.dove);
    let s = 0,
      date = 0,
      ferma = 0,
      bagnata = null,
      dr = 0;
    const asciuga = () => {
        bagnata && bagnata.classList.remove("bagna");
        bagnata = null;
      },
      sveglia = () => {
        A.E.lei && A.E.lei.u === "dorme" && A.umore("lei", "oh", 500);
        s = 0;
      },
      versa = (c, p, poi) => {
        if (!A.E[A.c(c)]) return;
        A.guarda(p);
        A.salta(A.c(c));
        /* col telefono di traverso non c'è posto per loro: la goccia cade da sopra */
        G.goccia(A.E[A.c(c)].offsetWidth ? A.punta(c) : [p[0], p[1] - 150], p, A.colore(c)).then(() => G.vivo() && poi && poi());
      },
      passo = () => {
        if (document.hidden || ferma || !G.vivo()) return;
        const o = G.stato();
        if (o.fermo) return;
        s++;
        /* il DROP è pieno e nessuno lo usa: lei non resiste */
        if (o.drop) {
          if (s === 12 && !dr++) versa("lei", G.tasto("drop"));
          return;
        }
        if (!o.mosse) {
          if ((o.piu || o.lava) && s === 4) versa("lui", G.tasto(o.piu ? "piu" : "lava"));
          return;
        }
        if (s === SONNO) A.umore("lei", "dorme");
        /* l'ultima coppia la illumina il gioco */
        if (o.sola || !G.aiuta || !A.E.lui || date >= VOLTE) return;
        if (s !== GUARDA && s !== GOCCIA) return;
        const i = G.cassa();
        if (i < 0) return;
        A.guarda(G.centro(i));
        if (s === GOCCIA) {
          date++;
          const b = G.casella(i);
          versa("lui", G.centro(i), () => {
            if (!b.isConnected || b.disabled || s < GOCCIA) return;
            asciuga();
            (bagnata = b).classList.add("bagna");
          });
        }
      },
      t = setInterval(passo, 1000);
    for (const c in A.E)
      A.E[c].addEventListener("click", e => {
        e.stopPropagation();
        A.manda(c);
        if (c === "lui") asciuga();
      });
    return {
      /* ha toccato una cassa: la guardano */
      tocca: p => (sveglia(), A.guarda(p)),
      sbaglia: () => (A.umore("lei", "no", 900), A.scuote("lei")),
      unite: ({ file, serie, pieno }) => {
        sveglia();
        /* ha unito altro: la goccia non serviva, e in questo muro non ne cadono più */
        if (bagnata && !bagnata.disabled) date = VOLTE;
        asciuga();
        if (file) A.umore("lei", "felice", 1400), A.salta("lei", Math.min(3, file + 1)), A.salta("lui");
        if (pieno) A.umore("lei", "oh", 900), setTimeout(() => G.vivo() && !ferma && versa("lei", G.tasto("drop")), file ? 900 : 350);
        else if (serie) A.umore("lei", "storto", 1300);
      },
      aggiunti: () => (sveglia(), asciuga(), A.umore("lei", "oh", 900)),
      vinto: () => ((ferma = 1), asciuga(), A.guarda(), A.umore("lui", "felice"), A.umore("lei", "felice"), A.salta("lui", 2), A.salta("lei", 4)),
      perso: () => ((ferma = 1), asciuga(), A.guarda([innerWidth / 2, innerHeight]), A.umore("lei", "storto"), A.scuote("lei")),
      chiudi: () => (clearInterval(t), asciuga(), A.via())
    };
  };

  /* ---------- SKATE DROP ----------
     Chi cade due volte sulla stessa cosa, la volta dopo trova lui lì davanti: salta per primo, nel punto e all'altezza giusti. La striscia verde per terra è quanto tenere giù il dito. Passata quella, se ne va.
     Lei arriva quando le guardie sono addosso e la spinta è pronta: fa col corpo il gesto del dito, da sinistra a destra */
  const IM = {};
  const figura = (c, px, u) => {
    const s = foto(c),
      k = s + px + (u || "");
    if (IM[k]) return IM[k];
    const f = (IM[s] = IM[s] || Object.assign(new Image(), { src: s }));
    if (!f.complete || !f.naturalWidth) return null;
    const t = document.createElement("canvas"),
      g = t.getContext("2d");
    t.width = px;
    t.height = Math.round((px * 528) / 440);
    g.drawImage(f, 0, 0, t.width, t.height);
    g.scale(t.width / 460, t.width / 460);
    g.fillStyle = "#fff";
    POSTO[c].forEach((x, i) => {
      g.save();
      g.translate(x, 280);
      i || g.scale(-1, 1);
      g.fill(new Path2D(u ? UM[u][i] : BASE[c]));
      g.restore();
    });
    return (IM[k] = t);
  };
  const DUE = 2, // cadute sulla stessa cosa prima che arrivi
    PRIMA = 0.5, // quanto salta prima di te, in secondi
    VEDE = 1.5,
    cad = {}, // {cosa: quante volte}, finché l'app è aperta
    inutile = {}, // {cosa: quante volte è caduto lo stesso, con lui davanti}
    nome = c => (c.nome ? "vuoto" : c.c ? c.c + (c.c === "onda" ? c.k : "") : "pozza") + Math.round((c.tiene || 0) * 100);
  const strada = {
    pronti: () => (acceso() || window.DRPALL) && (figura("lui", 2), figura("lei", 2)),
    sbaglia: c => c && c.tiene && (cad[nome(c)] = (cad[nome(c)] || 0) + 1),
    /* d = {g, R, Z, K, DP, X, Y, dt, W, H} . Solo disegno: non legge il dito e non cambia la corsa */
    disegna: d => {
      const { Z } = d,
        al = Z.all && Z.all.on; // coi consigli del Drop Pass accesi lui c'è sempre
      if (!acceso() && !al) return;
      const s = Z.s,
        o = (Z.aiu ||= { n: 0, lei: 0, ult: -99 });
      if (lui_() || al) lui(d, s, o, al ? Z.all : null);
      if (acceso() && lei()) gesto(d, s, o);
    }
  };
  const lui = ({ g, R, Z, K, DP, X, Y, dt }, s, o, al) => {
    const p = Z.p;
    if (!o.c) {
      if (s.cad > 0 || s.volo || (s.turbo > 0 && (p.sk || 0).forza)) return;
      /* la prossima cosa da saltare, se è una di quelle */
      let m = null;
      for (const L of [p.cose, p.buche, p.bagni]) for (const c of L) if (!c.su && !c.rotta && c.tiene && c.x > s.x && c.x < s.x + 1400 && (!m || c.x < m.x)) m = c;
      if (!m || (cad[nome(m)] || 0) < (al ? 1 : DUE) || (!al && inutile[nome(m)] > 1)) return;
      const v = s.v,
        x0 = m.nome ? m.x - v * 0.05 : m.x + m.w / 2 - v * R.cima(m.tiene),
        fra = (x0 - s.x) / v;
      if (fra > (al ? VEDE + 0.6 : VEDE) || fra < PRIMA + 0.25) return;
      Object.assign(o, { c: m, x0, v, t: 0, cadute: s.cadute + (s.bagnate || 0), h: R.terra(p, x0)[0], y: 0, tr: [] });
      al && al.vede(m);
    }
    o.t += dt;
    const c = o.c,
      salto = PRIMA - (o.x0 - s.x) / o.v, // secondi da quando è partito
      tot = R.volo(c.tiene),
      u = K,
      nasce = Math.min(1, o.t / 0.22);
    if (s.x > c.x + c.w + 40 || s.cad > 0) {
      /* passata bene: la lezione è finita, ce ne vorrebbero altre due cadute */
      if (s.cadute + (s.bagnate || 0) === o.cadute) cad[nome(c)] = 0;
      else inutile[nome(c)] = (inutile[nome(c)] || 0) + 1;
      o.c = null;
      al && al.passato();
      return;
    }
    g.save();
    /* quanto tenere giù: una striscia di vernice, lunga quanto il dito. Sul vuoto non c'è strada: lì basta il bordo */
    const lunga = c.nome ? 0 : o.v * c.tiene,
      fatta = Math.max(0, Math.min(1, (s.x - o.x0) / Math.max(1, lunga)));
    g.lineCap = "round";
    for (const [col, l, a] of [["#06150d", 17, 0.9], [VERDE, 11, 0.8], ["#eafff3", 11, 1]]) {
      const k = a === 1 ? fatta : 1;
      if (!k) continue;
      g.globalAlpha = a * nasce;
      g.strokeStyle = col;
      g.lineWidth = l * u;
      g.beginPath();
      for (let i = 0; i <= 8; i++) {
        const x = o.x0 + lunga * k * nasce * (i / 8);
        g.lineTo(X(x) + (i ? 0.01 : 0), Y(R.terra(p, x)[0]) + 7 * u);
      }
      g.stroke();
    }
    /* la curva che ha fatto: gocce appese */
    const giu = tt => o.h + R.arcoA(tt, c.tiene);
    g.fillStyle = VERDE;
    for (let tt = 0.06; tt < Math.min(salto, tot) - 0.03; tt += 0.07) {
      g.globalAlpha = 0.85;
      g.beginPath();
      g.arc(X(o.x0 + o.v * tt), Y(giu(tt) + 26), 5 * u, 0, 7);
      g.fill();
    }
    /* lui */
    const inAria = salto > 0 && salto < tot,
      dopo = Math.max(0, salto - tot),
      x = o.x0 + o.v * Math.max(0, Math.min(salto, tot)),
      terra = R.terra(p, x)[0],
      y = inAria ? Math.max(giu(salto), terra) : salto <= 0 ? o.h : Math.max(0, terra),
      carica = salto > -0.16 && salto <= 0 ? 1 + salto / 0.16 : 0,
      vy = inAria ? (R.arcoA(Math.min(tot, salto + 0.02), c.tiene) - R.arcoA(salto, c.tiene)) / 0.02 : 0,
      st = inAria ? Math.min(0.16, Math.abs(vy) / 5200) : -0.2 * carica - 0.35 * Math.min(1, dopo / 0.18),
      w = 84 * u,
      h = (w * 528) / 440,
      esce = Math.max(0, 1 - dopo / 0.22),
      im = figura("lui", Math.round(w * DP));
    if (im && esce > 0) {
      g.globalAlpha = 0.9 * nasce;
      g.fillStyle = "#118a4a";
      g.beginPath();
      g.ellipse(X(x), Y(inAria ? terra : y) + 7 * u, w * (inAria ? 0.32 : 0.5), 6 * u, 0, 0, 7);
      g.fill();
      g.globalAlpha = esce;
      g.translate(X(x), Y(y) + 7 * u);
      g.rotate(inAria ? Math.max(-0.2, Math.min(0.2, -vy / 4200)) : 0);
      g.scale((1 - st * 0.7) * (0.7 + 0.3 * nasce), (1 + st) * nasce * (dopo ? esce : 1));
      g.drawImage(im, -w / 2, -h, w, h);
    }
    g.restore();
  };
  const QUANTE = 2,
    OGNI = 14,
    DURA = 1.15;
  const gesto = ({ g, Z, DP, dt, W, H }, s, o) => {
    if (!o.g) {
      if (Z.mano || o.lei >= QUANTE || s.guai < 0.5 || s.ric > 0 || s.cad > 0 || s.volo || s.turbo > 0 || s.fine || s.x > Z.p.fine - 900 || s.t - o.ult < OGNI || s.t - (o.sp || -99) < OGNI) return;
      o.lei++;
      o.ult = s.t;
      o.g = 1e-3;
    }
    if (s.spi > 0) o.sp = s.t;
    o.g += dt / DURA;
    if (o.g >= 1) o.lei = QUANTE; // non l'ha seguita: in questa corsa non torna
    if (o.g >= 1 || s.cad > 0 || s.spi > 0) return void (o.g = 0);
    const k = Math.max(0, Math.min(1, (o.g - 0.12) / 0.55)),
      q = k * k * (3 - 2 * k),
      a = Math.min(1, o.g / 0.12) * Math.min(1, (1 - o.g) / 0.2),
      x0 = W * 0.24,
      x = x0 + q * Math.min(W * 0.5, 420),
      w = Math.min(74, H * 0.11),
      h = (w * 528) / 440,
      y = Z.y0 + (H - Z.y0) * 0.56 + h / 2,
      im = figura("lei", Math.round(w * DP), "oh");
    if (!im) return;
    g.save();
    g.setTransform(DP, 0, 0, DP, 0, 0);
    g.globalAlpha = a;
    const c = g.createLinearGradient(x0, 0, x + 1, 0);
    c.addColorStop(0, "rgba(255,176,31,0)");
    c.addColorStop(1, GIALLO);
    g.strokeStyle = c;
    g.lineCap = "round";
    [0.3, 0.62].forEach((v, i) => {
      g.lineWidth = i ? 15 : 8;
      g.beginPath();
      g.moveTo(x0 + i * 14, y - h * (1 - v));
      g.lineTo(x + 0.1, y - h * (1 - v));
      g.stroke();
    });
    g.translate(x, y);
    g.transform(1, 0, -0.22 * Math.sin(Math.PI * k), 1, 0, 0);
    g.drawImage(im, -w / 2, -h, w, h);
    g.restore();
  };

  window.DRPAIU = {
    acceso: () => acceso() && !(andati().includes("lui") && andati().includes("lei")),
    accendi: si => {
      try {
        si && sessionStorage.removeItem("jerks-aiuv");
        si ? localStorage.removeItem(NO) : localStorage.setItem(NO, "0");
      } catch (_) {}
    },
    trap,
    strada,
    stile
  };
})();
