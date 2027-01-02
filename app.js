{
  const RIT = {};
  /* id -> [ultima uscita prima del ritorno, chi è tornato se non è l'artista del pezzo], per Drop News */ const ORA = {};
  /* id -> momento esatto di uscita, per "Usciti questa settimana" */ let V = [],
    VA = [],
    VN = [],
    DV = [],
    /* CZ = clip di DROP CURIOSITY, DZ = DV + CZ: solo il motore del DROP legge DZ, così le clip non entrano in classifiche, gusti, ricerca e DROP normale */ CZ = [],
    DZ = [],
    U25 = [];
  /* VA = solo Archivio (Luca, 25 dic 2026: "in archivio buttaci tutto"): chi ha compiuto 48 anni. Si vede nella pagina Archivio e nella ricerca, mai in Home o DROP. VN = i pezzi che stanno SOLO in Drop Lava (soloLava). DV = quello che possono suonare i DROP: V e in coda VN, stessi posti di V */ const byId =
    id => DV.find(v => v[0] === id) || VA.find(v => v[0] === id);
  (() => {
    let S;
    try {
      S = new Set(JSON.parse(localStorage.getItem("jerks-seen") || "[]"));
    } catch (_) {
      S = new Set();
    }
    try {
      localStorage.setItem("jerks-chn", S.size);
    } catch (_) {}
    window.zapSeenHas = id => S.has(id);
    window.zapSeenTutti = () => [...S];
    window.zapSeenMetti = a => {
      S = new Set(a);
      try {
        localStorage.setItem("jerks-seen", JSON.stringify([...S]));
        localStorage.setItem("jerks-chn", S.size);
      } catch (_) {}
    };
    window.zapSeenAdd = id => {
      if (!id || S.has(id)) return;
      S.add(id);
      try {
        localStorage.setItem("jerks-seen", JSON.stringify([...S]));
        localStorage.setItem("jerks-chn", S.size);
      } catch (_) {}
      window.zapCount && window.zapCount();
      window.zapMemPush && window.zapMemPush();
    };
  })();
  (() => {
    const fix = () => {
      const d = document.createElement("div");
      d.style.cssText =
        "position:fixed;top:0;left:0;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px);visibility:hidden";
      document.documentElement.appendChild(d);
      const cs = getComputedStyle(d),
        t = parseFloat(cs.paddingTop) || 0,
        b = parseFloat(cs.paddingBottom) || 0;
      d.remove();
      const sa = ["standalone", "fullscreen", "minimal-ui"].some(m => matchMedia("(display-mode: " + m + ")").matches);
      const gap = screen.height - innerHeight;
      const R = document.documentElement.style;
      if (/Android/i.test(navigator.userAgent) && sa && t === 0) {
        R.setProperty("--sat", "32px");
        R.setProperty("--sab", b ? b + "px" : gap < 60 ? "48px" : "0px");
      } else {
        R.removeProperty("--sat");
        R.removeProperty("--sab");
      }
      window.zapDiag = { VER, t, b, gap, sh: screen.height, ih: innerHeight, sa, fb: R.getPropertyValue("--sat") };
    };
    fix();
    addEventListener("resize", fix);
    addEventListener("load", fix);
    window.zapShowDiag = () => {
      fix();
      const z = window.zapDiag || {};
      const o = document.createElement("pre");
      o.style.cssText =
        "position:fixed;left:10px;right:10px;top:40%;z-index:99;background:#fff;color:#000;padding:14px;font:16px monospace;border:3px solid #000;white-space:pre-wrap";
      o.textContent = JSON.stringify(z, null, 1);
      o.addEventListener("click", () => o.remove());
      $("zap").appendChild(o);
    };
    addEventListener("hashchange", () => {
      if (location.hash === "#diag") window.zapShowDiag();
    });
    document.addEventListener(
      "input",
      e => {
        if ((e.target.id === "hq" || e.target.id === "sq2") && e.target.value.trim().toLowerCase() === "diag") {
          e.target.value = "";
          e.target.blur();
          window.zapShowDiag();
        }
      },
      true
    );
  })();
  /* Una foto che non arriva riprova da sola (Luca, 31 dic 2026: due Leggendarie rimaste con la sagoma vuota). Prima bastava un attimo senza rete e restava nascosta per sempre. Riprova dopo 1,5, 5, 15 e 40 secondi, e quando torna la rete o si riapre l'app; l'indirizzo cambia di poco, sennò il telefono ridà l'errore che ha in memoria. Intanto si vede il fondo della carta, mai il segno di foto rotta */
  const NIENTE = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7",
    ferme = new Map(),
    altroIndirizzo = (u, n) => {
      if (/googleusercontent\.com/.test(u)) return u.replace(/=([sw])(\d+)/, (_, k, l) => `=${k}${+l - n}`);
      return u + (u.includes("?") ? "&" : "?") + "r=" + n;
    },
    riprovaOra = t => {
      const f = ferme.get(t);
      if (!f) return;
      clearTimeout(f.ti);
      f.ti = 0;
      if (!t.isConnected) return ferme.delete(t);
      if (f.n === 2) t.removeAttribute("crossorigin"); // se è quello che non va, la foto arriva lo stesso, con la maschera
      t.src = altroIndirizzo(f.u, ++f.n);
    },
    /* true = ci pensa lui */ riprova = t => {
      const f = ferme.get(t) || { u: t.src, n: 0 };
      if (!/^https:\/\/(yt3\.googleusercontent|i\.ytimg)\.com\//.test(f.u) && !f.u.startsWith(location.origin)) return false;
      ferme.set(t, f);
      t.src = NIENTE;
      clearTimeout(f.ti);
      f.ti = f.n < 4 ? setTimeout(riprovaOra, [1500, 5000, 15000, 40000][f.n], t) : 0;
      return true;
    },
    tutteFerme = () => {
      if (document.hidden) return;
      [...ferme].forEach(([t, f]) => {
        if (t.src !== NIENTE) return;
        f.n %= 4;
        riprovaOra(t);
      });
    };
  addEventListener("online", () => setTimeout(tutteFerme, 800));
  document.addEventListener("visibilitychange", tutteFerme);
  /* la sagoma che ritaglia il volto: se non arriva il volto non si vede, e il foglio di stile non riprova né avvisa. La si chiede anche da qui */
  const sagome = new Map(),
    /* Safari ridà l'indirizzo con le barre rovesciate (oro\\/leg\\/...): si tolgono */
    dovSagoma = e => (/url\(["']?([^"')]+)/.exec(e.style.getPropertyValue("--m").replace(/\\/g, "")) || [])[1],
    sagoma = t => {
      const e = t.closest('[style*="--m:"]'),
        u = e && dovSagoma(e);
      if (!u) return;
      if (!sagome.has(u))
        sagome.set(
          u,
          new Promise(ok => {
            const va = n => {
              const i = new Image(),
                v = n ? altroIndirizzo(u, n) : u;
              i.onload = () => ok(v);
              i.onerror = () => (n < 6 ? setTimeout(va, 1500 * 2 ** n, n + 1) : (sagome.delete(u), ok(u)));
              i.src = v;
            };
            va(0);
          })
        );
      sagome.get(u).then(v => v !== u && e.style.setProperty("--m", `url(${v})`));
    };
  /* LEGGENDARIE: appena foto e sagoma ci sono, il volto si ritaglia una volta sola e diventa un'immagine normale. La maschera del foglio di stile su Safari si perdeva quando la carta tornava sullo schermo, e restava un buco grigio (iPhone di Luca, 31 dic 2026: rifatto col motore di Safari). Se qualcosa non va resta la maschera */
  const tagliate = new Map(),
    immagine = u =>
      new Promise((ok, no) => {
        const i = new Image();
        i.onload = () => ok(i);
        i.onerror = no;
        i.src = u;
      }),
    ritaglia = t => {
      const m = dovSagoma(t);
      if (!m || !t.crossOrigin || !sagome.has(m)) return;
      const k = m.split("?")[0];
      if (!tagliate.has(k))
        tagliate.set(
          k,
          sagome
            .get(m)
            .then(immagine)
            .then(s => {
              const L = Math.min(720, t.naturalWidth),
                c = document.createElement("canvas"),
                x = c.getContext("2d", { willReadFrequently: true });
              c.width = c.height = L;
              x.drawImage(t, 0, 0, L, L);
              /* gli stessi toni del foglio di stile: contrast(.97) saturate(.93) sepia(.05) */
              const I = x.getImageData(0, 0, L, L),
                d = I.data;
              for (let i = 0; i < d.length; i += 4) {
                let r = d[i] * 0.97 + 3.8,
                  g = d[i + 1] * 0.97 + 3.8,
                  b = d[i + 2] * 0.97 + 3.8;
                const l = (0.213 * r + 0.715 * g + 0.072 * b) * 0.07;
                r = r * 0.93 + l;
                g = g * 0.93 + l;
                b = b * 0.93 + l;
                d[i] = 0.9696 * r + 0.0385 * g + 0.0095 * b;
                d[i + 1] = 0.0175 * r + 0.9843 * g + 0.0084 * b;
                d[i + 2] = 0.0136 * r + 0.0267 * g + 0.9566 * b;
              }
              x.putImageData(I, 0, 0);
              x.globalCompositeOperation = "destination-in";
              x.drawImage(s, 0, 0, L, L);
              return new Promise((ok, no) => c.toBlob(b => ((c.width = 0), b ? ok(URL.createObjectURL(b)) : no(Error("vuota"))), "image/png"));
            })
            .catch(e => {
              tagliate.delete(k);
              console.warn("ritaglio", e);
            })
        );
      tagliate.get(k).then(async u => {
        if (!u) return;
        const n = await immagine(u).catch(() => null);
        if (!n) return;
        n.alt = "";
        n.className = "tg";
        /* si cambia solo quando è pronta, così non lampeggia */
        if (n.decode) await n.decode().catch(() => {});
        if (t.isConnected) t.replaceWith(n);
      });
    };
  document.addEventListener(
    "load",
    e => {
      const t = e.target;
      if (!t || t.tagName !== "IMG" || t.src === NIENTE || t.classList.contains("tg")) return;
      ferme.delete(t);
      sagoma(t);
      if (t.closest(".lgf")) ritaglia(t);
    },
    true
  );
  /* con poca rete una foto può restare a metà senza dare errore: se una carta che stai guardando aspetta da più di dieci secondi, si richiede */
  const lente = new WeakMap();
  setInterval(() => {
    if (document.hidden) return;
    document.querySelectorAll(".lgf img, .dc .r img").forEach(t => {
      if (t.complete || ferme.has(t)) return;
      const b = t.getBoundingClientRect();
      if (!b.width || b.bottom < 0 || b.top > innerHeight || b.right < 0 || b.left > innerWidth) return;
      const n = (lente.get(t) || 0) + 1;
      lente.set(t, n);
      if (n === 3) riprova(t), riprovaOra(t);
    });
  }, 5000);
  document.addEventListener(
    "load",
    e => {
      const t = e.target;
      if (!t || t.tagName !== "IMG" || !/i\.ytimg\.com\/vi\//.test(t.src) || t.naturalWidth > 120 || t.closest(".ins")) return;
      if (t.srcset) return t.removeAttribute("srcset");
      const m = t.src.match(/\/vi\/([\w-]{11})\/([\w]+)\.jpg/);
      if (!m) return;
      if (m[2] !== "hq2" && m[2] !== "oar2") {
        t.src = "https://i.ytimg.com/vi/" + m[1] + "/hq2.jpg";
      } else if (m[2] === "oar2") {
        t.src = "https://i.ytimg.com/vi/" + m[1] + "/hqdefault.jpg";
      } else t.style.visibility = "hidden";
    },
    true
  );
  document.addEventListener(
    "error",
    e => {
      const t = e.target;
      if (t && t.tagName === "IMG") {
        if (t.srcset) return t.removeAttribute("srcset");
        if (t.dataset.fb) {
          const f = t.dataset.fb;
          delete t.dataset.fb;
          t.src = f;
          return;
        }
        if (t.dataset.hq) return; // ha già la sua riserva, qui sotto
        if (riprova(t)) return;
        t.style.visibility = "hidden";
      }
    },
    true
  );
  /* Le cose pesanti che servono dopo (il player di YouTube, le cornici delle carte) aspettano: finita la sigla, e quando nessuno tocca o scorre da più di un secondo. Una alla volta. Comunque entro 12 secondi */
  let mosso = 0;
  const calme = [];
  ["touchstart", "touchmove", "pointerdown", "wheel", "scroll"].forEach(k => addEventListener(k, () => (mosso = performance.now()), { passive: true, capture: true }));
  const quiete = f => {
    calme.push([f, performance.now() + 12000]);
    if (calme.length === 1) setTimeout(provaQ, 1200);
  };
  const provaQ = () => {
    const [f, max] = calme[0],
      ora = performance.now();
    if (ora < max && (document.getElementById("in") || ora - mosso < 1200)) return setTimeout(provaQ, 300);
    calme.shift();
    f();
    if (calme.length) setTimeout(provaQ, 2500);
  };
  /* Aggiornamento da soli. Se arriva ancora la pagina vecchia si riprova, sempre più di rado: mai in tondo, mai fermi alla vecchia */
  /* di quanto sbaglia l'orologio del telefono rispetto al sito: serve ai segreti, che valgono solo nel loro anno */ let scarto = 0;
  const quale = () =>
      fetch("version.json?t=" + Date.now(), { cache: "no-store" })
        .then(r => {
          const d = Date.parse(r.headers.get("date")) - Date.now();
          if (Math.abs(d) > 6e5 !== !!scarto) {
            scarto = scarto ? 0 : d;
            dispatchEvent(new Event("drp-ora"));
          }
          return r.json();
        })
        .then(j => String(j.v)),
    PAUSE = [0, 60e3, 3e5, 9e5, 36e5];
  const prendi = v => {
    if (!(+v > +VER)) return false;
    let r;
    try {
      r = JSON.parse(sessionStorage.getItem("jerks-agg") || "{}");
      if (r.v !== v) r = { v, n: 0, t: 0 };
      if (Date.now() - r.t < PAUSE[Math.min(r.n, 4)]) return false;
      sessionStorage.setItem("jerks-agg", JSON.stringify({ v, n: r.n + 1, t: Date.now() }));
    } catch (_) {
      r = { n: 0 };
      if ((new URLSearchParams(location.search).get("v") || "") === v) return false;
    }
    location.replace(location.pathname + "?v=" + v + (r.n ? "." + r.n : "") + location.hash);
    return true;
  };
  /* dove si voleva arrivare, prima che la pagina cambi l'indirizzo */ const natoA = location.hash;
  if ((new URLSearchParams(location.search).get("v") || "").split(".")[0] === VER)
    history.replaceState(history.state, "", location.pathname + location.hash);
  quale()
    .then(prendi)
    .catch(() => {});
  // Un brano vive un anno esatto dal giorno di uscita (campo "uscita", AAAA-MM-GG), due se catalogo.json lo segna in "due" (lo decide aggiorna/comune.py): dopo, sparisce da solo.
  const MESI = [
    "gennaio",
    "febbraio",
    "marzo",
    "aprile",
    "maggio",
    "giugno",
    "luglio",
    "agosto",
    "settembre",
    "ottobre",
    "novembre",
    "dicembre"
  ];
  const dayN = (y, m, d) => Date.UTC(y, m - 1, d) / 864e5;
  const DUE = new Set(),
    GRANDI = new Set(),
    dura = x => daysLeft(x.uscita, DUE.has(idOf(x.link)) ? 2 : 1) > 0;
  const daysLeft = (u, anni = 1) => {
    const p = /^(\d{4})-(\d\d)-(\d\d)$/.exec(u || "");
    if (!p) return 0;
    const n = new Date(),
      today = dayN(n.getFullYear(), n.getMonth() + 1, n.getDate());
    return dayN(+p[1], +p[2], +p[3]) > today ? 0 : dayN(+p[1] + anni, +p[2], +p[3]) - today;
  };
  const monthOf = u => {
    const m = MESI[+u.slice(5, 7) - 1];
    return m[0].toUpperCase() + m.slice(1) + " " + u.slice(0, 4);
  };
  const leftTxt = n => (n === 1 ? "ultimo giorno" : "ancora " + n + " giorni");
  // Direzione artistica di Luca: questi artisti non entrano mai, nemmeno nei duetti.
  // I riferimenti di Luca: restano casuali, ma escono più spesso in DROP e nelle file della Home.
  const CUORE = /22simba|\b18K\b|\bMacello\b|\bANNA\b|\bSayf\b|\bOlly\b/;
  const VIA = /sal da vinci|gigi d.?alessio|brancale|bambole di pezza|santa ?marea|\brob\b|\blevante\b|margherita vicario|la ni[ñn]a\b/i;
  /* Mai più, duetti compresi (Luca, 27 dic 2026). Nome esatto: "Emma" esce, "Emma Nolde" resta. Lo leggono anche gli script in aggiorna/ */
  const MAI = new Set(
      "achille lauro|aiello|alborosie|alessandra amoroso|alessio bernabei|annalisa|baby k|bella espo|biagio antonacci|clementino|cosmo|cristiano malgioglio|delia|dj gruff|dolcenera|elettra lamborghini|emma|emma marrone|enzo avitabile|ermal meta|fabri fibra|francesco gabbani|fred de palma|fred depalma|gabbani|francesco renga|renga|gianna nannini|gio evan|giordana angi|giorgia|giusy ferreri|ivana spagna|spagna|ivan granatino|j ax|laura pausini|le vibrazioni|leo gassmann|ligabue|luciano ligabue|lina simons|low low|lowlow|lucariello|luk3|malika ayane|mannarino|marco masini|masini|maria antonietta|michele bravi|mina|mina mazzini|myss keta|miss keta|noemi|nu genea|orietta berti|ornella vanoni|paola iezzi|paola turci|patrizio|patrizio esposito|patty pravo|planet funk|raf|rocco hunt|rose villain|subsonica|the kolors|the zen circus|zen circus|tiromancino|tiziano ferro|tommaso paradiso|tropico|nancy coppola".split(
        "|"
      )
    ),
    /* Gli stessi nomi passano di qui migliaia di volte all'apertura: si calcolano una volta sola */ ricorda = f => {
      const m = new Map();
      return s => {
        let r = m.get(s);
        if (r === undefined) m.set(s, (r = f(s)));
        return r;
      };
    },
    nomeP = ricorda(s =>
      s
        .toLowerCase()
        .replace(/¥/g, "y")
        .normalize("NFKD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, " ")
        .trim()
    ),
    /* CHI HA CHIESTO DI USCIRE (Luca, 31 dic 2026: "lasciamolo senza volto e basta", "carta ritirata"). Sparisce da tutta l'app come gli esclusi. La carta di chi l'ha già vinta resta, perché le carte non scadono mai, ma senza volto, nome e numeri: "Carta ritirata". I nomi li mette il comando "Artista che chiede di uscire" (aggiorna/ritira.py), che toglie anche foto e sagome: mai a mano. Conta solo il nome intero: "ANNA" non tocca "Anna Carol" */
    TOLTI = new Set("nancy coppola"
        .split("|")
        .filter(Boolean)
    ),
    ritirato = a => TOLTI.size > 0 && TOLTI.has(nomeP(a)),
    tolto = (a, t = "") =>
      TOLTI.size > 0 &&
      (ritirato(a) ||
        (a + "," + ((/\b(?:feat|ft|con)\b\.?(.*)$/i.exec(t) || [])[1] || ""))
          .split(/\s*(?:,|&|\/|\+|[()[\]]|\bfeat\b\.?|\bft\b\.?|\bcon\b|\bx\b|\se\s)\s*/i)
          .some(ritirato)),
    maiPiu = (a, t = "") =>
      tolto(a, t) ||
      (a + "," + ((/\b(?:feat|ft)\b\.?(.*)$/i.exec(t) || [])[1] || ""))
        .split(/\s*(?:,|&|\/|\bfeat\b\.?|\bft\b\.?|\bcon\b|\bx\b)\s*/i)
        .some(n => MAI.has(nomeP(n)));
  const FUORI = {
    test: s => VIA.test(s) || maiPiu(s),
    frase: s => {
      const t = " " + nomeP(s).replace(/emma nolde|mina vagante/g, "") + " ";
      return VIA.test(s) || ritirato(s) || [...MAI].some(n => t.includes(" " + n + " "));
    }
  };
  // Lo stesso, ma per DROP PUNK (#punk): genere "Pop-Punk", solo video veri. Nei dati "drop":true = in tutti e due i DROP, "drop":"punk" = solo in DROP PUNK.
  /* INDIETANO, l'indie napoletano (Luca, 25 dic 2026): indietano.json = {giro:[{nome, di:[membri], foto = immagine del canale YouTube ufficiale o "", link:[[scritta, indirizzo ufficiale]]}]}.
   Nella sezione entra il genere "Indietano" e ogni pezzo dove compare uno del giro. "drop":"indietano" = solo in #indietano, come "punk"; in DROP LAVA passano anche i "drop":true di altri generi con uno del giro. */
  /* I tipi di video, nell'ordine in cui si vedono nelle pagine Pop-Punk e Indietano e nei tasti in cima a DROP PUNK e DROP LAVA */ const TIPL =
      ["Video ufficiali", "Live", "Documentari", "Interviste", "Da ascoltare"],
    tipoV = v => ({ live: "Live", story: "Documentari", talk: "Interviste" })[v[5]] || (v[17] ? "Da ascoltare" : "Video ufficiali");
  let IND = { giro: [] };
  const nomiS = ricorda(s => s.split(/\s*(?:,|&|\+|\bfeat\.?)\s*/)),
    nomiV = v => nomiS(v[2]),
    delGiro = v => nomiV(v).filter(a => IND.giro.some(g => g.nome === a)),
    ind = v => v[5] !== "short" && (v[10] === "Indietano" || delGiro(v).length > 0);
  const indP = dati("indietano")
    .then(j => {
      if (j && Array.isArray(j.giro)) IND = { giro: j.giro.filter(g => g && g.nome && !FUORI.test(g.nome)) };
    })
    .catch(() => {});
  /* TRAP ZONE (Luca, 28 dic 2026): trap.json = {artisti:[nomi], dentro:[id], fuori:[id]}. Nei dati la trap ha genere "Rap" come tutto il resto: qui passa ogni pezzo Rap dove compare uno degli artisti in elenco, quindi anche quelli aggiunti in automatico. "dentro" e "fuori" correggono un pezzo solo */
  let TRP = { a: new Set(), si: new Set(), no: new Set() };
  const trap = v => !TRP.no.has(v[0]) && (TRP.si.has(v[0]) || (v[10] === "Rap" && nomiV(v).some(a => TRP.a.has(nomeP(a)))));
  /* POP-PUNK ITALY si allarga (Luca, 29 dic 2026: "emo punk, emo trap puro, qualche sfumatura del genere che va attraverso il pop punk"): punk.json = {emo:[nomi], emotrap:[nomi]}.
   "emo" = chi, tra i pezzi di genere "Pop-Punk", sta nella fila Emo punk. "emotrap" = artisti di altri generi (Rap, Pop) che entrano anche qui e restano dove sono, Trap Zone compresa: conta il primo nome del pezzo. */
  /* "spinta" = gli artisti che Luca vuole vedere ovunque nel Pop-Punk (30 dic 2026: "Naska lo devi super spammare su pop punk", "e spamma anche tanto Panetti"): il pezzo in evidenza, una fila tutta loro e un posto fisso in DROP PUNK. Conta solo dove si vedono: numeri e classifiche restano quelli veri. */ let PNK = { emo: new Set(), trap: new Set(), su: [] };
  const emoT = v => PNK.trap.has(nomeP(nomiV(v)[0])),
    punk = v => v[10] === "Pop-Punk" || (emoT(v) && !v[20]);
  const spinto = (v, S = PNK.su) => punk(v) && nomiV(v).some(a => S.some(b => nomeP(b) === nomeP(a)));
  const punkP = dati("punk")
    .then(j => {
      if (j) PNK = { emo: new Set((j.emo || []).map(nomeP)), trap: new Set((j.emotrap || []).map(nomeP)), su: j.spinta || [] };
    })
    .catch(() => {});
  const trapP = dati("trap")
    .then(j => {
      if (j && Array.isArray(j.artisti))
        TRP = { a: new Set(j.artisti.map(nomeP)), si: new Set(j.dentro || []), no: new Set(j.fuori || []) };
    })
    .catch(() => {});
  /* DROP LAVA (Luca, 28 dic 2026: "inserisci tutti i cantanti napoletani", poi sceglie lui chi togliere): napoli.json = {artisti:[nomi], neomelodici:[nomi], mostraNeomelodici: true, dentro:[id], fuori:[id]}. Passa ogni pezzo dove compare uno in elenco, di qualunque genere, quindi anche quelli aggiunti in automatico, più tutto il giro Indietano. Togliere un nome dall'elenco lo toglie da qui e lo lascia nel resto dell'app.
   "La roba che sta in Drop Lava, a meno che non abbia numeri esagerati, sta solo in Drop Lava" (Luca, 28 dic 2026): sotto "soglia" mi piace (li conta GitHub: colonna "gr" di catalogo.json) il pezzo sta in VN, cioè in Drop Lava, Indietano e ricerca, e in nessun'altra fila, pagina o DROP. Si conta pezzo per pezzo: chi supera la soglia esce da solo nel resto dell'app. Il pezzo di un altro (Jovanotti & Samurai Jay) resta anche a casa sua: conta il primo nome.
   I neomelodici stanno sempre e solo in Drop Lava, nella loro fila. Con "mostraNeomelodici": false spariscono tutti insieme. */
  let NPL = { soglia: 0, a: new Set(), neo: new Set(), neoOn: true, si: new Set(), no: new Set() };
  const lava = v =>
      !NPL.no.has(v[0]) &&
      (NPL.si.has(v[0]) ||
        v[10] === "Indietano" ||
        delGiro(v).length > 0 ||
        nomiV(v).some(a => NPL.a.has(nomeP(a)) || (NPL.neoOn && NPL.neo.has(nomeP(a))))),
    neom = v => NPL.neo.has(nomeP(nomiV(v)[0])),
    diNapoli = v => v[10] === "Indietano" || NPL.a.has(nomeP(nomiV(v)[0])) || IND.giro.some(g => g.nome === nomiV(v)[0]),
    soloLava = v => neom(v) || (diNapoli(v) && lava(v) && !GRANDI.has(v[0]));
  const nplP = dati("napoli")
    .then(j => {
      if (j && Array.isArray(j.artisti))
        NPL = {
          soglia: +j.soglia || 0,
          a: new Set(j.artisti.map(nomeP)),
          neo: new Set((j.neomelodici || []).map(nomeP)),
          neoOn: j.mostraNeomelodici !== false,
          si: new Set(j.dentro || []),
          no: new Set(j.fuori || [])
        };
    })
    .catch(() => {});
  /* DROP MUNDI (Luca, 1 gen 2027: "tutti gli artisti romani che hanno cacciato pezzi negli ultimi 365 giorni"): mundi.json = {artisti:[nomi], drop:[id], dentro:[id], fuori:[id]}. Passa ogni pezzo dove compare uno in elenco, di qualunque genere, e resta anche in tutte le altre sezioni. "drop" = video girati che escono solo in questo DROP.
   Il nome sta in un posto solo: la scritta del tasto in index.html. La pagina si chiama come il tasto senza "DROP" */
  let MND = { a: new Set(), dr: new Set(), si: new Set(), no: new Set() };
  const mundi = v => !MND.no.has(v[0]) && (MND.si.has(v[0]) || nomiV(v).some(a => MND.a.has(nomeP(a)))),
    MUNDI = document.querySelector(".droprm b").textContent,
    MUNDIP = (x => x[0] + x.slice(1).toLowerCase())(MUNDI.replace(/^DROP /, ""));
  const mndP = dati("mundi")
    .then(j => {
      if (j && Array.isArray(j.artisti))
        MND = { a: new Set(j.artisti.map(nomeP)), dr: new Set(j.drop || []), si: new Set(j.dentro || []), no: new Set(j.fuori || []) };
    })
    .catch(() => {});
  /* BOLO DROP (Luca, 2 gen 2027: "tutto quello che è legato alla musica che gira attorno a Bologna"): bolo.json, fatto come mundi.json. Dentro anche chi a Bologna ci vive senza esserci nato */
  let BOL = { a: new Set(), dr: new Set(), si: new Set(), no: new Set() };
  const bolo = v => !BOL.no.has(v[0]) && (BOL.si.has(v[0]) || nomiV(v).some(a => BOL.a.has(nomeP(a)))),
    bolP = dati("bolo")
      .then(j => {
        if (j && Array.isArray(j.artisti))
          BOL = { a: new Set(j.artisti.map(nomeP)), dr: new Set(j.drop || []), si: new Set(j.dentro || []), no: new Set(j.fuori || []) };
      })
      .catch(() => {});
  /* DROP LIGURIA (Luca, 2 gen 2027: "spammami tutta la roba, perché Genova è diventato un punto di riferimento bello forte"): liguria.json, fatto come bolo.json. Qui contano anche gli ospiti scritti nel titolo ("feat. Tedua"), così entrano da soli tutti i pezzi dove un ligure c'è */
  let LIG = { a: new Set(), dr: new Set(), si: new Set(), no: new Set() };
  const ospitiT = ricorda(t => (t.match(/\bfeat\.?\s+(.+)$/i) || ["", ""])[1].split(/\s*(?:,|&|\+|\s-\s)\s*/)),
    liguria = v => !LIG.no.has(v[0]) && (LIG.si.has(v[0]) || nomiV(v).some(a => LIG.a.has(nomeP(a))) || ospitiT(v[1]).some(a => LIG.a.has(nomeP(a)))),
    ligP = dati("liguria")
      .then(j => {
        if (j && Array.isArray(j.artisti))
          LIG = { a: new Set(j.artisti.map(nomeP)), dr: new Set(j.drop || []), si: new Set(j.dentro || []), no: new Set(j.fuori || []) };
      })
      .catch(() => {});
  const CUOREPK = /\bWEL\b|sunset radio|last confidence|cara calma|millefiori|saphe|\bnaska\b|simone panetti/i;
  // Questi restano nel resto dell'app ma non escono in DROP.
  const NODROP =
    /annalisa|fedez|\barisa\b|pausini|tiziano ferro|mengoni|\blda\b|achille lauro|tommaso paradiso|amoroso|kolors|\bj-?ax\b|gabbani/i;
  /* Fuori a 48 anni (Luca, 25 dic 2026), come la scadenza dei 365 giorni: nascite.json = {"Nome": "AAAA-MM-GG" oppure solo "AAAA"}, per i gruppi il cantante. Il giorno del compleanno l'artista sparisce da solo, duetti e shop compresi. I registi non c'entrano. */
  let NA = {};
  const over48 = s =>
    s.split(/, feat\. |, | & | feat\. /).some(n => {
      const p = /^(\d{4})(?:-(\d\d)-(\d\d))?$/.exec(NA[n.trim().toLowerCase()] || "");
      if (!p) return false;
      const o = new Date();
      return dayN(+p[1] + 48, +(p[2] || 12), +(p[3] || 31)) <= dayN(o.getFullYear(), o.getMonth() + 1, o.getDate());
    });
  const naP = dati("nascite")
    .then(j => {
      for (const k in j) NA[k.toLowerCase()] = j[k];
    })
    .catch(() => {});
  const vietato = x => {
    const t = x.artista + " " + x.titolo + " " + (x.descrizione || "");
    return (
      VIA.test(t) ||
      maiPiu(x.artista, x.titolo) ||
      (x.sezione === "short" && NODROP.test(t))
    );
  };
  /* "eta": true nei dati = eccezione di Luca ai 48 anni, solo per quel pezzo (Phantom con 50 Cent, 28 dic 2026) */ const vecchio = x =>
      !x.eta && over48(x.artista + ", " + x.titolo),
    fuori = x => vietato(x) || vecchio(x),
    soloArc = x => (x.sezione === "mv" || x.sezione === "sanremo") && !vietato(x) && vecchio(x);
  const LNK = {};
  const idOf = u => {
    const tt = String(u).match(/tiktok\.com\/@[^/]*\/video\/(\d+)/);
    if (tt) {
      LNK["tt:" + tt[1]] = u;
      return "tt:" + tt[1];
    }
    const dm = String(u).match(/dailymotion\.com\/video\/(x[0-9a-z]+)/i);
    if (dm) return "dm:" + dm[1];
    const m = String(u).match(/(?:v=|youtu\.be\/|shorts\/|embed\/)([\w-]{11})/);
    return m ? m[1] : "";
  };
  /* Mi piace e visualizzazioni: le regole di YouTube vietano di tenerli oltre 30 giorni, quindi non stanno nei file dell'app. Li porta GitHub in Firestore, "pubblico/numeri" (aggiorna/numeri.py): {t: quando, x: "id:mi piace:views ..." in base 36}.
   Sul telefono ne resta una copia ("drp-numeri"), così la Home non aspetta: si usa quella e intanto arriva la nuova, per la prossima apertura. Dopo 30 giorni si butta. Solo la prima volta si aspetta la rete, al massimo 5 secondi: senza numeri l'app va lo stesso. Dà {mi, v}; se arrivano tardi li passa a dopo(). */
  const numYT = dopo => {
    const CASA = "drp-numeri",
      buoni = c => !!c && typeof c.x === "string" && Date.now() - c.t < 30 * 864e5,
      apri = c => {
        const mi = {},
          v = {};
        c.x.split(" ").forEach(r => {
          const [i, a, b] = r.split(":");
          if (a) mi[i] = parseInt(a, 36);
          if (b) v[i] = parseInt(b, 36);
        });
        return { mi, v };
      };
    let qui = null;
    try {
      qui = JSON.parse(localStorage.getItem(CASA));
    } catch (_) {}
    if (!buoni(qui)) {
      qui = null;
      localStorage.removeItem(CASA);
    }
    if (qui && Date.now() - qui.l < 36e5) return Promise.resolve(apri(qui));
    const rete = fetch(window.DRPNUMURL || "https://firestore.googleapis.com/v1/projects/jerks-app/databases/(default)/documents/pubblico/numeri", { cache: "no-store" })
      .then(r => (r.ok ? r.json() : null))
      .then(j => {
        const c = j && { t: +j.fields.t.integerValue, x: j.fields.x.stringValue, l: Date.now() };
        if (!buoni(c)) return null;
        try {
          localStorage.setItem(CASA, JSON.stringify(c));
        } catch (_) {}
        return apri(c);
      })
      .catch(() => null);
    if (qui) return Promise.resolve(apri(qui));
    let scaduto = false;
    rete.then(n => n && scaduto && dopo(n));
    return Promise.race([rete, new Promise(f => setTimeout(f, 5e3)).then(() => ((scaduto = true), null))]).then(n => n || { mi: {}, v: {} });
  };
  /* catalogo.json = contenuti.json per colonne, pesa la metà: lo scrive aggiorna/comune.py (catalogo). Qui tornano pezzi interi */
  const apriCat = c => {
    return c.id.map((id, i) => {
        if (c.due && c.due[i]) DUE.add(id);
        if (c.gr && c.gr[i]) GRANDI.add(id);
        const q = c.quando[i],
          x = { link: "https://www.youtube.com/watch?v=" + id, uscita: q.slice(0, 10), titolo: c.titolo[i], artista: c.artista[i], durata: c.durata[i] };
        if (q.length > 10) x.ora = q;
        x.sezione = c.sezioni[c.sezione[i]];
        x.genere = c.generi[c.genere[i]];
        x.descrizione = "";
        return Object.assign(x, c.altro[i]);
      });
  };
  Promise.all([
    dati("catalogo"),
    dati("banner").catch(() => []),
    dati("under25").catch(() => []),
    naP,
    indP,
    trapP,
    punkP,
    nplP,
    mndP,
    bolP,
    ligP,
    numYT(n => {
      /* arrivati tardi: valgono dalla prossima pagina che si apre */ Object.assign(MI, n.mi);
      TUTTI.forEach((v, i) => (v[11] = n.v[i] || 0));
      DZ.concat(VA).forEach(v => (v[11] = n.v[v[0]] || v[11]));
    })
  ])
    .then(([cat, b, m, , , , , , , , , { mi, v: VW }]) => {
      const d = apriCat(cat);
      MI = mi;
      d.forEach(x => {
        const o = Date.parse(x.ora || "");
        if (o) ORA[idOf(x.link)] = o;
        if (/^\d{4}(-\d\d){0,2}$/.test(x.ritorno || "")) RIT[idOf(x.link)] = [x.ritorno, x.torna || ""];
      });
      U25 = Array.isArray(m) ? m : [];
      B = Array.isArray(b) ? b : [];
      {
        const riga = x => [
            idOf(x.link),
            x.titolo,
            x.artista,
            monthOf(x.uscita),
            x.durata,
            x.sezione,
            "",
            x.descrizione || "",
            x.inizio ?? "",
            x.file || [],
            x.genere || "",
            VW[idOf(x.link)] || 0,
            +x.mese || 0,
            x.lingua || "",
            x.lang || "",
            x.uscita,
            x.drop || false,
            x.girato === false ? 1 : 0
          ],
          vivi = d.filter(dura);
        {
          const T = vivi
            .filter(x => !fuori(x))
            .map(riga)
            .filter(v => v[0]);
          V = T.filter(v => !soloLava(v));
          VN = T.filter(v => soloLava(v) && (NPL.neoOn || !neom(v)));
          VN.forEach(v => {
            v[18] = 0;
            v[19] = neom(v) ? 1 : 0;
            v[20] = 1;
          });
          DV = V.concat(VN);
          DZ = DV.concat(CZ);
        }
        d.forEach(x => {
          const v = riga(x);
          if (v[0]) TUTTI.set(v[0], v);
        });
        /* i pezzi tolti da DRP: non si vedono da nessuna parte, servono solo a riconoscere le carte vinte (le carte non scadono mai) */
        Object.entries(cat.usciti || {}).forEach(([i, [t, a, z, g, u]]) => {
          if (!TUTTI.has(i)) TUTTI.set(i, riga({ link: "https://www.youtube.com/watch?v=" + i, titolo: t, artista: a, sezione: z, genere: g, uscita: u, durata: "" }));
        });
        VA = vivi
          .filter(soloArc)
          .map(x => [...riga(x), 1])
          .filter(v => v[0]);
      }
      start();
      regDraw();
      pdDraw();
      if (location.hash.length > 1 && location.hash !== "#home") buildZap();
      else
        setTimeout(() => {
          if (!order.length) buildZap();
        }, 120);
      route();
      aggiorna(true);
      window.DRPDATI = performance.now(); // la Home è piena: da qui parte l'account, e lo legge misura.js
      dispatchEvent(new Event("jerks-dati"));
      if (EMBED) quiete(loadApi);
    })
    .catch(e => {
      console.warn("jerks dati", e);
      if (!V.length) {
        $("ad0").innerHTML = '<div class="mvno">Connessione assente. <button type="button" class="btn" id="retry">Riprova</button></div>';
        $("retry").addEventListener("click", () => location.reload());
      }
    });
  const CATS = [
    ["all", "Tutto"],
    ["mv", "Archivio"],
    ["live", "Archivio live"],
    ["story", "Documentari e speciali"],
    ["talk", "Podcast e interviste"]
  ];
  const EMBED = location.protocol === "https:" && !/claude|anthropic/i.test(location.hostname);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const yt = id =>
    id.startsWith("tt:")
      ? LNK[id] || "https://www.tiktok.com/@/video/" + id.slice(3)
      : id.startsWith("dm:")
        ? "https://www.dailymotion.com/video/" + id.slice(3)
        : "https://www.youtube.com/watch?v=" + id;
  /* Bande nere delle copertine (nere.json, lo fa aggiorna/nere.py): la copertina si ingrandisce di quel tanto e spariscono */ let NERE = {};
  dati("nere")
    .then(d => {
      NERE = d;
      document.querySelectorAll("img[data-y]").forEach(t => d[t.dataset.y] && (t.style.scale = d[t.dataset.y]));
    })
    .catch(() => {});
  /* sugli schermi fitti (telefoni, Mac) la copertina a 640, sennò si vede sgranata */ const nitida = id =>
    /^[\w-]{11}$/.test(id)
      ? ` data-y="${id}"${NERE[id] ? ` style="scale:${NERE[id]}"` : ""} sizes="320px" srcset="https://i.ytimg.com/vi/${id}/mqdefault.jpg 320w, https://i.ytimg.com/vi/${id}/sddefault.jpg 640w"`
      : "";
  const nera = id => ` data-y="${id}"${NERE[id] ? ` style="scale:${NERE[id]}"` : ""}`;
  const thumb = id =>
    EMBED && !id.startsWith("tt:")
      ? `<img loading="lazy" alt=""${nitida(id)} src="${id.startsWith("tt:") ? "https://www.tiktok.com/player/v1/" + id.slice(3) + "?autoplay=1&rel=0&description=0" : id.startsWith("dm:") ? "https://www.dailymotion.com/thumbnail/video/" + id.slice(3) : "https://i.ytimg.com/vi/" + id + "/mqdefault.jpg"}" decoding="async">`
      : "";
  const $ = i => document.getElementById(i);
  /* La luce attorno al video e in testa alla Home: i colori della copertina, sfumati una volta sola su una tela minuscola che poi si allarga.
     Niente filtri sfocati: su un telefono costerebbero a ogni scorrimento. Sta sempre DIETRO, mai sopra al player. */
  const aura = (dove, id) => {
    const q = $(dove),
      c = q.firstChild;
    if (q.dataset.id === id) return;
    q.dataset.id = id || "";
    q.classList.remove("si");
    if (!EMBED || !/^[\w-]{11}$/.test(id || "")) return;
    const t = new Image();
    t.onload = () => {
      if (q.dataset.id !== id) return;
      const L = 96,
        H = 54,
        g = c.getContext("2d"),
        p = document.createElement("canvas"),
        z = NERE[id] || 1,
        l = t.naturalWidth / z,
        h = t.naturalHeight / z;
      p.width = 12;
      p.height = 7;
      c.width = L;
      c.height = H;
      p.getContext("2d").drawImage(t, (t.naturalWidth - l) / 2, (t.naturalHeight - h) / 2, l, h, 0, 0, 12, 7);
      g.drawImage(p, 0, 0, L, H);
      /* si ridisegna su sé stessa spostata di poco: è la sfumatura */
      for (const r of [9, 6, 4, 2])
        for (const [x, y] of [[r, 0], [-r, 0], [0, r], [0, -r]]) {
          g.globalAlpha = 0.3;
          g.drawImage(c, x, y);
        }
      g.globalAlpha = 0.7;
      g.globalCompositeOperation = "overlay";
      g.drawImage(c, 0, 0);
      q.classList.add("si");
    };
    t.src = "https://i.ytimg.com/vi/" + id + "/mqdefault.jpg";
  };
  let B = [];
  // Banner (banner.json): {nome, link, img, posto, dal, al}. posto: "top", "home" (o vuoto) oppure "s-punk", "s-mv"... per sponsorizzare una sezione.
  // dal / al (AAAA-MM-GG, compresi) sono facoltativi: fuori da quei giorni il banner non esce. Più banner nello stesso posto si alternano.
  const CONTATTO = "mailto:drp.italia.app@gmail.com";
  const vivo = b => {
    if (!b || !/^https:/.test(b.link || "")) return false;
    const n = new Date(),
      o = n.getFullYear() + "-" + String(n.getMonth() + 1).padStart(2, "0") + "-" + String(n.getDate()).padStart(2, "0");
    return (!b.dal || b.dal <= o) && (!b.al || o <= b.al);
  };
  const inPosto = p =>
    B.filter(b => vivo(b) && (b.posto || "home") === p)
      .map(b => [Math.random(), b])
      .sort((a, b) => a[0] - b[0])
      .map(x => x[1]);
  // Chi paga vede nelle sue statistiche quante visite arrivano da DROP, senza tracciare nessuno qui.
  const adLink = b => {
    try {
      const u = new URL(b.link);
      if (!u.searchParams.has("utm_source")) {
        u.searchParams.set("utm_source", "drop");
        u.searchParams.set("utm_medium", "banner");
      }
      return u.href;
    } catch (_) {
      return b.link;
    }
  };
  const adA = (b, c) =>
    `<a class="${c}" href="${esc(adLink(b))}" target="_blank" rel="sponsored noopener"><i class="nar">Pubblicità</i>${/^https:/.test(b.img || "") ? `<img alt="${esc(b.nome || "")}" src="${esc(b.img)}">` : `<span>${esc(b.nome || "")}</span>`}</a>`;
  // Banner dimostrativi (Luca, 25 dic 2026): dove non c'è un banner vero esce il singolo appena uscito di un artista scelto da lui, per far vedere come viene. Si aggiornano da soli da contenuti.json:
  // videoclip girati degli ultimi 60 giorni, uno per artista, prima i suoi riferimenti (CUORE, CUOREPK) e poi gli altri del DROP ("drop": true) dal più nuovo. In cima un riferimento, gli altri a rotazione.
  // Solo cose vere (nome, titolo, data) e mai la scritta "Pubblicità": nessuno ha pagato. Un banner vero in banner.json prende il posto.
  /* copertine da tagliare di lato, perché hanno già una scritta che finirebbe sotto al nome */ const TAGLIO = { USSYxohktjk: "100%" };
  let demoL = null;
  const demo = () => {
    if (demoL) return demoL.shift();
    const caro = v => CUORE.test(v[2]) || CUOREPK.test(v[2]),
      S = new Set(),
      nomi = v => v[2].split(/, | & /),
      n = new Date(),
      eta = u => dayN(n.getFullYear(), n.getMonth() + 1, n.getDate()) - dayN(+u.slice(0, 4), +u.slice(5, 7), +u.slice(8));
    const L = girati(V)
      .filter(
        v =>
          v[5] === "mv" &&
          /^[\w-]{11}$/.test(v[0]) &&
          eta(v[15]) >= 0 &&
          eta(v[15]) <= 60 &&
          (caro(v) || v[16]) &&
          !NODROP.test(v[2] + " " + v[1])
      )
      .sort((a, b) => b[15].localeCompare(a[15]) || piu(a, b))
      .filter(v => {
        const N = nomi(v),
          ok = !N.some(n => S.has(n));
        if (ok) N.forEach(n => S.add(n));
        return ok;
      });
    const mix = a =>
        a
          .map(v => [Math.random(), v])
          .sort((a, b) => a[0] - b[0])
          .map(x => x[1]),
      C = mix(L.filter(caro)),
      A = L.filter(v => !caro(v)),
      P = C.length ? C[0] : A.shift();
    demoL = [P, ...mix([...C.slice(1), ...A].slice(0, 7))].filter(Boolean);
    return demoL.shift();
  };
  const adDemo = (v, c) => {
    const g = v[15],
      n = v[2],
      f = n.length < 6 ? 1.4 : n.length < 9 ? 1.12 : n.length < 13 ? 0.8 : n.length < 20 ? 0.68 : 0.54,
      im = (q, k) =>
        EMBED
          ? `<img class="${k}"${k === "fg" ? ` data-y="${v[0]}"${NERE[v[0]] ? ` style="scale:${NERE[v[0]]}"` : ""}` : ""} alt="" decoding="async" src="https://i.ytimg.com/vi/${v[0]}/${q}.jpg" data-hq="https://i.ytimg.com/vi/${v[0]}/hqdefault.jpg">`
          : "";
    return `<div class="${c}"><a class="dma" href="${yt(v[0])}" data-id="${v[0]}" style="--f:${f};--x:${TAGLIO[v[0]] || "50%"}">${im("mqdefault", "bg")}<span class="ph">${im("maxresdefault", "fg")}</span><span class="tx2"><small>Fuori ora · ${+g.slice(8)} ${MESI[+g.slice(5, 7) - 1]}</small><b>${esc(n)}</b><span class="ti">${esc(v[1])}</span><span class="go">Guarda il video</span></span></a><a class="dmq" href="#sponsor">Il tuo banner qui ›</a></div>`;
  };
  document.addEventListener(
    "error",
    e => {
      const t = e.target;
      if (t.tagName !== "IMG" || !t.dataset.hq) return;
      /* una volta sola: se manca anche questa ci pensa "riprova" */
      const u = t.dataset.hq;
      delete t.dataset.hq;
      t.src = u;
    },
    true
  );
  const adTop = () => {
    /* buon anno: fino all'8 gennaio 2027 compreso (auguri.js) */
    if (window.auguri && auguri.ora(ritirato)) return auguri.html();
    /* il posto premium resta il primo di tutti, ma si vede solo quando c'è uno sponsor vero: se no la Home si apre con la musica (Luca, 1 gen 2027) */
    const b = inPosto("top")[0];
    return b ? adA(b, "pad") : "";
  };
  let adHome = null;
  const ad = i => {
    adHome = adHome || inPosto("home");
    const b = adHome[i],
      d = b ? null : demo();
    return b ? adA(b, "ad") : d ? adDemo(d, "ad2" + (i % 2 ? "" : " adsin")) : `<a class="ad" href="#sponsor">Il tuo banner qui</a>`;
  };
  const adSec = k => {
    const b = inPosto("s-" + k)[0];
    return b
      ? `<a class="spb" href="${esc(adLink(b))}" target="_blank" rel="sponsored noopener">Pubblicità · con <b>${esc(b.nome || "")}</b></a>`
      : "";
  };
  // Ogni fila (Luca, 25 dic 2026): al massimo 10 titoli, poi "Vedi tutto" sia accanto al titolo sia come ultimo tassello. t = classe delle schede di quella fila, im = classe del riquadro.
  /* "Tutto", in fondo alla Home: una porta con la foto per ogni pagina che prima era una fila (Luca, 1 gen 2027: "meno didascalico") */
  const porta = (k, src) => {
    const a = document.querySelector(`#tut [data-p="${k}"]`);
    if (!a) return;
    a.hidden = !src;
    const i = a.firstChild;
    if (src && i.getAttribute("src") !== src) {
      i.src = src;
      i.hidden = false;
    }
  };
  const facce = new Set();
  const portaV = (k, v) => porta(k, v && !String(v[0]).includes(":") ? `https://i.ytimg.com/vi/${v[0]}/hqdefault.jpg` : v ? (thumb(v[0]).match(/src="([^"]+)"/) || [])[1] : "");
  const FILA = 10,
    capo = (t, h, s = "Vedi tutto") =>
      `<div class="rowh"><h2${t.length > 20 ? ' class="lu"' : ""}>${t}</h2><a class="seeall" href="${h}">${s} ›</a></div>`;
  const fin = (h, t, im, s = "Vedi tutto") => {
    const q = `<div class="${im}"><span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4l8 8-8 8" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>${s}</span></div>`;
    return `<a class="${t} fin" href="${h}">${t === "t1" ? `<div class="b">${q}</div>` : q}</a>`;
  };
  // DROP Shop (shop.json): merch nei negozi ufficiali degli artisti, [{artista, nome, tipo, negozio, link, img, vetrina}]. Fila in Home e pagina #negozio con un filtro per tipo; "vetrina": true = può aprire la pagina in grande. La foto arriva dal negozio; se manca o non si carica resta il nome dell'artista. Finché è vuoto non si vede niente.
  let SH = [],
    shT = "Tutto";
  const SHK = ["#21e27c", "#ff5a4d", "#ffd23f", "#6cc5ff", "#ff8ad1"];
  const shImg = x => (/^https:/.test(x.img || "") ? `<img loading="lazy" referrerpolicy="no-referrer" alt="" src="${esc(x.img)}">` : "");
  const shCard = x =>
    `<a class="mc" href="${esc(x.link)}" target="_blank" rel="noopener"><div class="im" style="background:${SHK[SH.indexOf(x) % 5]}"><b aria-hidden="true">${esc(x.artista)}</b>${shImg(x)}</div><h3>${esc(x.nome || x.artista)}</h3><div class="m">${esc([x.artista, x.negozio].filter(Boolean).join(" · "))}</div></a>`;
  const shPage = () => {
    const O = ["Magliette", "Felpe", "Cappellini", "Vinili"],
      T = [...new Set([...O, ...SH.map(x => x.tipo || "Altro")])].filter(t => SH.some(x => (x.tipo || "Altro") === t));
    $("spgf").innerHTML = ["Tutto", ...T]
      .map(t => `<button type="button" data-t="${esc(t)}" class="${t === shT ? "on" : ""}">${esc(t)}</button>`)
      .join("");
    $("spgrows").innerHTML =
      shT === "Tutto"
        ? T.map(
            t =>
              `<div class="mvr"><h3>${esc(t)}</h3><div class="mor">${SH.filter(x => (x.tipo || "Altro") === t)
                .map(shCard)
                .join("")}</div></div>`
          ).join("")
        : `<div class="mvgrid">${SH.filter(x => (x.tipo || "Altro") === shT)
            .map(shCard)
            .join("")}</div>`;
  };
  $("spgf").addEventListener("click", e => {
    const b = e.target.closest("[data-t]");
    if (b) {
      shT = b.dataset.t;
      shPage();
    }
  });
  [$("spg")].forEach(el =>
    el.addEventListener(
      "error",
      e => {
        if (e.target.tagName === "IMG") e.target.remove();
      },
      true
    )
  );
  Promise.all([dati("shop"), naP])
    .then(([L]) => {
      SH = (Array.isArray(L) ? L : []).filter(
        x => x && x.artista && !FUORI.test(x.artista) && !over48(x.artista) && /^https:/.test(x.link || "")
      );
      if (!SH.length) return;
      porta("negozio", (SH.find(x => x.vetrina && x.img) || SH.find(x => x.img) || {}).img);
      const H = SH.filter(x => x.vetrina),
        x = H[Math.floor(Math.random() * H.length)];
      if (x)
        $("spghero").innerHTML =
          `<div class="hb">${shImg(x)}</div><div class="hx"><h2>${esc(x.nome)}</h2><b>${esc(x.artista)}</b><div class="ha"><a class="hp" href="${esc(x.link)}" target="_blank" rel="noopener">Da coppare ↗</a></div></div>`;
      shPage();
    })
    .catch(() => {});
  // Merch (merch.json): i capi, SENZA la parola DROP perché per i vestiti è già registrata da altri, [{nome, prezzo (facoltativo), stato, colore, img: [...], gruppo}]. Il gruppo (Streetwear o Gadget) divide file e pagina. Fila in Home e pagina #merch. Per ora solo vetrina: quando si vende si aggiunge "link" (https) e la scritta dello stato diventa un tasto.
  dati("merch")
    .then(L => {
      L = (Array.isArray(L) ? L : []).filter(x => x && x.nome && x.img && x.img.length);
      if (!L.length) return;
      const c = x => (/^#[0-9a-f]{6}$/i.test(x.colore || "") ? x.colore : "#e4e6e1"),
        sub = x => [x.prezzo, x.stato].filter(Boolean).join(" · "),
        gruppi = f => [...new Set(L.map(x => x.gruppo || ""))].map(g => f(g, L.filter(x => (x.gruppo || "") === g))).join("");
      $("merch").innerHTML =
        `<div class="rowh"><h2>Merch</h2><a class="seeall" href="#merch">Vedi tutto ›</a></div>${gruppi((g, N) => g !== L[0].gruppo ? "" : `<div class="mor">${N.map(x => `<a class="mc" href="#merch"><div class="im" style="background:${c(x)}"><img loading="lazy" alt="" sizes="(min-width:700px) 230px, 45vw" srcset="${esc(x.img[0]).replace("merch/", "merch/m/")} 560w, ${esc(x.img[0])} 1000w" src="${esc(x.img[0])}"></div><h3>${esc(x.nome)}</h3><div class="m">${esc(sub(x))}</div></a>`).join("")}</div>`)}`;
      $("merch").hidden = false;
      const capo = x =>
        `<section class="mei" style="background:${c(x)}"><div class="mef">${x.img.map((u, i) => `<img loading="lazy" alt="${i ? "" : esc(x.nome)}" src="${esc(u)}">`).join("")}</div><div class="met"><h2>${esc(x.nome)}</h2>${x.prezzo ? `<b>${esc(x.prezzo)}</b>` : ""}${/^https:/.test(x.link || "") ? `<a href="${esc(x.link)}" target="_blank" rel="noopener">Da coppare ↗</a>` : `<span>${esc(x.stato || "")}</span>`}</div></section>`;
      $("megrid").innerHTML = gruppi((g, N) => (g ? `<h2 class="megh">${esc(g)}</h2>` : "") + N.map(capo).join(""));
    })
    .catch(() => {});
  const secOf = d => {
    const p = (d || "").split(":").map(Number);
    return p.reduce((a, b) => a * 60 + (b || 0), 0);
  };
  const fmtV = n =>
    n >= 1e6
      ? (n / 1e6).toFixed(1).replace(".", ",").replace(",0", "") + " mln"
      : n >= 999500
        ? "1 mln"
        : n >= 1e3
          ? Math.round(n / 1e3) + " mila"
          : String(n);
  let MI = {};
  const TUTTI = new Map(),
    /* tutte le clip di curiosity.json, anche scadute: servono alle carte base */ CUT = new Map();
  /* Ordine di OGNI elenco di video, senza eccezioni (Luca, 25 dic 2026): Top 50, categorie, Archivio, registi, ricerca. Dal più al meno piaciuto su YouTube; a caso restano solo DROP e DROP PUNK. I mi piace (numYT, qui sopra) sono riletti ogni giorno dall'accesso ufficiale di YouTube; a pari merito, o se manca il numero, contano le visualizzazioni */ const piu =
    (a, b) => (MI[b[0]] || 0) - (MI[a[0]] || 0) || b[11] - a[11];
  /* Sotto ogni video: mi piace e visualizzazioni (Luca, 25 dic 2026) */ const conti = v =>
      [MI[v[0]] ? fmtV(MI[v[0]]) + " mi piace" : "", v[11] ? fmtV(v[11]) + " views" : ""].filter(Boolean),
    /* una riga sola, coi simboli: cuore = mi piace, triangolo = visualizzazioni su YouTube */ numeri = v =>
      [
        MI[v[0]] ? `<span class="nu cu"><i>mi piace </i>${fmtV(MI[v[0]])}</span>` : "",
        v[11] ? `<span class="nu vi"><i>visualizzazioni </i>${fmtV(v[11])}</span>` : ""
      ].join(""),
    cont = v => `<div class="m num">${numeri(v)}</div>`;
  const NIT = new Intl.NumberFormat("it-IT"),
    numV = n => (n ? NIT.format(n) + " visualizzazioni" : "");
  /* In Home solo video girati ("girato": false nei dati = immagine ferma, visual o lyric) e davanti i video musicali. Nelle pagine delle sezioni ci sono tutti, per mi piace. */ const girati =
      L => L.filter(v => !v[17]),
    vm = v => (v[5] === "mv" || v[5] === "sanremo" ? 1 : 0);
  /* "Top 50 dell'anno" (Luca, 28 dic 2026, al posto della Top 10): i videoclip ufficiali girati degli ultimi 365 giorni con più mi piace, Sanremo compreso, un posto solo per brano. Si calcola qui dai mi piace: chi compie un anno esce da solo e sale il successivo. In Home i primi 10, "Mostra tutti" apre #top50. */ const top50L =
      (ok = () => true, da = V) =>
        girati(da)
          .filter(v => vm(v) && MI[v[0]] && daysLeft(v[15]) > 0 && ok(v))
          .sort(piu)
          .filter(
            (s => v => {
              const k = (v[2] + "|" + v[1].split(",")[0]).toLowerCase();
              return !s.has(k) && s.add(k);
            })(new Set())
          )
          .slice(0, 50),
    /* dove due artisti stanno insieme c'è il tasto della Fusione (fusTasto): un tasto non può stare dentro a un link, quindi il link è il titolo e copre tutto il resto */
    top50C = (v, i) =>
      /* le foto arrivano dopo: qui contano solo i nomi */ nomiV(v).length > 1 || / feat\. /.test(v[1])
        ? `<div class="t1 due2${i > 8 ? " ten" : ""}"><span class="n">${i + 1}</span><div class="b"><div class="im">${thumb(v[0])}<span class="du">${v[4]}</span></div><div class="tt"><h3><a href="${yt(v[0])}" data-id="${v[0]}">${esc(v[1])}</a></h3><div class="m">${esc(v[2])}</div>${cont(v)}<div class="fut" data-fut="${v[0]}">${fusTasto(v)}</div></div></div></div>`
        : `<a class="t1${i > 8 ? " ten" : ""}" href="${yt(v[0])}" data-id="${v[0]}"><span class="n">${i + 1}</span><div class="b"><div class="im">${thumb(v[0])}<span class="du">${v[4]}</span></div><div class="tt"><h3>${esc(v[1])}</h3><div class="m">${esc(v[2])}</div>${cont(v)}</div></div></a>`,
    top50 = () => {
      const L = top50L(),
        el = $("t10");
      if (L.length < 3) {
        el.hidden = true;
        return;
      }
      inCasa.t10 = L.slice(0, FILA).map(v => v[0]);
      const C = L.map(top50C);
      $("t5grid").innerHTML = C.join("");
      el.innerHTML =
        capo("Top 50 dell'anno", "#top50", "Mostra tutti") +
        `<div class="t10r">${C.slice(0, FILA).join("")}${fin("#top50", "t1", "im", "Mostra tutti")}</div>`;
      el.hidden = false;
    };
  /* In Home un video sta in una fila sola (Luca, 29 dic 2026: "ridondanti"): ogni fila salta quelli già usciti nelle file sopra, nell'ordine di CASA. Novità sta in testa e può ripetersi con la Top 50 (Luca). Se ne resterebbero meno di 10 si vede com'è. Nelle pagine "Vedi tutto" ci sono sempre tutti. */
  const CASA = ["mese", "t10", "sette", "livemese", "u25", "novtrap", "mv", "live", "story", "talk"],
    inCasa = {};
  const nuoviIn = (k, L) => {
    const S = new Set(
        CASA.slice(0, CASA.indexOf(k))
          .flatMap(x => inCasa[x] || [])
      ),
      F = L.filter(v => !S.has(v[0])),
      R = (F.length < FILA ? L : F).slice(0, FILA);
    inCasa[k] = R.map(v => v[0]);
    return R;
  };
  let SF_via = () => {};
  /* le gocce grandi delle prime schermate (lancio.js): partono quando ci sono sia i dati sia il programma */
  const lancia = {},
    lanciaTutte = () => {
      if (!window.DRPLAN || !EMBED) return;
      for (const k in lancia) {
        window.DRPLAN.monta($(k), lancia[k]());
        delete lancia[k];
      }
    };
  const start = () => {
    $("spc").href = CONTATTO;
    $("topad").innerHTML = adTop();
    /* toccare un artista apre il DROP con solo la sua roba (Luca, 31 dic 2026) */
    if (window.auguri)
      auguri.monta($("topad"), (a, x, y) => {
        const vai = () => soloDrop(a, true);
        window.DRPT ? window.DRPT.parti(document.querySelector(".dropgo"), vai, doveVideo, [x, y]) : vai();
      });
    gioPorta();
    aura("haura", (document.querySelector("#topad .dma[data-id]") || { dataset: {} }).dataset.id);
    top50();
    {
      const S = V.filter(v => v[5] === "short" && !v[0].includes(":"))
        .sort(() => Math.random() - 0.5)
        .slice(0, 10);
      if (EMBED && S.length) {
        const t = S.map(
          v =>
            `<i><img alt="" loading="lazy" src="https://i.ytimg.com/vi/${v[0]}/oar2.jpg" data-fb="https://i.ytimg.com/vi/${v[0]}/hqdefault.jpg"></i>`
        ).join("");
        $("dgi").innerHTML = `<div class="dgt">${t + t}</div>`;
      }
      const K = girati(V)
        .filter(v => punk(v) && v[5] === "mv" && v[16])
        .sort(() => Math.random() - 0.5)
        .slice(0, 8);
      if (EMBED && K.length) {
        const t = K.map(v => `<i><img alt="" loading="lazy"${nera(v[0])} src="https://i.ytimg.com/vi/${v[0]}/mqdefault.jpg"></i>`).join("");
        $("dgp").innerHTML = `<div class="dgt">${t + t}</div>`;
      }
      const N = girati(DV)
        .filter(v => v[5] === "mv" && v[16] && lava(v))
        .sort(() => Math.random() - 0.5);
      if (EMBED && N.length) {
        const t = [...N, ...N]
          .slice(0, 8)
          .map(v => `<i><img alt="" loading="lazy"${nera(v[0])} src="https://i.ytimg.com/vi/${v[0]}/mqdefault.jpg"></i>`)
          .join("");
        $("dgn").innerHTML = `<div class="dgt">${t + t}</div>`;
      }
      const M = girati(V)
        .filter(v => v[5] === "mv" && (v[16] || MND.dr.has(v[0])) && mundi(v))
        .sort(() => Math.random() - 0.5)
        .slice(0, 8);
      document.querySelector(".droprm").hidden = !M.length;
      if (EMBED && M.length) {
        const t = M.map(v => `<i><img alt="" loading="lazy"${nera(v[0])} src="https://i.ytimg.com/vi/${v[0]}/mqdefault.jpg"></i>`).join("");
        $("dgm").innerHTML = `<div class="dgt">${t + t}</div>`;
      }
      const B = girati(V)
        .filter(v => v[5] === "mv" && (v[16] || BOL.dr.has(v[0])) && bolo(v))
        .sort(() => Math.random() - 0.5)
        .slice(0, 8);
      document.querySelector(".dropbo").hidden = !B.length;
      if (EMBED && B.length) {
        const t = B.map(v => `<i><img alt="" loading="lazy"${nera(v[0])} src="https://i.ytimg.com/vi/${v[0]}/mqdefault.jpg"></i>`).join("");
        $("dgb").innerHTML = `<div class="dgt">${t + t}</div>`;
      }
      const G = girati(V)
        .filter(v => v[5] === "mv" && (v[16] || LIG.dr.has(v[0])) && liguria(v))
        .sort(() => Math.random() - 0.5)
        .slice(0, 8);
      document.querySelector(".dropli").hidden = !G.length;
      if (EMBED && G.length) {
        const t = G.map(v => `<i><img alt="" loading="lazy"${nera(v[0])} src="https://i.ytimg.com/vi/${v[0]}/mqdefault.jpg"></i>`).join("");
        $("dgl").innerHTML = `<div class="dgt">${t + t}</div>`;
      }
      const T = girati(V)
        .filter(v => v[5] === "mv" && v[16] && trap(v))
        .sort(() => Math.random() - 0.5)
        .slice(0, 8);
      $("trz").hidden = !T.length;
      if (EMBED && T.length) {
        const t = T.map(v => `<i><img alt="" loading="lazy"${nera(v[0])} src="https://i.ytimg.com/vi/${v[0]}/mqdefault.jpg"></i>`).join("");
        $("dgr").innerHTML = `<div class="dgt">${t + t}</div>`;
      }
    }
    /* "Under 25" (Luca, 29 dic 2026, al posto di "Under 30"): under25.json = [{artista, nato, fimi, id}]. Dentro chi ha meno di 25 anni e un disco certificato FIMI nel 2026; fimi = la certificazione più alta dell'anno. L'età sta sotto al nome (niente numeroni, Luca): a 25 anni escono da soli. "nato" col solo anno conta da metà anno. Se il video scade prende il più visto dell'artista. */
    const anni = n => {
      const [y, m = 7, d = 1] = n.split("-").map(Number),
        o = new Date();
      return o.getFullYear() - y - (o.getMonth() + 1 < m || (o.getMonth() + 1 === m && o.getDate() < d) ? 1 : 0);
    };
    const drawU25 = () => {
      const el = $("u25"),
        G = girati(V).filter(v => v[5] !== "short"),
        L = U25.filter(m => anni(m.nato) < 25)
          .map(m => {
            const v =
              G.find(v => v[0] === m.id) ||
              G.filter(v => v[2].split(/, | & /).includes(m.artista)).sort((a, b) => vm(b) - vm(a) || piu(a, b))[0];
            return v && { ...m, v };
          })
          .filter(Boolean)
          .sort((a, b) => piu(a.v, b.v));
      if (L.length < 5) {
        el.hidden = true;
        return;
      }
      const C = L.map(
        ({ v, artista, nato, fimi }) =>
          `<a class="t1" href="${yt(v[0])}" data-id="${v[0]}"><div class="b"><div class="im">${thumb(v[0])}<span class="ago">${esc(fimi)}</span><span class="du">${v[4]}</span></div><h3>${esc(artista)}</h3><div class="m">${anni(nato)} anni · ${esc(v[1])}</div>${cont(v)}</div></a>`
      );
      inCasa.u25 = L.slice(0, FILA).map(m => m.v[0]);
      $("u3grid").innerHTML = C.join("");
      el.innerHTML = capo("Under 25", "#under25") + `<div class="t10r">${C.slice(0, FILA).join("")}${fin("#under25", "t1", "im")}</div>`;
      el.hidden = false;
    };
    /* DROP NEWS (Luca, 28 dic 2026): in cima a tutto, solo quando torna un artista che non usciva da più di 365 giorni; sennò non si vede. Il campo "ritorno" di contenuti.json (data dell'uscita di prima) lo mette aggiorna/aggiorna.py. Resta 7 giorni, una notizia per artista, per mi piace. Si guarda DV e non V: chi è appena tornato ha ancora pochi mi piace e in V potrebbe mancare. */
    const ritTxt = d => {
      const [y, m] = d.split("-");
      return (m ? MESI[+m - 1] + " " : "") + y;
    };
    /* Nome di chi è tornato: se era in un feat o in un duetto sta nel campo "torna", e gli altri vanno sulla riga "Con ..." */
    const chiTorna = v => RIT[v[0]][1] || v[2],
      conChi = v =>
        v[2]
          .split(/, | & /)
          .filter(n => n !== chiTorna(v))
          .join(", ");
    const drawNews = () => {
      const el = $("dnw"),
        S = new Set(),
        L = DV.filter(v => RIT[v[0]] && !v[19] && diSette(v))
          .sort(piu)
          .filter(v => !S.has(chiTorna(v)) && S.add(chiTorna(v)))
          .slice(0, FILA);
      el.hidden = !L.length;
      el.innerHTML = L.length
        ? `<h2>Drop News</h2><div class="mor${L.length > 1 ? "" : " sola"}">${L.map(v => `<a class="mc" href="${yt(v[0])}" data-id="${v[0]}"><div class="im">${thumb(v[0])}<span class="ago">${oreTxt(v)}</span><span class="du">${v[4]}</span></div><b>${esc(chiTorna(v))}</b><h3>${esc(v[1])}</h3><div class="m">${RIT[v[0]][1] ? `Con ${esc(conChi(v))}<br>` : ""}Ultima uscita: ${ritTxt(RIT[v[0]][0])}</div>${cont(v)}</a>`).join("")}</div>`
        : "";
    };
    /* "Usciti questa settimana" (Luca, 28 dic 2026; prima era "Usciti oggi", 36 ore): tutte le uscite degli ultimi 7 giorni. Videoclip, brani e live, anche con immagine ferma; niente Short, interviste e documentari. Conta il campo "ora" di contenuti.json (momento esatto dell'uscita, ISO con fuso); chi non ce l'ha vale dalla mezzanotte di "uscita". Per mi piace come ogni elenco. Dopo 7 giorni un pezzo esce da solo; senza uscite la fila sparisce. */
    const SETTE = 7 * 864e5,
      natoOra = v => ORA[v[0]] || Date.parse(v[15] + "T00:00:00"),
      etaOra = v => Date.now() - natoOra(v),
      diSette = v => {
        const e = etaOra(v);
        return (v[5] === "mv" || v[5] === "sanremo" || v[5] === "live") && e >= 0 && e <= SETTE;
      };
    const oreTxt = v => {
      if (!ORA[v[0]] || etaOra(v) >= 864e5) return outTxt(Math.max(0, daysOut(v[15])));
      const h = Math.floor(etaOra(v) / 36e5);
      return h < 1 ? "adesso" : h === 1 ? "1 ora fa" : h + " ore fa";
    };
    const drawSette = () => {
      portaV("settimana", V.filter(diSette).sort(piu)[0]);
    };
    setInterval(() => {
      if (V.length && !document.hidden) {
        drawSette();
        drawNews();
      }
    }, 6e5);
    // "Novità" (Luca, 29 dic 2026; prima era "Usciti questo mese", 30 giorni): SOLO videoclip ufficiali girati, ultimi 3 mesi, dal più al meno piaciuto su YouTube (Luca, 25 dic 2026): i primi in Home, tutti in #s-mese. Se non è uscito niente la fila sparisce.
    const daysOut = u => {
        const n = new Date();
        return dayN(n.getFullYear(), n.getMonth() + 1, n.getDate()) - dayN(+u.slice(0, 4), +u.slice(5, 7), +u.slice(8));
      },
      outTxt = n => (n === 0 ? "oggi" : n === 1 ? "ieri" : n <= 30 ? n + " giorni fa" : n < 60 ? "1 mese fa" : Math.floor(n / 30) + " mesi fa");
    const novita = v => v[5] === "mv" && !v[17] && daysOut(v[15]) >= 0 && daysOut(v[15]) <= 92;
    /* La fila Novità, uguale per quella generale e per quelle di Trap, Pop-Punk e Lava */
    const filaNovita = (el, t, h, L) => {
      el.hidden = !L.length;
      el.className = "mo nvt";
      el.innerHTML = L.length
        ? capo(t, h) +
          `<div class="mor">${L.map(
            v =>
              `<a class="mc" href="${yt(v[0])}" data-id="${v[0]}"><div class="im">${thumb(v[0])}<span class="ago">${outTxt(daysOut(v[15]))}</span><span class="du">${v[4]}</span></div><h3>${esc(v[1])}</h3><div class="m">${esc(v[2])}</div>${cont(v)}</a>`
          ).join("")}${fin(h, "mc", "im")}</div>`
        : "";
    };
    /* la goccia in cima: le carte degli artisti usciti negli ultimi tre mesi, i più amati prima, una per artista, in ordine sempre diverso. Solo artisti dipinti (disegni.json): sono immagini nostre, sempre nitide. Toccata, apre il pezzo */
    oroP.then(() => {
      lancia.lgm = () => {
        const C = new Set(),
          K = V.filter(v => novita(v) && !neoA(primo(v)) && !ritirato(primo(v)))
            .sort(piu)
            .filter(v => !C.has(primo(v)) && C.add(primo(v))),
          D = K.filter(v => DIS[primo(v)]);
        return {
          c: [0.11, 0.87, 0.46],
          voci: (D.length > 3 ? D : K)
            .slice(0, 14)
            .sort(() => Math.random() - 0.5)
            .map(v => ({ id: v[0], t: v[1], a: v[2], carta: () => cartaH(kDi(primo(v)), primo(v), { g: 1, p: esc(v[1]) }) })),
          cambia: (v, el) => {
            el.href = yt(v.id);
            el.dataset.id = v.id;
            el.setAttribute("aria-label", `${v.t}, ${v.a}`);
            if (!$("topad").firstElementChild) aura("haura", v.id);
          }
        };
      };
      lanciaTutte();
    });
    const drawLast = () => filaNovita($("feat"), "Novità", "#s-mese", nuoviIn("mese", V.filter(novita).sort(piu)));
    /* "Live di questo mese" (Luca, 28 dic 2026): i live usciti negli ultimi 30 giorni, per mi piace, sotto "Novità". Poi restano in "Archivio live" fino a un anno. Senza live la fila sparisce. */
    const liveMese = v => v[5] === "live" && !v[17] && daysOut(v[15]) >= 0 && daysOut(v[15]) <= 30;
    const drawLiveM = () => {
      const el = $("livm"),
        L = V.filter(liveMese).sort(piu);
      el.hidden = !L.length;
      el.innerHTML = L.length
        ? capo("Live di questo mese", "#s-livemese") +
          `<div class="mor">${nuoviIn("livemese", L)
            .map(
              v =>
                `<a class="mc" href="${yt(v[0])}" data-id="${v[0]}"><div class="im">${thumb(v[0])}<span class="ago">${outTxt(daysOut(v[15]))}</span><span class="du">${v[4]}</span></div><h3>${esc(v[1])}</h3><div class="m">${esc(v[2])}</div>${cont(v)}</a>`
            )
            .join("")}${fin("#s-livemese", "mc", "im")}</div>`
        : "";
    };
    drawNews();
    drawSette();
    drawLast();
    drawLiveM();
    drawU25();
    drawCW();
    const COL = {
      sanremo: ["#1d4cff", "#fff"],
      mv: ["#21e27c", "#111"],
      live: ["#ff4a3d", "#fff"],
      story: ["#2a2a2a", "#21e27c"],
      talk: ["#ff8a00", "#111"],
      short: ["#111", "#21e27c"]
    };
    const card = v =>
      `<a class="c" href="${yt(v[0])}" data-id="${v[0]}"><div class="th" style="--bgc:${COL[v[5]][0]};--fg:${COL[v[5]][1]}">${thumb(v[0])}<div class="yr">${esc(v[2])}</div><span class="du">${v[4]}</span>${v[14] ? `<span class="lg">${esc(v[14])}</span>` : ""}</div><div class="tx"><span class="art">${esc(v[2])}</span><span class="vw num">${numeri(v)}</span><p class="ds2">${esc(v[7])}</p><h3>${esc(v[1])}</h3></div></a>`;
    cardF = card;
    drawFav();
    /* Il genere si legge "Lava Music" (Luca, 28 dic 2026) e "Punk" (30 dic 2026, prima "Pop-Punk Italy"); nei dati restano "Indietano" e "Pop-Punk" */ const gT = g =>
      ({ Indietano: "Lava Music", "Pop-Punk": "Punk" })[g] || g;
    const MVY = [
      ...new Set(
        V.concat(VA)
          .sort((a, b) => b[15].localeCompare(a[15]))
          .map(v => v[3])
      )
    ];
    const GEN = ["Pop", "Rap", "Indie", "Rock", "Pop-Punk", "Cantautori", "Dance", "Indietano"];
    const SECS = [
      /* Archivio (Luca, 25 dic 2026): tutti i videoclip degli ultimi 365 giorni, anche quelli di Sanremo, divisi in file per genere (il mese si sceglie coi tasti). Ci entra tutto, anche chi è escluso dalle altre sezioni (VA) e i video senza riprese */ [
        "mv",
        "Archivio",
        v => v[5] === "mv" || v[5] === "sanremo"
      ],
      ...CATS.filter(c => c[0] !== "all" && c[0] !== "mv").map(c => [c[0], c[1], v => v[5] === c[0]])
    ];
    const SK = {};
    SECS.forEach(c => (SK[c[0]] = c));
    SK.punk = ["punk", "Punk", v => v[5] !== "short" && punk(v)];
    SK.trap = ["trap", "Trap Zone", v => v[5] !== "short" && trap(v)];
    SK.lava = ["lava", "Lava Music", v => v[5] !== "short" && lava(v)];
    SK.mundi = ["mundi", MUNDIP, v => v[5] !== "short" && mundi(v)];
    SK.bolo = ["bolo", "Bolo", v => v[5] !== "short" && bolo(v)];
    SK.liguria = ["liguria", "Liguria", v => v[5] !== "short" && liguria(v)];
    SK.mese = ["mese", "Novità", novita];
    SK.livemese = ["livemese", "Live di questo mese", liveMese];
    SK.settimana = ["settimana", "Usciti questa settimana", diSette];
    SK.sanremo = [
      "sanremo",
      "Sanremo 2026",
      v => v[5] === "sanremo"
    ]; /* Niente più fila né pagina Sanremo (Luca, 25 dic 2026): resta solo il nome per la ricerca, le canzoni stanno nelle altre file */
    const base = k => {
      return (k === "mv" ? V.concat(VA) : k === "lava" ? DV : V).filter(SK[k][2]);
    };
    /* Trap Zone, Lava Music e Pop-Punk hanno anche le file della Home, solo coi loro artisti e con le stesse regole (Luca, 28 dic 2026) */ const ZONE =
        { trap, lava, punk, mundi, bolo, liguria },
      NEO = "Neomelodici",
      GIRO = "Il giro di Medaglie d'Oro",
      TRPL = { "Usciti questa settimana": diSette, "Novità": novita, "Top 50 dell'anno": (v, k) => top50Z(k).includes(v) },
      /* File per stile, solo videoclip e live (Luca, 29 dic 2026: "un po' più di struttura netflixiana sia a Lava Music sia a pop punk") */ STILI = {
        punk: ["Pop punk", "Emo punk", "Emo trap"],
        lava: ["Rap e trap", "Pop", "Cantautori", "Indie", "Dance"],
        mundi: ["Rap e trap", "Pop", "Cantautori", "Indie", "Rock"],
        bolo: ["Rap e trap", "Indie", "Cantautori", "Pop", "Rock"],
        liguria: ["Rap e trap", "Pop", "Indie", "Cantautori", "Dance", "Rock"]
      },
      stile = (k, v) =>
        k === "punk"
          ? v[10] !== "Pop-Punk"
            ? "Emo trap"
            : nomiV(v).some(a => PNK.emo.has(nomeP(a)))
              ? "Emo punk"
              : "Pop punk"
          : v[19]
            ? NEO
            : { Rap: "Rap e trap", Indietano: "Indie", "Pop-Punk": (k === "mundi" || k === "bolo" || k === "liguria") && "Rock" }[v[10]] || v[10],
      inStile = (k, v, g) => stile(k, v) === g && v[5] !== "talk" && v[5] !== "story",
      inFila = (k, v, t) => !v[19] && TRPL[t](v, k),
      top50Z = k => {
        if (T50.V !== V || T50.MI !== MI || T50.n !== V.length) T50 = { V, MI, n: V.length };
        return T50[k] || (T50[k] = top50L(ZONE[k], k === "lava" ? DV.filter(v => !v[19]) : V));
      };
    let T50 = {};
    /* Come si divide una pagina: per genere; Pop-Punk e Indietano, che sono un genere solo, per tipo di video (TIPL, Luca, 28 dic 2026). In Lava Music si apre anche la pagina di ogni artista del giro, dalla sua foto */ const aTipi =
        k => !!ZONE[k],
      grp = (k, v) => (v[19] ? NEO : aTipi(k) ? tipoV(v) : v[10]),
      delArt = (v, a) => IND.giro.some(g => g.nome === a && nomiV(v).some(n => (g.di || [a]).includes(n))),
      inG = (k, v, g) => (ZONE[k] && TRPL[g] ? inFila(k, v, g) : (STILI[k] || []).includes(g) ? inStile(k, v, g) : grp(k, v) === g || (k === "lava" && (g === GIRO ? ind(v) : delArt(v, g)))),
      grpL = k =>
        !aTipi(k)
          ? GEN
          : ZONE[k]
            ? [...(STILI[k] || []), ...Object.keys(TRPL), ...TIPL, ...(k === "lava" ? [GIRO, NEO, ...IND.giro.map(g => g.nome)] : [])]
            : TIPL,
      slug = t => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-");
    const gensOf = k => {
      const L = base(k);
      return grpL(k).filter(g => L.some(v => inG(k, v, g)));
    };
    const yrsOf = k => {
      const L = base(k);
      return MVY.filter(y => L.some(v => v[3] === y));
    };
    let SF = {};
    SF_via = k => {
      delete SF[k];
    };
    const fOf = k => {
      const f = SF[k] || { g: "Tutti", y: "Tutti" };
      if (!["Tutti", ...grpL(k)].includes(f.g)) f.g = "Tutti";
      if (!["Tutti", ...MVY].includes(f.y)) f.y = "Tutti";
      return (SF[k] = f);
    };
    const sOk = (k, v) => {
      const f = fOf(k);
      return (f.g === "Tutti" || inG(k, v, f.g)) && (f.y === "Tutti" || v[3] === f.y);
    };
    const chipsG = k =>
      `<div class="yrs gch">${["Tutti", ...gensOf(k).filter(g => !IND.giro.some(x => x.nome === g))].map(g => `<button type="button" data-k="${k}" data-g="${esc(g)}">${esc(gT(g))}</button>`).join("")}</div>`;
    const chipsY = k =>
      `<div class="yrs">${["Tutti", ...yrsOf(k)].map(y => `<button type="button" data-k="${k}" data-y="${y}">${y === "Tutti" ? "Sempre" : y}</button>`).join("")}</div>`;
    $("pkad").innerHTML = adSec("punk");
    [0, 1, 2].forEach(i => ($("ad" + i).innerHTML = ad(i)));
    {
      /* ogni porta una faccia diversa */
      const visti = new Set();
      SECS.forEach(c => {
        const v = girati(base(c[0])).filter(v => !v[18] && !v[19]).sort(piu).find(v => !visti.has(primo(v)));
        if (v) visti.add(primo(v)), facce.add(v[0]);
        portaV(c[0], v);
      });
    }
    {
      const nz = t =>
        String(t || "")
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .toLowerCase();
      /* gli artisti di DRP, dal più amato: la somma dei mi piace dei loro pezzi */
      const arts = (() => {
        const c = new Map();
        DV.forEach(v => {
          if (v[19]) return;
          /* contano i videoclip suoi; chi ha solo live o duetti resta in coda, ma si trova */
          nomiV(v).forEach((a, i) => c.set(a, (c.get(a) || 0) + (v[5] === "mv" && a === primo(v) ? MI[v[0]] || 0 : 0)));
        });
        return [...c].sort((a, b) => b[1] - a[1]).map(x => x[0]);
      })();
      /* la faccia nella goccia: la foto ufficiale dell'artista (oro.json), inquadrata sul volto */
      const viso = a => {
        const c = CA[a];
        if (!c || !c.length || !EMBED) return "";
        const r = c.length > 5 ? c.slice(3, 6) : c[2] || [0, 0, 1], // le band e i disegni: riquadro loro, o l'immagine intera
          w = Math.min(1, r[2] * 0.94),
          x = Math.max(0, Math.min(1 - w, r[0] + (r[2] - w) / 2)),
          y = Math.max(0, Math.min(1 - w, r[1]));
        return `<img alt="" loading="lazy" referrerpolicy="no-referrer" src="${fotoU(c, devicePixelRatio > 1.4 ? 960 : 480)}" style="${fotoP(c)}transform:scale(${(1 / w).toFixed(2)}) translate(${(-x * 100).toFixed(1)}%,${(-y * 100).toFixed(1)}%)">`;
      };
      /* le usa anche il Diary di chi è appena entrato */ window.DRPFACCE = { arts: () => arts.filter(a => (CA[a] || []).length > 2), viso };
      const gocciaA = (a, cl = "") => `<button type="button" class="cgo${cl}" data-sq="${esc(a)}"><span><i>${viso(a)}</i></span><b>${esc(a)}</b></button>`;
      /* uno solo: la faccia, il nome e il suo DROP */
      const soloC = a => `<div class="cgo solo"><span><i>${viso(a)}</i></span><div><b>${esc(a)}</b>${V.some(v => !v[20] && nomiV(v).includes(a)) ? `<button type="button" class="btn" data-solo="${esc(a)}">Droppa</button>` : ""}</div></div>`;
      const GENC = { Pop: "#f0288a", Rap: "#9aa6b8", Indie: "#ffc21a", Rock: "#ff4a3d", "Pop-Punk": "#ff4f9a", Cantautori: "#9a6bff", Dance: "#21e27c", Indietano: "#35b6f7" };
      const vuotaC = () =>
        `<div class="cgr">${arts.filter(a => (CA[a] || []).length > 2).slice(0, 12).map(a => gocciaA(a)).join("")}</div><div class="cge">${GEN.filter(g => DV.some(v => v[10] === g))
          .map(g => `<button type="button" data-sq="${esc(gT(g))}" style="--c:${GENC[g]}">${esc(gT(g))}</button>`)
          .join("")}</div>`;
      /* le facce arrivano dopo i video: se Cerca è già aperta e vuota si ridisegna */
      oroP.then(() => setTimeout(() => $("srp").classList.contains("on") && $("sq2").value.length < 2 && window.zapSearch(""), 60));
      /* Si cerca dall'inizio delle parole: "Olly" non deve dare Molly, Jolly e Hollywood. Se così non esce niente, vale anche a metà parola. */
      const trova = (L, n) => {
        const T = v => nz(v[1] + " " + v[2] + " " + v[3] + " " + v[10] + " " + gT(v[10]) + " " + (SK[v[5]] ? SK[v[5]][1] : "")),
          sp = t => t.split(/[^\p{L}\p{N}]+/u).filter(Boolean),
          P = sp(n),
          W = n.split(/\s+/);
        const A = P.length
          ? L.filter(v => {
              const t = " " + sp(T(v)).join(" ");
              return P.every(w => t.includes(" " + w));
            })
          : [];
        return (
          A.length
            ? A
            : L.filter(v => {
                const t = T(v);
                return W.every(w => t.includes(w));
              })
        ).sort(piu);
      };
      window.zapSearch = q => {
        const n = nz(q).trim();
        const el = $("sres");
        $("srp").classList.toggle("piena", n.length > 1);
        if (n.length < 2) {
          el.innerHTML = vuotaC();
          return;
        }
        const L = trova(DV, n),
          chi = arts.filter(a => (" " + nz(a)).includes(" " + n) && viso(a)),
          uno = chi.find(a => nz(a) === n) || (chi.length === 1 && chi[0]);
        el.innerHTML = L.length
          ? (uno ? soloC(uno) : chi.length ? `<div class="cgr">${chi.slice(0, 6).map(a => gocciaA(a)).join("")}</div>` : "") +
            `<div class="mvgrid">${L.slice(0, 150).map(card).join("")}</div>`
          : `<div class="cno"><b>Non c'è.</b><button type="button" class="btn" data-manca>Proponilo</button></div>`;
      };
      const hq = $("hq"),
        hd = $("hdrop");
      const hfind = q => {
        const n = nz(q).trim();
        if (n.length < 2) return null;
        return trova(V.concat(VA, VN), n);
      };
      const hdraw = () => {
        const L = hfind(hq.value);
        if (!L) {
          hd.hidden = true;
          return;
        }
        hd.hidden = false;
        hd.innerHTML = L.length
          ? L.slice(0, 7)
              .map(
                v =>
                  `<a class="hr" href="${yt(v[0])}" data-id="${v[0]}"><span class="hi">${EMBED && !v[0].includes(":") ? `<img alt="" src="https://i.ytimg.com/vi/${v[0]}/${v[5] === "short" ? "oar2" : "mqdefault"}.jpg" data-fb="https://i.ytimg.com/vi/${v[0]}/hqdefault.jpg">` : ""}</span><span class="ht"><b>${esc(v[1])}</b><small>${esc(v[2])} · ${v[5] === "short" ? "DRP" : esc(SK[v[5]] ? SK[v[5]][1] : v[5])} · ${conti(v)[0] || ""}</small></span></a>`
              )
              .join("") + (L.length > 7 ? `<button type="button" class="hall">Tutti i risultati ›</button>` : "")
          : '<div class="hno">Niente con questo nome.</div>';
      };
      hq.addEventListener("input", hdraw);
      hq.addEventListener("focus", hdraw);
      hd.addEventListener("click", e => {
        if (e.target.closest(".hall")) {
          $("sq2").value = hq.value;
          hd.hidden = true;
          location.hash = "#cerca";
          window.zapSearch(hq.value);
          return;
        }
        if (e.target.closest(".hr"))
          setTimeout(() => {
            hd.hidden = true;
          }, 50);
      });
      hq.addEventListener("keydown", e => {
        if (e.key === "Enter") {
          e.preventDefault();
          $("sq2").value = hq.value;
          hd.hidden = true;
          hq.blur();
          location.hash = "#cerca";
          window.zapSearch(hq.value);
        }
      });
      document.addEventListener("click", e => {
        if (!e.target.closest(".hs")) hd.hidden = true;
      });
      $("sq2").addEventListener("input", e => window.zapSearch(e.target.value));
      $("srp").addEventListener("scroll", () => $("srp").classList.toggle("giu", $("srp").scrollTop > 110), { passive: true });
      $("sres").addEventListener("click", e => {
        /* chi non c'è si propone: la cassetta in Home, col nome già scritto */
        if (e.target.closest("[data-manca]")) {
          $("sga").value = $("sq2").value.trim().slice(0, 60);
          window.DRPPROP("sug");
          location.hash = "#home";
          /* la Home torna prima dov'era: poi si va alla cassetta, due volte perché le file sopra si stanno ancora allungando */
          [450, 1000].forEach(t => setTimeout(() => scrollTo({ top: $("sug").getBoundingClientRect().top + scrollY - 180, behavior: "instant" }), t));
          return;
        }
        const so = e.target.closest("[data-solo]");
        if (so) return soloDrop(so.dataset.solo);
        const b = e.target.closest("[data-sq]");
        if (!b) return;
        $("srp").scrollTop = 0;
        $("sq2").value = b.dataset.sq;
        window.zapSearch(b.dataset.sq);
      });
    }

    const sSync = k => {
      const f = fOf(k);
      document
        .querySelectorAll(`[data-k="${k}"][data-g]`)
        .forEach(b => b.classList.toggle("on", b.dataset.g === f.g && !(f.all && f.g === "Tutti")));
      document.querySelectorAll(`[data-k="${k}"][data-y]`).forEach(b => b.classList.toggle("on", b.dataset.y === f.y));
    };
    /* In evidenza: il videoclip girato più amato degli ultimi due mesi, se no dell'anno */
    const evid = k => {
      /* in Pop-Punk Italy prima gli artisti spinti, uno al giorno */
      const S = k === "punk" ? V.filter(v => v[5] === "mv" && spinto(v)).sort(piu) : [],
        SG = girati(S),
        SP = SG.length ? SG : S;
      if (SP.length) return SP[Math.floor(Date.now() / 864e5) % SP.length];
      const L = girati(base(k))
          /* in copertina di Pop-Punk Italy sempre chi fa pop punk o emo punk, non l'emo trap */ .filter(v => v[5] === "mv" && !v[18] && !v[19] && (k !== "punk" || v[10] === "Pop-Punk"))
          .sort(piu),
        d = new Date(Date.now() - 6e1 * 864e5).toISOString().slice(0, 10);
      return L.find(v => v[15].slice(0, 10) >= d && (MI[v[0]] || 0) >= (MI[(L[9] || L[0])[0]] || 0) / 2) || L[0];
    };
    /* Le file degli artisti spinti, Short compresi: una a testa, o una sola insieme in Home e finché qualcuno ha meno di tre video */
    const fileSu = casa => {
      const di = a => V.filter(v => spinto(v, [a])).sort(piu),
        G = PNK.su.map(a => [a, di(a)]).filter(x => x[1].length),
        R =
          G.length > 1 && (casa || G.some(x => x[1].length < 3))
            ? [[G.map(x => x[0]).join(" e "), V.filter(v => spinto(v)).sort(piu)]]
            : G;
      return R.map(
        ([t, L]) =>
          `<div class="rowh"><h2${t.length > 20 ? ' class="lu"' : ""}>${esc(t)}</h2></div><div class="rail">${L.slice(0, FILA).map(card).join("")}</div>`
      ).join("");
    };
    const rowDraw = k => {
      sSync(k);
      /* Novità Trap, Pop-Punk e Lava, sotto ai tasti DROP (Luca, 29 dic 2026): identiche alla fila generale. Novità Trap salta i pezzi già in Novità (Luca, 30 dic 2026) */
      if (ZONE[k]) {
        const N = base(k)
          .filter(v => inFila(k, v, "Novità") && (k !== "trap" || !(inCasa.mese || []).includes(v[0])))
          .sort(piu)
          .slice(0, FILA);
        if (k === "trap") inCasa.novtrap = N.map(v => v[0]);
        filaNovita($("nov-" + k), { trap: "Novità Trap", punk: "Novità Punk", lava: "Novità Lava", mundi: "Novità " + MUNDIP, bolo: "Novità Bolo", liguria: "Novità Liguria" }[k], `#s-${k}`, N);
      }
    };
    const heroImg = id =>
      id.includes(":")
        ? thumb(id)
        : `<img alt="" src="https://i.ytimg.com/vi/${id}/maxresdefault.jpg" data-fb="https://i.ytimg.com/vi/${id}/hqdefault.jpg">`;
    let pageK = null;
    /* Pagine "Vedi tutto" (Luca, 25 dic 2026: "una cosa netflixiana dove vedi tutte le cose divise, sempre in ordine"): #s-mv = file divise, prima "I più piaciuti" e poi un genere per fila, ognuna per mi piace e di 10 titoli; #s-mv/rap = tutto quel genere; #s-mv/tutti = tutta la sezione in un elenco solo. Le file vanno dalla più alla meno piaciuta; chi ha meno di 3 titoli finisce in "Altri generi". Sotto i 20 titoli resta la griglia. */
    const divisa = (k, L) => {
      if (k === "settimana") return "";
      /* sette giorni: un elenco solo, dal più al meno piaciuto */ const m = new Map();
      L.forEach(v => {
        const g = grp(k, v);
        m.has(g) || m.set(g, []);
        m.get(g).push(v);
      });
      if (!aTipi(k) && (m.size < 2 || L.length < 20)) return "";
      const mi = x => x.reduce((a, v) => a + (MI[v[0]] || 0), 0),
        G = [...m].filter(x => x[1].length > 2).sort((a, b) => mi(b[1]) - mi(a[1])),
        R = [...m]
          .filter(x => x[1].length < 3)
          .flatMap(x => x[1])
          .sort(piu);
      /* togli = la fila salta i video già usciti nelle file sopra; "Vedi tutto" apre comunque l'elenco intero */ const visti = new Set(),
        fila = (t, x, h, cl = "", togli = false) => {
          const n = x.length;
          if (togli) x = x.filter(v => !visti.has(v[0]));
          if (!x.length) return "";
          h = (n > FILA || x.length < n) && h ? `#s-${k}/${h}` : "";
          x.slice(0, FILA).forEach(v => visti.add(v[0]));
          return (
            (h ? capo(t, h) : `<div class="rowh"><h2${t.length > 20 ? ' class="lu"' : ""}>${t}</h2></div>`) +
            `<div class="rail${cl}">${x.slice(0, FILA).map(card).join("")}${h ? fin(h, "c", "th") : ""}</div>`
          );
        },
        /* le novità non si ripetono: se in una settimana sono usciti meno di tre pezzi, basta la fila Novità */ poche = t =>
          STILI[k] && t === "Usciti questa settimana" && L.filter(v => inFila(k, v, t)).length < 3 && L.some(v => novita(v) && !v[19]),
        testa = ZONE[k]
          ? Object.keys(TRPL)
              .map(t => {
                const x = L.filter(v => inFila(k, v, t));
                if (x.length && t.startsWith("Top")) x.slice(0, FILA).forEach(v => visti.add(v[0]));
                return !x.length || poche(t)
                  ? ""
                  : t.startsWith("Top")
                    ? capo(t, `#s-${k}/${slug(t)}`, "Mostra tutti") +
                      `<div class="t10r">${x.slice(0, FILA).map(top50C).join("")}${fin(`#s-${k}/${slug(t)}`, "t1", "im", "Mostra tutti")}</div>`
                    : fila(t, x, slug(t));
              })
              .join("")
          : fila("I più piaciuti", L, "tutti");
      if (STILI[k]) {
        /* Come Netflix: Top 10 coi numeri, novità, gli artisti, una fila per stile, live in grande, poi gli artisti con più pezzi */
        const T = "Top 50 dell'anno";
        visti.clear();
        L.filter(v => inFila(k, v, T))
          .slice(0, FILA)
          .forEach(v => visti.add(v[0]));
        const S = STILI[k].map(g => fila(g, girati(L).filter(v => inStile(k, v, g) && v[5] === "mv" && !v[19]), slug(g), "", true)),
          art = new Map(),
          pd = k === "mundi" || k === "bolo" || k === "liguria" ? "" : $(k === "punk" ? "dpk" : "dpz").innerHTML,
          t50 = L.filter(v => inFila(k, v, T)),
          tipi = t => (m.has(t) ? fila(t, m.get(t), slug(t), t === "Live" || t === "Documentari" ? " gr" : "") : "");
        L.forEach(v => {
          const a = primo(v);
          if (!v[19]) art.set(a, [...(art.get(a) || []), v]);
        });
        const piene = STILI[k].map((g, i) => (girati(L).some(v => inStile(k, v, g) && v[5] === "mv" && !v[19]) ? S[i] : "")),
          soli = [...art]
            .filter(x => x[1].length > 4 && !spinto(x[1][0]))
            .sort((a, b) => mi(b[1]) - mi(a[1]))
            .slice(0, 5)
            .map(([a, x]) => fila("Tutto " + esc(a), x, ""));
        return (
          (k === "punk" && fOf(k).y === "Tutti" ? fileSu() : "") +
          (t50.length
            ? capo("Top 10", `#s-${k}/${slug(T)}`, "Top 50") +
              `<div class="t10r">${t50.slice(0, FILA).map(top50C).join("")}${fin(`#s-${k}/${slug(T)}`, "t1", "im", "Top 50")}</div>`
            : "") +
          Object.keys(TRPL)
            .filter(t => t !== T)
            .map(t => {
              const x = L.filter(v => inFila(k, v, t));
              if (t === "Novità" && x.length < 3 && fOf(k).y === "Tutti")
                return fila(
                  "Novità",
                  girati(L)
                    .filter(v => vm(v) && !v[19])
                    .sort((a, b) => b[15].localeCompare(a[15]))
                    .slice(0, FILA)
                    .sort(piu),
                  ""
                );
              return x.length && !poche(t) ? fila(t, x, slug(t)) : "";
            })
            .join("") +
          (pd && fOf(k).y === "Tutti"
            ? capo(k === "punk" ? "Punk più droppati" : "Lava Music più droppati", "#droppati/" + k) +
              `<div class="t10r apz" style="--c:${k === "punk" ? "#ff4f9a" : "#35b6f7"}">${pd.split("</button>").slice(0, FILA).join("</button>")}</button></div>`
            : "") +
          piene.slice(0, 2).join("") +
          tipi("Live") +
          piene.slice(2).join("") +
          (k === "lava" && IND.giro.length && fOf(k).y === "Tutti" ? giroH() : "") +
          (k === "lava" && m.has(NEO) ? fila(NEO, m.get(NEO), slug(NEO)) : "") +
          tipi("Documentari") +
          tipi("Interviste") +
          soli.join("") +
          tipi("Video ufficiali") +
          tipi("Da ascoltare")
        );
      }
      if (aTipi(k))
        return (
          testa +
          [...TIPL, GIRO, NEO]
            .map(t =>
              t === GIRO
                ? k === "lava" && IND.giro.length && fOf(k).y === "Tutti"
                  ? giroH()
                  : ""
                : m.has(t)
                  ? fila(t, m.get(t), slug(t), "", true)
                  : ""
            )
            .join("")
        );
      return testa + G.map(([g, x]) => fila(gT(g), x, slug(g), "", true)).join("") + (R.length ? fila("Altri generi", R, "", "", true) : "");
    };
    /* Gli artisti del giro: la foto porta ai loro pezzi, il nome sotto al loro profilo ufficiale (Luca, 25 dic 2026: "potremmo collegare ai loro account instagram?"). Solo il link: da Instagram non si prende nessuna foto. */
    const IGI =
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4h12v12M20 4L5 19" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
      igL = g =>
        (g.link || [])
          .filter(l => /^https:/.test(l[1]))
          .map(
            l =>
              `<a class="igl" href="${esc(l[1])}" target="_blank" rel="noopener" aria-label="${esc(g.nome)}: ${esc(l[0])}">${IGI}<span>${esc(l[0])}</span></a>`
          )
          .join("");
    const giroH = () => {
      const L = base("lava");
      return `${capo(GIRO, "#s-lava/" + slug(GIRO))}<div class="igs">${IND.giro
        .map(g => {
          const c = L.some(v => inG("lava", v, g.nome)),
            u = (g.link || [])[0],
            f =
              (g.foto ? "" : esc(g.nome)) +
              (g.foto && EMBED
                ? `<img alt="" loading="lazy" referrerpolicy="no-referrer" src="https://yt3.googleusercontent.com/${esc(g.foto)}=s320-c-k-c0x00ffffff-no-rj">`
                : "");
          return `<div class="ig">${c ? `<a class="if" href="#s-lava/${slug(g.nome)}" aria-label="${esc(g.nome)}">${f}</a>` : u ? `<a class="if" href="${esc(u[1])}" target="_blank" rel="noopener" aria-label="${esc(g.nome)}">${f}</a>` : `<div class="if">${f}</div>`}<h3>${esc(g.nome)}</h3>${igL(g)}</div>`;
        })
        .join("")}</div>`;
    };
    const sPage = (k, sub) => {
      if (!SK[k]) return;
      pageK = k;
      {
        const f0 = fOf(k);
        if (sub !== undefined) {
          f0.g = gensOf(k).find(g => slug(g) === sub) || "Tutti";
          f0.all = sub === "tutti";
        }
        const dentro = f0.all || f0.g !== "Tutti";
        $("mvback").textContent = dentro ? "← Indietro" : "← Home";
        $("mvback").setAttribute("href", dentro ? "#s-" + k : "#home");
        if (!base(k).some(v => sOk(k, v))) {
          f0.g = "Tutti";
          f0.y = "Tutti";
        }
      }
      {
        const f = fOf(k),
          t = f.g !== "Tutti" ? gT(f.g) : f.all ? "I più piaciuti" : SK[k][1];
        $("mvtitle").textContent = t;
        $("mvtitle").classList.toggle("lu", t.length > 20);
      }
      $("mvad").innerHTML = adSec(k);
      $("mvf").innerHTML = (gensOf(k).length > 1 ? chipsG(k) : "") + (yrsOf(k).length > 1 && !["settimana", "mese", "livemese"].includes(k) ? chipsY(k) : "");
      sSync(k);
      const f = fOf(k);
      const L = base(k)
        .filter(v => sOk(k, v))
        .sort(piu);
      const HB = L.filter(v => !v[18] && (!v[19] || f.g === NEO)),
        HE = STILI[k] && f.g === "Tutti" && !f.all && f.y === "Tutti" && evid(k),
        HT = HE ? [HE] : (girati(HB).length ? girati(HB) : HB.length ? HB : [...L]).sort(piu);
      const h = HT[0] || null;
      /* il tasto DROP di genere accanto a Guarda: uguale in Trap Zone, Pop-Punk Italy e Lava Music */
      const tasto = (HE || (k === "trap" && f.g === "Tutti")) && { trap: ["#trap", "TRAP DROP"], punk: ["#punk", "DROP PUNK"], lava: ["#indietano", "DROP LAVA"], mundi: ["#mundi", MUNDI], bolo: ["#bolo", "BOLO DROP"], liguria: ["#liguria", "DROP LIGURIA"] }[k];
      $("mvhero").innerHTML = h
        ? `<div class="hb">${EMBED ? heroImg(h[0]) : ""}</div><div class="hx"><span class="hg">${esc(k === "trap" ? "Trap" : HE ? "In evidenza" : k === "lava" ? (h[19] ? NEO : "Lava Music") : gT(h[10]) || SK[k][1])} · ${esc(h[3])}</span><h2>${esc(h[1])}</h2><b>${esc([h[2], ...conti(h).map(x => x.replace(/ /g, "\u00a0"))].join(" · "))}</b><div class="ha"><a class="hp" href="${yt(h[0])}" data-id="${h[0]}">▶ Guarda</a>${tasto ? `<a class="hp hs" href="${tasto[0]}">${tasto[1]}</a>` : ""}${
            k === "lava"
              ? IND.giro
                  .filter(g => g.nome === f.g)
                  .map(igL)
                  .join("")
              : ""
          }</div></div>`
        : "";
      const rows =
        (f.all || f.g !== "Tutti" ? "" : divisa(k, L)) ||
        (!L.length
          ? ""
          : ZONE[k] && f.g.startsWith("Top")
            ? `<div class="mvgrid t5g">${(T => L.map(v => top50C(v, T.indexOf(v))))(top50Z(k)).join("")}</div>`
            : `<div class="mvgrid">${L.map(card).join("")}</div>`);
      $("mvrows").innerHTML = rows || '<p class="mvno">Niente qui. Prova un altro filtro.</p>';
    };
    window.zapSecPage = sPage;
    /* Da un genere si torna alla pagina divisa, dove l'avevi lasciata, senza allungare la strada del tasto Indietro */ let daDivisa = null;
    const indietro = () => {
      if (daDivisa === pageK) {
        daDivisa = null;
        history.back();
      } else location.replace("#s-" + pageK);
    };
    $("mvback").addEventListener("click", e => {
      if (location.hash.includes("/")) {
        e.preventDefault();
        indietro();
      }
    });
    $("mvrows").addEventListener("click", e => {
      if (e.target.closest('a[href^="#s-"]')) daDivisa = pageK;
    });
    document.addEventListener("click", e => {
      const b = e.target.closest("[data-k]");
      if (!b || !(b.dataset.g || b.dataset.y)) return;
      const k = b.dataset.k,
        f = fOf(k);
      if (b.dataset.g) {
        const h = "#s-" + k + (b.dataset.g === "Tutti" ? "" : "/" + slug(b.dataset.g));
        if (location.hash === h) return;
        if (!base(k).some(v => inG(k, v, b.dataset.g) && (f.y === "Tutti" || v[3] === f.y))) f.y = "Tutti";
        if (h === "#s-" + k) return indietro();
        if (location.hash === "#s-" + k) {
          daDivisa = k;
          location.hash = h;
        } else location.replace(h);
        return;
      }
      if (b.dataset.y) f.y = b.dataset.y;
      if (!base(k).some(v => sOk(k, v))) {
        f.g = "Tutti";
        location.replace("#s-" + k);
      }
      sSync(k);
      if (e.target.closest("#mvp")) {
        sPage(k);
        $("mvp").scrollTo({ top: 0 });
      }
    });
    /* Le file sono sotto lo schermo: una per volta, così la Home risponde subito. Trap Zone per prima: l'Archivio salta quello che c'è già lì */ rowDraw("trap");
    SECS.forEach((c, i) =>
      i ? setTimeout(rowDraw, i * 12, c[0]) : rowDraw(c[0])
    );
    setTimeout(rowDraw, 7, "lava");
    setTimeout(rowDraw, 7, "punk");
    setTimeout(rowDraw, 7, "mundi");
    setTimeout(rowDraw, 7, "bolo");
    setTimeout(rowDraw, 7, "liguria");
  };

  let muted = localStorage.getItem("jerks-mute") === "1",
    sndOk = false;
  let snd = false,
    cur = -1,
    order = [],
    P = null,
    pReady = false,
    pend = null,
    io = null,
    apiLoaded = false,
    st = 0;
  const secs = d =>
    String(d || "")
      .split(":")
      .map(Number)
      .reduce((a, b) => a * 60 + b, 0) || 0;
  const codaS = new Set();
  const startAt = v =>
    codaS.has(v[0]) ? +v[8] || 0 : v[8] !== "" && v[8] != null ? +v[8] : v[5] === "short" ? 0 : Math.min(90, Math.round(secs(v[4]) * 0.08));
  const sh = a => {
    for (let i = a.length - 1; i > 0; i--) {
      const j = (Math.random() * (i + 1)) | 0;
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  // Memoria di chi è entrato: gusti, video visti, "Riprendi", carte già scoperte e quello che sa Droppino. La porta nell'account account.js
  // (raccolta "memoria"), così chi reinstalla DRP la ritrova. "jerks-md" = cambiata e non ancora salvata. I video visti fanno da sé (si sommano).
  const memo = () => {
    try {
      localStorage.setItem("jerks-md", String(Date.now()) + Math.random());
    } catch (_) {}
    window.zapMemPush && window.zapMemPush();
  };
  window.zapMemo = memo;
  // Diary cambiato e non ancora salvato (artisti, loro video, canzone, stato): se DRP si chiude prima, al prossimo accesso vale quello del telefono.
  const daSalvare = k => {
    try {
      const L = (localStorage.getItem("jerks-pd") || "").split(",").filter(x => x && x.split(":")[0] !== k);
      localStorage.setItem("jerks-pd", [...L, k + ":" + Date.now()].join());
    } catch (_) {}
  };
  let taste = {};
  try {
    taste = JSON.parse(localStorage.getItem("jerks-tg") || "{}") || {};
  } catch (_) {}
  /* I conti sui gusti stanno in gusti.js. Qui si raccolgono i segnali: voto da -1 a 1, forza per cuore e Droppa. */
  const salvaGusti = () => {
    try {
      localStorage.setItem("jerks-tg", JSON.stringify(taste));
    } catch (_) {}
    memo();
  };
  const bump = (v, r, forza) => {
    if (!v || r == null) return;
    taste = DrpGusti.impara(taste, v, r, forza);
    salvaGusti();
  };
  const amati = () => (pkMode === "Pop-Punk" ? CUOREPK : pkMode === "Indietano" || pkMode === "Mundi" || pkMode === "Bolo" || pkMode === "Liguria" || pkMode === "Curiosity" ? /./ : CUORE),
    /* un audio con la copertina ferma non apre mai il DROP e non esce più spesso degli altri: i live di Olly ci sono perché li ha voluti Luca (30 dic 2026) */ cuore = i => !DZ[i][17] && amati().test(DZ[i][2]),
    nuovo = i => !window.zapSeenHas(DZ[i][0]);
  const mix = (a, apri) =>
    DrpGusti.ordina(a, {
      catalogo: soloA ? DZ : DV,
      gusti: taste,
      salvati: [...new Set([...fav, ...dr.map(x => x.slice(11))])].map(byId).filter(Boolean),
      preferiti: alb.filter(x => typeof x === "string"),
      umoriDi: window.zapGoccia && window.zapGoccia.umori,
      visto: window.zapSeenHas,
      riferimento: cuore,
      passati: order,
      apertura: apri
    });
  let myMode = false,
    pkMode = false,
    builtMode = "#drop";
  /* DROP PUNK e DROP LAVA: "Tutto" = Short e video con "drop"; con un tasto acceso solo quel tipo, documentari e interviste compresi */ let pkT =
    "";
  /* DROP di un artista solo (Luca, 1 gen 2027: "ci devi buttare tutto quello che riguarda l'artista, anche i Curiosity"): i suoi pezzi, i feat, i live, le interviste e le clip Curiosity, una cosa da sentire e una da scoprire. null = il DROP di sempre */ let soloA = null,
    soloVia = false;
  const soloDrop = (a, cartolina) => {
      soloA = a;
      anArma(cartolina ? a : "");
      soloVia = true;
      builtMode = "";
      enterDrop("#drop");
    },
    /* suo, oppure nominato nel titolo: "Felpa Nera, feat. ANNA" è di Tedua ma c'è lei */
    diLui = v => (v[21] ? nomiC(v) : nomiV(v)).includes(soloA) || (" " + v[1].split(/[^\p{L}\p{N}]+/u).join(" ") + " ").includes(" " + soloA + " "),
    /* apre un videoclip, poi musica e parole si alternano finché ce n'è; gli audio con la copertina ferma e le clip oltre il quarto d'ora vanno in fondo ai loro */
    soloFila = (M, apri) => {
      const parla = i => DZ[i][21] || DZ[i][5] === "talk" || DZ[i][5] === "story",
        tipo = i => (DZ[i][21] ? "clip" : DZ[i][17] ? "audio" : DZ[i][5]),
        giro = (L, ordine) => {
          const G = ordine.map(t => L.filter(i => tipo(i) === t)).filter(g => g.length),
            F = [];
          while (G.some(g => g.length)) G.forEach(g => g.length && F.push(g.shift()));
          return F;
        },
        C = sh(M.filter(i => DZ[i][21])),
        lunga = i => CU[i - DV.length].sec > 900,
        D = mix(
          M.filter(i => !DZ[i][21]),
          apri
        ),
        A = [giro(D.filter(i => !parla(i)), ["mv", "live", "short"]), giro([...D.filter(parla), ...C.filter(i => nuovo(i) && !lunga(i)), ...C.filter(i => !nuovo(i) && !lunga(i)), ...C.filter(lunga)], ["clip", "story", "talk"])],
        F = [];
      A[0].push(...D.filter(i => !parla(i) && DZ[i][17]));
      let k = order.length && !parla(order[order.length - 1]) ? 1 : 0;
      while (A[0].length || A[1].length) {
        if (A[k].length) F.push(A[k].shift());
        k = 1 - k;
      }
      return F;
    };
  const giraPk = v => !!v[16] || (pkMode === "Mundi" && MND.dr.has(v[0])) || (pkMode === "Bolo" && BOL.dr.has(v[0])) || (pkMode === "Liguria" && LIG.dr.has(v[0]));
  const inPk = v => (pkMode === "Trap" ? trap(v) && v[16] !== "indietano" : pkMode === "Indietano" ? lava(v) : pkMode === "Mundi" ? mundi(v) : pkMode === "Bolo" ? bolo(v) : pkMode === "Liguria" ? liguria(v) : punk(v) && v[16] !== "indietano"),
    inDrop = v =>
      pkMode === "Curiosity"
        ? !!v[21]
        : soloA
        ? (!v[20] || v[21]) && diLui(v)
        : v[20] && pkMode !== "Indietano"
        ? false
        : !pkMode
          ? v[5] === "short" || v[16] === true
          : !inPk(v)
            ? false
            : !pkT
              ? v[5] === "short" || (giraPk(v) && v[5] !== "talk" && v[5] !== "story")
              : v[5] !== "short" && tipoV(v) === pkT && (pkT !== "Video ufficiali" || giraPk(v));
  const via = new Set(),
    /* gli artisti tolti con la mossa di Riky (avatar.js): fuori finché non si cambia DROP */ spaccati = new Set();
  /* i pezzi scelti da Drop vanno davanti, poi DRP continua da solo */ let coda = null,
    /* gli id che hanno aperto questo DROP perché scelti (un tasto, Droppino), non usciti da soli: stanno ai primi posti della fila */ scelti = [];
  const suona = (ids, h) => {
    coda = ids;
    builtMode = "";
    enterDrop(h || (ids.every(id => byId(id)[10] === "Pop-Punk") ? "#punk" : "#drop"));
  };
  /* mai lo stesso artista a meno di tre posti, se si può; per il resto l'ordine resta quello */
  const sparsi = (a, nome, chi = []) => {
    const L = [...a],
      F = [];
    while (L.length) {
      const j = Math.max(
          0,
          L.findIndex(x => !chi.includes(nome(x)))
        ),
        x = L.splice(j, 1)[0];
      F.push(x);
      chi = [...chi, nome(x)].slice(-3);
    }
    return F;
  };
  const batch = () => {
    if (coda) {
      const m = coda.map(id => DV.findIndex(v => v[0] === id)).filter(i => i >= 0 && !via.has(DV[i][0]));
      coda = null;
      if (m.length) {
        m.forEach(i => codaS.add(DV[i][0]));
        return m;
      }
    }
    if (pkMode === "Curiosity") {
      const T = CZ.map((_, j) => DV.length + j).filter(i => !via.has(DZ[i][0]) && (czF ? czF.has(DZ[i][0]) : !(CU[i - DV.length].sec > 900))),
        S = T.filter(i => !bad.includes(DZ[i][0])),
        M = S.length ? S : T,
        U = new Set(order.slice(-Math.min(400, Math.floor(M.length * 0.7)))),
        A = sh(M.filter(i => !U.has(i))),
        L = [...A.filter(nuovo), ...A.filter(i => !nuovo(i))];
      return sparsi(
        L,
        i => DZ[i][2],
        order.slice(-3).map(i => DZ[i][2])
      );
    }
    if (myMode) {
      const m = fav.map(id => DV.findIndex(v => v[0] === id && (v[5] === "short" || v[16]))).filter(i => i >= 0 && !via.has(DV[i][0]));
      if (m.length) return sh(m);
    }
    const ids = soloA && new Set(DV.map(v => v[0])),
      T = (soloA ? DZ : DV)
        .map((_, i) => i)
        .filter(
          i =>
            inDrop(DZ[i]) &&
            !via.has(DZ[i][0]) &&
            !(spaccati.size && nomiV(DZ[i]).some(a => spaccati.has(nomeP(a)))) &&
            (pkMode || soloA || (zsrc === "tt") === DZ[i][0].startsWith("tt:")) &&
            !(soloA && DZ[i][21] && ids.has(DZ[i][0]))
        ),
      S = T.filter(i => !bad.includes(DZ[i][0]));
    /* quello appena passato non torna subito, se c'è altro da far uscire */
    const M = S.length ? S : T,
      U = new Set(order.slice(-(soloA ? Math.max(0, M.length - 3) : Math.min(60, M.length >> 1))));
    if (soloA)
      return soloFila(
        M.filter(i => !U.has(i)),
        !order.length
      );
    return spingi(
      mix(
        M.filter(i => !U.has(i)),
        !order.length
      ),
      M
    );
  };
  /* DROP PUNK: gli artisti spinti aprono e poi tornano ogni sette video, a turno. Solo pezzi degli ultimi 365 giorni come tutti (Luca, 30 dic 2026), quindi sono pochi: lo stesso video mai prima di venticinque. */
  let suFila = [];
  const spingi = (L, M) => {
    if (pkMode !== "Pop-Punk" || pkT) return L;
    let S = M.filter(i => spinto(DZ[i]));
    if (!S.length || S.length === M.length) return L;
    if (suFila.length !== S.length || S.some(i => !suFila.includes(i))) {
      /* mescolati e alternati: uno di Naska, uno di Panetti, chi finisce ricomincia dopo */
      const G = PNK.su.map(a => sh(S.filter(i => spinto(DZ[i], [a]))));
      suFila = S.map((_, n) => G.map(g => g[n])).flat().filter((i, n, T) => i != null && T.indexOf(i) === n);
    }
    S = suFila;
    const F = [],
      altri = L.filter(i => !S.includes(i)),
      /* quanti video fa è uscito l'ultimo spinto */ fa = [...order].reverse().findIndex(i => S.includes(i));
    let passo = fa < 0 ? 7 : fa + 1;
    /* quello che manca da più tempo, e se si può non lo stesso artista di prima: si guarda la fila vera, che dopo ogni video si rifà */
    const prossimo = () => {
      const T = [...order, ...F],
        prima = [...T].reverse().find(i => S.includes(i)),
        chi = prima == null ? null : PNK.su.find(a => spinto(DZ[prima], [a])),
        L = S.filter(i => !T.slice(-24).includes(i)).sort((a, b) => T.lastIndexOf(a) - T.lastIndexOf(b));
      return L.find(i => !(chi && spinto(DZ[i], [chi]))) ?? L[0] ?? -1;
    };
    altri.forEach(i => {
      if (passo >= 7) {
        const x = prossimo();
        if (x >= 0) {
          F.push(x);
          passo = 1;
        }
      }
      F.push(i);
      passo++;
    });
    return F;
  };
  let zsrc = localStorage.getItem("jerks-src") === "tt" ? "tt" : "yt";
  const slide = (k, n) => {
    const v = DZ[k];
    return `<section class="sl${v[5] === "short" ? " v" : ""}" data-i="${n}"><div class="vid">${v[5] === "short" && EMBED && !v[0].includes(":") ? `<img alt="" loading="lazy" decoding="async" src="https://i.ytimg.com/vi/${v[0]}/oar2.jpg" data-fb="https://i.ytimg.com/vi/${v[0]}/hqdefault.jpg">` : thumb(v[0])}<span class="nm">${esc(v[2])}</span></div><div class="info"><h3>${esc(v[1])}</h3><div class="a">${esc(v[2])}</div><div class="vw">${v[21] ? esc(v[21]) : numV(v[11])}</div></div></section>`;
  };
  const addSlides = (ks, from) => {
    $("slides").insertAdjacentHTML("beforeend", ks.map((k, j) => slide(k, from + j)).join(""));
    $("feed")
      .querySelectorAll(".sl:not([data-o])")
      .forEach(el => {
        el.dataset.o = 1;
        io.observe(el);
      });
  };
  const buildZap = () => {
    codaS.clear();
    spaccati.clear();
    if (zsrc === "tt" && !V.some(v => v[0].startsWith("tt:"))) zsrc = "yt";
    if (io) io.disconnect();
    io = new IntersectionObserver(
      es =>
        es.forEach(e => {
          if (e.isIntersecting && e.intersectionRatio > 0.6) tune(+e.target.dataset.i);
        }),
      { root: $("feed"), threshold: [0.6] }
    );
    drawSrc();
    drawTipi();
    scelti = coda || [];
    order = batch().slice(0, 40);
    $("slides").innerHTML = "";
    addSlides(order, 0);
  };
  const drawSrc = () => {
    document.querySelectorAll("#zsrc button").forEach(b => b.classList.toggle("on", b.dataset.src === zsrc));
    $("zsrc").hidden = myMode || pkMode || soloA || !V.some(v => v[0].startsWith("tt:"));
  };
  $("zsrc").addEventListener("click", e => {
    const b = e.target.closest("[data-src]");
    e.stopPropagation();
    if (!b || b.dataset.src === zsrc) return;
    zsrc = b.dataset.src;
    localStorage.setItem("jerks-src", zsrc);
    drawSrc();
    hide();
    ttOff();
    cur = -1;
    order = [];
    buildZap();
    $("feed").scrollTop = 0;
    tune(0);
  });
  const drawTipi = () => {
    const ora = pkT,
      L = pkMode
        ? TIPL.slice(0, 4).filter(t => {
            pkT = t;
            return DV.filter(v => inDrop(v) && !bad.includes(v[0])).length > 1;
          })
        : [];
    pkT = ora;
    if (soloA) {
      const soloM = MG.find(r => r.artista === soloA);
      $("ztip").hidden = false;
      $("ztip").innerHTML = `<button type="button" class="on" aria-pressed="true">Solo ${esc(soloA)}</button><button type="button" data-tutti aria-pressed="false">Tutti</button>${soloM ? `<button type="button" data-rec="${esc(soloM.id)}" aria-pressed="false">La recensione</button>` : ""}`;
      return;
    }
    $("ztip").hidden = L.length < 2;
    $("ztip").innerHTML =
      L.length < 2
        ? ""
        : ["", ...L]
            .map(
              t =>
                `<button type="button" data-t="${t}" class="${t === pkT ? "on" : ""}" aria-pressed="${t === pkT}">${t || "Tutto"}</button>`
            )
            .join("");
  };
  $("ztip").addEventListener("click", e => {
    const b = e.target.closest("[data-t]");
    e.stopPropagation();
    const rec = e.target.closest("[data-rec]");
    if (rec) return void (location.hash = "#magazine/" + rec.dataset.rec);
    if (e.target.closest("[data-tutti]")) {
      soloA = null;
      builtMode = "";
      return enterDrop("#drop");
    }
    if (!b || b.dataset.t === pkT) return;
    const x = $("ztip").scrollLeft;
    pkT = b.dataset.t;
    hide();
    cur = -1;
    order = [];
    buildZap();
    $("ztip").scrollLeft = x;
    $("feed").scrollTop = 0;
    tune(0);
  });
  const slEl = n => $("feed").querySelector(`[data-i="${n}"]`);
  const place = n => {
    const el = slEl(n);
    if (!el) return;
    const v = el.querySelector(".vid"),
      t = $("tv").style;
    t.left = v.offsetLeft + "px";
    t.top = el.offsetTop + v.offsetTop + "px";
    t.width = v.offsetWidth + "px";
    t.height = v.offsetHeight + "px";
  };
  const goTo = n => {
    const el = slEl(n);
    if (el) $("feed").scrollTo({ top: el.offsetTop, behavior: "smooth" });
  };
  const setOp = o => {
    $("tv").style.opacity = o;
    $("tv").classList.toggle("si", !!o);
    if (cur >= 0) {
      const l = slEl(cur);
      l && $("zap").classList.toggle("lar", !l.classList.contains("v"));
    }
    $("feed")
      .querySelectorAll(".sl.live")
      .forEach(x => {
        if (!o || +x.dataset.i !== cur) x.classList.remove("live");
      });
    if (o && cur >= 0) slEl(cur)?.classList.add("live");
  };
  const show = n => {
    if (typeof watch === "function") watch(n);
    place(n);
    syncFav();
    setOp((ytWait || ytHold) && !isTT() ? 0 : 1);
  };
  const hide = () => {
    setOp(0);
    $("feed")
      .querySelectorAll(".sl.live")
      .forEach(x => x.classList.remove("live"));
  };
  let tSt = 0,
    tT = 0;
  const TF = () => $("ttf");
  const isTT = () => cur >= 0 && order.length && DZ[order[cur]][0].startsWith("tt:");
  const tPost = (type, value) => {
    try {
      TF().contentWindow.postMessage({ type, value, "x-tiktok-player": true }, "*");
    } catch (_) {}
  };
  addEventListener("message", e => {
    if (!/^https:\/\/([\w-]+\.)*tiktok\.com$/.test(e.origin)) return;
    let d = e.data;
    if (typeof d === "string") {
      try {
        d = JSON.parse(d);
      } catch (_) {
        return;
      }
    }
    if (!d || !d["x-tiktok-player"]) return;
    if (d.type === "onStateChange") tSt = d.value;
    if (d.type === "onCurrentTime" && d.value) tT = d.value.currentTime || 0;
    if (d.type === "onPlayerReady" && snd) tPost("unMute");
  });
  const ttOff = () => {
    const f = TF();
    if (f && !f.hidden) {
      f.hidden = true;
      f.src = "about:blank";
    }
    const y = P && P.getIframe && P.getIframe();
    if (y) y.style.visibility = "";
  };
  /* AUDIO: "muted" e' quello che vuole chi guarda, "snd" quello che si sente adesso. Misurato il 28 dic 2026: durante la pubblicita' il player resta a -1 (3, poi -1) finche' non finisce. Un video lento o con la pubblicita' davanti NON e' un audio bloccato: si passa al muto solo se il telefono rifiuta davvero (onAutoplayBlocked) o se l'audio non e' mai partito, e dal video dopo si riprova da soli. */
  let partito = false,
    carica = false,
    mutoAt = 0,
    rifiuti = 0;
  const zitto = () => {
      mutoAt = Date.now();
      P.mute();
    },
    perOraMuto = () => {
      if (snd) {
        snd = false;
        syncSnd();
      }
      zitto();
      P.playVideo();
    };
  const bloccato = e => {
    if (e.target !== P || isTT() || partito || !$("zap").classList.contains("on")) return;
    if (snd && ++rifiuti > 1) sndOk = false;
    perOraMuto();
  };
  const voce = () => {
    if (!snd && Date.now() - mutoAt > 1500 && P.isMuted && P.isMuted() === false && partito) {
      /* acceso dai comandi di YouTube */ snd = sndOk = true;
      muted = false;
      localStorage.setItem("jerks-mute", "0");
      syncSnd();
    } else if (!snd && !muted && (sndOk || (rifiuti < 2 && navigator.userActivation && navigator.userActivation.hasBeenActive))) {
      snd = true;
      syncSnd();
    }
    partito = carica = false;
  };
  const soccorso = n => {
    const me = P,
      fermo = k =>
        P === me &&
        !isTT() &&
        cur === n &&
        !partito &&
        $("zap").classList.contains("on") &&
        P.getPlayerState &&
        k.includes(P.getPlayerState());
    setTimeout(
      () => {
        if (!fermo([2, 5])) return;
        if (!sndOk) {
          if (snd) rifiuti++;
          perOraMuto();
        } else P.playVideo();
      },
      sndOk ? 2500 : 1600
    );
    setTimeout(() => {
      if (fermo(sndOk ? [2, 5] : IOS ? [2, 3, 5] : [2, 5]) || (!sndOk && !carica && fermo([-1]))) perOraMuto();
    }, 5000);
  };
  /* Prima volta con l'audio e player a -1: se il tempo cammina e' la pubblicita', che sta suonando (misurato il 28 dic 2026), quindi l'audio e' permesso. Se il tempo resta fermo per 2 secondi, il telefono l'ha rifiutato. */
  const accerta = () => {
    const me = P,
      n = cur;
    let t = null,
      k = 0;
    const giro = () => {
      if (P !== me || cur !== n || partito || !snd || sndOk || isTT() || !$("zap").classList.contains("on") || P.getPlayerState() !== -1)
        return;
      const o = P.getCurrentTime() || 0;
      if (t !== null && o - t > 0.1 && o - t < 2) {
        sndOk = true;
        rifiuti = 0;
        return;
      }
      t = o;
      if (++k > 5) {
        rifiuti++;
        perOraMuto();
        return;
      }
      setTimeout(giro, 400);
    };
    giro();
  };
  /* IL PLAYER MORTO (Luca, 1 gen 2027: la faccina triste al posto del video, tornando da una Leggendaria). Quando al telefono manca memoria Android chiude il processo di YouTube, e la pagina non viene avvisata: getPlayerState resta fermo all'ultima risposta. Allora gli si chiede ogni tanto se c'è: è il saluto che fa già la libreria di YouTube, e un player vivo risponde subito anche in pubblicità o senza rete (provato col player vero). Chi tace per tre secondi non c'è più: se ne fa uno nuovo, ufficiale come il primo, che riparte da dove eravamo */
  let muto = false,
    nasceT = 0,
    giroV = 0,
    rinato = [],
    riprendi = null;
  const risponde = y =>
    new Promise(ok => {
      const f = y.getIframe(),
        w = f && f.contentWindow;
      if (!w) return ok(false);
      if (!/^https:\/\/www\.youtube/.test(f.src)) return ok(true);
      let k = 0,
        t = 0;
      const fine = x => {
          clearInterval(t);
          removeEventListener("message", senti);
          ok(x);
        },
        senti = e => e.source === w && fine(true),
        bussa = () => {
          if (k++ > 5) return fine(false);
          try {
            w.postMessage('{"event":"listening","id":1,"channel":"widget"}', "*");
          } catch (_) {}
        };
      addEventListener("message", senti);
      t = setInterval(bussa, 500);
      bussa();
    });
  const inDROP = () => $("zap").classList.contains("on") && !document.hidden;
  /* al posto dell'iframe morto, uno vuoto con lo stesso nome: lì nasce il player nuovo */
  const sgombra = y => {
    const f = y.getIframe(),
      d = document.createElement("div");
    d.id = f.id;
    f.replaceWith(d);
    try {
      y.destroy();
    } catch (_) {}
    if (!d.isConnected) {
      const x = $(d.id);
      x ? x.replaceWith(d) : TF().before(d);
    }
    return d.id;
  };
  const rinasci = () => {
    const ora = Date.now();
    rinato = rinato.filter(t => ora - t < 12e4);
    /* se muore di continuo non si insiste: resta la copertina, e si riprova alla clip dopo */
    if (!navigator.onLine || rinato.length > 2) return;
    rinato.push(ora);
    const qui = cur >= 0 && !isTT() && !calma && !attesa;
    let s = 0;
    try {
      s = partito ? P.getCurrentTime() || 0 : 0;
      if (partito || !riprendi || !qui) riprendi = qui ? { n: cur, s: Math.floor(s), ferma: partito && P.getPlayerState() === 2 } : null;
    } catch (_) {
      riprendi = null;
    }
    pReady = false;
    pend = qui ? cur : null;
    partito = carica = false;
    nasce(sgombra(P));
  };
  let sente = 0;
  const polso = async () => {
    if (sente || !P || !pReady || !inDROP()) return;
    sente = 1;
    const p = P,
      qui = giroV,
      q = Q && Q.getIframe && Q.cueVideoById ? Q : null,
      [vp, vq] = await Promise.all([risponde(p), q ? risponde(q) : true]);
    sente = 0;
    /* intanto si è usciti, o i due si sono scambiati di posto: si richiede */
    if (!inDROP()) return;
    if (!vq && Q === q && qui === giroV) {
      Q = null;
      qReady = qPend = false;
      qId = null;
      sgombra(q);
    }
    if (P !== p || qui !== giroV) return polso();
    muto = !vp;
    if (vp) return;
    clearTimeout(ytWT);
    ytWait = !isTT();
    if (!isTT()) hide();
    rinasci();
  };
  setInterval(polso, 5000);
  document.addEventListener("visibilitychange", () => {
    giroV++;
    polso();
  });
  const play = n => {
    const v = DZ[order[n]];
    /* il player sta rinascendo: la clip parte appena è pronto */ if (P && !pReady && !v[0].startsWith("tt:")) {
      pend = n;
      return;
    }
    const torna = riprendi && riprendi.n === n ? riprendi : null,
      st = torna && torna.s > 4 ? torna.s : startAt(v);
    riprendi = null;
    if (P && pReady && !v[0].startsWith("tt:")) voce();
    if (v[0].startsWith("tt:")) {
      if (P && pReady) P.pauseVideo();
      const y = P && P.getIframe && P.getIframe();
      if (y) y.style.visibility = "hidden";
      const f = TF();
      tSt = 0;
      tT = 0;
      f.src =
        "https://www.tiktok.com/player/v1/" +
        v[0].slice(3) +
        "?autoplay=1&loop=1&muted=" +
        (snd ? 0 : 1) +
        "&controls=0&progress_bar=0&play_button=0&volume_control=0&fullscreen_button=0&timestamp=0&music_info=0&description=0&rel=0&native_context_menu=0&closed_caption=0";
      f.hidden = false;
      show(n);
      return;
    }
    ttOff();
    /* su iPhone l'audio resta acceso solo se il player non cambia */ if (Q && qReady && qId === v[0] && !(IOS && !muted)) {
      if (IOS) sndOk = false;
      const o = P;
      P = Q;
      Q = o;
      qReady = false;
      qId = null;
      const pi = P.getIframe(),
        qi = Q.getIframe();
      pi.style.visibility = "";
      pi.style.zIndex = 1;
      qi.style.visibility = "hidden";
      qi.style.zIndex = 0;
      try {
        Q.pauseVideo();
      } catch (_) {}
      if (snd) {
        P.unMute();
        P.setVolume(100);
      } else zitto();
      P.playVideo();
      ytWait = true;
      show(n);
      svela();
      soccorso(n);
      polso();
      return;
    }
    if (torna && torna.ferma) {
      /* era in pausa: torna in pausa, non riparte da sola */
      P.cueVideoById({ videoId: v[0], startSeconds: st });
      show(n);
      return;
    }
    ytWait = true;
    if (snd) {
      P.unMute();
      P.setVolume(100);
    } else zitto();
    P.loadVideoById({ videoId: v[0], startSeconds: st });
    show(n);
    soccorso(n);
    svela();
    polso();
  };
  /* se non arriva nessun segno, dopo 2 secondi e mezzo il player si mostra comunque */ const svela = () => {
    clearTimeout(ytWT);
    ytWT = setTimeout(() => {
      /* non ha ancora risposto: prima si capisce se c'è */ if (sente || muto) return svela();
      if (ytWait && !isTT() && $("zap").classList.contains("on")) {
        ytWait = false;
        setOp(1);
      }
    }, 2500);
  };
  let ytHold = false,
    qSt = 0,
    ytWait = false,
    ytWT = 0,
    Q = null,
    qReady = false,
    qId = null,
    qPend = null;
  let bad = [];
  localStorage.removeItem("jerks-bad");
  try {
    bad = JSON.parse(localStorage.getItem("jerks-bad2") || "[]");
  } catch (_) {}
  window.zapBad = bad;
  const markBad = id => {
    if (id && !bad.includes(id)) {
      bad.push(id);
      try {
        localStorage.setItem("jerks-bad2", JSON.stringify(bad.slice(-200)));
      } catch (_) {}
    }
  };
  const skipCh = () => {
    if (!$("zap").classList.contains("on") || cur < 0) return;
    if (visione) visione.automatico = true;
    goTo(cur + 1);
  };
  /* Si ricordano solo i video tolti o non incorporabili (100, 101, 150): una rete lenta non deve far sparire un video per sempre. */ const rotto =
    e => [100, 101, 150].includes(e.data);
  const yerr = e => {
    if (!navigator.onLine) return;
    if (e.target === Q) {
      if (rotto(e)) markBad(qId);
      qId = null;
      qReady = false;
      qPend = false;
      return;
    }
    if (e.target !== P || cur < 0) return;
    if (rotto(e)) markBad(DZ[order[cur]][0]);
    skipCh();
  };
  let wdT = 0;
  const watch = n => {
    clearTimeout(wdT);
    wdT = setTimeout(() => {
      if (cur !== n || document.hidden || !$("zap").classList.contains("on") || isTT() || muto) return;
      if ($("tv").style.opacity !== "1" && navigator.onLine) skipCh();
    }, 8000);
  };
  const ysc = e => {
    if (e.target === Q) {
      if (e.data === 5 && qPend) {
        qPend = false;
        qReady = true;
        qSt = startAt(DZ.find(x => x[0] === qId) || []);
      }
      return;
    }
    if (e.target !== P) return;
    if (calma || attesa) {
      if (e.data === 1 || e.data === 3) P.pauseVideo();
      return;
    }
    if (e.data === 3) carica = true;
    /* pubblicita' partita: si fa vedere subito, prima restava coperta 6 secondi e sembrava un caricamento */ if (
      e.data === -1 &&
      carica &&
      !isTT()
    ) {
      if (ytWait) {
        ytWait = false;
        setOp(1);
      }
      if (snd && !sndOk) accerta();
    }
    if (e.data === 1) {
      partito = true;
      if (visione) visione.partito = true;
      if (snd) {
        sndOk = true;
        rifiuti = 0;
      }
    }
    /* i pezzi in fila da Drop si sentono interi, uno dopo l'altro */ if (
      e.data === 0 &&
      cur >= 0 &&
      !isTT() &&
      !document.body.classList.contains("cmon") &&
      codaS.has(DZ[order[cur]][0])
    ) {
      skipCh();
      return;
    }
    if (e.data === 1 && ytWait && !isTT()) {
      ytWait = false;
      setOp(1);
    }
    if (e.data === 1 && cur >= 0) preNext(cur);
  };
  /* Il prossimo video si prepara soltanto (cue), non parte: YouTube vieta i player che vanno di nascosto e due che partono insieme. */ const preNext =
    n => {
      if (IOS && !muted) return;
      if (!Q) {
        secondo();
        return;
      }
      if (!Q.cueVideoById) return;
      const k = order[n + 1];
      if (k == null) return;
      const v = DZ[k];
      if (!v || v[0].includes(":")) {
        qId = null;
        return;
      }
      if (qId === v[0]) return;
      qId = v[0];
      qReady = false;
      qPend = true;
      try {
        Q.mute();
        Q.cueVideoById({ videoId: v[0], startSeconds: startAt(v) });
      } catch (_) {}
    };
  const secondo = () => {
    /* il posto libero: dopo uno scambio P può stare in tvq */ const posto = P.getIframe().id === "tvq" ? "tvp" : "tvq";
    Q = new YT.Player(posto, {
      host: ytCasa(),
      width: "100%",
      height: "100%",
      playerVars: { autoplay: 0, mute: 1, playsinline: 1, controls: 1, rel: 0, modestbranding: 1, iv_load_policy: 3 },
      events: {
        onReady: () => {
          const qi = Q.getIframe();
          qi.style.visibility = "hidden";
          qi.style.zIndex = 0;
          if (cur >= 0) preNext(cur);
        },
        onStateChange: ysc,
        onError: yerr,
        onAutoplayBlocked: bloccato
      }
    });
    const qi = Q.getIframe && Q.getIframe();
    if (qi) {
      qi.style.visibility = "hidden";
      qi.style.zIndex = 0;
    }
  };
  const nasce = posto => {
    /* morto prima ancora di essere pronto */ clearTimeout(nasceT);
    nasceT = setTimeout(() => {
      if (!pReady && inDROP() && navigator.onLine) rinasci();
    }, 25e3);
    P = new YT.Player(posto, {
      host: ytCasa(),
      width: "100%",
      height: "100%",
      playerVars: { autoplay: 1, mute: 1, playsinline: 1, controls: 1, rel: 0, modestbranding: 1, iv_load_policy: 3 },
      events: {
        onStateChange: ysc,
        onError: yerr,
        onAutoplayBlocked: bloccato,
        onReady: () => {
          pReady = true;
          muto = false;
          zitto();
          P.getIframe().style.zIndex = 1;
          if (isTT()) P.getIframe().style.visibility = "hidden";
          if (pend != null) {
            const p = pend;
            pend = null;
            if ($("zap").classList.contains("on")) play(p);
          }
        }
      }
    });
  };
  const loadApi = () => {
    if (apiLoaded) return;
    apiLoaded = true;
    window.onYouTubeIframeAPIReady = () => nasce("tvp");
    const sc = document.createElement("script");
    sc.src = "https://www.youtube.com/iframe_api";
    sc.onerror = () => {
      sc.remove();
      apiLoaded = false;
    };
    document.head.appendChild(sc);
  };
  let dw = 0;
  /* Quanto resti su un video: lo conta il nostro orologio, fermo quando DRP non si vede. Il tempo non si salva: diventa un voto e si butta. */
  let visione = null,
    piuAvanti = -1; /* il posto più lontano raggiunto: prima di lì è un ritorno */
  const iniziaVisione = (n, ritorno) => {
    visione = $("zap").classList.contains("on") && !DZ[order[n]][21]
      ? { v: DZ[order[n]], ms: 0, da: document.hidden ? 0 : Date.now(), ritorno, partito: false, salvato: false, automatico: false }
      : null;
  };
  const fermaOrologio = () => {
    if (visione && visione.da) {
      visione.ms += Date.now() - visione.da;
      visione.da = 0;
    }
  };
  const chiudiVisione = uscita => {
    if (!visione) return;
    fermaOrologio();
    const { v, ms, ritorno, partito, salvato, automatico } = visione;
    visione = null;
    if (automatico) return; /* passato da solo (video rotto): non è una scelta */
    const voto = DrpGusti.voto({ secondi: ms / 1000, partito: partito || v[0].startsWith("tt:"), ritorno, salvato });
    if (uscita && voto < 0) return; /* uscire dal DROP non è bocciare il video */
    if (voto) bump(v, voto);
  };
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) fermaOrologio();
    else if (visione && !visione.da) visione.da = Date.now();
  });
  /* Come TikTok: il video dopo è già pronto e resta, dal successivo in poi la fila si rifà con quello che si è appena capito. */
  const rimescola = n => {
    if (cur !== n || myMode || pkMode === "Curiosity" || !$("zap").classList.contains("on") || order.slice(n + 1).some(i => codaS.has(DZ[i][0]))) return;
    const da = n + 2;
    if (order.length < da) return;
    const vecchi = order.slice(da);
    order.length = da;
    const nuovi = batch().slice(0, 40);
    if (!nuovi.length) {
      order.push(...vecchi);
      return;
    }
    $("feed")
      .querySelectorAll(".sl")
      .forEach(el => {
        if (+el.dataset.i >= da) el.remove();
      });
    order.push(...nuovi);
    addSlides(nuovi, da);
  };
  /* Lo scherzo di Droppina (droppina.js, Luca, 30 dic 2026): mentre il giallo copre lo schermo il player è nascosto e fermo, e la clip nuova non è ancora partita. Mai niente sopra a un video che va: lo vieta YouTube. */ let calma =
    false;
  /* la fila dopo il pezzo di adesso si rifà con questi */
  const rifai = L => {
    const da = cur + 1;
    order.length = da;
    $("feed")
      .querySelectorAll(".sl")
      .forEach(el => {
        if (+el.dataset.i >= da) el.remove();
      });
    L = L.slice(0, 40);
    order.push(...L);
    addSlides(L, da);
  };
  window.zapCalma = {
    tema: () => $("zap").classList.contains("on") && pkMode,
    /* LA MOSSA DELLO SKATER (avatar.js): gli si dà la fila di adesso e lui dice chi viene dopo. Non è un voto: i gusti non cambiano */
    mossa: scegli => {
      if (cur < 0 || calma) return false;
      const nomi = i => nomiV(DZ[i]).map(nomeP),
        visto = i => window.zapSeenHas(DZ[i][0]),
        noti = new Set([...DV.filter(v => window.zapSeenHas(v[0])), ...[...fav, ...dr.map(x => x.slice(11))].map(byId).filter(Boolean)].flatMap(v => nomiV(v).map(nomeP))),
        /* tutti i pezzi di questo DROP, anche quelli che di solito non ci girano (audio, live): a chi resta su un artista ne servono di più */
        larga = DV.map((_, i) => i).filter(i => (!DV[i][20] || pkMode === "Indietano") && pkMode && inPk(DV[i]) && DV[i][5] !== "talk" && DV[i][5] !== "story" && !via.has(DV[i][0]) && !bad.includes(DV[i][0])),
        x = scegli({ fila: batch(), larga, passati: order.slice(0, cur + 1), nomi, uscita: i => DZ[i][15] || "", visto, noti, insieme: i => nomi(i).length > 1 || !!ospitiT(DZ[i][1])[0] });
      if (!x) return false;
      (x.via || []).forEach(a => spaccati.add(a));
      if (visione) visione.automatico = true;
      rifai([x.i, ...batch().filter(i => i !== x.i)]);
      goTo(cur + 1);
      return true;
    },
    pezzi: f => DV.filter(f),
    va: () => !!(P && pReady && !ytWait && !isTT() && P.getPlayerState && P.getPlayerState() === 1),
    vaiA: goTo,
    dove: () => cur,
    chi: () => (cur >= 0 ? DZ[order[cur]] : null),
    ce: n => !!slEl(n),
    /* se la clip la toglie lei non è una scelta della persona: non conta nei gusti */
    salta: n => {
      if (visione) visione.automatico = true;
      goTo(n);
    },
    /* DROP PUNK: i pezzi che infila lei subito dopo questo; codaS li tiene fermi finché non sono passati. Torna quanti ne ha messi */
    infila: ids => {
      if (cur < 0) return 0;
      const m = ids.map(id => DV.findIndex(v => v[0] === id)).filter(i => i >= 0 && !via.has(DV[i][0]) && !bad.includes(DV[i][0]) && (!soloA || inDrop(DV[i]))); // nel DROP di un artista solo entra soltanto lui
      if (!m.length) return 0;
      m.forEach(i => codaS.add(DV[i][0]));
      rifai([...m, ...batch().filter(i => !m.includes(i))]);
      return m.length;
    },
    /* via quelli rimasti: da qui in poi la fila di sempre */
    libera: () => {
      codaS.clear();
      const b = batch();
      if (cur >= 0 && b.length) rifai(b);
    },
    ferma: () => {
      calma = true;
      if (visione) visione.automatico = true;
      clearTimeout(ytWT);
      ytWait = false;
      P.pauseVideo();
      hide();
    },
    sposta: n => {
      const el = calma && slEl(n);
      if (el) $("feed").scrollTo({ top: el.offsetTop, behavior: "instant" });
    },
    fine: n => {
      if (!calma) return;
      calma = false;
      /* avanti di una, o indietro a dove era cominciata la corsa */
      if (n !== undefined && n !== cur && slEl(n) && $("zap").classList.contains("on")) {
        $("feed").scrollTo({ top: slEl(n).offsetTop, behavior: "instant" });
        return tune(n);
      }
      if (cur < 0 || !$("zap").classList.contains("on")) return;
      const el = slEl(cur);
      if (el) $("feed").scrollTo({ top: el.offsetTop, behavior: "instant" });
      play(cur);
    }
  };
  let attesa = false,
    attesaT = 0,
    ultimoTune = 0;
  /* BUON 2027, LE GOCCE (Luca, 1 gen 2027: "apri un video tramite la cartolina, scorri, dopo un po' che scorri cadono delle gocce, se ne prendi 7 su 18 vinci la carta"). Nel DROP di uno dei tre aperto dalla cartolina, finché c'è la cartolina. Arrivano scorrendo, anche di corsa: quanto si guarda non conta niente, YouTube vieta di premiarlo. Il player è fermo e nascosto, la clip nuova parte dopo. Gioco in buonanno.js */
  let anChi = "", // di chi è la carta in palio in questo DROP
    anFra = 0; // tra quanti scorrimenti
  const anArma = a => {
      anChi = a && ANNF[a] && (zero || !UO.b[a]) ? a : "";
      anFra = 5 + Math.floor(Math.random() * 3);
      if (anChi) anJs().catch(() => {});
    },
    anJs = () =>
      (anJs.p ||= new Promise((si, no) => {
        const s = document.createElement("script");
        s.src = con("buonanno.js");
        s.onload = () => si(window.DRPBUON);
        s.onerror = () => ((anJs.p = null), no());
        document.body.append(s);
      })),
    anCade = nuovo => {
      if (!anChi || anChi !== soloA || !nuovo || --anFra > 0) return false;
      if (!window.DRPBUON || !pReady || isTT() || document.querySelector(".sheet:not([hidden])") || !window.auguri || !auguri.ora(ritirato)) return false;
      const a = anChi;
      anFra = 7 + Math.floor(Math.random() * 4);
      calma = true;
      clearTimeout(ytWT);
      ytWait = false;
      P.pauseVideo();
      hide();
      /* prima il player sparisce del tutto, poi le gocce: mai una sopra l'altro */
      setTimeout(() => {
        if (!$("zap").classList.contains("on")) return window.zapCalma.fine();
        window.DRPBUON.parti(presa => {
          if (!presa || !$("zap").classList.contains("on")) return window.zapCalma.fine();
          if (!zero) anChi = "";
          anPrende(a);
        });
      }, 320);
      return true;
    };
  const tune = n => {
    if (n === cur || !order.length || calma) return;
    chiudiVisione();
    if (cur < 0) piuAvanti = -1;
    const nuovoPosto = n > piuAvanti;
    piuAvanti = Math.max(piuAvanti, n);
    cur = n;
    window.DRPC && window.DRPC.drop(DZ[order[n]][0]);
    /* una clip Curiosity non ha il cuore, in nessun DROP */ $("zap").toggleAttribute("data-clip", !!DZ[order[n]][21]);
    iniziaVisione(n, !nuovoPosto);
    if (nuovoPosto) setTimeout(rimescola, 350, n);
    clearTimeout(dw);
    dw = setTimeout(() => {
      if (cur !== n || !$("zap").classList.contains("on")) return;
      window.zapSeenAdd(DZ[order[n]][0]);
    }, 6000);
    if (n >= order.length - 3) {
      const add = batch().slice(0, 40),
        from = order.length;
      order.push(...add);
      addSlides(add, from);
    }
    if (!EMBED || !$("zap").classList.contains("on")) return;
    if (n && anCade(nuovoPosto)) return;
    if (pkMode === "Curiosity" && pReady && window.DRPINAscorri && window.DRPINAscorri()) {
      calma = true;
      clearTimeout(ytWT);
      ytWait = false;
      P.pauseVideo();
      hide();
      return;
    }
    if (pkMode === "Pop-Punk" && window.DRPINApunk) window.DRPINApunk();
    /* in ogni DROP: se non c'è ancora si carica con calma, dopo il primo video */
    if (window.DRPINAsalta) window.DRPINAsalta();
    else if (!n) setTimeout(() => dpina().then(() => window.DRPINAsalta && $("zap").classList.contains("on") && (window.DRPINAsalta(), pkMode === "Pop-Punk" && !cur && window.DRPINApunk())), 2500);
    if (DZ[order[n]][0].startsWith("tt:")) {
      loadApi();
      play(n);
      return;
    }
    if (!pReady) {
      pend = n;
      loadApi();
      return;
    }
    /* Chi scorre veloce carica solo il video su cui si ferma: ogni video chiesto a YouTube puo' portare una pubblicita', e quelli saltati ne chiedevano una per niente (30 dic 2026). */
    const presto = Date.now() - ultimoTune < 600;
    ultimoTune = Date.now();
    clearTimeout(attesaT);
    attesa = presto;
    if (!presto) {
      play(n);
      return;
    }
    clearTimeout(ytWT);
    ytWait = false;
    P.pauseVideo();
    hide();
    attesaT = setTimeout(() => {
      if (!attesa) return;
      attesa = false;
      if (cur === n && !calma && $("zap").classList.contains("on")) play(n);
    }, 400);
  };
  if (!localStorage.getItem("jerks-sw")) $("zhint").hidden = false;
  $("feed").addEventListener(
    "scroll",
    () => {
      if (!$("zhint").hidden) {
        $("zhint").hidden = true;
        localStorage.setItem("jerks-sw", "1");
      }
    },
    { passive: true }
  );
  addEventListener("resize", () => {
    if (cur >= 0) place(cur);
  });
  $("snd").addEventListener("click", () => {
    setSnd(!snd);
    muted = !snd;
    localStorage.setItem("jerks-mute", muted ? "1" : "0");
  });
  const setSnd = on => {
    snd = on;
    rifiuti = 0;
    syncSnd();
    if (isTT()) {
      tPost(snd ? "unMute" : "mute");
      tPost("play");
      return;
    }
    if (P && pReady) {
      if (snd) {
        P.unMute();
        P.setVolume(100);
        const me = P;
        /* acceso col dito mentre il video va: da qui l'audio e' permesso */ setTimeout(() => {
          if (P === me && snd && (P.getPlayerState() === 1 || (carica && P.getPlayerState() === -1))) sndOk = true;
        }, 900);
      } else zitto();
      P.playVideo();
    }
  };
  // Entrare in DROP e' un tocco: iPhone e Android permettono l'audio solo dentro un tocco, quindi si parte subito da li'.
  let sndAt = 0;
  /* DROP CURIOSITY CHIUSO (Luca, 31 dic 2026): tre KEEP CALM! in cinque minuti e per un quarto d'ora non si entra. "jerks-kn" = {t: [quando], f: fino a}: resta anche se chiudi l'app. Il nastro e lei che spiega stanno in nastro.js, caricato solo quando serve */
  const NASG = [3, 5 * 6e4, 15 * 6e4];
  let nasK = { t: [], f: 0 },
    nasP = null;
  try {
    const x = JSON.parse(localStorage.getItem("jerks-kn") || "{}") || {};
    nasK = { t: Array.isArray(x.t) ? x.t.filter(Number.isFinite) : [], f: +x.f || 0 };
  } catch (_) {}
  const nasSalva = () => localStorage.setItem("jerks-kn", JSON.stringify(nasK)),
    /* se qualcuno sposta l'orologio del telefono non resta chiuso per sempre */ nasManca = () => {
      const m = nasK.f - Date.now();
      return m > 0 && m <= NASG[2] ? m : 0;
    },
    nasDis = dentro => {
      const N = window.DRPNAS;
      if (N.disegna) return N.disegna(dentro, N.chiede);
      nasP =
        nasP ||
        new Promise((si, no) => {
          const l = document.createElement("link"),
            s = document.createElement("script");
          l.rel = "stylesheet";
          l.href = con("nastro.css");
          s.src = con("nastro.js");
          l.onload = () => document.body.append(s);
          l.onerror = s.onerror = no;
          s.onload = si;
          document.head.append(l);
        }).catch(() => (nasP = null));
    };
  window.DRPNAS = {
    manca: nasManca,
    chiuso: () => nasManca() > 0,
    capo: () => zero,
    chiede: false,
    /* quanti KEEP CALM! negli ultimi cinque minuti: più sono, meno pazienza ha lei */
    quanti: () => nasK.t.filter(x => x <= Date.now() && Date.now() - x < NASG[1]).length,
    /* un KEEP CALM! in più. true = era il terzo, si chiude */
    segna: () => {
      const n = Date.now();
      nasK.t = [...nasK.t.filter(x => x <= n && n - x < NASG[1]), n];
      const su = nasK.t.length >= NASG[0];
      if (su) nasK = { t: [], f: n + NASG[2] };
      nasSalva();
      return su;
    },
    entra: () => enterDrop("#curiosity"),
    apri: () => {
      nasK = { t: [], f: 0 };
      nasSalva();
      enterDrop("#curiosity");
    },
    route: () => route()
  };
  setTimeout(() => nasManca() && !$("nasp").classList.contains("on") && nasDis(false), 1500);
  const enterDrop = h => {
    if (!muted && !snd) {
      snd = true;
      syncSnd();
    }
    if (location.hash !== h) location.hash = h;
    route();
  };
  ["touchend", "pointerup"].forEach(k =>
    $("feed").addEventListener(
      k,
      () => {
        if (!snd && !muted && cur >= 0 && navigator.userActivation && navigator.userActivation.isActive) {
          sndAt = Date.now();
          setSnd(true);
        }
      },
      { passive: true }
    )
  );
  const syncSnd = () => {
    $("unm").hidden = snd;
    $("snd").hidden = !snd;
    $("snd").innerHTML =
      `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/>${snd ? '<path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/>' : '<path d="M16 9l5 6M21 9l-5 6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'}</svg>`;
    $("snd").classList.toggle("on", snd);
    $("snd").setAttribute("aria-pressed", snd);
  };
  syncSnd();
  // Registi (registi.json): [{nome, chi, video: [id], foto: id del videoclip in copertina, pos: punto orizzontale della foto in %}]. Crediti dalle descrizioni ufficiali e da videoclip-italia.com. Entra chi ha almeno tre videoclip in DROP (i fuori a 48 anni e i video senza riprese non contano); l'ordine lo fa il loro video con più mi piace (YouTube non vuole somme fatte da noi), e un video scaduto smette di contare da solo. In Home solo i primi cinque, nella pagina tutti.
  let RG = [],
    rgAt = -1,
    rgFai = null;
  /* la pagina dei registi si scrive quando la apri */ const regMi = g => Math.max(0, ...g.v.map(v => MI[v[0]] || 0));
  const regCard = (g, i, t) =>
    `<${t} class="rf" style="--fc:${SHK[i % 5]}"${t === "a" ? ` href="#registi" data-rg="${i}"` : ""}><img loading="lazy" alt="" style="object-position:${+g.pos || 50}% 50%" src="https://i.ytimg.com/vi/${esc(g.foto)}/maxresdefault.jpg" data-fb="https://i.ytimg.com/vi/${esc(g.foto)}/hqdefault.jpg"><i>${i + 1}</i><span><b>${esc(g.nome)}</b><small>gira per ${esc([...new Set(g.v.flatMap(v => v[2].split(/, | & /)))].join(", "))}</small></span></${t}>`;
  const perId = () => new Map(V.map(v => [v[0], v]));
  const regDraw = () => {
    const di = perId();
    const L = RG.map(g => ({
      ...g,
      v: (g.video || [])
        .map(id => di.get(id))
        .filter(v => v && !v[17])
        .sort(piu)
    }))
      .filter(g => g.v.length > 2)
      .map(g => (g.v.some(v => v[0] === g.foto) ? g : { ...g, foto: g.v[0][0], pos: 50 }))
      .sort((a, b) => regMi(b) - regMi(a));
    porta("registi", L[0] && `https://i.ytimg.com/vi/${(L.find(g => !facce.has(g.foto)) || L[0]).foto}/hqdefault.jpg`);
    if (!L.length) return;
    rgFai = () => {
      rgFai = null;
      $("rgrows").innerHTML = L.map(
        (g, i) =>
          `<section class="rgs" aria-label="${esc(g.nome)}">${g.chi ? `<p>${esc(g.chi)}</p>` : ""}<div class="mor">${regCard(g, i, "div")}${g.v.map(v => `<a class="mc" href="${yt(v[0])}" data-id="${v[0]}"><div class="im">${thumb(v[0])}<span class="du">${v[4]}</span></div><h3>${esc(v[1])}</h3><div class="m">${esc(v[2])}</div>${cont(v)}</a>`).join("")}</div></section>`
      ).join("");
    };
    if ($("rgp").classList.contains("on")) rgFai();
  };
  /* Produttori (produttori.json): [{nome, chi, video: [id], foto: id, pos}]. Chi ha fatto la musica, non i video. Ordine (Luca, 31 dic 2026): chi ha più pezzi visibili su DRP adesso; a pari pezzi, chi ha quello con più mi piace. Almeno tre pezzi, cinque in Home e massimo cinquanta nella pagina; un pezzo scaduto smette di contare da solo. Crediti solo scritti: testi ufficiali dei video, Wikipedia e stampa. Il file lo fa /mnt/project-files/jerks/produttori/fai.py. */
  let PD = [],
    pdAt = -1,
    pdFai = null;
  const pdCard = (g, i, t) =>
    `<${t} class="rf" style="--fc:${SHK[i % 5]};--w:${Math.max(...g.nome.split(" ").map(x => x.length))}"${t === "a" ? ` href="#produttori" data-pd="${i}"` : ""}><img loading="lazy" alt="" style="object-position:${+g.pos || 50}% 50%" src="https://i.ytimg.com/vi/${esc(g.foto)}/maxresdefault.jpg" data-fb="https://i.ytimg.com/vi/${esc(g.foto)}/hqdefault.jpg"><i>${i + 1}</i><span><b>${esc(g.nome)}</b><small>produce ${esc([...new Set(g.v.flatMap(v => v[2].split(/, | & /)))].filter(n => n.toLowerCase() !== g.nome.toLowerCase()).join(", "))}</small></span></${t}>`;
  const pdDraw = () => {
    const usate = new Set(),
      di = perId(),
      L = PD.map(g => ({
        ...g,
        v: (g.video || [])
          .map(id => di.get(id))
          /* qui conta la musica: valgono anche i pezzi senza riprese (v[17]) */ .filter(Boolean)
          .sort(piu)
      }))
        .filter(g => g.v.length > 2)
        .sort((a, b) => b.v.length - a.v.length || regMi(b) - regMi(a) || a.nome.localeCompare(b.nome))
        .slice(0, 50)
        /* chi lavora in coppia ha gli stessi pezzi: ognuno prende la prima copertina ancora libera */
        .map(g => {
          const f = (g.v.some(v => v[0] === g.foto) && g.v.find(v => v[0] === g.foto)) || g.v.find(v => !v[17] && !usate.has(v[0])) || g.v.find(v => !usate.has(v[0])) || g.v[0];
          usate.add(f[0]);
          return { ...g, foto: f[0], pos: f[0] === g.foto ? g.pos : 50 };
        });
    porta("produttori", L[0] && `https://i.ytimg.com/vi/${(L.find(g => !facce.has(g.foto)) || L[0]).foto}/hqdefault.jpg`);
    if (!L.length) return;
    pdFai = () => {
      pdFai = null;
      $("pdrows").innerHTML = L.map(
        (g, i) =>
          `<section class="rgs" aria-label="${esc(g.nome)}">${g.chi ? `<p>${esc(g.chi)}</p>` : ""}<div class="mor">${pdCard(g, i, "div")}${g.v
            .slice(0, FILA)
            .map(
              v =>
                `<a class="mc" href="${yt(v[0])}" data-id="${v[0]}"><div class="im">${thumb(v[0])}<span class="du">${v[4]}</span></div><h3>${esc(v[1])}</h3><div class="m">${esc(v[2])}</div>${cont(v)}</a>`
            )
            .join("")}</div></section>`
      ).join("");
    };
    if ($("pdp").classList.contains("on")) pdFai();
  };
  /* Drop Magazine (Luca, 28 dic 2026: "il mio magazine"): magazine.json = [{id, cat, artista, titolo, testo (massimo 365 caratteri), foto = id YouTube, p e l = taglio verticale e orizzontale [x%, y%, ingrandimento], tinta, notte, link:{id YouTube oppure url, titolo, con, nota}, e per i silenzi da, fine, conta}]. Qui la regola dei 365 giorni NON vale; vale FUORI. Niente voti. Home (#dmg), pagina #magazine, articolo #magazine/ID; i vecchi link #recensioni portano qui. L'ordine è quello del file. */
  let MG = [];
  const mgNow = () => {
      const o = new Date();
      return dayN(o.getFullYear(), o.getMonth() + 1, o.getDate());
    },
    mgG = r => {
      if (!r.da) return 0;
      const f = r.fine ? dayN(...r.fine.split("-").map(Number)) : 1e9;
      return Math.min(mgNow(), f) - dayN(...r.da.split("-").map(Number));
    },
    mgS = r =>
      `--t:${esc(r.tinta)};--n:${esc(r.notte)};--px:${+r.p[0]}%;--py:${+r.p[1]}%;--pz:${+r.p[2]};--lx:${+r.l[0]}%;--ly:${+r.l[1]}%;--lz:${+r.l[2]}${r.luce ? `;--lu:${+r.luce}` : ""}`,
    mgI = (r, k) =>
      `<span class="mgi">${EMBED && r.foto ? `<img alt="" ${k ? "" : 'loading="lazy" '}decoding="async" src="https://i.ytimg.com/vi/${esc(r.foto)}/maxresdefault.jpg" data-fb="https://i.ytimg.com/vi/${esc(r.foto)}/hqdefault.jpg">` : ""}</span>`,
    mgN = r => `<span class="mgf mgn">${esc(r.artista)}</span>`,
    mgP = r => (r.da ? `<p><b>${mgG(r)}</b> ${esc(r.conta)}</p>` : r.opera ? `<p>${esc(r.opera)}</p>` : "");
  /* I nomi stanno su una riga: si stringono solo se non ci stanno (Luca: "più figa non significa più grande") */
  /* prima si scrive tutto, poi si misura tutto, poi si scrive: alternati, ogni nome fa rifare i conti a tutta la pagina */
  const mgFit = b => {
    const L = [...b.querySelectorAll(".mgf")];
    L.forEach(e => (e.style.fontSize = ""));
    L.map(e => {
      const w = e.parentElement.clientWidth - 2 * (e.closest(".mgg") ? e.offsetLeft : 0),
        m = e.offsetWidth;
      return w > 0 && m > w ? ((parseFloat(getComputedStyle(e).fontSize) * w) / m) * 0.985 + "px" : "";
    }).forEach((z, i) => z && (L[i].style.fontSize = z));
  };
  const mgC = r =>
      `<a class="mgc" style="${mgS(r)}" href="#magazine/${esc(r.id)}">${mgI(r)}<div class="mgb">${mgN(r)}<h3>${esc(r.titolo)}</h3>${mgP(r)}</div></a>`,
    mgL = r =>
      `<a class="mgu" style="${mgS(r)}" href="#magazine/${esc(r.id)}">${mgI(r)}<div>${mgN(r)}<h3>${esc(r.titolo)}</h3></div></a>`;
  /* Le tacche sul muro: un segno per ogni giorno di silenzio, a gruppi di cinque, con la mano un po' storta */
  const mgTac = n => {
    let s = 77,
      d = "";
    const g = () => ((s = (s * 16807) % 2147483647) / 2147483647 - 0.5) * 1.7;
    for (let i = 0; i < n; i++) {
      const k = Math.floor(i / 5),
        c = i % 5,
        x = (k % 19) * 18 + 1,
        y = Math.floor(k / 19) * 21.3 + 2;
      d +=
        c < 4
          ? `M${(x + c * 3.1 + 2 + g()).toFixed(1)} ${(y + g()).toFixed(1)}L${(x + c * 3.1 + 2 + g()).toFixed(1)} ${(y + 14 + g()).toFixed(1)}`
          : `M${(x + g()).toFixed(1)} ${(y + 11 + g()).toFixed(1)}L${(x + 14 + g()).toFixed(1)} ${(y + 3 + g()).toFixed(1)}`;
    }
    return `<svg class="mgta" viewBox="0 0 342 ${Math.ceil(Math.ceil(n / 5) / 19) * 21.3}" aria-hidden="true"><path d="${d}"/></svg>`;
  };
  /* Le copertine a goccia: si sfogliano col dito, coi tasti o toccando quella di lato, e tutta la pagina prende il colore di quella davanti. mgAt = quale, resta tornando da un articolo */
  let mgAt = 0;
  const mgGiro = () => {
    const h = $("mgbox").querySelector(".mgh");
    if (!h) return;
    const P = $("mgp"),
      S = [...h.querySelectorAll(".mgs")],
      T = [...h.querySelectorAll(".mgsc")],
      n = S.length,
      fermo = matchMedia("(prefers-reduced-motion:reduce)").matches,
      giusto = i => ((i % n) + n) % n,
      vivo = () => h.isConnected && P.classList.contains("on");
    let at = giusto(mgAt),
      giro = 0;
    const passo = () => S[0].offsetWidth * (innerWidth < 700 ? 0.76 : 0.92);
    const metti = f => {
      const i = Math.floor(f),
        q = f - i,
        a = MG[giusto(i)].tinta,
        b = MG[giusto(i + 1)].tinta,
        z = 130 - q * 160,
        p = passo(),
        lati = innerWidth < 700 ? 1.6 : Math.min(3.4, n / 2 - 0.4);
      P.style.setProperty("--w", q < 0.001 ? `linear-gradient(${a},${a})` : `linear-gradient(100deg,${a} ${z}%,${b} ${z}%)`);
      /* quello che si muove dietro la copertina svanisce appena si sfoglia */
      h.querySelector(".mgfx").style.opacity = Math.max(0, 1 - Math.abs(f - Math.round(f)) * 7);
      S.forEach((s, k) => {
        const d = giusto(k - f + n / 2) - n / 2,
          m = Math.abs(d);
        s.style.transform = `translate(${d * p}px,${Math.min(m, 1.6) * p * 0.16 + Math.max(0, m - 1.6) * p * 0.2}px) rotate(${d * 8}deg) scale(${1 - Math.min(1, m) * 0.3})`;
        s.style.visibility = m > lati ? "hidden" : "";
        s.style.zIndex = 9 - Math.round(m);
        s.classList.toggle("qui", m < 0.5);
        s.classList.toggle("lato", m >= 0.5 && m < 1.5);
        T[k].style.opacity = Math.max(0, 1 - m * 2.6);
        T[k].style.transform = `translateX(${Math.max(-1, Math.min(1, d)) * 110}px)`;
        T[k].style.visibility = m > 0.4 ? "hidden" : "";
      });
    };
    const posa = () => {
      const r = MG[giusto(at)],
        c = h.querySelector(".mgfx"),
        s = S[giusto(at)];
      h.querySelector(".mgle").href = "#magazine/" + r.id;
      if (window.DRPI)
        window.DRPI.sfondo(c, r, { x: (h.clientWidth - s.offsetWidth) / 2, y: s.parentElement.offsetTop, w: s.offsetWidth, h: s.offsetHeight }, () => vivo() && giusto(at) === MG.indexOf(r));
    };
    const va = (i, ms = 460) => {
      cancelAnimationFrame(giro);
      const da = at,
        t0 = performance.now();
      mgAt = giusto(i);
      const f = () => {
        if (!vivo()) return;
        const q = fermo ? 1 : Math.min(1, (performance.now() - t0) / ms);
        at = da + (i - da) * (1 - Math.pow(1 - q, 3));
        if (q < 1) {
          metti(at);
          giro = requestAnimationFrame(f);
        } else {
          at = mgAt;
          metti(at);
          posa();
        }
      };
      f();
    };
    const vicino = k => Math.round(at) + (giusto(k - Math.round(at) + Math.floor(n / 2)) - Math.floor(n / 2));
    let g = null,
      mosso = 0;
    h.onpointerdown = e => {
      if (e.button) return;
      mosso = 0;
      g = { x: e.clientX, at, t: performance.now(), id: e.pointerId };
    };
    h.onpointermove = e => {
      if (!g || e.pointerId !== g.id) return;
      const d = e.clientX - g.x;
      if (!mosso && Math.abs(d) > 8) {
        mosso = 1;
        cancelAnimationFrame(giro);
        g.at = at;
        try {
          h.setPointerCapture(e.pointerId);
        } catch (_) {}
      }
      if (mosso) metti((at = g.at - d / passo()));
    };
    h.onpointerup = h.onpointercancel = e => {
      if (!g) return;
      const d = e.clientX - g.x,
        v = d / Math.max(1, performance.now() - g.t),
        da = Math.round(g.at);
      g = null;
      if (mosso) va(Math.abs(v) > 0.35 && Math.round(at) === da ? da - Math.sign(d) : Math.round(at));
    };
    h.ondragstart = () => false;
    h.addEventListener(
      "click",
      e => {
        const k = S.indexOf(e.target.closest(".mgs"));
        if (mosso) e.preventDefault();
        else if (k >= 0 && k !== mgAt) {
          e.preventDefault();
          va(vicino(k));
        }
        if (e.defaultPrevented) e.stopPropagation();
        mosso = 0;
      },
      true
    );
    S.forEach((s, k) => (s.onfocus = () => s.matches(":focus-visible") && k !== mgAt && va(vicino(k))));
    h.onkeydown = e => {
      const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (d) va(mgAt + d);
    };
    metti(at);
    h.posa = () => {
      metti(at);
      posa();
    };
    if (!mgPrimo) posa();
  };
  /* Da dove si è toccato: da lì si apre il colore dell'articolo. mgDentro = si era già nel Magazine */
  let mgPt = null,
    mgDentro = false,
    mgPrimo = false;
  addEventListener(
    "click",
    e => {
      mgPt = e.clientX || e.clientY ? [e.clientX, e.clientY, performance.now()] : null;
    },
    true
  );
  /* Invia il tuo articolo (Luca, 28 dic 2026): chi è entrato scrive nello stesso formato, 365 caratteri, una foto (quella del video che incolla) e il link. Esce nel Magazine, in "Scritti da voi", solo quando Luca lo pubblica dalla Redazione. L'invio, la lettura e la Redazione parlano con Firestore da account.js (window.zapArt); qui c'è tutto quello che si vede. Un articolo = {v id YouTube, p e z = taglio della foto, c = colore, a artista, i titolo, x testo, n nickname, s 0 in attesa / 1 online}. */
  const MGT = [
      ["#b18cff", "#120a26"],
      ["#dbe86a", "#0a170b"],
      ["#ff9447", "#1c0b0d"],
      ["#a8f0c2", "#06140e"],
      ["#ff8fb8", "#1d0814"],
      ["#ffc64a", "#17100f"],
      ["#6fe3ea", "#04161a"],
      ["#ff7a66", "#1b0706"]
    ],
    MGX = 365,
    /* le recensioni dei contest, mandate dal Diary: titolo, tre voti, data, posto */ MGV = /^(.{2,24}) ([1-5])([1-5])([1-5]) (\d{4}-\d\d-\d\d) ?(.*)$/,
    MGNO = "___________",
    mgVuoto = () => ({ v: "", p: 50, z: 120, c: 0, a: "", i: "", x: "" });
  let MGU = [],
    mgB = null;
  const mgDa = (id, d) => {
    const t = MGT[d.c] || MGT[0],
      q = [+d.p, 50, +d.z / 100],
      g = MGV.exec(d.i),
      no = d.v === MGNO;
    return {
      id: "u-" + id,
      cat: "Scritti da voi",
      artista: d.a,
      titolo: g ? g[1] : d.i,
      testo: d.x,
      foto: no ? "" : d.v,
      gara: !!g,
      p: q,
      l: q,
      tinta: t[0],
      notte: t[1],
      opera:
        (d.n ? "Di " + d.n : "") +
        (g ? `. ${+g[5].slice(8)} ${MESI[+g[5].slice(5, 7) - 1]} ${g[5].slice(0, 4)}${g[6] ? ", " + g[6] : ""}. ${KRV.map((k, i) => k + " " + g[i + 2]).join(", ")}, su 5.` : ""),
      link: no ? {} : { id: d.v, titolo: "Guarda il video", con: d.a, nota: d.n ? "Lo consiglia " + d.n + "." : "" }
    };
  };
  const mgYt = s => {
    const m = /(?:youtu\.be\/|[?&]v=|\/(?:shorts|embed|live|v)\/)([\w-]{11})(?![\w-])/.exec(s);
    return m ? m[1] : "";
  };
  const mgSalva = () => {
    try {
      localStorage.setItem("jerks-art", JSON.stringify(mgB));
    } catch (_) {}
  };
  /* Il video esiste? YouTube per gli id finti risponde con una miniatura da 120 pixel */
  const mgC2 = id =>
    new Promise(z => {
      if (!EMBED) return z(true);
      const i = new Image();
      i.onload = () => z(i.naturalWidth > 120);
      i.onerror = () => z(false);
      i.src = `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
    });
  const mgTesta = (t, h) => {
    const b = $("mgback");
    b.textContent = t;
    b.setAttribute("href", h);
    $("mgp").classList.add("art");
  };
  const mgBozza = () => {
    if (mgB) return;
    try {
      mgB = { ...mgVuoto(), ...JSON.parse(localStorage.getItem("jerks-art") || "{}") };
    } catch (_) {
      mgB = mgVuoto();
    }
  };
  const mgScrivi = () => {
    const B = $("mgbox");
    mgTesta("← Magazine", "#magazine");
    mgBozza();
    B.innerHTML = `<div class="mgy"><h1>Invia il tuo articolo</h1><div class="mgyc"><div class="mgc"><span class="mgi"></span><div class="mgb"><span class="mgf mgn"></span><h3></h3></div></div></div><form class="mgyf" novalidate><label>Il video dell'artista<input name="l" inputmode="url" autocomplete="off" placeholder="Incolla il link di YouTube"></label><div class="mgyt" hidden><label>Sposta la foto<input type="range" name="p" min="0" max="100"></label><label>Avvicina<input type="range" name="z" min="100" max="220"></label></div><fieldset><legend>Il colore</legend>${MGT.map((t, i) => `<button type="button" data-c="${i}" style="--t:${t[0]}" aria-label="Colore ${i + 1}"></button>`).join("")}</fieldset><label>Artista<input name="a" maxlength="30" autocomplete="off" autocapitalize="words" placeholder="Di chi parli?"></label><label>Titolo<input name="i" maxlength="50" autocomplete="off" placeholder="Una frase che resta"></label><label>Il tuo articolo<textarea name="x" maxlength="${MGX}" rows="7" placeholder="Di' quello che pensi. Hai ${MGX} caratteri."></textarea></label><p class="mgd"><b></b><span>caratteri ancora tuoi</span></p><p class="mgym" role="status"></p><button class="btn mgyb" type="submit">Manda in redazione</button><div class="mgye" hidden><button class="btn mgyb" type="button">Entra con Google</button><small>Serve per firmare l'articolo col tuo nickname. Entrando confermi di avere almeno 14 anni, accetti le <a href="condizioni.html">condizioni</a> e hai letto la <a href="privacy.html">privacy</a>.</small></div></form><div class="mgyo"></div></div>`;
    const F = B.querySelector("form"),
      E = F.elements,
      C = B.querySelector(".mgc"),
      D = s => B.querySelector(s),
      dico = (t, ok) => {
        D(".mgym").textContent = t;
        D(".mgym").classList.toggle("ok", !!ok);
      };
    const disegna = foto => {
      const r = mgDa("", mgB);
      $("mgp").setAttribute("style", mgS(r));
      C.setAttribute("style", mgS(r));
      if (foto) D(".mgi").outerHTML = mgB.v ? mgI(r, 1) : '<span class="mgi"></span>';
      C.classList.toggle("vuota", !mgB.v);
      D(".mgyt").hidden = !mgB.v;
      D(".mgn").textContent = mgB.a.trim() || "Chi manca?";
      D("h3").textContent = mgB.i.trim() || "Il tuo titolo";
      D(".mgd b").textContent = MGX - mgB.x.length;
      F.querySelectorAll("[data-c]").forEach(b => b.setAttribute("aria-pressed", +b.dataset.c === mgB.c));
      mgFit(B);
    };
    E.l.value = mgB.v ? "https://youtu.be/" + mgB.v : "";
    for (const k of ["p", "z", "a", "i", "x"]) E[k].value = mgB[k];
    disegna(1);
    F.addEventListener("input", async e => {
      const k = e.target.name;
      dico("");
      if (k !== "l") {
        mgB[k] = k === "p" || k === "z" ? +e.target.value : e.target.value;
        mgSalva();
        return disegna();
      }
      const v = mgYt(E.l.value.trim());
      if (v === mgB.v) return;
      if (!v) {
        if (E.l.value.trim().length > 15) dico("Questo non è un link di YouTube.");
        mgB.v = "";
        mgSalva();
        return disegna(1);
      }
      const c = await mgC2(v);
      if (mgYt(E.l.value.trim()) !== v) return;
      if (!c) return dico("Questo video non si trova.");
      mgB.v = v;
      mgSalva();
      disegna(1);
    });
    F.addEventListener("click", e => {
      const b = e.target.closest("[data-c]");
      if (b) {
        mgB.c = +b.dataset.c;
        mgSalva();
        disegna();
      }
    });
    F.addEventListener("submit", async e => {
      e.preventDefault();
      const t = {
        ...mgB,
        a: mgB.a.trim().replace(/\s+/g, " "),
        i: mgB.i.trim().replace(/\s+/g, " ").replace(/:$/, ""),
        x: mgB.x.trim().replace(/\s*\n\s*/g, " ")
      };
      const manca = !t.v
        ? ["l", "Manca il video dell'artista."]
        : t.a.length < 2
          ? ["a", "Manca l'artista."]
          : t.i.length < 3
            ? ["i", "Manca il titolo."]
            : t.x.length < 60
              ? ["x", "Troppo corto, dicci qualcosa in più."]
              : FUORI.test(t.a)
                ? ["a", "Questo artista su DRP non c'è."]
                : null;
      if (manca) {
        dico(manca[1]);
        E[manca[0]].focus();
        return;
      }
      if (!window.zapArt) return dico("Un attimo, riprova tra poco.");
      if (!window.zapArt.io()) {
        F.querySelector("[type=submit]").hidden = true;
        D(".mgye").hidden = false;
        return;
      }
      const S = F.querySelector("[type=submit]");
      S.disabled = true;
      dico("Mando…");
      const q = await window.zapArt.invia(t);
      S.disabled = false;
      if (q !== "ok") return dico(q);
      mgB = mgVuoto();
      mgSalva();
      if (location.hash !== "#magazine/invia") return;
      F.innerHTML =
        '<div class="mgyk"><h2>È in redazione</h2><p>Se passa, esce su Drop Magazine con la tua firma.</p><button type="button" class="btn mgyb">Scrivine un altro</button></div>';
      F.querySelector(".btn").onclick = () => {
        mgScrivi();
        $("mgp").scrollTop = 0;
      };
      F.scrollIntoView({ block: "center" });
      mgMiei();
    });
    D(".mgye .btn").onclick = () => $("gin").click();
    mgMiei();
  };
  /* Dopo l'accesso: si torna al tasto per mandare, con quello che si era scritto ancora lì */
  const mgEntrato = () => {
    const e = $("mgbox").querySelector(".mgye");
    if (e && window.zapArt.io()) {
      e.hidden = true;
      $("mgbox").querySelector("[type=submit]").hidden = false;
    }
    if (location.hash === "#magazine/invia") mgMiei();
    if (location.hash === "#magazine/redazione") mgRed();
    if (location.hash === "#magazine") mgCapo();
  };
  /* Un tasto che chiede conferma con un secondo tocco */
  const mgDue = (b, t, f) => {
    b.textContent = t;
    b.onclick = async () => {
      if (!b.dataset.s) {
        b.dataset.s = 1;
        b.textContent = "Tocca ancora";
        setTimeout(() => {
          if (b.dataset.s === "1") {
            b.dataset.s = "";
            b.textContent = t;
          }
        }, 4000);
        return;
      }
      b.disabled = true;
      if (!(await f())) {
        b.disabled = false;
        b.dataset.s = "";
        b.textContent = "Riprova";
      }
    };
  };
  const mgMiei = async () => {
    if (!window.zapArt || !window.zapArt.io()) return;
    const L = await window.zapArt.miei(),
      O = $("mgbox").querySelector(".mgyo");
    if (!O || !L) return;
    O.innerHTML = L.length
      ? `<h2>I tuoi articoli</h2><div class="mgr">${L.map(r => `<div class="mgyz"><div class="mgc" style="${mgS(mgDa(r.id, r))}">${mgI(mgDa(r.id, r))}<div class="mgb">${mgN(mgDa(r.id, r))}<h3>${esc(mgDa(r.id, r).titolo)}</h3></div></div><p>${r.s ? `<a href="#magazine/u-${esc(r.id)}">Online, aprilo ›</a>` : "In redazione"}</p><button type="button" data-k="${esc(r.id)}"></button></div>`).join("")}</div>`
      : "";
    O.querySelectorAll("[data-k]").forEach(b =>
      mgDue(b, "Togli", async () => {
        const ok = await window.zapArt.togli(b.dataset.k);
        if (ok) {
          MGU = MGU.filter(r => r.id !== "u-" + b.dataset.k);
          mgMiei();
        }
        return ok;
      })
    );
    mgFit(O);
  };
  const mgRed = async () => {
    const B = $("mgbox");
    mgTesta("← Magazine", "#magazine");
    $("mgp").setAttribute("style", "");
    B.innerHTML = '<div class="mgy red"><h1>Redazione</h1><p class="mgym">Apro…</p></div>';
    if (!window.zapArt || !window.zapArt.capo()) {
      B.querySelector(".mgym").textContent = "Qui entra solo chi fa DRP.";
      return;
    }
    const L = await window.zapArt.tutti();
    if (location.hash !== "#magazine/redazione") return;
    if (!L) {
      B.querySelector(".mgym").textContent = "Non si leggono. Riprova tra poco.";
      return;
    }
    const A = L.filter(r => !r.s),
      O = L.filter(r => r.s),
      riga = r => {
        const m = mgDa(r.id, r);
        return `<article class="mgyr" style="${mgS(m)}" data-r="${esc(r.id)}"><div class="mgc">${mgI(m)}<div class="mgb">${mgN(m)}<h3>${esc(m.titolo)}</h3></div></div><div><p class="mgz">${esc(r.x)}</p><p class="mgo">${m.gara ? esc(m.opera) : "Di " + esc(r.n)}${m.link.id ? ` · <a href="${yt(r.v)}" data-id="${esc(r.v)}">guarda il video</a>` : ""}</p>${m.gara ? `<p class="mgo" data-att="${esc(r.u)}">Arrivata ${r.t ? new Date(r.t.seconds * 1e3).toLocaleString("it-IT", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" }) : "ora"}</p>` : ""}${r.s ? "" : '<button type="button" class="btn mgyb pubb">Pubblica</button>'}<button type="button" class="btn k scar"></button></div></article>`;
      };
    MGR = L.map(r => mgDa(r.id, r));
    B.innerHTML = `<div class="mgy red"><h1>Redazione</h1>${A.length ? "<h2>Da leggere</h2>" + A.map(riga).join("") : '<p class="mgym">Niente da leggere, per ora.</p>'}${O.length ? "<h2>Già online</h2>" + O.map(riga).join("") : ""}</div>`;
    /* a parità di voti la giuria guarda l'attività: è scritto nel regolamento */
    B.querySelectorAll("[data-att]").forEach(async e => {
      const a = await window.zapArt.attivo(e.dataset.att);
      if (a) e.textContent += `. Gold Drop messi: ${a.g}. Droppati questa settimana: ${a.d}`;
    });
    B.querySelectorAll("[data-r]").forEach(e => {
      const id = e.dataset.r,
        s = e.querySelector(".pubb"),
        fatto = async ok => {
          if (ok) {
            await window.zapArt.leggi(1);
            mgRed();
          }
          return ok;
        };
      if (s)
        s.onclick = async () => {
          s.disabled = true;
          if (!(await fatto(await window.zapArt.pubblica(id)))) {
            s.disabled = false;
            s.textContent = "Riprova";
          }
        };
      mgDue(e.querySelector(".scar"), s ? "Scarta" : "Togli dal Magazine", async () => fatto(await window.zapArt.togli(id)));
    });
    mgFit(B);
  };
  let MGR = [];
  const mgCapo = async () => {
    const b = $("mgbox").querySelector(".mgjr");
    if (!b || !window.zapArt || !window.zapArt.capo()) return;
    b.hidden = false;
    const L = await window.zapArt.tutti();
    if (L) {
      const n = L.filter(r => !r.s).length;
      b.textContent = n ? `Redazione, da leggere ${n}` : "Redazione";
    }
  };
  window.DRPM = {
    entrato: () => mgEntrato(),
    scritti: L => {
      MGU = L.filter(r => MGT[r.c] && !FUORI.test(r.a)).map(r => mgDa(r.id, r));
      if (MG.length && /^#magazine(\/u-.*)?$/.test(location.hash) && (MGU.length || location.hash !== "#magazine")) {
        const rifai = () => {
          if (!/^#magazine(\/u-.*)?$/.test(location.hash)) return;
          const y = $("mgp").scrollTop;
          mgApri(location.hash.split("/")[1] || undefined, 1);
          $("mgp").scrollTop = y;
        };
        const c = window.DRPI && window.DRPI.corsa();
        c ? c.finally(() => setTimeout(rifai, 1100)) : rifai();
      }
    }
  };
  const mgApri = (id, zitto) => {
    if (window.zapArt) window.zapArt.leggi();
    const P = $("mgp"),
      eri = mgDentro,
      punto = mgPt && performance.now() - mgPt[2] < 1200 ? mgPt : null;
    if (MG.length || id === "invia" || id === "redazione") mgDentro = true;
    P.querySelectorAll(".mgold").forEach(e => e.remove());
    if (id === "invia") return mgScrivi();
    if (id === "redazione") return mgRed();
    const r = MG.concat(MGU).find(x => x.id === id),
      b = $("mgback"),
      B = $("mgbox");
    /* La pagina di prima resta sotto, ferma, mentre il cerchio di colore la copre */
    let v = null;
    if (r && eri && punto && !zitto && !matchMedia("(prefers-reduced-motion:reduce)").matches) {
      v = document.createElement("div");
      v.className = "mgold";
      v.setAttribute("style", P.getAttribute("style") || "");
      const c = B.cloneNode(true);
      c.removeAttribute("id");
      c.style.transform = `translateY(${-P.scrollTop}px)`;
      v.append(c);
    }
    b.textContent = r ? "← Magazine" : "← Home";
    b.setAttribute("href", r ? "#magazine" : "#home");
    $("mgp").classList.toggle("art", !!r);
    $("mgp").setAttribute("style", r ? mgS(r) : "");
    if (!r) {
      if (!MG.length) {
        B.innerHTML = "";
        return;
      }
      const cat = [...new Set(MG.map(x => x.cat))],
        fila = (t, L) => `<section class="mgq"><h2>${esc(t)}</h2><div>${L.map(mgL).join("")}</div></section>`;
      B.innerHTML =
        `<div class="mgh"><h1 class="mgm" aria-label="Drop Magazine">${[..."Drop Magazine"].map(c => `<span aria-hidden="true">${c}</span>`).join("")}</h1><div class="mgln"></div><canvas class="mgfx" aria-hidden="true"></canvas><div class="mgcv">${MG.map(x => `<a class="mgs" style="${mgS(x)}" href="#magazine/${esc(x.id)}" aria-label="${esc(x.artista)}, ${esc(x.titolo)}">${mgI(x, 1)}</a>`).join("")}</div><div class="mgst">${MG.map(x => `<div class="mgsc">${mgN(x)}<h2>${esc(x.titolo)}</h2>${mgP(x)}</div>`).join("")}</div><a class="btn mgle" href="#magazine">Leggi</a></div>` +
        cat.map(c => fila(c, MG.filter(x => x.cat === c))).join("") +
        (MGU.length ? fila("Scritti da voi", MGU) : "") +
        `<section class="mgq mgqj"><a class="mgj" href="#magazine/invia"><span class="mgf">Invia il tuo articolo</span><p>Un artista, un video, ${MGX} caratteri.</p><span class="btn">Scrivi</span></a><a class="btn mgjr" href="#magazine/redazione" hidden>Redazione</a></section>`;
      mgCapo();
      mgFit(B);
      mgPrimo = !eri && !zitto;
      mgGiro();
      if (mgPrimo) {
        mgPrimo = false;
        const h = B.querySelector(".mgh"),
          posa = () => h.isConnected && h.posa();
        window.DRPI
          ? window.DRPI.entra(P, MG[mgAt].tinta, () => location.hash === "#magazine" && h.isConnected).then(posa, posa)
          : posa();
      }
      return;
    }
    const k = r.link || {},
      n = MG.concat(MGU)[(MG.concat(MGU).indexOf(r) + 1) % (MG.length + MGU.length)],
      g = mgG(r);
    B.innerHTML = `<article class="mga"><div class="mgg">${mgI(r, 1)}</div><div class="mgw">${mgN(r)}<h2>${esc(r.titolo)}</h2><p class="mgz">${esc(r.testo)}</p>${r.da ? `<p class="mgd"><b>${g}</b> ${esc(r.conta)}</p>${mgTac(g)}` : r.opera ? `<p class="mgo">${esc(r.opera)}</p>` : ""}${k.id || k.url ? `<a class="mgx" ${k.id ? `href="${yt(k.id)}" data-id="${esc(k.id)}"` : `href="${esc(k.url)}" target="_blank" rel="noopener"`}><span class="mgxf">${mgI({ ...r, foto: k.id || r.foto }) + mgI({ ...r, foto: k.id || r.foto }).replace('"mgi"', '"mgi vero"')}</span><em><svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M8 4.5l12 7.500-12 7.500z" fill="currentColor"/></svg></em><b>${esc(k.titolo)}</b><small>${esc(k.nota)}</small></a>` : ""}<section class="cm" aria-label="Commenti"></section></div>${n !== r ? `<a class="mgv" style="${mgS(n)}" href="#magazine/${esc(n.id)}">${mgI(n)}<div><p>Gira pagina</p>${mgN(n)}<h3>${esc(n.titolo)}</h3></div></a>` : ""}</article>`;
    if (v) P.prepend(v);
    if (!zitto && window.DRPI) {
      const via = () => v && v.remove();
      window.DRPI.articolo(r, eri ? B : null, P, punto, () => location.hash === "#magazine/" + r.id).then(via, via);
    } else if (v) v.remove();
    window.DRPC && window.DRPC.metti(B.querySelector(".cm"), "m:" + r.id);
    if (MG.includes(r)) mgAt = MG.indexOf(r);
    mgFit(B);
    const c = B.querySelector(".mgd b");
    if (c && !matchMedia("(prefers-reduced-motion:reduce)").matches) {
      const o = new IntersectionObserver(L => {
        if (!L[0].isIntersecting) return;
        o.disconnect();
        const t = performance.now(),
          k = B.querySelector(".mgta");
        const f = a => {
          if (!c.isConnected) return;
          const q = Math.max(0, Math.min(1, (a - t) / 1500));
          c.textContent = Math.round(g * q);
          k.style.clipPath = q < 1 ? `inset(0 0 ${100 - 100 * q}% 0)` : "";
          if (q < 1) requestAnimationFrame(f);
        };
        requestAnimationFrame(f);
      });
      o.observe(c);
    }
    /* Sotto il dito o il mouse la foto stampata torna a colori */
    const x = B.querySelector(".mgx");
    if (x) {
      x.onpointermove = x.onpointerdown = e => {
        const q = x.firstChild.getBoundingClientRect();
        x.style.setProperty("--mx", e.clientX - q.left + "px");
        x.style.setProperty("--my", e.clientY - q.top + "px");
        x.classList.add("tocco");
      };
      x.onpointerleave = x.onpointercancel = () => x.classList.remove("tocco");
    }
  };
  /* I video del Magazine possono avere più di un anno: qui titolo e artista per la finestra */ const mgV =
    id => {
      const r = MG.concat(MGU, MGR).find(x => x.link && x.link.id === id);
      return r ? [id, r.link.titolo, r.link.con] : null;
    };
  const mgDraw = () => {
    $("dmg").hidden = !MG.length;
    if (MG.length) {
      $("dmg").innerHTML =
        `<div class="rowh"><h2>Drop Magazine</h2><a class="seeall" href="#magazine">Vedi tutto ›</a></div><div class="mgr">${MG.slice(0, FILA).map(mgC).join("")}<a class="mgc fin2" href="#magazine">Vedi tutto ›</a></div>`;
      mgFit($("dmg"));
    }
    const m = /^#magazine(?:\/([\w-]+))?$/.exec(location.hash);
    if (m) mgApri(m[1]);
  };
  Promise.all([
    dati("magazine"),
    new Promise(z => {
      const s = document.createElement("script");
      s.src = con("inchiostro.js");
      s.onload = s.onerror = z;
      document.head.append(s);
    })
  ])
    .then(([L]) => {
      MG = (Array.isArray(L) ? L : []).filter(
        r =>
          r && r.id && r.testo && r.foto && Array.isArray(r.p) && Array.isArray(r.l) && !FUORI.test(r.artista)
      );
      mgDraw();
      document.fonts &&
        document.fonts.ready.then(() => {
          mgFit($("dmg"));
          mgFit($("mgbox"));
        });
      let q = 0;
      addEventListener("resize", () => {
        cancelAnimationFrame(q);
        q = requestAnimationFrame(() => {
          mgFit($("dmg"));
          mgFit($("mgbox"));
          const h = $("mgbox").querySelector(".mgh");
          if (h && $("mgp").classList.contains("on") && !(window.DRPI && window.DRPI.corsa())) h.posa();
        });
      });
    })
    .catch(() => {});
  /* Concerti in programmazione (Luca, 28 dic 2026): concerti.json = [{artista, genere, info = pagina con tutte le date, date:[{g = giorno, c = città, l = locale, z = città grande sotto cui si sfoglia, x = 1 sold out, b = biglietti}]}]. Fila in Home e pagina #concerti: date, citta, artisti, generi. Le date passate spariscono da sole; valgono FUORI, i 48 anni e SOLOPARLA. Le foto sono le miniature dei loro video su DRP. */
  let CNA = [],
    CN = [],
    cnQui = "";
  const cnPos = {},
    CNT = [
      ["date", "Date"],
      ["citta", "Città"],
      ["artisti", "Artisti"],
      ["generi", "Generi"]
    ],
    cnZ = d => d.z || d.c,
    cnS = t =>
      t
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-"),
    cnG = g => {
      const o = +g.slice(0, 4) !== new Date().getFullYear() && +g.slice(0, 4) > 2027 ? " " + g.slice(0, 4) : "";
      return +g.slice(8) + " " + MESI[+g.slice(5, 7) - 1].slice(0, 3) + o;
    },
    cnM = m => MESI[+m.slice(5) - 1][0].toUpperCase() + MESI[+m.slice(5) - 1].slice(1) + " " + m.slice(0, 4);
  const cnImg = a => {
    if (a.im === undefined) {
      const L = V.filter(v => v[5] !== "talk" && v[5] !== "story" && !v[0].includes(":")),
        n = a.artista.toLowerCase(),
        nn = n.split(" & "),
        G = k =>
          k.sort(
            (x, y) =>
              (x[17] ? 1 : 0) - (y[17] ? 1 : 0) || (x[5] === "short" ? 1 : 0) - (y[5] === "short" ? 1 : 0) || vm(y) - vm(x) || piu(x, y)
          )[0],
        v =
          G(L.filter(v => v[2].toLowerCase() === n)) ||
          G(
            L.filter(v =>
              v[2]
                .toLowerCase()
                .split(/, | & /)
                .some(x => nn.includes(x))
            )
          );
      a.im = v ? v[0] : "";
    }
    return a.im ? thumb(a.im) : "";
  };
  const cnCard = d =>
    `<a class="mc cn" href="#concerti/artisti/${d.a.s}"><div class="im" data-n="${esc(d.a.artista)}">${cnImg(d.a)}<span class="ago">${cnG(d.g)}</span></div><h3>${esc(d.a.artista)}</h3><div class="m">${d.x ? "Sold out · " : ""}${esc(d.c)}${d.l ? " · " + esc(d.l) : ""}</div></a>`;
  /* nelle file ogni artista compare una volta sola, con la prima data */ const cnUna = L => {
      const s = new Set();
      return L.filter(d => !s.has(d.a) && s.add(d.a));
    },
    cnFila = (t, h, L) => {
      const U = cnUna(L);
      return (
        capo(esc(t), h) +
        `<div class="mor">${U.slice(0, FILA).map(cnCard).join("")}${L.length > U.length || U.length > FILA ? fin(h, "mc", "im") : ""}</div>`
      );
    },
    cnPer = f => {
      const m = new Map();
      CN.forEach(d => {
        const k = f(d);
        m.has(k) ? m.get(k).push(d) : m.set(k, [d]);
      });
      return [...m];
    };
  const cnLista = (L, solo) =>
      `<ul class="cnl">${L.map(d => `<li><time datetime="${d.g}"><b>${+d.g.slice(8)}</b>${cnG(d.g).split(" ").slice(1).join(" ")}</time><div><strong>${solo ? esc(d.c) : `<a href="#concerti/artisti/${d.a.s}">${esc(d.a.artista)}</a>`}</strong><span>${esc(solo ? d.l : [d.c, d.l].filter(Boolean).join(" · "))}</span></div>${d.x ? '<span class="cnb no">Sold out</span>' : `<a class="cnb" href="${esc(d.b || d.a.info)}" target="_blank" rel="noopener">${d.b && !CNINFO.test(d.b) ? "Biglietti" : "Info"} ↗</a>`}</li>`).join("")}</ul>`,
    CNINFO = /allmusicitalia|songkick|oazis/;
  const cnCitta = () => {
    const T = cnPer(cnZ).sort(
        (a, b) => (a[0] === "Estero") - (b[0] === "Estero") || b[1].length - a[1].length || a[0].localeCompare(b[0], "it")
      ),
      g = T.filter(x => x[1].length > 2 && x[0] !== "Estero"),
      n = new Set(g.map(x => x[0])),
      r = CN.filter(d => !n.has(cnZ(d)) && cnZ(d) !== "Estero"),
      e = T.filter(x => x[0] === "Estero");
    return [...g, ...(r.length ? [["Altre città", r]] : []), ...e];
  };
  const cnApri = (t = "date", k) => {
    if (!CNT.some(x => x[0] === t)) {
      t = "date";
      k = undefined;
    }
    let tit = "",
      L = null,
      solo = null;
    if (k) {
      if (t === "artisti") {
        solo = CNA.find(a => a.s === k);
        if (solo) {
          tit = solo.artista;
          L = solo.date;
        }
      } else {
        const x = (t === "citta" ? cnCitta() : t === "generi" ? cnPer(d => d.a.genere) : cnPer(d => d.g.slice(0, 7))).find(
          x => (t === "date" ? x[0] : cnS(x[0])) === k
        );
        if (x) {
          tit = t === "date" ? cnM(x[0]) : cnGen(x[0]);
          L = x[1];
        }
      }
    }
    const p = $("cop"),
      b = $("coback"),
      qui = t + (L ? "/" + k : "");
    if (cnQui) cnPos[cnQui] = p.scrollTop;
    const torna = (!L && cnQui.startsWith(t + "/")) || (!L && cnQui.includes("/"));
    cnQui = qui;
    b.textContent = L ? "← Concerti" : "← Home";
    b.setAttribute("href", L ? "#concerti/" + t : "#home");
    $("cotit").textContent = L ? tit : "Concerti";
    $("cotit").classList.toggle("lu", L && tit.length > 16);
    $("cobox").innerHTML = L
      ? cnLista(L, solo)
      : `<div class="cnf">${CNT.map(x => `<a href="#concerti/${x[0]}"${x[0] === t ? ' class="on" aria-current="page"' : ""}>${x[1]}</a>`).join("")}</div>` +
        (!CN.length
          ? ""
          : t === "artisti"
            ? `<div class="mvgrid">${[...CNA]
                .sort((a, b) => a.artista.localeCompare(b.artista, "it", { sensitivity: "base" }))
                .map(a => cnCard(a.date[0]))
                .join("")}</div>`
            : t === "citta"
              ? cnCitta()
                  .map(x => cnFila(x[0], "#concerti/citta/" + cnS(x[0]), x[1]))
                  .join("")
              : t === "generi"
                ? cnPer(d => d.a.genere)
                    .sort((a, b) => b[1].length - a[1].length)
                    .map(x => cnFila(cnGen(x[0]), "#concerti/generi/" + cnS(x[0]), x[1]))
                    .join("")
                : cnPer(d => d.g.slice(0, 7))
                    .map(x => cnFila(cnM(x[0]), "#concerti/date/" + x[0], x[1]))
                    .join(""));
    p.scrollTop = torna ? cnPos[qui] || 0 : 0;
  };
  window.zapCitta = () => [...new Set(CN.map(cnZ))].filter(c => c !== "Estero");
  /* il genere come si legge (nei dati e nei link resta "Pop-Punk") */
  const cnGen = g => (g === "Pop-Punk" ? "Punk" : g);
  const cnRotta = h => /^#concerti(?:\/([a-z]+)(?:\/([\w-]+))?)?$/.exec(h);
  $("cobox").addEventListener("click", e => {
    const a = e.target.closest(".cnf a");
    if (a) {
      e.preventDefault();
      history.replaceState(null, "", a.getAttribute("href"));
      route();
    }
  });
  const cnDraw = () => {
    const o = new Date(),
      oggi = o.getFullYear() + "-" + String(o.getMonth() + 1).padStart(2, "0") + "-" + String(o.getDate()).padStart(2, "0");
    CNA = CNT.L.map(a => ({ ...a, s: cnS(a.artista), date: a.date.filter(d => d.g >= oggi) })).filter(
      a => a.date.length && !FUORI.test(a.artista) && !over48(a.artista)
    );
    CNA.forEach(a => (a.date = a.date.map(d => ({ ...d, a }))));
    voNomi.clear();
    CN = CNA.flatMap(a => a.date).sort((x, y) => x.g.localeCompare(y.g) || x.a.artista.localeCompare(y.a.artista, "it"));
    $("con").hidden = !CN.length;
    if (CN.length) $("con").innerHTML = cnFila("Concerti in programmazione", "#concerti", CN);
    const m = cnRotta(location.hash);
    if (m) cnApri(m[1], m[2]);
    drawKc();
  };
  /* "I miei concerti" nel Diary (Luca, 29 dic 2026): quelli a cui vai e quelli a cui sei stato. Li vede solo il proprietario.
     "jerks-kc" = [{g giorno, a artista, c città, l locale, t quando è cambiato, x = 1 tolto}]. I tolti restano segnati per un po', così un altro
     telefono non li rimette. Nell'account stanno dentro "memoria" (account.js). */
  const KCMAX = 14000,
    kcK = d => d.g + "|" + cnS(d.a),
    kcOk = d => d && typeof d.a === "string" && d.a && /^\d{4}-\d\d-\d\d$/.test(d.g),
    kcPieno = L => JSON.stringify(L).length > KCMAX,
    kcUnisci = (a, b) => {
      const m = new Map();
      [...(a || []), ...(b || [])].filter(kcOk).forEach(d => {
        const o = m.get(kcK(d));
        if (!o || (d.t || 0) > (o.t || 0)) m.set(kcK(d), d);
      });
      const L = [...m.values()].sort((x, y) => (x.t || 0) - (y.t || 0));
      /* troppo lungo per l'account: via prima i segni dei tolti, dal più vecchio */
      while (kcPieno(L)) {
        const i = L.findIndex(d => d.x);
        L.splice(i < 0 ? 0 : i, 1);
      }
      return L;
    },
    kcOggi = () => {
      const o = new Date();
      return o.getFullYear() + "-" + String(o.getMonth() + 1).padStart(2, "0") + "-" + String(o.getDate()).padStart(2, "0");
    };
  let KC = [],
    kcTutti = false;
  try {
    KC = kcUnisci(JSON.parse(localStorage.getItem("jerks-kc") || "[]"));
  } catch (_) {}
  /* La tua città (Luca, 29 dic 2026): "jerks-ci" = {c città, t quando}. Nell'account sta in "memoria" come i concerti, e la vede solo il proprietario. */
  let CI = {};
  try {
    CI = JSON.parse(localStorage.getItem("jerks-ci") || "{}") || {};
  } catch (_) {}
  const ciMetti = o => {
      CI = o && typeof o.c === "string" ? { c: o.c.slice(0, 40), t: +o.t || 0 } : {};
      CI.t ? localStorage.setItem("jerks-ci", JSON.stringify(CI)) : localStorage.removeItem("jerks-ci");
      ciDraw();
    },
    ciDraw = () => {
      $("dcit").textContent = CI.c || "Aggiungi la tua città";
      if (document.activeElement !== $("cii")) $("cii").value = CI.c || "";
    };
  ciDraw();
  $("dci").addEventListener("click", () => {
    $("cil").innerHTML = [...new Set(CN.map(d => d.c))]
      .sort((a, b) => a.localeCompare(b, "it"))
      .map(c => `<option value="${esc(c)}">`)
      .join("");
    dvVai("set");
    $("cii").focus({ preventScroll: true });
  });
  $("cif").addEventListener("submit", e => {
    e.preventDefault();
    ciMetti({ c: $("cii").value.trim(), t: Date.now() });
    $("cip").textContent = CI.c ? "Salvata." : "Tolta.";
    $("cii").blur();
    memo();
    drawDv();
  });
  let krMie = null,
    krSi = "",
    krChiede = 0;
  const kcMetti = L => {
      KC = L;
      localStorage.setItem("jerks-kc", JSON.stringify(KC));
    },
    kcHo = d => KC.some(x => !x.x && kcK(x) === kcK(d)),
    /* mette o toglie; false se l'elenco è pieno */ kcSegna = (d, via) => {
      const n = via ? { g: d.g, a: d.a, x: 1 } : { g: d.g, a: d.a.slice(0, 60), c: (d.c || "").slice(0, 40), l: (d.l || "").slice(0, 60) };
      /* rimettere un concerto già raccontato non cancella il racconto */ const o = !via && KC.find(x => !x.x && kcK(x) === kcK(n));
      if (o && o.v) Object.assign(n, { r: o.r, v: o.v, w: o.w });
      n.t = Date.now();
      if (via && voMia(d)) window.zapVos.togli(voMia(d).id);
      const vivi = [...KC.filter(x => !x.x && kcK(x) !== kcK(n)), n];
      if (!via && kcPieno(vivi)) return false;
      kcMetti(kcUnisci(KC, [n]));
      memo();
      drawKc();
      drawDv();
      return true;
    },
    kcGiorno = g =>
      `<time datetime="${g}"><b>${+g.slice(8)}</b>${MESI[+g.slice(5, 7) - 1].slice(0, 3)}${g.slice(0, 4) === kcOggi().slice(0, 4) ? "" : " " + g.slice(0, 4)}</time>`,
    kcDove = d => esc([d.c, d.l].filter(Boolean).join(" · "));
  const drawKc = () => {
    const o = kcOggi(),
      L = KC.filter(d => !d.x),
      riga = d => {
        const c = d.g >= o && CNA.find(a => a.s === cnS(d.a));
        return `<li>${kcGiorno(d.g)}<div><strong>${c ? `<a href="#concerti/artisti/${c.s}">${esc(d.a)}</a>` : esc(d.a)}</strong><span>${kcDove(d)}</span></div>${voOn ? `<button type="button" class="catb kpu" data-kp="${esc(kcK(d))}" aria-pressed="${!!voMia(d)}" aria-label="Mostra ${esc(d.a)} in I vostri concerti">${voMia(d) ? "Visibile" : "Mostra"}</button>` : ""}<button type="button" class="kvia" data-kc="${esc(kcK(d))}" aria-label="Togli ${esc(d.a)}">×</button></li>`;
      },
      poi = L.filter(d => d.g >= o).sort((x, y) => x.g.localeCompare(y.g)),
      pr = L.filter(d => d.g < o).sort((x, y) => y.g.localeCompare(x.g)),
      voOn = window.zapVos && window.zapVos.miei(),
      pv = kcTutti ? pr : pr.slice(0, 5);
    $("kcb").innerHTML = L.length
      ? (voOn ? '<p class="kpn" id="kpn" role="status">Con "Mostra" finisce in <a href="#vostri">I vostri concerti</a>, senza il tuo nome.</p>' : "") +
        (poi.length ? `<h4>Ci vado</h4><ul class="cnl">${poi.map(riga).join("")}</ul>` : "") +
        (pr.length ? `<h4>C'ero</h4><ul class="cnl">${pv.map(riga).join("")}</ul>` : "") +
        (pr.length > pv.length ? '<button type="button" class="catb" id="ktut">Mostra tutti ›</button>' : "")
      : '<p class="empty">Segna i concerti dove vai e quelli dove sei stato.</p>';
    drawKr();
  };
  /* "I vostri concerti" (Luca, 29 dic 2026): quello che ognuno sceglie di mostrare dal Diary, diviso per artista. Fila in Home, pagina #vostri e
     #vostri/artista. Chi segna solo il concerto resta senza nome ("In 3 ci vanno"): dove sarà una persona non si scrive. Le recensioni hanno il
     nickname. Le legge chi ha un account (raccolta "vostri", account.js). VO = quelle lette; undefined = non ancora, null = non si riesce. */
  let VO,
    voQ = "",
    voT = "artisti",
    voQui = "",
    voTanti = 0,
    voQuando = 0,
    voDentro = false,
    voSi = "",
    voMsg = {};
  const voArt = new Set(),
    voS = a => cnS(a).replace(/^-+|-+$/g, "").slice(0, 24),
    voMedia = L => {
      const n = L.flat();
      return (n.reduce((a, b) => a + b, 0) / n.length).toFixed(1).replace(".", ",").replace(",0", "");
    },
    voDoc = (d, rec) => ({ g: d.g, a: d.a, s: voS(d.a), c: d.c, l: d.l, ...(rec ? { v: d.v, r: d.r } : {}) }),
    voMia = d => {
      const M = window.zapVos && window.zapVos.miei();
      return M && d.a ? M.get(window.zapVos.io() + "_" + d.g + "_" + voS(d.a)) : undefined;
    },
    /* dopo il salvataggio di un racconto: con la spunta si mostra (o si aggiorna), senza si toglie se c'era */ voSalva = async (d, si) => {
      const m = voMia(d),
        k = kcK(d);
      voMsg = {};
      if (!si && !(m && m.v)) return;
      const q = si ? (FUORI.test(d.a) ? "Questo artista su DRP non c'è." : await window.zapVos.metti(voDoc(d, true))) : (await window.zapVos.togli(m.id)) ? "ok" : "Non è partito. Riprova.";
      if (q !== "ok") voMsg = { k, t: q };
      drawKr();
    },
    voTasto = d => {
      if (!window.zapVos || !window.zapVos.miei()) return "";
      const m = voMia(d),
        k = kcK(d),
        t = (f, x, c = "catb") => `<button type="button" class="${c}" data-vom="${f}" data-k="${esc(k)}">${x}</button>`;
      return `<div class="vob">${
        m && m.v
          ? `<small>È in <a href="#vostri/${m.s}">I vostri concerti</a>, col tuo nickname.</small>${t("via", "Nascondi")}`
          : voSi === k
            ? `<small>La legge chi ha un account DRP, col tuo nickname. La nascondi quando vuoi.</small>${t("ok", "Mostrala", "btn full")}${t("no", "Non ora")}`
            : t("si", "Mostra in I vostri concerti ›")
      }<p role="status">${voMsg.k === k ? esc(voMsg.t) : ""}</p></div>`;
    };
  /* i nomi di DRP mentre si scrive l'artista: così "kid yugi" e "Kid Yugi" finiscono insieme */ const voElenco = () => {
    if (!$("artl").childElementCount)
      $("artl").innerHTML = [...voIdx().values()]
        .map(a => a.artista)
        .sort((a, b) => a.localeCompare(b, "it"))
        .map(a => `<option value="${esc(a)}">`)
        .join("");
  };
  /* il nome scritto bene è quello di DRP, se l'artista c'è */ const voNomi = new Map(),
    voIdx = () => {
      if (!voNomi.size) {
        V.forEach(v => voNomi.set(voS(v[2]), { s: voS(v[2]), artista: v[2] }));
        CNA.forEach(c => voNomi.set(voS(c.artista), { s: voS(c.artista), artista: c.artista }));
      }
      return voNomi;
    },
    voA = (s, a) => {
      return voIdx().get(s) || { s, artista: a };
    },
    voBuoni = () =>
      (VO || []).filter(
        d => /^\d{4}-\d\d-\d\d$/.test(d.g) && /^[a-z0-9-]+$/.test(d.s) && d.a && !FUORI.test(d.a) && !(window.zapVos && window.zapVos.bloccato(d.u))
      ),
    voGruppi = (L, f) => {
      const m = new Map();
      L.forEach(d => (m.has(f(d)) ? m.get(f(d)).push(d) : m.set(f(d), [d])));
      return [...m.values()];
    },
    voGente = (L, o = kcOggi()) => {
      const p = L.filter(d => d.g >= o).length,
        n = L.length - p,
        q = p || n;
      return q === 1 ? (p ? "Uno di voi ci va" : "Uno di voi c'era") : p ? `In ${q} ci andate` : `In ${q} c'eravate`;
    },
    /* prima gli artisti con le recensioni più fresche */ voArtisti = () => {
      const quando = L => Math.max(...L.map(d => (d.t && d.t.seconds) || 9e12)) + (L.some(d => d.v) ? 1e13 : 0);
      return voGruppi(voBuoni(), d => d.s).sort((a, b) => quando(b) - quando(a));
    },
    voCard = L => {
      const a = voA(L[0].s, L[0].a),
        R = L.filter(d => d.v);
      return `<a class="mc cn" href="#vostri/${a.s}"><div class="im" data-n="${esc(a.artista)}">${cnImg(a)}${R.length ? `<span class="ago">★ ${voMedia(R.map(d => d.v))}</span>` : ""}</div><h3>${esc(a.artista)}</h3><div class="m">${voGente(L)}</div></a>`;
    },
    voInvito = () => {
      const f = window.zapOspite !== false;
      return `<div class="vov"><b>${f ? "Com'è andata, detto da chi c'era." : "Eri sotto palco? Raccontalo per primo."}</b>${f ? "" : "<p>Due righe e le stelle a performance, organizzazione e location.</p>"}<a class="btn" href="${f ? "#diary" : "#diary/concerti"}">${f ? "Entra" : "Scrivi la prima"}</a></div>`;
    },
    voHome = () => {
      const L = voArtisti();
      /* con l'accesso fatto si vede solo se la lettura è andata */ $("vos").hidden = window.zapOspite === undefined || (window.zapOspite === false && !VO);
      $("vos").innerHTML =
        capo("I vostri concerti", "#vostri") +
        (L.length ? `<div class="mor">${L.slice(0, FILA).map(voCard).join("")}${L.length > FILA ? fin("#vostri", "mc", "im") : ""}</div>` : voInvito());
    },
    voRighe = (L, solo) =>
      `<ul class="cnl">${L.map(C => {
        const d = C.find(x => x.c || x.l) || C[0],
          a = voA(d.s, d.a),
          R = C.filter(x => x.v);
        return `<li>${kcGiorno(d.g)}<div><strong>${solo ? esc(d.c || d.l || a.artista) : `<a href="#vostri/${a.s}">${esc(a.artista)}</a>`}</strong><span>${[solo ? (d.c ? esc(d.l || "") : "") : kcDove(d), voGente(C)].filter(Boolean).join(" · ")}</span></div>${R.length ? `<span class="vom" role="img" aria-label="Media ${voMedia(R.map(x => x.v))} su 5">★ ${voMedia(R.map(x => x.v))}</span>` : ""}</li>`;
      }).join("")}</ul>`,
    voConcerti = L => voGruppi(L, d => d.g + "|" + d.s),
    voDate = L => {
      const o = kcOggi(),
        C = voConcerti(L),
        p = C.filter(c => c[0].g >= o).sort((a, b) => a[0].g.localeCompare(b[0].g)),
        n = C.filter(c => c[0].g < o).sort((a, b) => b[0].g.localeCompare(a[0].g));
      return (p.length ? `<h2 class="voh">Ci andate</h2>${voRighe(p)}` : "") + (n.length ? `<h2 class="voh">C'eravate</h2>${voRighe(n)}` : "");
    },
    /* quello che si cerca: artista, città o locale */ voTrova = () => {
      const q = cnS(voQ.trim()).replace(/^-|-$/g, ""),
        G = voArtisti()
          .map(L => (!q || cnS(voA(L[0].s, L[0].a).artista + " " + L[0].a).includes(q) ? L : L.filter(d => cnS([d.c, d.l].join(" ")).includes(q))))
          .filter(L => L.length);
      $("vor").innerHTML = !G.length
        ? '<p class="empty">Qui ancora niente. Se c\'eri, raccontalo tu.</p><a class="btn full" href="#diary/concerti">Racconta un concerto</a>'
        : voT === "artisti"
          ? `<div class="mvgrid">${G.map(voCard).join("")}</div>`
          : voDate(G.flat());
    },
    voScheda = s => {
      const L = voBuoni().filter(d => d.s === s),
        a = voA(s, L.length ? L[0].a : s.replace(/-/g, " ")),
        R = L.filter(d => d.v).sort((x, y) => y.g.localeCompare(x.g) || ((y.t && y.t.seconds) || 9e12) - ((x.t && x.t.seconds) || 9e12)),
        io = window.zapVos.io(),
        o = kcOggi(),
        date = CNA.find(x => voS(x.artista) === s),
        poi = voConcerti(L.filter(d => d.g >= o)).sort((x, y) => x[0].g.localeCompare(y[0].g));
      $("votit").textContent = a.artista;
      return (
        (R.length
          ? `<div class="krd voz"><span class="tim" role="img" aria-label="Media ${voMedia(R.map(d => d.v))} su 5"><b>${voMedia(R.map(d => d.v))}</b></span><dl>${KRV.map((k, i) => `<div><dt>${k}</dt><dd>${voMedia(R.map(d => d.v[i]))} ★</dd></div>`).join("")}</dl></div>`
          : "") +
        `<div class="vof"><a class="btn" href="#diary/concerti" data-vor="${esc(a.artista)}">Racconta il tuo</a>${date ? `<a class="btn k" href="#concerti/artisti/${date.s}">Prossime date</a>` : ""}</div>` +
        (poi.length ? `<h2 class="voh">Ci andate</h2>${voRighe(poi, true)}` : "") +
        (R.length
          ? `<h2 class="voh">Le recensioni</h2><div class="vog">${R.map(d =>
              krBiglietto(
                { ...d, a: a.artista },
                `<div class="cmti"><button type="button" class="catb cmap" data-cmk="c:${esc(d.id)}">Commenti<b></b></button><button type="button" class="catb" data-vot="${d.u === io || window.zapVos.capo() ? "via" : "segnala"}" data-voi="${esc(d.id)}">${d.u === io || window.zapVos.capo() ? "Togli" : "Segnala"}</button></div>`,
                d.u === io ? '<b class="von">La tua</b>' : `<button type="button" class="von" data-vou="${esc(d.u)}">${esc(d.n || "")}</button>`
              )
            ).join("")}</div>`
          : `<p class="empty">Nessuna recensione, per ora.</p>`)
      );
    },
    voDraw = () => {
      if (!$("vop").classList.contains("on")) return;
      const s = voQui,
        b = $("vobox");
      $("voback").textContent = s ? "← I vostri concerti" : "← Home";
      $("voback").setAttribute("href", s ? "#vostri" : "#home");
      $("votit").textContent = s ? voA(s, s.replace(/-/g, " ")).artista : "I vostri concerti";
      $("votit").classList.toggle("lu", $("votit").textContent.length > 12);
      if (window.zapOspite) b.innerHTML = voInvito();
      else if (window.zapOspite === undefined || VO === undefined) window.DRPATT(b);
      else if (!VO) window.DRPATT(b, true);
      else if (s) {
        b.innerHTML = voScheda(s);
        window.DRPC && window.DRPC.conti(b);
      }
      else if (!voBuoni().length) b.innerHTML = voInvito();
      else {
        /* chi sta cercando non perde il cursore */ if (!$("voq"))
          b.innerHTML = `<div class="sqbox"><input id="voq" type="search" placeholder="Artista o città" aria-label="Cerca un concerto" autocomplete="off" enterkeyhint="search" value="${esc(voQ)}"></div><div class="cnf">${[
            ["artisti", "Artisti"],
            ["date", "Concerti"]
          ]
            .map(x => `<button type="button" data-vo="${x[0]}" aria-pressed="${x[0] === voT}">${x[1]}</button>`)
            .join("")}</div><div id="vor"></div>`;
        voTrova();
      }
    },
    /* in Home bastano le ultime 60, la pagina ne legge 300, la scheda tutte quelle dell'artista. Ogni cinque minuti si rilegge */ voLeggi = async (n, s) => {
      if (!window.zapVos || window.zapOspite !== false) return;
      const io = window.zapVos.io(),
        vecchio = Date.now() - voQuando > 3e5;
      if (s ? voArt.has(s) && !vecchio : voTanti >= n && !vecchio) return;
      if (vecchio) {
        voArt.clear();
        voTanti = 0;
      }
      voQuando = Date.now();
      s ? voArt.add(s) : (voTanti = n);
      const L = await window.zapVos.leggi(s, n);
      if (io !== window.zapVos.io()) return;
      if (!L) {
        voQuando = 0;
        VO = VO || null;
      } else {
        const m = new Map(vecchio && !s ? [] : (VO || []).filter(d => !s || d.s !== s).map(d => [d.id, d]));
        L.forEach(d => m.set(d.id, d));
        VO = [...m.values()];
      }
      voHome();
      voDraw();
    },
    voApri = s => {
      const era = voQui;
      voQui = s || "";
      if (!voDentro || era !== voQui) $("vobox").innerHTML = "";
      voDentro = true;
      voDraw();
      $("vop").scrollTop = !s && era ? cnPos.vostri || 0 : 0;
      voLeggi(300, s);
    };
  /* Quando l'account o il database non rispondono (rete debole, letture finite): prima "Un attimo…", dopo 12 secondi il tasto per riprovare. Mai una pagina vuota o un'attesa senza fine. account.js mette DRPROTTO se non riesce proprio a partire */
  window.DRPATT = (b, rotto) => {
    if (rotto || window.DRPROTTO) {
      if (b.querySelector(".att-no")) return;
      b.innerHTML = '<div class="att-no"><p class="empty">Non si carica, la rete è lenta.</p><button type="button" class="btn">Riprova</button></div>';
      b.querySelector(".att-no .btn").addEventListener("click", () => location.reload());
    } else if (!b.querySelector(".att-si,.att-no")) {
      b.innerHTML = '<p class="empty att-si">Un attimo…</p>';
      setTimeout(() => b.querySelector(".att-si") && window.DRPATT(b, true), 12e3);
    }
  };
  addEventListener("drprotto", () => document.querySelectorAll(".att-si").forEach(p => window.DRPATT(p.parentElement, true)));
  window.DRPV = {
    /* dentro = c'è un account; M = le mie, null finché non si sono lette */ entrato: (dentro, M, primo) => {
      if (!M) {
        VO = undefined;
        voTanti = voQuando = 0;
        voArt.clear();
        voSi = "";
        voMsg = {};
      } else {
        /* le mie sono sempre quelle vere: tolte e messe si vedono subito */ const io = window.zapVos.io();
        if (VO) VO = [...VO.filter(d => d.u !== io), ...M.values()];
        /* un concerto tolto dal Diary senza rete: si toglie anche qui */ M.forEach(d => {
          if (KC.some(x => x.x && x.g === d.g && voS(x.a) === d.s) && !KC.some(x => !x.x && x.g === d.g && voS(x.a) === d.s)) window.zapVos.togli(d.id);
        });
        if (primo) voLeggi($("vop").classList.contains("on") ? 300 : 60, voQui);
      }
      drawKc();
      voHome();
      voDraw();
    }
  };
  addEventListener("jerks-dati", () => {
    voNomi.clear();
    voHome();
    voDraw();
  });
  $("vobox").addEventListener("input", e => {
    if (e.target.id !== "voq") return;
    voQ = e.target.value;
    voTrova();
  });
  $("vobox").addEventListener("click", async e => {
    const D = (e.target.closest("[data-vo],[data-vou],[data-vot],[data-vor]") || {}).dataset;
    if (!D) return void (cnPos.vostri = $("vop").scrollTop);
    if (D.vo) {
      voT = D.vo;
      $("vobox")
        .querySelectorAll("[data-vo]")
        .forEach(b => b.setAttribute("aria-pressed", b.dataset.vo === voT));
      voTrova();
    } else if (D.vou) window.zapVos.apri(D.vou);
    else if (D.vor)
      setTimeout(() => {
        drawKr("");
        const d = $("kra1");
        if (d && voS(d.value) !== voS(D.vor)) {
          d.value = D.vor;
          $("kra2").value = $("kra3").value = "";
        }
        $("kra").firstElementChild.scrollIntoView({ block: "start" });
      }, 90);
    else {
      const b = e.target.closest("[data-vot]");
      if (!D.s) {
        D.s = 1;
        b.textContent = D.vot === "via" ? "Tocca ancora per toglierla" : "Tocca ancora per segnalarla";
        return;
      }
      b.disabled = true;
      const ok = await window.zapVos[D.vot === "via" ? "togli" : "segnala"](D.voi);
      b.textContent = !ok ? "Riprova" : D.vot === "via" ? "Tolta" : "Segnalata, grazie";
      b.disabled = ok;
      if (ok && D.vot === "via") {
        VO = (VO || []).filter(d => d.id !== D.voi);
        voHome();
        voDraw();
      }
    }
  });
  /* "Raccontaci il tuo ultimo concerto" (Luca, 29 dic 2026): poche righe e tre voti da 1 a 5. L'ultimo raccontato sta in testa, tutti gli altri
     sotto in "Ricordi dei concerti". Il racconto sta nel concerto stesso (r testo, v voti, w quando è stato scritto), quindi nell'account insieme
     agli altri, e lo legge solo chi l'ha scritto. Con un contest aperto lo si può mandare alla giuria (krGara), dopo aver detto sì. */
  const KRMAX = 365,
    KRV = ["Performance", "Organizzazione", "Location"],
    krStelle = n => `<span class="krs" role="img" aria-label="${n} su 5">${"★".repeat(n)}<i>${"★".repeat(5 - n)}</i></span>`,
    krL = () => KC.filter(d => !d.x && d.v).sort((a, b) => (b.w || 0) - (a.w || 0)),
    /* la foto sul biglietto: il video più visto di chi suonava, se su DRP c'è */ krFoto = a => {
      const n = "-" + cnS(a) + "-",
        v = EMBED && V.filter(v => ("-" + cnS(v[2]) + "-").includes(n)).sort((a, b) => (b[11] || 0) - (a[11] || 0))[0];
      return v ? `<i class="tif" aria-hidden="true"><img alt="" loading="lazy" decoding="async" src="https://i.ytimg.com/vi/${v[0]}/mqdefault.jpg"></i>` : "";
    },
    /* un biglietto: data e nome sulla matrice, racconto e voti sotto lo strappo. sotto = tasti in fondo */ krBiglietto = (d, sotto, chi = "") => {
      const v = KRV.map((_, i) => Math.min(5, Math.max(1, +d.v[i] || 1))),
        m = voMedia([v]);
      return `<article class="krd tik"><div class="tih">${krFoto(d.a)}<time datetime="${d.g}">${d.g.split("-").reverse().join(".")}</time><strong style="--n:${/* decide la parola più lunga */ Math.max(6, ...d.a.split(/\s+/).map(x => x.length))}">${esc(d.a)}</strong><span>${kcDove(d)}</span></div><div class="tib">${chi}${d.r ? `<p>${esc(d.r)}</p>` : ""}<div class="tiv"><span class="tim" role="img" aria-label="Media ${m} su 5"><b>${m}</b></span><dl>${KRV.map((k, i) => `<div><dt>${k}</dt><dd>${krStelle(v[i])}</dd></div>`).join("")}</dl></div>${sotto}</div></article>`;
    },
    krCarta = d =>
      krBiglietto(
        d,
        `<button type="button" class="catb" data-kr="${esc(kcK(d))}" aria-label="Modifica ${esc(d.a)}">Modifica ›</button>${voTasto(d)}${krGara(d)}`
      ),
    /* Il contest dal Diary (Luca, 29 dic 2026): recensione e voti partono come articolo in attesa (account.js, "articoli"), quindi li legge solo chi fa
       DRP. Nel titolo ci sta quello che serve alla giuria: "Nome del contest 543 2026-07-12 Città" (i tre voti attaccati). krMie = quelle già mandate. */
    krAnno = d => (Date.parse(kcOggi()) - Date.parse(d.g)) / 864e5 <= 365,
    krGara = d => {
      const c = ctAperto(),
        k = kcK(d);
      if (!c) return "";
      const m = krMie && krMie.find(r => r.i.startsWith(c.titolo + " ") && MGV.test(r.i) && (!r.t || r.t.seconds * 1e3 >= c.dal));
      if (m)
        return cnS(m.a) === cnS(d.a.slice(0, 30)) && m.i.includes(d.g)
          ? `<div class="krq"><b>Sei in gara con questo racconto</b><small>Se lo modifichi qui, alla giuria resta quello mandato.</small><button type="button" class="catb" data-kvia="${esc(m.id)}">Togli dal contest</button></div>`
          : "";
      if (!krAnno(d)) return d === krL()[0] ? '<div class="krq"><small>Per il contest valgono i concerti dell\'ultimo anno.</small></div>' : "";
      return krSi === k
        ? `<div class="krq"><label><input type="checkbox" id="krok"><span>La giuria può leggere questo racconto e i voti. Può uscire su Drop Magazine col mio nickname, anche se non vinco. Ho letto il <a href="${/^[\w-]+\.html$/.test(c.regolamento || "") ? c.regolamento : "regolamento.html"}">regolamento</a> e ho almeno 14 anni.</span></label><button type="button" class="btn full" data-kman="${esc(k)}">Manda il racconto</button><button type="button" class="catb" data-kno>Non ora</button><p role="status"></p></div>`
        : `<div class="krq"><button type="button" class="btn full" data-kgara="${esc(k)}">Partecipa al contest</button><p role="status"></p></div>`;
    },
    krManda = async k => {
      const d = KC.find(x => !x.x && kcK(x) === k),
        c = ctAperto(),
        q = $("kra").querySelector("[data-kman]"),
        no = t => {
          const e = $("kra").querySelector("#krok") && $("kra").querySelector("#krok").closest(".krq").querySelector("[role=status]");
          if (e) e.textContent = t;
          if (q) q.disabled = false;
        };
      if (!d || !c) return drawKr();
      if (!krAnno(d)) return no("Valgono i concerti dell'ultimo anno.");
      if (!$("krok").checked) return no("Prima metti la spunta.");
      const x = (d.r || "").trim().replace(/\s*\n\s*/g, " ");
      if (x.length < 60) return no("Troppo corto: servono almeno 60 caratteri. Tocca Modifica.");
      if (FUORI.test(d.a)) return no("Questo artista su DRP non c'è: scegli un altro concerto.");
      if (!window.zapArt) return no("Un attimo, riprova tra poco.");
      if (!window.zapArt.io()) return no("Entra col tuo account, qui sopra, e rimandalo.");
      q.disabled = true;
      no("Mando…");
      q.disabled = true;
      const L = await window.zapArt.miei();
      if (!L) return no("Non è partita. Riprova.");
      krMie = L;
      if (L.some(r => r.i.startsWith(c.titolo + " ") && MGV.test(r.i) && (!r.t || r.t.seconds * 1e3 >= c.dal))) return drawKr(null);
      /* la foto è quella del suo video più visto su DRP; se non ce n'è, MGNO = senza video */
      const n = "-" + cnS(d.a) + "-",
        v = V.filter(v => ("-" + cnS(v[2]) + "-").includes(n)).sort((a, b) => (b[11] || 0) - (a[11] || 0))[0],
        q1 = await window.zapArt.invia({ v: v ? v[0] : MGNO, p: 50, z: 120, c: 4, a: d.a.slice(0, 30), i: `${c.titolo} ${d.v.join("")} ${d.g} ${d.c || d.l || ""}`.slice(0, 50).trim(), x }, "Recensione inviata");
      if (q1 !== "ok") return no(q1);
      krSi = "";
      krMie = (await window.zapArt.miei()) || [];
      drawKr(null);
    },
    /* k = concerto da modificare, "" = uno nuovo, già compilato con l'ultimo a cui è stato e che non ha ancora raccontato */ krModulo = k => {
      const d =
        KC.find(x => !x.x && (k ? kcK(x) === k : false)) ||
        (k ? null : KC.filter(x => !x.x && !x.v && x.g <= kcOggi()).sort((a, b) => b.g.localeCompare(a.g))[0]) ||
        {};
      return `<form class="krd" id="krf" data-k="${esc(k)}">${
        k
          ? `<b>${esc(d.a)}</b><span>${kcDove(d)}</span>`
          : `<label>Artista<input id="kra1" class="sq" maxlength="60" list="artl" autocomplete="off" required value="${esc(d.a || "")}"></label><div class="kr2"><label>Data<input id="kra2" class="sq" type="date" min="1950-01-01" max="${kcOggi()}" required value="${d.g || ""}"></label><label>Dove<input id="kra3" class="sq" maxlength="40" autocomplete="off" placeholder="Città o locale" value="${esc(d.c || "")}"></label></div>`
      }<label>${ctAperto() ? "Cosa ti è successo sotto quel palco?" : "Com'è stato?"}<textarea id="krt" class="sq" rows="4" maxlength="${KRMAX}">${esc(d.r || "")}</textarea></label><small id="krc"></small>${KRV.map(
        (n, i) =>
          `<div class="krr" role="radiogroup" aria-label="${n}"><b>${n}</b><div class="krv">${[5, 4, 3, 2, 1].map(s => `<input type="radio" name="kv${i}" id="kv${i}${s}" value="${s}"${d.v && d.v[i] === s ? " checked" : ""}><label for="kv${i}${s}" aria-label="${s} su 5">★</label>`).join("")}</div></div>`
      ).join("")}${
        window.zapVos && window.zapVos.miei()
          ? `<label class="vos"><input type="checkbox" id="krm"${voMia(d) && voMia(d).v ? " checked" : ""}><span>Mostrala in I vostri concerti, col mio nickname</span></label><small>Senza la spunta la leggi solo tu${ctAperto() ? ", finché non la mandi al contest" : ""}.</small>`
          : `<small>Lo leggi solo tu${ctAperto() ? ", finché non lo mandi al contest" : ""}.</small>`
      }<p id="krp" role="status"></p><button type="submit" class="btn full">Salva</button><button type="button" class="catb" id="krx">Annulla</button></form>`;
    },
    /* k: undefined = si ridisegna la pagina, null = chiudi il modulo, stringa = aprilo */ drawKr = k => {
      const q = $("kra"),
        f = $("krf"),
        L = krL();
      /* col contest aperto si guarda se ne ha già mandata una */
      if (!krMie && ctAperto() && window.zapArt && window.zapArt.io() && Date.now() - krChiede > 2e4) {
        krChiede = Date.now();
        window.zapArt.miei().then(L => {
          if (L) {
            krMie = L;
            drawKr();
          }
        });
      }
      /* chi sta scrivendo non perde niente se la pagina si ridisegna */
      if (
        k === undefined &&
        f &&
        (f.contains(document.activeElement) || f.dataset.o || [...f.elements].some(e => (e.type === "radio" ? e.checked !== e.defaultChecked : "defaultValue" in e && e.value !== e.defaultValue)))
      )
        return;
      const ap = typeof k === "string" ? k : null,
        altri = L.slice(1);
      q.innerHTML =
        `<h3 class="hand">${ap === null && L.length ? "Il tuo ultimo concerto" : ap ? "Modifica il ricordo" : "Raccontaci il tuo ultimo concerto"}</h3>` +
        (ap !== null
          ? krModulo(ap)
          : L.length
            ? krCarta(L[0]) + '<button type="button" class="btn full" id="krn">Racconta un altro concerto</button>'
            : '<div class="krd tik"><div class="tih"><time aria-hidden="true">Ultimo live</time><strong>Chi hai visto?</strong></div><div class="tib"><p>Com\'era il palco, chi c\'era con te, il pezzo che hai urlato. Poi dai le stelle.</p><button type="button" class="btn full" id="krn">Racconta</button></div></div>') +
        (altri.length
          ? `<h3 class="hand">Ricordi dei concerti</h3><div class="krg">${altri.map(krCarta).join("")}</div>`
          : "");
      /* aperto apposta: resta finché non si salva o si annulla */ if (typeof k === "string") {
        $("krf").dataset.o = 1;
        voElenco();
      }
      krConta();
    },
    krConta = () => {
      const x = $("krt");
      if (x) $("krc").textContent = x.value.length + "/" + KRMAX;
    };
  $("kra").addEventListener("input", () => {
    krConta();
    if ($("krp")) $("krp").textContent = "";
  });
  /* la barra in basso ricompare quando un campo perde il fuoco e finirebbe sotto al dito: stelle e tasti non lo tolgono */
  $("kra").addEventListener("mousedown", e => e.target.closest(".krv, button") && e.preventDefault());
  $("kra").addEventListener("click", e => {
    const m = e.target.closest("[data-kr]");
    if (m || e.target.closest("#krn")) {
      drawKr(m ? m.dataset.kr : "");
      $("kra").firstElementChild.scrollIntoView({ block: "start" });
    } else if (e.target.closest("#krx")) drawKr(null);
    const g = e.target.closest("[data-kgara],[data-kman],[data-kno],[data-kvia]"),
      D = g && g.dataset;
    if (!g) return;
    if (D.kman) return krManda(D.kman);
    if (D.kvia) {
      if (!D.s) {
        D.s = 1;
        g.textContent = "Tocca ancora per toglierlo";
        return;
      }
      g.disabled = true;
      return window.zapArt.togli(D.kvia).then(async ok => {
        if (ok) krMie = (await window.zapArt.miei()) || krMie.filter(r => r.id !== D.kvia);
        drawKr(null);
      });
    }
    krSi = D.kgara || "";
    drawKr(null);
  });
  $("kra").addEventListener("click", async e => {
    const b = e.target.closest("[data-vom]");
    if (!b) return;
    const k = b.dataset.k,
      d = KC.find(x => !x.x && kcK(x) === k);
    voMsg = {};
    if (b.dataset.vom === "si" || b.dataset.vom === "no") {
      voSi = b.dataset.vom === "si" ? k : "";
      return drawKr(null);
    }
    if (!d) return;
    b.disabled = true;
    if (b.dataset.vom === "via") {
      const m = voMia(d);
      if (m && !(await window.zapVos.togli(m.id))) voMsg = { k, t: "Non è partito. Riprova." };
      return drawKr();
    }
    voSi = "";
    voSalva(d, true);
  });
  $("kra").addEventListener("submit", e => {
    e.preventDefault();
    const k = e.target.dataset.k,
      no = t => void ($("krp").textContent = t),
      d = k ? KC.find(x => !x.x && kcK(x) === k) : { g: $("kra2").value, a: $("kra1").value.trim().slice(0, 60), c: $("kra3").value.trim().slice(0, 40) },
      v = KRV.map((_, i) => +(e.target.querySelector(`[name=kv${i}]:checked`)?.value || 0));
    if (!d || !kcOk(d) || !cnS(d.a).replace(/-/g, "")) return no("Servono artista e data.");
    if (d.g > kcOggi()) return no("Questo deve ancora arrivare: raccontalo dopo.");
    if (!v.every(Boolean)) return no("Mancano le stelle: dalle a tutte e tre.");
    const o = KC.find(x => !x.x && kcK(x) === kcK(d));
    if (!k && o && o.v) return no("Questo l'hai già raccontato: lo trovi nei ricordi.");
    const t = Date.now(),
      n = { ...o, ...d, r: $("krt").value.trim().slice(0, KRMAX), v, w: (o && o.w) || t, t };
    if (kcPieno([...KC.filter(x => !x.x && x !== o), n])) return no("Non c'è più spazio: togli un vecchio concerto.");
    kcMetti(kcUnisci(KC, [n]));
    memo();
    voSalva(n, $("krm") && $("krm").checked);
    document.activeElement?.blur();
    drawKr(null);
    drawKc();
    drawDv();
    $("kra").firstElementChild.scrollIntoView({ block: "start" });
  });
  const kcLista = () => {
    const q = cnS($("kq").value.trim()).replace(/^-|-$/g, ""),
      L = CN.filter(d => !q || cnS([d.a.artista, d.c, d.z || "", d.l || ""].join(" ")).includes(q));
    $("klist").innerHTML = L.length
      ? L.map(
          d =>
            `<button type="button" class="kcr" data-i="${CN.indexOf(d)}" aria-pressed="${kcHo({ g: d.g, a: d.a.artista })}">${kcGiorno(d.g)}<span><b>${esc(d.a.artista)}</b>${kcDove(d)}</span><i aria-hidden="true"></i></button>`
        ).join("")
      : '<p class="empty">Qui non c\'è. Scrivilo tu.</p>';
  };
  const kcVista = f => {
    $("kform").hidden = !f;
    $("kcer").hidden = $("klist").hidden = $("kfat").hidden = f;
    $("kmsg").textContent = "";
  };
  const KCPIENO = "Elenco pieno: togline uno per aggiungerne altri.";
  $("kadd").addEventListener("click", () => {
    $("kq").value = "";
    kcVista(false);
    kcLista();
    $("kpick").hidden = false;
    $("klist").scrollTop = 0;
  });
  $("kq").addEventListener("input", () => {
    kcLista();
    $("klist").scrollTop = 0;
  });
  $("klist").addEventListener("click", e => {
    const b = e.target.closest(".kcr"),
      c = b && CN[+b.dataset.i];
    if (!c) return;
    const d = { g: c.g, a: c.a.artista, c: c.c, l: c.l };
    $("kmsg").textContent = kcSegna(d, kcHo(d)) ? "" : KCPIENO;
    b.setAttribute("aria-pressed", kcHo(d));
  });
  $("kman").addEventListener("click", () => {
    $("kform").reset();
    voElenco();
    $("kfa").value = $("klist").querySelector(".kcr") ? "" : $("kq").value.trim().slice(0, 60);
    $("kfd").max = new Date().getFullYear() + 3 + "-12-31";
    kcVista(true);
  });
  $("kind").addEventListener("click", () => kcVista(false));
  $("kform").addEventListener("submit", e => {
    e.preventDefault();
    const d = { g: $("kfd").value, a: $("kfa").value.trim(), c: $("kfc").value.trim() };
    if (!cnS(d.a).replace(/-/g, "") || !kcOk(d)) {
      $("kmsg").textContent = "Servono artista e data.";
      return;
    }
    if (kcSegna(d)) $("kpick").hidden = true;
    else $("kmsg").textContent = KCPIENO;
  });
  $("kcb").addEventListener("click", e => {
    if (e.target.closest("#ktut")) {
      kcTutti = true;
      return drawKc();
    }
    const kp = e.target.closest("[data-kp]");
    if (kp) {
      const d = KC.find(x => !x.x && kcK(x) === kp.dataset.kp);
      if (!d) return;
      kp.disabled = true;
      const m = voMia(d);
      return (m ? window.zapVos.togli(m.id).then(ok => (ok ? "ok" : "Non è partito. Riprova.")) : FUORI.test(d.a) ? Promise.resolve("Questo artista su DRP non c'è.") : window.zapVos.metti(voDoc(d))).then(q => {
        kp.disabled = false;
        if (q !== "ok" && $("kpn")) $("kpn").textContent = q;
      });
    }
    const b = e.target.closest("[data-kc]"),
      d = b && KC.find(x => kcK(x) === b.dataset.kc);
    if (!d) return;
    /* con un racconto dentro si chiede prima */ if (d.v && !b.classList.contains("si")) {
      b.classList.add("si");
      b.textContent = "Togli anche il ricordo?";
      return;
    }
    kcSegna(d, true);
  });
  dati("concerti")
    .then(L => {
      CNT.L = (Array.isArray(L) ? L : []).filter(a => a && a.artista && a.genere && /^https:/.test(a.info || "") && Array.isArray(a.date));
      V.length ? cnDraw() : addEventListener("jerks-dati", cnDraw, { once: true });
    })
    .catch(() => {});
  /* Curiosity (Luca, 29 dic 2026): clip brevi sugli artisti ma non sui brani: aneddoti, soldi, live su Twitch. UNICO posto con contenuti fino a 4 anni fa, non 365 giorni.
     curiosity.json = [{id, artista, titolo, canale, data, v: 1 = ha la copertina verticale, q: 1 = la copertina leggera (hq720, un quarto del peso) tagliata in mezzo è uguale a quella verticale, largo: 1 = video orizzontale, sec = durata, arg = argomenti e gen = genere (aggiorna/argomenti.py), testa: 1 = apre la sua fila}], i nuovi in testa: li aggiunge aggiorna/curiosity.py.
     Nella finestra niente va sopra al player: è una regola di YouTube. */
  let CU = [],
    cuK = -1,
    cuL = null,
    cuDa = null;
  /* la copertina di una clip nelle schede piccole */
  const CUV = (window.CUV = x => `https://i.ytimg.com/` + (x.v && x.q ? `vi_webp/${x.id}/hq720.webp` : `vi/${x.id}/${x.v ? "oardefault" : "hq2"}.jpg`));
  const cuDur = n => (n >= 3600 ? Math.floor(n / 3600) + ":" + String(Math.floor((n % 3600) / 60)).padStart(2, "0") : Math.floor(n / 60)) + ":" + String(n % 60).padStart(2, "0"),
    /* l = 1: scheda orizzontale, per le file di soli video lunghi */ cuCard = (x, i, l) =>
      `<button type="button" class="cuc${l ? " cuw" : ""}" data-cu="${i}"><span class="cui"><img loading="lazy" alt=""${l ? nitida(x.id) + ` src="https://i.ytimg.com/vi/${x.id}/mqdefault.jpg"` : `${x.v ? "" : ' class="z"'} src="${CUV(x)}"`}>${x.sec ? `<i>${cuDur(x.sec)}</i>` : ""}</span><b>${esc(x.artista)}</b><small>${esc(x.titolo)}</small></button>`,
    cuVia = () => {
      if (cuK < 0) return;
      cuK = -1;
      $("cuv").hidden = true;
      $("cuvf").innerHTML = "";
      document.body.classList.remove("cuon");
      if (cuDa && cuDa.isConnected) cuDa.focus({ preventScroll: true });
    },
    /* cuL = le clip della fila da cui si è partiti: avanti e indietro restano lì */ cuPasso = n => {
      const i = cuL ? cuL[cuL.indexOf(cuK) + n] : cuK + n;
      if (CU[i]) cuApri(i, cuL);
    },
    cuApri = (i, L) => {
      const x = CU[i];
      if (!x) return cuVia();
      cuK = i;
      cuL = L && L.includes(i) ? L : null;
      $("cuvn").textContent = x.artista;
      $("cuvt").textContent = `${x.titolo} · ${x.canale}, ${x.data.slice(0, 4)}`;
      $("cuvy").href = "https://www.youtube.com/watch?v=" + x.id;
      $("cuvc").dataset.cmk = "v:" + x.id;
      $("cuvc").querySelector("b").textContent = "";
      window.DRPC && window.DRPC.conti($("cuv"));
      $("cuvi").disabled = i === (cuL ? cuL[0] : 0);
      $("cuvo").disabled = i === (cuL ? cuL[cuL.length - 1] : CU.length - 1);
      $("cuvf").classList.toggle("largo", !!x.largo);
      $("cuvf").innerHTML =
        `<iframe title="${esc(x.artista + ", " + x.titolo)}" allow="autoplay; encrypted-media; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin" src="https://www.youtube.com/embed/${x.id}?autoplay=1&playsinline=1&rel=0"></iframe>`;
      $("cuv").hidden = false;
      document.body.classList.add("cuon");
    };
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-cu]");
    if (!b) return;
    cuDa = b;
    const f = b.closest("[data-cul]");
    cuApri(+b.dataset.cu, f && cuDi(f.dataset.cul));
    $("cuvx").focus({ preventScroll: true });
  });
  /* certe copertine verticali YouTube le toglie: al loro posto manda un quadratino grigio di 120 pixel. Allora si usa un fotogramma */
  ["load", "error"].forEach(t =>
    document.addEventListener(
      t,
      e => {
        const m = e.target;
        if (m.tagName !== "IMG" || !/oardefault|hq720\.webp/.test(m.src) || (t === "load" && m.naturalWidth > 120)) return;
        if (m.src.includes("hq720")) return (m.src = m.src.replace(/vi_webp\/(.{11})\/hq720\.webp/, "vi/$1/oardefault.jpg"));
        m.src = m.src.replace("oardefault", "hq2");
        if (m.closest(".cui")) m.className = "z";
      },
      true
    )
  );
  $("cuvx").addEventListener("click", cuVia);
  $("cuvi").addEventListener("click", () => cuPasso(-1));
  $("cuvo").addEventListener("click", () => cuPasso(1));
  addEventListener("hashchange", cuVia);
  /* LA PARTE CURIOSITY (Luca, 31 dic 2026: "in stile netflixiano, diviso per long, shorts, long play, shorts play", le live dal Rosso, "per argomento, artista, genere musicale").
     #curiosity-tutte = le file, #cu-SIGLA = una fila intera: shorts, long, un argomento, g-GENERE, a-ARTISTA. "Play" le fa partire una dopo l'altra nel DROP dei fatti. */
  const CUARG = {
      live: "Live Twitch",
      dissing: "Dissing",
      amore: "Amori e flirt",
      soldi: "Soldi",
      ridere: "Da ridere",
      inizi: "Prima del successo",
      amici: "Amicizie",
      backstage: "Backstage",
      giochi: "Quiz e sfide",
      sanremo: "Sanremo",
      famiglia: "Famiglia",
      stile: "Stile",
      sport: "Sport",
      tv: "Tv e cinema",
      libera: "A ruota libera"
    },
    CUGEN = { rap: "Rap", pop: "Pop", indie: "Indie", cantautori: "Cantautori", "pop-punk": "Punk", dance: "Dance" },
    cuTit = k =>
      k === "shorts" ? "Shorts" : k === "long" ? "Long" : k === "artisti" ? "Artisti" : k.startsWith("g-") ? CUGEN[k.slice(2)] : k.startsWith("a-") ? k.slice(2) : CUARG[k],
    /* i posti in CU di una fila, dalla più recente; davanti chi ha "testa" */ cuDi = ricorda(k => {
      const f =
        k === "shorts"
          ? x => !x.largo
          : k === "long"
            ? x => x.largo
            : k.startsWith("g-")
              ? x => (x.gen || "").toLowerCase() === k.slice(2)
              : k.startsWith("a-")
                ? x => x.artista === k.slice(2)
                : x => (x.arg || []).includes(k);
      const L = CU.map((x, i) => i)
        .filter(i => f(CU[i]))
        .sort((a, b) => (k === "live" ? (CU[b].testa || 0) - (CU[a].testa || 0) : 0) || CU[b].data.localeCompare(CU[a].data));
      return k.startsWith("a-") ? L : sparsi(L, i => CU[i].artista);
    }),
    cuHref = k => "#cu-" + encodeURIComponent(k),
    cuFila = (k, T = "h2") => {
      const L = cuDi(k),
        l = k === "long" || k === "live",
        M = l ? L.filter(i => CU[i].largo) : L;
      return L.length < 4
        ? ""
        : `<section class="cur1"><div class="rowh"><${T}>${esc(cuTit(k))}</${T}><a class="seeall" href="${cuHref(k)}">Vedi tutto ›</a></div><div class="mor" data-cul="${esc(k)}">${M.slice(0, FILA)
            .map(i => cuCard(CU[i], i, l))
            .join("")}${fin(cuHref(k), "cuc" + (l ? " cuw" : ""), "cui")}</div></section>`;
    },
    cuPlay = (k, t, c = "") =>
      `<button type="button" class="hp${c}" data-cuplay="${esc(k)}"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M7 4.5l13 7.5-13 7.5z" fill="currentColor"/></svg>${t}</button>`,
    cuArt = ricorda(() => {
      const n = new Map();
      CU.forEach(x => n.set(x.artista, (n.get(x.artista) || 0) + 1));
      return [...n].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(x => x[0]);
    }),
    cuTondo = a => {
      const x = CU[cuDi("a-" + a).find(i => CU[i].v)] || CU[cuDi("a-" + a)[0]];
      return `<a class="cua" href="${cuHref("a-" + a)}"><span>${(CA[a] && CA[a].length && fotoI(CA[a], 320)) || `<img loading="lazy" alt="" src="${CUV(x)}">`}</span><b>${esc(a)}</b></a>`;
    },
    cuSpicchi = k =>
      `<nav class="cus" aria-label="Sezioni di Curiosity">${[["", "Tutto"], ["shorts"], ["long"], ["live"], ["artisti"], ...Object.keys(CUARG).slice(1).map(x => [x]), ...Object.keys(CUGEN).map(x => ["g-" + x])]
        .filter(([x]) => !x || x === "artisti" || cuDi(x).length > 3)
        .map(([x, t]) => `<a href="${x ? cuHref(x) : "#curiosity-tutte"}"${x === k ? ' class="on" aria-current="page"' : ""}>${t || esc(cuTit(x))}</a>`)
        .join("")}</nav>`;
  /* la pagina si disegna solo quando si apre: in Home non pesa */
  let cuOra = null,
    cuFoto = true;
  const cuPag = () => {
    const h = location.hash,
      tutte = h === "#curiosity-tutte";
    if (!CU.length || (!tutte && !h.startsWith("#cu-"))) return;
    let k = "";
    try {
      k = tutte ? "" : decodeURIComponent(h.slice(4));
    } catch (_) {}
    if (k && k !== "artisti" && !(cuTit(k) && cuDi(k).length)) return void (location.hash = "#curiosity-tutte");
    if (cuOra === k) return;
    cuOra = k;
    /* le foto degli artisti arrivano dopo le clip */ if (!CA.ANNA && cuFoto) {
      cuFoto = false;
      oroP.then(() => {
        cuOra = null;
        cuPag();
      });
    }
    $("cut").textContent = k ? cuTit(k) : "Curiosity";
    $("cuback").href = k ? "#curiosity-tutte" : "#home";
    $("cuback").textContent = k ? "← Curiosity" : "← Home";
    let H = "";
    if (!k) {
      const i = cuDi("live").find(i => CU[i].largo),
        x = CU[i];
      H =
        (x
          ? `<div class="cuhero" data-cul="live"><button type="button" class="cuhi" data-cu="${i}" aria-label="${esc(x.artista + ", " + x.titolo)}"><img alt="" src="https://i.ytimg.com/vi/${x.id}/maxresdefault.jpg"></button><div class="cuht"><b>${esc(x.artista)}</b><p>${esc(x.titolo)}</p><div class="cupl">${cuPlay("shorts", "Shorts Play")}${cuPlay("long", "Long Play", " hs")}</div></div></div>`
          : "") +
        cuSpicchi("") +
        ["live", "shorts", "long"].map(x => cuFila(x)).join("") +
        `<section class="cur1"><div class="rowh"><h2>Artisti</h2><a class="seeall" href="#cu-artisti">Vedi tutto ›</a></div><div class="mor">${cuArt().slice(0, 14).map(cuTondo).join("")}</div></section>` +
        Object.keys(CUARG).slice(1).map(x => cuFila(x)).join("") +
        Object.keys(CUGEN).map(x => cuFila("g-" + x)).join("");
    } else if (k === "artisti") H = cuSpicchi(k) + `<div class="cuag">${cuArt().map(cuTondo).join("")}</div>`;
    else {
      const L = cuDi(k),
        S = L.filter(i => !CU[i].largo),
        W = L.filter(i => CU[i].largo),
        due = S.length && W.length,
        blocco = (M, t, l) =>
          M.length
            ? `${due ? `<div class="rowh cug2"><h2>${t}</h2></div>` : ""}<div class="cug${l ? " cuw" : ""}" data-cul="${esc(k)}">${M.map(i => cuCard(CU[i], i, l)).join("")}</div>`
            : "",
        pri = k === "live" || k === "long";
      H =
        cuSpicchi(k) +
        `<div class="cupl">${due ? cuPlay(k + "|s", "Shorts Play") + cuPlay(k + "|l", "Long Play", " hs") : cuPlay(k, S.length ? "Shorts Play" : "Long Play")}</div>` +
        (pri ? blocco(W, "Long", 1) + blocco(S, "Shorts") : blocco(S, "Shorts") + blocco(W, "Long", 1));
    }
    $("cug").innerHTML = H;
    $("cup").scrollTop = 0;
    const on = $("cug").querySelector(".cus .on");
    if (on) on.parentNode.scrollLeft = on.offsetLeft - 60;
  };
  /* Play: il DROP dei fatti, ma solo con quella fila. czF = le clip ammesse, null = tutte */
  let czF = null,
    czVia = false;
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-cuplay]");
    if (!b) return;
    const [k, t] = b.dataset.cuplay.split("|");
    czF = new Set(
      cuDi(k)
        .filter(i => !t || !!CU[i].largo === (t === "l"))
        .map(i => CU[i].id)
    );
    czParti();
  });
  const czParti = () => {
      czVia = true;
      builtMode = "";
      enterDrop("#curiosity");
    },
    czSuona = ids => {
      czF = new Set(ids);
      czParti();
    };
  const cuCasa = () => {
    $("cuho").innerHTML =
      cuFila("shorts").replace(/<h2>[^<]*</, "<h2>Curiosity<").replace(/href="[^"]*"/, 'href="#curiosity-tutte"');
    $("cuho").hidden = CU.length < 40;
  };
  addEventListener("hashchange", cuPag);
  /* Proponi: un artista o la tua musica, una cosa alla volta. La usa anche goccia.js */
  window.DRPPROP = k => {
    if (k !== "sug" && k !== "pro") return;
    ["sug", "pro"].forEach(x => $(x).classList.toggle("via", x !== k));
    document.querySelectorAll("[data-pr]").forEach(b => {
      const su = b.dataset.pr === k;
      b.classList.toggle("on", su);
      b.setAttribute("aria-pressed", su);
    });
  };
  document.querySelector(".prsw").addEventListener("click", e => e.target.dataset.pr && window.DRPPROP(e.target.dataset.pr));
  addEventListener("keydown", e => {
    if (cuK < 0) return;
    if (e.key === "Escape") cuVia();
    else if (e.key === "ArrowLeft") cuPasso(-1);
    else if (e.key === "ArrowRight") cuPasso(1);
  });
  const cuRiga = x => {
    const v = [x.id, x.titolo, x.artista, x.data.slice(0, 7), 0, x.largo ? "mv" : "short", "", "", 0, "", "Curiosity", 0];
    v[21] = x.canale + ", " + x.data.slice(0, 4);
    return v;
  };
  Promise.all([dati("curiosity"), naP])
    .then(([L]) => {
      (Array.isArray(L) ? L : []).forEach(x => x && x.id && x.artista && x.data && CUT.set(x.id, cuRiga(x)));
      const d = new Date();
      d.setFullYear(d.getFullYear() - 4);
      const dal = d.toISOString().slice(0, 10);
      CU = sparsi(
        (Array.isArray(L) ? L : []).filter(
          x => x && /^[\w-]{11}$/.test(x.id) && x.artista && x.data >= dal && !fuori({ artista: x.artista, titolo: x.titolo, sezione: "talk" })
        ),
        x => x.artista
      );
      cuPag();
      cuCasa();
      $("cur").hidden = CU.length < 4;
      oroP.then(() => {
        lancia.lgc = () => {
          const C = new Set(),
            K = CU.map((x, i) => ({ id: i, t: x.artista, a: x.titolo, v: x.v })).filter(x => !ritirato(x.t) && !C.has(x.t) && C.add(x.t)),
            D = K.filter(x => DIS[x.t]);
          return {
            c: [1, 0.72, 0.05],
            voci: (D.length > 3 ? D : K).slice(0, 14).map(x => ({ ...x, carta: () => curioH(x.t, x.a) })),
            cambia: (v, el) => {
              el.dataset.cu = v.id;
              el.setAttribute("aria-label", `${v.t}: ${v.a}`);
            }
          };
        };
        lanciaTutte();
      });
      CZ = CU.map(cuRiga);
      DZ = DV.concat(CZ);
      if (CUT.size) czSi();
      /* il DROP di un artista solo era già aperto: le sue clip entrano dal prossimo posto */ if (soloA && cur >= 0 && $("zap").classList.contains("on")) rifai(batch());
      if ($("tu").classList.contains("on")) drawDr();
      V.length && drawCu();
      if (EMBED)
        $("dgc").innerHTML = (t => `<div class="dgt">${t + t}</div>`)(
          sh(CU.filter(x => x.v))
            .slice(0, 10)
            .map(x => `<i><img alt="" loading="lazy" src="${CUV(x)}"></i>`)
            .join("")
        );
      /* aperta dal link prima che arrivassero le clip */
      if (location.hash === "#curiosity" && V.length) route();
    })
    .catch(() => {});
  /* Contest e giveaway (Luca, 29 dic 2026): contest.json = [{id, tipo "giveaway" o "contest", titolo, premio, testo, breve e vinci = le due frasi corte della carta in Home, come:[passi], inizio "AAAA-MM-GG" (senza, il contest è "In arrivo": si legge tutto ma non si partecipa. Il via lo dà Luca: si scrive la data e basta),
     giorni (se manca 20), link e tasto = dove si partecipa, regole:[righe], diary: true = si partecipa dal Diary con la recensione di un concerto, al posto di link, regolamento = pagina col testo intero, vincitore = da scrivere quando c'è}]. Compare il giorno d'inizio, si chiude da solo a
     mezzanotte (ora italiana) dell'ultimo giorno e resta altri 14 giorni come chiuso. Prima di metterne uno: le regole sui premi sono nel README. */
  const CTG = 864e5,
    ctNotte = (g, piu) => {
      const u = Date.UTC(+g.slice(0, 4), +g.slice(5, 7) - 1, +g.slice(8, 10) + piu);
      return u - 36e5 * new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Rome", hour: "2-digit", hourCycle: "h23" }).format(u);
    },
    ctManca = ms => {
      const m = Math.max(1, Math.ceil(ms / 6e4)),
        g = Math.floor(m / 1440),
        o = Math.floor((m % 1440) / 60),
        u = (n, a, b) => n + " " + (n === 1 ? a : b);
      return g ? u(g, "giorno", "giorni") + (o ? " e " + u(o, "ora", "ore") : "") : o ? u(o, "ora", "ore") + (m % 60 ? " e " + (m % 60) + " min" : "") : m + " min";
    };
  let CT = [],
    ctOra = "";
  const ctAperto = () => CT.find(c => c.diary && c.inizio && Date.now() >= c.dal && Date.now() < c.al);
  /* Sotto palco ci sono sempre loro due (Luca, 30 dic 2026, poi "più amalgamato"): si fanno un selfie in mezzo alla gente, col palco, chi canta e il maxischermo alle spalle.
     La scena è una sola, in 3D, con le stesse luci per tutti (contest/scena3d.py, cartella del progetto): strati grandi uguali, dal fondo
     alla prima fila, che saltano allo stesso tempo. Si muovono solo quando si vedono */
  const ctScena = () =>
      `<div class="sco" aria-hidden="true"><img class="luci" src="contest/luci.webp" alt="" width="1500" height="180" decoding="async"><div>${["dietro", "fumo", "lui", "lei", "davanti"].map(k => `<img class="${k}" src="contest/${k}.webp" alt="" width="1500" height="630" decoding="async">`).join("")}</div></div>`,
    ctOcchio = new IntersectionObserver(L => L.forEach(x => x.target.classList.toggle("vivi", x.isIntersecting))),
    ctGuarda = q => q.querySelectorAll(".sco").forEach(x => ctOcchio.observe(x));
  const ctUno = c => {
    const via = Date.now() >= c.al,
      link = c.diary ? "#diary/concerti" : /^(https:\/\/|#[a-z])/.test(c.link || "") ? c.link : "",
      ult = new Date(c.al - 36e5 * 12),
      pr = !c.inizio;
    return `<article class="ctc${via ? " via" : ""}">${via ? "" : `<div class="ctp pag">${ctScena()}</div>`}<p class="ctt">${pr ? "<b>In arrivo</b>" : via ? "Chiuso" : `Ancora <b>${ctManca(c.al - Date.now())}</b>`}</p><h3>${esc(c.titolo)}</h3>${c.breve && !via ? `<p class="ctq">${esc(c.breve)}</p>` : ""}${c.premio ? `<p class="ctx"><small>In palio</small>${esc(c.premio)}</p>` : ""}${
      via
        ? `<p>${c.vincitore ? `Ha vinto <b>${esc(c.vincitore)}</b>.` : "Stiamo scegliendo chi vince."}</p>`
        : `${c.testo ? `<p>${esc(c.testo)}</p>` : ""}${(c.come || []).length ? `<ol>${c.come.map(x => `<li>${esc(x)}</li>`).join("")}</ol>` : ""}${link && !pr ? `<a class="btn full" data-ct="${esc(c.titolo)}" href="${esc(link)}"${link[0] === "#" ? "" : ' target="_blank" rel="noopener"'}>${esc(c.tasto || "Partecipa")}</a>` : ""}<p class="ctf">${pr ? `Il giorno del via lo trovi qui. Da lì hai ${c.giorni || 20} giorni.${c.diary ? " Intanto puoi già scrivere il racconto nel Diary." : ""}` : `Si chiude il ${ult.getDate()} ${MESI[ult.getMonth()]} a mezzanotte.`}</p>`
    }${(c.regole || []).length ? `<details><summary>Regole</summary><ul>${c.regole.map(x => `<li>${esc(x)}</li>`).join("")}</ul></details>` : ""}${/^[\w-]+\.html$/.test(c.regolamento || "") ? `<a class="ctr" href="${c.regolamento}">Regolamento completo ›</a>` : ""}</article>`;
  };
  const ctDraw = () => {
    const o = Date.now(),
      L = CT.filter(c => o >= c.dal && o < c.al + 14 * CTG).sort((a, b) => (o >= a.al) - (o >= b.al) || a.al - b.al),
      A = L.filter(c => o < c.al),
      /* si riscrive solo se è cambiato qualcosa: così le regole aperte restano aperte */
      k = JSON.stringify(L.map(c => [c.id, o < c.al, c.inizio]));
    /* In Home: con un contest attivo la carta grafica sotto alla Top 50, senza niente la riga piccola più in basso (Luca, 29 dic 2026) */
    const a = A[0],
      K = $("ctk");
    $("cts").hidden = !!a;
    K.hidden = !a;
    if (!a) K.dataset.k = "";
    else if (K.dataset.k !== a.id + a.inizio) {
      K.dataset.k = a.id + a.inizio;
      /* bassa e di traverso (Luca, 31 dic 2026: "troppo grande la parte del contest"): premio e regole stanno nella pagina */
      K.innerHTML = `<div class="ctp"><p><span>${a.tipo === "contest" ? "Contest" : "Giveaway"}</span><em></em></p><h2>${esc(a.titolo)}</h2><p class="ctq">${esc(a.breve || a.testo || "")}</p>${ctScena()}</div>`;
      ctGuarda(K);
    }
    /* finché non parte sta in fondo; quando parte sale tra i concerti */
    /* si sposta solo quando cambia posto, e la sua cornice di vernice (.lqo) va con lui: sennò ogni 20 secondi la cornice restava indietro, sopra al riquadro prima */
    const posto = a && (a.inizio ? "livm" : "cts");
    if (a && K.dataset.posto !== posto) {
      const cornice = K.nextElementSibling;
      K.dataset.posto = posto;
      $(posto).before(K);
      if (cornice && cornice.matches(".lqo")) K.after(cornice);
    }
    if (a) K.querySelector("em").textContent = a.inizio ? "Ancora " + ctManca(a.al - o).replace(/ e .*/, "") : "In arrivo";
    if (k !== ctOra || !$("ctbox").firstChild) {
      ctOra = k;
      $("ctbox").innerHTML = [
        ["giveaway", "Giveaway", "Nessun giveaway attivo"],
        ["contest", "Contest", "Nessun contest attivo"]
      ]
        .map(([t, n, vuoto]) => {
          const M = L.filter(c => c.tipo === t);
          /* un riquadro vuoto accanto a uno pieno non serve a niente (Luca, 1 gen 2027) */
          if (!M.length && L.length) return "";
          return `<section><h2>${n}</h2>${M.some(c => o < c.al) ? "" : `<p class="ctv">${vuoto}</p>`}${M.map(ctUno).join("")}</section>`;
        })
        .join("");
      ctGuarda($("ctbox"));
    } else
      $("ctbox")
        .querySelectorAll(".ctc:not(.via) .ctt b")
        .forEach((b, i) => {
          const c = [...A.filter(c => c.tipo === "giveaway"), ...A.filter(c => c.tipo === "contest")][i];
          if (c && c.inizio) b.textContent = ctManca(c.al - o);
        });
  };
  ctDraw();
  /* Dal contest si va a scrivere col titolo già cominciato: così in Redazione si riconosce chi partecipa. Una bozza col suo titolo non si tocca. */
  $("ctbox").addEventListener("click", e => {
    /* dal contest si arriva al modulo aperto, se non ha ancora raccontato niente */
    if (e.target.closest('[href="#diary/concerti"]') && !krL().length) return setTimeout(() => drawKr(""), 60);
    const b = e.target.closest('[data-ct][href="#magazine/invia"]');
    if (!b) return;
    mgBozza();
    if (!mgB.i.trim()) {
      mgB.i = b.dataset.ct + ": ";
      mgSalva();
    }
  });
  setInterval(() => CT.length && !document.hidden && ctDraw(), 2e4);
  dati("contest")
    .then(L => {
      CT = (Array.isArray(L) ? L : [])
        .filter(c => c && c.id && c.titolo && /^(giveaway|contest)$/.test(c.tipo) && (!c.inizio || /^\d{4}-\d\d-\d\d$/.test(c.inizio)))
        .map(c => (c.inizio ? { ...c, dal: ctNotte(c.inizio, 0), al: ctNotte(c.inizio, c.giorni || 20) } : { ...c, inizio: "", dal: 0, al: 864e13 }));
      ctDraw();
      if (ctAperto()) drawKr();
    })
    .catch(() => {});
  dati("registi")
    .then(L => {
      RG = Array.isArray(L) ? L : [];
      if (V.length) regDraw();
    })
    .catch(() => {});
  dati("produttori")
    .then(L => {
      PD = Array.isArray(L) ? L : [];
      if (V.length) pdDraw();
    })
    .catch(() => {});
  $("feed").addEventListener("click", e => {
    if (!EMBED) {
      const sl = e.target.closest(".sl");
      if (sl) location.href = yt(DZ[order[+sl.dataset.i]][0]);
      return;
    }
    if (!e.target.closest(".sl") || Date.now() - sndAt < 500) return;
    const now = Date.now();
    if (now - lastTap < 300) {
      clearTimeout(tapT);
      lastTap = 0;
      dblLike(e);
      return;
    }
    lastTap = now;
    if (!snd) {
      setSnd(true);
      muted = false;
      localStorage.setItem("jerks-mute", "0");
      return;
    }
    clearTimeout(tapT);
    tapT = setTimeout(() => tapPause(), 280);
  });
  let lastTap = 0,
    tapT = 0;
  const dblLike = e => {
    const v = cur >= 0 ? DZ[order[cur]] : null;
    if (!v || v[21]) return;
    if (!isFav(v[0])) toggleFav(v[0]);
    const h = document.createElement("i");
    h.className = "burst";
    h.innerHTML =
      '<svg viewBox="0 0 24 24"><path d="M12 20.5S3.5 15.5 3.5 9.3A4.700 4.700 0 0 1 12 6.500a4.700 4.700 0 0 1 8.500 2.800c0 6.200-8.500 11.200-8.500 11.200z"/></svg>';
    h.style.left = e.clientX + "px";
    h.style.top = e.clientY + "px";
    $("zap").appendChild(h);
    setTimeout(() => h.remove(), 900);
    navigator.vibrate && navigator.vibrate(12);
  };
  const tapPause = () => {
    if (isTT() || (P && pReady)) {
      const tt = isTT();
      const pl = tt ? tSt === 1 : P.getPlayerState() === 1;
      if (tt) tPost(pl ? "pause" : "play");
      else pl ? P.pauseVideo() : P.playVideo();
      const k = $("pz");
      k.innerHTML = `<svg viewBox="0 0 24 24" width="38" height="38"><path d="${pl ? "M7 5h4v14H7zM13 5h4v14h-4z" : "M7 4.5l13 7.5-13 7.500z"}" fill="currentColor"/></svg>`;
      k.classList.remove("on");
      void k.offsetWidth;
      k.classList.add("on");
    }
  };
  // Dove il browser passa alla pagina i tasti del volume, alzarlo accende anche l'audio.
  addEventListener("keydown", e => {
    if (!$("zap").classList.contains("on")) return;
    if (/^(Audio)?VolumeUp$/.test(e.key)) {
      if (!snd) $("snd").click();
      return;
    }
    if (e.key === "Escape") {
      location.hash = outTo;
      return;
    }
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      goTo(cur + (e.key === "ArrowDown" ? 1 : -1));
    }
  });
  let outTo = "#home";
  const posS = {};
  const route = () => {
    let h = location.hash;
    /* Indietano e Drop Lava sono la stessa pagina, Lava Music: i vecchi link restano buoni */ if (/^#s-indietano\b/.test(h)) {
      h = h.replace("indietano", "lava");
      history.replaceState(null, "", h);
    }
    const ferma = h === "#curiosity" && nasManca() > 0;
    if (h.startsWith("#recensioni")) {
      /* I vecchi link delle Recensioni aprono il Magazine */
      h = h.replace("#recensioni", "#magazine");
      history.replaceState(null, "", h);
    }
    /* "Punk più droppati" e "Lava Music più droppati" aprono solo la loro classifica; #droppati le ha tutte */
    {
      const m = /^#droppati(?:\/(punk|lava))?$/.exec(h);
      if (m) {
        h = "#droppati";
        $("dpp").dataset.z = m[1] || "";
        $("dpp").querySelector("h1").textContent = { punk: "Punk più droppati", lava: "Lava Music più droppati" }[m[1]] || "Artisti più droppati";
      }
    }
    /* "Nuove proposte" tolta da Luca il 30 dic 2026: i vecchi link tornano in Home */
    if (h === "#nuove") {
      history.replaceState(null, "", "#home");
      h = "#home";
    }
    /* "Appena droppati" tolta da Luca il 29 dic 2026: i vecchi link vanno alle uscite della settimana */
    if (/^#s-(oggi|new)\b/.test(h)) {
      history.replaceState(null, "", "#s-settimana");
      h = "#s-settimana";
    }
    if (
      h.startsWith("#s-") &&
      !["mv", "punk", "trap", "lava", "mundi", "bolo", "liguria", "live", "story", "talk", "mese", "livemese", "settimana"].includes(h.slice(3).split("/")[0])
    ) {
      history.replaceState(null, "", "#home");
      h = "#home";
    }
    {
      const m = /^#v-((?:tt:|dm:)?[\w-]+)$/.exec(h);
      if (m && V.length) {
        history.replaceState(null, "", "#home");
        h = "#home";
        if (byId(m[1])) setTimeout(() => window.zapOpen(m[1], /* arrivato da un link: senza un tocco YouTube non si può aprire */ true), 0);
      }
    }
    /* "#c-<commento>": da un avviso, il commento giusto sotto al suo post */ {
      const m = /^#c-(\d{13}-[a-z0-9]{8})$/.exec(h);
      if (m) {
        history.replaceState(null, "", "#home");
        h = "#home";
        const va = () => (window.DRPC ? window.DRPC.vai(m[1]) : setTimeout(va, 200));
        setTimeout(va, 0);
      }
    }
    if (h === "#zap") {
      history.replaceState(null, "", "#drop");
      h = "#drop";
    }
    if (h === "#u" && !$("pub").classList.contains("on")) {
      history.replaceState(null, "", "#diary");
      h = "#diary";
    }
    if (h !== "#u") $("pub").classList.remove("on");
    {
      /* #diary/io apre il Diary in quel punto */ const m = /^#diary\/(te|commenti|drop|carte|concerti|io|set)$/.exec(h);
      if (m) {
        history.replaceState(null, "", "#diary");
        /* prima si apre e si disegna */ setTimeout(() => dvVai(m[1]), 60);
        h = "#diary";
      }
    }
    if (h === "#silence" || h === "#registra") {
      /* #registra: il gioco segna le mosse coi tempi, per rivedere la partita (Luca, 1 gen 2027). Chi gioca lo vede scritto */
      if (h === "#registra") localStorage.setItem("jerks-gire", "1");
      gioInvita();
      history.replaceState(null, "", "#gioco");
      h = "#gioco";
    }
    gioRotta(h === "#gioco");
    skRotta(h === "#skate");
    ttRotta(h === "#trapten");
    pasRotta(h === "#pass");
    schRotta(h);
    const tu = h === "#diary";
    if (tu && !$("tu").classList.contains("on")) dvApri();
    $("tu").classList.toggle("on", tu);
    {
      if (h === "#mv") {
        history.replaceState(null, "", "#s-mv");
        h = "#s-mv";
      }
      const mo = h.startsWith("#s-");
      const k = mo ? h.slice(3) : null;
      const was = $("mvp").classList.contains("on");
      $("mvp").classList.toggle("on", mo);
      if (mo && (!was || k !== $("mvp").dataset.k)) {
        $("mvp").dataset.k = k;
        const P0 = $("mvp"),
          pr = P0.dataset.w || "",
          [k1, su = ""] = k.split("/");
        if (was) posS[pr] = P0.scrollTop;
        else if (V.length) SF_via(k1);
        P0.dataset.w = k;
        window.zapSecPage && window.zapSecPage(k1, su);
        P0.scrollTop = was && !su && pr.startsWith(k1 + "/") ? posS[k] || 0 : 0;
      }
    }
    {
      const ct = h === "#contest";
      if (ct && !$("ctp").classList.contains("on")) $("ctp").scrollTop = 0;
      $("ctp").classList.toggle("on", ct);
    }
    {
      const sp = h === "#sponsor";
      if (sp && !$("spn").classList.contains("on")) $("spn").scrollTop = 0;
      $("spn").classList.toggle("on", sp);
    }
    {
      const ng = h === "#negozio";
      if (ng && !$("spg").classList.contains("on")) $("spg").scrollTop = 0;
      $("spg").classList.toggle("on", ng);
    }
    {
      const me = h === "#merch";
      if (me && !$("mep").classList.contains("on")) $("mep").scrollTop = 0;
      $("mep").classList.toggle("on", me);
    }
    ["top50:t5p", "goldtop:gtpg", "under25:u3p", "droppati:dpp", "mieidrop:mdp", "curiosity-tutte:cup", "segreti:uvp"].forEach(x => {
      const [a, i] = x.split(":"),
        o = h === "#" + a || (i === "cup" && h.startsWith("#cu-"));
      if (o && a === "mieidrop") drawMiei();
      if (o && a === "segreti") uoApri();
      if (o && a === "goldtop") window.zapGoldTop ? window.zapGoldTop() : window.DRPATT($("gtbox"));
      if (o && !$(i).classList.contains("on")) $(i).scrollTop = 0;
      $(i).classList.toggle("on", o);
    });
    {
      const gd = h === "#gold",
        w = $("gdp2").classList.contains("on");
      $("gdp2").classList.toggle("on", gd);
      if (gd && !w) {
        drawGold();
        $("gdp2").scrollTop = 0;
      }
    }
    {
      const rg = h === "#registi",
        w = $("rgp").classList.contains("on");
      $("rgp").classList.toggle("on", rg);
      if (rg && !w) {
        if (rgFai) rgFai();
        const s = $("rgrows").children[rgAt];
        $("rgp").scrollTop = 0;
        if (s && rgAt > 0) s.scrollIntoView();
        rgAt = -1;
      }
    }
    {
      const pd = h === "#produttori",
        w = $("pdp").classList.contains("on");
      $("pdp").classList.toggle("on", pd);
      if (pd && !w) {
        if (pdFai) pdFai();
        const s = $("pdrows").children[pdAt];
        $("pdp").scrollTop = 0;
        if (s && pdAt > 0) s.scrollIntoView();
        pdAt = -1;
      }
    }
    {
      const m = /^#magazine(?:\/([\w-]+))?$/.exec(h),
        c = $("mgp");
      c.classList.toggle("on", !!m);
      if (m) {
        mgApri(m[1]);
        c.scrollTop = 0;
      } else mgDentro = false;
    }
    {
      const m = cnRotta(h);
      $("cop").classList.toggle("on", !!m);
      if (m) cnApri(m[1], m[2]);
      else cnQui = "";
    }
    {
      const m = /^#vostri(?:\/([a-z0-9-]+))?$/.exec(h);
      $("vop").classList.toggle("on", !!m);
      if (m) voApri(m[1]);
      else voDentro = false;
    }
    {
      const se = h === "#cerca";
      const w = $("srp").classList.contains("on");
      $("srp").classList.toggle("on", se);
      if (se && !w) {
        window.zapSearch && window.zapSearch($("sq2").value);
        setTimeout(() => {
          if (!$("sq2").value && matchMedia("(hover:hover)").matches) $("sq2").focus({ preventScroll: true });
        }, 250);
      }
    }
    document.body.classList.toggle(
      "tuing",
      tu ||
        h === "#u" ||
        h.startsWith("#s-") ||
        h === "#cerca" ||
        h === "#sponsor" ||
        h === "#contest" ||
        h === "#curiosity-tutte" ||
        h.startsWith("#cu-") ||
        h === "#negozio" ||
        h.startsWith("#magazine") ||
        h.startsWith("#concerti") ||
        h.startsWith("#vostri") ||
        h === "#registi" ||
        h === "#produttori" ||
        h === "#under25" ||
        h === "#top50" ||
        h === "#goldtop" ||
        h === "#droppati" ||
        h === "#merch" ||
        ferma ||
        h === "#gioco" ||
        h === "#segreti" ||
        h === "#gold" ||
        h === "#mieidrop"
    );
    {
      const m = { "#u": "#diary", "#gold": "#diary", "#mieidrop": "#diary", "": "#home", "#mv": "#home" };
      const cur =
        h.startsWith("#s-") ||
        h === "#negozio" ||
        h === "#sponsor" ||
        h === "#contest" ||
        h === "#curiosity-tutte" ||
        h.startsWith("#cu-") ||
        h.startsWith("#magazine") ||
        h.startsWith("#concerti") ||
        h.startsWith("#vostri") ||
        h === "#registi" ||
        h === "#produttori" ||
        h === "#under25" ||
        h === "#top50" ||
        h === "#goldtop" ||
        h === "#droppati" ||
        h === "#segreti" ||
        h === "#merch"
          ? "#home"
          : m[h] !== undefined
            ? m[h]
            : h;
      document.querySelectorAll("nav.tab a").forEach(a => a.classList.toggle("on", a.getAttribute("href") === cur));
    }
    if (tu) {
      drawFav();
      setTimeout(oroNuove, 450);
    }
    if (ferma && !$("nasp").classList.contains("on")) nasDis(true);
    $("nasp").classList.toggle("on", ferma);
    const on = !ferma && (h === "#drop" || h === "#punk" || h === "#indietano" || h === "#trap" || h === "#mundi" || h === "#bolo" || h === "#liguria" || h === "#curiosity" || h === "#myzap");
    if (on) {
      myMode = h === "#myzap";
      pkMode = h === "#punk" ? "Pop-Punk" : h === "#indietano" ? "Indietano" : h === "#trap" ? "Trap" : h === "#mundi" ? "Mundi" : h === "#bolo" ? "Bolo" : h === "#liguria" ? "Liguria" : h === "#curiosity" && "Curiosity";
      /* in un altro DROP lo stesso pezzo può dare un'altra carta */ if (presto) syncDr();
    }
    /* si rientra da un'altra porta: via la fila scelta con Play */
    if (h === "#curiosity" && czF && !czVia && !$("zap").classList.contains("on")) {
      czF = null;
      builtMode = "";
    }
    czVia = false;
    if (soloA && !soloVia && (h !== "#drop" || !$("zap").classList.contains("on"))) {
      soloA = null;
      builtMode = "";
    }
    soloVia = false;
    if (on && V.length && builtMode !== h && (h !== "#curiosity" || CZ.length)) {
      builtMode = h;
      pkT = "";
      hide();
      ttOff();
      cur = -1;
      order = [];
      buildZap();
    }
    const wasOn = $("zap").classList.contains("on");
    if (!on && !ferma) outTo = h === "#u" ? "#diary" : h || "#home";
    if (on) $("zap").dataset.z = pkMode || "";
    $("zap").classList.toggle("on", on);
    window.DRPAV && window.DRPAV.mostra(on && pkMode);
    document.body.classList.toggle("zapping", on);
    if (on) {
      if (cur < 0) {
        $("feed").scrollTop = 0;
        tune(0);
      } else if (!wasOn) {
        let n = order.findIndex((k, i) => i > cur && cuore(k) && nuovo(k));
        if (n < 0) n = cur + 1;
        $("feed").scrollTo({ top: slEl(n).offsetTop, behavior: "instant" });
        tune(n);
      }
    } else {
      chiudiVisione(true);
      clearTimeout(dw);
      hide();
      ttOff();
      if (P && pReady) P.pauseVideo();
    }
  };
  addEventListener("hashchange", () => {
    document.querySelectorAll(".sheet:not(#patto)").forEach(s => (s.hidden = true));
    route();
  });
  // L'app installata resta aperta a lungo: qui si accorge da sola delle novità e toglie subito dal DROP chi non c'è più.
  {
    const o = new IntersectionObserver(L => L.forEach(e => e.target.classList.toggle("fermo", !e.isIntersecting)));
    document.querySelectorAll("#topad,.dropgo,.dropcu,.droppk,.dropin,.droptr").forEach(e => o.observe(e));
  }
  /* Android e computer: l'icona di DRP con un tocco, senza cercarla nel menu di Chrome. Il browser lo permette solo se non c'è già; su iPhone non esiste */ let instA = null;
  addEventListener("beforeinstallprompt", e => {
    instA = e;
    $("insw").hidden = false;
  });
  addEventListener("appinstalled", () => ($("insw").hidden = true));
  $("insb").addEventListener("click", () => {
    if (!instA) return;
    /* vale per una volta sola: se dice di no, Chrome lo ripropone più avanti */ instA.prompt();
    instA = null;
    $("insw").hidden = true;
  });
  /* Avviso toccato: si va al punto giusto. L'iPhone spesso riapre DRP dov'era, o in Home, e il messaggio di sw.js si perde: per questo sw.js lascia scritto anche dove andare (copia "dove"),
     e qui lo si legge ogni volta che DRP torna davanti. Resta scritto 15 secondi: se intanto la pagina si ricarica per una versione nuova, ci si arriva lo stesso */
  let doveT = 0,
    inViaggio = 0;
  const vaiA = (h, t) => {
    if (typeof h !== "string" || !/^#[\w\/-]+$/.test(h) || (t && t <= doveT)) return;
    const prima = !doveT;
    doveT = t || doveT;
    inViaggio = Date.now();
    if (t)
      setTimeout(async () => {
        const c = await caches.open("dove"),
          r = await c.match("dove");
        if (r && (await r.json()).t === t) c.delete("dove");
      }, 15000);
    /* aperta già su quel punto: ci pensa route */ if (prima && t && natoA === h && performance.now() < 15000) return;
    if ($("in")) $("in").click();
    location.hash = h;
  };
  const leggiDove = () =>
    [0, 300, 1000, 2500].forEach(ms =>
      setTimeout(async () => {
        try {
          const r = !document.hidden && (await caches.match("dove", { cacheName: "dove" })),
            d = r && (await r.json());
          if (d && Math.abs(Date.now() - d.t) < 6e4) vaiA(d.h, d.t);
        } catch (_) {}
      }, ms)
    );
  if ("serviceWorker" in navigator && window.caches) {
    navigator.serviceWorker.addEventListener("message", e => e.data && vaiA(e.data.vai, e.data.t));
    document.addEventListener("visibilitychange", () => document.hidden || leggiDove());
    addEventListener("pageshow", e => e.persisted && leggiDove());
    leggiDove();
  }
  /* Copia sul telefono (sw.js): si riapre subito, anche senza rete */ if ("serviceWorker" in navigator)
    setTimeout(
      () =>
        navigator.serviceWorker
          .register("sw.js")
          .then(() => navigator.serviceWorker.ready)
          .then(r => {
            if (!localStorage.getItem("jerks-sw1")) {
              localStorage.setItem("jerks-sw1", "1");
              r.active.postMessage([
                ...new Set(
                  performance
                    .getEntriesByType("resource")
                    .map(x => x.name)
                    .filter(u => u.startsWith(location.origin) && !/[?&]t=/.test(u))
                )
              ]);
            }
          })
          .catch(() => {}),
      3500
    );
  let vista = VER,
    tocco = Date.now(),
    entro = 0;
  const natoIl = new Date().toDateString();
  ["pointerdown", "keydown", "wheel", "touchmove", "scroll"].forEach(e =>
    addEventListener(
      e,
      () => {
        tocco = Date.now();
      },
      { passive: true, capture: true }
    )
  );
  document.addEventListener(
    "click",
    e => {
      if (e.target.closest("#gin")) entro = Date.now();
    },
    true
  );
  /* Ricaricare solo se non disturba: niente video o DROP aperti, niente testo a metà, niente accesso Google in corso */
  const libero = () =>
    !(window.DRPGV && window.DRPGV.riprende && window.DRPGV.riprende()) &&
    !(window.DRPC && window.DRPC.aperto()) &&
    !$("zap").classList.contains("on") &&
    !curV &&
    Date.now() - inViaggio > 15e3 &&
    Date.now() - entro > 3e5 &&
    ![...document.querySelectorAll("input:not([type=file]),textarea")].some(
      x => x === document.activeElement || (x.value && x.id !== "nick" && x.offsetParent)
    );
  const aggiorna = async (torna, ancora) => {
    if (document.hidden) return;
    let v;
    try {
      v = await quale();
    } catch (_) {
      if (torna && !ancora) setTimeout(() => aggiorna(true, 1), 4000);
      return;
    }
    /* Al ritorno subito; con DRP lasciato aperto, dopo tre minuti che nessuno tocca niente */
    if ((torna || Date.now() - tocco > 18e4) && libero()) {
      if (+v > +VER) {
        if (prendi(v)) return;
      } else if (new Date().toDateString() !== natoIl) {
        location.reload();
        return;
      }
    }
    if (+v > +vista && V.length)
      try {
        const d = apriCat(await (await fetch("catalogo.json?t=" + Date.now(), { cache: "no-store" })).json());
        const ok = new Map(d.filter(x => !fuori(x)).map(x => [idOf(x.link), x.drop || false]));
        DV.forEach(v => {
          if (ok.has(v[0])) v[16] = ok.get(v[0]);
          else via.add(v[0]);
        });
        vista = v;
        pulisci();
      } catch (_) {}
  };
  const pulisci = () => {
    if (!order.length) return;
    const on = $("zap").classList.contains("on"),
      da = Math.max(cur, 0) + (cur < 0 ? 0 : 1);
    $("feed")
      .querySelectorAll(".sl")
      .forEach(el => {
        if (+el.dataset.i >= da) el.remove();
      });
    const resto = order
      .slice(da)
      .filter(k => myMode || inDrop(DZ[k]))
      .filter(k => !via.has(DZ[k][0]));
    order.length = da;
    const nuovi = resto.length > 3 ? resto : resto.concat(batch().slice(0, 40));
    order.push(...nuovi);
    addSlides(nuovi, da);
    if (on && cur >= 0 && via.has(DZ[order[cur]][0])) goTo(cur + 1);
  };
  document.addEventListener("visibilitychange", () => aggiorna(true));
  addEventListener("pageshow", e => {
    if (e.persisted) aggiorna(true);
  });
  addEventListener("online", () => aggiorna(true));
  setInterval(() => aggiorna(false), 45000);
  window.zapAggiorna = aggiorna;
  $("dropb").addEventListener("click", e => {
    const b = $("dropb");
    b.classList.remove("sp");
    void b.offsetWidth;
    b.classList.add("sp");
    navigator.vibrate && navigator.vibrate(10);
    e.preventDefault();
    if ($("zap").classList.contains("on")) goTo(cur + 1);
    else enterDrop("#drop");
  });
  /* i tasti DROP: con tasti.js scoppiano e allagano lo schermo, senza si entra e basta. Il liquido non copre mai il player, per questo gli si dice dov'è */
  const doveVideo = () => {
    const r = [$("tv"), ...$("slides").querySelectorAll(".vid")].map(e => e.getBoundingClientRect()).find(r => r.width && r.height && r.top >= 0 && r.top < innerHeight / 2);
    return r && [r.left, r.top, r.right, r.bottom];
  };
  Object.entries({ dropgo: "#drop", dropcu: "#curiosity", droptr: "#trap", droppk: "#punk", dropin: "#indietano", droprm: "#mundi", dropbo: "#bolo", dropli: "#liguria" }).forEach(([k, h]) =>
    document.querySelector("." + k).addEventListener("click", e => {
      e.preventDefault();
      const vai = () => enterDrop(h);
      /* col nastro su, toccarlo vuol dire chiedere a lei che è successo */
      if (h === "#curiosity" && nasManca()) {
        window.DRPNAS.chiede = true;
        return vai();
      }
      window.DRPT ? window.DRPT.parti(e.currentTarget, vai, doveVideo) : vai();
    })
  );
  /* il gioco è della famiglia: stesso scoppio, poi si apre dal centro */
  document.querySelectorAll("#giob,.gbx").forEach(g =>
    g.addEventListener("click", e => {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      const vai = () => (location.hash = g.getAttribute("href")),
        x = innerWidth / 2,
        y = innerHeight * 0.45;
      window.DRPT ? window.DRPT.parti(g.querySelector(".giobt"), vai, () => [x, y, x, y]) : vai();
    })
  );
  /* i riquadri degli altri giochi (.gbx, pioggia.css): si muovono solo quando si vedono, e una figura che non arriva si richiede. Il 2 gen 2027 sull'iPhone di Luca la copertina di Skate Drop era rimasta nera */
  document.querySelectorAll(".gbx").forEach(g => {
    g.querySelectorAll("img").forEach(i => {
      let n = 0;
      const ok = () => i.naturalWidth && i.classList.add("ok"),
        src = i.getAttribute("src");
      i.addEventListener("load", ok);
      i.addEventListener("error", () => n < 5 && setTimeout(() => (i.src = src + "&t=" + ++n), 1500 * (n + 1)));
      i.complete && (i.naturalWidth ? ok() : i.getAttribute("loading") !== "lazy" && (i.src = src));
    });
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting) g.querySelectorAll("img[loading]").forEach(i => i.removeAttribute("loading"));
      if (e.isIntersecting && g.id === "tentt" && !g.dataset.a) (g.dataset.a = 1), tenCarta().catch(() => (g.dataset.a = ""));
    }, { rootMargin: "600px 0px" }).observe(g);
    new IntersectionObserver(([e]) => g.classList.toggle("via", e.isIntersecting), { threshold: 0.35 }).observe(g);
  });
  /* tasti di vernice viva: per tutti dal 30 dic 2026, col sì di Luca */
  {
    const s = document.createElement("script");
    s.src = con("tasti.js");
    s.async = false;
    document.body.appendChild(s);
    /* le gocce grandi delle prime schermate, con la stessa vernice */
    const l = document.createElement("script");
    l.src = con("lancio.js");
    l.async = false;
    l.onload = () => lanciaTutte();
    document.body.appendChild(l);
  }
  /* tutto il resto della stessa vernice dell'intro: per tutti dal 30 dic 2026, col sì di Luca. Parte a pagina letta: prima metallo.js deve aver messo il fondo (#mtl) */
  addEventListener("DOMContentLoaded", () => {
    const l = document.createElement("link");
    l.rel = "stylesheet";
    l.href = con("liquido.css");
    document.head.appendChild(l);
    const s = document.createElement("script");
    s.src = con("liquido.js");
    s.async = false; // dopo tasti.js
    document.body.appendChild(s);
  });
  $("zout").addEventListener("click", () => {
    location.hash = outTo;
  });
  document.querySelector('nav.tab a[href="#home"]').addEventListener("click", () => {
    if (!location.hash || location.hash === "#home") scrollTo({ top: 0, behavior: "smooth" });
  });
  /* la scritta DRP! in alto riporta in cima alla Home */
  $("incima").addEventListener("click", () => scrollTo({ top: 0, behavior: "smooth" }));
  document.addEventListener("click", e => {
    if (!EMBED) return;
    const a = e.target.closest("[data-id]");
    if (!a) return;
    e.preventDefault();
    const id = a.dataset.id;
    openV(id, 0);
    $("myt").href = yt(id);
    $("myt").textContent = id.startsWith("tt:") ? "Apri su TikTok" : id.startsWith("dm:") ? "Apri su Dailymotion" : "Apri su YouTube";
    $("modal").classList.add("on");
  });
  let cardF = null;
  /* le clip Curiosity sono arrivate: solo allora si sa quali carte base ha dato ogni drop */ let czSi;
  const czP = new Promise(z => (czSi = z));
  let fav = [];
  try {
    fav = JSON.parse(localStorage.getItem("jerks-fav") || "[]");
  } catch (_) {}
  const isFav = id => fav.includes(id);
  // Droppa (Luca, 25 dic 2026): non è il cuore. Mette il brano nella selezione della settimana, che si vede nel Diary di chi è iscritto; per tutti affina i gusti del DROP.
  // "jerks-dr" = ["AAAA-MM-GG:id"], il giorno è il venerdì in cui comincia la settimana (il giorno delle uscite). Nel Diary: "Il drop della settimana" (lo vedono anche gli altri iscritti) e "Archivio drop" (tutto, solo per il proprietario). Senza account non esce dal telefono.
  let dr = [];
  try {
    dr = JSON.parse(localStorage.getItem("jerks-dr") || "[]");
    if (!Array.isArray(dr)) dr = [];
  } catch (_) {}
  const drSett = () => {
    const d = new Date();
    d.setDate(d.getDate() - ((d.getDay() + 2) % 7));
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  };
  const drOra = L => {
    const s = drSett() + ":";
    return (Array.isArray(L) ? L : []).filter(x => typeof x === "string" && x.startsWith(s));
  };
  const drVid = L => [...new Set(L.map(x => idK(String(x).slice(11))[0]))].map(byId).filter(Boolean).sort(piu),
    drCarte = L =>
      drVid(drOra(L))
        .map(v => cardF(v))
        .join("") +
      drClip(drOra(L))
        .map(i => cuCard(CU[i], i))
        .join(""),
    /* le clip di DROP CURIOSITY droppate, dalla più recente: posti in CU */ drClip = L =>
      [...new Set(L.map(x => String(x).slice(11)))].map(id => CU.findIndex(x => x.id === id)).filter(i => i >= 0);
  const drawDr = () => {
    drawOro();
    $("drl").innerHTML = drRiga() || '<p class="empty">Apri DRP e droppa i pezzi che ti gasano</p>';
    drawCc();
    const A = drVid(dr);
    $("dral").innerHTML =
      A.slice(0, 10)
        .map(v => cardF(v))
        .join("") +
      (A.length
        ? `<a class="c fin" href="#mieidrop"><div class="th"><span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4l8 8-8 8" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>Mostra tutti</span></div></a>`
        : "");
    $("draw").hidden = !A.length;
  };
  /* Pagina #mieidrop ("Mostra tutti" dell'Archivio drop, Luca, 28 dic 2026): tutto quello che hai droppato, per mi piace. La vede solo il proprietario. */ const drawMiei =
    () => {
      if (!cardF) return;
      $("mdgrid").innerHTML =
        drVid(dr)
          .map(v => cardF(v))
          .join("") || '<p class="mvno"><a class="btn" href="#drop">Droppa il primo</a></p>';
    };
  /* vale finché su questo telefono non entra un altro account */
  let presto = localStorage.getItem("jerks-pre") === "1";
  window.zapPresto = si => {
    if (si === presto) return;
    presto = si;
    si ? localStorage.setItem("jerks-pre", "1") : localStorage.removeItem("jerks-pre");
    syncDr();
    ctDice();
  };
  /* i muri duri di Trap Ten, letti da trapten.js */
  window.zapTen = si => (si ? localStorage.setItem("jerks-ttd", "1") : localStorage.removeItem("jerks-ttd"));
  /* DROP PASS, per ora una simulazione (Luca, 2 gen 2027): la vedono solo gli account riconosciuti da account.js. Agli altri pass.js non si scarica e #pass torna in Home */
  let pasSi = localStorage.getItem("jerks-dpa") === "1",
    pasP;
  const pasFai = () => {
    if (!pasSi) return void (window.DRPPASS && (window.DRPPASS.metti(false), window.DRPPASS.pagina(false)));
    pasP =
      pasP ||
      Promise.all(
        ["pass.css", "passcoach.css", "pass.js", "passregole.js"].map(
          f =>
            new Promise((ok, no) => {
              const js = f.endsWith("js"),
                e = document.createElement(js ? "script" : "link");
              e.onload = ok;
              e.onerror = no;
              if (js) e.src = con(f);
              else ((e.rel = "stylesheet"), (e.href = con(f)));
              document.head.append(e);
            })
        )
      ).then(() => pezzoJs(con("passcoach.js"))); // i consigli nei giochi
    pasP.then(
      () => {
        window.DRPPASS.metti(pasSi);
        window.DRPPASS.pagina(pasSi && location.hash === "#pass");
      },
      () => (pasP = null)
    );
  };
  window.zapPass = si => {
    if (si === pasSi) return;
    pasSi = si;
    si ? localStorage.setItem("jerks-dpa", "1") : ["jerks-dpa", "jerks-dpf", "jerks-dpc", "jerks-dpk"].forEach(k => localStorage.removeItem(k));
    pasFai();
    if (!si && location.hash === "#pass") location.replace("#home");
  };
  const pasRotta = on => {
    if (on && !pasSi) return void setTimeout(() => location.replace("#home"));
    if (on || window.DRPPASS) pasFai();
  };
  if (pasSi) pasFai();
  const syncDr = () => {
    const b = $("zdr");
    if (cur < 0 || !order.length) return;
    const v = DZ[order[cur]],
      f = dr.includes(drSett() + ":" + v[0]) && !prende(v);
    b.classList.toggle("on", f);
    b.setAttribute("aria-pressed", f);
    b.lastElementChild.textContent = f ? "Droppata" : "Droppa";
  };
  // La puntata si può cambiare solo nei primi 20 minuti, poi è fissa (Luca, 25 dic 2026). L'ora sta in jerks-gdt; se manca (altro telefono) la puntata è già fissa. Lo stesso limite è nelle regole Firestore di gold.
  /* la puntata, segno dentro a dr: "*" Gold Drop ("&" = fusione creata, vedi fusMie; "+" = vecchie puntate Curiosity, che oggi valgono come carte base già prese) */ const GK = { "*": "Gold Drop" };
  const GDT = 20 * 6e4;
  let gdt = {};
  try {
    gdt = JSON.parse(localStorage.getItem("jerks-gdt") || "{}") || {};
  } catch (_) {}
  const gdA = x => {
      const n = Date.now() - (+gdt[x] || 0);
      return n >= 0 && n < GDT ? Math.ceil((GDT - n) / 6e4) : 0;
    },
    gdSu = (x, t) => {
      const s = drSett();
      if (t) gdt[x] = t;
      else delete gdt[x];
      Object.keys(gdt).forEach(k => {
        if (!k.startsWith(s)) delete gdt[k];
      });
      localStorage.setItem("jerks-gdt", JSON.stringify(gdt));
    };
  const drSalva = (a, forza) => {
    {
      const s = drSett();
      a = a.filter(x => !GK[x[10]] || x.slice(0, 10) !== s || !gdA(x) || a.includes(s + ":" + idK(x.slice(11))[0]));
      dr.forEach(x => {
        if (GK[x[10]] && x.startsWith(s) && !gdA(x) && forza !== 1 && !a.includes(x)) a = [x, ...a];
      });
    }
    /* tolto il drop entro i 20 minuti cade anche la puntata; dopo, la puntata resta */ /* oltre i 500 (limite delle regole) escono i drop più vecchi, mai le puntate e le fusioni: da lì nascono le carte */
    if (a.length > 500) {
      const G = a.filter(x => x[10] !== ":").length;
      let n = 500 - G;
      a = a.filter(x => x[10] !== ":" || n-- > 0);
    }
    dr = a.slice(0, 500);
    localStorage.setItem("jerks-dr", JSON.stringify(dr));
    syncDr();
    fusTra();
    if (cardF && $("tu").classList.contains("on")) {
      drawDr();
      drawDv();
    }
  };
  window.zapDr = {
    get: () => dr.slice(),
    set: a => {
      drSalva(a, 1);
      /* le carte vinte prima di questa regola si mettono al sicuro al primo accesso */ if (a.length) Promise.all([datiP, czP]).then(tieniOra);
    },
    ora: drOra,
    /* quello che vedono gli altri: i drop della settimana e, in una riga sola, le carte base {artista: clip} */
    pub: L => {
      const o = {};
      cuVinte(1).forEach(c => c.sc || (o[c.a] = c.id));
      return Object.keys(o).length ? [...drOra(L).slice(0, 99), TENS + "?" + JSON.stringify(o)] : drOra(L).slice(0, 100);
    },
    carte: drCarte
  };
  let drT = 0,
    drAt = 0;
  /* "Droppata!" si raccoglie in una goccia che cade sul Diary in basso e schizza: si vede dove vanno a finire i drop, senza scriverlo (Luca, 31 dic 2026: "tutto un po' più intuitivo") */
  /* con una carta base appena presa, nel Diary ci cade lei */
  const drCade = (o, ct) => {
    if (matchMedia("(prefers-reduced-motion:reduce)").matches) return;
    setTimeout(() => {
      const ic = document.querySelector('nav.tab a[href="#diary"] svg'),
        w = ct || o.querySelector("b"),
        a = w.getBoundingClientRect(),
        b = ic && ic.getBoundingClientRect(),
        col = getComputedStyle(o).getPropertyValue("--y").trim() || "#21e27c",
        arriva = () => {
          const l = ic.closest("a");
          spruzza(ic, col);
          l.style.color = col;
          setTimeout(() => (l.style.color = ""), 1100);
        };
      if (!o.isConnected || !b || !b.width || !a.width) return;
      /* sul computer la barra è di lato: niente volo, che passerebbe sopra al video, solo lo schizzo */ if (b.top < a.top + a.height / 2) return arriva();
      if (ct) {
        w.animate(
          [
            { translate: "0 0", scale: 1, easing: "cubic-bezier(.4,0,.7,.4)" },
            { translate: "0 -14px", scale: 0.94, offset: 0.25, easing: "cubic-bezier(.5,0,.9,.6)" },
            { translate: `${b.left + b.width / 2 - a.left - a.width / 2}px ${b.top + b.height / 2 - a.top - a.height / 2}px`, scale: 0.07 }
          ],
          { duration: 640, fill: "forwards" }
        ).onfinish = arriva;
        return;
      }
      const x = document.createElement("div"),
        X = a.left + a.width / 2,
        Y = a.top + a.height / 2,
        t = { duration: 620, fill: "both" };
      x.className = "drc";
      x.setAttribute("aria-hidden", "true");
      x.style.cssText = `left:${X - 20}px;top:${Y - 26}px;color:${col}`;
      x.innerHTML = '<svg viewBox="4 1 16 22"><path d="M12 1.8c3.6 4.6 7.4 8.6 7.4 13a7.4 7.4 0 0 1-14.8 0c0-4.4 3.8-8.4 7.4-13z" fill="currentColor"/></svg>';
      document.body.append(x);
      w.animate([{ scale: 1, opacity: 1 }, { scale: 0.12, opacity: 0 }], { duration: 230, easing: "ease-in", fill: "forwards" });
      /* di lato piano, in giù sempre più veloce */ x.animate([{ translate: "0 0" }, { translate: "0 0", offset: 0.35 }, { translate: `${b.left + b.width / 2 - X}px 0` }], t);
      x.firstChild.animate(
        [
          { transform: "scale(0)" },
          { transform: "scale(1.15,.9)", offset: 0.35, easing: "cubic-bezier(.5,0,.9,.6)" },
          { transform: `translateY(${b.top + b.height / 2 - Y}px) scale(.42)` }
        ],
        t
      ).onfinish = () => {
        x.remove();
        arriva();
      };
    }, ct ? 1650 : 950);
  };
  /* N = le carte base prese con questo drop (Luca, 31 dic 2026: "nel momento in cui tu droppi, ottieni la carta") */
  const drAnima = (N = []) => {
    const q = $("zdr").getBoundingClientRect(),
      x = q.left + q.width / 2,
      y = q.top + q.height / 2,
      o = document.createElement("div");
    $("drp")?.remove();
    o.id = "drp";
    o.setAttribute("aria-hidden", "true");
    o.style.cssText = `--x:${x}px;--t:${y}px;--r:${Math.ceil(Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) * 1.04)}px`;
    o.innerHTML =
      '<i></i><div><svg viewBox="4 1 16 22"><path d="M12 1.8c3.6 4.6 7.4 8.6 7.4 13a7.4 7.4 0 0 1-14.8 0c0-4.4 3.8-8.4 7.4-13z" fill="currentColor"/><path d="M8 14.800a4 4 0 0 0 3.200 3.900" fill="none" stroke="#0a0a0b" stroke-opacity=".5" stroke-width="1.500" stroke-linecap="round"/></svg><b>DROPPA<em>TA!</em></b></div>';
    if (N.length) {
      o.className = "cb";
      o.querySelector("svg").outerHTML = `<div class="cbs">${N.slice(0, 2).map(c => `<span>${c.cu ? cuH(c) : oroH(c)}</span>`).join("")}</div>`;
    }
    $("zap").appendChild(o);
    drCade(o, o.querySelector(".cbs"));
    clearTimeout(drT);
    drT = setTimeout(() => {
      o.remove();
      const b = $("zdr");
      b.classList.remove("pop");
      void b.offsetWidth;
      b.classList.add("pop");
    }, N.length ? 2600 : 1900);
  };
  $("zdr").addEventListener("click", e => {
    e.stopPropagation();
    if (cur < 0 || !order.length || Date.now() - drAt < 700) return;
    const v = DZ[order[cur]],
      k = drSett() + ":" + v[0],
      gia = dr.includes(k),
      P = prende(v),
      su = !gia || !!P;
    /* le clip non sono musica: non toccano i gusti */ if (!v[21] && su !== gia) bump(v, su ? 1 : 0, DrpGusti.PESI.cuoreODrop);
    if (visione) visione.salvato = su;
    localStorage.setItem("jerks-drd", "1");
    const H = new Set(cuVinte(1).map(c => c.a));
    drSalva(su ? [...new Set([...(P ? [TENS + "!" + JSON.stringify({ [oroK(P)]: [P.id, P.t, 0, 0, 0, P.s, tipo(P.a), 0] })] : []), k, ...drDove(v)])] : dr.filter(x => x !== k));
    /* la carta base è sua da subito, e resta anche se poi toglie il drop */ if (su) tieni(), scRidai(v);
    window.zapDrPush && window.zapDrPush();
    window.zapScBasi && window.zapScBasi();
    su !== gia && window.zapDrNuovo && window.zapDrNuovo(v[0], su);
    if (su) {
      invita();
      drAt = Date.now();
      navigator.vibrate && navigator.vibrate(12);
      /* Luca le ha già tutte: la rivede a ogni clip che droppa */
      drAnima(P ? [P] : (zero && v[21] ? nomiC(v).map(a => ({ a, id: v[0], cu: 1 })) : cuVinte(1).filter(c => !H.has(c.a))).filter(c => !ritirato(c.a)));
      if (zero && !v[21])
        setTimeout(() => {
          if ($("zap").classList.contains("on")) oroApri([{ ...daV(v, drSett()), k: kDrop(v[0]) || kRaro(primo(v)) }], 0, true);
        }, 1750);
    }
  });
  /* GOLD DROP (Luca, 25 dic 2026): chi droppa fa il talent scout. Dal "drop della settimana", nel Diary, punta su un artista (al massimo GDMAX a settimana, si cambia idea fino al venerdì).
   A settimana chiusa vince chi ha convinto più gente: l'artista su cui hanno puntato almeno 3 persone e almeno il doppio della settimana prima (al massimo 10, punk e indietano 3 a testa, lì bastano in 2).
   Contano solo le puntate degli utenti (gold/{settimana_utente}), mai i numeri di YouTube: le sue regole vietano di ricavarne altri. Il conto lo fa il telefono di chi è entrato, uguale per tutti, e resta in "jerks-gdv2" = {settimana:{n:{artista:puntate}, w:[vincitori], u:{utente:[id vincenti]}}}.
   La puntata sta nella stessa lista dei drop, con "*" al posto di ":" ("AAAA-MM-GG*id"): così segue l'account con le regole Firestore già scritte per "dr".
   oro.json = {artista:[video, fotogramma, n. sagoma, x, y, larghezza, luce, sagoma x0,y0,x1,y1, testa tagliata, contrasto] oppure [video] = copertina intera}: la foto resta su YouTube, nel repo c'è solo la sagoma (oro/NNN.webp). */
  const GDMAX = 3;
  let CRE = { vinti: {} },
    DIS = {},
    CA = {};
  /* in una clip Curiosity "Olly e Juli" sono due persone, "Benji & Fede" un duo solo */ const nomiC = v =>
    /^Benji (e|&) Fede/.test(v[2]) ? ["Benji & Fede"] : v[2].split(/\s*(?:,|&|\se\s)\s*/);
  const primo = v => (v[10] === "Curiosity" ? nomiC(v)[0] : (v[10] === "Indietano" && delGiro(v)[0]) || nomiV(v)[0]);
  const GOC =
    '<svg viewBox="4 1 16 22" aria-hidden="true"><path d="M12 1.8c3.6 4.6 7.4 8.6 7.4 13a7.4 7.4 0 0 1-14.8 0c0-4.4 3.8-8.4 7.4-13z"/></svg>';
  /* UNA CARTA PER OGNI SEZIONE (Luca, 31 dic 2026: "se un cantante sta in più sezioni, ci sono varie carte... la drop lava di Geolier, la gold di Geolier e la trap di Geolier. Sono tre carte diverse"). La carta è artista + materiale (c.a, c.k), chiave oroK = "Geolier|lava". Il materiale lo decide il DROP da cui hai droppato.
     Il DROP di ogni pezzo sta in una riga sola di dr, "9999-12-31%{id: materiale}"; nelle puntate (dr "*", gold.v) e nei doni (doni.i) è in coda all'id: "XXXXXXXXXXX__lava". Senza coda = fatto prima di questa regola: vale la versione più rara dell'artista (kRaro); per le carte donate, quella di casa (kDi) */
  const KK = ["lava", "punk", "trap", "gold"], // dalla più rara
    idK = i => {
      const m = /^(.+)__(gold|trap|punk|lava)$/.exec(i);
      return m ? [m[1], m[2]] : [i, ""];
    },
    /* i neomelodici hanno solo la carta azzurra, da qualunque DROP (Luca, 31 dic 2026: "io i neomelodici non li voglio gold") */ neoA = a => NPL.neo.has(nomeP(a)),
    kC = c => (neoA(c.a) ? "lava" : c.k || kDi(c.a)),
    kTipo = c => ({ punk: "pk", lava: "az" })[kC(c)] || "",
    kRaro = a => KK.find(k => kDisp(a).includes(k)),
    /* da quale DROP hai droppato questo pezzo: "" = non si sa */ kDrop = i => {
      const k = CTEN("%")[i],
        v = byId(i);
      return k && v && kDisp(primo(v)).includes(k) ? k : "";
    },
    /* la carta del DROP aperto adesso */ kQui = () => ({ "Pop-Punk": "punk", Indietano: "lava", Trap: "trap" })[pkMode] || (pkMode || myMode ? "" : "gold"),
    /* CHI LE PRENDE SUBITO (Luca, 1 gen 2027: "può prendersi le carte... le deve per forza cliccare tutte quante, ma ogni volta che le prende gli si aggiungono all'album"). Un account scelto da lui (lo riconosce account.js) parte con l'album vuoto come tutti: quando droppa, la carta di quel DROP è sua, senza aspettare il venerdì. Va nella riga "!" di dr, quindi resta nell'account. Le altre persone e Gold Top non la contano: lì valgono solo verdetti e doni.
       prende(v) = la carta che questo pezzo può dargli adesso, null se ce l'ha già */
    prende = v => {
      /* Luca, 1 gen 2027: "la deve trovare sempre all'interno dei vari drop". Il pezzo deve uscire da solo: niente carta nel DROP di un artista solo, in quello dei preferiti o su un pezzo scelto */
      if (!presto || !v || v[21] || soloA || myMode || (cur < scelti.length && scelti.includes(v[0]))) return null;
      const a = primo(v);
      if (!kTutte().has(a) || ritirato(a)) return null;
      const k = kQui(),
        H = new Set(mieOro(1).map(oroK)),
        manca = k => !ceduta(oroK({ a, k })) && !H.has(oroK({ a, k })),
        /* DROP MUNDI, BOLO DROP e DROP LIGURIA non hanno una carta loro: danno la più rara che manca di quell'artista, una per pezzo */
        m = (pkMode === "Mundi" || pkMode === "Bolo" || pkMode === "Liguria") && !dr.includes(drSett() + ":" + v[0]) ? KK.find(k => kDisp(a).includes(k) && manca(k)) : kDisp(a).includes(k) ? k : kRaro(a);
      return m && manca(m) ? { ...daV(v, drSett()), k: m } : null;
    },
    /* la riga coi DROP, con dentro quello aperto adesso */ drDove = v => {
      const k = kQui(),
        o = { ...CTEN("%") },
        H = new Set(dr.filter(x => x[10] === ":").map(x => x.slice(11)));
      Object.keys(o).forEach(i => H.has(i) || delete o[i]);
      delete o[v[0]];
      if (k && !v[21]) o[v[0]] = k;
      return [...(Object.keys(o).length ? [TENS + "%" + JSON.stringify(o)] : []), ...dr.filter(x => x[10] !== "%")];
    };
  const GDV0 = "2026-12-25",
    GDREG = { "": [3, 10], pk: [2, 3], az: [2, 3] },
    artDi = r => {
      const i = idK(r)[0],
        v = byId(i) || TUTTI.get(i);
      return v ? primo(v) : null;
    },
    setPiu = (s, n) => {
      const d = new Date(s + "T12:00:00Z");
      d.setUTCDate(d.getUTCDate() + n);
      return d.toISOString().slice(0, 10);
    };
  /* settimane chiuse: le regole Firestore accettano puntate fino al venerdì dopo, mezzanotte di Greenwich; un'ora in più per stare sicuri */ const chiuse =
    () => {
      const L = [];
      for (let s = GDV0; Date.parse(setPiu(s, 7) + "T01:00:00Z") <= Date.now(); s = setPiu(s, 7)) L.push(s);
      return L;
    };
  const verdetto = (D, prima) => {
    const n = {},
      u = {},
      w = [];
    D.forEach(x =>
      new Set(x.v.slice(0, GDMAX).map(artDi).filter(Boolean)).forEach(a => {
        n[a] = (n[a] || 0) + 1;
      })
    );
    Object.entries(GDREG).forEach(([z, [min, max]]) =>
      w.push(
        ...Object.keys(n)
          .filter(a => tipo(a) === z && n[a] >= min && n[a] >= 2 * (prima[a] || 0))
          .sort((a, b) => n[b] - n[a] || (a < b ? -1 : 1))
          .slice(0, max)
      )
    );
    D.forEach(x => {
      const L = x.v.slice(0, GDMAX).filter(i => w.includes(artDi(i)));
      if (L.length) u[x.u] = L;
    });
    return { n, w, u };
  };
  const vintiDa = G =>
    Object.fromEntries(
      Object.entries(G).map(([s, g]) => {
        const o = {};
        if (g.w.length)
          TUTTI.forEach((v, i) => {
            const a = primo(v);
            if (g.w.includes(a)) o[i] = [a, g.n[a], v[1], MI[i] || 0, v[11]];
          });
        return [s, o];
      })
    );
  let GDV = {};
  try {
    GDV = JSON.parse(localStorage.getItem("jerks-gdv2") || "{}") || {};
  } catch (_) {}
  const punti = s => {
    const a = [],
      L = [];
    dr.filter(x => x[10] === "*" && x.startsWith(s))
      .reverse()
      .forEach(x => {
        const r = x.slice(11),
          [i, k] = idK(r),
          w = CRE.vinti[s],
          v = byId(i),
          n = w && w[i] ? w[i][0] : v ? primo(v) : null;
        if (n && !a.includes(n) && a.length < GDMAX) {
          a.push(n);
          L.push({ a: n, id: i, i: r, s, k: k || kRaro(n) });
        }
      });
    return L;
  };
  const setts = () => [...new Set(dr.filter(x => typeof x === "string").map(x => x.slice(0, 10)))].sort().reverse();
  // Utente zero: ha già tutte le carte (Luca, 25 dic 2026). Si accende scrivendo una parola nella ricerca (qui c'è solo la sua impronta).
  let zero = localStorage.getItem("jerks-zero") === "1";
  const ZP = "e7bcadec2759c01a1bfba92032564b2375c18a4568897b5711762bcb7cd56cec";
  const zeroProva = async q => {
    q = q.trim().toLowerCase();
    if (q.length !== 13 || !window.crypto || !crypto.subtle) return;
    const h = [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(q)))]
      .map(b => b.toString(16).padStart(2, "0"))
      .join("");
    if (h !== ZP) return;
    zero = !zero;
    localStorage.setItem("jerks-zero", zero ? "1" : "0");
    ["sq2", "hq"].forEach(i => {
      $(i).value = "";
      $(i).blur();
    });
    $("hdrop").hidden = true;
    location.hash = zero ? "#gold" : "#diary";
    if (zero) {
      drawGold();
      setTimeout(() => {
        const L = mieOro();
        if (L.length) oroApri([L[0]], 0, true);
      }, 500);
    } else drawOro();
  };
  ["sq2", "hq"].forEach(i => $(i).addEventListener("input", e => zeroProva(e.target.value)));
  /* il link di Luca (31 dic 2026: "dal link non si vede niente"): un link aperto da un'altra app finisce in un browser dove non è entrato, e lì le carte erano tutte nere. Il suo porta una chiave (qui c'è solo l'impronta), accende la collezione completa e apre le Leggendarie */
  const zeroLink = async () => {
    const m = /^#capo-([\w]{24})$/.exec(location.hash);
    if (!m || !window.crypto || !crypto.subtle) return;
    const h = [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(m[1])))].map(b => b.toString(16).padStart(2, "0")).join("");
    if (h !== "42f5d1022105dd1296cd51d72a455f3e066a4670b29704703082376b715778a8") return;
    zero = true;
    localStorage.setItem("jerks-zero", "1");
    gdTab("le");
    location.replace("#gold");
    drawOro();
    drawGold();
  };
  addEventListener("hashchange", zeroLink);
  setTimeout(zeroLink);
  window.zapZeroVia = () => {
    zero = false;
    localStorage.removeItem("jerks-zero");
    localStorage.removeItem("jerks-orov");
  };
  const daV = (v, s) => ({ a: primo(v), id: v[0], t: v[1], mi: MI[v[0]] || 0, w: v[11], s });
  // L'album è come quello delle figurine: un posto per ogni artista che esce nel DROP, dal suo pezzo con più mi piace. Chi non è ancora vinto si vede coperto. Il pop-punk ha le carte rosa e una sezione sua (Luca).
  /* tipo di carta: "" oro, "pk" rosa (Pop-Punk), "az" azzurra (Indietano, Luca 25 dic 2026) */ let PKA = null;
  const tipo = a => {
    if (!PKA || PKA.n !== DV.length) {
      const c = {};
      DV.forEach(v => {
        if (!inAlbum(v)) return;
        const a = primo(v);
        (c[a] = c[a] || [0, 0, 0])[v[10] === "Pop-Punk" ? 1 : v[10] === "Indietano" ? 2 : 0]++;
      });
      PKA = new Map(
        Object.keys(c).map(a => {
          const [o, p, z] = c[a];
          return [a, p > o + z ? "pk" : z > o + p ? "az" : ""];
        })
      );
      PKA.n = DV.length;
    }
    /* un artista senza più video tiene il colore che aveva la sua carta */
    if (neoA(a)) return "az";
    if (PKA.has(a)) return PKA.get(a);
    const T = CTEN("!"),
      c = T[a] || (Object.entries(T).find(([x]) => x.startsWith(a + "|")) || [])[1];
    return (c && c[6]) || "";
  };
  /* le versioni di ogni artista: quella di casa, più una per ogni DROP dove può uscire un pezzo suo. Conta il primo nome: chi è ospite di un napoletano non diventa Lava. {artista: {materiale: il pezzo migliore di quel DROP}} */
  let KDA = null;
  const kSale = (v, a, k) => {
      const sh = v[5] === "short";
      if (k === "lava") return lava(v) && (NPL.a.has(nomeP(a)) || neoA(a) || v[10] === "Indietano" || IND.giro.some(g => g.nome === a));
      if (v[20]) return false;
      if (k === "gold") return sh || v[16] === true;
      if (v[16] === "indietano" || !(sh || v[16])) return false;
      return k === "trap" ? TRP.a.has(nomeP(a)) && trap(v) : punk(v) && (v[10] === "Pop-Punk" || emoT(v));
    },
    kTutte = () => {
      if (KDA && KDA.n === DV.length) return KDA.o;
      const o = new Map();
      const T = DV.filter(v => (inAlbum(v) || (v[19] && neoA(primo(v)) && (v[5] === "short" || (v[16] && v[5] !== "talk" && v[5] !== "story")))) && !NODROP.test(v[2])).sort(oroOrd);
      T.forEach(v => {
          const a = primo(v);
          if (!o.has(a)) o.set(a, { [kCasa(a)]: v });
        });
      T.forEach(v => {
          const a = primo(v),
            c = o.get(a);
          KK.forEach(k => (!c[k] || !kSale(c[k], a, k)) && kSale(v, a, k) && (c[k] = v));
        });
      /* ogni posto dell'album si deve poter riempire */
      o.forEach((c, a) => {
        const k = kCasa(a);
        if (!kSale(c[k], a, k) && Object.keys(c).length > 1) delete c[k];
      });
      KDA = { n: DV.length, o };
      return o;
    },
    kDisp = a => Object.keys(kTutte().get(a) || { [kDi(a)]: 1 }),
    /* un posto per ogni versione: [artista, pezzo, materiale] */
    postiK = () =>
      [...kTutte()]
        .flatMap(([a, c]) => Object.entries(c).map(([k, v]) => [a, v, k]))
        .sort((x, y) => piu(x[1], y[1]));
  /* LE CARTE NON SCADONO MAI (Luca, 31 dic 2026: "è l'unica cosa che non scade mai su drop, la tua collezione di carte"). Appena vinta, una carta si scrive intera nell'account, dentro a dr: una riga sola con "!" per le Gold (anche Punk, Lava, Trap e i doni; chiave "artista|materiale", le più vecchie solo "artista": la leggono carteT e basta) e una con "?" per le carte base. Così resta anche se il pezzo esce dall'app, se l'artista non ha più video o se cambiano le regole. {artista: [id, titolo, 0, 0, quanti ci credono, settimana, tipo, dono]}. I due zeri erano mi piace e views: i numeri di YouTube non si tengono oltre 30 giorni, e nessuno li leggeva. La data finta la tiene sempre in cima all'elenco */
  const TENS = "9999-12-31";
  let ctC = {};
  const CTEN = k => {
    const L = dr.filter(x => typeof x === "string" && x[10] === k),
      z = L.join("\n");
    if (!ctC[k] || ctC[k].z !== z) {
      const o = {};
      L.reverse().forEach(x => {
        try {
          Object.assign(o, JSON.parse(x.slice(11)));
        } catch (_) {}
      });
      ctC[k] = { z, o };
    }
    return ctC[k].o;
  };
  /* [artista, materiale, dati] di ogni carta messa al sicuro */
  const carteT = () =>
    Object.entries(CTEN("!")).map(([x, c]) => {
      const i = x.lastIndexOf("|"),
        k = i > 0 && KK.includes(x.slice(i + 1)) ? x.slice(i + 1) : "";
      return k ? [x.slice(0, i), k, c] : [x, kTutte().has(x) ? kDi(x) : { pk: "punk", az: "lava" }[c[6]] || (TRP.a.has(nomeP(x)) ? "trap" : "gold"), c];
    });
  const tieni = () => {
    const via = [],
      ho = new Set(carteT().map(([a, k]) => oroK({ a, k })));
    [
      /* le carte prese con uno scambio stanno solo nel registro: se le ricede non devono tornare */
      ["!", mieOro(1)
          .filter(c => !c.sc)
          .map(c => [oroK(c), [c.id, c.t || "", 0, 0, c.x || 0, c.s || "", tipo(c.a), c.d ? 1 : 0]])],
      ["?", cuVinte(1).filter(c => !c.sc).reverse().map(c => [c.a, [c.id, "", 0, 0, 0, c.s || "", "", 0]])]
    ].forEach(([k, L]) => {
      const o = CTEN(k),
        vecchi = Object.values(o).filter(c => c[2] || c[3]).map(c => (c[2] = c[3] = 0)).length,
        n = L.filter(([a]) => (k === "!" ? !ho.has(a) : !o[a]));
      if (vecchi || n.length || dr.filter(x => x[10] === k).length > 1) via.push([k, JSON.stringify({ ...o, ...Object.fromEntries(n) })]);
    });
    if (via.length) drSalva([...via.map(([k, j]) => TENS + k + j), ...dr.filter(x => !via.some(v => v[0] === x[10]))], 1);
    return via.length;
  };
  /* fuori da un drop (all'avvio, al primo accesso): se ha messo via qualcosa di nuovo lo manda subito nell'account */
  const tieniOra = () => {
    if (!tieni()) return;
    localStorage.setItem("jerks-drd", "1");
    window.zapDrPush && window.zapDrPush();
  };
  const pk = a => ({ pk: "p-", az: "a-" })[tipo(a)] || "",
    pc = a => (tipo(a) ? " " + tipo(a) : ""),
    ALBUM = [
      ["", "ogr", "pogr", "pog1"],
      ["pk", "ogk", "pogk", "pog2"],
      ["az", "ogz", "pogz", "pog3"]
    ];
  const inAlbum = v =>
    !v[19] && v[5] !== "talk" && v[5] !== "story" && (!!v[16] || v[5] === "short" || CUORE.test(primo(v)) || CUOREPK.test(primo(v)));
  const oroOrd = (a, b) => !!b[16] - !!a[16] || (a[5] === "short") - (b[5] === "short") || piu(a, b);
  const posti = () => {
    const o = new Map();
    /* Un posto per chiunque possa uscire in un DROP, Short e DROP LAVA compresi (neomelodici no), e sempre per i riferimenti di Luca, anche quando di loro nell'anno ci sono solo live: così mancava Olly (Luca, 30 dic 2026) */
    /* sulla carta va un pezzo scelto per i DROP, se c'è */
    DV.filter(v => inAlbum(v) && !NODROP.test(v[2]))
      .sort(oroOrd)
      .forEach(v => {
        const a = primo(v);
        if (!o.has(a)) o.set(a, v);
      });
    return [...o].sort((a, b) => piu(a[1], b[1]));
  };
  /* Carte donate da Luca (29 dic 2026): stanno in Firestore "doni", si vedono uguali alle altre: che sono un regalo dello staff non si scrive da nessuna parte (Luca, 31 dic 2026: "non devi specificarlo che sono state donate da me"). In Gold Top contano come quelle vinte (Luca, 30 dic 2026). */
  let DONI = [];
  /* le carte prese al Silenzio (Luca, 31 dic 2026: "quando batti il boss vinci una carta gold"): GI.c = [[vittoria, materiale, artista]] */
  const gioVinte = () =>
    (GI.c || [])
      .map(([, k, a]) => {
        const v = ((k === "cur" ? cuPosti() : postiK().filter(x => x[2] === k)).find(x => x[0] === a) || [])[1];
        return v && (k === "cur" ? { a, id: v[0], s: "", cu: 1 } : { ...daV(v, ""), a, k, d: 1 });
      })
      .filter(Boolean);
  /* I DOPPIONI (Luca, 2 gen 2027: "i doppioni li usiamo per avere vite extra quando perdiamo dei giochi e li bruciamo"). GI.dp = "tGeolier=3.1|lOlly=2", vinti e bruciati: i due conti salgono e basta, così da due telefoni un doppione bruciato non torna. È una riga sola, corta (DPLUN): nell'account lo spazio è contato. La lettera è il materiale: solo Gold, Trap, Punk e Lava. MAI doppioni di carte della season, Leggendarie e Platinum ("quelle sono carte uniche", Luca), e nemmeno di Fusioni, Carte base e carte a tiratura. Cinque copie al massimo */
  const DPM = { g: "gold", t: "trap", p: "punk", l: "lava" },
    DPMAX = 5,
    DPLUN = 3000,
    dpLeggi = t => new Map((typeof t === "string" ? t.split("|") : []).map(x => /^([gtpl].+)=(\d+)(?:\.(\d+))?$/.exec(x)).filter(Boolean).map(m => [m[1], [+m[2], +m[3] || 0]])),
    dpScrivi = M => [...M].map(([k, [v, b]]) => k + "=" + v + (b ? "." + b : "")).join("|"),
    dpK = c => c.k[0] + c.a,
    dpVivi = (k, M = dpLeggi(GI.dp)) => (([v, b]) => Math.max(0, v - b))(M.get(k) || [0, 0]),
    /* quante copie ne ho: 0 se la carta non è mia */
    copie = (c, mia = 1) => (!c || c.cu || c.b || !KK.includes(kC(c)) ? mia : mia + Math.max(0, dpVivi(kC(c)[0] + c.a) - (c.dq ? 1 : 0))),
    /* ceduta l'ultima in uno scambio, ma con un doppione da parte: la carta è ancora mia, ed è quel doppione (dq) */
    dpResta = L => {
      if (zero || !GI.dp) return L;
      const ho = new Set(L.map(oroK));
      return [
        ...L,
        ...[...dpLeggi(GI.dp).keys()]
          .filter(x => DPM[x[0]] && dpVivi(x) && !ho.has(x.slice(1) + "|" + DPM[x[0]]))
          .map(x => ({ ...daDono({ a: x.slice(1), i: "dp__" + DPM[x[0]] }), dq: 1 }))
          .filter(c => c.t)
      ];
    },
    /* le mie carte di questi materiali, con quante copie: i,[artista, materiale] */
    dpMie = () => mieOro(1).filter(c => KK.includes(kC(c)) && !ritirato(c.a) && !gioNo(kC(c) + "|" + c.a)).map(c => ({ a: c.a, k: kC(c), n: copie(c) }));
  /* LA CARTA DELL'ANNO (Luca, 1 gen 2027: "la carta speciale di quest'anno, che purtroppo l'avremo soltanto in 3", "arancione", "ho solo 2 doni per quella carta specifica"): il record di Ultimo a Tor Vergata. Ce l'ha lui, e chi la riceve coi suoi due doni (il conto lo fa account.js). Sta fuori da mieOro: così non entra in scambi, gioco, registro e posti dell'album, e chi non ce l'ha non vede niente */
  const REC = "TorVergata2026__record",
    recC = () => ({ id: "TorVergata2026", a: "Ultimo", k: "record", t: "", mi: 0, w: 0, s: "", d: 1 });
  /* le tre Buon 2027: fuori da mieOro come quella qui sopra (niente scambi, gioco, registro). Salvate coi segreti, voce "b" di "uo": {artista: quando} */
  const annC = a => ({ id: "Buon2027", a, k: "anno", t: "", mi: 0, w: 0, s: "", d: 1 }),
    annMie = () => Object.keys(ANNF).filter(a => zero || UO.b[a]),
    anPrende = a => {
      if (!UO.b[a]) {
        uoMetti(uoUnisci({ ...UO, b: { ...UO.b, [a]: uoOra() } }));
        memo();
      }
      oroApri([annC(a)], 0, true);
      /* chiusa, va al suo posto nell'album */ $("oro").dataset.alb = 1;
    };
  let recSi = false;
  const recHo = () => zero || recSi;
  const daDono = x => {
    if (x.i === REC) return recC();
    const [i, k] = idK(x.i),
      v = byId(i) || (posti().find(p => p[0] === x.a) || [])[1];
    return { ...(v ? daV(v, "") : { id: i, t: "", mi: 0, w: 0, s: "" }), a: x.a, k: k || kDi(x.a), d: 1 };
  };
  const mieOro = vere => {
    const o = new Map(),
      metti = c => o.has(oroK(c)) || o.set(oroK(c), c);
    setts().forEach(s => {
      const w = CRE.vinti && CRE.vinti[s];
      if (w)
        punti(s).forEach(p => {
          const q = w[p.id];
          if (q) metti({ a: q[0], k: p.k, x: q[1], t: q[2], mi: q[3], w: q[4], id: p.id, s });
        });
    });
    DONI.forEach(metti);
    gioVinte().forEach(c => c.cu || metti(c));
    carteT().forEach(([a, k, [id, t, mi, w, x, s, , d]]) => metti({ a, k, id, t, mi, w, s, ...(d ? { d: 1 } : { x }) }));
    if (zero && !vere) postiK().forEach(([, v, k]) => metti({ ...daV(v, ""), k }));
    const P = potMie(),
      L = regola(
        [...o.values()].sort((a, b) => (a.s < b.s ? 1 : a.s > b.s ? -1 : 0)),
        zero ? null : REG
      ),
      ho = new Set(L.map(oroK));
    /* chi cede in uno scambio la Trap normale tiene la potenziata, che è un'altra carta */
    return dpResta(P.size ? [...L, ...gioVinte().filter(c => !c.cu && c.k === "trap" && P.has(c.a) && !ho.has(oroK(c)) && ho.add(oroK(c)))] : L).map(c => (P.has(c.a) && kC(c) === "trap" ? { ...c, pz: 1 } : c));
  };
  /* SCAMBI (Luca, 31 dic 2026: "in base a come fanno gli scambi in NBA"). REG = il mio registro su Firestore, "carte/{utente}": c = {carta: video} quelle che ho, h = {carta: quando} quelle vinte o donate già contate.
     In h e non in c = l'ho ceduta. In c ma non fra le mie = l'ho presa con uno scambio (sc). Una carta è "artista|materiale" */
  let REG = null;
  try {
    REG = JSON.parse(localStorage.getItem("jerks-ct") || "null");
  } catch (_) {}
  /* l'ho data in uno scambio: persa davvero. Il gioco e chi le prende con un tocco non la ridanno, tornerebbe invisibile */
  const ceduta = k => !zero && !!REG && !!(REG.h || {})[k] && !(REG.c || {})[k];
  /* nel registro ci sono anche le Carte base, "Olly|cur", e le Fusioni, "Juli × Olly|fus" (Luca, 1 gen 2027: "Le uniche non scambiabili sono le leggendarie... e le Platinum"). Si prendono senza limite, quindi ce le mette l'app (scBasi in account.js) e si scambiano solo tra loro */
  const scM = k => k.slice(k.lastIndexOf("|") + 1),
    scB = a => a + "|cur",
    scF = (a, b) => [a, b].sort().join(" × ") + "|fus";
  /* cedute e poi riprese droppando di nuovo, finché non arrivano nel registro: {carta: video} */
  let RIP = {};
  try {
    RIP = JSON.parse(localStorage.getItem("jerks-ctr") || "null") || {};
  } catch (_) {}
  const scRip = o => {
    RIP = o;
    Object.keys(o).length ? localStorage.setItem("jerks-ctr", JSON.stringify(o)) : localStorage.removeItem("jerks-ctr");
  };
  /* un drop ridà le Carte base di quel video che avevi ceduto. Le Fusioni no: dal 1 gen 2027 il drop non le dà più, una ceduta torna solo con uno scambio */
  const scRidai = v => {
    const o = {},
      prova = k => ceduta(k) && ((o[k] = v[0]), (REG.c = { ...REG.c, [k]: v[0] }));
    (v[21] ? nomiC(v) : [primo(v)]).forEach(a => cuPrese(1).some(c => c.a === a) && prova(scB(a)));
    if (Object.keys(o).length) scRip({ ...RIP, ...o });
  };
  /* le Carte base di qualcuno, tolte le cedute e con quelle prese in uno scambio */
  const regolaB = (L, R) => {
    if (!R || !R.c) return L;
    const h = R.h || {},
      mie = L.filter(c => R.c[scB(c.a)] || !h[scB(c.a)]),
      ho = new Set(mie.map(c => scB(c.a)));
    return [
      ...mie,
      ...Object.keys(R.c)
        .filter(k => scM(k) === "cur" && !ho.has(k))
        .map(k => ({ a: k.slice(0, -4), id: R.c[k], s: "", cu: 1, sc: 1 }))
    ];
  };
  const scCarta = (k, i) => {
      const [a, m] = k.split("|");
      return { ...daDono({ a, i: i + "__" + m }), a, k: m, d: 0, sc: 1 };
    },
    regola = (L, R) => {
      if (!R || !R.c) return L;
      const h = R.h || {},
        mie = L.filter(c => R.c[oroK(c)] || !h[oroK(c)]),
        ho = new Set(mie.map(oroK));
      return [
        ...Object.keys(R.c)
          .filter(k => !ho.has(k) && KK.includes(scM(k)))
          .map(k => scCarta(k, R.c[k])),
        ...mie
      ];
    };
  const sigil = () => {
    const h = new Set(mieOro().map(oroK));
    return setts()
      .filter(s => !(CRE.vinti && CRE.vinti[s]))
      .flatMap(s => punti(s)) // non flatMap(punti): il secondo argomento sarebbe il numero di riga, e le puntate non si vedevano mai
      .filter(p => !h.has(oroK(p)));
  };
  // La faccia: il pezzo di foto giusto, scontornato con la sagoma e portato alla luce delle altre. k = altezza del ritaglio in centesimi di larghezza (cqw): il viso ne occupa un terzo, sempre nello stesso punto.
  // Da dove viene la foto: solo l'immagine del canale YouTube ufficiale dell'artista (fonti.json dice quale), o, se lì c'è solo un logo, la copertina ufficiale di un video suo dove c'è solo lui. oro.json: [immagine, lato in pixel, riquadro x,y,lato] = immagine intera (band, loghi, disegni); [] = nessuna fonte certa, resta la goccia; con gli altri numeri = volto scontornato.
  /* chi sul canale ha solo un logo: "v:id:x" = copertina ufficiale di un video suo, dove c'è solo lui, "b:immagine:x" = copertina del canale; x = quale quadrato della foto larga, in percento */
  const fotoL = c => /^([vb]):(.+):(\d+)$/.exec(c[0]);
  const fotoU = (c, n) => {
    const l = fotoL(c);
    return l ? (l[1] === "v" ? `https://i.ytimg.com/vi/${l[2]}/maxresdefault.jpg` : `https://yt3.googleusercontent.com/${l[2]}=w1280`) : `https://yt3.googleusercontent.com/${c[0]}=s${n || c[1]}-c-k-c0x00ffffff-no-rj`;
  };
  const fotoP = c => {
    const l = fotoL(c);
    return l ? `object-fit:cover;object-position:${l[3]}% 50%;` : "";
  };
  const fotoI = (c, n, riga) => {
    const t = c.length === 3 && c[2],
      x = t && (riga ? Math.max(0, Math.min(1 - t[2], (t[0] + t[2] * 0.125 - 0.125) / 0.75)) : t[0]);
    return `<img alt="" loading="lazy" referrerpolicy="no-referrer" src="${fotoU(c, n)}"${t ? ` style="inset:0;width:100%;height:100%;object-fit:cover;${fotoP(c)}transform-origin:0 0;transform:scale(${(1 / t[2]).toFixed(2)}) translate(${(-x * 100).toFixed(1)}%,${-t[1] * 100}%)${t[3] ? `;filter:brightness(${t[3]})` : ""}"` : fotoL(c) ? ` style="${fotoP(c)}"` : ""}>`;
  };
  const ritaglio = (a, k, top, sx, lazy) => {
    const c = CA[a];
    if (!c || c.length < 4 || !EMBED) return "";
    const [, , m, x, y, w, b] = c,
      l = k * 0.95,
      iw = l / w;
    return `<div class="r" style="--m:url(oro/${String(m).padStart(3, "0")}.webp?2);--b:${b};--k:${c[12] || 1};left:${(sx - l / 2).toFixed(1)}cqw;top:${top.toFixed(1)}cqw;width:${l.toFixed(1)}cqw;height:${k.toFixed(1)}cqw"><img alt="" ${lazy ? 'loading="lazy" ' : ""}referrerpolicy="no-referrer" src="${fotoU(c, lazy === 2 && 720)}" style="${fotoP(c)}width:${iw.toFixed(1)}cqw;height:${iw.toFixed(1)}cqw;left:${(-x * iw).toFixed(1)}cqw;top:${(-y * iw).toFixed(1)}cqw" onerror="${lazy === 2 ? "this.remove()" : "this.parentNode.style.display='none'"}"></div>`;
  };
  /* chi non ha un canale suo (pubblica solo dall'etichetta) o è appena arrivato: l'immagine del suo video, come nel resto dell'app. Così nessuna carta resta vuota */
  /* DI QUESTI NON SI VEDEVA IL VOLTO: Melons sul suo canale è coperto dal velo, Fashion Forty aveva un fotogramma senza nessuno. Qui un fotogramma dei loro video ufficiali col volto in chiaro: [video/fotogramma, punto al centro] */
  const VOLTI = {}; // da confermare con Luca prima di metterli: Melons RBNl5gTN8Ds/sd2, Fashion Forty CSNI1rvaZtU/sd3
  const fotoC = a => (EMBED && VOLTI[a] ? `<img alt="" loading="lazy" src="https://i.ytimg.com/vi/${VOLTI[a][0]}.jpg" style="inset:0;width:100%;height:100%;object-fit:cover;object-position:${VOLTI[a][1]};transform:scale(1.36)">` : CA[a] && CA[a].length ? fotoI(CA[a], 640) : EMBED ? figImg(a, DV.concat(VN).filter(v => primo(v) === a)) : "");
  const taglio = (a, W, H, giu, su, lazy) => {
    const c = CA[a];
    if (!c || c.length < 4) return "";
    const [, , , , , , , x0, y0, x1, y1, pi] = c,
      k = pi ? Math.min(185, (giu - 2) / (y1 - y0)) : Math.min(H / (y1 - y0), W / ((x1 - x0) * 0.95), H * 1.5),
      top = pi ? 2 - y0 * k : Math.min(giu - y1 * k, giu * 0.8 - 0.617 * k);
    return ritaglio(a, k, top, 50 + su + k * 0.95 * (0.5 - (0.5 * 0.65 + ((x0 + x1) / 2) * 0.35)), lazy);
  };
  const dataC = s => +s.slice(8) + " " + MESI[+s.slice(5, 7) - 1].slice(0, 3) + " " + s.slice(0, 4);
  /* LE CARTE (Luca, 30 dic 2026: "sempre a forma di carta", "massimo una gocciolina al centro sopra", "non esageriamo con le forme"). Un rettangolo con gli angoli morbidi, uguale per tutte; il tipo lo dice il materiale: oro fuso, vernice rosa colata, acqua, cromo, lacca verde. Bocciate: scudo stile FIFA, felpa, goccia. Immagini in oro/d/, fatte da jerks/oro/famiglia/carta/.
     k = tipo, a = artista, x = {i posto, g gocce, v scritta accanto al tipo, p riga sotto, co coperta, sg aspetta venerdì} */
  /* ogni DROP di genere ha la sua carta (Luca, 30 dic 2026: "la versione per drop punk, la versione per trap drop..."). kDi = la carta di casa di un artista; le altre versioni in kTutte */
  const KN = { gold: "GOLD", punk: "PUNK", lava: "LAVA", trap: "TRAP", cur: "CARTA BASE", sta: "STAGIONE", record: "TOR VERGATA", anno: "BUON 2027" },
    kCasa = a => ({ pk: "punk", az: "lava" })[tipo(a)] || (TRP.a.has(nomeP(a)) ? "trap" : "gold"),
    /* se nel DROP di casa non esce mai (chi sta solo in Drop Lava), la sua carta è quella del DROP dove esce davvero */ kDi = a => {
      const k = kCasa(a),
        c = kTutte().get(a);
      return !c || c[k] ? k : KK.find(k => c[k]);
    };
  const SU7 = new Set(["Raffaello"]); // la foto sale un po', sennò la vernice copre la bocca
  /* GLI ARTISTI DIPINTI (Luca, 1 gen 2027: "devono restare quelli veri, ma disegnati in stile cyberpunk, tutti, uno per uno", poi "fai tutte le carte in questo stile"). La foto ufficiale ridipinta a inchiostro e pennellate, due luci al neon. Immagini in oro/c/ (piccole in oro/c/p/), fatte da jerks/oro/famiglia/dipinte/. disegni.json: artista: [nome del file]; "sta|artista" = la carta della Stagione, dove la figura esce dalla cornice. Chi non c'è resta con la foto */
  const cartaD = a => `<div class="t dis"><img alt="" loading="lazy" src="oro/c/p/${DIS[a][0]}.webp?1" style="left:4.4cqw;top:5cqw;width:91.2cqw;height:96cqw"><i class="pi9"></i></div>`;
  const cartaF = (a, vuota, k) => {
    if (k === "sta" && DIS["sta|" + a] && !vuota) return cartaD("sta|" + a);
    if (DIS[a] && !vuota) return cartaD(a);
    const A = CA[a];
    if (A && A.length > 3 && EMBED) {
      /* la persona riempie sempre lo stesso spazio: testa sotto al bordo, spalle dentro al nome */
      /* il volto sta sempre alla stessa altezza (nel ritaglio è al 45%); si ingrandisce solo se le spalle non arrivano all'orlo */
      const k = Math.min(146, Math.max(120, 44 / Math.max(0.2, A[10] - 0.45))),
        y = Math.max(48, Math.min(56, Math.max(8 + (0.45 - A[8]) * k, 93 - (A[10] - 0.45) * k))),
        t = ritaglio(a, k, A[11] ? Math.min(y - 0.45 * k, 5 - A[8] * k) : y - 0.45 * k, 50, 2);
      return `<div class="t">${vuota ? t.replace(/<img[^>]*>/, "") : t + t.replace(/^<div class="r"/, '<div class="o"').replace(/<img[^>]*>/, "<i></i><i></i>")}</div>`;
    }
    const f = !vuota && fotoC(a);
    return `<div class="r2${f ? "" : " go"}${SU7.has(a) ? " su7" : ""}">${f ? `<div>${f}</div>` : GOC}</div>`;
  };
  /* CON POCA RETE (Luca, 30 dic 2026, "Dona una carta" su 4G: di Plant si vedevano solo le scritte): fondi e cornici sono dieci file in tutto, si scaricano una volta e prima che servano. Finché non ci sono, sotto c'è già la carta disegnata col suo colore (.dc::before) e la sagoma dell'artista */
  /* le Carte base sono verdi dal 1 gen 2027 (Luca: "Le carte basi falle verdi"): numero nuovo solo a loro, così il telefono non tiene quelle gialle e non riscarica le altre */
  /* m/ = la misura piccola, quella di quasi tutte le carte: la grande (1200x1776) pesa 8 MB di memoria l'una e faceva scattare la Home. Alla carta grande pensa la classe .gr, qui sotto */
  const kImg = n => `oro/d/m/${n}.webp?${n.startsWith("cur-") ? 3 : 2}`,
    grande = u => u.replace("oro/d/m/", "oro/d/");
  /* una carta mostrata in grande prende i pezzi grandi; una che non si vede sta ferma */
  const carGr = new ResizeObserver(E =>
      E.forEach(({ target: d, contentRect: r }) => {
        if (r.width * Math.min(devicePixelRatio || 1, 3) < 560) return;
        carGr.unobserve(d);
        d.classList.add("gr");
        d.querySelectorAll('img[src*="oro/d/m/"]').forEach(i => {
          const g = new Image();
          g.onload = () => (i.src = g.src);
          g.src = grande(i.getAttribute("src"));
        });
      })
    ),
    carFu = new IntersectionObserver(E => E.forEach(e => e.target.classList.toggle("fuori", !e.isIntersecting)), { rootMargin: "60px" });
  document.addEventListener(
    "load",
    e => {
      const i = e.target,
        d = i.tagName === "IMG" && i.className === "d" && i.parentElement;
      if (!d || d._car || !d.matches(".dc")) return;
      d._car = 1;
      carGr.observe(d);
      carFu.observe(d);
    },
    true
  );
  let preso = 0;
  const precarte = () => {
    if (preso) return;
    preso = 1;
    for (const k in KN) if (!/^(record|anno)$/.test(k)) for (const p of ["cornice", "fondo"]) new Image().src = grande(kImg(`${k}-${p}`));
    if (zero || cuVinte().length) for (const p of ["fondo", "cornice"]) new Image().src = `oro/d/fus-${p}.webp?2`;
  };
  addEventListener("load", () => setTimeout(() => (navigator.connection || {}).saveData || quiete(precarte), 5000));
  const RITI = "Carta ritirata",
    nomeC = a => (ritirato(a) ? RITI : a);
  /* il nome sta sempre tra le due colate: si misura lettera per lettera (centesimi di quadratone, Archivo 850), non col numero di lettere. Prima MAMBOLOSCO usciva dalla carta */
  const LAR = {};
  "A70B69C70D70E64F59G75H73I31J59K72L58M88N73O75P65Q75R69S64T64U73V68W92X69Y68Z64 16.29'24-30&77!30*38".replace(/(.)(\d\d)/g, (_, c, n) => (LAR[c] = +n));
  const nomeZ = (a, max, w) => {
    const l = [...a.toUpperCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")].reduce((t, c) => t + (LAR[c] || (c > "/" && c < ":" ? 59 : 75)), 0) / 100,
      z = Math.min(max, w / l);
    return z < 0.76 * max ? [Math.min(0.88 * max, z / 0.86), 78] : [z, 92];
  };
  /* LA MOSSA ESCE DALLA CARTA (Luca, 1 gen 2027: "come spunto in generale per la carta", "sempre in base a quello che fa il gioco", "Sì, su tutte"). Dalla cornice esce quello che l'artista fa in Drop the silence: palla = note, scudo, colata, carte... In alto il costo in battiti, in basso l'effetto: gli stessi di giocoregole.js, mai scritti a mano.
     Costo ed effetto solo per chi è tra le 151 carte del gioco, e solo col materiale che ha lì: gli altri hanno uno schizzo che non promette niente, e sotto il titolo del brano. Immagini in oro/m/ (f dietro all'artista, v davanti) e oro/m/p/ piccole, fatte da jerks/oro/famiglia/mosse/ */
  let MOS = new Set();
  const MOF = { gold: "colpo scudo", trap: "colpo raffica scudo hype", punk: "colpo tutti scudo", lava: "colpo scudo colata", cur: "colpo scudo carte cerchi", sta: "colpo scudo colata" },
    /* da dove nasce la luce, in centesimi di carta */
    MOP = { colpo: [76, 62], raffica: [79, 58], tutti: [56, 76], scudo: [82, 56], colata: [72, 78], carte: [56, 76], cerchi: [50, 74], hype: [50, 86], schizzo: [88, 70] },
    MON = { d: "note", s: "scudo", h: "Hype", k: "Colata", w: "Stonato", v: "Scoperto", p: "carte", b: "battiti", x: "vita", r: "vita" },
    MOU = { d: "nota", w: "Stonati", v: "Scoperti", p: "carta", b: "battito" },
    mosF = (k, m) => {
      const [o, , t] = m.e.find(x => x[0] !== "x" && x[0] !== "b") || m.e[0],
        f = o === "d" ? (t ? "raffica" : "colpo") : { da: "tutti", s: "scudo", Ps: "scudo", r: "scudo", k: "colata", ka: "colata", h: "hype", Ph: "hype", p: "carte", Pp: "carte", wa: "cerchi", va: "cerchi" }[o];
      return MOF[k].includes(f) ? f : "colpo";
    },
    /* metà a destra e metà a sinistra, sempre la stessa per lo stesso artista */
    mosS = a => [...a].reduce((t, c) => (t * 31 + c.codePointAt(0)) >>> 0, 7) % 7 < 3,
    mosE = m => {
      let q = 0;
      const h = m.e
        .map(([o, n, t]) => {
          const P = o[0] === "P",
            k = P ? o[1] : o[0],
            tt = o[1] === "a",
            pa = ("wv".includes(k) ? tt : n === 1) ? MOU[k] || MON[k] : MON[k],
            nu = "wv".includes(k) ? (n > 1 ? "" + n : "") : (k === "x" ? "-" : P || "hpbr".includes(k) ? "+" : "") + n + (t ? "×" + t : ""),
            di = P ? " a turno" : tt && !"wv".includes(k) ? " a tutti" : "";
          q += 2 + nu.length * 0.8 + (pa + di).length * 0.56 + (nu ? 0.25 : 0);
          return `<span><i style="background-image:url(gioco/segni/${{ x: "r", d: "canto" }[k] || k}.webp?v=1)"></i>${nu ? `<b>${nu}</b>` : ""}<em>${pa}${di}</em></span>`;
        })
        .join("");
      q += (m.e.length - 1) * 0.6;
      return `<div class="eff7" role="img" aria-label="${window.DRPGR.testo(m)}" style="--e:${Math.min(7.2, 78 / q).toFixed(2)}cqw">${h}</div>`;
    };
  /* BUON 2027, le tre carte segrete (Luca, 1 gen 2027: "una carta speciale che si sblocca", "facciamola come easter egg"): affiancate, le tre strade dietro di loro fanno una città sola. Immagini in oro/anno/, fatte da jerks/buon2027/strumenti/carte.py */
  const ANNF = { ANNA: "anna", Olly: "olly", "22simba": "22simba" },
    annoH = (a, z, st) =>
      `<div class="dc k-anno nv7" style="--z:${z.toFixed(1)}cqw;--s:${st}%;--d:0s"><div class="t"><img class="rcf" alt="" src="oro/anno/fondo-${ANNF[a]}.webp"><img class="rci" alt="" src="oro/anno/${ANNF[a]}.webp"></div><img class="d" alt="" src="oro/anno/cornice.webp"><div class="h"></div><div class="n">${esc(a)}</div><div class="v">BUON</div><img class="ann" alt="2027" src="oro/anno/2027.webp"><div class="l"></div></div>`;
  const mesN = m => (m ? new Date(m + "-15T12:00").toLocaleDateString("it-IT", { month: "long", year: "numeric" }) : "");
  const cartaH = (k, a, x = {}) => {
    if (ritirato(a)) [a, x] = [RITI, { i: x.i }];
    else if (x.p && tolto("", x.p)) x = { ...x, p: "" };
    if (k === "anno") {
      if (ANNF[a]) return annoH(a, ...nomeZ(a, 15.5, 73.5));
      k = "gold";
    }
    if (k === "record") {
      if (a === RITI) k = "gold";
      else
        return `<div class="dc k-record nv7 sp7" style="--pt:12cqw 70cqw;--z:15.5cqw;--s:92%;--d:0s"><div class="t"><img class="rcf" alt="" src="oro/record/fondo.webp"><img class="rci" alt="" src="oro/record/ultimo.webp"></div><img class="d" alt="" src="oro/record/cornice.webp"><div class="h"></div><img class="vv7" alt="" src="oro/record/vernice.webp"><div class="n">${esc(a)}</div><div class="rcn">250.000</div><div class="v">TOR VERGATA&ensp;4 LUGLIO 2026</div><div class="l"></div></div>`;
    }
    const [z, st] = nomeZ(a, 15.5, 73.5);
    const M = x.g && (k === "sta" ? window.DRPGR : MOS.has(k + "|" + a)) ? window.DRPGR.mossa(k + "|" + a) : 0,
      F = M ? mosF(k, M) : x.g && a !== RITI && "schizzo";
    return `<div class="dc k-${k}${x.co ? " co" : ""}${x.sg ? " sg" : ""}${F ? (mosS(a) ? " nv7 sp7" : " nv7") : ""}${M ? " mo7" : ""}"${M && (x.p || x.v) ? ` data-t="${[x.p, x.v && x.v.toLowerCase()].filter(Boolean).join(" · ")}"` : ""} style="${F ? `--pt:${mosS(a) ? 100 - MOP[F][0] : MOP[F][0]}cqw ${MOP[F][1]}cqw;` : ""}--z:${z.toFixed(1)}cqw;--s:${st}%;--d:${-(x.i || 0) * 1.3}s"><img class="f" alt="" fetchpriority="high" loading="lazy" src="${F ? `oro/m/p/${k}-${F}-f.webp?${k === "cur" ? 3 : 2}` : kImg(k + "-fondo")}">${cartaF(a, x.co || x.sg, k)}<img class="d" alt="" fetchpriority="high" loading="lazy" src="${kImg(k + "-cornice")}"><div class="h"></div>${k === "sta" && DIS["sta|" + a] && !x.co && !x.sg ? `<img class="esce9" alt="" loading="lazy" src="oro/c/p/${DIS["sta|" + a][0]}.webp?1"><i class="foil9"></i>` : ""}${F ? `<img class="vv7" alt="" loading="lazy" src="oro/m/p/${k}-${F}-v.webp?${k === "cur" ? 2 : 1}">` : ""}<div class="n">${esc(a)}</div>${k === "sta" && M ? `<div class="sta7">${esc(mesN(window.DRPGR.meseDi(a)))}</div>` : ""}${x.g && a !== RITI ? (x.pz && (GOCC[a] || 1) < POT ? potH(POT) : gocceH(a)) : ""}${M ? mosE(M) + `<div class="cst7" role="img" aria-label="Costa ${M.c} ${M.c === 1 ? "battito" : "battiti"}">${M.c}</div>` : `${x.p ? '<div class="p">' + x.p + '</div>' : ""}<div class="v">${KN[k]}${x.v ? " · " + x.v : ""}</div>`}<div class="l"></div></div>`;
  };
  /* LA CARTA DEI FATTI, solo nella goccia gialla in Home (Luca, 2 gen 2027: "tipo carte curiosity e carte musica"): gialla, con l'artista e il fatto. Immagini fatte dalle verdi con jerks/lancio/giallo.py */
  const curioH = (a, f) => {
    const [z, st] = nomeZ(a, 15.5, 73.5);
    return `<div class="dc k-curio nv7${mosS(a) ? " sp7" : ""}" style="--pt:${mosS(a) ? 12 : 88}cqw 70cqw;--z:${z.toFixed(1)}cqw;--s:${st}%;--d:0s"><img class="f" alt="" src="oro/m/p/curio-f.webp?1">${cartaF(a)}<img class="d" alt="" src="oro/d/m/curio-cornice.webp?1"><div class="h"></div><img class="vv7" alt="" src="oro/m/p/curio-v.webp?1"><div class="n">${esc(a)}</div><div class="p">${esc(f)}</div><div class="v">CURIOSITY</div><div class="l"></div></div>`;
  };
  /* CARTE FUSIONE (Luca, 30 dic 2026: "le classi che si pongono insieme e creano un'altra razza", "bianco, grigio bianco"). I colori delle due carte spariscono: ne nasce una bianca, di perla, coi due in bianco e nero e il filo d'argento che li salda. Vale per ogni coppia: nessuna immagine da rifare */
  /* I DUE INSIEME DAVVERO (Luca, 31 dic 2026: "una foto dove stanno tutte e due insieme"). Fotogrammi e copertine di YouTube, dai canali ufficiali, solo quando il video dichiara loro due e si vedono loro due: chi è chi lo dice il video, mai la faccia. Niente immagini salvate qui.
     "A|B": [video, fotogramma (0 = copertina, 1-3), da sinistra %, dall'alto %, larghezza che si vede %, 1 = verticale e 2 = quadrata, luce se è girato al buio, tavola in oro/imm: loro due dipinti nella città di pioggia (Luca, 1 gen 2027: "fai tutte le carte in questo stile")]. Se il video sparisce tornano i due ritratti */
  const INS = {
    "Olly|Juli": ["Bm49rHaltsE", 1, 0, 27, 100, 1],
    "Latrelle|18K": ["0lLJ4Wi6AIo", 0, 34, 24, 40],
    "Naska|Simone Panetti": ["jY-1vpw9Ju0", 3, 2, 8, 52, 0, 1.6],
    "Angelina Mango|Marco Mengoni": ["xnZZYAie-LE", 0, 0, 0, 100, 2, 1, "due-canto"],
    "LDA|Aka 7even": ["BK6ahmbIBC4", 0, 0, 0, 100, 2, 1, "due-poesie"],
    "Kid Yugi|ANNA": ["61Ogxw9YYTE", 0, 0, 0, 100, 2, 1, "due-push"],
    "Ditonellapiaga|TonyPitony": ["MAED20wWmWs", 0, 0, 0, 100, 2, 1, "due-lady"],
    "Madame|Marracash": ["wqIHZBj-Kf4", 0, 0, 0, 100, 2, 1, "due-volevo"],
    "TonyPitony|Tommy Cash": ["RBfd-V_W3ic", 0, 22, 21, 51],
    "Geolier|Shiva": ["u0qJmsmbTRY", 0, 0, 0, 100, 2, 1, "due-bad"],
    "ANNA|Lazza": ["3Ws0rj8DDic", 0, 23, 0, 58],
    "Ariete|Angelina Mango": ["IX56evUTnaw", 2, 12, 26, 76, 1],
    "Madame|Nerissima Serpe": ["ykW3VQfUDik", 1, 37, 15, 42, 0, 1.4],
    "MamboLosco|Niky Savage": ["e4t-b0EFlpc", 0, 30, 3, 55],
    "22simba|Massimo Pericolo": ["8GhBEeGHS2Y", 3, 14, 0, 58],
    "Welo|Anna Tatangelo": ["nKCoCw5IgrA", 0, 8, 0, 58],
    "Marracash|Guè": ["2N9-46t2gGM", 3, 0, 26, 100, 1],
    "22simba|Sayf": ["MqXZm2WmZ74", 0, 20, 5, 58],
    "Pyrex|Tedua": ["uac7BG_5feE", 0, 20, 0, 58, 0, 1.4],
    "Diss Gacha|22simba": ["c2iIoWrOUNQ", 0, 14, 0, 58],
    "Ugo Borghetti|Ketama126": ["b0KQliwQgEo", 2, 15, 3, 60],
    "Jake La Furia|Tredici Pietro": ["f07Uytz0Fv0", 2, 32, 0, 60, 0, 1.4],
    "Guè|Ernia": ["Qd3KIOUKyUY", 1, 27, 0, 58],
    "Geolier|Angelina Mango": ["uxW4JzEcwew", 1, 4, 18, 90, 1],
    "Rkomi|Irama": ["xDkgCNqXhNc", 0, 24, 10, 56],
    "MamboLosco|Boro Boro": ["A75v16sUVnE", 0, 5, 0, 58]
  };
  /* nell'album basta l'immagine da 640, quella grande la chiede solo la carta aperta (fotoG). I verticali hanno una misura sola */
  const insU = ([v, f, , , , o, , d]) => d ? `oro/imm/${d}.webp?2` : `https://i.ytimg.com/vi/${v}/${o ? "oar" + f : "sd" + (f || "default")}.jpg`,
    insDi = (a, b) => INS[a + "|" + b] || INS[b + "|" + a],
    insH = c => {
      const w = 91 / (c[4] / 100),
        h = w * (c[5] === 2 ? 1 : c[5] ? 16 / 9 : 9 / 16);
      return `<div class="ins${c[7] ? " dis" : ""}"><img alt="" loading="lazy" referrerpolicy="no-referrer" src="${insU(c)}" style="width:${w.toFixed(1)}cqw;height:${h.toFixed(1)}cqw;left:${((-c[2] / 100) * w).toFixed(1)}cqw;top:${((-c[3] / 100) * h).toFixed(1)}cqw${c[6] ? ";--lz:" + c[6] : ""}"></div>`;
    };
  /* YouTube, quando un'immagine non c'è più, ne manda una grigia da 120 */
  const insGiu = e => {
    const n = e.target.parentNode;
    if (!n || !n.classList || !n.classList.contains("ins") || (e.type === "load" && e.target.naturalWidth > 130)) return;
    n.parentNode.classList.remove("ci");
    n.remove();
  };
  document.addEventListener("load", insGiu, true);
  document.addEventListener("error", insGiu, true);
  const FZ = { Juli: "82% 0" }, // foto intera con la persona piccola: da dove si ingrandisce
    fusH = (a, b, t, i = 0, co) => {
      /* basta che esca uno dei due: la carta era di tutti e due insieme */
      if (ritirato(a) || ritirato(b))
        return `<div class="dc k-fus rit" style="--z:12.4cqw;--s:78%;--d:${-i * 1.3}s"><img class="f" alt="" loading="lazy" src="oro/d/m/fus-fondo.webp?2">${cartaF(RITI)}<img class="d" alt="" loading="lazy" src="oro/d/m/fus-cornice.webp?2"><div class="h"></div><div class="n">${RITI}</div><div class="v">FUSIONE</div><div class="l"></div></div>`;
    const m = (x, c) => {
        const A = CA[x] || [];
        /* foto intera: si ferma al filo; testa tagliata in alto: resta attaccata al bordo */
        return `<div class="m ${c}${A.length < 4 ? " ff" : ""}${FZ[x] ? " fz" : ""}" style="--fz:${FZ[x] || 0};--fy:${A[11] ? (A[8] * 100).toFixed(1) + "%" : "88cqw"}">${cartaF(x, co)}</div>`;
      },
      n = (x, c) => {
        const [z, st] = nomeZ(x, 13, 76);
        return `<div class="n ${c}" style="--z:${z.toFixed(1)}cqw;--s:${st}%">${esc(x)}</div>`;
      };
    const F = !co && EMBED && insDi(a, b);
    return `<div class="dc k-fus${co ? " co" : ""}${F ? " ci" : ""}" style="--d:${-i * 1.3}s"><img class="f" alt="" loading="lazy" src="oro/d/m/fus-fondo.webp?2">${m(a, "ma")}${m(b, "mb")}${F ? insH(F) : ""}<img class="d" alt="" loading="lazy" src="oro/d/m/fus-cornice.webp?2"><div class="h"></div>${n(a, "na")}${n(b, "nb")}${co ? "" : gocceF(a, b)}<div class="p">${esc(t)}</div><div class="v">FUSIONE</div><div class="l"></div></div>`;
  };
  /* LE GOCCE (Luca, 31 dic 2026: "è brutto vedere il numero così buttato, pare una gara"): da 1 a 7, quanto è forte l'artista nell'anno. Le conta aggiorna/gocce.py coi dischi FIMI, mai coi numeri di YouTube (le sue regole lo vietano) */
  let GOCC = {};
  const gocceN = n => `<div class="gcc7" role="img" aria-label="${n} ${n > 1 ? "gocce" : "goccia"} su 7" style="--g:${n}"></div>`,
    gocceH = a => gocceN(GOCC[a] || 1),
    /* la Fusione vale quanto i suoi due artisti insieme: la media, arrotondata in su */
    gocceF = (a, b) => gocceN(Math.ceil(((GOCC[a] || 1) + (GOCC[b] || 1)) / 2));
  /* LE POTENZIATE di Trap Ten (Luca, 2 gen 2027: "farla un po' bustata, crea qualche carta in più da 4 gocce"): la stessa carta Trap dell'artista, portata a 4 gocce. Le gocce vere restano quelle dei dischi: per questo qui sono verdi, col segno TEN. Si vincono solo lì, in GI.c hanno un 4 in fondo; per scambi, Gold Top, doppioni e Drop the silence sono la carta Trap di sempre */
  const POT = 4,
    potMie = () => new Set((GI.c || []).filter(x => x[1] === "trap" && x[3] === POT).map(x => x[2])),
    potH = n => gocceN(n).replace("gcc7", "gcc7 pz7") + '<i class="pzs7" aria-hidden="true"><svg viewBox="0 0 24 25"><path d="M12 1.6c3.5 4.9 7.6 9.2 7.6 14a7.6 7.6 0 0 1-15.2 0c0-4.8 4.1-9.1 7.6-14z"/></svg>TEN</i>';
  const oroH = (c, i = 0) =>
    cartaH(kC(c), c.a, { i, g: 1, pz: c.pz, v: c.sc ? "DA UNO SCAMBIO" : c.x ? c.x + " CI CREDONO" : "", p: esc(c.t) });
  const sigH = (c, t) => cartaH(kC(c), c.a, { sg: 1, p: t });
  const chiH = a => cartaH(kDi(a), a, { co: 1 });
  const btnH = (c, i) =>
    `<button type="button" data-oro="${i}" data-oa="${esc(oroK(c))}" aria-label="Carta ${KN[kC(c)]}: ${esc(nomeC(c.a))}">${oroH(c, i)}</button>`;
  /* una scheda alla volta (31 dic 2026): tutte insieme erano 10.000 pezzi e 1.900 immagini, troppo per un telefono. Le altre si disegnano quando le tocchi */
  let gdFatte = null,
    ceI = null; // il cerca dell'album: le carte possedute, con le parole da cercare
  /* i capitoli di vernice: la loro tela arriva la prima volta che si apre l'album, quando i tasti DROP hanno già la loro */
  let lgtF = 0;
  const lgt = () => {
    if (lgtF) return;
    lgtF = 1;
    if (!window.DRPT) return void setTimeout(() => ((lgtF = 0), lgt()), 700);
    const s = document.createElement("script");
    s.src = con("linguette.js");
    document.head.append(s);
  };
  const gdDisegna = t => {
    gdFatte.add(t);
    lgt();
    $("alb").hidden = /^(le|re|an)$/.test(t);
    if (t === "le") drawLeg();
    else if (t === "re") $("gdl").innerHTML = `<button type="button" class="rcb" aria-label="${ritirato("Ultimo") ? RITI : "Carta Tor Vergata: Ultimo"}">${oroH(recC())}</button>`;
    else if (t === "an") drawAnn();
    else albJs().then(A => A.apri(t), () => {});
  };
  /* le tre vicine, nell'ordine della cartolina. Il posto di chi manca porta alle sue gocce, e c'è solo finché si può ancora vincere */
  const drawAnn = () => {
    const M = annMie(),
      si = window.auguri && auguri.ora(ritirato);
    $("gdl").innerHTML = `<div class="anr">${Object.keys(ANNF)
      .filter(a => M.includes(a) || si)
      .map(a => (M.includes(a) ? `<button type="button" data-ann="${a}" aria-label="Carta Buon 2027: ${nomeC(a)}">${oroH(annC(a))}</button>` : `<button type="button" class="anv" data-anv="${a}" aria-label="Ti manca ${a}: apri il suo DROP">${GOC}<b>${a}</b></button>`))
      .join("")}</div>`;
  };
  const drawGold = () => {
    const t = $("gdp2").dataset.t;
    gdFatte = new Set();
    ceI = null;
    if (!/^([lr]e|an)$/.test($("gdp2").dataset.t)) $("gdl").innerHTML = "";
    legTasto();
    $("gdrb").hidden = !recHo();
    if (!recHo() && $("gdp2").dataset.t === "re") gdTab("oro");
    $("gdan").hidden = !annMie().length;
    if ($("gdan").hidden && $("gdp2").dataset.t === "an") gdTab("oro");
    $("alpr").hidden = !zero;
    $("alpr").textContent = albEs ? "Torna al mio" : "Vedi da utente";
    gdDisegna($("gdp2").dataset.t);
  };
  /* L'ALBUM (Luca, 31 dic 2026: "stile Pokémon TCG", "deve essere bello l'idea di collezionare", "deve avere le carte che mancano"). Qui si dice solo che carte ci sono e quali mancano; le pagine da sfogliare le fa album.js.
     Il posto di ogni artista è fisso: lo dà album.json, dove i nomi nuovi si aggiungono in fondo (aggiorna/comune.py). Se l'ordine seguisse i mi piace, le carte cambierebbero pagina ogni giorno.
     CAPITOLI = [tasto, nome, materiale]. Un artista sta in tutti i capitoli dei DROP dove esce; i posti delle versioni in più sono in fondo ad album.json ("Geolier|lava"), così nessuna carta già al suo posto si è spostata */
  const CAPITOLI = [
    ["cu", "Carte base", "cur"],
    ["oro", "Gold", "gold"],
    ["trap", "Trap", "trap"],
    ["punk", "Punk", "punk"],
    ["lava", "Lava", "lava"],
    ["fu", "Fusioni", "fus"]
  ];
  let ALN = new Map(),
    /* solo per Luca, che ha tutte le carte: l'album come lo vede uno che ha appena iniziato, con carte d'esempio */ albEs = false,
    albPiu = new Set();
  const alnP = dati("album").then(
    L => {
      ALN = new Map(
        L.map((n, i) => {
          const [a, k] = n.split("|");
          return [nomeP(a) + (k ? "|" + k : ""), i];
        })
      );
    },
    () => {}
  );
  const albPosto = x => {
      const [a, k] = x.split("|");
      return ALN.get(nomeP(a) + "|" + k) ?? ALN.get(nomeP(a)) ?? 1e6;
    },
    albOrd = (a, b) => albPosto(a) - albPosto(b) || (a < b ? -1 : 1),
    albHa = (a, i) => !albEs || albPiu.has(a) || (i < 9 ? i !== 4 : [...a].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 997, 7) % 3 === 0);
  /* gli stessi conti servono a più capitoli di fila: si fanno una volta per giro */
  let albF = {};
  const albFonti = cu => {
    const k = cu ? "cu" : "oro";
    if (albF[k]) return albF[k];
    setTimeout(() => (albF = {}));
    const L = cu ? cuVinte() : mieOro();
    return (albF[k] = {
      L,
      M: new Map(L.map((c, i) => [cu ? c.a : oroK(c), i])),
      P: new Map(cu ? cuPosti() : postiK().map(([a, v, k]) => [a + "|" + k, v])),
      S: new Set(cu ? [] : sigil().map(oroK))
    });
  };
  /* i posti di un capitolo: {a, h carta vinta (html del tasto), s già puntata, v il pezzo da cui prenderla} */
  /* quante copie (Luca, 2 gen 2027: "un numerino... secondo quanti doppioni hai"): in alto a destra, due carte una dietro l'altra. Il numero grande in basso resta quello delle gocce */
  const dpSegno = n => (n > 1 ? `<i class="adp" role="img" aria-label="Ne hai ${n}"><b>${n}</b></i>` : "");
  const albPosti = (t, soli) => {
    if (t === "fu") {
      /* le Fusioni le disegna fusAlbum: una casella per ogni suo pezzo */
      const d = document.createElement("template");
      d.innerHTML = fusAlbum();
      return [...d.content.children].map(e => ({ a: "", h: e.outerHTML, no: !e.matches("[data-fuv]") }));
    }
    const cu = t === "cu",
      k = (CAPITOLI.find(c => c[0] === t) || [])[2],
      { L, M, P, S } = albFonti(cu);
    return [...new Set([...M.keys(), ...S, ...P.keys()])]
      .filter(x => x && (cu || x.endsWith("|" + k)))
      .sort(albOrd)
      .map((x, i) => {
        const j = M.get(x),
          ha = j !== undefined && albHa(x, i);
        return { a: x.split("|")[0], c: ha ? L[j] : null, h: ha ? (soli ? "1" : cu ? cuBtn(L[j], j) : btnH(L[j], j)) : "", n: ha && !cu ? dpSegno(copie(L[j])) : "", s: S.has(x), v: P.get(x) };
      });
  };
  let albP = null;
  const albJs = () =>
    (albP =
      albP ||
      Promise.all([
        alnP,
        new Promise((si, no) => {
          window.DRPALBD = {
            capitoli: () => CAPITOLI,
            posti: albPosti,
            sagoma: a => cartaF(a, true),
            coperta: (k, a) => cartaH(k, a, { co: 1 }),
            aperta: c => (c.cu ? cuH(c) : oroH(c)),
            goccia: GOC,
            soglia: a => GDREG[tipo(a)][0],
            capo: () => zero,
            /* chi prende le carte con un tocco se le cerca: niente scorciatoia */ cerca: () => presto,
            esempio: () => albEs,
            /* Luca prova l'arrivo di una carta che nell'esempio manca */
            vinci: (a, k) => {
              const c = (k === "cur" ? cuVinte() : mieOro()).find(c => c.a === a && (c.cu || kC(c) === k));
              if (c) oroApri([c], 0, true);
            },
            /* apre il DROP su quell'artista: droppare resta un gesto che si fa lì */
            prendi: (a, k) => {
              const C = k === "cur" ? CZ.filter(v => nomiC(v).includes(a)).map(v => v[0]) : [];
              if (C.length) return czSuona(C);
              /* si apre il DROP giusto: è quello che decide la carta */
              const T = DV.filter(v => (inAlbum(v) || v[19]) && primo(v) === a && !NODROP.test(v[2])).sort((a, b) => !!b[16] - !!a[16] || piu(a, b)),
                Q = T.filter(v => kSale(v, a, k));
              suona((Q.length ? Q : T).slice(0, 3).map(v => v[0]), Q.length ? { gold: "#drop", trap: "#trap", punk: "#punk", lava: "#indietano" }[k] : "");
            }
          };
          const s = document.createElement("script");
          s.src = con("album.js");
          s.onload = si;
          s.onerror = () => {
            albP = null;
            s.remove();
            no(Error("album.js"));
          };
          document.body.append(s);
        })
      ]).then(() => window.DRPALB));
  /* l'album chiuso con le carte che spuntano: k materiale della copertina, U carte. Nel Diary e nel profilo degli altri */
  const albLibro = (k, U) =>
    `<span class="alib" aria-hidden="true"><span class="aven">${U.map(c => `<span>${c.b ? fusH(c.a, c.b, c.t) : c.cu ? cuH(c) : oroH(c)}</span>`).join("")}</span><span class="acop"><i class="abor" style="background-image:url(oro/d/bordo-${k}-3.webp?1)"></i><img alt="" src="oro/d/bordo-${k}-4.webp?1"></span></span>`;
  /* nel Diary sta in alto, subito sotto al nome (Luca, 31 dic 2026: "una delle cose più importanti... è la cosa che ti distingue"): la copertina del capitolo più avanti, e la pagina a cui manca meno */
  const drawAlbC = () => {
    const es = albEs;
    albEs = false; // la copertina dice sempre la verità, anche se Luca sta guardando l'esempio
    const C = CAPITOLI.map(c => {
        const P = c[0] === "fu" ? fusPosti() : albPosti(c[0]);
        let m = null;
        for (let i = 0; i + 9 <= P.length; i += 9) {
          const n = P.slice(i, i + 9).filter(p => !p.h).length;
          if (n && n < 5 && (!m || n < m[0])) m = [n, i / 9 + 1];
        }
        return { c, P, H: P.filter(p => p.c), m };
      }),
      V = [...C].sort((a, b) => b.H.length - a.H.length)[0],
      q = C.filter(x => x.m).sort((a, b) => a.m[0] - b.m[0])[0],
      U = C.flatMap(x => x.H.slice(0, 3)).slice(0, 3);
    albEs = es;
    const o = q || V;
    $("albc").dataset.t = o.c[0];
    $("albc").className = "k-" + o.c[2];
    $("albc").innerHTML = `${albLibro(o.c[2], U.map(p => p.c))}<span class="atx"><strong>Il mio album</strong><small>${q ? `${q.c[1]}, pagina ${q.m[1]}: ${q.m[0] > 1 ? "ne mancano " + q.m[0] : "ne manca una"}.` : ""}</small><span class="btn">Sfoglia</span></span>`;
  };
  /* l'album degli altri: la copertina, e sotto le loro carte */
  const drawAlbP = () => {
    const L = [...pubO, ...pubC],
      n = {};
    L.forEach(c => {
      const k = c.cu ? "cur" : kC(c);
      n[k] = (n[k] || 0) + 1;
    });
    const k = Object.keys(n).sort((a, b) => n[b] - n[a])[0];
    $("palb").hidden = !k;
    if (!k) return;
    $("palb").className = "k-" + k;
    $("palb").innerHTML = `${albLibro(k, L.slice(0, 3))}<span class="atx"><strong>Il suo album</strong></span>`;
  };
  $("albc").addEventListener("click", () => gdTab($("albc").dataset.t || "cu"));
  $("alpr").addEventListener("click", () => {
    albEs = !albEs;
    albPiu.clear();
    drawGold();
  });
/* CARTE CURIOSITY (Luca, 29 dic 2026): gialle come Droppina, solo da collezione. c = {a artista, id clip o pezzo droppato} */
  /* sotto al nome c'è il fatto: il titolo della clip che hai droppato. Se manca, il suo pezzo più amato */
  const cuH = (c, i) => {
    const v = DV.filter(v => primo(v) === c.a).sort(piu)[0],
      f = CUT.get(c.id);
    return cartaH("cur", c.a, { i, g: 1, p: esc(f ? f[1] : v ? v[1] : "") });
  };
  /* i posti dell'album Curiosity: chi ha almeno una clip, chi ne ha di più per primo. Prima erano quelli delle Gold, e Arisa non c'era */
  const cuPosti = () => {
    const n = new Map(),
      p = new Map();
    CZ.forEach(v =>
      nomiC(v).forEach(a => {
        n.set(a, (n.get(a) || 0) + 1);
        p.has(a) || p.set(a, v);
      })
    );
    /* chi serve alle prime Fusioni e non ha ancora clip: la sua carta base si prende droppando un suo pezzo */
    if (n.size)
      fusLuca.flat().forEach(a => {
        const v = !n.has(a) && DV.filter(v => primo(v) === a).sort(piu)[0];
        if (v) n.set(a, 0), p.set(a, v);
      });
    return [...n].sort((x, y) => y[1] - x[1]).map(x => [x[0], p.get(x[0])]);
  };
  /* CARTA BASE (Luca, 31 dic 2026: "nel momento in cui tu droppi, ottieni la carta Curiosity base... scriviamo carta base"). Droppi una clip in DROP CURIOSITY e la carta di quell'artista è subito tua: niente puntate, niente venerdì, niente limite. Vale anche per i drop fatti prima della regola e per le vecchie puntate "+". La prima clip che te l'ha data resta la sua */
  const cuVinte = vere => (zero ? cuPrese(vere) : regolaB(cuPrese(vere), REG));
  const cuPrese = vere => {
    const o = new Map(),
      T = CTEN("?");
    dr.forEach(x => {
      if (typeof x !== "string" || (x[10] !== ":" && x[10] !== "+")) return;
      const id = x.slice(11),
        c = CUT.get(id),
        v = !c && (byId(id) || TUTTI.get(id));
      (c ? nomiC(c) : v ? [primo(v)].filter(a => x[10] === "+" || (CZ.length && fusLuca.some(p => p.includes(a)) && !CZ.some(z => nomiC(z).includes(a)))) : []).forEach(
        a => a && !T[a] && !o.has(a) && o.set(a, { a, id, s: x.slice(0, 10), cu: 1 })
      );
    });
    Object.entries(T).reverse().forEach(([a, [id, , , , , s]]) => o.set(a, { a, id, s, cu: 1 }));
    gioVinte().forEach(c => c.cu && !o.has(c.a) && o.set(c.a, c));
    if (zero && !vere) cuPosti().forEach(([a, v]) => o.has(a) || o.set(a, { a, id: v[0], s: "", cu: 1 }));
    return [...o.values()];
  };
  const cuBtn = (c, i) => `<button type="button" data-cuo="${i}" data-oa="c:${esc(c.a)}" aria-label="Carta base: ${esc(nomeC(c.a))}">${cuH(c)}</button>`;
  /* la fila nel Diary: solo le carte che hai. Quelle che mancano stanno nell'album */
  const cuAlbum = max =>
    cuVinte()
      .slice(0, max || 999)
      .map(cuBtn)
      .join("");
  /* FUSIONI (Luca, 29 e 30 dic 2026): "quando all'interno di uno stesso video trovi entrambi i personaggi... puoi creare una fusione", solo se hai già le loro carte base. Dal 1 gen 2027 si fanno SOLO col tasto in Top 50 (Luca: "le fusioni le puoi attivare soltanto in top 50"): il drop non le dà e nell'album il tasto non c'è. Si salvano in dr: "AAAA-MM-GG&id|artista|artista|titolo". Il titolo resta scritto lì, così la carta non cambia quando il pezzo scade. Fuori dai verdetti e da Gold Top. */
  const fusK = (a, b) => [a, b].sort().join("|"),
    /* solo artisti italiani (Luca, 1 gen 2027: "solo artisti italiani, mi raccomando"). Chi una di queste l'aveva già fatta la tiene: le carte non scadono mai */
    FUNO = new Set(["Tommy Cash", "Dystinct"]),
    /* video che hanno il tasto anche fuori dalla Top 50: The Lady Is a Tramp, la serata delle cover di Sanremo 2026 */
    FUOLTRE = new Set(["MAED20wWmWs", "VWfy5bNvYiE"]),
    fusNomi = v => {
      const L = v[10] === "Curiosity" ? [...nomiC(v)] : nomiV(v),
        t = v[1].match(v[10] === "Curiosity" ? /\bcon ([^«»"]+)$/ : /\bfeat\. (.+)$/);
      return [...new Set([...L, ...(t ? nomiS(t[1]) : [])])].filter(a => CA[a] && !ritirato(a) && !FUNO.has(a));
    },
    fusTit = v => (v[10] === "Curiosity" ? v[1].replace(/,? con [^«»"]+$/, "") : v[1].replace(/,? feat\. .+$|, (Sanremo Cover Night|Live in Rome)$/, "")).replace(/[«»"|]/g, "").trim(),
    fusVid = i => byId(i) || TUTTI.get(i) || CUT.get(i),
    /* le prime tre coppie le ha scelte Luca ("olly e july, latrelle e 18k, naska e panetti"): stanno davanti, coi nomi in quest'ordine. Latrelle e 18K entrano anche se non hanno ancora clip */
    fusLuca = [
      ["Olly", "Juli"],
      ["Latrelle", "18K"],
      ["Naska", "Simone Panetti"]
    ],
    fusOrd = c => {
      const i = fusLuca.findIndex(p => fusK(...p) === fusK(c.a, c.b));
      return i < 0 ? c : { ...c, a: fusLuca[i][0], b: fusLuca[i][1], l: fusLuca.length - i };
    },
    coppie = N => N.flatMap((a, i) => N.slice(i + 1).map(b => [a, b]));
  const fusMie = () => {
    const L = fusFatte();
    if (zero || !REG || !REG.c) return L;
    const mie = L.filter(c => !ceduta(scF(c.a, c.b))),
      ho = new Set(mie.map(c => scF(c.a, c.b)));
    return [
      ...Object.keys(REG.c)
        .filter(k => scM(k) === "fus" && !ho.has(k))
        .map(k => {
          const [a, b] = k.slice(0, -4).split(" × "),
            v = fusVid(REG.c[k]);
          return fusOrd({ a, b, t: v ? fusTit(v) : "", id: REG.c[k], sc: 1 });
        }),
      ...mie
    ];
  };
  const fusFatte = () => {
    const o = new Map();
    dr.filter(x => typeof x === "string" && x[10] === "&")
      .reverse()
      .forEach(x => {
        const [id, a, b, t] = x.slice(11).split("|");
        if (a && b && !o.has(fusK(a, b))) o.set(fusK(a, b), { a, b, t: t || "", id });
      });
    return [...o.values()].reverse();
  };
  /* tutte le coppie da raccogliere: prima quelle a cui manca meno */
  const fusTutte = () => {
    const fatte = new Set(fusMie().map(c => fusK(c.a, c.b))),
      H = new Set(cuVinte().map(c => c.a)),
      A = new Set([...cuPosti().map(x => x[0]), ...fusLuca.flat(), ...H]),
      ho = a => H.has(a) || (zero && A.has(a)),
      o = new Map();
    [...DV.filter(v => v[10] !== "Curiosity").sort(piu), ...CZ].forEach(v =>
      coppie(fusNomi(v).filter(a => A.has(a))).forEach(([a, b]) => {
        const k = fusK(a, b);
        if (!fatte.has(k) && !o.has(k)) o.set(k, { a, b, t: fusTit(v), id: v[0] });
      })
    );
    return [...o.values()]
      .map(fusOrd)
      .map(c => ({ ...c, no: [c.a, c.b].filter(a => !ho(a)) }))
      .sort((x, y) => (y.l || 0) - (x.l || 0) || x.no.length - y.no.length);
  };
  /* IL TASTO FUSIONE NELLA TOP 50 (Luca, 1 gen 2027: "deve apparire nello stesso istante in cui tu possiedi le comuni delle due carte"; "soltanto se hai entrambe le carte"). Se ne manca una il tasto non c'è. Solo nei pezzi delle Top 50, nella fila e sotto al video aperto. Non serve aver droppato il pezzo. Le due carte base restano. st: "ok" si fonde, "si" è già tua. In tre o più si propone una coppia alla volta */
  const fusQui = v => {
    if (!CZ.length) return null;
    const H = new Set(cuVinte().map(c => c.a)),
      M = new Map(fusMie().map(c => [fusK(c.a, c.b), c])),
      P = coppie(fusNomi(v).filter(a => H.has(a)))
        /* ceduta in uno scambio: torna solo con un altro scambio, sennò le carte sarebbero infinite */
        .filter(([a, b]) => zero || !ceduta(scF(a, b)))
        .map(([a, b]) => {
          const m = M.get(fusK(a, b));
          return m && !zero ? { ...fusOrd(m), st: "si" } : { ...fusOrd({ a, b, t: fusTit(v), id: v[0] }), mia: !!m, st: "ok" };
        });
    return P.find(c => c.st === "ok") || P[0] || null;
  };
  const FUC = { gold: "#ffb81f", trap: "#c9d0dc", punk: "#ff4f9a", lava: "#35b6f7" },
    fusFaccia = a => {
      const A = CA[a] || [];
      return `<i style="--c:${FUC[kDi(a)] || FUC.gold}">${A.length > 3 && EMBED ? ritaglio(a, 205, -43, 50, 1) : fotoC(a)}</i>`;
    },
    /* grande = sotto al video aperto (Luca, 1 gen 2027: "bello in vista, deve essere una cosa figa che tu sblocchi"): le due carte base vere ai lati del bianco. Già fusa: la carta nuova */
    fusTasto = (v, nato, grande) => {
      const c = fusQui(v);
      if (!c) return "";
      const ok = c.st === "ok";
      if (ok) fusJs(), fusIm(c);
      if (grande)
        return `<button type="button" class="fug ${c.st}${nato && ok ? " aspetta" : ""}" data-ftp="${v[0]}" aria-label="${ok ? "Fondi" : "È tua la Fusione di"} ${esc(c.a)} e ${esc(c.b)}">${ok ? `<canvas aria-hidden="true"></canvas><span class="x a">${cartaH("cur", c.a)}</span><b><span>Fusione</span></b><span class="x b">${cartaH("cur", c.b)}</span>` : `<span class="x">${fusH(c.a, c.b, c.t)}</span><b>È tua</b>`}</button>`;
      return `<button type="button" class="fub ${c.st}${nato ? " nato" : ""}" data-ftp="${v[0]}" aria-label="${ok ? "Fondi" : "È tua la Fusione di"} ${esc(c.a)} e ${esc(c.b)}"><span>${fusFaccia(c.a)}${fusFaccia(c.b)}</span>${ok ? "Fusione" : "Tua"}</button>`;
    };
  /* le carte sono cambiate: si ridisegna solo il tasto che cambia. fusN = i pezzi che il tasto ce l'hanno già: quello che si sblocca adesso sboccia */
  let fusN = null,
    fusTT = 0;
  const fusTop = () => {
      const N = new Set();
      let alta = false;
      document.querySelectorAll("[data-fut]").forEach(e => {
        const id = e.dataset.fut,
          v = fusVid(id),
          g = e.id === "mfut",
          h = v ? fusTasto(v, 0, g) : "";
        if (h) N.add(id);
        if (e.fh === h) return;
        alta = alta || !e.firstChild !== !h;
        e.fh = h;
        /* sotto al video l'entrata si vede a ogni apertura */
        e.innerHTML = h && (g || (fusN && !fusN.has(id))) ? fusTasto(v, 1, g) : h;
        if (g && h) {
          const t = e.firstChild;
          fotoG(e);
          fusVivo();
          setTimeout(() => fusNasce(t), matchMedia("(prefers-reduced-motion:reduce)").matches ? 0 : 1500);
        }
      });
      if (CZ.length && Object.keys(CA).length) fusN = N;
      if (alta && window.DRPQ) window.DRPQ.rifai();
    },
    /* la vernice del tasto grande: appena c'è fusione.js. Finché non c'è, o senza scheda grafica, resta il bianco perla del css */
    fusVivo = () => {
      const t = $("mfut").firstChild,
        c = t && t.querySelector("canvas"),
        v = c && window.DRPF && !c.dataset.va && fusVid($("mfut").dataset.fut),
        q = v && fusQui(v);
      if (!q) return;
      c.dataset.va = 1;
      DRPF.tasto(c, {
        a: kDi(q.a),
        b: kDi(q.b),
        testo: t.querySelector("b span").offsetWidth / 2,
        /* pronta: tutto parte insieme. Se ci ha messo troppo il tasto è già lì, e non rinasce */
        nato: () => t.classList.add("viva") || fusNasce(t)
      }).then(x => (x ? (window.fusTastoProva = x) : fusNasce(t)));
    },
    fusNasce = t => t.classList.contains("aspetta") && (t.classList.replace("aspetta", "nato"), true),
    fusTra = () => {
      clearTimeout(fusTT);
      fusTT = setTimeout(fusTop, 0);
    };
  document.addEventListener("animationend", e => e.animationName === "fubn" && e.target.classList.remove("nato"));
  /* le stesse caselle di fusAlbum, nello stesso ordine, senza toccare fusL e fusM: servono alla copertina mentre l'album è aperto */
  const fusPosti = () => {
    const T = fusTutte(),
      ha = c => ({ h: "1", c });
    return zero ? [...T, ...fusMie()].map(ha) : [...fusMie().map(ha), ...T.map(() => ({}))];
  };
  let fusL = [],
    fusM = [];
  const fusManca = c => (c.no.length > 1 ? "Ti servono le loro Carte base" : c.no.length ? `Ti manca la Carta base di ${c.no[0]}` : "Si fonde in Top 50");
  const fusAlbum = max => {
    /* Luca le ha già tutte (31 dic 2026: "tutte le carte fusione le devo avere io all'interno del mio roster") e tenendola premuta rivede la scena, come tutti. Con "Vedi da utente" ne ha solo qualcuna, d'esempio */
    fusM = fusMie();
    fusL = fusTutte();
    if (zero) {
      const T = [...fusL, ...fusM],
        ho = (c, i) => !albEs || (i < 6 && i !== 1 && i !== 4);
      fusM = T.filter(ho);
      fusL = T.filter((c, i) => !ho(c, i)).map((c, i) => ({ ...c, no: i % 2 ? [c.b] : [] }));
    }
    return (
      fusM
        .slice(0, max || 999)
        .map((c, i) => `<button type="button" data-fuv="${i}" aria-label="Fusione: ${ritirato(c.a) || ritirato(c.b) ? RITI : esc(c.a) + " e " + esc(c.b)}">${fusH(c.a, c.b, c.t, i)}</button>`)
        .join("") +
      fusL
        .map((c, i) => [c, i])
        .slice(0, max ? Math.max(0, 8 - fusM.length) : 999)
        /* un tocco: se ha le due carte apre il pezzo, e in Top 50 lì c'è il tasto. Sennò la carta in grande dice cosa manca */
        .map(
          ([c, i]) =>
            `<button type="button" ${c.no.length || !byId(c.id) ? `data-fum="${i}"` : `data-id="${c.id}"`} aria-label="${esc(c.a)} e ${esc(c.b)}: ${esc(fusManca(c))}">${fusH(c.a, c.b, fusManca(c), 0, 1)}</button>`
        )
        .join("")
    );
  };
  /* le carte sono cambiate mentre l'album è aperto su quel capitolo */
  const albRifa = t => $("gdp2").classList.contains("on") && $("gdp2").dataset.t === t && window.DRPALB && DRPALB.rifa();
  const drawFus = () => {
    document.body.classList.toggle("fusi", zero);
    $("orf").innerHTML = fusAlbum(12);
    /* la scena si scarica solo se c'è qualcosa da vedere */
    if (zero || fusM.length) fusJs();
    albRifa("fu");
    fusTop();
  };
  /* la scena: le due Curiosity si scontrano, i materiali si incastrano, il metallo cola in mezzo e li salda. nuova = 0 mostra solo la carta */
  let fusT = 0,
    fusDa = null,
    fusG = null,
    fusDopo = null, // il video da riprendere dopo la scena
    fusOra = null, // la carta aperta: tenuta premuta rifà la scena
    fusCP = 0, // ogni apertura ha il suo numero: quella nuova ferma gli avvii rimasti indietro
    fusVo = false; // fusa dalla Top 50: chiudendo, la carta vola nel Diary
  /* L'IMMERSIVA (fusimm.js): il mondo del pezzo. Le sue immagini si chiedono quando il tasto compare o quando si tiene premuta la carta */
  const fusImP = [],
    fusImM = new Map(),
    /* chi non ha una foto insieme: i due ritratti della carta, uniti come sulla carta, in un quadro largo quanto lei. I posti si leggono dalla carta vera, disegnata fuori dallo schermo */
    fusDue = async c => {
      const L = 1400,
        k = L / 350,
        d = document.createElement("div"),
        q = () => {
          const t = document.createElement("canvas");
          t.width = t.height = L;
          return [t, t.getContext("2d")];
        },
        foto = (u, x) =>
          new Promise((ok, no) => {
            const i = new Image();
            if (x) {
              i.crossOrigin = "anonymous";
              i.referrerPolicy = "no-referrer";
            }
            i.onload = () => ok(i);
            i.onerror = no;
            i.src = u;
          });
      d.style.cssText = "position:fixed;left:-999px;top:0;width:350px;visibility:hidden;pointer-events:none";
      d.innerHTML = fusH(c.a, c.b, c.t);
      document.body.append(d);
      const P = [...d.querySelectorAll(".m")].map(m => {
        const o = m.getBoundingClientRect(),
          im = m.querySelector(".r img, .r2 img"),
          r = e => ((e = e.getBoundingClientRect()), [(e.left - o.left) * k, (e.top - o.top) * k, e.width * k, e.height * k]),
          R = im && im.closest(".r");
        return im && { u: im.src.replace(/=s\d+/, "=s1600"), i: r(im), p: getComputedStyle(im).objectPosition.split(" ").map(parseFloat), r: r(R || im), m: R && R.style.getPropertyValue("--m").replace(/^\s*url\(["']?|["']?\)\s*$|\\/g, "") /* Safari ci mette delle barre */, v: m.classList.contains("ff") ? (m.classList.contains("ma") ? 1 : 2) : 0 };
      });
      d.remove();
      if (!P[0] || !P[1]) throw Error("ritratti");
      const [t, g] = q(),
        l = g.createLinearGradient(0, 0, L, L);
      l.addColorStop(0, "#6a707c");
      l.addColorStop(0.5, "#b9bfca");
      l.addColorStop(1, "#7d8390");
      g.fillStyle = l;
      g.fillRect(0, 0, L, L);
      for (const e of P) {
        const [im, ma] = await Promise.all([foto(e.u, 1), e.m && foto(e.m)]),
          [b, h] = q(),
          [x, y, w, a] = e.i,
          s = Math.max(w / im.naturalWidth, a / im.naturalHeight),
          W = im.naturalWidth * s,
          H = im.naturalHeight * s;
        h.save();
        h.beginPath();
        h.rect(...e.r);
        h.clip();
        h.drawImage(im, x + ((w - W) * e.p[0]) / 100, y + ((a - H) * e.p[1]) / 100, W, H);
        h.restore();
        h.globalCompositeOperation = "destination-in";
        if (ma) h.drawImage(ma, ...e.r);
        if (e.v) {
          const z = h.createLinearGradient(e.v === 1 ? 0 : L, 0, e.v === 1 ? L : 0, 0);
          z.addColorStop(0.42, "#000");
          z.addColorStop(0.62, "transparent");
          h.fillStyle = z;
          h.fillRect(0, 0, L, L);
        }
        g.drawImage(b, 0, 0);
      }
      return t;
    },
    fusIm = c => {
      if (!EMBED || ritirato(c.a) || ritirato(c.b)) return null;
      const F = insDi(c.a, c.b);
      if (!window.DRPIM) return fusImP.push(c), null;
      const id = [c.a, c.b].sort().join("|");
      if (!DRPIM.ha(id)) return null;
      if (!fusImM.has(id))
        fusImM.set(
          id,
          /* la stessa foto della carta, nella misura più grande */
          DRPIM.prepara(id, F ? insU(F).replace(/\/sd(default)?(\d?)/, (_, d, n) => "/maxres" + (d || n)) : fusDue(c)).then(
            p => ({ id, pezzi: p }),
            () => (fusImM.delete(id), null)
          )
        );
      return fusImM.get(id);
    };
  const fusJs = () => {
    if (window.DRPF !== undefined) return;
    window.DRPF = null;
    /* dopo tasti.js, da cui prende la vernice */
    const s = document.createElement("script");
    s.src = con("fusione.js");
    s.onload = fusVivo;
    const m = document.createElement("script");
    m.src = con("fusimm.js");
    m.onload = () => fusImP.splice(0).forEach(fusIm);
    document.body.appendChild(m);
    const su = n => (window.DRPT ? document.body.appendChild(s) : n && setTimeout(su, 500, n - 1));
    su(20);
  };
  const fusVia = (vola, caduta) => {
      const o = $("fus");
      if (o.hidden) return;
      clearTimeout(fusT);
      fusCP++;
      const ic = vola && fusVo && document.querySelector('nav.tab a[href="#diary"] svg'),
        n = ic && o.querySelector(".ca"),
        a = n && n.getBoundingClientRect(),
        b = ic && ic.getBoundingClientRect();
      fusVo = false;
      if (b && b.width && a.width && !matchMedia("(prefers-reduced-motion:reduce)").matches) {
        o.className = "qui esce";
        n.animate(
          [
            { translate: "0 0", scale: 1, easing: "cubic-bezier(.4,0,.7,.4)" },
            { translate: "0 -16px", scale: 0.92, offset: 0.25, easing: "cubic-bezier(.5,0,.9,.6)" },
            { translate: `${b.left + b.width / 2 - a.left - a.width / 2}px ${b.top + b.height / 2 - a.top - a.height / 2}px`, scale: 0.05 }
          ],
          { duration: 680, fill: "forwards" }
        );
        fusT = setTimeout(() => {
          fusVia(0, 1);
          spruzza(ic, "#fff");
        }, 680);
        return;
      }
      if (fusG) fusG.via();
      fusG = null;
      o.hidden = true;
      o.innerHTML = "";
      if (fusDa && fusDa.isConnected) fusDa.focus({ preventScroll: true });
      fusDa = null;
      const d = fusDopo;
      fusDopo = null;
      if (d) setTimeout(() => $("fus").hidden && window.zapRiprendi(d), caduta ? 650 : 0);
    },
    /* da = il tasto toccato nella Top 50: le due carte escono da lì */
    fusApri = async (c, nuova, da) => {
      const o = $("fus"),
        fermo = matchMedia("(prefers-reduced-motion:reduce)").matches;
      clearTimeout(fusT);
      if (fusG) fusG.via();
      fusG = null;
      const io = ++fusCP;
      fusOra = c.co ? null : c;
      fusDa = o.hidden ? document.activeElement : fusDa;
      const va = nuova && !fermo;
      if (nuova) fusJs();
      /* il mondo del pezzo, se ce l'ha: di solito è già pronto. Se la rete è lenta parte la scena di sempre */
      const P = va && fusIm(c),
        mo = P && (await Promise.race([P, new Promise(k => setTimeout(k, 1500))]));
      if (io !== fusCP) return;
      const q = da && da.getBoundingClientRect();
      fusVo = !!(da && nuova);
      o.className = (va ? (q ? "va da" : "va") : "qui") + (mo ? " imm" : "");
      if (q) {
        o.style.setProperty("--ox", q.left + q.width / 2 - innerWidth / 2 + "px");
        o.style.setProperty("--oy", q.top + q.height / 2 - innerHeight * 0.46 + "px");
      }
      /* si sciolgono le due Curiosity che hai: dentro c'è il colore della classe di ognuno */
      o.innerHTML = `<div class="al"></div>${va ? `<div class="cu a">${cartaH("cur", c.a)}</div><div class="cu b">${cartaH("cur", c.b)}</div>` : ""}<div class="ca">${fusH(c.a, c.b, c.co ? fusManca(c) : c.t, 0, c.co)}</div>${mo ? '<canvas class="mo"></canvas>' : ""}${va ? '<canvas class="fu"></canvas>' : ""}<button type="button" class="btn">Chiudi</button>`;
      fotoG(o);
      o.hidden = false;
      o.querySelector(".btn").focus({ preventScroll: true });
      if (nuova) fusT = setTimeout(() => navigator.vibrate && navigator.vibrate([14, 60, 45]), fermo ? 0 : 2400);
      if (!va) return;
      const n = o.querySelector(".ca"),
        l = n.offsetWidth,
        x = innerWidth / 2,
        y = innerHeight * 0.46 + l * 0.031, // il centro del rettangolo, senza la goccia in alto
        m = l * 0.6,
        dx = Math.min(innerWidth * 0.255, l * 0.42);
      o.style.setProperty("--dx", dx + "px");
      const arg = {
        a: kDi(c.a),
        b: kDi(c.b),
        da: [
          [x - dx, innerHeight * 0.46 + m * 0.031, m * 0.94, m * 1.41, -6],
          [x + dx, innerHeight * 0.46 + m * 0.031, m * 0.94, m * 1.41, 6]
        ],
        ca: [x, y, l * 0.94, l * 1.41]
      };
      const W = mo && window.DRPF && fusMondo(o, n, mo);
      if (W) {
        /* la vernice bianca non si ferma alla carta: riempie lo schermo, e colando scopre il mondo */
        const L = DRPF.parti(o.querySelector(".fu"), { ...arg, neo: W.neo, pieno: W.vai });
        if (L) fusG = { via: () => (L.via(), W.via()), a: t => (L.a(t), t > 3.3 && W.a(t - 3.3)), W, L };
        else W.via();
      }
      if (!fusG) {
        o.classList.remove("imm");
        o.querySelectorAll(".mo").forEach(e => e.remove());
        fusG = window.DRPF && DRPF.parti(o.querySelector(".fu"), { ...arg, fine: () => (fusG = null) });
      }
      if (!fusG) o.classList.add("sem");
      window.fusProva = fusG;
    },
    /* il mondo finisce sulla carta vera: la foto si stringe nella sua finestra e la cornice arriva con lei. Poi la macchina (o quello che è del pezzo) buca il bordo e viene verso chi guarda */
    fusMondo = (o, n, mo) => {
      const ins = n.querySelector(".ins"),
        im = ins && ins.firstChild,
        N = n.getBoundingClientRect(),
        z = (x, y, w, h) => ({ left: N.left + x * N.width, bottom: N.top + (y + h) * N.width, width: w * N.width, height: h * N.width }),
        r0 = ins ? { img: im.getBoundingClientRect(), fin: ins.getBoundingClientRect() } : { img: z(0, 0, 1, 1), fin: z(0.072, 0.07, 0.856, 0.86) };
      if (!r0.img.width) return null;
      n.style.visibility = "hidden";
      n.style.transformOrigin = "0 0";
      let uscita = 0;
      return DRPIM.parti(o.querySelector(".mo"), {
        ...mo,
        im: () => r0,
        ogni: (t, fr, R0, e) => {
          if (!fr) return;
          const k = fr[2] / R0[2];
          n.style.visibility = e > 0 ? "visible" : "hidden";
          n.style.transform = `translate(${(fr[0] - N.left - k * (R0[0] - N.left)).toFixed(2)}px,${(innerHeight - fr[1] - fr[3] - N.top - k * (innerHeight - R0[1] - R0[3] - N.top)).toFixed(2)}px) scale(${k.toFixed(4)})`;
          if (t > 11.75 && !uscita) {
            uscita = 1;
            n.insertAdjacentHTML("beforeend", DRPIM.esce(mo.id));
          }
        },
        fine: () => {
          fusG = null;
          fusFerma();
        }
      });
    },
    /* la scena è finita, o è stata saltata: resta la carta */
    fusFerma = salta => {
      const o = $("fus"),
        n = o.querySelector(".ca");
      clearTimeout(fusT);
      if (n) n.style.cssText = "";
      if (salta) o.querySelectorAll(".usc").forEach(e => e.remove());
      o.className = "qui";
    };
  /* TENUTA PREMUTA rifà la sua immersiva, come le Leggendarie (Luca, 1 gen 2027: "se tu tieni premuta la carta nel tuo album puoi vedere l'animazione"): qui la carta già aperta, nell'album ci pensa il giro più sotto */
  {
    let t = 0,
      x = 0,
      y = 0;
    const o = $("fus"),
      via = () => clearTimeout(t);
    o.addEventListener("pointerdown", e => {
      via();
      if (!e.isPrimary || fusG || !fusOra || !o.classList.contains("qui") || !e.target.closest(".ca")) return;
      x = e.clientX;
      y = e.clientY;
      fusIm(fusOra);
      t = setTimeout(() => fusApri(fusOra, 1), 450);
    });
    o.addEventListener("pointermove", e => Math.hypot(e.clientX - x, e.clientY - y) > 9 && via());
    for (const n of ["pointerup", "pointercancel"]) o.addEventListener(n, via);
    o.addEventListener("contextmenu", e => e.target.closest(".ca") && e.preventDefault());
  }
  addEventListener("hashchange", () => {
    fusDopo = null;
    fusVia();
  });
  document.addEventListener("click", e => {
    const v = e.target.closest("[data-fuv]"),
      m = e.target.closest("[data-fum]"),
      q = e.target.closest("[data-ftp]"),
      fondi = (c, da) => {
        fusApri(c, 1, da);
        localStorage.setItem("jerks-drd", "1");
        drSalva([`${drSett()}&${c.id}|${c.a}|${c.b}|${c.t}`, ...dr]);
        drawFus();
        drawAlbC();
        drawCat(false);
        window.zapDrPush && window.zapDrPush();
        window.zapScBasi && window.zapScBasi();
      };
    if (q) {
      const v = fusVid(q.dataset.ftp),
        c = v && fusQui(v);
      if (!c) return;
      /* Luca le ha già tutte: rivede la scena senza riempire i suoi drop */
      const r = q.getBoundingClientRect(),
        da = { getBoundingClientRect: () => r },
        via = () => (c.st !== "ok" ? fusApri(c, 0) : zero || c.mia ? fusApri(c, 1, da) : fondi(c, da));
      /* dal video aperto: la scena è a tutto schermo e sul player non può stare. Il video si ferma e si chiude, poi riprende da lì */
      if (q.closest("#modal")) window.zapSospendi(d => ((fusDopo = d), via()));
      else via();
    } else if (v) fusApri(fusM[+v.dataset.fuv], 0);
    else if (m) fusApri({ ...fusL[+m.dataset.fum], co: 1 }, 0);
    else if (e.target.closest("#fus") && (fusG || !e.target.closest("#fus .ca"))) {
      if (fusG) {
        fusG.via();
        fusG = null;
        fusFerma(1);
      } else if (!$("fus").classList.contains("esce")) fusVia(1);
    }
  });
  addEventListener(
    "keydown",
    e => {
      if (e.key === "Escape" && !$("fus").hidden) {
        e.stopImmediatePropagation();
        fusVia();
      }
    },
    true
  );
  const drawCu = () => {
    drawFus();
    $("oru").innerHTML = cuAlbum(12);
    $("oruw").hidden = !$("oru").children.length;
    albRifa("cu");
  };
  /* nella pagina delle carte: quale capitolo */
  const gdTab = t => {
    $("gdp2").dataset.t = t;
    $("gdtab")
      .querySelectorAll("button")
      .forEach(b => b.setAttribute("aria-pressed", b.dataset.t === t));
    if ($("gdp2").classList.contains("on") && gdFatte && !gdFatte.has(t)) {
      drawGold();
      $("gdp2").scrollTop = 0;
    }
  };
  $("gdtab").addEventListener("click", e => {
    const b = e.target.closest("button");
    if (!b) return;
    gdTab(b.dataset.t);
    $("gdtab").scrollTo({ left: b.offsetLeft - $("gdtab").clientWidth / 2 + b.offsetWidth / 2, behavior: "smooth" });
  });
  $("dp-carte").addEventListener("click", e => {
    const a = e.target.closest(".seeall");
    if (a) gdTab(a.dataset.t || "oro");
  });
  const oroK = c => (c.cu ? "c:" + c.a : c.a + "|" + kC(c));
  let oroL = [],
    oroI = 0;
  const oroVia = () => {
    const o = $("oro");
    if (o.hidden) return;
    const da = o.dataset.ap && o.querySelector(".gt"),
      ret = da && da.getBoundingClientRect();
    o.hidden = true;
    o.innerHTML = "";
    /* vinta nel DROP: il player era rimasto fermo sotto */ if (o.dataset.k === "anno") setTimeout(() => window.zapCalma.fine(), 600); /* dopo che si è usciti dal DROP, sennò partirebbe di nascosto */
    /* la carta appena aperta va a mettersi nel suo posto, nell'album */
    const alb = o.dataset.alb;
    delete o.dataset.alb;
    if (ret && oroL[oroI] && (alb || /^#(gold|diary)/.test(location.hash))) {
      const c = oroL[oroI],
        t = c.cu ? "cu" : (CAPITOLI.find(x => x[2] === kC(c)) || ["oro"])[0];
      o.dataset.ap = "";
      if (/^(record|anno)$/.test(kC(c))) {
        gdTab(kC(c) === "anno" ? "an" : "re");
        if (location.hash !== "#gold") location.hash = "#gold";
        setTimeout(() => ($("gdtab").scrollLeft = 1e4), 300);
        return;
      }
      if (albEs) albPiu.add(c.cu ? c.a : oroK(c));
      gdTab(t);
      albJs().then(A => {
        A.arriva(c, ret);
        if (location.hash !== "#gold") location.hash = "#gold";
      }, () => {});
    } else if (o.dataset.ap && oroL[oroI]) {
      const g = $($("gdp2").classList.contains("on") ? "gdp2" : "dp-carte"),
        b = [...g.querySelectorAll("[data-oa]")].find(b => b.dataset.oa === oroK(oroL[oroI]));
      if (b) {
        b.scrollIntoView({ block: "center", inline: "center" });
        b.classList.remove("nuo");
        void b.offsetWidth;
        b.classList.add("nuo");
      }
    }
    o.dataset.ap = "";
  };
  /* T = quando arriva il lampo, fine = quando si può toccare la carta. Un tocco prima salta al lampo. */
  let oroT = [],
    oroLampo = 0;
  const oroFine = (d, T, fine) => {
      const o = $("oro");
      oroT.forEach(clearTimeout);
      oroLampo = T;
      oroT = [
        setTimeout(() => d.isConnected && navigator.vibrate && navigator.vibrate([20, 60, 60]), T),
        setTimeout(() => d.isConnected && o.classList.add("fuo"), fine)
      ];
    },
    oroSalta = () => {
      const o = $("oro"),
        d = o.querySelector(".dr"),
        v = o.classList.contains("f3") && o.querySelector(".ofv"),
        A = o.classList.contains("ap") && d ? o.getAnimations({ subtree: true }).filter(a => /^(ogi|oca|ocf|ofl|olu|olf|osc|ofi)$/.test(a.animationName)) : [];
      if (v) return void (v.currentTime < 4.7 && (v.currentTime = 4.8));
      if (!A.some(a => a.currentTime < oroLampo - 250)) return;
      A.forEach(a => (a.currentTime = oroLampo - 200));
      oroFine(d, 200, 750);
    };
  /* Il film della carta vinta. Ogni fotogramma è doppio: a sinistra i colori, a destra dove è pieno (bianco) e dove si vede la carta (nero). FLZ = la larghezza dell'inquadratura nel tempo, le stesse chiavi di regia/tempi.py: la carta vera segue lo zoom. */
  const FLZ = [[0, 4.05], [0.4, 4.02], [0.72, 3.98], [1.35, 3.92], [2.05, 3.66], [2.6, 3.52], [3.1, 3.5], [3.6, 3.42], [4.15, 3.22], [4.35, 3.23], [5.05, 3.509]],
    flz = t => {
      const K = FLZ,
        n = K.length - 1;
      if (t <= K[0][0]) return K[0][1];
      if (t >= K[n][0]) return K[n][1];
      const i = K.findIndex(k => k[0] > t) - 1,
        g = j => (j < 1 || j >= n || (K[j + 1][1] - K[j][1]) * (K[j][1] - K[j - 1][1]) <= 0 ? 0 : (K[j + 1][1] - K[j - 1][1]) / (K[j + 1][0] - K[j - 1][0])),
        d = K[i + 1][0] - K[i][0],
        u = (t - K[i][0]) / d,
        q = u * u,
        c = q * u;
      return (2 * c - 3 * q + 1) * K[i][1] + (c - 2 * q + u) * d * g(i) + (3 * q - 2 * c) * K[i + 1][1] + (c - q) * d * g(i + 1);
    },
    oroGl = c => {
      const g = c.getContext("webgl", { premultipliedAlpha: true, alpha: true, antialias: false });
      if (!g) return null;
      const p = g.createProgram(),
        s = (k, t) => {
          const x = g.createShader(k);
          g.shaderSource(x, t);
          g.compileShader(x);
          g.attachShader(p, x);
        };
      s(g.VERTEX_SHADER, "attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}");
      s(g.FRAGMENT_SHADER, "precision mediump float;varying vec2 v;uniform sampler2D t;void main(){float x=clamp(v.x,.002,.998)*.5;float a=smoothstep(.06,.94,texture2D(t,vec2(x+.5,v.y)).r);gl_FragColor=vec4(texture2D(t,vec2(x,v.y)).rgb*a,a);}");
      g.linkProgram(p);
      if (!g.getProgramParameter(p, g.LINK_STATUS)) return null;
      g.useProgram(p);
      g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
      g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), g.STATIC_DRAW);
      g.enableVertexAttribArray(0);
      g.bindAttribLocation(p, 0, "a");
      g.vertexAttribPointer(g.getAttribLocation(p, "a"), 2, g.FLOAT, false, 0, 0);
      g.bindTexture(g.TEXTURE_2D, g.createTexture());
      [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]].forEach(([k, x]) => g.texParameteri(g.TEXTURE_2D, k, x));
      return v => {
        if (c.width !== v.videoWidth / 2) {
          c.width = v.videoWidth / 2;
          c.height = v.videoHeight;
          g.viewport(0, 0, c.width, c.height);
        }
        g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, v);
        g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
        return !g.isContextLost();
      };
    },
    oroFilm = (o, v) => {
      const c = o.querySelector(".ofc"),
        k = o.querySelector(".dv0"),
        fine = () => {
          if (!v.isConnected) return;
          clearTimeout(guardia);
          k.style.transform = "";
          o.classList.add("fscop", "fgoc", "fuo");
          v.pause();
        },
        passo = (_, m) => {
          if (!v.isConnected || o.classList.contains("fuo")) return;
          const t = m ? m.mediaTime : v.currentTime;
          let ok = v.readyState > 1;
          try {
            if (ok) ok = v._g(v);
            else ok = true;
          } catch (_) {
            ok = false;
          }
          if (!ok) return fine();
          k.style.transform = `scale(${(3.509 / flz(t)).toFixed(4)})`;
          if (t > 0.72 && !v._b) (v._b = 1), navigator.vibrate && navigator.vibrate(30);
          if (t >= 3.27) o.classList.add("fscop");
          if (t >= 4.95 && !o.classList.contains("fgoc")) {
            o.classList.add("fgoc");
            navigator.vibrate && navigator.vibrate([20, 60, 60]);
          }
          if (v.ended || t >= 5.36) return fine();
          v._n();
        };
      v._n = () => (v.requestVideoFrameCallback ? v.requestVideoFrameCallback(passo) : requestAnimationFrame(() => passo()));
      v.addEventListener("ended", fine, { once: true });
      /* se il telefono si inceppa la carta esce lo stesso */
      const guardia = setTimeout(fine, 12000);
      c.classList.add("ofc-on");
      v._n();
    };
  /* in grande la foto piena: si cambia solo quando è arrivata, intanto resta quella piccola. 1600: su uno schermo a 3 pixel per punto il volto ne occupa 1300 (Luca, 31 dic 2026: "alza la qualità della carta") */
  function fotoG(o) {
    o.querySelectorAll(".nv7 > :is(.f, .vv7), .dc:not(.ci) :is(.dis > img, .esce9)").forEach(m => {
      const g = new Image();
      g.onload = () => (m.src = g.src);
      g.src = m.src.replace(/\/(m|c)\/p\//, "/$1/");
    });
    /* i due insieme (insH): dalla copertina da 640 a quella da 1280 */
    o.querySelectorAll(".ins img").forEach(m => {
      const g = new Image(),
        u = m.src.replace(/\/sd(default|\d)/, "/maxres$1");
      if (u === m.src) return;
      g.referrerPolicy = "no-referrer";
      g.onload = () => g.naturalWidth > 640 && (m.src = u);
      g.src = u;
    });
    o.querySelectorAll(".dc:not(.ci) :is(.r, .r2) img").forEach(m => {
      if (!/=s(640|720)-/.test(m.src)) return;
      const g = new Image();
      g.referrerPolicy = "no-referrer";
      g.onload = () => {
        m.src = g.src;
        /* la patina (Luca, 31 dic 2026: "sembra vecchio lui", "dammi una patina, come se fosse un filtro"): la stessa foto sfocata sopra, solo dove schiarisce. Le pieghe scure si ammorbidiscono, i lineamenti restano quelli */
        const p = m.cloneNode();
        p.className = "pt";
        p.removeAttribute("onerror");
        m.after(p);
      };
      g.src = m.src.replace(/=s\d+-/, "=s1600-");
    });
  }
  const oroApri = (L, i, ap) => {
    oroL = L;
    oroI = i;
    const c = L[i],
      o = $("oro"),
      tipoC = c.cu ? "cur" : kC(c),
      /* Luca, 30 dic 2026: quando si vince, loro due coprono la carta col liquido del SUO colore ("sempre coerente a livello cromatico"): cinque film in oro/top/film/, uno per tipo, scelti con la stessa regola che disegna la carta. Dove il liquido cola c'è un buco e sotto si vede la carta vera. PROVA: per ora solo nell'account di Luca (zero), che può rivederlo dal tasto; per tutti resta il dorso che gira finché non dice di sì. */
      film = ap && zero && tipoC !== "anno" && !matchMedia("(prefers-reduced-motion:reduce)").matches;
    o.className = c.cu ? "cu" : "";
    o.dataset.k = tipoC;
    o.innerHTML = `<div class="rg"></div>${ap ? Array.from({ length: 26 }, (_, k) => `<i class="sc" style="--a:${k * 13.8 + Math.random() * 9}deg;--q:${28 + Math.random() * 50}vmax"></i>`).join("") : ""}<div class="gi"><div class="dv0"><div class="gt"><i class="al"></i>${c.cu ? cuH(c) : oroH(c)}</div></div>${ap ? '<div class="dr"><img alt="" src="oro/d/retro.webp"></div>' : ""}${film ? `<video class="ofv" src="oro/top/film/${tipoC}.mp4?${tipoC === "cur" ? 3 : 2}" muted playsinline preload="auto" disableremoteplayback aria-hidden="true"></video><canvas class="ofc" aria-hidden="true"></canvas>` : ""}</div><div class="lu"></div><div class="ob">${zero ? '<button type="button" class="btn riv">Rivedi l\'apertura</button>' : ""}<button type="button" class="btn vai">${ap && i < L.length - 1 ? "La prossima" : "Chiudi"}</button></div>`;
    fotoG(o);
    {
      /* il titolo del brano, che sulla carta ha lasciato il posto alla mossa */
      const t = (o.querySelector(".nv7") || { dataset: {} }).dataset.t;
      if (t) {
        const p = document.createElement("p");
        p.className = "obt";
        p.textContent = t;
        o.querySelector(".gi").append(p);
      }
    }
    o.hidden = false;
    void o.offsetWidth;
    /* NIENTE SPOILER (Luca, 30 dic 2026: "non si deve vedere che carta sta uscendo"): il dorso è uno solo per tutte, anche rosa, azzurre e Curiosity, e gira da tutti e due i lati. La carta vera compare solo sotto al lampo (.dv0 in stile.css), quindi non dipende da come il telefono nasconde le facce in 3D. */ if (ap) {
      o.classList.add("at");
      const d = o.querySelector(".dr img"),
        v = o.querySelector(".ofv"),
        via = f => {
          if (!d.isConnected || !o.classList.contains("at")) return;
          o.classList.replace("at", f ? "f3" : "ap");
          if (f) return oroFilm(o, v);
          if (v) v.remove();
          oroFine(d, 2450, matchMedia("(prefers-reduced-motion:reduce)").matches ? 0 : 3000);
        },
        gira = () => d.decode().then(() => via(), () => via());
      const gl = film && oroGl(o.querySelector(".ofc"));
      if (gl) {
        v._g = gl;
        v.muted = true;
        v.addEventListener("playing", () => via(1), { once: true });
        v.addEventListener("error", gira, { once: true });
        v.play().catch(gira);
        setTimeout(gira, 2200);
      } else gira();
      setTimeout(() => via(), 3000);
    }
    o.dataset.ap = ap ? 1 : "";
    o.querySelector(".vai").focus({ preventScroll: true });
    localStorage.setItem("jerks-orov", JSON.stringify([...new Set([...oroVis(), ...L.slice(0, i + 1).map(oroK)])].slice(-400)));
    memo();
  };
  /* DROP THE SILENCE, IL GIOCO DI CARTE (Luca, 31 dic 2026: "crea un videogioco... le carte che abbiamo, i personaggi che abbiamo", "mettimelo esattamente sotto buon 2027"). Qui la porta in Home, le carte e il salvataggio; le regole stanno in giocoregole.js, la scena in gioco.js, scaricati solo quando si apre.
     APERTO A TUTTI dal 1° gennaio 2027 (Luca: "rendi il gioco fruibile per tutti gli utenti"). Per richiuderlo basta GIOTUTTI = false: torna a chi ha aperto il link.
     "jerks-gi" = {p partita in corso, v vinte, g giocate, m piano più alto, t quando, r carte ancora da aprire [[vittoria]], c carte prese [[vittoria, materiale, artista]], rv vittorie già premiate}. Nell'account viaggia dentro "memoria", alla voce "gi" di p: vale la più recente, ma le carte si sommano (giUnisci) */
  const GIOTUTTI = true;
  /* L'INVITO: chi apre il link del gioco (silence/, porta a #silence) entra dritto nel gioco. Il segno resta: se un giorno il gioco si richiude, loro lo tengono */
  let gioInv = localStorage.getItem("jerks-gip") === "1";
  /* gli account a cui Luca ha dato il gioco (31 dic 2026): li riconosce account.js, vale finché su questo telefono non entra un altro */
  let gioAcc = localStorage.getItem("jerks-gia") === "1";
  window.zapGioco = si => {
    if (si === gioAcc) return;
    gioAcc = si;
    si ? localStorage.setItem("jerks-gia", "1") : localStorage.removeItem("jerks-gia");
    gioPorta();
  };
  /* LA STAGIONE, aperta a tutti dal 1° gennaio 2027 (Luca: "mettila anche online la nuova season"). false = torna ai soli account qui sopra */
  const STAGTUTTI = true;
  const gioPuo = () => GIOTUTTI || zero || gioInv || gioAcc,
    gioInvita = () => {
      gioInv = true;
      localStorage.setItem("jerks-gip", "1");
      gioPorta();
    };
  let GI = {};
  try {
    GI = JSON.parse(localStorage.getItem("jerks-gi") || "{}") || {};
  } catch (_) {}
  /* una carta per vittoria: chi l'ha già scelta da un altro telefono ha finito */
  const giUnisci = (a, b) => {
    const n = (b.t || 0) >= (a.t || 0) ? b : a,
      per = (k, via) => {
        const m = new Map();
        [a, b].forEach(x => (Array.isArray(x[k]) ? x[k] : []).forEach(y => Array.isArray(y) && !m.has(y[0]) && !(via && via.has(y[0])) && m.set(y[0], y)));
        return m;
      },
      c = per("c"),
      r = per("r", c),
      o = { ...n };
    /* la stagione: da due telefoni vale la data più avanti */
    if (a.se && b.se && a.se.m === b.se.m) o.se = { ...o.se, g: Math.max(a.se.g, b.se.g) };
    /* le carte della stagione vinte: {mese: artista}, 0 = ancora da scegliere. Chi ha scelto da un telefono ha scelto */
    if (a.vs || b.vs) {
      o.vs = { ...a.vs, ...b.vs };
      for (const m in o.vs) o.vs[m] = (a.vs || {})[m] || (b.vs || {})[m] || 0;
    }
    c.size ? (o.c = [...c.values()].slice(-400)) : delete o.c;
    r.size ? (o.r = [...r.values()].slice(-6)) : delete o.r;
    /* il registro delle partite: quelle di tutti i telefoni, dalla più vecchia. Corto: nell'account lo spazio è contato (20.000 caratteri per tutto) */
    const d = [...per("di").values()].sort((a, b) => (a[0] < b[0] ? -1 : 1));
    for (let q = d.reduce((t, x) => t + String(x[1]).length + 20, 0); q > 2400; ) q -= String(d.shift()[1]).length + 20;
    d.length ? (o.di = d) : delete o.di;
    /* Skate Drop: quante prove ha vinto in ogni città. Da due telefoni vale la più avanti */
    if (a.sk || b.sk) {
      o.sk = { ...a.sk };
      for (const q in b.sk) o.sk[q] = Math.max(+o.sk[q] || 0, +b.sk[q] || 0);
    }
    /* la season di Skate Drop: vale la data più avanti; le tavole vinte ci sono tutte, e chi ha scelto da un telefono ha scelto */
    if (a.ss && b.ss) o.ss = a.ss.m === b.ss.m ? { m: a.ss.m, g: Math.max(a.ss.g, b.ss.g) } : a.ss.m > b.ss.m ? a.ss : b.ss;
    else if (a.ss || b.ss) o.ss = a.ss || b.ss;
    if (a.st || b.st) {
      o.st = { ...a.st, ...b.st };
      for (const m in o.st) o.st[m] = (a.st || {})[m] || (b.st || {})[m] || 0;
    }
    /* Trap Ten: il livello e il record più alti; il muro lasciato a metà è quello toccato per ultimo */
    if (a.tt || b.tt) {
      const x = a.tt || {},
        y = b.tt || {};
      o.tt = { ...((y.w || 0) >= (x.w || 0) ? y : x), l: Math.max(x.l || 0, y.l || 0), r: Math.max(x.r || 0, y.r || 0), x: ((y.l || 0) > (x.l || 0) || ((y.l || 0) === (x.l || 0) && (y.w || 0) >= (x.w || 0)) ? y : x).x || "" };
      /* la season: il mese più nuovo, poi la data più avanti. Le carte vinte si sommano, una già scelta non si cambia */
      const A = x.se,
        B = y.se,
        V = { ...y.vs, ...x.vs };
      if (A && B) o.tt.se = A.m !== B.m ? (A.m > B.m ? A : B) : A.g !== B.g ? (A.g > B.g ? A : B) : o.tt.se;
      else if (A || B) o.tt.se = A || B;
      for (const m in V) V[m] = (x.vs || {})[m] || (y.vs || {})[m] || "";
      if (Object.keys(V).length) o.tt.vs = V;
    }
    /* i doppioni: di ogni carta il conto più alto dei vinti e dei bruciati */
    if (a.dp || b.dp) {
      const M = dpLeggi(a.dp);
      dpLeggi(b.dp).forEach(([v, n], k) => M.set(k, (x => [Math.max(v, x[0]), Math.max(n, x[1])])(M.get(k) || [0, 0])));
      o.dp = dpScrivi(M);
    }
    return o;
  };
  /* i: 0 = vinto, 1 = bruciato */
  const dpSomma = (c, i) => {
      const k = dpK(c),
        M = dpLeggi(GI.dp),
        x = [...(M.get(k) || [0, 0])];
      x[i]++;
      M.set(k, x);
      giMetti(giUnisci(GI, { ...GI, t: Date.now(), dp: dpScrivi(M) }));
      memo();
    };
  const giMetti = o => {
      GI = o && typeof o === "object" && o.t ? o : {};
      GI.t ? localStorage.setItem("jerks-gi", JSON.stringify(GI)) : localStorage.removeItem("jerks-gi");
    },
    /* la mano dell'anteprima: una carta vera per materiale, tra quelle del gioco */
    gioMano = async () => {
      const [L] = await Promise.all([dati("giococarte"), datiP, czP]),
        ci = new Set([...postiK().map(([a, , k]) => k + "|" + a), ...cuPosti().map(([a]) => "cur|" + a)]);
      return ["gold", "punk", "cur", "lava", "trap"].map(k => [k, (L || []).find(id => id.startsWith(k + "|") && ci.has(id) && !gioNo(id) && !ritirato(id.split("|")[1]))]).filter(x => x[1]).map(([k, id]) => [k, cartaH(k, id.split("|")[1], { g: 1 })]);
    },
    /* nel riquadro di Trap Ten: una carta Trap vera, ogni volta un'altra tra quelle del gioco, mai di chi è escluso o ritirato */
    tenCarta = async () => {
      const [L] = await Promise.all([dati("giococarte"), datiP, czP]),
        ci = new Set(postiK().map(([a, , k]) => k + "|" + a)),
        T = (L || []).filter(id => id.startsWith("trap|") && ci.has(id) && !gioNo(id) && !ritirato(id.slice(5)));
      /* prima chi ha il volto dipinto: sta nell'app e si vede subito */
      const H = T.sort(() => Math.random() - 0.5).map(id => cartaH("trap", id.slice(5), { g: 1 })),
        h = H.find(x => x.includes("oro/c/p/")) || H[0];
      if (h) document.querySelector("#tentt .p1").innerHTML = h;
    },
    gioPorta = () => {
      document.querySelectorAll(".sogio").forEach(e => (e.hidden = !gioPuo()));
      schCasa();
      const g = $("giob");
      if (g.hidden || g.dataset.a) return;
      g.dataset.a = 1;
      /* si prepara quando ci si avvicina, mai all'avvio */
      const o = new IntersectionObserver(
        ([e]) => {
          if (!e.isIntersecting) return;
          o.disconnect();
          const s = document.createElement("script");
          s.src = con("anteprima.js");
          s.onload = () => gioMano().then(K => K.length && window.DRPANTE(g, K));
          document.body.append(s);
        },
        { rootMargin: "500px 0px" }
      );
      setTimeout(() => o.observe(g), 2500); // all'avvio la Home è ancora corta e sembrerebbe vicina
    };
  let gioP = null,
    gioOn = false,
    fresca = false;
  const pezzoJs = f =>
    new Promise((ok, ko) => {
      const s = document.createElement("script");
      s.src = f;
      s.async = false;
      s.onload = ok;
      s.onerror = () => (s.remove(), ko(Error(f)));
      document.body.append(s);
    });
  /* le regole del gioco servono anche alle carte (costo ed effetto): si caricano una volta sola */
  let regP = null;
  const regole = () =>
    (regP =
      regP ||
      Promise.all([pezzoJs(con("giocoregole.js")), dati("stagioni")])
        .then(([, S]) => window.DRPGR.stagioni(S || {})) // le carte della Stagione di ogni mese
        .catch(e => {
          regP = null;
          throw e;
        }));
  /* LA SEZIONE DELLE CARTE (Luca, 1 gen 2027: "non mi piace all'interno del gioco", "mi devi fare all'interno una parte proprio stile Futbin", nome scelto da lui: "DRP CARD"). Il logo è oro/drpcard.webp. La pagina è schede.js, la vede chi vede il gioco */
  const NOMESEZ = "DRP CARD";
  let schP = null;
  /* la goccia che batte mentre una pagina pesante arriva: si vede solo se ci mette più di un attimo. fatto = quando va via */
  const aspetta = fatto => {
    const e = document.createElement("div"),
      da = Date.now();
    e.className = "aspetta";
    e.setAttribute("role", "status");
    e.setAttribute("aria-label", "Un attimo");
    document.body.append(e);
    const t = setInterval(() => (fatto() || Date.now() - da > 3e4) && (clearInterval(t), e.remove()), 60);
  };
  const schJs = () =>
      (schP =
        schP ||
        regole()
          .then(() => {
            const st = document.createElement("link");
            st.rel = "stylesheet";
            st.href = con("schede.css");
            document.head.append(st);
            return Promise.all([pezzoJs(con("schede.js")), window.DRPGIO.carte(), new Promise(f => (st.onload = st.onerror = f))]);
          })
          .then(([, L]) => ({ G: window.DRPGR, D: window.DRPGIO, esc, NOME: NOMESEZ, tutte: L.filter(id => !ritirato(id.split("|")[1])) }))
          .catch(e => {
            schP = null;
            throw e;
          })),
    schRotta = h => {
      const m = /^#carte(?:\/([a-z0-9-]+(?:\/[a-z0-9-]+)?))?$/.exec(h),
        p = $("scp"),
        era = p.classList.contains("on");
      if (m && !gioPuo()) return void setTimeout(() => location.replace("#home"));
      if (!m && era && window.DRPSCH) window.DRPSCH.esci();
      p.classList.toggle("on", !!m);
      if (!m) return;
      if (!p.firstChild) p.innerHTML = '<div class="mvtop"><a href="#home" class="hbtn">← Home</a></div>';
      if (!p.children[1]) aspetta(() => p.children[1] || !p.classList.contains("on"));
      schJs().then(
        x => p.classList.contains("on") && window.DRPSCH.apri(p, x, m[1] || ""),
        () => p.classList.contains("on") && location.replace("#home")
      );
    },
    /* la porta in Home: le carte più usate, in fila. Si prepara quando ci si avvicina */
    schCasa = () => {
      const e = $("schd");
      if (e.hidden || e.dataset.a) return;
      e.dataset.a = 1;
      e.innerHTML = capo(`<a href="#carte"><img src="oro/drpcard-p.webp?5" width="560" height="158" loading="lazy" alt="${NOMESEZ}"></a>`, "#carte").replace(' class="lu"', "") + '<div class="schr"></div><nav class="schp"><a href="#carte/prendile">Prendile</a><a href="#carte/forti">Le più forti</a><a href="#carte/vinci">Vinci</a></nav>';
      const o = new IntersectionObserver(
        ([x]) => {
          if (!x.isIntersecting) return;
          o.disconnect();
          schJs()
            .then(x => window.DRPSCH.prime(x))
            .then(t => (e.querySelector(".schr").innerHTML = t), () => (e.hidden = true));
        },
        { rootMargin: "700px 0px" }
      );
      setTimeout(() => o.observe(e), 2500);
    };
  const gioRotta = on => {
    if (on === gioOn) return;
    gioOn = on;
    document.body.classList.toggle("giocando", on);
    if (!on) return void (window.DRPGV && window.DRPGV.chiudi());
    if (!gioPuo()) return void setTimeout(() => location.replace("#home"));
    if (!document.querySelector(".aspetta")) aspetta(() => !gioOn || document.body.classList.contains("gio-on"));
    /* Prima di scaricare il gioco: la pagina è ancora quella di adesso? Se era aperta da prima di una pubblicazione, il codice poteva arrivare dalla copia sul telefono e lo stile nuovo dal sito (1 gen 2027: un tasto tolto è ricomparso come riquadro grigio). In quel caso si ricarica, e si torna qui. Senza rete, o con la rete lenta, si va avanti */
    if (!gioP && !fresca)
      return void Promise.race([quale(), new Promise(f => setTimeout(f, 2500))])
        .catch(() => 0)
        .then(v => {
          if (!gioOn || fresca || (v && prendi(v))) return;
          fresca = true;
          gioOn = false;
          gioRotta(true);
        });
    gioP =
      gioP ||
      new Promise((si, no) => {
        const c = document.createElement("link"),
          tutto = [
            new Promise((ok, ko) => {
              c.onload = ok;
              c.onerror = () => ko(Error("gioco.css"));
            })
          ];
        c.rel = "stylesheet";
        c.href = con("gioco.css");
        /* partono insieme e si eseguono in quest'ordine */
        [con("giocosuoni.js"), con("giocoschermo.js"), con("giocovernice.js"), con("giocovideo.js"), con("giocoamore.js"), con("giocogoccia.js"), con("giocoacqua.js"), con("giococonta.js"), con("giocostagione.js"), con("gioco.js")].forEach(f =>
          tutto.push(regole().then(() => pezzoJs(f)))
        );
        Promise.all(tutto).then(() => si(window.DRPGV), no);
        document.head.append(c);
      });
    gioP.then(
      v => gioOn && v.apri(),
      () => {
        gioP = null;
        fresca = false;
        if (gioOn) location.replace("#home");
      }
    );
  };
  /* lo stesso controllo per gli altri due giochi (2 gen 2027: con DRP aperta da prima di una pubblicazione Trap Ten faceva la vernice e tornava in Home). false = la pagina si sta ricaricando, e riapre il gioco da sola */
  const aggiornata = () =>
    Promise.race([quale(), new Promise(f => setTimeout(f, 2500))])
      .catch(() => 0)
      .then(v => !(v && prendi(v)));
  /* SKATE DROP, il gioco degli skater (Luca, 1 gen 2027): skate.js e i suoi, scaricati solo quando si apre */
  let skP = null,
    skOn = false;
  const skRotta = on => {
    if (on === skOn) return;
    skOn = on;
    if (!on) return void (window.DRPSK && window.DRPSK.chiudi());
    aspetta(() => !skOn || document.body.classList.contains("sk-on"));
    if (!skP)
      return void aggiornata().then(si => {
        if (!si || !skOn) return;
        skP = skP || skCarica();
        skEntra();
      });
    skEntra();
  };
  const skCarica = () =>
      Promise.all([
        ...["skate.css", "skatestagione.css"].map(
          f =>
            new Promise((ok, ko) => {
              const c = document.createElement("link");
              c.rel = "stylesheet";
              c.onload = ok;
              c.onerror = () => ko(Error(f));
              c.href = con(f);
              document.head.append(c);
            })
        ),
        pezzoJs(con("doppioni.js")),
        pezzoJs(con("skategiro.js")),
        pezzoJs(con("skatetizi.js")),
        window.DRPGC || pezzoJs(con("giocogoccia.js")), // la mappa delle città
        window.DRPAIU || pezzoJs(con("aiutanti.js")).catch(() => 0), // i due assistenti
        pezzoJs(con("skatestagione.js")).catch(() => 0), // la season
        pezzoJs(con("skatefilm.js")).catch(() => 0),
        pezzoJs(con("skateacquaregole.js")).then(() => pezzoJs(con("skateacqua.js"))).catch(() => 0),
        datiP,
        czP,
        mndP
      ]).then(() => pezzoJs(con("skate.js"))),
    skEntra = () =>
      skP.then(() => skOn && window.DRPSK.apri()).catch(() => {
        if (window.DRPSK) return;
        skP = null;
        if (skOn) location.replace("#home");
      });
  /* TRAP TEN, il gioco di Trap Zone (Luca, 2 gen 2027): si scarica solo quando si apre. I suoni sono quelli di Drop the silence */
  let ttP = null,
    ttOn = false;
  const ttRotta = on => {
    if (on === ttOn) return;
    ttOn = on;
    if (!on) return void (window.DRPTEN && window.DRPTEN.chiudi());
    aspetta(() => !ttOn || document.body.classList.contains("tt-on"));
    if (!ttP)
      return void aggiornata().then(si => {
        if (!si || !ttOn) return;
        ttP = ttP || ttCarica();
        ttEntra();
      });
    ttEntra();
  };
  const ttCarica = () =>
      Promise.all([
        new Promise((ok, ko) => {
          const c = document.createElement("link");
          c.rel = "stylesheet";
          c.onload = ok;
          c.onerror = () => ko(Error("trapten.css"));
          c.href = con("trapten.css");
          document.head.append(c);
        }),
        pezzoJs(con("doppioni.js")),
        pezzoJs(con("traptenregole.js")),
        pezzoJs(con("traptenstagione.js")),
        window.DRPSU || pezzoJs(con("giocosuoni.js")),
        window.DRPVE || pezzoJs(con("giocovernice.js")),
        window.DRPGC || pezzoJs(con("giocogoccia.js")),
        window.DRPAIU || pezzoJs(con("aiutanti.js")).catch(() => 0),
        datiP,
        czP
      ]).then(() => pezzoJs(con("trapten.js"))),
    ttEntra = () =>
      ttP.then(() => ttOn && window.DRPTEN.apri()).catch(() => {
        if (window.DRPTEN) return;
        ttP = null;
        if (ttOn) location.replace("#home");
      });
  /* nel gioco non entra chi è escluso (MAI, VIA) o ritirato, nemmeno con una carta già vinta: quella resta nell'album (Luca, 31 dic 2026) */
  let gioL = [];
  const gioNo = id => id.split("|").slice(1).some(a => a && FUORI.test(a));
  const gioFus = () => [...new Map([...fusTutte(), ...fusMie()].map(c => [fusK(c.a, c.b), c])).values()].filter(c => !ritirato(c.a) && !ritirato(c.b));
  let gioT = new Map(); // le Fusioni del mazzo della stagione: chiave "fus|A|B" coi nomi in ordine alfabetico, così è sempre la stessa carta
  const gioFu = L => {
    const ci = new Set(gioL.map(id => id.split("|")[1]));
    return L.filter(c => ci.has(c.a) && ci.has(c.b)).map(c => {
      const id = "fus|" + fusK(c.a, c.b);
      gioT.set(id, c);
      return id;
    });
  };
  window.DRPGIO = {
    stag: () => STAGTUTTI || gioAcc,
    esc,
    /* LE CARTE DEL GIOCO (Luca, 31 dic 2026: "massimo 150 carte giochiamo... i 151 artisti più forti dell'anno"): stanno in giococarte.json, una per artista, "materiale|nome". Si cambiano a mano lì e basta. Chi è fuori da DRP salta da solo; le altre carte restano nell'album */
    carte: async () => {
      const [L] = await Promise.all([dati("giococarte"), datiP, czP]);
      window.DRPGR.gocce(id => GOCC[id.split("|")[1]] || 1);
      const ci = new Set([...postiK().map(([a, , k]) => k + "|" + a), ...cuPosti().map(([a]) => "cur|" + a), ...Object.keys(LEG[2027]).map(a => "leg|" + a)]);
      gioL = L.filter(id => ci.has(id) && !gioNo(id));
      return gioL;
    },
    forza: () => dati("giocoforza"), // la forza vera delle carte (schede.js)
    sim: () => dati("giocosim"), // le partite simulate, per la sezione delle carte (schede.js)
    /* una Fusione vera, d'esempio (schede.js, "Prendile") */
    fusUna: () => gioFu(gioFus())[0] || null,
    /* gli artisti del gioco che hai già nel tuo album, con la carta che hanno qui */
    mie: () => {
      const ho = new Set([...mieOro(), ...cuVinte()].map(c => c.a));
      return gioL.filter(id => ho.has(id.split("|")[1]));
    },
    /* PER IL MAZZO DELLA STAGIONE (Luca, 1 gen 2027: "solo quelle che ho nell'album"): gli artisti del gioco che hai. I sette delle Leggendarie entrano con quello che hai davvero: la carta normale, la Leggendaria, e la Platinum */
    mieS: () => {
      const M = new Map([...cuVinte().map(c => [c.a, "cur"]), ...mieOro().map(c => [c.a, kC(c)])]),
        L = legMie()[2027] || [];
      return [...gioFu(zero ? gioFus() : fusMie()), ...gioL.flatMap(id => {
        const [k, a] = id.split("|");
        if (k !== "leg") return M.has(a) ? [id] : [];
        return [...(M.has(a) ? [M.get(a) + "|" + a] : []), ...(L.includes(a) ? [id, ...(legPl(a, 2027) ? ["pla|" + a] : [])] : [])];
      })];
    },
    fuoriS: id => !window.DRPGR.artisti(id).every(a => gioL.some(x => x.split("|")[1] === a)),
    /* non è tra le 151, o è uscito da DRP: nelle partite già aperte se ne mette una simile */
    fuori: id => !gioL.includes(id),
    faccia: (id, pz) => {
      const [k, a, b] = id.split("|");
      return k === "leg" || k === "pla" ? legMini(a, 2027, k === "pla") : k === "fus" ? (c => fusH(c.a, c.b, c.t))(gioT.get(id) || { a, b, t: "" }) : cartaH(k, a, { g: 1, pz });
    },
    nome: id => {
      const [k, a, b] = id.split("|");
      return k === "sil" ? "Silenzio" : ritirato(a) || (b && ritirato(b)) ? RITI : b ? (c => c.a + " e " + c.b)(gioT.get(id) || { a, b }) : a;
    },
    /* dal gioco alla musica: il DROP con solo la sua roba */
    ascolta: id => {
      const a = id.split("|")[1];
      DV.some(v => primo(v) === a) ? soloDrop(a) : (location.hash = "#drop");
    },
    leggi: () => JSON.parse(JSON.stringify(GI)),
    salva: s => {
      giMetti(giUnisci(GI, s));
      memo();
    },
    /* LA CARTA DI CHI BATTE IL SILENZIO (Luca, 1 gen 2027: "una carta gold che non possiedi... una a caso, random"): tutte le Gold dell'album che non ha, non solo gli artisti del gioco. Vuoto = le ha tutte */
    gocce: a => GOCC[a] || 1,
    /* pot = gli artisti con la carta potenziata (solo Trap Ten): si vince anche avendo già quella normale */
    premi: (m = "gold", pot = []) => {
      const ho = new Set(mieOro(1).map(oroK)),
        P = potMie(),
        piu = a => pot.includes(a) && (GOCC[a] || 1) < POT;
      return postiK()
        .filter(([a, , k]) => k === m && (piu(a) ? !P.has(a) : !ho.has(a + "|" + m)) && !ceduta(a + "|" + m) && !ritirato(a) && !gioNo(m + "|" + a))
        .map(([a]) => (piu(a) ? { a, k: m, pz: 1, g: POT } : { a, k: m }));
    },
    /* pescata: è scritta subito, prima della festa: chiudere e riaprire non la cambia. Poi "tieni" la mette al sicuro tra le altre */
    prendi: (w, c) => {
      if (c.dp) return dpSomma(c, 0);
      giMetti(giUnisci(GI, { ...GI, t: Date.now(), c: [...(GI.c || []), [w, c.k, c.a, ...(c.pz ? [POT] : [])]] }));
      localStorage.setItem("jerks-orov", JSON.stringify([...new Set([...oroVis(), c.k === "cur" ? oroK({ a: c.a, cu: 1 }) : c.a + "|" + c.k])].slice(-400)));
      memo();
      tieniOra();
    },
    /* un doppione di queste carte (L = quelle che possono uscire, già mie), null se non ce n'è. Si riconosce da dp: "prendi" lo mette tra i doppioni */
    doppia: (m, ok) => {
      const M = dpLeggi(GI.dp),
        pieno = (GI.dp || "").length > DPLUN, // riga piena: solo di carte che ci stanno già
        L = dpMie().filter(c => c.n < DPMAX && m.includes(c.k) && (!pieno || M.has(dpK(c))) && (!ok || ok(c)));
      if (!L.length) return null;
      const { a, k } = L[Math.floor(Math.random() * L.length)];
      return { a, k, dp: 1 };
    },
    /* la carta di una vittoria: nuova (N = le carte che mancano) o doppione. Pochi doppioni all'inizio, di più quando l'album si riempie: da 1 su 12 a metà delle volte; sempre, quando non manca più niente */
    pesca: (N, m, ok) => {
      const ho = dpMie().filter(c => m.includes(c.k) && (!ok || ok(c))).length,
        d = !N.length || Math.random() < (ho && 0.08 + (0.42 * ho) / (ho + N.length)) ? window.DRPGIO.doppia(m, ok) : null;
      return d || (N.length ? N[Math.floor(Math.random() * N.length)] : null);
    },
    /* quelli che si possono bruciare: mai l'ultima copia. Prima quelli con meno gocce */
    doppioni: () => dpMie().filter(c => c.n > 1).sort((a, b) => (GOCC[a.a] || 1) - (GOCC[b.a] || 1) || b.n - a.n),
    brucia: c => {
      if (!window.DRPGIO.doppioni().some(x => x.a === c.a && x.k === c.k)) return false;
      dpSomma(c, 1);
      return true;
    },
    /* il segno su una carta: quante copie ne hai. Con una sola non c'è */
    segno: c => dpSegno((dpMie().find(x => x.a === c.a && x.k === c.k) || { n: 1 }).n),
    /* il maxischermo: il videoclip di quell'artista, da dopo l'attacco. Chi ha solo interviste non ne ha */
    pezzo: id => {
      const a = id.split("|")[1];
      if (!EMBED || ritirato(a)) return null;
      /* prima i suoi, poi quelli in coppia o dove è ospite, poi Sanremo */
      const posto = v => (v[5] === "mv" ? (primo(v) === a ? 1 : nomiV(v).includes(a) || v[1].includes(a) ? 2 : 0) : v[5] === "sanremo" && primo(v) === a ? 3 : 0),
        v = DV.filter(v => posto(v) && /^[\w-]{11}$/.test(v[0]) && !NODROP.test(v[2])).sort((x, y) => posto(x) - posto(y) || !!y[16] - !!x[16] || piu(x, y))[0];
      return v ? { id: v[0], da: 30 } : null;
    },
    casa: () => ytCasa(),
    /* lo skater romano (skate.js): chi sta in DROP MUNDI, e come si chiama il tasto */
    mundi: a => (a ? MND.a.has(nomeP(a)) : MND.a.size && MUNDI),
    ospite: () => window.zapOspite === true,
    /* chi ha fatto DRP prova subito lo skater e la città ancora chiusi (Luca, 2 gen 2027). Non dà platino né carte */
    prova: () => !!(window.zapCm && window.zapCm.capo && window.zapCm.capo()),
    /* le finestre dell'accesso stanno sotto al gioco: si entra dalla Home */
    entra: () => {
      location.hash = "#home";
      $("gin").click();
    },
    /* dal gioco la carta vola al suo posto nell'album */
    album: (c, ret) => {
      const x = (c.k === "cur" ? cuVinte() : mieOro()).find(x => x.a === c.a && (x.cu || kC(x) === c.k)),
        t = c.k === "cur" ? "cu" : (CAPITOLI.find(x => x[2] === c.k) || ["oro"])[0];
      if (!x) return void (location.hash = "#gold");
      if (albEs) albPiu.add(x.cu ? x.a : oroK(x));
      gdTab(t);
      albJs().then(
        A => {
          A.arriva(x, ret);
          location.hash = "#gold";
        },
        () => (location.hash = "#gold")
      );
    }
  };
  /* le partite giocate prima del conteggio partono anche senza riaprire il gioco, una volta sola (giococonta.js). Dopo: l'account porta qui anche quelle degli altri telefoni */
  setTimeout(() => {
    if (gioOn || gioP || GI.rec || !(GI.g || GI.di) || localStorage.getItem("jerks-gisr")) return;
    const s = document.createElement("script");
    s.src = con("giococonta.js");
    s.onload = () => gioOn || window.DRPCONTA.vecchie(window.DRPGIO.leggi(), window.DRPGIO.salva);
    document.body.append(s);
  }, 15000);
  window.zapMem = {
    unisciK: kcUnisci,
    unisciU: uoUnisci,
    unisciG: giUnisci,
    get: () => {
      let p = {};
      try {
        p = JSON.parse(localStorage.getItem("jerks-gc") || "{}") || {};
      } catch (_) {}
      return { g: { ...taste }, c: cw, p, o: oroVis(), v: window.zapSeenTutti(), k: KC, ci: CI, uo: UO, gi: GI };
    },
    set: m => {
      taste = m.g;
      cw = m.c && typeof m.c.id === "string" ? m.c : null;
      localStorage.setItem("jerks-tg", JSON.stringify(taste));
      localStorage.setItem("jerks-gc", JSON.stringify(m.p));
      localStorage.setItem("jerks-orov", JSON.stringify(m.o));
      kcMetti(kcUnisci(m.k));
      ciMetti(m.ci);
      giMetti(m.gi);
      uoMetti(uoUnisci(m.uo));
      if (cw) localStorage.setItem(CWK, JSON.stringify(cw));
      else localStorage.removeItem(CWK);
      window.zapSeenMetti(m.v);
      drawCW();
      drawFav();
      dispatchEvent(new Event("jerks-mem"));
    }
  };
  const oroVis = () => {
    try {
      const a = JSON.parse(localStorage.getItem("jerks-orov") || "[]");
      return Array.isArray(a) ? a : [];
    } catch (_) {
      return [];
    }
  };
  /* LE LEGGENDARIE (Luca, 31 dic 2026: "sette carte per sette segreti", "si devono muovere come le dinamiche di Pokémon TCGP", una sola Platinum all'anno). Sette all'anno, una per ogni segreto: quali hai lo dice DRPUOVA.leggendarie() = {anno: [artisti]}. Non scadono mai.
     PLATINUM (Luca, 31 dic 2026, sera): "se completi tutte le 7 carte leggendarie, puoi scegliere solo una carta all'anno da platinare", "l'artista che ti è piaciuto di più". La scelta è una e per sempre, la dice DRPUOVA.platinum(anno); le altre sei restano bianche. Luca le vede tutte Platinum.
     Qui c'è la carta ferma (mini) e la porta; la carta in 3D, l'arrivo e la trasformazione stanno in leggenda.js, che si scarica solo quando serve. posto = centro e mezzo lato della foto, con la carta larga 2 */
  /* DIPINTE, in nero e oro (Luca, 1 gen 2027: "fammi le 7 leggendarie così"). In oro/leg/ di ognuna ci sono -dipinto (il ritratto), -sagoma (dove finisce) e m/-dipinto (i due insieme, piccoli, per la carta ferma) */
  const LEG = {
    2027: {
      "Olly": {"f": "olly", "nome": "Olly", "num": "1/7", "posto": [0.03, -0.03, 1.5, 1.5], "colori": [[1.0, 0.416, 0.302], [1.0, 0.176, 0.435], [0.353, 0.133, 1.0]]},
      "22simba": {"f": "22simba", "nome": "22simba", "num": "2/7", "posto": [0.03, 0.06, 1.35, 1.35], "colori": [[0.49, 1.0, 0.69], [0.071, 0.839, 0.627], [0.169, 0.302, 1.0]]},
      "Macello": {"f": "macello", "tutta": 1, "nome": "Macello", "num": "3/7", "posto": [0, 0.3, 1.12, 1.12], "colori": [[1.0, 0.478, 0.165], [1.0, 0.122, 0.239], [0.416, 0.059, 0.431]]},
      "18K": {"f": "18k", "nome": "18K", "num": "4/7", "posto": [0.02, 0.235, 1.25, 1.25], "colori": [[1.0, 0.878, 0.627], [1.0, 0.561, 0.353], [0.627, 0.169, 1.0]]},
      "Ultimo": {"f": "ultimo", "nome": "Ultimo", "num": "5/7", "posto": [0.05, 0.02, 1.45, 1.45], "colori": [[0.604, 0.941, 1.0], [0.184, 0.482, 1.0], [0.169, 0.114, 1.0]]},
      "ANNA": {"f": "anna", "nome": "ANNA", "num": "6/7", "posto": [0, 0.07, 1.25, 1.25], "colori": [[1.0, 0.627, 0.847], [1.0, 0.184, 0.69], [0.416, 0.114, 1.0]]},
      "Juli": {"f": "juli", "nome": "Juli", "num": "7/7", "posto": [-0.02, 0.14, 1.3, 1.3], "colori": [[0.541, 1.0, 0.918], [0.353, 0.608, 1.0], [0.69, 0.416, 1.0]]}
    }
  };
  /* finché la sezione dei segreti non c'è, le ha solo Luca, già tutte ("perché sono il capo") */
  const legMie = () => (window.DRPUOVA && DRPUOVA.leggendarie ? DRPUOVA.leggendarie() || {} : zero ? { 2027: Object.keys(LEG[2027]) } : {}),
    legTutte = n => !!LEG[n] && Object.keys(LEG[n]).every(a => (legMie()[n] || []).includes(a)),
    /* è lei la Platinum di quell'anno? */ legPl = (a, n) => (zero ? legTutte(n) : !!window.DRPUOVA && !!DRPUOVA.platinum && DRPUOVA.platinum(n) === a),
    legFoto = d => `oro/leg/${d.f}-dipinto.webp?${LEGV}`;
  /* cambia quando si rifanno le immagini: senza, il telefono mostra ancora quelle vecchie che ha in memoria */
  const LEGV = 9;
  const legMini = (a, n, pl) => {
    const d = (LEG[n] || {})[a];
    if (!d) return "";
    if (ritirato(a)) return `<div class="lgm rit" role="img" aria-label="${RITI}">${GOC}<b>${RITI}</b><small>LEGGENDARIA</small></div>`;
    const k = 0.9725,
      u = 46.75,
      [x, y, z] = d.posto,
      p = pl ? "-p" : "",
      rgb = c => "rgb(" + c.map(v => Math.round(v * 255)).join() + ")",
      /* due misure: il telefono prende quella che serve al suo schermo */
      img = q => `<img alt="" loading="lazy" decoding="async" sizes="(min-width:431px) 300px, 75vw" srcset="oro/leg/m/${d.f}-${q}${p}.webp?${LEGV} 520w, oro/leg/${d.f}-${q}${p}.webp?${LEGV} 900w" src="oro/leg/${d.f}-${q}${p}.webp?${LEGV}">`;
    return `<div class="lgm${pl ? " lgp" : ""}" style="${pl ? `--g1:${rgb(d.colori[0])};--g3:${rgb(d.colori[2])}` : "--g1:#fff6e0;--g3:#e3b04b"}" role="img" aria-label="${pl ? "Platinum" : "Leggendaria"}: ${esc(a)}">${img("dietro")}<div class="lgf"><div style="left:${(((x - z) * k + 1.0695) * u - 6.05).toFixed(2)}cqw;top:${((1.583 - (y + z - 0.053) * k) * u - 9.02).toFixed(2)}cqw;width:${(2 * z * k * u).toFixed(2)}cqw;height:${(2 * z * k * u).toFixed(2)}cqw"><img class="tg" alt="" loading="lazy" decoding="async" src="oro/leg/m/${d.f}-dipinto.webp?${LEGV}"></div></div>${img("davanti")}</div>`;
  };
  let legP = null,
    legV = null;
  const legJs = () =>
    (legP =
      legP ||
      new Promise((si, no) => {
        window.DRPLEGP = {
          v: LEGV,
          D7: Object.assign({}, ...Object.entries(LEG).map(([anno, o]) => Object.fromEntries(Object.entries(o).filter(([a]) => !ritirato(a)).map(([a, d]) => [a, { ...d, anno, taglio: [0, 0, 1, 1] }])))),
          foto: legFoto,
          /* i viaggi dentro alle carte: si scaricano solo quando se ne apre una */
          viaggi: () =>
            (legV =
              legV ||
              new Promise((ok, ko) => {
                const v = document.createElement("script");
                v.src = con("viaggi.js");
                v.onload = () => ok();
                v.onerror = () => {
                  legV = null;
                  v.remove();
                  ko(Error("viaggi.js"));
                };
                document.body.append(v);
              })),
          mini: (a, pl) => legMini(a, Object.keys(LEG).find(n => LEG[n][a]), pl)
        };
        const s = document.createElement("script");
        s.src = con("leggenda.js");
        s.onload = () => (window.DRPLEGV ? si(window.DRPLEGV) : no(Error("leggenda.js")));
        s.onerror = () => {
          legP = null;
          s.remove();
          no(Error("leggenda.js"));
        };
        document.body.append(s);
      }));
  /* la carta appena nata vola nel suo posto dell'album: la bianca tra le sette, la Platinum nel suo */
  const legAlb = (a, n) => (window.DRPLEGG.nellAlbum && n ? (r, bi) => window.DRPLEGG.nellAlbum(+n, a, r, { bi }) : null);
  window.DRPLEGG = {
    anni: () => Object.keys(LEG).map(Number),
    artisti: n => Object.keys(LEG[n] || {}),
    nome: nomeC,
    platinum: legPl,
    nellAlbum: (...x) => legNellAlbum(...x),
    /* la carta ferma, larga quanto il suo contenitore: Platinum solo se è quella scelta */ mini: (a, n, pl = legPl(a, n)) => legMini(a, n, pl),
    /* con r (il rettangolo del guscio) la carta arriva bianca con la sua scena; senza, si apre e basta */
    esce: (a, n, r, bianca) =>
      legJs()
        .then(v => v.apri(a, { platino: legPl(a, n) && !bianca && !r, arrivo: !!r, r, prove: zero && !r, album: legAlb(a, n) }))
        .catch(() => {}),
    /* tenuta premuta nell'album: si apre ed entra subito nella scena */
    entra: (a, n, bianca) =>
      legJs()
        .then(v => v.apri(a, { platino: legPl(a, n) && !bianca, entra: true, prove: zero, album: legAlb(a, n) }))
        .catch(() => {}),
    /* il momento della scelta: da bianca a Platinum. pronta = si parte, o si resta con la carta ferma */ platino: (a, pronta, n) =>
      legJs()
        .then(v => v.apri(a, { platino: true, trasforma: true, pronta, album: legAlb(a, n) }))
        .catch(pronta),
    prepara: () => legJs().catch(() => {})
  };
  const legLista = () =>
    Object.entries(legMie())
      .filter(([n]) => LEG[n])
      .sort((a, b) => b[0] - a[0])
      .flatMap(([n, A]) =>
        Object.keys(LEG[n])
          .filter(a => A.includes(a))
          .map(a => [a, n])
      );
  /* IN TESTA AL DIARY (Luca, 1 gen 2027: "sezione in testa per le leggendarie in diary, sono le carte annuali, sezione album speciale"): un album di perla e oro per ogni anno, sette posti. Quello dell'anno c'è per tutti, coi posti vuoti; quelli passati solo se ne hai almeno una. Il posto vuoto porta agli Easter egg, mai a dove sono */
  const legVuoto = (a, n) => {
    const d = LEG[n][a],
      [x, y, z] = d.posto,
      c = v => (v * 0.9725 * 46.75).toFixed(2) + "cqw";
    return `<a class="lgo" href="#segreti" aria-label="Ti manca ${esc(a)}"><span>${d.tutta ? /* la foto riempie la carta: la sagoma non direbbe niente */ GOC : `<img alt="" loading="lazy" decoding="async" src="oro/leg/${d.f}-sagoma.webp?${LEGV}" style="left:calc(50% + ${c(x - z)});top:calc(74cqw - ${c(y + z)});width:${c(2 * z)}">`}</span><b>${esc(a)}</b></a>`;
  };
  /* IN CIMA, grande e da sola, la carta dell'anno (Luca, 1 gen 2027: "la Platinum, mettila in testa come se fosse la carta dell'anno"): prima era l'ottavo posto. "Non è che si perde la carta leggendaria, rimane nell'album delle 7 completata con Platinum, la carta che hai scelto" (Luca, 1 gen 2027). Luca, che le ha già tutte, ci vede quella della sua ultima prova (solo su quel telefono) */
  let legVola = ""; // la carta ancora in volo: anno + artista, o anno + "*" per la Platinum. Il suo posto aspetta vuoto
  const LEGS = "jerks-legp",
    legScelta = n => {
      let p = (window.DRPUOVA && DRPUOVA.platinum && DRPUOVA.platinum(n)) || "";
      if (!p && zero)
        try {
          p = JSON.parse(localStorage.getItem(LEGS) || "{}")[n] || "";
        } catch (_) {}
      /* lui le ha tutte: finché non prova la scelta ci vede la prima */
      if (!p && zero && legTutte(n)) p = Object.keys(LEG[n])[0];
      return LEG[n] && LEG[n][p] ? p : "";
    },
    /* LA SALA (Luca, 1 gen 2027: "deve essere una carta veramente importante, a livello grafico"): scena 3D fatta con album/sala/sala.py. Foto ferma subito, il filmato solo quando si vede. Il numero cambia quando si rifanno */
    SALE = { 2027: 2 },
    legSala = (n, m) => `<div class="lgsa" aria-hidden="true"><img alt="" src="oro/sala/${n}-${m}.webp?${SALE[n]}"><video muted loop playsinline disablepictureinpicture tabindex="-1" preload="none" data-src="oro/sala/${n}-${m}.mp4?${SALE[n]}"></video></div>`,
    legCima = (n, sc) => {
      const p = legScelta(n);
      const c = p && legVola !== n + "*";
      return `<div class="lgpt${SALE[n] ? " sala" : ""}">${SALE[n] ? legSala(n, c ? "piena" : "vuota") + `<h3 class="lgpn">Platinum ${n}</h3>` : `<div class="lgpn"><strong>Platinum</strong><b>${n}</b></div>`}<div class="lgph">${c ? legUna(0)([p, n]) : `<a class="lgpv${sc ? " ora" : ""}" href="#segreti" aria-label="Platinum ${n}: ti manca"><img alt="" src="oro/d/bordo-trap-4.webp?1"></a>`}</div>${sc ? '<a class="btn" href="#segreti">Scegli la tua</a>' : ""}</div>`;
    };
  let legPrima = []; // com'era fatto ogni posto l'ultima volta
  const drawLegD = () => {
    const M = legMie(),
      ora = window.DRPUOVA && legStato() === "fuori" ? DRPUOVA.anno() : 0,
      A = Object.keys(LEG)
        .filter(n => +n === ora || (M[n] || []).length)
        .sort((a, b) => b - a);
    $("orlw").hidden = !A.length;
    const nuovo = A.map(n => {
      const H = M[n] || [],
        sc = window.DRPUOVA && DRPUOVA.sceglie() === +n,
        pl = legScelta(n);
      return `<div class="lga${pl && legVola !== n + "*" ? " tutta" : ""}" data-an="${n}">${legCima(n, sc)}<div class="lgn"><h3>Leggendarie</h3>${H.length ? '<a href="#gold" data-t="le">Vedi tutto ›</a>' : ""}</div><div class="lgs">${Object.keys(LEG[n])
        .map(a => (H.includes(a) && legVola !== n + a ? legUna(1)([a, n]) : ritirato(a) ? "" : legVuoto(a, n)))
        .join("")}</div></div>`;
    }).join("");
    /* si cambia solo il posto che è cambiato: rifacendo tutto, le altre carte sparivano per un attimo mentre una ci volava dentro */
    const T = document.createElement("template");
    T.innerHTML = nuovo;
    const Q = ".lga, .lgsa, .lgpn, .lgph > *, .lgpt > .btn, .lgn, .lgs > *",
      N = [...T.content.querySelectorAll(Q)],
      V = [...$("orl").querySelectorAll(Q)],
      K = N.map(e => (e.matches(".lga") ? e.dataset.an : e.outerHTML)),
      pari = V.length === N.length && V.length === legPrima.length && N.every((e, i) => !e.matches(".lga") || K[i] === legPrima[i]);
    if (!pari) $("orl").replaceChildren(T.content);
    else
      N.forEach((e, i) => {
        if (e.matches(".lga")) V[i].classList.toggle("tutta", e.classList.contains("tutta"));
        else if (K[i] !== legPrima[i]) V[i].replaceWith(e);
      });
    legPrima = K;
    legOcchio();
  };
  /* la sala vive solo quando si vede: filmato, carta che ondeggia e segue il dito (o il telefono, dove non serve un permesso). La prima volta la luce si accende piano e la carta scende */
  const legFerma = matchMedia("(prefers-reduced-motion:reduce)").matches,
    legCasa = e => e.closest(".lgpt.sala"),
    legVivo = (s, si) => {
      s.classList.toggle("vivo", si);
      const v = s.querySelector("video"),
        c = navigator.connection;
      if (!v || legFerma || (c && c.saveData) || navigator.deviceMemory <= 2) return;
      if (!si) return v.pause();
      if (!v.src) {
        v.muted = true;
        v.addEventListener("playing", () => v.classList.add("va"), { once: true });
        v.src = v.dataset.src;
      }
      const q = v.play();
      q && q.catch(() => {}); // risparmio energetico: resta la foto
    },
    legIO =
      "IntersectionObserver" in window &&
      new IntersectionObserver(
        L =>
          L.forEach(x => {
            legVivo(x.target, x.isIntersecting);
            if (x.isIntersecting && x.intersectionRatio > 0.3) $("orl").classList.remove("buio");
          }),
        { threshold: [0, 0.35] }
      ),
    legGira = (s, x, y) => {
      s.style.setProperty("--gx", x.toFixed(3));
      s.style.setProperty("--gy", y.toFixed(3));
    },
    legOcchio = () => {
      for (const s of document.querySelectorAll(".lgpt.sala")) {
        if (!s.dataset.o && legIO) {
          s.dataset.o = 1;
          legIO.observe(s);
        }
        /* la foto è cambiata (è arrivata la carta): riparte il filmato giusto */
        const v = s.querySelector("video");
        if (v && !v.src && s.classList.contains("vivo")) legVivo(s, true);
      }
    };
  if (legIO && !legFerma) $("orl").classList.add("buio");
  if (!legFerma) {
    let prima = null;
    for (const i of ["orl", "gdl"]) {
      $(i).addEventListener(
        "pointermove",
        e => {
          const s = legCasa(e.target);
          if (!s) return;
          const b = s.getBoundingClientRect();
          s.classList.add("dito");
          legGira(s, ((e.clientX - b.left) / b.width) * 2 - 1, ((e.clientY - b.top) / b.height) * 2 - 1);
        },
        { passive: true }
      );
      for (const t of ["pointerout", "pointerup", "pointercancel"])
        $(i).addEventListener(t, e => {
          const s = legCasa(e.target);
          if (!s || (t === "pointerout" && s.contains(e.relatedTarget))) return;
          s.classList.remove("dito");
          legGira(s, 0, 0);
        });
    }
    if (window.DeviceOrientationEvent && !DeviceOrientationEvent.requestPermission)
      addEventListener(
        "deviceorientation",
        e => {
          const s = e.gamma != null && document.querySelector(".lgpt.sala.vivo:not(.dito)");
          if (!s) return (prima = null);
          prima = prima || [e.gamma, e.beta];
          /* il punto di riposo segue piano come tieni il telefono */
          prima = [prima[0] + (e.gamma - prima[0]) * 0.01, prima[1] + (e.beta - prima[1]) * 0.01];
          const k = v => Math.max(-1, Math.min(1, v / 22));
          legGira(s, k(e.gamma - prima[0]), k(e.beta - prima[1]));
        },
        { passive: true }
      );
  }
  $("orl").addEventListener("click", e => e.target.closest('[data-t="le"]') && gdTab("le"));
  /* la carta appena vinta o platinata vola nel suo posto. r = dove si vede adesso sullo schermo; bi = la bianca, sennò la Platinum. Chi chiama chiude la sua scena subito: questa le passa sopra */
  const legNellAlbum = async (n, a, r, { bi } = {}) => {
    n = String(n);
    if (!LEG[n] || !LEG[n][a]) return;
    if (!bi && zero)
      try {
        localStorage.setItem(LEGS, JSON.stringify({ ...JSON.parse(localStorage.getItem(LEGS) || "{}"), [n]: a }));
      } catch (_) {}
    const calma = matchMedia("(prefers-reduced-motion:reduce)").matches,
      mia = (legVola = n + (bi ? a : "*")),
      v = document.createElement("div"),
      aspetta = ms => new Promise(z => setTimeout(z, ms));
    v.className = "lgvo";
    v.setAttribute("aria-hidden", "true");
    if (r) Object.assign(v.style, { left: r.left + "px", top: r.top + "px", width: r.width + "px" });
    v.innerHTML = r ? legMini(a, n, !bi) : "";
    document.body.append(v);
    try {
      $("orl").classList.remove("buio");
      if (location.hash !== "#diary") location.hash = "#diary";
      for (let i = 0; i < 40 && !$("tu").classList.contains("on"); i++) await aspetta(50);
      await aspetta(120);
      drawLegD();
      const P = () => {
        const L = $("orl").querySelector(`.lga[data-an="${n}"] ${bi ? ".lgs" : ".lgph"}`);
        return L && (bi ? L.children[Object.keys(LEG[n]).filter(x => !ritirato(x) || (legMie()[n] || []).includes(x)).indexOf(a)] : L.lastElementChild);
      };
      if (!P()) return;
      P().closest(".lga").scrollIntoView({ block: "center" });
      await aspetta(60);
      if (r && !calma) {
        const d = (!bi && legCasa(P()) ? P().parentElement : P()).getBoundingClientRect(), // nella sala il posto vuoto è più stretto della carta
          k = d.width / r.width,
          x = d.left - r.left,
          y = d.top - r.top;
        await v.animate(
          [
            { transform: "none", easing: "cubic-bezier(.3,0,.5,1)" },
            { transform: "translateY(-14px) scale(1.05) rotate(-2deg)", offset: 0.24, easing: "cubic-bezier(.5,0,.3,1)" },
            { transform: `translate(${x - d.width * 0.12}px,${y - d.height * 0.3}px) scale(${k * 1.24}) rotate(5deg)`, offset: 0.8, easing: "cubic-bezier(.5,0,.9,.6)" },
            { transform: `translate(${x}px,${y}px) scale(${k})` }
          ],
          { duration: 1250, fill: "forwards" }
        ).finished;
      }
      if (legVola === mia) legVola = "";
      drawLegD();
      const e = P(),
        b = e && e.getBoundingClientRect();
      if (!e || calma) return;
      /* quella in volo resta appoggiata finché quella vera è pronta sotto */
      const I = [...e.querySelectorAll("img")];
      I.forEach(x => (x.loading = "eager"));
      await Promise.race([Promise.all(I.map(x => x.decode().catch(() => {}))), aspetta(900)]);
      e.classList.add("posa");
      e.closest(".lga").classList.add("colpo");
      /* gli spruzzi: oro per la bianca, cromo per la Platinum */
      for (let i = 0; i < 18; i++) {
        const g = document.createElement("i"),
          t = (i / 18) * 6.283 + Math.random() * 0.3,
          l = b.width * (0.75 + Math.random() * 0.8),
          s = 5 + Math.random() * 9;
        g.className = "lgsp" + (bi ? "" : " cr");
        Object.assign(g.style, { left: b.left + b.width / 2 + "px", top: b.top + b.height / 2 + "px", width: s + "px", height: s + "px" });
        document.body.append(g);
        const X = Math.cos(t) * l,
          Y = Math.sin(t) * l * 1.15;
        g.animate(
          [
            { transform: `translate(${X * 0.45}px,${Y * 0.45}px) scale(.6)`, opacity: 1 },
            { transform: `translate(${X}px,${Y}px) scale(1)`, opacity: 1, offset: 0.55 },
            { transform: `translate(${X * 1.08}px,${Y + 46}px) scale(.2)`, opacity: 0 }
          ],
          { duration: 620 + Math.random() * 260, easing: "cubic-bezier(.15,.8,.5,1)" }
        ).finished.then(() => g.remove(), () => g.remove());
      }
      navigator.vibrate && navigator.vibrate([18, 40, 30]);
    } finally {
      if (legVola === mia) {
        legVola = "";
        drawLegD();
      }
      v.remove();
    }
  };
  const legUna = b => ([a, n]) =>
      `<button type="button" data-leg="${esc(a)}" data-an="${n}"${b ? " data-bi" : ""} aria-label="${ritirato(a) ? RITI : "Apri " + esc(a)}">${b ? DRPLEGG.mini(a, n, false) : DRPLEGG.mini(a, n)}</button>`;
  const drawLeg = () => {
    const L = legLista();
    /* la carta dell'anno in cima, poi tutte le bianche (platinarne una non le toglie). Luca ha anche le altre Platinum: in fondo */
    const C = [...new Set(L.map(x => x[1]))].map(n => [legScelta(n), n]),
      PL = L.filter(([a, n]) => legPl(a, n) && !C.some(c => c[0] === a && c[1] === n)),
      sc = window.DRPUOVA && DRPUOVA.sceglie();
    $("gdl").innerHTML = C.map(([, n]) => legCima(n, sc === +n) + '<h2 class="gdt">Leggendarie</h2>' + L.filter(x => x[1] === n).map(legUna(1)).join("")).join("") + (PL.length ? '<h2 class="gdt">Le altre Platinum</h2>' + PL.map(legUna(0)).join("") : "");
    drawLegD();
  };
  $("gdl").addEventListener("click", e => {
    if (e.target.closest(".rcb")) return oroApri([recC()], 0);
    const b = e.target.closest("[data-ann],[data-anv]");
    if (!b) return;
    if (b.dataset.anv) return soloDrop(b.dataset.anv, true);
    const L = [...document.querySelectorAll("#gdl [data-ann]")].map(x => annC(x.dataset.ann));
    oroApri(L, L.findIndex(c => c.a === b.dataset.ann));
  });
  /* il tasto c'è solo per chi ne ha almeno una */
  const legTasto = () => {
    const n = legLista().length;
    $("gdlb").hidden = !n;
    if (!n && $("gdp2").dataset.t === "le") gdTab("oro");
  };
  /* un tocco apre la carta, tenerla premuta entra nella scena (Luca, 31 dic 2026: "tieni premuta la carta e si attiva un'animazione a tutto schermo") */
  const fusTen = b => {
    const c = b.dataset.fuv ? fusM[+b.dataset.fuv] : b.dataset.ce && ceL[+b.dataset.ce].c;
    return c && c.b ? c : null;
  };
  for (const i of ["gdl", "orl", "cecr", "alb", "orf"]) {
    let t = 0,
      x = 0,
      y = 0,
      fatto = 0;
    const via = () => clearTimeout(t);
    $(i).addEventListener("pointerdown", e => {
      const b = e.target.closest("[data-leg],[data-fuv],[data-ce]"),
        f = b && fusTen(b);
      via();
      fatto = 0;
      if (!b || (!f && !b.dataset.leg) || !e.isPrimary) return;
      x = e.clientX;
      y = e.clientY;
      b.classList.add("lgti");
      if (f) fusJs(), fusIm(f);
      t = setTimeout(() => {
        fatto = 1;
        if (f) return void fusApri(f, 1);
        DRPLEGG.entra(b.dataset.leg, +b.dataset.an, "bi" in b.dataset);
      }, 450);
    });
    $(i).addEventListener("pointermove", e => Math.hypot(e.clientX - x, e.clientY - y) > 9 && via());
    for (const n of ["pointerup", "pointercancel", "pointerleave", "scroll"])
      $(i).addEventListener(n, () => {
        via();
        $(i).querySelectorAll(".lgti").forEach(b => b.classList.remove("lgti"));
      });
    $(i).addEventListener("contextmenu", e => e.target.closest("[data-leg],[data-fuv],[data-ce]") && e.preventDefault());
    $(i).addEventListener("click", e => {
      const b = e.target.closest("[data-leg]");
      if (fatto) e.stopPropagation();
      if (b && !fatto) DRPLEGG.esce(b.dataset.leg, +b.dataset.an, null, "bi" in b.dataset);
      fatto = 0;
    });
  }
  addEventListener("drp-uova", () => ($("gdp2").classList.contains("on") ? drawGold() : drawLegD()));
  /* CERCA TRA LE TUE CARTE (Luca, 1 gen 2027: "un cerca carte che ti trova tutte le carte che hai", "mettimelo in alto"). Tutti i tipi insieme: base, Gold, Trap, Punk, Lava, Fusioni, Leggendarie e Platinum. Per nome, per brano o per tipo. Si disegnano a 18 per volta, man mano che si scende */
  let ceL = [],
    ceN = 0;
  const cePar = s => String(s || "").toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f'’]/g, "").split(/[^\p{L}\p{N}]+/u).filter(Boolean),
    ceUno = s => cePar(s).join(""),
    ceVoce = (c, N, tipo, brano, h, apre) => ({ N: N.map(nomeC), n: " " + N.map(nomeC).flatMap(a => [...cePar(a), ceUno(a)]).join(" "), t: " " + cePar(tipo).join(" "), b: " " + cePar(brano || "").join(" "), h, apre, c }),
    ceTutte = () => {
      if (ceI) return ceI;
      const o = [],
        man = [];
      for (const [t, nome, k] of CAPITOLI)
        if (t !== "fu")
          for (const p of albPosti(t, 1)) {
            const c = p.c;
            if (!c) man.push([p.a, t]);
            else {
              const f = c.cu && CUT.get(c.id);
              o.push(ceVoce(c, [c.a], nome, f ? f[1] : c.t, () => (c.cu ? cuH(c) : oroH(c)), () => oroApri([c], 0)));
            }
          }
      legLista().forEach(x => {
        o.push(ceVoce(x, [x[0]], "Leggendaria Leggendarie " + x[1], "", legUna(1)));
        if (legPl(...x)) o.push(ceVoce(x, [x[0]], "Platinum " + x[1], "", legUna(0)));
      });
      const F = zero ? [...fusTutte(), ...fusMie()].filter((c, i) => !albEs || (i < 6 && i !== 1 && i !== 4)) : fusMie();
      F.forEach(c => o.push(ceVoce(c, [c.a, c.b], "Fusione Fusioni", c.t, () => fusH(c.a, c.b, c.t), () => fusApri(c, 0))));
      return (ceI = { o, man });
    };
  /* scritto male ("tito della piaga", "tony pitoni"): quante lettere cambiano tra quello che scrivi e l'inizio del nome */
  const ceQuasi = (u, n) => {
    let r = Array.from({ length: n.length + 1 }, (_, j) => j);
    for (let i = 1; i <= u.length; i++) {
      const s = [i];
      for (let j = 1; j <= n.length; j++) s[j] = Math.min(r[j] + 1, s[j - 1] + 1, r[j - 1] + (u[i - 1] !== n[j - 1]));
      r = s;
    }
    return Math.min(...r) <= (u.length > 11 ? 3 : u.length > 7 ? 2 : 1);
  };
  const ceAltre = () => {
    const R = $("cecr"),
      g = R.querySelector(":scope > i");
    if (g) g.remove();
    R.insertAdjacentHTML(
      "beforeend",
      ceL
        .slice(ceN, ceN + 18)
        .map((x, i) => (x.apre ? `<button type="button" data-ce="${ceN + i}" aria-label="Apri ${esc(x.N.join(" e "))}, ${x.N[1] ? "Fusione" : esc(x.t.trim())}">${x.h()}</button>` : x.h(x.c)))
        .join("") + (ceL.length > ceN + 18 ? "<i></i>" : "")
    );
    ceN += 18;
    const f = R.querySelector(":scope > i");
    if (f) ceO.observe(f);
  };
  const ceO = new IntersectionObserver(E => {
    if (!E.some(e => e.isIntersecting)) return;
    ceO.disconnect();
    ceAltre();
  }, { rootMargin: "500px" });
  const ceFai = () => {
    const P = cePar($("cec").value),
      R = $("cecr"),
      era = $("gdp2").classList.contains("trov");
    ceO.disconnect();
    $("gdp2").classList.toggle("trov", !!P.length);
    R.hidden = !P.length;
    R.innerHTML = "";
    ceL = [];
    if (!P.length) {
      if (era && window.DRPALB) DRPALB.misura();
      return;
    }
    const { o, man } = ceTutte(),
      u = P.join(""),
      c = (t, w) => t.includes(" " + w);
    /* prima chi si chiama così, poi il tipo, poi il brano */
    ceL = o
      .map(x => [x, P.every(w => c(x.n, w)) || c(x.n, u) ? 0 : P.every(w => c(x.n + x.t, w)) ? 1 : P.every(w => c(x.n + x.t + x.b, w)) ? 2 : 9])
      .filter(x => x[1] < 9)
      .sort((a, b) => a[1] - b[1])
      .map(x => x[0]);
    const quasi = !ceL.length && u.length > 4;
    if (quasi) ceL = o.filter(x => x.N.some(a => ceQuasi(u, ceUno(a))));
    ceN = 0;
    if (ceL.length) ceAltre();
    const m = !ceL.some(x => c(x.n, u) || P.every(w => c(x.n, w))) && u.length > 2 && man.find(([a]) => ceUno(a).startsWith(u) || P.every(w => c(" " + cePar(a).join(" "), w)) || (quasi && !ceL.length && ceQuasi(u, ceUno(a))));
    if (m) R.insertAdjacentHTML("afterbegin", `<p>${esc(m[0])} ti manca.</p><button type="button" class="btn k" data-cem="${esc(m[0])}" data-t="${m[1]}">Vedi il suo posto</button>`);
    else if (!ceL.length) R.innerHTML = "<p>Nessuna carta.</p>";
    if ($("gdp2").scrollTop > 200) $("gdp2").scrollTop = 0;
  };
  const ceVia = () => {
    if (!$("cec").value && $("cecr").hidden) return;
    $("cec").value = "";
    ceFai();
  };
  $("cec").addEventListener("focus", () => (ceI = null));
  $("cec").addEventListener("input", ceFai);
  $("cecx").addEventListener("click", ceVia);
  $("cec").addEventListener("keydown", e => e.key === "Enter" && e.target.blur());
  $("cecr").addEventListener("click", e => {
    const b = e.target.closest("[data-ce]"),
      m = e.target.closest("[data-cem]");
    if (b) ceL[+b.dataset.ce].apre();
    if (!m) return;
    ceVia();
    gdTab(m.dataset.t);
    albJs().then(A => setTimeout(() => A.vaiA(m.dataset.cem), 60), () => {});
  });
  addEventListener("hashchange", () => location.hash !== "#gold" && ceVia());
  $("oro").addEventListener("click", e => {
    e.stopPropagation();
    /* mentre si apre un tocco non la chiude, va dritto alla carta */ if (!$("oro").classList.contains("fuo") && $("oro").dataset.ap) return zero ? oroSalta() : undefined;
    if (e.target.closest(".riv")) oroApri([oroL[oroI]], 0, true);
    else if (e.target.closest(".btn")) {
      if ($("oro").dataset.ap && oroI < oroL.length - 1) oroApri(oroL, oroI + 1, true);
      else oroVia();
    } else if (!e.target.closest(".gi")) oroVia();
  });
  $("oro").addEventListener("pointermove", e => {
    const g = $("oro").querySelector(".gt");
    if (!g || ($("oro").dataset.ap && !$("oro").classList.contains("fuo"))) return;
    g.classList.add("tk");
    g.style.setProperty("--hx", ((e.clientX / innerWidth) * 100).toFixed(1) + "%");
    g.style.setProperty("--hy", ((e.clientY / innerHeight) * 100).toFixed(1) + "%");
    g.style.setProperty("--ry", ((e.clientX / innerWidth - 0.5) * 34).toFixed(1) + "deg");
    g.style.setProperty("--rx", ((0.5 - e.clientY / innerHeight) * 24).toFixed(1) + "deg");
  });
  ["pointerup", "pointercancel", "pointerleave"].forEach(k =>
    $("oro").addEventListener(k, () => {
      const g = $("oro").querySelector(".gt");
      if (g) {
        g.classList.remove("tk");
        g.style.setProperty("--rx", "0deg");
        g.style.setProperty("--ry", "0deg");
      }
    })
  );
  addEventListener("hashchange", oroVia);
  addEventListener(
    "keydown",
    e => {
      if (e.key === "Escape" && !$("oro").hidden) {
        e.stopImmediatePropagation();
        oroVia();
      }
    },
    true
  );
  // Carte vinte e non ancora viste: si aprono da sole entrando nel Diary. Le carte base no: quelle si vedono già quando droppi.
  const oroNuove = () => {
    if (!$("tu").classList.contains("on") || !$("oro").hidden) return;
    const v = oroVis(),
      /* le carte viste prima delle versioni erano segnate col solo nome */
      /* quelle prese con un tocco (senza voti e senza dono) le ha già viste nel DROP */
      L = mieOro().filter(c => (c.x || c.d) && !v.includes(oroK(c)) && !(v.includes(c.a) && kC(c) === kDi(c.a)));
    if (recSi && !v.includes(oroK(recC()))) L.unshift(recC());
    if (L.length && !zero) oroApri(L, 0, true);
  };
  const drawOro = () => {
    const s = drSett(),
      P = punti(s),
      L = mieOro(),
      S = sigil();
    $("gdp").innerHTML = Array.from({ length: GDMAX }, (_, i) =>
      GOC.replace("<svg", `<svg class="${i < GDMAX - P.length ? "on" : ""}"`)
    ).join("");
    $("gdp").setAttribute("aria-label", `${GDMAX - P.length} Gold Drop da usare`);
    drawCu();
    drawLegD();
    drawAlbC();
    drawCat(false);
    ALBUM.forEach(([z, id]) => {
      const l = L.map((c, i) => [c, i]).filter(x => kTipo(x[0]) === z),
        s = S.filter(p => kTipo(p) === z);
      $(id).innerHTML =
        l
          .slice(0, 12)
          .map(x => btnH(...x))
          .join("") +
        s.map(p => `<div>${sigH(p, "si apre venerdì")}</div>`).join("");
      /* fila vuota: niente titolo. I posti da riempire sono nell'album */
      $(id).hidden = !$(id).children.length;
      $(id).previousElementSibling.style.display = $(id).hidden ? "none" : "";
    });
    if ($("gdp2").classList.contains("on")) drawGold();
  };
  const LUC =
    '<svg viewBox="0 0 16 20" aria-hidden="true"><path d="M3 8V5.5a5 5 0 0 1 10 0V8h.5A1.5 1.5 0 0 1 15 9.5v8a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 1 17.5v-8A1.5 1.5 0 0 1 2.5 8zm2.4 0h5.2V5.5a2.6 2.6 0 0 0-5.2 0z"/></svg>';
  setInterval(() => {
    if (document.hidden) return;
    document.querySelectorAll("#drw .gdb.on:not(.fix)").forEach(b => {
      const m = gdA(drSett() + b.dataset.gk + b.dataset.gd),
        t = b.querySelector("small");
      if (m) {
        if (t) t.textContent = m + " min";
      } else {
        b.disabled = true;
        b.classList.add("fix");
        b.innerHTML = LUC + "Ci credo";
      }
    });
  }, 5000);
  /* il tasto della puntata sotto a un drop: k "*" Gold Drop */ const gdBtn = (v, k, P) => {
    const q = P.find(p => p.id === v[0]),
      on = !!q,
      kk = q ? q.k : kDrop(v[0]) || kRaro(primo(v)),
      no = !on && (P.some(p => p.a === primo(v)) || P.length >= GDMAX),
      m = on ? gdA(drSett() + k + q.i) : 0;
    return `<button type="button" class="gdb${on ? " on" : ""}${on && !m ? " fix" : ""}" data-gd="${on ? q.i : v[0]}" data-gk="${k}" aria-pressed="${on}"${no || (on && !m) ? " disabled" : ""}>${on && !m ? LUC : GOC}${on ? `Ci credo${m ? `<small>${m} min</small>` : ""}` : GK[k]}<em class="k-${kk}">${KN[kk]}</em></button>`;
  };
  /* le clip droppate in DROP CURIOSITY, da rivedere: la carta base l'hanno già data */ const drawCc = () => {
    const L = drClip(dr.filter(x => x[10] === ":")).slice(0, 40);
    $("drcw").hidden = !L.length;
    $("drc").innerHTML = L.map(i => `<div class="pw">${cuCard(CU[i], i)}</div>`).join("");
  };
  const drRiga = () => {
    const s = drSett(),
      PP = [["*", punti(s)]];
    return [...drOra(dr).map(x => x.slice(11)), ...PP.flatMap(([, P]) => P.map(p => p.id))]
      .filter((x, i, a) => a.indexOf(x) === i)
      .map(byId)
      .filter(Boolean)
      .sort(piu)
      .map(
        v =>
          `<div class="pw">${cardF(v)}<div class="gdd">${PP.map(([k, P]) => gdBtn(v, k, P)).join("")}</div></div>`
      )
      .join("");
  };
  document.addEventListener("click", e => {
    const g = e.target.closest("[data-gd]");
    if (g) {
      e.preventDefault();
      const id = g.dataset.gd,
        z = g.dataset.gk,
        /* il DROP da cui l'hai droppato va in coda all'id: decide quale carta vinci */
        su = !dr.includes(drSett() + z + id),
        kk = su && kDrop(id),
        k = drSett() + z + id + (kk ? "__" + kk : "");
      if (su ? punti(drSett()).length >= GDMAX : !gdA(k)) {
        drawDr();
        return;
      }
      if (su) gdSu(k, Date.now());
      localStorage.setItem("jerks-drd", "1");
      navigator.vibrate && navigator.vibrate(su ? [12, 40, 25] : 10);
      const x = $("drl").scrollLeft,
        xc = $("drc").scrollLeft;
      drSalva(su ? [k, ...dr] : dr.filter(y => y !== k));
      if (!su) gdSu(k, 0);
      $("drl").scrollLeft = x;
      $("drc").scrollLeft = xc;
      window.zapDrPush && window.zapDrPush();
      return;
    }
    const o = e.target.closest("[data-oro]");
    if (o) {
      oroApri(mieOro(), +o.dataset.oro);
      return;
    }
    const u = e.target.closest("[data-cuo]");
    if (u) {
      oroApri(cuVinte(), +u.dataset.cuo);
      return;
    }
    const w = e.target.closest("[data-cup]");
    if (w) oroApri(pubC, +w.dataset.cup);
    const q = e.target.closest("[data-orp]");
    if (q) oroApri(pubO, +q.dataset.orp);
  });
  /* "Artisti più droppati" (nome deciso da Luca, 25 dic 2026): in ordine del loro pezzo con più mi piace, come ogni elenco. Prima contava una crescita calcolata da noi sui numeri di YouTube, che le sue regole vietano. Il punk e l'indietano hanno la loro classifica. */
  // Copertina di un artista in classifica. oro.json, posto 13: [area utile della foto x0,y0,x1,y1, luce, contrasto, lato del numero (0 sinistra, 1 destra, +2 = viso troppo grande, numero piccolo davanti)], fatto da oro/v84/bars.py; se manca si usano i valori della carta.
  const copertina = (a, vs, i) => {
    const c = CA[a],
      H = 133.33,
      n = i + 1,
      p = a.split(" ").reduce((m, w) => Math.max(m, w.length), 0),
      z = p > 13 ? 7.8 : p > 11 ? 8.5 : p > 9 ? 9.6 : p > 7 ? 11.2 : 12.8,
      num = `<span class="no2${n > 9 ? " kdu" : ""}">${n}</span>`;
    let st = c ? "--lu:.66;--co:1.12" : "",
      f = "",
      su = "",
      dav = 0,
      cl = "";
    if (c && c.length > 3 && EMBED) {
      const [, , m, x, y, w, b] = c,
        [u0, v0, u1, v1, lu = b, co = c[12] || 1, la = 0] = c[13] || [0, 0, 1, 1];
      // il viso (un terzo del ritaglio, a .617*.73 della sua altezza) sta sempre nello stesso punto e della stessa misura; se la foto non arriva ai bordi si ingrandisce quanto basta
      const cx = x + w / 2,
        cy = y + (0.45 * w) / 0.95,
        iw = Math.max((132 * 0.95) / w, H / (v1 - v0), 100 / (u1 - u0)),
        ih = iw,
        L = Math.min(-u0 * iw, Math.max(100 - u1 * iw, (la % 2 ? 40 : 60) - cx * iw)),
        T = Math.min(-v0 * ih, Math.max(H - v1 * ih, 57 - cy * ih)),
        q = v => v.toFixed(1) + "cqw",
        mw = w * iw,
        im = `<img alt="" loading="lazy" referrerpolicy="no-referrer" src="${fotoU(c)}" style="${fotoP(c)}width:${q(iw)};height:${q(ih)};left:${q(L)};top:${q(T)}">`;
      st = `--lu:${lu.toFixed(2)};--co:${co.toFixed(2)};--m:url(oro/s/${String(m).padStart(3, "0")}.webp?2);--mx:${q(L + x * iw)};--my:${q(T + y * ih)};--mw:${q(mw)};--mh:${q(mw / 0.95)}`;
      f = im;
      dav = la > 1 || n > 9;
      cl = (la % 2 ? " kdx" : "") + (dav ? " kpi" : "");
      su = `<span class="kfo ksu">${im}</span>`;
    } else
      f = c
        ? c.length && EMBED
          ? fotoI(c, 0, 1)
          : ""
        : figImg(a, vs).replace(
            /mqdefault(\.jpg")/,
            "maxresdefault$1 onload=\"if(this.naturalWidth<200)this.onerror()\" onerror=\"this.onload=this.onerror=null;this.src=this.src.replace('maxres','mq')\""
          );
    return `<button type="button" class="adr${su ? cl : c ? " kns kpi" : " kns"}" data-art="${esc(a)}"><span class="ai" style="${st};--z:${z}cqw"><span class="kfo">${f}</span><i class="kti"></i>${dav ? su + num : num + su}<b>${esc(a)}</b></span></button>`;
  };
  const drawAp = () => {
    const A = ARTS(),
      fuoriLava = new Set(V.map(primo)),
      /* qui solo chi ha un video scelto per i DROP: l'album è più largo */ droppati = new Set(
        V.concat(VN.filter(v => v[10] === "Indietano" && !v[19]))
          .filter(v => v[16])
          .map(primo)
      ),
      dei = z =>
        posti()
          .map(x => x[0])
          .filter(a => droppati.has(a) && (z === "az" ? tipo(a) === z || NPL.a.has(nomeP(a)) : tipo(a) === z && (z || fuoriLava.has(a))))
          .slice(0, 30),
      riga = (el, t, L, c, g, h = "#droppati") => {
        L = L.filter(a => A.has(a) && !NODROP.test(a));
        const C = L.map((a, i) => copertina(a, A.get(a), i));
        $(g).innerHTML = C.join("");
        {
          const t = { dpk: "dpt", dpz: "dpu" }[g];
          if (t) $(t).hidden = !C.length;
        }
        if (L.length < 3) {
          el.hidden = true;
          return;
        }
        el.innerHTML =
          capo(t, h) + `<div class="t10r" style="--c:${c}">${C.slice(0, FILA).join("")}${fin(h, "adr", "ai")}</div>`;
        el.hidden = false;
      };
    riga($("apd"), "Artisti più droppati", dei(""), "#21e27c", "dpa");
    const p = $("apk");
    if (p) riga(p, "Punk più droppati", dei("pk"), "#ff4f9a", "dpk", "#droppati/punk");
    const n = $("apn");
    if (n) riga(n, "Lava Music più droppati", dei("az"), "#35b6f7", "dpz", "#droppati/lava");
  };
  // Gold Top: la puntata di ogni settimana sta anche in gold/{settimana_utente}, che le regole Firestore chiudono quando la settimana finisce. Chi ha vinto si ricava da lì, contando le puntate: nessuno se lo può scrivere da solo.
  let datiSi;
  const datiP = new Promise(z => (datiSi = z));
  let pubO = [],
    pubC = [],
    /* le sue carte base prima degli scambi, e il suo registro */ pubB = [],
    pubR = null;
  let cuGiro = 0;
  const cuPub = () => {
    $("pogu").innerHTML = pubC.map((c, i) => `<button type="button" data-cup="${i}" aria-label="Carta base: ${esc(nomeC(c.a))}">${cuH(c)}</button>`).join("");
    $("pog4").hidden = !pubC.length;
    drawAlbP();
  };
  let scP = null;
  window.zapOro = {
    fusH,
    via: () => {
      gdt = {};
      localStorage.removeItem("jerks-gdt");
    },
    fissa: (v, k = "*") => {
      const s = drSett();
      drSalva([...v.map(i => s + k + i), ...dr.filter(x => !(x[10] === k && x.startsWith(s)))], 1);
    },
    sett: drSett,
    ids: () => punti(drSett()).map(p => p.i),
    /* le carte base di un altro utente: la riga la scrive lui nel suo profilo (zapDr.pub), quindi passano solo artisti che hanno davvero un posto */
    cuMostra: L => {
      let o = {};
      try {
        o = JSON.parse(((Array.isArray(L) ? L : []).find(x => String(x).startsWith(TENS + "?")) || "").slice(11) || "{}") || {};
      } catch (_) {}
      const n = (cuGiro += 1);
      pubC = pubB = [];
      pubR = null;
      $("pog4").hidden = true;
      czP.then(() => {
        if (n !== cuGiro) return;
        const P = new Set(cuPosti().map(x => x[0]));
        pubB = Object.entries(o)
          .filter(([a, i]) => (P.has(a) || CA[a]) && /^[\w-]{11}$/.test(i))
          .reverse()
          .map(([a, id]) => ({ a, id, cu: 1 }));
        pubC = regolaB(pubB, pubR);
        cuPub();
      });
    },
    voti: () => datiP.then(() => GDV),
    chiuse,
    chiudi: (s, D) => {
      GDV[s] = verdetto(D, (GDV[setPiu(s, -7)] || {}).n || {});
      localStorage.setItem("jerks-gdv2", JSON.stringify(GDV));
      CRE.vinti = vintiDa(GDV);
      tieni();
      if ($("gdp2").classList.contains("on")) drawGold();
      if ($("tu").classList.contains("on")) {
        drawDr();
        oroNuove();
      }
    },
    vinti: () => datiP.then(() => CRE.vinti || {}),
    dono: daDono,
    /* chiave di una carta: "Geolier|lava" */ chiave: oroK,
    /* la carta vinta con una puntata di una settimana chiusa (id con o senza coda), o null */
    carta: (s, r) => {
      const [id, k] = idK(r),
        q = (CRE.vinti[s] || {})[id];
      return q ? { a: q[0], k: k || kRaro(q[0]), x: q[1], t: q[2], mi: q[3], w: q[4], id, s } : null;
    },
    /* le mie carte ricevute: se sono nuove si aprono da sole nel Diary, come quelle vinte */
    doni: L => {
      const D = L.filter(x => x.i !== REC).map(daDono),
        r = D.length < L.length;
      if (r === recSi && D.map(oroK).join() === DONI.map(oroK).join()) return;
      DONI = D;
      recSi = r;
      tieni();
      if ($("gdp2").classList.contains("on")) drawGold();
      if ($("tu").classList.contains("on")) {
        drawOro();
        oroNuove();
      }
    },
    /* quelle da regalare: tutte, coi doppioni segnati */
    /* una carta d'esempio, fronte: la gira Droppino (goccia.js) */ una: () => {
      const p = posti()[0];
      return p ? oroH({ ...daV(p[1], ""), a: p[0] }, 0) : "";
    },
    /* le carte si disegnano una volta sola; mentre scrivi si nascondono e basta. Prima a ogni lettera si rifacevano tutte e le immagini ripartivano da capo */
    /* la carta che si dona due volte sola */ rec: REC,
    scelta: ha => {
      precarte();
      return [recC(), ...mieOro()]
        .filter(c => !ritirato(c.a))
        .map(
          (c, i) =>
            `<button type="button" data-dona="${esc(c.id)}__${kC(c)}" data-a="${esc(c.a)}" data-n="${esc(c.a)} ${KN[kC(c)]}"${ha.has(oroK(c)) ? ' disabled aria-label="' + esc(c.a) + " " + KN[kC(c)] + ', ce l\'ha già"' : ' aria-label="' + esc(c.a) + " " + KN[kC(c)] + '"'}>${oroH({ ...c, d: 0 }, i)}</button>`
        )
        .join("");
    },
    filtra: (el, t) => {
      const n = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim(),
        q = n(t);
      let v = 0;
      el.querySelectorAll("[data-dona]").forEach(b => {
        b.classList.remove("si");
        b.hidden = !!q && !n(b.dataset.a).includes(q);
        v += !b.hidden;
      });
      return v;
    },
    /* il registro degli scambi: r = null quando si esce */
    registro: r => {
      const t = r ? JSON.stringify({ c: r.c || {}, h: r.h || {} }) : "";
      if (t === (localStorage.getItem("jerks-ct") || "")) return;
      REG = t ? JSON.parse(t) : null;
      if (!t) scRip({});
      else Object.assign(REG.c, RIP);
      if (t) localStorage.setItem("jerks-ct", t);
      else localStorage.removeItem("jerks-ct");
      fusTra();
      if ($("gdp2").classList.contains("on")) drawGold();
      if ($("tu").classList.contains("on")) {
        drawOro();
        dvLivello();
        oroNuove();
      }
    },
    /* ce l'ho nell'album? anche quelle che nel registro non ci sono, vinte al gioco */ scHo: () => [...mieOro(1).map(oroK), ...cuVinte(1).map(c => scB(c.a)), ...fusMie().map(c => scF(c.a, c.b))],
    /* le carte di un registro pronte per il tavolo (scambi.js), con le gocce di oggi */
    scCarte: (r, G) =>
      Object.keys((r && r.c) || {})
        .map(k => [k, k.slice(0, k.lastIndexOf("|")), scM(k)])
        .filter(([, a, m]) => !a.split(m === "fus" ? " × " : "|").some(x => ritirato(x)))
        .map(([k, a, m]) => {
          const g = gocceN(G[a] || 1);
          if (m === "fus") {
            const { a: x, b: y } = fusOrd({ a: a.split(" × ")[0], b: a.split(" × ")[1] });
            return { a: k, h: fusH(x, y, "").replace(gocceF(x, y), g) };
          }
          return { a: k, h: (m === "cur" ? cuH({ a, id: r.c[k] }) : cartaH(m, a, { g: 1 })).replace(gocceH(a), g) };
        }),
    /* Carte base e Fusioni mie che nel registro non ci sono ancora: {carta: video}. "rip" = cedute e poi riprese */
    scNuove: () =>
      Promise.all([datiP, czP]).then(() => {
        if (zero) return { n: {}, rip: {} };
        const C = (REG && REG.c) || {},
          H = (REG && REG.h) || {},
          n = { ...RIP };
        [...cuPrese(1).map(c => [scB(c.a), c.id]), ...fusFatte().map(c => [scF(c.a, c.b), c.id])].forEach(([k, i]) => C[k] || H[k] || n[k] || (n[k] = i));
        return { n, rip: { ...RIP } };
      }),
    scFatte: o => scRip(Object.fromEntries(Object.entries(RIP).filter(([k, i]) => o[k] !== i))),
    /* tutte quelle che esistono: le legge aggiorna/carte.py per "pubblico/basi", così nessuno si inventa una carta */
    scTutte: () => Promise.all([datiP, czP]).then(() => [...cuPosti().map(([a]) => scB(a)), ...fusTutte().map(c => scF(c.a, c.b))]),
    scambi: () => {
      const metti = (e, casa) =>
        new Promise((si, no) => {
          e.onload = si;
          e.onerror = () => (e.remove(), no(Error("scambi")));
          casa.append(e);
        });
      return (scP =
        scP ||
        Promise.all([
          datiP,
          metti(Object.assign(document.createElement("link"), { rel: "stylesheet", href: con("scambi.css") }), document.head),
          metti(Object.assign(document.createElement("script"), { src: con("scambi.js") }), document.body)
        ]).then(
          () => window.DRPSC,
          e => {
            scP = null;
            throw e;
          }
        ));
    },
    mostra: (V, D, R) => {
      let L = [...(V || [])];
      (D || []).filter(x => x.i !== REC).map(daDono).forEach(x => L.some(c => oroK(c) === oroK(x)) || L.push(x));
      L = regola(L, R);
      pubO = L;
      if (R) {
        const n = cuGiro;
        pubR = R;
        czP.then(() => {
          if (n !== cuGiro) return;
          pubC = regolaB(pubB, pubR);
          cuPub();
        });
      }
      $("pogw").hidden = !pubO.length;
      drawAlbP();
      ALBUM.forEach(([z, , id, w]) => {
        const h = pubO
          .map((c, i) => (kTipo(c) === z ? `<button type="button" data-orp="${i}" aria-label="Gold Drop: ${esc(nomeC(c.a))}">${oroH(c, i)}</button>` : ""))
          .join("");
        $(id).innerHTML = h;
        $(w).hidden = !h;
      });
    }
  };
  /* La carta in regalo per il 2027 (regalo.js, lo accende account.js a chi ha il biglietto). Mai sopra a un video, a una finestra o a un'altra scena: aspetta che la Home sia libera */
  {
    let pronto = null,
      parte = 0;
    const carica = () =>
        (pronto ||= new Promise((si, no) => {
          const l = document.createElement("link"),
            s = document.createElement("script");
          l.rel = "stylesheet";
          l.href = con("regalo.css");
          s.src = con("regalo.js");
          l.onload = () => document.body.append(s);
          s.onload = si;
          l.onerror = s.onerror = () => ((pronto = null), no(Error("regalo.js")));
          document.head.append(l);
        })),
      libero = () =>
        V.length &&
        !document.hidden &&
        /^(#home|#diary)?$/.test(location.hash) &&
        !document.querySelector("#zap.on,.modal.on,.sheet:not([hidden]),#oro:not([hidden]),#fus:not([hidden]),#cuv:not([hidden]),#in,#gcs,#bv,#uvo,#leg,#drp"),
      apri = (scegli, prova) =>
        Promise.all([carica(), oroP]).then(() => {
          if (!prova && !libero()) return zapOro.regalo.apri(scegli);
          const mie = new Set(prova ? [] : mieOro().map(oroK));
          DRPRGL({
            carte: postiK().filter(([a, v, k]) => !ritirato(a) && kDisp(a).includes(k)).map(([, v, k]) => ({ ...daV(v, ""), k })),
            ha: mie,
            chiave: oroK,
            html: oroH,
            prova,
            scegli: prova ? async () => "" : c => scegli({ a: c.a, i: c.id + "__" + c.k }),
            fatta: c => {
              /* si apre come una carta vinta e va al suo posto nell'album, anche dalla Home. Se nel Diary si è già aperta da sola, basta quella */
              if (!$("oro").hidden) return;
              oroApri([c], 0, true);
              $("oro").dataset.alb = 1;
            }
          });
        });
    window.zapOro.regalo = {
      ora: () => uoOra(),
      apri: scegli => {
        clearInterval(parte);
        parte = setInterval(() => {
          if (!libero()) return;
          clearInterval(parte);
          apri(scegli).catch(() => {});
        }, 400);
      },
      via: () => clearInterval(parte)
    };
    /* Luca la prova quando vuole da #regalo: non salva niente */
    const prova = () => {
      if (location.hash !== "#regalo") return;
      if (!zero) return void location.replace("#home");
      history.replaceState(null, "", "#home");
      dispatchEvent(new Event("hashchange"));
      setTimeout(() => apri(null, 1).catch(() => {}), 300);
    };
    addEventListener("hashchange", prova);
    /* l'account può arrivare dopo la pagina */ if (location.hash === "#regalo") {
      let n = 0;
      const t = setInterval(() => {
        if (location.hash !== "#regalo" || ++n > 40) clearInterval(t);
        if (zero || n > 40) prova();
      }, 250);
    }
  }
  window.zapOro.tutte = () => posti().map(([a, v]) => daV(v, ""));
  window.zapOro.di = r => {
    const [i, k] = idK(r),
      v = byId(i);
    return v ? { ...daV(v, ""), k: k || kRaro(primo(v)) } : null;
  };
  /* Gold Top. Il podio (Luca, 1 gen 2027: "quando prendi un sacco di carte là vai a finire, quello è importante"): i primi tre hanno un manifesto a testa, oro, cromo e bronzo, con le loro carte vere che si aprono a ventaglio.
     L = [{n: nickname, c: carte, mio}], in ordine. In Home solo il podio; tutti = la pagina "Gold Top 50", dove dal quarto in giù è un elenco. Un posto vuoto si dice libero, mai nomi finti */
  /* x.f = la forza (gara.js); manca finché le regole Firestore nuove non ci sono, e allora resta la classifica delle sole carte */
  const gtN = (n, uno, tanti) => `<span><b>${n}</b> ${n === 1 ? uno : tanti}</span>`,
    gtQ = x => (x.f === undefined ? `<b>${x.c.length}</b> Gold Card` : (x.v ? gtN(x.v, "vittoria", "vittorie") : "") + (x.c.length ? gtN(x.c.length, "carta", "carte") : "")),
    gtF = x => (x.f === undefined ? "" : `<b class="gtf">${Math.round(x.f)}</b>`),
    gtV = c =>
      c
        .slice(0, 3)
        .map((x, k) => `<span>${oroH(x, k)}</span>`)
        .join("");
  const GTL = "#gioco"; // un posto libero si prende giocando
  let gtO = null; // le carte si disegnano, e il ventaglio si apre, quando ci arrivi: cinquanta mani tutte insieme pesano
  /* le carte vinte ai giochi, dalla riga "forza" di chi le ha: si tengono solo quelle che esistono */
  window.zapOro.daGiochi = K => {
    const P = new Map(postiK().map(([a, v, k]) => [a + "|" + k, [a, v, k]]));
    return [...new Set(K)].filter(k => P.has(k)).map(k => (([a, v, m]) => ({ ...daV(v, ""), a, k: m }))(P.get(k)));
  };
  /* mia = [Drop the silence, Skate Drop, carte]: i miei tre livelli. Ognuno porta dove si alza */
  const gtMia = m => {
    const V = [
      ["#gioco", "Drop the silence", "33, 226, 124"],
      ["#skate", "Skate Drop", "255, 138, 60"],
      ["#gold", "Carte", "240, 187, 68"]
    ];
    return `<div class="gtm">${V.map(([h, n, c], i) => (h === "#skate" && !document.querySelector('a[href="#skate"]') ? "" : `<a href="${h}" style="--c:${c};--h:${Math.round(m[i])}%"><b>${Math.round(m[i])}</b><span>${n}</span></a>`)).join("")}</div>`;
  };
  window.zapOro.top = (R, L, tutti, mia) => {
    const posto = i => {
      const x = L[i],
        n = `<i aria-hidden="true">${i + 1}</i>`;
      return `<div class="gtw">${
        x
          ? `<button type="button" class="gtp gt${i + 1}${x.mio ? " mio" : ""}" data-gp="${i}" aria-label="${i + 1}º posto: ${esc(x.n)}${x.f === undefined ? "" : ", forza " + Math.round(x.f)}, ${x.c.length} Gold Card">${n}<span class="gtv" aria-hidden="true"></span><span class="gtn"><span class="gta"></span><span><strong>${esc(x.n)}</strong><small>${gtQ(x)}</small></span>${gtF(x)}</span></button>`
          : `<a class="gtp gt${i + 1} lib" href="${GTL}">${n}<span class="gtn"><span><strong>Posto libero</strong><small>Prendilo ›</small></span></span></a>`
      }</div>`;
    };
    const riga = (x, i) =>
      `<button type="button" class="gtr${x.mio ? " mio" : ""}" data-gp="${i}"><i>${i + 1}</i><span class="gta"></span><span class="gtt"><strong>${esc(x.n)}</strong><small>${gtQ(x)}</small></span><span class="gtv" aria-hidden="true"></span>${gtF(x)}</button>`;
    R.innerHTML =
      `<div class="gtpo">${[0, 1, 2].map(posto).join("")}</div>` +
      (tutti && mia ? gtMia(mia) : "") +
      (tutti
        ? `<div class="gtel">${L.slice(3)
            .map((x, k) => riga(x, k + 3))
            .join("")}${L.length > 2 && L.length < 50 ? `<a class="gtr lib" href="${GTL}"><i>${L.length + 1}</i><strong>Posto libero</strong><small>Prendilo ›</small></a>` : ""}</div>`
        : "");
    gtO ||= new IntersectionObserver(
      E =>
        E.forEach(e => {
          if (!e.isIntersecting) return;
          const b = e.target;
          gtO.unobserve(b);
          b.querySelector(".gtv").innerHTML = gtV(b.gtc);
          requestAnimationFrame(() => requestAnimationFrame(() => b.classList.add("ape")));
        }),
      { rootMargin: "0px 0px -8% 0px" }
    );
    R.querySelectorAll("[data-gp]").forEach(b => {
      b.gtc = L[+b.dataset.gp].c;
      gtO.observe(b);
    });
  };
  /* COLLEZIONALE TUTTE, in alto in Home (Luca, 31 dic 2026: "una sezione dove vedere tutte le carte dalla home, con collezionare tutte", "fai vedere tutte le varie categorie", "mettile su proprio in risalto... le carte leggendarie che usciranno a mezzanotte"; prima: "le carte nuove, le carte più importanti", "un bel catalogo che ti fa venire voglia di cercarle, trovarle tutte"). Qui si vedono accese anche quelle che non hai: la voglia nasce dalla carta vera, il buco sta nell'album.
     Importanti = il loro pezzo con più mi piace, senza somme (regole di YouTube). Nuove = chi è entrato in DRP da meno tempo: il suo primo pezzo è il più recente.
     Leggero apposta: dieci carte, disegnate solo quando ci arrivi, e si muove solo quella in mezzo */
  const CTN = 10;
  /* [tasto, nome]: le Leggendarie davanti finché sono una novità */
  const CTCAT = [
    ["leg", "Leggendarie"],
    ["top", "Più importanti"],
    ["nuove", "Nuove"],
    ["cu", "Carte base"],
    ["fu", "Fusioni"],
    ["oro", "Gold"],
    ["trap", "Trap"],
    ["punk", "Punk"],
    ["lava", "Lava"]
  ];
  /* Le Leggendarie escono coi segreti (DRPUOVA, stessa mezzanotte e stesso orologio): se i segreti non sono pubblicati qui non si promette nessuna ora. Mai dire dove sono */
  const LEGG = Date.UTC(2026, 11, 31, 23), // mezzanotte in Italia
   
    legOra = () => uoOra(),
    legStato = () => (!window.DRPUOVA ? "poi" : legOra() < LEGG ? "conto" : "fuori"),
    legManca = () => {
      const s = Math.max(0, Math.ceil((LEGG - legOra()) / 1000)),
        z = n => String(n).padStart(2, "0");
      return `${z(Math.floor(s / 3600))}:${z(Math.floor(s / 60) % 60)}:${z(s % 60)}`;
    };
  /* Date.now e non legOra: qui uoOra non è ancora pronta */
  let ctQ = Date.now() < LEGG + 14 * 864e5 ? "leg" : "top",
    ctSt = "",
    ctL = [],
    ctI = -1,
    ctVicino = false,
    ctAn = 0;
  const ctPosti = () => {
    const P = posti();
    if (ctQ === "top") return P.slice(0, CTN);
    if (ctQ === "cu") {
      const o = new Map(P.map((p, i) => [p[0], i]));
      return cuPosti()
        .sort((a, b) => (o.get(a[0]) ?? 1e6) - (o.get(b[0]) ?? 1e6))
        .slice(0, CTN);
    }
    const m = (CAPITOLI.find(c => c[0] === ctQ) || [])[2];
    if (m) return postiK().filter(p => p[2] === m).slice(0, CTN);
    const primoG = new Map();
    DV.forEach(v => {
      const a = primo(v),
        g = primoG.get(a);
      if (v[15] && (!g || v[15] < g)) primoG.set(a, v[15]);
    });
    return P.sort((a, b) => ((primoG.get(a[0]) || "") < (primoG.get(b[0]) || "") ? 1 : -1)).slice(0, CTN);
  };
  const ctMezzo = () => {
    ctAn = 0;
    const r = $("cadr");
    if (!r) return;
    const m = r.scrollLeft + r.clientWidth / 2,
      K = [...r.children],
      l = K[0] ? K[0].offsetWidth : 1;
    let q = 0,
      d0 = 1e9;
    /* prima si misura tutto, poi si scrive: mai misure e stili alternati mentre scorre */
    const D = K.map(e => (e.offsetLeft + l / 2 - m) / l);
    D.forEach((d, i) => {
      if (Math.abs(d) < d0) [d0, q] = [Math.abs(d), i];
      const x = Math.max(-2, Math.min(2, d)),
        u = Math.min(1, Math.abs(x));
      K[i].style.transform = `rotateY(${(-x * 24).toFixed(1)}deg) scale(${(1 - u * 0.16).toFixed(3)})`;
      K[i].style.zIndex = 9 - Math.round(Math.abs(x) * 3);
      K[i].style.setProperty("--bu2", (u * 0.55).toFixed(2));
    });
    if (q !== ctI) {
      ctI = q;
      K.forEach((e, i) => e.classList.toggle("su", i === q));
      ctDice();
    }
  };
  const ctDice = () => {
    const x = ctL[ctI];
    if (!x) return;
    $("cadp").dataset.k = x.leg ? "leg" : x.b ? "fus" : ctQ === "cu" ? "cur" : x.k;
    if (x.leg) {
      const st = legStato();
      $("cadd").innerHTML = `<b>${esc(x.a)}</b><span>${x.c ? "Ce l'hai" : st === "fuori" ? "Sta dentro a un segreto di DRP" : "Leggendaria 2027"}</span>${x.c || st === "fuori" ? `<button type="button" class="btn" data-ctv="${ctI}">${x.c ? "Guardala" : "Vai a cercarla"}</button>` : ""}`;
      return;
    }
    if (x.b) {
      const F = x.f,
        vai = !x.c && !F.no.length && byId(F.id);
      /* ha le due carte: il tasto apre il pezzo, come nell'album. Si fonde lì sotto, se è in Top 50 */
      $("cadd").innerHTML = `<b>${esc(x.a)} e ${esc(x.b)}</b><span>${x.c ? "Ce l'hai" : esc(fusManca(F))}</span><button type="button" class="btn" ${vai ? `data-id="${F.id}"` : `data-ctv="${ctI}"`}>${x.c ? "Guardala" : vai ? "Apri il pezzo" : "Cosa serve"}</button>`;
      if (presto && vai) $("cadd").lastElementChild.style.visibility = "hidden";
      return;
    }
    $("cadd").innerHTML = `<b>${esc(x.a)}</b><span>${x.c ? "Ce l'hai" : x.s ? "Venerdì si scopre" : "Ti manca"}</span><button type="button" class="btn" data-ctv="${ctI}">${x.c ? "Guardala" : x.s ? "Com'è messa" : "Vai a prenderla"}</button>`;
    /* nascosto, non tolto: la fila non salta */ if (presto && !x.c && !x.s) $("cadd").lastElementChild.style.visibility = "hidden";
  };
  const drawCat = (daCapo = true) => {
    if (!ctVicino || !CA || !DV.length) return;
    $("cadp").classList.remove("via", "spe"); // si misura: devono esserci
    /* le clip Curiosity arrivano dopo */
    if ((ctQ === "cu" || ctQ === "fu") && !CZ.length) return void czP.then(() => CZ.length && (ctQ === "cu" || ctQ === "fu") && drawCat());
    const leg = ctQ === "leg",
      { M, L, S } = albFonti(ctQ === "cu");
    if (leg) {
      const mie = legMie()[2027] || [];
      ctL = Object.keys(LEG[2027]).filter(a => !ritirato(a)).map(a => ({ a, leg: 1, c: mie.includes(a) }));
    } else if (ctQ === "fu") {
      const T = [...fusTutte().map(f => [f, zero]), ...fusMie().filter(f => !ritirato(f.a) && !ritirato(f.b)).map(f => [fusOrd(f), true])].sort((x, y) => (y[0].l || 0) - (x[0].l || 0)).slice(0, CTN);
      if (!T.length) return;
      ctL = T.map(([f, c]) => ({ a: f.a, b: f.b, f, c }));
    } else {
      const T = ctPosti();
      if (!T.length) return;
      ctL = T.map(([a, v, k = kDi(a)]) => {
        const x = ctQ === "cu" ? a : a + "|" + k;
        return { a, v, k, c: M.has(x) ? L[M.get(x)] : null, s: S.has(x) };
      });
    }
    /* la prima sta in mezzo e le altre si aprono a ventaglio ai due lati: seconda a destra, terza a sinistra... */
    ctL = ctL.reduce((o, x, i) => (i % 2 ? [...o, x] : [x, ...o]), []);
    if (!$("cadr")) {
      $("cadp").innerHTML = `<div class="rowh"><h2>Le carte</h2><a class="seeall" href="#gold">L'album ›</a></div><div class="cadq" role="group" aria-label="Tipo di carta">${CTCAT.map(c => `<button type="button" data-q="${c[0]}">${c[1]}</button>`).join("")}</div><div class="cadl" id="cadl"></div><div class="cadw"><div class="cadr" id="cadr"></div></div><div class="cadd" id="cadd" aria-live="polite"></div>`;
      $("cadr").addEventListener("scroll", () => (ctAn = ctAn || requestAnimationFrame(ctMezzo)), { passive: true });
    }
    $("cadp")
      .querySelectorAll("[data-q]")
      .forEach(b => b.setAttribute("aria-pressed", b.dataset.q === ctQ));
    $("cadl").hidden = !leg;
    ctSt = legStato();
    if (leg)
      $("cadl").innerHTML = { poi: "<b>In arrivo</b>", conto: `<b>Escono a mezzanotte</b><time role="timer">${legManca()}</time>`, fuori: "<b>Sono uscite</b>" }[ctSt];
    const x = $("cadr").scrollLeft;
    $("cadr").innerHTML = ctL
      .map((x, i) => `<button type="button" data-ct="${i}" aria-label="${esc(x.b ? x.a + " e " + x.b : x.a)}: ${x.c ? "ce l'hai" : "ti manca"}">${x.leg ? DRPLEGG.mini(x.a, 2027, false).replace(/sizes="[^"]*"/g, 'sizes="(min-width:431px) 250px, 58vw"') : x.b ? fusH(x.a, x.b, x.f.t) : ctQ === "cu" ? cuH(x.c || { a: x.a, id: x.v[0] }, 0) : oroH(x.c || { ...daV(x.v, ""), k: x.k }, 0)}</button>`)
      .join("");
    const p = $("cadr").children[Math.floor((ctL.length - 1) / 2)];
    $("cadr").scrollLeft = daCapo ? p.offsetLeft + p.offsetWidth / 2 - $("cadr").clientWidth / 2 : x;
    ctI = -1;
    ctMezzo();
  };
  /* le chiama albFonti: si aggiorna quando cambiano le carte, ma solo se la sezione è già stata vista */
  const ctVai = x => {
    if (!x) return;
    if (x.leg) {
      if (x.c) DRPLEGG.esce(x.a, 2027, null, zero);
      else if (legStato() === "fuori") location.hash = "#segreti";
      return;
    }
    if (x.b) {
      const F = x.f;
      if (x.c) fusApri(F, 0);
      else fusApri({ ...F, co: 1 }, 0);
      return;
    }
    if (x.c) return oroApri([x.c], 0);
    const t = ctQ === "cu" ? "cu" : (CAPITOLI.find(c => c[2] === x.k) || ["oro"])[0];
    albJs().then(A => A.manca(t, x.a), () => {});
  };
  $("cadp").addEventListener("click", e => {
    const q = e.target.closest("[data-q]"),
      c = e.target.closest("[data-ct]"),
      v = e.target.closest("[data-ctv]");
    if (e.target.closest(".seeall")) gdTab(CAPITOLI.some(c => c[0] === ctQ) ? ctQ : "cu");
    else if (q) {
      if (q.dataset.q === ctQ) return;
      ctQ = q.dataset.q;
      drawCat();
      q.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
    } else if (v) ctVai(ctL[+v.dataset.ctv]);
    else if (c) {
      /* di lato la porta in mezzo, in mezzo la apre */
      if (+c.dataset.ct === ctI) ctVai(ctL[ctI]);
      else $("cadr").scrollTo({ left: c.offsetLeft + c.offsetWidth / 2 - $("cadr").clientWidth / 2, behavior: "smooth" });
    }
  });
  /* il conto alla rovescia cammina solo se lo vedi. A mezzanotte la fila cambia da sola */
  setInterval(() => {
    if (!ctVicino || document.hidden || ctQ !== "leg" || !$("cadr")) return;
    if (legStato() !== ctSt) return drawCat(false);
    const t = $("cadl").querySelector("time");
    if (t && $("cadp").classList.contains("vivo")) t.textContent = legManca();
  }, 1000);
  addEventListener("drp-uova", () => ctVicino && ctQ === "leg" && drawCat(false));
  addEventListener("resize", () => ctVicino && (ctAn = ctAn || requestAnimationFrame(ctMezzo)));
  datiP.then(() => {
    $("cadp").hidden = false;
    const o = new IntersectionObserver(
      E => {
        if (!E.some(e => e.isIntersecting)) return;
        o.disconnect();
        ctVicino = true;
        drawCat();
        /* fuori dallo schermo sta tutto fermo */
        new IntersectionObserver(E => $("cadp").classList.toggle("vivo", E[E.length - 1].isIntersecting)).observe($("cadp"));
        /* lontana, le carte non si disegnano proprio: sette carte in 3D pesavano su tutto lo scorrimento della Home */
        new IntersectionObserver(
          E => {
            const via = !E[E.length - 1].isIntersecting;
            $("cadp").classList.toggle("via", via);
            $("cadp").classList.toggle("spe", via && !$("cadp").querySelector(".dc, .lgf img:not(.tg)"));
          },
          { rootMargin: "400px 0px" }
        ).observe($("cadp"));
      },
      { rootMargin: "500px 0px" }
    );
    o.observe($("cadp"));
  });
  window.zapOro.accendi = () => {
    if (zero) return;
    zero = true;
    localStorage.setItem("jerks-zero", "1");
    gioPorta();
    drawOro();
  };
  const oroP = Promise.all([dati("oro"), dati("gocce"), dati("giococarte"), regole().catch(() => 0), dati("disegni").catch(() => 0)]).then(([o, g, l, , d]) => {
    DIS = d || {};
    GOCC = g || {};
    if (window.DRPGR) {
      window.DRPGR.gocce(id => GOCC[id.split("|")[1]] || 1);
      MOS = new Set(l || []);
    }
    return o || {};
  });
  /* chi aveva già droppato clip prima della carta base se le ritrova al primo avvio */ Promise.all([datiP, czP]).then(tieniOra);
  addEventListener("jerks-dati", () =>
    oroP.then(k => {
      CRE.vinti = vintiDa(GDV);
      CA = TOLTI.size ? Object.fromEntries(Object.entries(k).filter(([a]) => !ritirato(a))) : k;
      drawAp();
      datiSi();
      fusTop();
      if ($("mdp").classList.contains("on")) drawMiei();
      if ($("gdp2").classList.contains("on")) drawGold();
      if ($("tu").classList.contains("on")) {
        drawDr();
        /* le facce di "Chi ascolti" arrivano adesso */ drawDv();
        oroNuove();
      }
    })
  );
  const syncFav = () => {
    syncDr();
    const m = $("mfav");
    if (curV) {
      const f = isFav(curV);
      m.textContent = f ? "Salvato" : "Salva";
      m.classList.toggle("on", f);
    }
    const z = $("zfav");
    if (z && cur >= 0 && order.length) {
      const f = isFav(DZ[order[cur]][0]);
      z.classList.toggle("on", f);
      z.setAttribute("aria-pressed", f);
    }
  };
  localStorage.removeItem("jerks-t8");
  localStorage.removeItem("jerks-last");
  const cov = v =>
    (v && thumb(v[0])) ||
    '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M9 18V6l11-2v12" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="6.500" cy="18" r="2.500" fill="currentColor"/><circle cx="17.500" cy="16" r="2.500" fill="currentColor"/></svg>';
  const PIN =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.500l2.600 5.400 5.900.8-4.300 4.100 1 5.900-5.200-2.800-5.200 2.800 1-5.900L3.500 9.700l5.900-.8z" stroke-linejoin="round"/></svg>';
  const drawSong = () => {
    const id = localStorage.getItem("jerks-song");
    const v = id && byId(id);
    $("mysongt").textContent = v ? v[2] + " – " + v[1] : "scegli…";
    $("mysong").classList.toggle("on", !!v);
    $("songed").hidden = !v;
    $("mysongc").innerHTML = cov(v);
  };
  window.zapCov = id => cov(byId(id));
  const songPick = () => {
    $("sq").value = "";
    songList();
    $("spick").hidden = false;
  };
  const songList = () => {
    const q = $("sq").value.trim().toLowerCase();
    const F = fav.map(id => byId(id)).filter(Boolean);
    let L = q ? DV.filter(v => (v[1] + " " + v[2]).toLowerCase().includes(q)) : F.concat(V.filter(v => !fav.includes(v[0])));
    const seen = new Set();
    L = L.filter(v => !seen.has(v[0]) && seen.add(v[0])).slice(0, 60);
    const b = $("slist");
    b.innerHTML = "";
    if (!L.length) {
      b.innerHTML = '<p class="empty">Niente. Prova un altro nome.</p>';
      return;
    }
    L.forEach(v => {
      const r = document.createElement("button");
      r.type = "button";
      r.className = "srow";
      const t = document.createElement("b");
      t.textContent = v[1];
      const a = document.createElement("span");
      a.textContent = v[2] + (fav.includes(v[0]) ? " ♥" : "");
      r.append(t, a);
      r.addEventListener("click", () => {
        localStorage.setItem("jerks-song", v[0]);
        daSalvare("song");
        window.zapSong && window.zapSong(v[0]);
        drawSong();
        $("spick").hidden = true;
      });
      b.appendChild(r);
    });
  };
  $("sq").addEventListener("input", songList);
  $("mysong").addEventListener("click", () => {
    const id = localStorage.getItem("jerks-song");
    if (id && byId(id)) window.zapOpen(id);
    else songPick();
  });
  $("songed").addEventListener("click", songPick);
  window.zapSongDraw = drawSong;
  const drawFav = () => {
    const b = $("favs");
    if (!cardF || !$("tu").classList.contains("on")) return;
    const L = fav.map(id => byId(id)).filter(Boolean);
    $("sfav").textContent = L.length;
    $("myzap").hidden = !L.some(v => v[5] === "short" || v[16]);
    $("allh").hidden = !L.length;
    b.innerHTML = L.map(cardF).join("");
    $("sch").textContent = +(localStorage.getItem("jerks-chn") || 0);
    window.zapFavChanged && window.zapFavChanged(L);
    drawAlb();
    drawSong();
    drawDr();
    drawKc();
    drawDv();
  };
  /* IL DIARY COME PROFILO (Luca, 29 dic 2026: "farla diventare un profilo utente"). In cima chi sei, i tuoi numeri e il livello; sotto
     una pagina sola da scorrere: le schede le ha provate e non gli piacciono. Livello, serie e traguardi si calcolano solo da quello che l'utente sceglie (drop, artisti, concerti, amici), mai dai video guardati:
     YouTube vieta di premiare chi guarda. Niente di nuovo da salvare: tutto viene da dati che stanno già nell'account. */
  let dvA = [];
  const DVL = [
    [0, "In fila"],
    [5, "Sotto cassa"],
    [20, "Backstage"],
    [50, "Resident"],
    [100, "Headliner"],
    [250, "Hall of Fame"]
  ];
  /* porta a un punto della pagina: concerti, te, drop, carte, io, set */ const dvVai = (s, piano) =>
      $("dp-" + s).scrollIntoView({ block: "start", behavior: piano && !matchMedia("(prefers-reduced-motion:reduce)").matches ? "smooth" : "auto" }),
    dvApri = () => {
      window.zapAmiciRileggi && window.zapAmiciRileggi();
      window.DRPC && window.DRPC.diary();
    };
  const dvPezzi = () => [...new Set(dr.filter(x => x[10] === ":").map(x => x.slice(11)))],
    /* settimane di fila con almeno un drop; quella in corso conta solo se c'è già */ dvSerie = () => {
      const W = new Set(dr.filter(x => x[10] === ":").map(x => x.slice(0, 10))),
        qui = W.has(drSett());
      let s = qui ? drSett() : setPiu(drSett(), -7),
        n = 0;
      while (W.has(s)) {
        n++;
        s = setPiu(s, -7);
      }
      return { n, qui };
    },
    dvGen = v => (v[10] === "Indietano" || v[19] ? "Lava Music" : v[10]),
    dvConta = L => {
      const m = new Map();
      L.filter(Boolean).forEach(x => m.set(x, (m.get(x) || 0) + 1));
      return [...m].sort((a, b) => b[1] - a[1]);
    },
    dvGiorni = g => Math.round((Date.parse(g + "T12:00") - Date.parse(kcOggi() + "T12:00")) / 864e5),
    dvTra = g => {
      const n = dvGiorni(g);
      return n === 0 ? "Oggi" : n === 1 ? "Domani" : n < 0 ? (n === -1 ? "Ieri" : -n + " giorni fa") : "Tra " + n + " giorni";
    };
  /* La testata è una locandina: una foto sola, a tutta larghezza. La canzone scelta, o l'ultimo pezzo droppato, un mi piace, un artista preferito; a chi non ha ancora niente presta il pezzo del momento. */
  const dvDi = L =>
      (L || []).map(n => DV.filter(v => v[5] === "mv" && nomiV(v).includes(n)).sort(piu)[0]).filter(Boolean).map(v => v[0]),
    dvFondo = (q, L, riempi) => {
      const I = [...new Set(L)].filter(i => /^[\w-]{11}$/.test(i) && byId(i)).slice(0, 1);
      if (riempi && !I.length)
        DV.filter(v => v[5] === "mv" && dvGiorni(v[15]) > -30)
          .sort(piu)
          .some(v => I.push(v[0]));
      const k = EMBED && I.length ? I.join() : "";
      if (q.dataset.k === k) return;
      q.dataset.k = k;
      q.innerHTML = k ? `<img alt="" decoding="async" src="https://i.ytimg.com/vi/${k}/hq720.jpg">` : "";
      /* non tutti i video hanno la copertina grande */ q.querySelectorAll("img").forEach(m =>
        m.addEventListener("error", () => (m.src = m.src.replace("hq720", "mqdefault")), { once: true })
      );
    };
  window.zapFondo = (q, p) => dvFondo(q, [p.song, ...(p.dr || []).map(x => x.slice(11)), ...dvDi(p.al)].filter(Boolean));
  const dvGoc = q => `<i class="gc" aria-hidden="true" style="--p:${q ? Math.round(Math.max(0.12, Math.min(1, q)) * 100) : -6}%"></i>`;
  const dvLivello = () => {
    const n = dvPezzi().length,
      i = DVL.findLastIndex(x => n >= x[0]),
      p = DVL[i + 1],
      s = dvSerie(),
      da = DVL[i][0];
    $("dsd").textContent = n;
    $("dsdl").textContent = n === 1 ? "droppato" : "droppati";
    $("dsg").textContent = mieOro().length;
    $("dlv").innerHTML =
      /* la goccia si riempie fino al livello dopo */ dvGoc(p ? (n - da) / (p[0] - da) : 1) +
      `<b>${DVL[i][1]}</b><span>${p ? `${p[0] - n === 1 ? "Un drop" : p[0] - n + " drop"} e sei ${p[1]}` : "Più su non si va"}</span>` +
      (s.n > 1 && s.qui ? `<span>${s.n} settimane di fila</span>` : "");
    dvFondo($("dhp"), [localStorage.getItem("jerks-song"), ...dvPezzi().reverse(), ...fav, ...dvDi(alb)], true);
  };
  const dvNov = () => {
    const N = [],
      oggi = kcOggi(),
      miei = new Set(dvPezzi()),
      riga = (h, im, t, s, q, nuovo) =>
        `<a class="dn" href="${h}"${/^https/.test(h) ? ` data-id="${q}"` : ""}><span class="dni">${im}</span><span class="dnt"><b>${esc(t)}</b><span>${esc(s)}</span></span>${nuovo ? "<em>Nuovo</em>" : ""}</a>`;
    /* i concerti segnati, nelle due settimane prima */
    KC.filter(d => !d.x && d.g >= oggi && dvGiorni(d.g) < 15)
      .sort((a, b) => a.g.localeCompare(b.g))
      .slice(0, 2)
      .forEach(d => {
        const c = CNA.find(a => a.s === cnS(d.a));
        N.push([0, riga(c ? "#concerti/artisti/" + c.s : "#diary/concerti", c ? cnImg(c) : GOC, dvTra(d.g) + " vai a sentire " + d.a, [d.c, d.l].filter(Boolean).join(" · "))]);
      });
    /* cosa droppano gli amici: un pezzo a testa, il più piaciuto, meglio se non l'hai già droppato */
    dvA.forEach(a => {
      const L = drVid(drOra(a.p.dr)),
        v = L.find(v => !miei.has(v[0])) || L[0];
      if (v)
        N.push([
          1,
          riga(yt(v[0]), thumb(v[0]), (a.p.n || "Un amico") + " ha droppato " + v[1], v[2] + (L.length > 1 ? ` · e ${L.length === 2 ? "un altro" : "altri " + (L.length - 1)}` : ""), v[0])
        ]);
    });
    /* uscite dei tuoi artisti: quelli scelti, più quelli che hai droppato almeno due volte */
    const suoi = new Set([
        ...alb,
        ...dvConta(dvPezzi().map(byId).filter(Boolean).flatMap(nomiV))
          .filter(x => x[1] > 1)
          .map(x => x[0])
      ]),
      visti = new Set();
    DV.filter(v => (v[5] === "mv" || v[5] === "live" || v[5] === "sanremo") && dvGiorni(v[15]) > -15 && nomiV(v).some(n => suoi.has(n)))
      .sort((a, b) => b[15].localeCompare(a[15]) || piu(a, b))
      .forEach(v => {
        const n = nomiV(v).find(n => suoi.has(n));
        if (visti.has(n) || visti.size > 5) return;
        visti.add(n);
        N.push([2, riga(yt(v[0]), thumb(v[0]), v[2] + " – " + v[1], dvGiorni(v[15]) ? "Uscito " + dvTra(v[15]).toLowerCase() : "Uscito oggi", v[0], dvGiorni(v[15]) > -3)]);
      });
    /* chi ha appena scelto deve vedere subito qualcosa: se un suo artista non ha novità, il suo ultimo pezzo */
    if ($("tu").classList.contains("nuovo"))
      alb
        .filter(n => !visti.has(n))
        .slice(-6)
        .reverse()
        .forEach(n => {
          const v = DV.filter(v => v[5] === "mv" && primo(v) === n).sort((a, b) => b[15].localeCompare(a[15]))[0];
          if (v) N.push([2.5, riga(yt(v[0]), thumb(v[0]), v[1], n, v[0])]);
        });
    /* date dei tuoi artisti che non hai segnato */
    const date = new Set();
    CN.filter(d => alb.includes(d.a.artista) && d.g >= oggi && dvGiorni(d.g) < 61 && !d.x && !KC.some(k => !k.x && k.g >= oggi && cnS(k.a) === d.a.s)).forEach(d => {
      if (date.has(d.a) || date.size > 1) return;
      date.add(d.a);
      N.push([3, riga("#concerti/artisti/" + d.a.s, cnImg(d.a), d.a.artista + " suona a " + d.c, dvTra(d.g) + (d.l ? " · " + d.l : ""))]);
    });
    /* chi suona nella tua città, nei prossimi 30 giorni */ const qui = CI.c && cnS(CI.c),
      gia = new Set([...date].map(a => a.s));
    let nq = 0;
    if (qui)
      CN.filter(d => cnS(d.c) === qui && d.g >= oggi && dvGiorni(d.g) < 31 && !d.x).forEach(d => {
        if (nq > 2 || gia.has(d.a.s) || kcHo({ g: d.g, a: d.a.artista })) return;
        gia.add(d.a.s);
        nq++;
        N.push([4, riga("#concerti/artisti/" + d.a.s, cnImg(d.a), d.a.artista + " suona nella tua città", dvTra(d.g) + (d.l ? " · " + d.l : ""))]);
      });
    /* il racconto: dopo un concerto segnato */ const ra = KC.filter(d => !d.x && !d.v && d.g <= oggi && dvGiorni(d.g) > -31).sort((a, b) => b.g.localeCompare(a.g))[0];
    if (ra)
      N.push([0.5, riga("#diary/concerti", '<b class="dns">★</b>', "Com'è andato " + ra.a + "?", "Due righe e le stelle, resta nei tuoi ricordi.")]);
    const g = GDMAX - punti(drSett()).length;
    if (drOra(dr).length && g > 0 && window.zapOspite === false)
      N.push([5, riga("#diary/drop", GOC, g === 1 ? "Hai ancora un Gold Drop" : `Hai ancora ${g} Gold Drop`, "Punta su un pezzo della tua settimana. Vale fino a giovedì.")]);
    $("dnl").innerHTML =
      N.sort((a, b) => a[0] - b[0])
        .slice(0, 12)
        .map(x => x[1])
        .join("") +
      (alb.length < 3
        ? `<button type="button" class="dn" data-add="1"><span class="dni">${GOC}</span><span class="dnt"><b>Scegli i tuoi artisti</b><span>Quando esce qualcosa di loro lo trovi qui.</span></span></button>`
        : N.length
          ? ""
          : '<p class="empty">Nessuna novità, per ora.</p>');
  };
  const dvSuono = () => {
    const D = dvPezzi().map(byId).filter(Boolean),
      F = fav.map(byId).filter(Boolean),
      L = [...new Set([...D, ...F])],
      G = dvConta(L.map(dvGen)).slice(0, 4),
      tot = G.reduce((a, x) => a + x[1], 0),
      A = dvConta(D.flatMap(nomiV)).slice(0, 3);
    $("dgu").innerHTML =
      L.length < 5
        ? '<p class="empty">Droppa o salva cinque pezzi, poi ti diciamo che tipo sei.</p>'
        : `<div class="dgs">${G.map(([g, n]) => `<div style="--q:${(n / G[0][1]).toFixed(2)}"><span>${esc(g)}</span><b>${Math.round((n / tot) * 100)}%</b><i aria-hidden="true"><u></u></i></div>`).join("")}</div>` +
          (A.length > 1 && A[0][1] > 1 ? `<p class="dga">Alla fine torni sempre da <b>${A.map(x => esc(x[0])).join(", ").replace(/, ([^,]+)$/, "</b> e <b>$1")}</b>.</p>` : "");
  };
  const dvTrag = () => {
    const n = dvPezzi().length,
      gen = new Set(dvPezzi().map(byId).filter(Boolean).map(dvGen)).size,
      T = [
        ["Primo drop", n, 1],
        ["10 drop", n, 10],
        ["50 drop", n, 50],
        ["4 settimane di fila", dvSerie().n, 4],
        ["5 generi droppati", gen, 5],
        ["Prima Gold Card", mieOro().length, 1],
        ["5 artisti preferiti", alb.length, 5],
        ["3 amici su DRP", dvA.length, 3],
        ["Primo live raccontato", krL().length, 1]
      ].sort((a, b) => (b[1] >= b[2]) - (a[1] >= a[2])),
      k = T.filter(x => x[1] >= x[2]).length;
    $("dtn").textContent = k + "/" + T.length;
    $("dtr").innerHTML = T.map(
      ([t, x, y]) =>
        `<li${x >= y ? ' class="si"' : ""}>${dvGoc(x / y)}<b>${t}</b>${x >= y ? "" : ` <small>${x}/${y}</small>`}</li>`
    ).join("");
  };
  /* la vernice attorno alle foto del Diary, mio e degli altri: che cosa e di che colore. La disegna liquido.js; le liste le scrivono in tanti (qui, account.js, commenti.js), quindi si guarda la pagina */
  const LQ = [
      [".avb, .me > .av", "verde", 1],
      ["#kra > .krd.tik", "verde", 1],
      [".krg .krd.tik, .rl, #dral .c > .th, #favs .c > .th", "cromo"],
      [".dni, #drl .c > .th, #pdrl .c > .th", "verde"],
      [".album .fi", "verde", 1],
      ["#drc .c > .th", "giallo"]
    ],
    lqMetti = () => {
      for (const q of [$("tu"), $("pub")])
        for (const [s, c, g] of LQ)
          q.querySelectorAll(s).forEach(e => {
            if (e.dataset.lq) return;
            if (g) e.dataset.lqg = 1;
            e.dataset.lq = c;
          });
    };
  for (const q of ["tu", "pub"]) new MutationObserver(lqMetti).observe($(q), { childList: true, subtree: true });
  lqMetti();
  /* IL DIARY DI CHI È APPENA ENTRATO (1 gen 2027): niente zeri e niente riquadri vuoti. Finché non ha droppato, salvato, segnato o vinto qualcosa vede le
     Leggendarie, il suo album e "Chi ascolti": tocca le facce e le novità arrivano subito sotto. Al primo gesto la pagina torna intera. Lo stile è in lancio.css, #tu.nuovo */
  const dvNuovo = () => {
      const q = $("tu"),
        n = !dr.length && !fav.length && !KC.length && !krL().length && !mieOro().length && !dvA.length && !localStorage.getItem("jerks-song");
      q.classList.toggle("nuovo", n);
      q.classList.toggle("osp", window.zapOspite !== false);
      $("chiw").hidden = !n;
      /* le novità stanno sotto a chi le fa arrivare */
      if (n !== ($("dnz").parentNode !== $("dp-te"))) n ? $("chiw").after($("dnz")) : $("sor").after($("dnz"));
      if (n) chiDis();
      /* "Chi hai visto?": dietro c'è un palco vero: Ultimo a Tor Vergata, o l'Arena di Verona */
      const l = n && EMBED && ["j_S6CbZVuj4", "xnZZYAie-LE"].find(byId);
      l && q.style.setProperty("--palco", `url(https://i.ytimg.com/vi/${l}/hq720.jpg)`);
    },
    chiDis = () => {
      const F = window.DRPFACCE,
        A = F ? F.arts().slice(0, 8) : [],
        L = [...A, ...alb.filter(a => !A.includes(a))],
        k = L.join("|");
      if (!A.length) return ($("chiw").hidden = true);
      if ($("chil").dataset.k !== k) {
        $("chil").dataset.k = k;
        $("chil").innerHTML =
          L.map(a => `<button type="button" class="cgo" data-chi="${esc(a)}"><span><i>${F.viso(a)}</i></span><b>${esc(a)}</b></button>`).join("") +
          '<button type="button" class="cgo piu" data-add="1" aria-label="Altri artisti"><span><i></i></span></button>';
      }
      $("chil").querySelectorAll("[data-chi]").forEach(b => b.setAttribute("aria-pressed", alb.includes(b.dataset.chi)));
    };
  $("chil").addEventListener("click", e => {
    const b = e.target.closest("[data-chi]");
    if (!b) return;
    const a = b.dataset.chi;
    if (!alb.includes(a) && alb.length > 19) return;
    setAlb(alb.includes(a) ? alb.filter(x => x !== a) : [...alb, a]);
  });
  const drawDv = () => {
    if (!cardF || !$("tu").classList.contains("on")) return;
    dvNuovo();
    dvLivello();
    dvNov();
    dvSuono();
    dvTrag();
    $("dsh").hidden = window.zapOspite !== false;
    window.zapSimili && window.zapSimili();
  };
  let dvU = false;
  /* chi esce non lascia a metà un racconto sullo schermo di chi entra dopo */ window.zapDiary = u => {
    if (dvU !== !!u) {
      krMie = null;
      krChiede = 0;
    }
    if (dvU && !u) drawKr(null);
    else if (u && ctAperto() && !$("krok")) drawKr();
    dvU = !!u;
    drawDv();
  };
  /* gli amici li porta account.js: [{id, p: profilo}], null se non è entrato nessuno */
  window.zapAmici = L => {
    dvA = L || [];
    $("dsa").hidden = !L;
    $("dsan").textContent = dvA.length;
    $("dsal").textContent = dvA.length === 1 ? "amico" : "amici";
    drawDv();
  };
  $("tu").addEventListener("click", e => {
    const b = e.target.closest("[data-dv]");
    if (b) dvVai(b.dataset.dv, true);
  });
  $("dset").addEventListener("click", () => dvVai("set", true));
  let alb = [];
  try {
    /* chi è escluso o ritirato sparisce anche dai preferiti già scelti */ alb = JSON.parse(localStorage.getItem("jerks-al") || "[]").filter(a => typeof a === "string" && !FUORI.test(a));
  } catch (_) {}
  const ALIAS = { Masini: "Marco Masini", Sangiovanni: "sangiovanni" };
  const NOART = /^Sanremo$/i;
  let ARTM = null;
  const ARTS = () => {
    if (ARTM && ARTM._n === DV.length) return ARTM;
    const m = new Map();
    DV.forEach(v => {
      const raw = (v[2] || "").trim();
      if (!raw) return;
      const parts = raw
        .split(/\s*(?:,|&|\+|\bvs\.?\b|\bfeat\.?\b)\s*/i)
        .map(x => x.trim())
        .filter(Boolean);
      const seen = new Set();
      parts.forEach(p => {
        const a = ALIAS[p] || p;
        if (NOART.test(a) || seen.has(a)) return;
        seen.add(a);
        if (!m.has(a)) m.set(a, []);
        m.get(a).push(v);
      });
    });
    m._n = DV.length;
    ARTM = m;
    return m;
  };
  const FW = { mv: 6, sanremo: 5, talk: 4, story: 4, live: 3, short: 1 };
  const figCache = {};
  const figImg = (a, vs) => {
    if (!EMBED) return "";
    if (CA[a] && CA[a].length) return fotoI(CA[a], CA[a].length === 3 ? 900 : 400);
    if (!(a in figCache)) {
      const c = vs
        .filter(x => !x[0].startsWith("tt:"))
        .map(x => ({
          x,
          s:
            (FW[x[5]] || 1) -
            (/\b(vs\.?|feat\.?|ft\.?)\b|&|,/i.test(x[1]) ? 3 : 0) -
            (/[,&+]|\bvs\b/i.test(x[2]) ? 4 : 0) -
            (x[0].startsWith("dm:") ? 1 : 0)
        }))
        .sort((p, q) => q.s - p.s);
      figCache[a] = c.length ? c[0].x[0] : null;
    }
    const id = figCache[a];
    if (!id) return "";
    const src = id.startsWith("dm:")
      ? "https://www.dailymotion.com/thumbnail/video/" + id.slice(3)
      : "https://i.ytimg.com/vi/" + id + "/mqdefault.jpg";
    return `<img loading="lazy" alt="" src="${src}">`;
  };
  const figH = (a, i, sh) => {
    const vs = ARTS().get(a) || [];
    return `<button type="button" class="fig${sh ? " sh" : ""}" data-art="${esc(a)}"><div class="fi">${figImg(a, vs) || esc(a)}</div><b>${esc(a)}</b><span class="no">${String(i + 1).padStart(2, "0")}</span></button>`;
  };
  const drawAlb = () => {
    const el = $("album");
    if (!el) return;
    $("alc").textContent = alb.length + "/20";
    let h = alb.map((a, i) => figH(a, i, false)).join("");
    if (alb.length < 20) h += `<button type="button" class="slot" data-add="1" aria-label="Aggiungi artista">+</button>`;
    el.innerHTML = h;
  };
  const setAlb = (a, quiet) => {
    alb = a.filter(x => typeof x === "string" && !FUORI.test(x)).slice(0, 20);
    localStorage.setItem("jerks-al", JSON.stringify(alb));
    drawAlb();
    drawDv();
    if (!quiet) daSalvare("al");
    if (!quiet && window.zapAlbumChanged) window.zapAlbumChanged(alb);
  };
  window.zapAlbum = { get: () => alb.slice(), set: a => setAlb(a, true) };
  /* AFFINITÀ (Luca, 29 dic 2026): i conti stanno in affinita.js. Entrano solo artisti preferiti e drop della settimana, che nel Diary si vedono già. */
  const afGen = a => (dvConta((ARTS().get(a) || []).map(dvGen))[0] || [""])[0],
    afDi = p => {
      const L = k => (p && Array.isArray(p[k]) ? p[k] : []).filter(x => typeof x === "string");
      return AFFINITA.confronta({ artisti: alb, drop: drVid(drOra(dr)).map(v => v[0]) }, { artisti: L("al"), drop: drVid(drOra(L("dr"))).map(v => v[0]) }, afGen);
    },
    afNomi = (L, n) => (L.length > n ? L.slice(0, n).join(", ") + (L.length === n + 1 ? " e un altro" : " e altri " + (L.length - n)) : L.join(", ").replace(/, ([^,]*)$/, " e $1"));
  /* la scheda nel Diary degli altri; niente scheda se uno dei due non ha ancora scelto artisti */
  const afScheda = p => {
    const el = $("paf"),
      r = afDi(p),
      ok = alb.length > 0 && Array.isArray(p.al) && p.al.length > 0 && !window.zapOspite;
    el.hidden = !ok;
    if (!ok) return;
    const tasti = L => `<div class="afa">${L.map(a => `<button type="button" data-art="${esc(a)}"><span class="fi">${figImg(a, ARTS().get(a) || []) || esc(a[0])}</span>${esc(a)}</button>`).join("")}</div>`,
      nuovi = r.nuovi.filter(a => ARTS().has(a)).slice(0, 3),
      pezzi = r.drop.map(byId).filter(Boolean).map(v => v[1]);
    el.innerHTML =
      `<div class="afh"><b class="afn">${r.perc}%</b><div><h3>Affinità</h3><p>${r.parole}</p></div></div>` +
      `<div class="dlb" aria-hidden="true"><i style="width:${r.perc}%"></i></div>` +
      (r.artisti.length ? `<h4>Piacciono a tutti e due</h4>${tasti(r.artisti.slice(0, 6))}` : "") +
      (pezzi.length ? `<h4>Droppati da tutti e due</h4><p>${esc(afNomi(pezzi, 3))}</p>` : "") +
      (nuovi.length ? `<h4>Da scoprire</h4>${tasti(nuovi)}` : "");
  };
  window.zapAff = { di: afDi, scheda: afScheda, nomi: afNomi };
  window.zapAlbumPub = (list, elA, pap) => {
    pubAp = pap && typeof pap === "object" ? pap : {};
    list = (list || []).filter(a => typeof a === "string" && !FUORI.test(a));
    const mine = new Set(alb);
    elA.innerHTML = list.length ? list.map((a, i) => figH(a, i, mine.has(a))).join("") : "";
  };
  let shArt = null,
    shOwn = false,
    pubAp = {};
  let ap = {};
  try {
    ap = JSON.parse(localStorage.getItem("jerks-ap") || "{}");
  } catch (_) {}
  const setAp = (o, quiet) => {
    ap = {};
    Object.keys(o || {})
      .slice(0, 20)
      .forEach(k => {
        if (Array.isArray(o[k])) ap[k] = o[k].filter(x => typeof x === "string").slice(0, 6);
      });
    localStorage.setItem("jerks-ap", JSON.stringify(ap));
    if (!quiet) daSalvare("ap");
    if (!quiet && window.zapApChanged) window.zapApChanged(ap);
  };
  window.zapAp = { get: () => JSON.parse(JSON.stringify(ap)), set: o => setAp(o, true) };
  const vOf = id => byId(id);
  const pinC = (v, on) =>
    `<div class="pw">${cardF(v)}<button type="button" class="pin${on ? " on" : ""}" data-apin="${v[0]}" aria-label="${on ? "Togli dai tuoi video" : "Metti nei tuoi video"}">${PIN}</button></div>`;
  const drawArt = () => {
    const a = shArt,
      vs = ARTS().get(a) || [];
    let h = "";
    if (shOwn) {
      const sel = (ap[a] || []).map(vOf).filter(Boolean);
      const mine = vs.filter(v => fav.includes(v[0]) && !sel.includes(v));
      h +=
        `<h4>I tuoi video ${sel.length}/6</h4>` +
        (sel.length
          ? `<div class="fgrid">${sel.map(v => pinC(v, true)).join("")}</div>`
          : `<p class="empty">Scegli con la stella i video di ${esc(a)} che ami</p>`);
      if (mine.length) h += `<h4>Dai tuoi mi piace</h4><div class="fgrid">${mine.map(v => pinC(v, false)).join("")}</div>`;
      const rest = vs.filter(v => !sel.includes(v) && !mine.includes(v));
      if (rest.length)
        h += `<h4>Su DRP</h4><div class="fgrid">${rest
          .slice(0, 30)
          .map(v => pinC(v, false))
          .join("")}</div>`;
    } else {
      const sel = (pubAp[a] || []).map(vOf).filter(Boolean);
      if (sel.length) h += `<h4>La sua selezione</h4><div class="fgrid">${sel.map(cardF).join("")}</div>`;
      const rest = vs.filter(v => !sel.includes(v));
      if (rest.length) h += `<h4>Su DRP</h4><div class="fgrid">${rest.slice(0, 30).map(cardF).join("")}</div>`;
    }
    $("asv").innerHTML = h;
    $("arem").hidden = !(shOwn && alb.includes(a));
    $("aadd").hidden = !(shOwn && !alb.includes(a) && alb.length < 20);
  };
  const openArt = (a, own) => {
    shArt = a;
    shOwn = own;
    $("asn").textContent = a;
    drawArt();
    $("asheet").hidden = false;
    $("asheet").querySelector(".sbox").scrollTop = 0;
  };
  document.addEventListener(
    "click",
    e => {
      const b = e.target.closest("[data-apin]");
      if (!b) return;
      e.preventDefault();
      e.stopPropagation();
      const id = b.dataset.apin,
        L = ap[shArt] || [];
      if (L.includes(id)) ap[shArt] = L.filter(x => x !== id);
      else if (L.length < 6) {
        if (!ap[shArt] && Object.keys(ap).length >= 20) return;
        ap[shArt] = [...L, id];
        if (!fav.includes(id)) toggleFav(id);
      }
      if (!ap[shArt].length) delete ap[shArt];
      setAp(ap);
      drawArt();
    },
    true
  );
  if (window.visualViewport) {
    const vv = visualViewport,
      f = () => {
        const z = vv.scale > 1.01,
          t = z ? 0 : Math.max(0, vv.offsetTop),
          b = z ? 0 : Math.max(0, innerHeight - vv.height - t),
          r = document.documentElement.style;
        r.setProperty("--vt", t + "px");
        r.setProperty("--vb", b + "px");
        document.documentElement.classList.toggle("kb", b > 120);
      };
    vv.addEventListener("resize", f);
    vv.addEventListener("scroll", f);
  }
  const drawPick = () => {
    const q = $("aq").value.trim().toLowerCase();
    const A = [...ARTS().entries()].sort((x, y) => x[0].localeCompare(y[0], "it", { sensitivity: "base" }));
    $("acat").textContent = alb.length + "/20";
    const L = A.filter(([a]) => !q || a.toLowerCase().includes(q));
    $("alist").innerHTML = L.map(([a], i) =>
      figH(
        a,
        A.findIndex(x => x[0] === a),
        false
      ).replace('class="fig', 'class="fig' + (alb.includes(a) ? " own" : ""))
    ).join("");
  };
  // Artisti per l'immagine del profilo: prima quelli del mio album, poi dalla A alla Z.
  /* "~napoli" = uno skater (avatar.js) */
  window.zapFig = a => (a[0] === "~" ? (window.DRPAV ? window.DRPAV.volto(a) : "") : figImg(a, ARTS().get(a) || []));
  window.zapFigL = (q, on) => {
    q = q.trim().toLowerCase();
    const mio = a => (alb.includes(a) ? 0 : 1);
    return [...ARTS().keys()]
      .filter(a => (!q || a.toLowerCase().includes(q)) && window.zapFig(a))
      .sort((x, y) => mio(x) - mio(y) || x.localeCompare(y, "it", { sensitivity: "base" }))
      .map(
        a =>
          `<button type="button" class="fig${a === on ? " own" : ""}" data-face="${esc(a)}"><div class="fi">${window.zapFig(a)}</div><b>${esc(a)}</b></button>`
      )
      .join("");
  };
  $("aq").addEventListener("input", () => {
    drawPick();
    $("alist").scrollTop = 0;
  });
  const catToggle = f => {
    const a = f.dataset.art;
    if (alb.includes(a)) {
      setAlb(alb.filter(x => x !== a));
      if (ap[a]) {
        delete ap[a];
        setAp(ap);
      }
      f.classList.remove("own");
    } else if (alb.length >= 20) {
      f.animate &&
        f.animate([{ transform: "translateX(-5px)" }, { transform: "translateX(5px)" }, { transform: "none" }], { duration: 260 });
      $("acat").textContent = "pieno (20/20)";
      return;
    } else {
      setAlb([...alb, a]);
      f.classList.add("own");
      f.animate && f.animate([{ transform: "scale(1.08)" }, { transform: "none" }], { duration: 220 });
    }
    $("acat").textContent = alb.length + "/20";
  };
  $("aadd").addEventListener("click", () => {
    if (alb.length < 20 && !alb.includes(shArt)) {
      setAlb([...alb, shArt]);
      drawPick();
      drawArt();
    }
  });
  $("arem").addEventListener("click", () => {
    setAlb(alb.filter(x => x !== shArt));
    if (ap[shArt]) {
      delete ap[shArt];
      setAp(ap);
    }
    $("asheet").hidden = true;
  });
  document.addEventListener("click", e => {
    const c = e.target.closest("[data-close]");
    if (c) {
      $(c.dataset.close).hidden = true;
      return;
    }
    const ad = e.target.closest("[data-add]");
    if (ad) {
      $("aq").value = "";
      drawPick();
      $("apick").hidden = false;
      $("alist").scrollTop = 0;
      return;
    }
    const f = e.target.closest("[data-art]");
    if (f) {
      if (f.closest("#apick")) {
        catToggle(f);
        return;
      }
      openArt(f.dataset.art, !!f.closest("#tu"));
    }
  });
  document.querySelectorAll(".sheet").forEach(sh =>
    sh.addEventListener("click", e => {
      if (e.target === sh && sh.id !== "patto") sh.hidden = true;
    })
  );

  // Invito a entrare (Luca, 28 dic 2026): chi non è entrato tiene cuori e droppati solo sul telefono. Dal terzo salvataggio glielo si dice, una volta sola ("jerks-inv"),
  // e mai sopra un video: si aspetta che lo chiuda. Chi ha già avuto un account qui ("jerks-us") sa già come si entra. zapOspite lo dice il modulo Firebase in fondo.
  let invT = 0;
  const invS = [$("invt").textContent, $("invd").textContent],
    invL = $("invm").innerHTML,
    invApri = ([t, d]) => {
      $("invt").textContent = t;
      $("invd").textContent = d;
      $("invm").innerHTML = invL;
      $("inv").hidden = false;
    };
  // "Entra" apre subito l'accesso (Luca, 2 gen 2027: portava al Diary, e su computer il tasto di Google restava sotto all'album). "drpentra" fa partire l'account se ancora non c'è.
  window.DRPENTRA = () => {
    dispatchEvent(new Event("drpentra"));
    invApri(["Entra in DRP", "Con il tuo account Google. Carte, preferiti e droppati li ritrovi su ogni dispositivo."]);
  };
  document.addEventListener("click", e => {
    const a = e.target.closest('a[href="#diary"]');
    if (!a || a.textContent.trim() !== "Entra" || e.metaKey || e.ctrlKey || e.shiftKey || window.zapOspite === false) return;
    /* chi ha già l'account su questo dispositivo, mentre si carica: va al suo Diary come sempre */
    if (window.zapOspite === undefined && !window.DRPROTTO && localStorage.getItem("jerks-us")) return;
    e.preventDefault();
    window.DRPENTRA();
  });
  const invita = () => {
    clearTimeout(invT);
    const L = k => {
      try {
        return localStorage.getItem(k);
      } catch (_) {
        return "1";
      }
    };
    if (L("jerks-us") || L("jerks-inv") || new Set([...fav, ...dr.filter(x => x[10] === ":").map(x => x.slice(11))]).size < 3) return;
    const prova = () => {
      if (window.zapOspite === false) return;
      const a = document.activeElement,
        occ =
          !window.zapOspite ||
          document.hidden ||
          $("zap").classList.contains("on") ||
          $("modal").classList.contains("on") ||
          !$("oro").hidden ||
          document.querySelector(".sheet:not([hidden]),#gcf:not(.min),#gcs") ||
          (a && /^(INPUT|TEXTAREA)$/.test(a.tagName));
      if (occ) {
        invT = setTimeout(prova, 900);
        return;
      }
      localStorage.setItem("jerks-inv", "1");
      invApri(invS);
    };
    invT = setTimeout(prova, 900);
  };
  $("invg").addEventListener("click", () => $("gin").click());
  const toggleFav = id => {
    if (!id) return;
    bump(byId(id), isFav(id) ? 0 : 1, DrpGusti.PESI.cuoreODrop);
    if (visione && visione.v[0] === id) visione.salvato = !isFav(id);
    fav = isFav(id) ? fav.filter(x => x !== id) : [id, ...fav];
    localStorage.setItem("jerks-fav", JSON.stringify(fav));
    localStorage.setItem("jerks-dirty", "1");
    syncFav();
    drawFav();
    window.zapPush && window.zapPush(fav);
    if (isFav(id)) invita();
  };
  window.zapV = id => byId(id) || null;
  window.zapOpen = (id, qui) => {
    const v = byId(id);
    if (!v) return;
    openV(id, 0, false, qui);
    $("myt").href = yt(id);
    $("myt").textContent = id.startsWith("tt:") ? "Apri su TikTok" : id.startsWith("dm:") ? "Apri su Dailymotion" : "Apri su YouTube";
  };
  window.zapFav = {
    get: () => fav.slice(),
    set: a => {
      fav = a.slice(0, 1000);
      localStorage.setItem("jerks-fav", JSON.stringify(fav));
      syncFav();
      drawFav();
    }
  };
  const shareV = async (id, b) => {
    const v = byId(id) || CZ.find(x => x[0] === id);
    if (!v) return;
    /* v/ID = paginetta con copertina e titolo (aggiorna/link.py): i link #v-ID restano validi */ const url = new URL(
        v[21] ? yt(id) : /^[\w-]{11}$/.test(id) ? "v/" + id : "./#v-" + id,
        location.href
      ).href,
      text = v[2] + " – " + v[1] + " su DRP";
    if (navigator.share) {
      try {
        await navigator.share({ title: "DRP", text, url });
      } catch (_) {}
      return;
    }
    try {
      await navigator.clipboard.writeText(text + " " + url);
      b.classList.add("ok");
      const l = b.id === "mshare";
      if (l) b.textContent = "Link copiato";
      setTimeout(() => {
        b.classList.remove("ok");
        if (l) b.textContent = "Condividi";
      }, 1800);
    } catch (_) {
      prompt("Copia il link", url);
    }
  };
  $("mshare").addEventListener("click", e => shareV(curV, e.currentTarget));
  $("zshare").addEventListener("click", e => {
    e.stopPropagation();
    const id = window.zapCurId();
    if (id) shareV(id, e.currentTarget);
  });
  $("mfav").addEventListener("click", () => toggleFav(curV));
  $("myzap").addEventListener("click", () => enterDrop("#myzap"));
  {
    const m = $("mood");
    const sv = localStorage.getItem("jerks-mood");
    if (sv != null) m.textContent = sv;
    else m.textContent = "";
    m.addEventListener("input", () => {
      if (m.textContent.length > 80) m.textContent = m.textContent.slice(0, 80);
      if (window.PULITO.guarda(m.textContent)) return;
      localStorage.setItem("jerks-mood", m.textContent);
      daSalvare("m");
    });
    m.addEventListener("keydown", e => {
      if (e.key === "Enter") {
        e.preventDefault();
        m.blur();
      }
    });
  }
  window.zapCurId = () => (cur >= 0 && order.length ? DZ[order[cur]][0] : null);
  $("unm").addEventListener("click", () => {
    if (!snd) $("snd").click();
  });
  $("zcom").addEventListener("click", e => {
    e.stopPropagation();
    const v = window.zapCurId();
    if (v && window.DRPC) window.DRPC.foglio("v:" + v, true);
  });
  $("zfav").addEventListener("click", e => {
    e.stopPropagation();
    if (cur >= 0) toggleFav(DZ[order[cur]][0]);
  });
  const CWK = "jerks-cw";
  let cw = null;
  try {
    cw = JSON.parse(localStorage.getItem(CWK) || "null");
  } catch (_) {}
  const fmt = t => {
    t = Math.floor(t);
    const h = Math.floor(t / 3600),
      m = Math.floor((t % 3600) / 60),
      x = String(t % 60).padStart(2, "0");
    return h ? `${h}:${String(m).padStart(2, "0")}:${x}` : `${m}:${x}`;
  };
  let curV = null,
    t0 = 0,
    s0 = 0,
    gotT = false;
  let inFuori = false;
  const saveCW = t => {
    /* aperto su YouTube: qui non si sa a che punto è arrivato */ if (!curV || inFuori) return;
    const v = V.find(x => x[0] === curV),
      d = v ? secs(v[4]) : 0;
    if (t < 20 || (d && t > d - 30)) {
      if (cw && cw.id === curV) {
        cw = null;
        localStorage.removeItem(CWK);
        memo();
      }
    } else {
      cw = { id: curV, t: Math.floor(t) };
      localStorage.setItem(CWK, JSON.stringify(cw));
      memo();
    }
    drawCW();
  };
  const nowT = () => (gotT ? lastT : mp.vivo && !mp.parti ? s0 : s0 + (Date.now() - t0) / 1000);
  let lastT = 0;
  // Il player della finestra. Deve partire da solo SEMPRE: iPhone lo permette solo a un video muto, e il muto va scritto
  // nell'indirizzo del player (mute=1), non mandato dopo. Quindi su iPhone parte muto e l'audio si accende col tasto sotto al
  // video; altrove parte con l'audio e, se il telefono lo blocca, si passa al muto. La copertina va via da sola: se i messaggi
  // di YouTube non arrivano, sotto c'è comunque il suo player.
  const IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  // YouTube Premium (Luca, 28 dic 2026). I player di DRP stanno su youtube-nocookie.com, che non riceve mai l'accesso a YouTube: lì chi paga
  // Premium vede la pubblicità. Chi accende il tasto in Home ("jerks-ytp") passa ai player di youtube.com, che riconoscono il suo account se il
  // browser lascia passare i cookie. DRP non sa chi ha Premium e non vede l'account. Vale per questo browser, quindi non si salva nell'account
  // DRP. iPhone, Safari e Firefox bloccano quei cookie: lì lo stesso tasto fa aprire i video toccati su YouTube, dove il Premium vale (29 dic
  // 2026). Il DROP resta sempre col player in DRP. Niente spiegazioni nella finestra: Luca la vuole invogliante.
  const YTM = !IOS && !/Firefox\//.test(navigator.userAgent) && /Chrom(e|ium)\//.test(navigator.userAgent);
  const ytAtt = () => {
    try {
      return localStorage.getItem("jerks-ytp") === "1";
    } catch (_) {
      return false;
    }
  };
  const ytOn = () => YTM && ytAtt();
  const ytCasa = altra => "https://www.youtube" + (ytOn() !== !!altra ? "" : "-nocookie") + ".com";
  const ytFuori = id => !YTM && !id.includes(":") && ytAtt();
  const ytDi = () => {
    const on = ytAtt();
    $("ytp").classList.toggle("on", on);
    $("ytpt").textContent = on ? "Modalità Premium" : "Migliora la tua esperienza con DRP";
    $("ytpb").textContent = on ? "Attiva" : "collegando il tuo YouTube Premium";
    $("ytft").textContent = on ? "Modalità Premium attiva" : "Utilizza al meglio DRP collegando il tuo account YouTube Premium";
    $("ytpd").textContent = YTM ? "I tuoi video su DRP, senza pubblicità." : "I video che tocchi si aprono su YouTube, senza pubblicità.";
    $("ytpa").textContent = on ? "Disattiva" : "Attiva";
    $("ytpa").classList.toggle("k", on);
    $("ytpe").hidden = !YTM;
  };
  ytDi();
  if (sessionStorage.getItem("jerks-ytf")) {
    sessionStorage.removeItem("jerks-ytf");
    $("ytf").hidden = false;
  }
  $("ytp").addEventListener("click", () => {
    ytDi();
    $("ytf").hidden = false;
  });
  $("ytpa").addEventListener("click", () => {
    try {
      localStorage.setItem("jerks-ytp", ytAtt() ? "0" : "1");
    } catch (_) {}
    ytDi();
    /* il player del DROP nasce già con la Home, sull'altro indirizzo: si ricarica e la finestra si riapre da sola */ if (!YTM || !apiLoaded)
      return;
    sessionStorage.setItem("jerks-ytf", "1");
    location.reload();
  });
  const mp = { f: null, id: null, st: 0, alt: false, vivo: false, carico: false, stato: -1, parti: false, muto: false, n: 0, T: [], coda: false, cambio: false, sordo: false, tt: 0, pub: 0, ult: 0, tocco: 0, mutoA: 0, fermo: 0, carica: 0, rifatti: 0 };
  const mpSay = (func, ...args) => {
    try {
      mp.f.contentWindow.postMessage(JSON.stringify({ event: "command", func, args, id: 1, channel: "widget" }), "*");
    } catch (_) {}
  };
  const mpDopo = (f, ms) => {
    const n = mp.n;
    mp.T.push(
      setTimeout(() => {
        if (n === mp.n) f();
      }, ms)
    );
  };
  const mpFerma = () => {
    mp.n++;
    mp.T.forEach(clearTimeout);
    mp.T = [];
  };
  const mpCov = (m, h) => {
    const o = $("mcov");
    o.hidden = false;
    o.className = "mcov " + m;
    o.innerHTML = `<img alt="" src="https://i.ytimg.com/vi/${mp.id}/sddefault.jpg">` + h;
  };
  const mpVia = () => {
    $("mcov").hidden = true;
  };
  const mpKo = (id, rip) => {
    mpFerma();
    if (mp.f) {
      mp.f.remove();
      mp.f = null;
    }
    $("mau").hidden = true;
    mpCov(
      "ko",
      `<b>${rip ? "Non parte." : "Questo si guarda su YouTube."}</b><div>${rip ? '<button class="btn" type="button" id="mrip">Riprova</button>' : ""}<a class="btn${rip ? " k" : ""}" href="${yt(id)}">Apri su YouTube</a></div>`
    );
    if (rip) $("mrip").addEventListener("click", () => mpVai(id, mp.st));
  };
  const mpGiu = () => {
    if (mp.alt || !navigator.onLine) mpKo(mp.id, true);
    else mpVai(mp.id, mp.st, true);
  };
  /* con la pubblicità di YouTube il player resta a -1 ma il suo tempo cammina: sta suonando, non va né azzittito né rifatto */ const mpPub = () =>
    Date.now() - mp.pub < 2500;
  const mpMuto = () => {
    if (mp.parti || mp.stato === 3 || mpPub()) return;
    mpZitto();
  };
  const mpZitto = () => {
    mp.muto = true;
    mp.mutoA = Date.now();
    mpSay("mute");
    mpSay("playVideo");
  };
  /* La finestra si aggiusta da sola (Luca, 30 dic 2026: "autorisolvi questo coso da solo"). Finita la pubblicità Safari può rifiutare il video
     vero, e una rete che cade lo lascia a girare: ogni secondo si guarda se cammina. Fermo da 3 secondi si richiama, da 6 riparte muto col
     tasto dell'audio, da 10 (o 20 di caricamento) si rifà il player dal punto in cui era. La pubblicità che va non si tocca mai, e nemmeno la pausa. */ setInterval(() => {
    if (!mp.f || !mp.id || !mp.vivo || mp.sordo || mp.coda || document.hidden || !navigator.onLine || mpPub()) {
      mp.fermo = mp.carica = 0;
      return;
    }
    const s = mp.stato;
    if (s === 3) {
      mp.fermo = 0;
      mp.carica++;
    } else {
      mp.carica = 0;
      if (s === -1 || (!mp.parti && s !== 1 && s !== 0)) mp.fermo++;
      else mp.fermo = 0;
    }
    if (mp.fermo === 3) mpSay("playVideo");
    if (mp.fermo === 6) {
      mpZitto();
      $("mau").hidden = false;
    }
    if (mp.fermo < 10 && mp.carica < 20) return;
    mp.fermo = mp.carica = 0;
    const n = mp.rifatti + 1,
      da = mp.parti && gotT ? lastT : mp.st;
    if (n > 2) {
      mpKo(mp.id, true);
      return;
    }
    mpVai(mp.id, da);
    mp.rifatti = n;
  }, 1000);
  const mpVai = (id, st, alt) => {
    mpFerma();
    if (mp.f) mp.f.remove();
    Object.assign(mp, { id, st: st || 0, alt: !!alt, vivo: false, carico: false, stato: -1, parti: false, muto: IOS, coda: false, cambio: false, sordo: false, tt: 0, pub: 0, fermo: 0, carica: 0, rifatti: 0 });
    $("mau").hidden = true;
    mpCov("att", "<i></i>");
    const f = (mp.f = document.createElement("iframe"));
    f.id = "mfr";
    f.title = "Video";
    f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
    f.allowFullscreen = true;
    f.referrerPolicy = "strict-origin-when-cross-origin";
    f.src =
      ytCasa(alt) +
      "/embed/" +
      id +
      "?autoplay=1" +
      (IOS ? "&mute=1" : "") +
      "&playsinline=1&rel=0&iv_load_policy=3&enablejsapi=1&origin=" +
      encodeURIComponent(location.origin) +
      (mp.st ? "&start=" + Math.floor(mp.st) : "");
    /* si bussa subito e spesso, senza aspettare "load": così la copertina va via nell'istante in cui il video parte */ const ping = () => {
      if (mp.f === f && !mp.vivo)
        try {
          f.contentWindow.postMessage(JSON.stringify({ event: "listening", id: 1, channel: "widget" }), "*");
        } catch (_) {}
    };
    f.addEventListener("load", () => {
      if (mp.f !== f) return;
      mp.carico = true;
      ping();
      mpDopo(() => {
        if (!mp.vivo) {
          if (mp.coda) {
            mpVai(mp.id, mp.st);
            return;
          }
          mp.sordo = true;
          mpVia();
          $("mau").hidden = !IOS;
        }
      }, 3500);
      mpDopo(mpVia, 7000);
    });
    mpDopo(() => {
      if (!mp.carico) mpGiu();
    }, 12000);
    $("mscreen").prepend(f);
    for (let m = 200; m < 9000; m += m < 4000 ? 200 : 500) mpDopo(ping, m);
  };
  /* Il player di YouTube si scarica da solo appena il telefono ha un momento libero (quiete e loadApi): fino al 31 dic 2026 qui se ne apriva un secondo, di nascosto, proprio al primo tocco, e la Home si inceppava mentre iniziavi a scorrere. I file sono gli stessi, il tocco li trova già lì */
  const mpLoad = (id, st) => {
    if (!id.includes(":")) {
      mpVai(id, st);
      return;
    }
    mpStop();
    const f = document.createElement("iframe");
    f.className = "mfx";
    f.title = "Video";
    f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
    f.allowFullscreen = true;
    f.src = id.startsWith("tt:")
      ? "https://www.tiktok.com/player/v1/" + id.slice(3) + "?autoplay=1&rel=0&description=0"
      : "https://www.dailymotion.com/embed/video/" + id.slice(3) + "?autoplay=1" + (st ? "&start=" + Math.floor(st) : "");
    $("mscreen").appendChild(f);
  };
  const mpStop = () => {
    mpFerma();
    if (mp.f) mp.f.remove();
    mp.f = mp.id = null;
    mpVia();
    $("mvol").hidden = true;
    $("mau").hidden = true;
    const x = $("mscreen").querySelector(".mfx");
    if (x) x.remove();
  };
  // Volume (Luca, 30 dic 2026): sul Mac il player di YouTube ha solo acceso e spento. Comanda il suo volume con i comandi ufficiali e segue
  // quello che si tocca nel player. Su iPhone, iPad e Android il volume è dei tasti del telefono: lì non c'è.
  const MV = matchMedia("(hover:hover) and (pointer:fine)").matches && !IOS;
  let mvT = 0,
    mvMuto = null;
  const mvDis = (vol, muto) => {
    if (vol != null) $("mvr").value = vol;
    if (muto === mvMuto) return;
    mvMuto = muto;
    $("mvm").setAttribute("aria-label", muto ? "Accendi l'audio" : "Togli l'audio");
    $("mvm").innerHTML = `<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="${muto ? "M16 9l5 6M21 9l-5 6" : "M16 8.5a5 5 0 0 1 0 7M18.5 6a8.500 8.500 0 0 1 0 12"}" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>`;
  };
  const mvLegge = i => {
    if (!MV) return;
    if (typeof i.volume !== "number" && typeof i.muted !== "boolean") return;
    $("mvol").hidden = false;
    /* appena toccato: i messaggi in arrivo portano ancora il volume di prima */ if (Date.now() - mvT < 700) return;
    mvDis(typeof i.volume === "number" ? i.volume : null, typeof i.muted === "boolean" ? i.muted : mvMuto);
  };
  const mvAudio = on => {
    mvT = Date.now();
    mpSay(on ? "unMute" : "mute");
    mvDis(null, !on);
    if (on) {
      mp.muto = false;
      $("mau").hidden = true;
    }
  };
  $("mvm").addEventListener("click", () => {
    const on = mvMuto || !+$("mvr").value;
    if (on && !+$("mvr").value) {
      $("mvr").value = 50;
      mpSay("setVolume", 50);
    }
    mvAudio(on);
  });
  $("mvr").addEventListener("input", () => {
    const n = +$("mvr").value;
    mpSay("setVolume", n);
    mvT = Date.now();
    if (n && mvMuto) mvAudio(true);
  });
  mvDis(100, false);
  const mpDice = d => {
    if (!mp.id) return;
    if (!mp.vivo && (d.event === "onReady" || d.event === "initialDelivery")) {
      mp.vivo = true;
      if (mp.muto) mpSay("playVideo");
      if (mp.coda) {
        mp.coda = false;
        mpManda();
      }
      [1800, 3200].forEach(ms => mpDopo(mpMuto, ms));
    }
    if (d.event === "onError") {
      /* errore del video di prima, arrivato mentre si cambiava */ if (mp.coda || (mp.cambio && Date.now() - mp.ult < 700)) return;
      if ([100, 101, 150].includes(d.info)) {
        markBad(mp.id);
        mpKo(mp.id);
        mnOffri(true);
      } else mpGiu();
      return;
    }
    const s = d.event === "onStateChange" ? d.info : d.info && d.info.playerState;
    /* appena cambiato video arrivano ancora i messaggi di quello vecchio: si ascolta solo da quando parte il nuovo */ if (mp.coda) return;
    if (mp.cambio) {
      const w = d.info && d.info.videoData && d.info.videoData.video_id;
      if (w ? w !== mp.id : ![-1, 3, 5].includes(s)) return;
      mp.cambio = false;
    }
    if (typeof s === "number") mp.stato = s;
    if (s === 0 && mp.parti && !mn.id) mnOffri();
    if (s === 1 && mn.id && mp.parti) mnVia(); /* rimesso da capo dal player */
    if (s === 1 && !mp.parti) {
      mp.parti = true;
      mpVia();
      $("mau").hidden = !mp.muto;
    }
    if (mp.muto && d.info && d.info.muted === false && (mp.parti || (mp.mutoA && Date.now() - mp.mutoA > 1500))) {
      mp.muto = false;
      $("mau").hidden = true;
    }
    if (d.info) mvLegge(d.info);
  };
  // DRP consiglia (Luca, 28 dic 2026): a video finito, sotto al player, il prossimo parte da solo dopo 8 secondi. Il pezzo lo sceglie
  // Drop (zapGoccia.dopo). Dalla v321 (Luca, 30 dic 2026) il prossimo è sempre lì sotto anche durante il video: si tocca, o si scorre
  // di lato la parte sotto al player (a destra si torna indietro). Dopo 4 passaggi senza che nessuno tocchi niente si ferma e aspetta: YouTube non vuole video che girano a vuoto.
  const mn = { id: null, pr: null, prima: [], soli: 0, visti: new Set() };
  ["pointerdown", "keydown", "blur"].forEach(k =>
    addEventListener(k, () => {
      mn.soli = 0;
    })
  );
  const mnVia = () => {
    mn.id = null;
    mn.giro = 0;
    $("mnx").classList.add("mnfil");
    $("mnx").hidden = !mn.pr;
    $("mns").textContent = mnSa() ? "" : "Scorri di lato";
  };
  /* il suggerimento sparisce dopo il primo passaggio col dito */ const mnSa = () => {
    try {
      return !matchMedia("(pointer:coarse)").matches || !!localStorage.getItem("jerks-scorri");
    } catch (_) {
      return true;
    }
  };
  const mnDis = v => {
    mn.pr = v[0];
    $("mnc").innerHTML =
      `<span class="mni"><img alt=""${nitida(v[0])} src="https://i.ytimg.com/vi/${v[0]}/mqdefault.jpg"></span><span>${esc(v[2])}<strong>${esc(v[1])}</strong></span><i class="mnf" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 5.2v13.6c0 .9 1 1.4 1.7.9L16 13v5.5a1.5 1.5 0 0 0 3 0v-13a1.5 1.5 0 0 0-3 0V11L6.7 4.3C6 3.8 5 4.3 5 5.2z"/></svg></i>`;
    $("mnc").setAttribute("aria-label", "Prossimo video: " + v[2] + ", " + v[1]);
  };
  const mnProx = id => {
    if (curV !== id || mn.pr) return;
    const v = mnTrova(id);
    if (!v) return;
    mnDis(v);
    if (!mn.id) mnVia();
  };
  const mnTrova = (id, ancora) => {
    const no = x => x === id || x.includes(":") || mn.visti.has(x) || bad.includes(x),
      g = window.zapGoccia;
    let v = null;
    /* dopo un pezzo che sta solo in Drop Lava si resta in Drop Lava */ {
      const q = byId(id);
      if (q && q[20]) {
        const L = girati(VN)
          .filter(x => x[5] === "mv" && !no(x[0]) && x[19] === q[19])
          .sort(piu);
        v = L.find(x => x[10] === q[10]) || L[0] || null;
      }
    }
    if (!v)
      try {
        v = g && g.dopo && g.dopo(id, no);
      } catch (_) {}
    if (!v) {
      const q = byId(id) || [],
        L = girati(V)
          .filter(x => x[5] === "mv" && !no(x[0]))
          .sort(piu);
      v = L.find(x => x[10] === q[10]) || L[0];
    }
    /* li ha girati tutti: si ricomincia */ if (!v && !ancora && mn.visti.size > 1) {
      mn.visti = new Set([id]);
      return mnTrova(id, true);
    }
    return v;
  };
  const mnOffri = fermo => {
    const id = mp.id;
    mn.visti.add(id);
    mnProx(id);
    if (!mn.pr) return;
    const giro = (mn.giro = Date.now()),
      B = $("mnb").firstChild;
    mn.id = mn.pr;
    $("mau").hidden = true;
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    /* chi legge o scrive i commenti non si sposta */ const fermi = () => !!window.DRPC && window.DRPC.occupato(),
      auto = !fermo && mn.soli < 4 && !fermi();
    $("mnb").hidden = !auto;
    $("mns").textContent = "";
    $("mnx").classList.remove("mnfil");
    $("mnx").hidden = false;
    if (!fermi()) $("mnx").scrollIntoView({ block: "nearest" });
    if (!auto) return;
    let n = 8;
    B.style.transition = "none";
    B.style.width = "0";
    void B.offsetWidth;
    B.style.transition = "";
    const passo = () => {
      if (mn.giro !== giro) return;
      if (fermi()) {
        $("mnb").hidden = true;
        $("mns").textContent = "";
        return;
      }
      /* pubblicità in coda al video: si aspetta che finisca */ if (!document.hidden && !mpPub()) {
        if (!n) {
          mn.soli++;
          mnVai();
          return;
        }
        $("mns").textContent = "Parte tra " + n;
        n--;
        B.style.width = ((8 - n) / 8) * 100 + "%";
      }
      setTimeout(passo, 1000);
    };
    passo();
  };
  const mnVai = giu => {
    const pr = giu ? mn.prima.pop() : null;
    if (!giu) mnProx(curV);
    const id = giu ? pr && pr[0] : mn.id || mn.pr;
    if (!id) return;
    if (!giu) mn.prima.push([curV, mp.parti && !mn.id ? nowT() : 0]);
    $("modal").scrollTop = 0;
    /* in modalità Premium su iPhone i video si aprono su YouTube: anche il prossimo */ openV(id, giu ? pr[1] : 0, !inFuori, false, true);
    const G = $("mgiu");
    G.classList.remove("mgava", "mgind");
    void G.offsetWidth;
    G.classList.add(giu ? "mgind" : "mgava");
  };
  ["mnc", "mnv"].forEach(k => $(k).addEventListener("click", () => mnVai()));
  $("mnn").addEventListener("click", mnVia);
  // Scorrere di lato ovunque tranne che sul player (i tocchi lì sono di YouTube) e sui commenti. Il video non si muove mai.
  {
    const M = $("modal"),
      G = $("mgiu");
    let d = null;
    const molla = () => {
      d = null;
      G.classList.remove("mgdito");
      G.style.transform = "";
    };
    M.addEventListener(
      "touchstart",
      e => {
        if (d) molla();
        const t = e.touches[0];
        /* dai bordi parte il gesto Indietro del telefono */ if (
          e.touches.length > 1 ||
          t.clientX < 24 ||
          t.clientX > innerWidth - 24 ||
          e.target.closest("#mscreen,#cmmod")
        )
          return;
        d = { x: t.clientX, y: t.clientY, t: Date.now(), dx: 0, si: false };
      },
      { passive: true }
    );
    M.addEventListener(
      "touchmove",
      e => {
        if (!d) return;
        const t = e.touches[0],
          x = t.clientX - d.x,
          y = t.clientY - d.y;
        if (!d.si) {
          if (Math.abs(x) < 10 && Math.abs(y) < 10) return;
          if (Math.abs(x) < Math.abs(y) * 1.3) {
            d = null;
            return;
          }
          d.si = true;
          G.classList.remove("mgava", "mgind");
          G.classList.add("mgdito");
          /* mentre si trascina, il titolo che arriva entra dal lato */ const T = i => (i && (v => v && v[2] + "\n" + v[1])(byId(i))) || "";
          G.dataset.av = T(mn.pr);
          G.dataset.in = T((mn.prima[mn.prima.length - 1] || [])[0]);
        }
        if (e.cancelable) e.preventDefault();
        d.dx = x;
        const c = x < 0 ? !!mn.pr : !!mn.prima.length;
        G.style.transform = `translateX(${c ? x : x * 0.2}px)`;
      },
      { passive: false }
    );
    M.addEventListener("touchend", () => {
      if (!d) return;
      const { dx, si, t } = d;
      molla();
      if (!si || (Math.abs(dx) < 70 && !(Math.abs(dx) > 30 && Date.now() - t < 250))) return;
      if (dx > 0 && !mn.prima.length) return;
      try {
        localStorage.setItem("jerks-scorri", "1");
      } catch (_) {}
      navigator.vibrate && navigator.vibrate(8);
      mnVai(dx > 0);
    });
    M.addEventListener("touchcancel", molla);
  }
  addEventListener("keydown", e => {
    if (!/^Arrow(Left|Right)$/.test(e.key) || e.altKey || e.ctrlKey || e.metaKey || e.repeat) return;
    if (!$("modal").classList.contains("on") || !curV || e.target.closest("input,textarea") || [...document.querySelectorAll(".sheet")].some(x => !x.hidden)) return;
    e.preventDefault();
    mnVai(e.key === "ArrowLeft");
  });
  // Il prossimo parte nello stesso player: su iPhone un player nuovo tornerebbe muto. Se non parte, si rifà da capo, ma mai mentre
  // sta caricando (si perderebbe quello già scaricato) o c'è la pubblicità (ricomincerebbe).
  const mpManda = () => {
    mp.cambio = true;
    mp.ult = Date.now();
    mpSay("loadVideoById", mp.id, mp.st);
    let fermo = 0,
      carica = 0;
    const guarda = () => {
      if (mp.parti) return;
      if (mpPub()) fermo = 0;
      else if (mp.stato === 3) carica++;
      else fermo++;
      if (fermo >= 5 || carica >= 20) {
        mpVai(mp.id, mp.st);
        return;
      }
      mpDopo(guarda, 1000);
    };
    mpDopo(guarda, 1000);
  };
  const mpCambia = (id, st) => {
    if (!mp.f || mp.sordo || id.includes(":")) {
      mpLoad(id, st);
      return;
    }
    Object.assign(mp, { id, st: st || 0 });
    /* il player si sta ancora aprendo: non si butta, appena è pronto prende il video nuovo */ if (!mp.vivo) {
      mp.coda = true;
      mpCov("att", "<i></i>");
      return;
    }
    const era = mp.parti;
    mpFerma();
    Object.assign(mp, { stato: -1, parti: false, cambio: true, tt: 0, pub: 0, fermo: 0, carica: 0, rifatti: 0 });
    mpVia();
    /* chi scorre veloce carica solo l'ultimo su cui si ferma */ const presto = Date.now() - mp.tocco < 450;
    mp.tocco = Date.now();
    if (presto) mpDopo(mpManda, 450);
    else mpManda();
    if (!era) [2300, 3700].forEach(ms => mpDopo(mpMuto, ms));
  };
  // Se il telefono ferma il video perché l'audio non gli va, si riparte muti: il tasto dell'audio di YouTube resta lì.
  $("mau").addEventListener("click", () => {
    $("mau").hidden = true;
    mpSay("unMute");
    mpSay("setVolume", 100);
    mpSay("playVideo");
    if (mp.vivo)
      mpDopo(() => {
        if (mp.stato !== 1 && mp.stato !== 3) {
          mpSay("mute");
          mpSay("playVideo");
        }
      }, 1500);
  });
  let seenT = 0;
  // Video aperto su YouTube: in DRP resta la sua scheda (Salva, Condividi). Vale come visto se si torna dopo almeno 15 secondi, come qui.
  let fuoriV = null;
  document.addEventListener("visibilitychange", () => {
    if (document.hidden || !fuoriV) return;
    if (Date.now() - fuoriV.t >= 15000) window.zapSeenAdd(fuoriV.id);
    fuoriV = null;
  });
  const apriFuori = (id, st) => {
    mpStop();
    mp.id = id;
    const u = yt(id) + (st ? "&t=" + Math.floor(st) + "s" : "");
    mpCov("ko", `<a class="btn" target="_blank" rel="noopener" href="${u}">Guarda su YouTube</a>`);
    const a = $("mcov").querySelector("a");
    a.addEventListener("click", () => {
      fuoriV = { id, t: Date.now() };
    });
    a.click();
  };
  const openV = (id, st, segue, qui, giro) => {
    const fuori = (inFuori = !segue && !qui && ytFuori(id));
    if (!giro) mn.prima = [];
    mn.visti.add(id);
    mn.pr = null;
    mnVia();
    clearTimeout(seenT);
    if (!fuori)
      seenT = setTimeout(() => {
        if (curV === id) window.zapSeenAdd(id);
      }, 15000);
    curV = id;
    s0 = st || 0;
    t0 = Date.now();
    gotT = false;
    lastT = s0;
    $("mscreen").classList.toggle("v", (byId(id) || [])[5] === "short");
    aura("maura", id);
    fuori ? apriFuori(id, st) : segue ? mpCambia(id, st) : mpLoad(id, st);
    {
      const v = byId(id) || mgV(id) || [];
      $("mart").textContent = v[2] || "";
      $("mtt").textContent = v[1] || "";
      $("mex").textContent = v[15]
        ? "Uscita " +
          (d => (d === 8 || d === 11 ? "l'" + d : d === 1 ? "il 1º" : "il " + d))(+v[15].slice(8)) +
          " " +
          v[3].toLowerCase() +
          (DUE.has(v[0]) ? "" : " · " + leftTxt(daysLeft(v[15]))) +
          " · " +
          numV(v[11])
        : "";
      /* ogni dato resta intero: si va a capo solo tra uno e l'altro */
      $("mex").innerHTML = $("mex").textContent.split(" · ").map(x => `<span>${esc(x)}</span>`).join(" ");
    }
    /* il tasto Fusione c'è anche qui, se il pezzo sta in una Top 50 */
    if (FUOLTRE.has(id) || document.querySelector(`.due2 [data-fut="${CSS.escape(id)}"]`)) $("mfut").dataset.fut = id;
    else delete $("mfut").dataset.fut;
    $("mfut").innerHTML = $("mfut").fh = "";
    $("myt").href = yt(id);
    $("myt").textContent = id.startsWith("tt:") ? "Apri su TikTok" : id.startsWith("dm:") ? "Apri su Dailymotion" : "Apri su YouTube";
    $("modal").classList.add("on");
    /* a finestra aperta: il tasto si misura */ fusTop();
    window.DRPC && window.DRPC.finestra(id);
    syncFav();
    setTimeout(mnProx, 0, id);
  };
  addEventListener("message", e => {
    if (!/youtube/.test(e.origin)) return;
    let d;
    try {
      d = typeof e.data === "string" ? JSON.parse(e.data) : e.data;
    } catch (_) {
      return;
    }
    if (!d || !mp.f || e.source !== mp.f.contentWindow) return;
    mpDice(d);
    const t = d.info && d.info.currentTime;
    if (typeof t === "number" && !mp.cambio && !mp.coda) {
      if (mp.stato === -1 && mp.tt && t - mp.tt > 0.05 && t - mp.tt < 3) {
        mp.pub = Date.now();
        /* niente copertina sopra la pubblicità */ if (!$("mcov").classList.contains("ko")) mpVia();
        if (mp.muto) $("mau").hidden = false;
      }
      mp.tt = t;
    }
    /* il tempo della pubblicità non è quello del video */ if (typeof t === "number" && curV && mp.parti && t > 0 && (mp.stato === 1 || mp.stato === 2)) {
      gotT = true;
      lastT = t;
      if (!saveCW.l || Date.now() - saveCW.l > 4000) {
        saveCW.l = Date.now();
        saveCW(t);
      }
    }
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && curV) saveCW(nowT());
  });
  addEventListener("pagehide", () => {
    if (curV) saveCW(nowT());
  });
  const drawCW = () => {
    const b = $("cw");
    if (!b) return;
    const v = cw && DV.find(x => x[0] === cw.id);
    if (!v) {
      b.hidden = true;
      return;
    }
    b.hidden = false;
    b.querySelector(".cwt").textContent = v[1];
    b.querySelector(".cwa").textContent = v[2] + " · " + fmt(cw.t);
    const d = secs(v[4]);
    b.querySelector(".cwbar i").style.width = (d ? Math.min(100, (cw.t / d) * 100) : 0) + "%";
  };
  const close = () => {
    if (!$("modal").classList.contains("on")) return;
    if (history.state && history.state.m) {
      const n = mp.n;
      history.back();
      setTimeout(() => {
        if (n === mp.n && history.state && history.state.m && $("modal").classList.contains("on")) chiudi();
      }, 500);
      return;
    }
    chiudi();
  };
  const chiudi = () => {
    mnVia();
    if (curV) saveCW(nowT());
    mpStop();
    curV = mn.pr = null;
    mn.prima = [];
    $("mnx").hidden = true;
    $("modal").classList.remove("on");
    window.DRPC && window.DRPC.finestra("");
  };
  /* ferma e chiude il video per la scena della Fusione, e lo riprende da dov'era */
  window.zapSospendi = poi => {
    const d = { id: curV, t: nowT(), h: location.hash };
    close();
    (function aspetta(n) {
      if (!$("modal").classList.contains("on")) return poi(d);
      if (!n) chiudi();
      setTimeout(aspetta, 30, n - 1);
    })(12);
  };
  window.zapRiprendi = d => d.h === location.hash && !curV && openV(d.id, d.t);
  if (history.state && history.state.m) history.replaceState(null, "");
  new MutationObserver(() => {
    if ($("modal").classList.contains("on") && !(history.state && history.state.m)) history.pushState({ m: 1 }, "");
  }).observe($("modal"), { attributes: true, attributeFilter: ["class"] });
  addEventListener("popstate", () => {
    if ($("modal").classList.contains("on") && !(history.state && history.state.m)) close();
  });
  $("cw").addEventListener("click", e => {
    if (e.target.closest(".cwx")) {
      cw = null;
      localStorage.removeItem(CWK);
      memo();
      drawCW();
      return;
    }
    if (cw) openV(cw.id, cw.t);
  });
  drawCW();
  $("mclose").addEventListener("click", close);
  $("modal").addEventListener("click", e => {
    if (e.target.id === "modal") close();
  });
  addEventListener("keydown", e => {
    if (e.key !== "Escape") return;
    if ($("modal").classList.contains("on")) {
      close();
      return;
    }
    const s = [...document.querySelectorAll(".sheet")].filter(x => !x.hidden).pop();
    if (s && s.id !== "patto") s.hidden = true;
  });
  $("cw").addEventListener("keydown", e => {
    if (e.target === $("cw") && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      $("cw").click();
    }
  });
  /* Cassetta dei suggerimenti: l'invio vero (zapSug) sta nel modulo Firebase in fondo. */
  const sgMuro = () => {
    if (!EMBED) return;
    const S = new Set(),
      L = girati(V)
        .filter(v => v[5] === "mv" && !v[0].includes(":"))
        .sort(piu)
        .filter(v => !S.has(v[2]) && S.add(v[2]))
        .slice(0, innerWidth < 700 ? 28 : 42);
    $("sgw").innerHTML = L.map(
      v => `<i><img alt="" loading="lazy" decoding="async" src="https://i.ytimg.com/vi/${v[0]}/mqdefault.jpg"></i>`
    ).join("");
  };
  addEventListener("jerks-dati", () => setTimeout(sgMuro, 200), { once: true });
  $("sgf").addEventListener("submit", e => {
    e.preventDefault();
    if (window.zapSug) window.zapSug();
    else $("sgm").textContent = "Non c'è rete. Riprova tra poco.";
  });
  /* Proponiti a DRP (Luca, 29 dic 2026): chi fa musica incolla il link del suo video, Luca decide se entra. Invio, elenco e scelte stanno in account.js (window.zapPro); qui il modulo e l'anteprima della copertina. */
  const PRC = $("prc").innerHTML;
  let prV = "",
    prScritto = false;
  const prM = (t, ok) => {
      $("prm").textContent = t;
      $("prm").classList.toggle("ok", !!ok);
    },
    prVuoto = () => {
      prV = "";
      prScritto = false;
      $("prf").reset();
      $("prn").hidden = true;
      $("prc").innerHTML = PRC;
    };
  /* "Artista - Titolo (Official Video)" -> [artista, titolo]; senza trattino il nome è quello del canale */
  const prLegge = (t, canale) => {
    const pulito = t.replace(/\s*[([][^)\]]*(official|ufficiale|video|audio|visual|lyric|prod|remaster|\b4k\b|\bhd\b)[^)\]]*[)\]]/gi, "").trim(),
      p = pulito.split(/\s+[-–—|]\s+/);
    return p.length > 1 ? [p[0], p[1]] : [canale.replace(/\s*(- Topic|VEVO|Official|Ufficiale)\s*$/i, ""), pulito];
  };
  const prGuarda = async () => {
    const s = $("prl").value.trim(),
      v = mgYt(s);
    if (v === prV && v) return true;
    prM("");
    if (!v) {
      prV = "";
      $("prn").hidden = true;
      $("prc").innerHTML = PRC;
      if (s.length > 15) prM("Questo non è il link di un video YouTube.");
      return false;
    }
    if (!(await mgC2(v))) {
      if (mgYt($("prl").value) === v) prM("Questo video non si trova.");
      return false;
    }
    if (mgYt($("prl").value) !== v) return false;
    prV = v;
    $("prc").innerHTML = `<img alt="" src="https://i.ytimg.com/vi/${v}/hqdefault.jpg">`;
    $("prn").hidden = false;
    try {
      const r = await (await fetch("https://www.youtube.com/oembed?format=json&url=https://www.youtube.com/watch?v=" + v)).json();
      if (prV === v && !prScritto) {
        const [a, b] = prLegge(r.title || "", r.author_name || "");
        $("pra").value = a.slice(0, 60);
        $("prb").value = b.slice(0, 80);
      }
    } catch (_) {}
    return true;
  };
  window.zapProVuoto = prVuoto;
  $("prl").addEventListener("input", prGuarda);
  /* Lasciando il campo la barra in basso ricompare proprio sopra al tasto e il tocco andrebbe perso: il campo resta attivo fino all'invio */
  $("prs").addEventListener("mousedown", e => e.preventDefault());
  $("prn").addEventListener("input", () => {
    prScritto = true;
  });
  $("prf").addEventListener("submit", async e => {
    e.preventDefault();
    if (!$("prl").value.trim()) {
      prM("Incolla il link del tuo video.");
      return $("prl").focus();
    }
    const prima = prV;
    if (!(await prGuarda())) {
      if (!$("prm").textContent) prM("Questo non è il link di un video YouTube.");
      return;
    }
    /* invio premuto appena incollato il link: prima si controllano nome e titolo */
    if (prima !== prV) return $("pra").focus();
    const [a, b] = ["pra", "prb"].map(k => $(k).value.trim().replace(/\s+/g, " "));
    if (a.length < 2) {
      prM("Manca il tuo nome.");
      return $("pra").focus();
    }
    if (!b) {
      prM("Manca il titolo.");
      return $("prb").focus();
    }
    if (byId(prV)) return prM("Questo video è già su DRP.");
    if (!window.zapPro) return prM("Non c'è rete. Riprova tra poco.");
    if (document.activeElement) document.activeElement.blur();
    if ((await window.zapPro.manda({ v: prV, a, b })) === "ok") prVuoto();
  });
  /* Una mascotte per sezione, col gesto di quella sezione (Luca, 30 dic 2026: "senza esagerare"): lui cerca chi manca dal buco nel muro di copertine, lei ti passa il microfono. Si muovono solo quando si vedono; i gesti stanno in stile.css */
  const maVivi = new IntersectionObserver(L => L.forEach(x => x.target.classList.toggle("vivi", x.isIntersecting)));
  ["sgk", "prc"].forEach(k => maVivi.observe($(k)));
  /* le due mascotte in Home pulsano solo quando sono sullo schermo */
  $("chiudi") && maVivi.observe($("chiudi"));
  new IntersectionObserver(L => $("masc").classList.toggle("vivi", L[L.length - 1].isIntersecting)).observe($("masc"));
  /* Droppina, l'assistente di DROP CURIOSITY (droppina.js): si carica solo quando si entra lì. Dalla Home (#gcona) apre la pagina e si presenta. Gli occhi sono disegnati sopra all'immagine, così sbatte le palpebre. */
  const DPO = "M-24-1C-21-13-9-19 4-18C16-17 24-12 33-9C28-4 26 0 24 4C19 13 10 17 0 17C-14 17-24 10-24-1z";
  window.DRPINA = `<span class="dpv" aria-hidden="true"><img src="goccia/droppina.webp?v=1" alt="" width="440" height="528"><svg viewBox="0 0 460 552"><g transform="translate(187 280) scale(-1 1)"><path d="${DPO}"/></g><g transform="translate(273 280)"><path d="${DPO}"/></g></svg></span>`;
  /* Ogni sì dà soddisfazione (Luca, 30 dic 2026: "devi essere sempre appagato visivamente"): quando un cuore o una puntata si accende, dal tasto schizzano gocce di vernice. Mai verso un player. Droppa ha già la sua onda */
  const SPR = "#zfav, #mfav, .cmcu, .gdb",
    spruzza = (b, col) => {
      const r = b.getBoundingClientRect(),
        x = r.left + r.width / 2,
        y = r.top + r.height / 2,
        P = [...document.querySelectorAll("iframe")].map(f => f.getBoundingClientRect()).filter(q => q.width > 40 && q.height > 40),
        c = col || b.classList.contains("cu") ? col || "#ffb81f" : getComputedStyle(b).getPropertyValue("--y") || "#21e27c";
      for (let i = 0; i < 14; i++) {
        const a = ((i + Math.random() * 0.8) / 14) * 6.283,
          l = 16 + Math.random() * 22,
          d = 4 + Math.random() * 7,
          X = Math.cos(a) * (r.width / 2 + l),
          Y = Math.sin(a) * (r.height / 2 + l);
        /* tutto il volo deve restare fuori dai player */ if (
          P.some(q => Math.max(x, x + X) + d > q.left && Math.min(x, x + X) - d < q.right && Math.max(y, y + Y + 12) + d > q.top && Math.min(y, y + Y) - d < q.bottom)
        )
          continue;
        const g = document.createElement("i");
        g.style.cssText = `position:fixed;z-index:96;pointer-events:none;left:${x - d / 2}px;top:${y - d / 2}px;width:${d}px;height:${d}px;border-radius:50%;background:${i % 5 ? c : "#fff"}`;
        document.body.append(g);
        g.animate(
          [
            { transform: `translate(${X * 0.45}px,${Y * 0.45}px) scale(.5)`, opacity: 1 },
            { transform: `translate(${X}px,${Y}px)`, opacity: 1, offset: 0.55, easing: "ease-in" },
            { transform: `translate(${X}px,${Y + 12}px) scale(.2)`, opacity: 0 }
          ],
          { duration: 520 + Math.random() * 160, easing: "cubic-bezier(.1,.8,.3,1)" }
        ).onfinish = () => g.remove();
      }
      b.animate([{ scale: 1 }, { scale: 0.82, offset: 0.2 }, { scale: 1.16, offset: 0.55 }, { scale: 1 }], { duration: 380, easing: "ease-out" });
      navigator.vibrate && navigator.vibrate(9);
    };
  window.zapSpruzza = spruzza;
  addEventListener(
    "click",
    e => {
      const b = e.target.closest && e.target.closest(SPR);
      if (!b || b.getAttribute("aria-pressed") === "true" || b.classList.contains("on") || matchMedia("(prefers-reduced-motion:reduce)").matches) return;
      const k = b.dataset.gk,
        id = b.dataset.gd;
      setTimeout(() => {
        /* la riga delle puntate si ridisegna: si cerca il tasto nuovo */ const n = b.isConnected ? b : id && document.querySelector(`#drw .gdb[data-gd="${id}"][data-gk="${CSS.escape(k)}"]`);
        if (n && (n.getAttribute("aria-pressed") === "true" || n.classList.contains("on"))) spruzza(n);
      }, 40);
    },
    true
  );
  /* La conferma di ogni invio (inviato.js): si scarica alla prima, e la chiama account.js solo quando è andato davvero */ let invQui = null;
  window.zapInviato = t => {
    invQui =
      invQui ||
      new Promise((si, no) => {
        const s = document.createElement("script");
        s.src = con("inviato.js");
        s.onload = si;
        s.onerror = no;
        document.body.appendChild(s);
      });
    invQui.then(
      () => window.DRPinviato(t),
      () => (invQui = null)
    );
  };
  /* la scena di Skizzo (schizzo.js): si scarica alla prima frase da ban. Senza argomenti lo scarica e basta. Se non arriva resta il foglio semplice */ let szQui = null;
  window.zapFuria = (k, perche) => {
    szQui =
      szQui ||
      new Promise((si, no) => {
        const s = document.createElement("script");
        s.src = con("schizzo.js");
        s.onload = si;
        s.onerror = no;
        document.body.appendChild(s);
      });
    return szQui.then(
      () => k && window.zapSchizzo(k, perche),
      () => void (szQui = null)
    );
  };
  /* nome e cognome di persone private in un testo (nomi.js): torna il nome, o "" */ let nmQui = null;
  window.zapPersone = (t, noti) => {
    nmQui =
      nmQui ||
      new Promise((si, no) => {
        const s = document.createElement("script");
        s.src = con("nomi.js");
        s.onload = si;
        s.onerror = no;
        document.body.appendChild(s);
      });
    return nmQui.then(
      () => window.zapNomi(t, noti),
      () => ((nmQui = null), "")
    );
  };
  /* la casellina: gli fai leggere un testo prima di pubblicarlo */ window.zapSkizzo = t => window.zapFuria().then(() => window.zapCasella && window.zapCasella(t));
  $("szk").addEventListener("click", () => window.zapSkizzo());
  let dpQui = null;
  const dpina = () =>
    (dpQui =
      dpQui ||
      new Promise((si, no) => {
        const l = document.createElement("link");
        l.rel = "stylesheet";
        l.href = con("droppina.css");
        l.onload = () => {
          const s = document.createElement("script");
          s.src = con("droppina.js");
          s.onload = si;
          s.onerror = no;
          document.body.appendChild(s);
        };
        l.onerror = no;
        document.head.appendChild(l);
      }).catch(() => {
        dpQui = null;
      }));
  const dpDove = () => {
    document.body.classList.toggle("cupag", location.hash === "#curiosity-tutte" || location.hash.startsWith("#cu-"));
    if (/^#cu(riosity|-)/.test(location.hash) || location.hash === "#punk") dpina();
  };
  addEventListener("hashchange", dpDove);
  setTimeout(dpDove);
  /* Dalla Home Droppina ti porta dentro DROP CURIOSITY (Luca, 29 dic 2026: "ti porta in tutto un altro mondo"): la scena è in droppina.js, si prepara quando il riquadro è in vista */
  new IntersectionObserver((L, o) => {
    if (!L.some(e => e.isIntersecting)) return;
    o.disconnect();
    dpina().then(() => window.DRPL && DRPL.prontaIna());
  }).observe($("gcona"));
  $("gcona").addEventListener("click", () => {
    if (nasManca()) return document.querySelector(".dropcu").click();
    dpina().then(() => (window.DRPINAentra ? window.DRPINAentra(() => enterDrop("#curiosity")) : enterDrop("#curiosity")));
  });
  /* Droppino, la goccia assistente: sta in goccia.js e goccia.css e si carica a Home già pronta. Qui le si passano solo i dati. Parte SOLO dal tasto #gcon in Home. */
  document.getElementById("gcon").addEventListener("click", () => {
    if (!window.zapGoccia) window.DRPA = 1;
  });
  /* Sotto a cosa sta un commento (commenti.js): v:VIDEO, m:ARTICOLO, c:RECENSIONE. {t titolo, s sotto, i immagine, apri}; null se è scaduto o tolto */ const posto = k => {
    const id = k.slice(2);
    if (k[0] === "v") {
      const v = byId(id),
        cu = v ? -1 : CU.findIndex(x => x.id === id);
      if (v) return { t: v[2] + " – " + v[1], i: thumb(id), apri: () => window.zapOpen(id, true) };
      if (cu >= 0)
        return {
          t: CU[cu].artista + " – " + CU[cu].titolo,
          i: thumb(id),
          apri: () => {
            cuApri(cu);
            window.DRPC.foglio(k);
          }
        };
      /* i video legati a un articolo */ const g = mgV(id);
      return g ? { t: g[2] + " – " + g[1], i: thumb(id), apri: () => openV(id, 0, false, true) } : null;
    }
    if (k[0] === "m") {
      const r = MG.concat(MGU).find(x => x.id === id);
      if (!r && !id.startsWith("u-")) return null;
      return { t: r ? r.artista + " – " + r.titolo : "Un articolo del Magazine", i: "", apri: () => (location.hash = "#magazine/" + id) };
    }
    const m = /_\d{4}-\d\d-\d\d_([a-z0-9-]+)$/.exec(id);
    if (!m) return null;
    const a = voA(m[1], m[1].replace(/-/g, " "));
    return {
      t: "Recensione di " + a.artista,
      i: cnImg(a),
      apri: () => {
        location.hash = "#vostri/" + m[1];
        setTimeout(() => window.DRPC.foglio(k), 250);
      }
    };
  };
  /* i commenti nel DROP: il video si fa piccolo in alto e il foglio sta sotto, mai sopra al player */ const piega = () => cur >= 0 && $("zap").classList.contains("on") && place(cur);
  /* le clip scelte con Droppina vanno subito dopo quella in corso, poi DROP CURIOSITY continua da solo */ const cuDopo = ids => {
    const da = Math.max(cur, 0) + 1,
      ks = ids.map(id => DZ.findIndex(v => v[0] === id)).filter(i => i >= DV.length);
    if (!ks.length) return;
    $("feed")
      .querySelectorAll(".sl")
      .forEach(el => {
        if (+el.dataset.i >= da) el.remove();
      });
    order.length = da;
    order.push(...ks);
    const altri = batch()
      .filter(k => !ks.includes(k))
      .slice(0, 40);
    order.push(...altri);
    addSlides([...ks, ...altri], da);
    goTo(da);
  };
  window.DRPX = {
    posto,
    CU: () => CU,
    cuApri,
    cuDopo,
    piega,
    CN: () => CNA,
    V: () => V,
    DV: () => DV,
    VN: () => VN,
    lava,
    mundi,
    bolo,
    liguria,
    VA: () => VA,
    RG: () => RG,
    fav: () => fav,
    dr: () => dr,
    piu,
    byId,
    yt,
    thumb,
    conti,
    esc,
    girati,
    primo,
    enterDrop,
    NODROP,
    CUORE,
    FUORI,
    ind,
    suona,
    taste: () => taste,
    /* le cinque domande a chi entra (benvenuto.js): da qui il prossimo DROP si rifà */ rispondi: (i, a) => {
      taste = { ...taste, ["q:" + i]: a };
      salvaGusti();
      if (!$("zap").classList.contains("on")) builtMode = "";
    },
    azzeraGusti: () => {
      taste = {};
      salvaGusti();
    },
    alb: () => alb,
    secs
  };
  {
    const G = () => {
      if (!V.length) {
        setTimeout(G, 300);
        return;
      }
      const l = document.createElement("link");
      l.rel = "stylesheet";
      l.href = con("goccia.css");
      l.onload = () => {
        const s = document.createElement("script");
        s.src = con("goccia.js");
        const k = document.createElement("script");
        k.src = con("sapere.js");
        k.onload = k.onerror = () => document.body.appendChild(s);
        const z = document.createElement("script");
        z.src = con("goccia-liquido.js");
        z.onload = () => DRPL.pronta();
        document.body.appendChild(z);
        document.body.appendChild(k);
      };
      document.head.appendChild(l);
    };
    setTimeout(G, 900);
  }
  /* Il giro del DROP, un tasto alla volta (giro.js). DRPGIRO() da capo, DRPGIRO("droppa") o DRPGIRO("carte") da lì; da qualunque pagina porta su #drop */
  {
    let carico = null;
    window.DRPGIRO = passo => {
      carico ||= new Promise((si, no) => {
        const l = document.createElement("link"),
          s = document.createElement("script");
        l.rel = "stylesheet";
        l.href = con("giro.css");
        s.src = con("giro.js");
        l.onload = () => document.body.appendChild(s);
        s.onload = si;
        l.onerror = s.onerror = () => ((carico = null), no());
        document.head.appendChild(l);
      });
      if (location.hash !== "#drop" || !$("zap").classList.contains("on")) enterDrop("#drop");
      return carico.then(() => window.DRPGIRO.apri(passo), () => {});
    };
  }
  /* Le cinque domande a chi si è appena iscritto (benvenuto.js). Mai sopra a un video: se ne sta guardando uno si aspetta che esca. "Rifacciamo le domande" all'assistente le riapre. */
  {
    let parte = 0;
    const libero = () => !document.querySelector("#zap.on,.modal.on,.sheet:not([hidden]),#gcs,#bv"),
      carica = () => {
        const l = document.createElement("link"),
          s = document.createElement("script");
        l.rel = "stylesheet";
        l.href = con("benvenuto.css");
        s.src = con("benvenuto.js");
        l.onload = () => document.body.appendChild(s);
        s.onload = () => window.DRPBV();
        document.head.appendChild(l);
      };
    window.zapBenvenuto = () => {
      clearInterval(parte);
      parte = setInterval(() => {
        /* le gocce lucide le disegna goccia.js */ if (!V.length || !window.DRPTASTO || document.hidden || !libero()) return;
        clearInterval(parte);
        window.DRPBV ? window.DRPBV() : carica();
      }, 250);
    };
  }
  /* i due che sbirciano tra Pop-Punk e Lava: "Chiudi app", la sigla di chiusura (ciao.js). Si carica solo quando ci si avvicina */
  {
    const b = $("chiudi");
    let pronta;
    const carica = () =>
      (pronta ||= new Promise((si, no) => {
        const l = document.createElement("link"),
          s = document.createElement("script");
        l.rel = "stylesheet";
        l.href = con("ciao.css");
        s.src = con("ciao.js");
        l.onload = () => document.body.appendChild(s);
        s.onload = si;
        l.onerror = s.onerror = () => {
          pronta = null;
          no();
        };
        document.head.appendChild(l);
      }));
    /* prima che arrivino i dati la Home è corta e il tasto sembra già vicino: si guarda solo dopo */
    (function G() {
      if (!V.length) return setTimeout(G, 1200);
      new IntersectionObserver((e, io) => e.some(x => x.isIntersecting) && (io.disconnect(), carica().catch(() => {})), { rootMargin: "500px" }).observe(b);
    })();
    b.addEventListener("click", () => {
      if (b.classList.contains("giu")) return;
      b.classList.add("giu");
      try {
        if (P && pReady) P.pauseVideo();
      } catch (_) {}
      const su = () => setTimeout(() => b.classList.remove("giu"), 700);
      Promise.all([carica(), new Promise(f => setTimeout(f, 260))]).then(() => DRPCIAO()).catch(() => {}).then(su);
    });
  }
  /* ---------- I sette segreti (Luca, 31 dic 2026: "fai una sezione degli easter eggs che si resettano il primo gennaio di ogni anno"; "sette carte per sette segreti": ognuno ha dentro la sua Leggendaria).
     Qui il conto e gli inneschi; pagina, scene e guscio che si apre stanno in segreti.js, caricato solo quando serve. "theo", "calma" e "salta" li segnala droppina.js con l'evento "drp-uovo": nella pagina restano muti, non si spiega perché succedono.
     "jerks-uo" = {b: {artista: quando, le carte Buon 2027}, s: {segreto: quando}, l: {anno: [segreti trovati]}, p: {anno: [segreto della carta platinata, quando]}}. Nell'account viaggia dentro "memoria", alla voce "uo" di p. Vale chi è stato trovato quest'anno: il 1° gennaio si richiudono da soli, l resta: sono le carte vinte. ---------- */
  const UOID = ["cade", "buio", "theo", "scontro", "calma", "salta", "fiamme"],
    uoOra = () => Date.now() + scarto,
    /* l'anno in Italia, per tutti nello stesso istante anche col telefono su un altro fuso (a Capodanno qui è sempre un'ora avanti a Greenwich) */ annoIt = t => new Date(t + 36e5).getUTCFullYear(),
    /* la prima edizione è il 2027 */ uoAnno = t => Math.max(2027, annoIt(t || uoOra())),
    /* Luca, 31 dic 2026: le Leggendarie "si possono sbloccare per un anno", poi "finito il 2027 non si possono più sbloccare". Prima del 1° gennaio 2027 è tutto chiuso e nascosto, tranne che per lui, che li prova. A fine anno uoAnno passa al 2028 e in quei gusci le carte del 2027 non ci sono più */ uoAperto = () => zero || annoIt(uoOra()) >= 2027,
    /* quale carta c'è in ogni guscio, anno per anno. Le sette del 2027 le ha scelte Luca. Un anno senza riga = segreti senza carte */ UOCARTE = {
      2027: { cade: "Olly", buio: "18K", theo: "Macello", scontro: "Juli", calma: "ANNA", salta: "22simba", fiamme: "Ultimo" }
    };
  function uoUnisci(a, b) {
    const U = { s: {}, l: {}, p: {}, b: {} };
    for (const o of [a, b]) {
      if (!o || typeof o !== "object") continue;
      for (const k of UOID) {
        const t = +(o.s || {})[k] || 0,
          v = U.s[k] || 0;
        /* anno più nuovo; nello stesso anno conta la prima volta */ if (t && (!v || uoAnno(t) > uoAnno(v) || (uoAnno(t) === uoAnno(v) && t < v))) U.s[k] = t;
      }
      const vinte = Object.entries(o.l || {}).concat(UOID.filter(k => +(o.s || {})[k]).map(k => [uoAnno(o.s[k]), [k]]));
      for (const [y, L] of vinte) if (/^20\d\d$/.test(y) && Array.isArray(L)) U.l[y] = UOID.filter(k => L.includes(k) || (U.l[y] || []).includes(k));
      /* una Platinum all'anno e non si cambia: tra due telefoni vale la prima scelta */ for (const [y, x] of Object.entries(o.p || {})) if (/^20\d\d$/.test(y) && Array.isArray(x) && UOID.includes(x[0]) && +x[1] > 0 && (!U.p[y] || +x[1] < U.p[y][1])) U.p[y] = [x[0], +x[1]];
      /* le carte Buon 2027: una volta prese restano */ for (const a in ANNF) if (+(o.b || {})[a] > 0) U.b[a] = Math.min(U.b[a] || Infinity, +o.b[a]);
    }
    return U;
  }
  let UO = uoUnisci();
  try {
    UO = uoUnisci(JSON.parse(localStorage.getItem("jerks-uo") || "{}"));
  } catch (_) {}
  const uoHa = k => !!UO.s[k] && uoAnno(UO.s[k]) === uoAnno(),
    uoMetti = o => {
      UO = o;
      localStorage.setItem("jerks-uo", JSON.stringify(UO));
      uoRiga();
      dispatchEvent(new Event("drp-uova"));
    },
    uoRiga = () =>
      document.querySelectorAll(".uvr span").forEach(e => {
        e.parentNode.hidden = !uoAperto();
        const n = UOID.filter(uoHa).length;
        e.innerHTML = UOID.map((_, i) => `<i${i < n ? ' class="si"' : ""}></i>`).join("");
        e.setAttribute("role", "img");
        e.setAttribute("aria-label", n + " trovati su " + UOID.length);
      });
  let uoP = null;
  const uova = () =>
    (uoP ||= new Promise((si, no) => {
      const l = document.createElement("link"),
        s = document.createElement("script");
      l.rel = "stylesheet";
      l.href = con("segreti.css");
      s.src = con("segreti.js");
      l.onload = () => document.body.appendChild(s);
      s.onload = () => si(window.DRPSEG);
      l.onerror = s.onerror = () => {
        uoP = null;
        no();
      };
      document.head.appendChild(l);
    }));
  const uoApri = () => (uoAperto() ? (uoRiga(), uova().then(S => S.pagina(), () => {})) : location.replace("#home")),
    uoScena = (k, da) => uoAperto() && uova().then(S => S.scena(k, da), () => {}),
    /* c'è ancora da trovare, e adesso si può */ uoDa = k => uoAperto() && !uoHa(k);
  /* misuratore di velocità per un telefono vero: si apre solo dal link con #misura */ if (location.hash === "#misura") {
    const s = document.createElement("script");
    s.src = con("misura.js");
    document.body.append(s);
  }
  window.DRPUOVA = {
    ID: UOID,
    ha: uoHa,
    /* questo segreto si può trovare adesso */ da: uoDa,
    quanti: () => UOID.filter(uoHa).length,
    anno: () => uoAnno(),
    /* la Leggendaria dentro a un guscio di quest'anno */ carta: k => (UOCARTE[uoAnno()] || {})[k] || "",
    /* tutte le carte vinte: {2027: ["Olly", ...]}. Luca le ha tutte, qualunque sia il conto dei segreti ("sono il capo", 31 dic 2026) */ leggendarie: () => {
      const V = Object.fromEntries(Object.entries(UO.l).map(([y, L]) => [y, L.map(k => (UOCARTE[y] || {})[k]).filter(Boolean)]));
      if (zero) for (const y in UOCARTE) if (+y <= uoAnno()) V[y] = UOID.map(k => UOCARTE[y][k]);
      return V;
    },
    /* la carta platinata di quell'anno, o "" */ platinum: y => (UO.p[y] ? (UOCARTE[y] || {})[UO.p[y][0]] || "" : ""),
    /* l'anno in cui le ha tutte e sette e deve ancora scegliere, o 0. Vale anche dopo Capodanno: la carta resta di quell'anno */ sceglie: () => +Object.keys(UO.l).find(y => UOCARTE[y] && UO.l[y].length === UOID.length && !UO.p[y]) || 0,
    platina: (a, y) => {
      const k = UOID.find(k => (UOCARTE[y] || {})[k] === a);
      if (!k || window.DRPUOVA.sceglie() !== +y) return false;
      uoMetti(uoUnisci({ ...UO, p: { ...UO.p, [y]: [k, uoOra()] } }));
      memo();
      return true;
    },
    /* Luca può rifare la scena della scelta quando vuole, senza salvare niente */ prova: () => zero,
    trova: k => {
      if (!UOID.includes(k) || !uoDa(k)) return false;
      uoMetti(uoUnisci({ ...UO, s: { ...UO.s, [k]: uoOra() } }));
      memo();
      uova().then(S => S.scopri(k), () => {});
      return true;
    }
  };
  addEventListener("drp-uovo", e => window.DRPUOVA.trova(e.detail));
  uoRiga();
  addEventListener("drp-ora", () => uoMetti(UO));
  addEventListener("hashchange", uoRiga);
  document.addEventListener("visibilitychange", uoRiga);
  /* app aperta a mezzanotte di Capodanno */ {
    const m = Date.UTC(annoIt(uoOra()) + 1, 0, 1) - 36e5 - uoOra();
    if (m < 864e5) setTimeout(() => uoMetti(UO), m + 1500);
  }
  /* I nostri quattro stanno sparsi nell'app, ognuno dove c'entra col suo artista (Luca, 31 dic 2026: "magari devi risolvere qualche testo, qualcosa di musica italiana, però più di quello"). Già trovati non si mettono più in mezzo: si rifanno dalla pagina */
  /* 1, Olly: in Cerca il titolo del pezzo che ha vinto Sanremo 2025 */ ["hq", "sq2"].forEach(i =>
    $(i).addEventListener("input", e => {
      if (!/^balorda nostalgia$/.test(e.target.value.toLowerCase().trim()) || !uoDa("cade")) return;
      e.target.value = "";
      e.target.dispatchEvent(new Event("input"));
      e.target.blur();
      uoScena("cade");
    })
  );
  /* 2, 18K: diciotto tocchi sulla scritta "Novità Trap", in Home (l'insegna "Trap Zone" è nascosta da lancio.css dalla v733: lì non si poteva più trovare), che a ogni tocco perde luce. Dopo tre secondi senza tocchi si riaccende */ {
    const box = $("nov-trap");
    let n = 0,
      t = 0,
      h = null;
    const su = () => {
      n = 0;
      if (h) h.style.opacity = "";
    };
    /* la fila si ridisegna: si ascolta il riquadro, non la scritta */ box.addEventListener("click", e => {
      h = e.target.closest("h2");
      if (!h || !uoDa("buio")) return;
      clearTimeout(t);
      n++;
      if (n === 3) uova().catch(() => {});
      if (n >= 18) {
        uoScena("buio");
        return (t = setTimeout(su, 1500));
      }
      h.style.opacity = 1 - n * 0.05;
      h.animate([{ opacity: 0.15 }, { opacity: 1, offset: 0.3 }, { opacity: 0.3, offset: 0.45 }, { opacity: 1 - n * 0.05 }], { duration: 190 });
      navigator.vibrate && navigator.vibrate(6);
      t = setTimeout(su, 3000);
    });
  }
  /* 3, Juli che fa incontrare le voci: in Home uno trascinato addosso all'altro. In verticale la pagina scorre come sempre */ {
    const A = [$("gcon"), $("gcona")];
    let d = null;
    const giu = () => {
      if (!d) return;
      const { b, f } = d;
      d = null;
      f.style.translate = "";
      b.classList.remove("uvt");
    };
    A.forEach((b, i) => {
      b.addEventListener("pointerdown", e => {
        if (e.button || b.classList.contains("su") || !uoAperto()) return;
        const f = b.querySelector(".gn-f"),
          r = f.getBoundingClientRect(),
          q = A[1 - i].querySelector(".gn-f").getBoundingClientRect();
        d = { b, f, x: e.clientX, y: e.clientY, m: q.left + q.width / 2 - r.left - r.width / 2, id: e.pointerId };
      });
      b.addEventListener("dragstart", e => e.preventDefault());
      /* chi è stato trascinato non è stato toccato */ b.addEventListener(
        "click",
        e => {
          if (!b._uv) return;
          b._uv = 0;
          e.preventDefault();
          e.stopImmediatePropagation();
        },
        true
      );
    });
    addEventListener("pointermove", e => {
      if (!d || e.pointerId !== d.id) return;
      const x = e.clientX - d.x,
        y = e.clientY - d.y;
      if (!d.b.classList.contains("uvt")) {
        if (Math.abs(x) < 9 || Math.abs(x) < Math.abs(y)) return;
        d.b.classList.add("uvt");
        d.b._uv = 1;
        setTimeout(b => (b._uv = 0), 4000, d.b);
        uova().catch(() => {});
      }
      d.f.style.translate = `${x}px ${y * 0.5}px`;
      if (Math.abs(x) > Math.abs(d.m) * 0.62 && x * d.m > 0) {
        giu();
        uoScena("scontro");
      }
    });
    ["pointerup", "pointercancel"].forEach(k => addEventListener(k, giu));
  }
  /* 4, Ultimo: nei Concerti si tiene premuto il titolo, come un accendino */ {
    let t = 0;
    const b = $("cotit"),
      no = () => clearTimeout(t);
    b.addEventListener("pointerdown", e => {
      no();
      t = setTimeout(uoScena, 550, "fiamme", [e.clientX, e.clientY]);
    });
    b.addEventListener("contextmenu", e => e.preventDefault());
    ["pointerup", "pointercancel", "pointerleave"].forEach(k => b.addEventListener(k, no));
  }
  /* In cima alla Home la testata è trasparente e si vede la luce della copertina */
  {
    const h = document.querySelector(".bar"),
      a = document.createElement("i");
    /* un segno alto 12 pixel in cima alla pagina: chiedere scrollY a ogni passo faceva rifare i conti mentre si scorre */
    a.style.cssText = "position:absolute;top:0;left:0;width:1px;height:12px;pointer-events:none";
    document.body.prepend(a);
    new IntersectionObserver(([e]) => h.classList.toggle("cima", e.isIntersecting || scrollY < 12)).observe(a);
  }
  /* Frecce delle file, solo col mouse: una coppia sola, che va sulla fila dove sei. Col dito si scorre e basta */
  if (matchMedia("(hover:hover) and (pointer:fine)").matches) {
    const F = [-1, 1].map(d => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "frc " + (d < 0 ? "fsx" : "fdx");
      b.setAttribute("aria-label", d < 0 ? "Indietro" : "Avanti");
      b.tabIndex = -1;
      b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 4.5l7.5 7.5-7.5 7.5"/></svg>';
      b.addEventListener("click", e => {
        e.stopPropagation();
        if (fila) fila.scrollBy({ left: d * fila.clientWidth * 0.82, behavior: fermoF ? "auto" : "smooth" });
      });
      return document.body.appendChild(b);
    });
    const fermoF = matchMedia("(prefers-reduced-motion:reduce)").matches;
    let fila = null;
    const metti = () => {
      const r = fila && fila.isConnected && fila.getBoundingClientRect(),
        t = r && fila.querySelector(".im, .th, .ai, .rf, .mgi"),
        q = t && t.getBoundingClientRect(),
        resto = r ? fila.scrollWidth - fila.clientWidth : 0;
      F.forEach((b, i) => {
        const si = q && resto > 8 && (i ? fila.scrollLeft < resto - 8 : fila.scrollLeft > 8);
        b.classList.toggle("si", !!si);
        if (si) {
          b.style.top = q.top + q.height / 2 + "px";
          b.style.left = (i ? Math.min(r.right, innerWidth) - 34 : Math.max(r.left, 0) + 34) + "px";
        }
      });
    };
    document.addEventListener("pointerover", e => {
      if (e.target.closest(".frc")) return;
      const f = e.target.closest(".rail, .mor, .t10r");
      if (f === fila) return;
      if (fila) fila.removeEventListener("scroll", metti);
      fila = f;
      if (fila) fila.addEventListener("scroll", metti, { passive: true });
      metti();
    });
    addEventListener("scroll", e => e.target !== fila && metti(), { capture: true, passive: true });
    addEventListener("hashchange", () => ((fila = null), metti()));
  }
}
