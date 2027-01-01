/* I sette segreti di DRP (Luca, 31 dic 2026): la pagina #segreti, il guscio che si apre quando ne trovi uno e le quattro scene.
   Il conto, il salvataggio e gli inneschi stanno in app.js (DRPUOVA). Le immagini in segreti/ le fa gusci.py con Blender: ch = chiuso, ap = aperto, tappo = il pezzo che salta.
   "theo", "calma" e "salta" non hanno parole, da nessuna parte: succedono e basta (Luca). Mai niente sopra a un player: il guscio aspetta che si chiuda. */
window.DRPSEG = (() => {
  "use strict";
  const D = document,
    $ = i => D.getElementById(i),
    U = window.DRPUOVA,
    fermo = matchMedia("(prefers-reduced-motion:reduce)"),
    img = (k, c) => `<img class="${c || ""}" src="segreti/${k}.webp?v=1" alt="" width="480" height="682" draggable="false">`,
    el = (c, h = "") => {
      const e = D.createElement("div");
      e.className = c;
      e.innerHTML = h;
      return e;
    },
    /* la Leggendaria piccola: la disegna DRPLEGG; finché non c'è, coperta con la goccia e il nome */
    GO = '<svg viewBox="4 1 16 22" aria-hidden="true"><path d="M12 1.8c3.6 4.6 7.4 8.6 7.4 13a7.4 7.4 0 0 1-14.8 0c0-4.4 3.8-8.4 7.4-13z"/></svg>',
    mini = (a, y = U.anno(), pt) => (window.DRPLEGG ? window.DRPLEGG.mini(a, y, pt) : `<i class="uvm">${GO}<b>${a}</b></i>`),
    vibra = v => navigator.vibrate && navigator.vibrate(v),
    clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)),
    attesa = ms => new Promise(f => setTimeout(f, ms)),
    VERDE = [0.11, 0.87, 0.46],
    ARANCIO = [1, 0.47, 0.04],
    GIALLO = [1, 0.72, 0.05];
  /* n nome, i indizio da coperto, c colore della vernice */
  const S = {
    cade: { n: "Balorda", i: "Sanremo 2025, il pezzo che ha vinto. Scrivi il titolo in Cerca.", c: VERDE },
    buio: { n: "Al buio", i: "L'oro puro ne ha 24. Togline 6: tanti tocchi, sulla scritta Novità Trap, in Home.", c: [0.36, 0.3, 0.9] },
    scontro: { n: "Frontale", i: "Juli fa incontrare le voci. In Home due si guardano e basta. Avvicinali.", c: VERDE, c2: ARANCIO },
    fiamme: { n: "Accendini", i: "Ai concerti, chi arriva Ultimo accende il titolo. Tienilo premuto.", c: [1, 0.3, 0.06] },
    theo: { c: GIALLO },
    calma: { c: GIALLO },
    salta: { c: GIALLO }
  };

  /* ---------- la vernice: la stessa dei tasti (DRPT.BASE), con due colori ----------
     cresce dal punto P, gira, e poi cola via dal basso */
  const FS = () =>
    window.DRPT.BASE.replace("uniform vec3 C;", "vec3 C;") +
    `uniform vec2 R,P;
uniform vec3 C1,C2;
uniform float A,F,W; // quanto è cresciuta, quanto è colata, quanto gira
uniform vec4 B[16];
float campo(vec2 p){
  vec2 u=p-P;float L=length(R),a=atan(u.y,u.x);
  float d=length(u)-A*L*(.62+.13*sin(a*5.+1.)+.10*sin(a*9.-2.)+.07*sin(a*14.+T*3.));
  if(A<=.001)d=1e4;
  for(int i=0;i<16;i++)if(B[i].z>.1)d=sm(d,length(p-B[i].xy)-B[i].z,30.);
  if(F>0.){
    float x=p.x/R.x*6.283,g=no(vec2(p.x*.018,3.))*.75+.25*no(vec2(p.x*.05,9.));
    float y=F*F*R.y*1.75-R.y*.12-(g*R.y*.62)*smoothstep(0.,.35,F);
    d=max(d,(y-p.y)*.72);
  }
  return d;
}
float alto(vec2 p,float d){
  float f=1.-exp(min(d,0.)/13.);vec2 u=p*.0085;
  vec2 v=p-P;float g=atan(v.y,v.x),l=length(v);
  return 34.*sqrt(max(f*(2.-f),0.))+42.*no(u*.9+vec2(T*.4,-T*.7)+1.3*vec2(no(u-T*.4),no(u.yx+T*.3+7.)))+W*9.*smoothstep(10.,120.,l)*sin(g*2.+l*.022-T*5.);
}
void main(){
  vec2 p=vec2(gl_FragCoord.x,H-gl_FragCoord.y)/q;
  float d=campo(p),px=.75/q;
  if(d>px){o=vec4(0,0,0,exp(-d*.05)*.4*step(.002,A+B[0].z));return;}
  vec2 v=p-P;float l=length(v),g=W*5.2*exp(-l*.0055)+.35*(no(p*.012+T*.3)-.5);
  float s=v.x*cos(g+W*T*.9)-v.y*sin(g+W*T*.9)+18.*(no(p*.02+T*.5)-.5);
  C=mix(C1,C2,smoothstep(-3.,3.,s));
  vec2 e=vec2(1.6,0);float a0=alto(p,d);
  vec3 n=normalize(vec3(-(alto(p+e,campo(p+e))-a0),-(alto(p+e.yx,campo(p+e.yx))-a0),1.6*1.15));
  // dove si toccano resta un solco
  float sol=1.-.5*exp(-s*s*.02)*step(.01,length(C1-C2));
  float al=smoothstep(px,-px,d);o=vec4(fine(vernice(n,1.,sol))*al,al);
}`;
  let G = null;
  /* c1, c2 colori; x, y da dove; largo = quanto schermo prende; metà() quando è tutta su; ritorna quando è colata via */
  const vernice = ({ tela, c1, c2 = c1, x, y, largo = 1, gira = 0, meta }) =>
    new Promise(fatto => {
      const c = tela,
        W = innerWidth,
        H = innerHeight,
        q = Math.min(1.25, devicePixelRatio || 1) * Math.min(1, Math.sqrt(520000 / (W * H)));
      let gl, u;
      const esci = () => {
        meta && meta();
        meta = null;
        fatto();
      };
      if (fermo.matches || !window.DRPT) return esci();
      try {
        c.width = Math.round(W * q);
        c.height = Math.round(H * q);
        gl = c.getContext("webgl2", { alpha: true, antialias: false });
        const pr = gl.createProgram();
        [
          [gl.VERTEX_SHADER, window.DRPT.VS],
          [gl.FRAGMENT_SHADER, FS()]
        ].forEach(([t, s]) => {
          const z = gl.createShader(t);
          gl.shaderSource(z, s);
          gl.compileShader(z);
          gl.attachShader(pr, z);
        });
        gl.bindAttribLocation(pr, 0, "a");
        gl.linkProgram(pr);
        if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw Error(gl.getAttachedShaders(pr).map(z => gl.getShaderInfoLog(z)).join());
        gl.useProgram(pr);
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        gl.enableVertexAttribArray(0);
        gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
        u = n => gl.getUniformLocation(pr, n);
      } catch (e) {
        console.warn("segreti", e);
        return esci();
      }
      gl.viewport(0, 0, c.width, c.height);
      G = Object.fromEntries("T H q X R P C1 C2 A F W B".split(" ").map(n => [n, u(n)]));
      gl.uniform1f(G.H, c.height);
      gl.uniform1f(G.q, q);
      gl.uniform1f(G.X, 0);
      gl.uniform2f(G.R, W, H);
      gl.uniform2f(G.P, x, y);
      gl.uniform3fv(G.C1, c1);
      gl.uniform3fv(G.C2, c2);
      const SU = 620,
        TIENI = gira ? 900 : 60,
        GIU = 1150,
        L = Math.hypot(W, H),
        sp = Array.from({ length: 16 }, (_, i) => [(i / 16) * 6.283 + Math.random() * 0.4, 0.35 + Math.random() * 0.75, 7 + Math.random() * 20]),
        t0 = performance.now();
      const f = () => {
        const t = performance.now() - t0,
          a = clamp(t / SU),
          e = 1 - (1 - a) ** 3,
          fu = clamp((t - SU - TIENI) / GIU),
          B = new Float32Array(64);
        if (t > SU * 0.8 && meta) {
          meta();
          meta = null;
        }
        if (fu >= 1) {
          gl.getExtension("WEBGL_lose_context")?.loseContext();
          c.style.visibility = "hidden";
          return fatto();
        }
        sp.forEach(([g, v, r], i) => {
          const k = (t / 1000) * 1.9;
          fu < 0.6 && B.set([x + Math.cos(g) * v * e * L * 0.6 * largo, y + Math.sin(g) * v * e * L * 0.5 * largo + 120 * k * k, r * clamp(a * 6)], i * 4);
        });
        gl.uniform1f(G.T, t / 1000 + 2);
        gl.uniform1f(G.A, e * 1.15 * largo);
        gl.uniform1f(G.F, fu);
        gl.uniform1f(G.W, gira * clamp((t - 250) / 700));
        gl.uniform4fv(G.B, B);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        requestAnimationFrame(f);
      };
      f();
    });

  /* ---------- il guscio che si apre ---------- */
  const CODA = "jerks-uon",
    coda = x => {
      try {
        if (x) localStorage.setItem(CODA, JSON.stringify(x));
        return x || JSON.parse(localStorage.getItem(CODA) || "[]").filter(k => S[k] && U.ha(k));
      } catch (_) {
        return [];
      }
    };
  let scena = 0,
    aperto = null,
    guardia = 0;
  /* si può mostrare: niente player in vista, niente finestre aperte, niente scene in corso */
  const calmo = () =>
    !D.hidden &&
    !scena &&
    !aperto &&
    !D.body.classList.contains("zapping") &&
    !D.querySelector(".modal.on, .sheet:not([hidden]), #oro:not([hidden]), #cuv:not([hidden]), #drp") &&
    ![...D.querySelectorAll("iframe:not(#mscalda)")].some(f => {
      const r = f.getBoundingClientRect();
      return r.width > 40 && r.height > 40 && r.bottom > 0 && r.top < innerHeight && getComputedStyle(f).visibility !== "hidden";
    });
  const guarda = () => {
    if (!coda().length) {
      clearInterval(guardia);
      guardia = 0;
      return;
    }
    if (!guardia) guardia = setInterval(guarda, 900);
    if (calmo()) apri(coda()[0]);
  };
  const apri = k => {
    coda(coda().filter(x => x !== k));
    const n = U.quanti(),
      tot = U.ID.length,
      s = S[k],
      carta = U.carta(k),
      o = el(
        "",
        `<div class="uvw">${img("ap-" + k, "ap")}${img("ch-" + k, "ch")}${img("tappo", "tp")}</div><canvas aria-hidden="true"></canvas><div class="uvt1" role="status">${s.n ? `<b>${s.n}</b>` : ""}<span role="img" aria-label="${n} trovati su ${tot}">${U.ID.map((_, i) => `<i${i < n ? ' class="si"' : ""}></i>`).join("")}</span><button type="button" class="hbtn">${n === tot && U.sceglie() ? "Scegli la tua Platinum ›" : "Guardali ›"}</button></div>${carta ? `<div class="uvca">${mini(carta, U.anno(), false)}</div>` : ""}`
      ),
      cv = o.querySelector("canvas"),
      /* la vernice sta dietro al guscio aperto */ w = o.querySelector(".uvw");
    const pronto = () => {
      if (carta) o.querySelector(".uvca").innerHTML = mini(carta);
      o.classList.add("f3");
    };
    o.id = "uvo";
    o.prepend(cv);
    aperto = o;
    o.setAttribute("role", "dialog");
    o.setAttribute("aria-label", "Hai trovato un segreto");
    const via = () => {
      if (aperto !== o) return;
      aperto = null;
      o.classList.add("via");
      removeEventListener("keydown", esc);
      removeEventListener("hashchange", via);
      setTimeout(() => (o.remove(), guarda()), 480);
    };
    const esc = e => e.key === "Escape" && via();
    o.addEventListener("click", e => {
      if (e.target.closest("button")) {
        via();
        location.hash = "#segreti";
        /* la settima: si va dritti alla scelta */ if (n === tot && U.sceglie()) setTimeout(scegli, 750, U.sceglie());
      } else if (o.classList.contains("f3")) via();
    });
    addEventListener("keydown", esc);
    addEventListener("hashchange", via);
    D.body.append(o);
    Promise.all([...o.querySelectorAll("img")].map(i => i.decode().catch(() => {}))).then(async () => {
      if (fermo.matches) return o.classList.add("f2", "f3");
      o.classList.add("f1");
      await attesa(500);
      vibra(25);
      await attesa(1080);
      if (!o.isConnected) return;
      vibra([18, 40, 60]);
      const r = w.getBoundingClientRect();
      o.classList.add("f2");
      setTimeout(() => {
        const r = w.getBoundingClientRect();
        if (carta && window.DRPLEGG && aperto === o) window.DRPLEGG.esce(carta, U.anno(), r).then(x => (x === "album" ? via() : pronto()), pronto);
        else o.classList.add("f3");
      }, 1450);
      vernice({ tela: cv, c1: s.c, c2: s.c2, x: r.left + r.width / 2, y: r.top + r.height * 0.6, largo: 0.62 });
    });
  };
  const scopri = k => {
    coda([...coda().filter(x => x !== k), k]);
    /* prima finisce quello che sta succedendo */ setTimeout(guarda, 500);
  };

  /* ---------- la Platinum: la scelta ----------
     Luca, 31 dic 2026: "se completi tutte le 7 carte leggendarie, puoi scegliere solo una carta all'anno da platinare", "l'artista che ti è piaciuto di più", "metterci proprio tutto te stesso". Sette carte davanti, ne porti avanti una, la tieni premuta: le altre sei le danno la loro luce. Lasciando prima della fine non succede niente. prova = Luca rifà la scena, non si salva niente */
  const scegli = (y, prova) => {
    const G = window.DRPLEGG,
      A = U.leggendarie()[y] || [];
    if (!G || aperto || D.querySelector("#uvq") || (!prova && U.sceglie() !== +y)) return;
    G.prepara();
    const o = el(
        "",
        `<canvas aria-hidden="true"></canvas><button type="button" class="hbtn uvqx">${prova ? "Chiudi" : "Dopo"}</button><h2>Una sola<br>diventa Platinum</h2><p class="uvqs" role="status">Scegli l'artista che ti è piaciuto di più. È per sempre.</p><div class="uvqc">${A.map(a => `<button type="button" data-a="${a}" aria-label="Scegli ${G.nome(a)}">${mini(a, y, false)}</button>`).join("")}</div><div class="uvqg" hidden></div><div class="uvqr" aria-hidden="true" hidden></div><div class="uvqb" hidden><button type="button" class="uvqt"><i></i><span>Tieni premuto</span></button><button type="button" class="uvqn">Cambia</button></div>`
      ),
      q = s => o.querySelector(s),
      g = q(".uvqg"),
      t = q(".uvqt"),
      s = q(".uvqs"),
      prima = D.activeElement;
    let scelta = "",
      giu = 0,
      h = 0,
      ul = 0,
      ug = 0,
      raf = 0,
      finita = 0,
      armata = 0;
    o.id = "uvq";
    o.setAttribute("role", "dialog");
    o.setAttribute("aria-modal", "true");
    o.setAttribute("aria-label", "Scegli la tua Platinum " + y);
    D.body.append(o);
    aperto = o;
    D.documentElement.classList.add("lgsu");
    q(".uvqc button").focus({ preventScroll: true });
    const via = () => {
      if (aperto !== o) return;
      aperto = null;
      cancelAnimationFrame(raf);
      D.documentElement.classList.remove("lgsu", "uvqa");
      removeEventListener("keydown", tasto, true);
      removeEventListener("hashchange", via);
      o.classList.add("via");
      disegna();
      prima && prima.isConnected && prima.focus({ preventScroll: true });
      setTimeout(() => (o.remove(), guarda()), 480);
    };
    const testo = x => (s.textContent = x);
    const avanti = b => {
      scelta = b.dataset.a;
      armata = 0;
      const r = b.getBoundingClientRect();
      g.innerHTML = mini(scelta, y, false);
      q(".uvqr").innerHTML = A.filter(a => a !== scelta).map(a => `<span>${mini(a, y, false)}</span>`).join("");
      g.hidden = q(".uvqr").hidden = q(".uvqb").hidden = false;
      o.classList.add("una");
      o.querySelectorAll(".uvqc button").forEach(e => (e.classList.toggle("lei", e === b), (e.tabIndex = -1)));
      const d = g.getBoundingClientRect();
      fermo.matches || g.animate([{ transform: `translate(${r.left + r.width / 2 - d.left - d.width / 2}px,${r.top + r.height / 2 - d.top - d.height / 2}px) scale(${r.width / d.width})` }, { transform: "none" }], { duration: 520, easing: "cubic-bezier(.2,1.25,.35,1)" });
      testo(`${G.nome(scelta)}, la tua Platinum ${y}. Non si torna indietro.`);
      t.querySelector("span").textContent = "Tieni premuto";
      t.focus({ preventScroll: true });
      vibra(12);
    };
    const indietro = () => {
      if (finita) return;
      giu = h = 0;
      o.style.setProperty("--h", 0);
      const b = q(".lei");
      scelta = "";
      o.classList.remove("una");
      g.hidden = q(".uvqr").hidden = q(".uvqb").hidden = true;
      o.querySelectorAll(".uvqc button").forEach(e => (e.classList.remove("lei"), e.removeAttribute("tabindex")));
      testo("Scegli l'artista che ti è piaciuto di più. È per sempre.");
      b && b.focus({ preventScroll: true });
    };
    /* una goccia di luce da una delle altre sei a lei */
    const luce = () => {
      const L = [...o.querySelectorAll(".uvqr span")],
        a = L[(Math.random() * L.length) | 0].getBoundingClientRect(),
        d = g.getBoundingClientRect(),
        e = el("uvql"),
        x = a.left + a.width * Math.random(),
        z = a.top + a.height * Math.random(),
        X = d.left + d.width / 2,
        Z = d.top + d.height * 0.06,
        r = (Math.atan2(Z - z, X - x) * 180) / Math.PI + 90;
      o.append(e);
      e.animate(
        [
          { transform: `translate(${x}px,${z}px) rotate(${r}deg) scale(.2)`, opacity: 0 },
          { transform: `translate(${x + (X - x) * 0.25}px,${z + (Z - z) * 0.25}px) rotate(${r}deg) scale(1)`, opacity: 1, offset: 0.35 },
          { transform: `translate(${X}px,${Z}px) rotate(${r}deg) scale(.5)`, opacity: 1 }
        ],
        { duration: 620, easing: "cubic-bezier(.5,0,.8,.5)" }
      ).onfinish = () => e.remove();
    };
    const DURA = 2600;
    const giro = n => {
      if (aperto !== o || finita) return;
      const dt = Math.min(60, n - ul);
      ul = n;
      h = clamp(h + (giu ? dt / DURA : -dt / 420));
      o.style.setProperty("--h", h.toFixed(4));
      if (!fermo.matches) {
        const v = h * h * 5;
        g.style.translate = `${(Math.random() - 0.5) * v}px ${(Math.random() - 0.5) * v}px`;
        if (giu && n - ug > 150 - 105 * h) {
          ug = n;
          luce();
          vibra(6 + 10 * h);
        }
      }
      if (h >= 1) return fine();
      if (giu || h > 0) raf = requestAnimationFrame(giro);
      else g.style.translate = "";
    };
    const premi = () => {
      if (finita || !scelta || giu) return;
      giu = 1;
      ul = performance.now();
      o.classList.add("giu");
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(giro);
    };
    const lascia = () => {
      if (!giu || finita) return;
      giu = 0;
      o.classList.remove("giu");
    };
    const fine = async () => {
      if (finita) return;
      if (!prova && !U.platina(scelta, y)) return via();
      finita = 1;
      o.classList.remove("giu");
      o.classList.add("fatta");
      g.style.translate = "";
      vibra([30, 40, 30, 40, 160]);
      const r = g.getBoundingClientRect();
      D.documentElement.classList.add("uvqa");
      let pronta;
      const P = new Promise(f => (pronta = f));
      /* la carta in 3D si prepara sotto alla vernice, si vede solo quando è pronta */ const C = G.platino(scelta, pronta, y);
      await Promise.all([Promise.race([P, attesa(9000)]), new Promise(f => vernice({ tela: q("canvas"), c1: [0.8, 0.84, 0.92], c2: [0.36, 0.39, 0.5], gira: 1, x: r.left + r.width / 2, y: r.top + r.height / 2, meta: f }))]);
      D.documentElement.classList.remove("uvqa");
      /* col tasto è già volata nell'album */ const album = (await C) === "album";
      via();
      if (album) return;
      $("uvp").querySelector(".uvpl, .uvl")?.scrollIntoView({ block: "center", behavior: "instant" });
    };
    const tasto = e => {
      if (e.key === "Escape" && !finita) {
        e.stopPropagation();
        scelta ? indietro() : via();
      } else if (e.key === "Tab" && !finita) {
        const L = [...o.querySelectorAll("button")].filter(b => b.tabIndex > -1 && b.getClientRects().length),
          i = L.indexOf(D.activeElement);
        e.preventDefault();
        L[(i + (e.shiftKey ? L.length - 1 : 1)) % L.length].focus();
      }
    };
    for (const e of [t, g]) {
      e.addEventListener("pointerdown", e => e.button || premi());
      e.addEventListener("contextmenu", e => e.preventDefault());
    }
    for (const e of ["pointerup", "pointercancel", "blur"]) addEventListener(e, lascia);
    o.addEventListener("touchstart", e => e.target.closest(".uvqt, .uvqg") && e.preventDefault(), { passive: false });
    o.addEventListener("click", e => {
      const b = e.target.closest("button");
      if (!b || finita) return;
      if (b.classList.contains("uvqx")) return via();
      if (b.classList.contains("uvqn")) return indietro();
      if (b.dataset.a) return scelta ? 0 : avanti(b);
      /* da tastiera o con la lettura dello schermo non si tiene premuto: due conferme */ if (e.detail === 0) {
        if (armata) return fine();
        armata = 1;
        t.querySelector("span").textContent = "Conferma " + G.nome(scelta);
      }
    });
    addEventListener("keydown", tasto, true);
    addEventListener("hashchange", via);
  };

  /* ---------- le scene ---------- */
  /* 1. Balorda: cade tutto quello che si vede, rimbalza, resta lì un attimo e torna su */
  const cade = async () => {
    if (location.hash && location.hash !== "#home") location.hash = "#home";
    scrollTo({ top: 0, behavior: "instant" });
    await attesa(650);
    if (fermo.matches) return attesa(300);
    const H = innerHeight,
      W = innerWidth,
      velo = el("uvf"),
      html = D.documentElement,
      vis = r => r.width > 14 && r.height > 10 && r.top < H - 4 && r.bottom > 4 && r.left < W && r.right > 0;
    D.body.append(velo);
    html.classList.add("uvk");
    let P = [...D.querySelectorAll("header .logo, header .hs, header a, header button, .topad :is(h1, h2, h3, h4, p, b, small, span, .btn), main h2, main a, main button, main .im, main .rail > *, main .cw")].filter(e => vis(e.getBoundingClientRect()) && getComputedStyle(e).visibility !== "hidden");
    /* si muove il pezzo più esterno, non quello che ci sta dentro */ P = P.filter(e => e.getBoundingClientRect().height < H * 0.42);
    P = P.filter(e => !P.some(q => q !== e && q.contains(e))).slice(0, 46);
    P = P.map(e => ({ e, r: e.getBoundingClientRect() })).sort((a, b) => b.r.bottom - a.r.bottom);
    /* il mucchio: ogni pezzo si ferma su quello che c'è già sotto */
    const N = 12,
      /* il pavimento è la barra in basso */ base = H - (innerWidth < 1000 ? D.querySelector(".dock").offsetHeight : 0),
      col = new Array(N).fill(0),
      A = [];
    vibra([10, 30, 10]);
    const ant = P.map(({ e }) => e.animate([{ transform: "none" }, { transform: `rotate(${(Math.random() - 0.5) * 5}deg)` }, { transform: `rotate(${(Math.random() - 0.5) * 5}deg)` }, { transform: "none" }], { duration: 170, iterations: 3 }));
    await attesa(520);
    ant.forEach(a => a.cancel());
    let ultimo = 0;
    P.forEach(({ e, r }, i) => {
      const a = clamp(Math.floor((r.left / W) * N), 0, N - 1),
        b = clamp(Math.floor((r.right / W) * N), a, N - 1),
        alto = Math.max(...col.slice(a, b + 1)),
        /* i pezzi grandi si coricano uno sull'altro senza riempire lo schermo */ sp = Math.min(r.height * 0.42, 74);
      for (let c = a; c <= b; c++) col[c] = Math.min(alto + sp, H * 0.62);
      const dy = Math.max(0, base + (r.height > 120 ? 54 : 6) - Math.min(alto, H * 0.55) - r.bottom),
        g = (Math.random() - 0.5) * (r.width > W * 0.6 ? 13 : 84),
        dx = (Math.random() - 0.5) * 34,
        t = Math.max(260, Math.sqrt((2 * Math.max(dy, 40)) / 0.0031)),
        ri = Math.min(70, dy * 0.16),
        rit = i * 16 + Math.random() * 90,
        T = (d, s) => `translate(${dx * s}px,${d}px) rotate(${g * s}deg)`,
        tot = t * 1.85;
      A.push(
        e.animate(
          [
            { transform: "none", easing: "cubic-bezier(.45,0,.95,.7)" },
            { transform: T(dy, 0.8), offset: t / tot, easing: "cubic-bezier(.1,.6,.5,1)" },
            { transform: T(dy - ri, 1.12), offset: (t / tot) * 1.36, easing: "cubic-bezier(.5,0,.9,.5)" },
            { transform: T(dy, 1), offset: (t / tot) * 1.66, easing: "ease-out" },
            { transform: T(dy - ri * 0.18, 1), offset: (t / tot) * 1.76 > 0.99 ? 0.985 : (t / tot) * 1.76 },
            { transform: T(dy, 1) }
          ],
          { duration: tot, delay: rit, fill: "both" }
        )
      );
      ultimo = Math.max(ultimo, rit + tot);
      setTimeout(() => i % 5 === 0 && vibra(12), rit + t);
    });
    /* la botta */
    setTimeout(() => D.querySelector("main").animate([{ translate: "0 0" }, { translate: "0 9px" }, { translate: "0 -5px" }, { translate: "0 2px" }, { translate: "0 0" }], { duration: 260 }), 640);
    await attesa(ultimo + 900);
    /* e adesso torna su, leggero, dall'alto verso il basso */
    await Promise.all(
      P.map(({ e }, i) => {
        const ora = getComputedStyle(e).transform;
        A[i].cancel();
        return e.animate([{ transform: ora }, { transform: "none" }], { duration: 760, delay: (P.length - i) * 20, easing: "cubic-bezier(.3,1.5,.45,1)", fill: "backwards" }).finished.catch(() => {});
      })
    );
    html.classList.remove("uvk");
    velo.remove();
  };

  /* 2. Al buio: si spegne la luce, restano due paia d'occhi. Il dito è una torcia: se li trovi ridono, se scappi ti cercano */
  const OC = {
    lui: ["goccia/felpa-verde.webp?v=96", "M-23-11Q-16-14-4-14L15-15Q25-15 24-6Q22 6 14 11Q-2 18-15 12Q-25 5-23-11z", 186],
    lei: ["goccia/droppina.webp?v=1", "M-24-1C-21-13-9-19 4-18C16-17 24-12 33-9C28-4 26 0 24 4C19 13 10 17 0 17C-14 17-24 10-24-1z", 187]
  };
  const RIDE = "M-27 9Q-24-16 0-17Q24-16 27 9Q14-5 0-5Q-14-5-27 9z";
  const buio = () =>
    new Promise(fatto => {
      const o = el("uvs uvb", '<div class="mu"></div><div class="fg"></div><div class="nn"></div><div class="oc"></div><button type="button" class="hbtn">Accendi la luce</button>'),
        W = innerWidth,
        H = innerHeight,
        w = Math.min(W * 0.36, H * 0.3, 260),
        C = [];
      let px = -999,
        py = -999,
        visto = 0,
        finito = 0;
      o.style.setProperty("--w", w + "px");
      o.setAttribute("role", "dialog");
      o.setAttribute("aria-label", "Luce spenta");
      ["lui", "lei"].forEach((k, i) => {
        const [src, d, sx] = OC[k],
          f = D.createElement("figure"),
          g = D.createElement("figure");
        f.innerHTML = `<img src="${src}" alt="">`;
        g.innerHTML = `<svg viewBox="0 0 460 552" aria-hidden="true"><g><g transform="translate(${sx} 280) scale(-1 1)"><path d="${d}"/></g><g transform="translate(273 280)"><path d="${d}"/></g></g></svg>`;
        o.querySelector(".fg").append(f);
        o.querySelector(".oc").append(g);
        C.push({ f, g, d, s: g.querySelector("svg > g"), P: [...g.querySelectorAll("path")], x: W * (i ? 0.72 : 0.28) - w / 2, y: H * (i ? 0.56 : 0.36), vx: 0, vy: 0, tx: 0, ty: 0, ri: 0, b: 1 + i * 0.7, ox: 0, oy: 0, cambia: 0, i });
      });
      const nn = o.querySelector(".nn"),
        muovi = e => {
          px = e.clientX;
          /* la torcia sta un po' sopra al dito, così si vede */ py = e.clientY - (e.pointerType === "mouse" ? 0 : 62);
          nn.style.setProperty("--x", px + "px");
          nn.style.setProperty("--y0", py + "px");
        };
      o.addEventListener("pointerdown", muovi);
      o.addEventListener("pointermove", muovi);
      D.body.append(o);
      const via = () => {
        if (finito) return;
        finito = 1;
        removeEventListener("keydown", tasto);
        removeEventListener("hashchange", via);
        o.classList.add("via");
        setTimeout(() => (o.remove(), fatto()), 520);
      };
      const tasto = e => e.key === "Escape" && via();
      addEventListener("keydown", tasto);
      addEventListener("hashchange", via);
      o.querySelector("button").addEventListener("click", via);
      const t0 = performance.now();
      let pr = t0;
      const f = ora => {
        if (finito) return;
        const t = (ora - t0) / 1e3,
          dt = Math.min(0.05, (ora - pr) / 1e3);
        pr = ora;
        for (const c of C) {
          /* ognuno si sposta per conto suo, poi si ferma e guarda */
          if (t > c.cambia) {
            c.tx = clamp(W * (c.i ? 0.7 : 0.3) + (Math.random() - 0.5) * W * 0.42, w * 0.5, W - w * 0.5) - w / 2;
            c.ty = (c.i ? 0.42 : 0.12) * H + Math.random() * H * 0.24;
            c.cambia = t + 2.4 + Math.random() * 2.6;
          }
          const cx = c.x + w / 2,
            cy = c.y + w * 0.6,
            l = Math.hypot(px - cx, py - cy),
            preso = l < w * 0.62;
          c.ri = clamp(c.ri + (preso ? 5 : -2.2) * dt);
          if (preso) {
            visto += dt;
            c.cambia = Math.max(c.cambia, t + 0.7);
          } else {
            c.x += (c.tx - c.x) * dt * 1.5;
            c.y += (c.ty - c.y) * dt * 1.5;
          }
          const salto = c.ri > 0.5 ? -Math.abs(Math.sin(t * 9 + c.i)) * w * 0.07 : 0,
            tr = `translate(${c.x}px,${c.y + salto + Math.sin(t * 1.6 + c.i * 2) * 4}px) rotate(${c.ri > 0.5 ? Math.sin(t * 9) * 4 : Math.sin(t * 0.9 + c.i) * 3}deg)`;
          c.f.style.transform = c.g.style.transform = tr;
          const ride = c.ri > 0.5;
          if (ride !== c.r) {
            c.r = ride;
            c.P.forEach(p => p.setAttribute("d", ride ? RIDE : c.d));
            ride && vibra(15);
          }
          /* guardano la torcia; se non c'è, si guardano tra loro */
          const q = C[1 - c.i],
            gx = px > -900 ? px : q.x + w / 2,
            gy = px > -900 ? py : q.y + w / 2,
            gl = Math.hypot(gx - cx, gy - cy) || 1;
          c.ox += ((ride ? 0 : ((gx - cx) / gl) * 26) - c.ox) * 0.12;
          c.oy += ((ride ? 0 : ((gy - cy) / gl) * 17) - c.oy) * 0.12;
          const bt = (t + c.b) % (2.6 + c.i),
            ap = ride ? 1 : 1 - Math.exp(-(((bt - 0.1) * 20) ** 2)) * 0.95;
          c.s.setAttribute("transform", `translate(${c.ox.toFixed(1)} ${(c.oy + 280 * (1 - ap)).toFixed(1)}) scale(1 ${ap.toFixed(3)})`);
        }
        requestAnimationFrame(f);
      };
      requestAnimationFrame(f);
      setTimeout(via, 30000);
    });

  /* 3. Frontale: i due si prendono la rincorsa e si scontrano, verde contro arancio, come nell'intro */
  const scontro = async () => {
    const A = [$("gcon"), $("gcona")].map(b => b.querySelector(".gn-f")),
      r = A.map(a => a.getBoundingClientRect()),
      mx = (r[0].left + r[1].right) / 2,
      my = (r[0].top + r[0].bottom) / 2,
      o = el("uvs uvx"),
      c = D.createElement("canvas");
    if (fermo.matches || !r[0].width) return attesa(300);
    o.append(c);
    D.body.append(o);
    $("masc").classList.add("uvin");
    const V = A.map((a, i) => {
      const s = i ? 1 : -1,
        x = mx - (r[i].left + r[i].width / 2) + s * r[i].width * 0.3;
      return a.animate(
        [
          { transform: "none", easing: "cubic-bezier(.3,0,.4,1)" },
          { transform: `translateX(${s * 46}px) rotate(${s * 14}deg) scale(.94,1.05)`, offset: 0.62, easing: "cubic-bezier(.7,0,1,.6)" },
          { transform: `translateX(${x}px) rotate(${s * -16}deg) scale(1.08,.94)` }
        ],
        { duration: 720, fill: "both" }
      );
    });
    await attesa(700);
    vibra([60, 30, 30]);
    await vernice({
      tela: c,
      c1: VERDE,
      c2: ARANCIO,
      x: mx,
      y: my,
      gira: 1,
      /* sotto alla vernice tornano al loro posto, storditi */ meta: () => {
        V.forEach(v => v.cancel());
        A.forEach((a, i) => a.animate([0, 1, 2, 3, 4, 5, 6].map(k => ({ transform: `rotate(${(i ? 1 : -1) * 13 * Math.cos(k * Math.PI) * (1 - k / 6)}deg)` })), { duration: 3600, delay: 500, easing: "ease-in-out" }));
      }
    });
    $("masc").classList.remove("uvin");
    o.remove();
  };

  /* 4. Accendini: il tuo dito è il primo, poi si accende tutta l'arena e ondeggia */
  const fiamme = da =>
    new Promise(fatto => {
      const o = el("uvs uva"),
        c = D.createElement("canvas"),
        g = c.getContext("2d"),
        W = innerWidth,
        H = innerHeight,
        q = Math.min(2, devicePixelRatio || 1) * Math.min(1, Math.sqrt(1.1e6 / (W * H * 4)) * 1.6),
        X0 = da ? da[0] : W * 0.35,
        t0 = performance.now(),
        k = Math.random,
        piano = fermo.matches;
      let x = X0,
        y = da ? Math.max(da[1], H * 0.16) : H * 0.4,
        fx = x,
        fy = y,
        giu = !!da,
        lascia = da ? 0 : t0 + 5200,
        fine = 0,
        ve = 0;
      c.width = W * q;
      c.height = H * q;
      o.append(c);
      D.body.append(o);
      /* la fiamma, dipinta una volta: alone, corpo, cuore */
      const F = D.createElement("canvas"),
        f = F.getContext("2d");
      F.width = 160;
      F.height = 260;
      /* bordi morbidi a strati: iPhone non sa sfocare dentro una tela */
      const forma = (s, a, b) => {
        const r = f.createLinearGradient(0, 40, 0, 236);
        r.addColorStop(0, a);
        r.addColorStop(1, b);
        f.fillStyle = r;
        for (let i = 0; i < 9; i++) {
          const z = s * (1.1 - i * 0.032);
          f.globalAlpha = 0.09 + i * 0.045;
          f.beginPath();
          f.moveTo(80, 234 - 190 * z);
          f.bezierCurveTo(80 + 18 * z, 234 - 120 * z, 80 + 44 * z, 234 - 84 * z, 80 + 36 * z, 234 - 38 * z);
          f.bezierCurveTo(80 + 28 * z, 238, 80 - 28 * z, 238, 80 - 36 * z, 234 - 38 * z);
          f.bezierCurveTo(80 - 44 * z, 234 - 84 * z, 80 - 14 * z, 234 - 110 * z, 80, 234 - 190 * z);
          f.fill();
        }
      };
      forma(1, "#ff5a0a", "#ff9a1e");
      forma(0.72, "#ffc247", "#ffe9a8");
      forma(0.4, "#fff6d0", "#ffffff");
      const Al = D.createElement("canvas"),
        a = Al.getContext("2d"),
        rg = a.createRadialGradient(64, 64, 0, 64, 64, 64);
      Al.width = Al.height = 128;
      rg.addColorStop(0, "rgba(255,170,70,.55)");
      rg.addColorStop(0.35, "rgba(255,120,30,.18)");
      rg.addColorStop(1, "rgba(255,90,10,0)");
      a.fillStyle = rg;
      a.fillRect(0, 0, 128, 128);
      /* il pubblico: file di teste e braccia, dalle più lontane alle più vicine */
      const NF = 8,
        file = Array.from({ length: NF }, (_, i) => {
          const z = i / (NF - 1),
            s = (0.16 + 0.84 * z * z) * Math.min(1.15, H / 760),
            base = H * (0.47 + 0.55 * z ** 1.25),
            t = D.createElement("canvas"),
            d = t.getContext("2d"),
            hh = 210 * s,
            fl = [],
            passo = 62 * s;
          t.width = (W + 80) * q;
          t.height = (hh + H * 0.2) * q;
          d.scale(q, q);
          d.translate(40, hh);
          const luce = d.createLinearGradient(0, -70 * s, 0, 60 * s);
          luce.addColorStop(0, `rgb(${58 - 34 * z},${30 - 18 * z},${26 - 12 * z})`);
          luce.addColorStop(0.5, `rgb(${22 - 14 * z},${13 - 8 * z},${17 - 9 * z})`);
          luce.addColorStop(1, "#050407");
          d.fillStyle = d.strokeStyle = luce;
          d.lineCap = "round";
          for (let u = -30; u < W + 30; u += passo * (0.8 + k() * 0.4)) {
            const b = k() * 16 * s,
              r = (15 + k() * 4) * s;
            d.beginPath();
            d.ellipse(u, -30 * s + b, r, r * 1.22, 0, 0, 7);
            d.fill();
            d.beginPath();
            d.ellipse(u, 26 * s + b, 34 * s, 34 * s, 0, 0, 7);
            d.fill();
            if (k() < 0.62) {
              const l = k() < 0.5 ? -1 : 1,
                hx = u + l * (20 + k() * 14) * s,
                hy = (-104 - k() * 52) * s + b;
              d.lineWidth = 11 * s;
              d.beginPath();
              d.moveTo(u + l * 26 * s, 10 * s + b);
              d.quadraticCurveTo(u + l * 38 * s, -40 * s + b, hx, hy);
              d.stroke();
              d.beginPath();
              d.arc(hx, hy - 3 * s, 8.5 * s, 0, 7);
              d.fill();
              if (hx > -10 && hx < W + 10) fl.push({ x: hx, y: base + hy - 11 * s, s, n: k() * 6.28, v: 0, q: Math.hypot(hx - X0, (base + hy - H * 0.95) * 1.4) });
            }
          }
          return { t, base, hh, s, z, fl };
        }),
        tutte = file.flatMap(f => f.fl),
        lontano = Math.max(...tutte.map(f => f.q));
      const via = () => {
        if (fine) return;
        fine = 1;
        ["pointermove", "pointerup", "pointercancel", "pointerdown"].forEach(e => removeEventListener(e, dito));
        removeEventListener("keydown", tasto);
        removeEventListener("hashchange", via);
        o.classList.add("via");
        setTimeout(() => (o.remove(), fatto()), 520);
      };
      const dito = e => {
        if (e.type === "pointerdown") {
          giu = true;
          lascia = 0;
        }
        if (e.type === "pointerup" || e.type === "pointercancel") {
          giu = false;
          lascia = performance.now() + 3400;
          return;
        }
        if (giu || e.pointerType === "mouse") {
          x = e.clientX;
          y = clamp(e.clientY, H * 0.12, H * 0.9);
        }
      };
      const tasto = e => e.key === "Escape" && via();
      ["pointermove", "pointerup", "pointercancel", "pointerdown"].forEach(e => addEventListener(e, dito));
      addEventListener("keydown", tasto);
      addEventListener("hashchange", via);
      const fiamma = (X, Y, s, piega, v) => {
        g.save();
        g.translate(X, Y);
        g.globalAlpha = 0.9 * v;
        const h = 118 * s * v;
        g.drawImage(Al, -h, -h * 1.15, h * 2, h * 2);
        g.globalAlpha = v;
        g.transform(1, 0, -piega, 1, 0, 0);
        g.drawImage(F, -15 * s, -46 * s * v, 30 * s, 49 * s * v);
        g.restore();
      };
      const giro = ora => {
        if (!o.isConnected) return;
        const t = (ora - t0) / 1e3;
        if (!piano || t < 0.1 || t > 1) {
          const pf = fx;
          fx += (x - fx) * 0.22;
          fy += (y - fy) * 0.22;
          ve += ((fx - pf) * 0.05 - ve) * 0.15;
          const onda = Math.sin(t * 1.75),
            acc = clamp((t - 0.9) / 3.2) * lontano * 1.05,
            tot = tutte.reduce((n, f) => n + f.v, 0) / tutte.length;
          g.setTransform(q, 0, 0, q, 0, 0);
          g.globalCompositeOperation = "source-over";
          const cielo = g.createLinearGradient(0, 0, 0, H);
          cielo.addColorStop(0, "#050407");
          cielo.addColorStop(0.42, `rgb(${8 + 52 * tot},${6 + 20 * tot},${10 + 10 * tot})`);
          cielo.addColorStop(0.62, "#0a0508");
          g.fillStyle = cielo;
          g.fillRect(0, 0, W, H);
          /* il chiarore della tua fiamma */
          g.globalCompositeOperation = "lighter";
          g.globalAlpha = 0.55 + 0.05 * Math.sin(t * 13);
          g.drawImage(Al, fx - H * 0.55, fy - H * 0.55, H * 1.1, H * 1.1);
          for (const f of file) {
            const sp = onda * 15 * f.s + Math.sin(t * 1.1 + f.z * 4) * 3 * f.s;
            g.globalCompositeOperation = "source-over";
            g.globalAlpha = 1;
            g.drawImage(f.t, -40 + sp, f.base - f.hh + Math.abs(onda) * 3 * f.s, f.t.width / q, f.t.height / q);
            g.globalCompositeOperation = "lighter";
            for (const p of f.fl) {
              const su = p.q < acc || piano ? 1 : 0;
              p.v += (su - p.v) * 0.09;
              if (p.v < 0.02) continue;
              const tr = 0.9 + 0.1 * Math.sin(t * 11 + p.n) * Math.sin(t * 7.3 + p.n * 2);
              fiamma(p.x + sp, p.y + Math.abs(onda) * 3 * f.s, p.s * 1.15 * tr, onda * -0.16 + 0.05 * Math.sin(t * 5 + p.n), p.v);
            }
          }
          /* il tuo: accendino in mano */
          const z = Math.min(1.5, H / 620);
          g.globalCompositeOperation = "source-over";
          g.globalAlpha = 1;
          g.save();
          g.translate(fx, fy);
          g.rotate(onda * 0.05);
          const m = g.createLinearGradient(-15 * z, 0, 15 * z, 0);
          m.addColorStop(0, "#0d6b3b");
          m.addColorStop(0.28, "#5dffab");
          m.addColorStop(0.5, "#21e27c");
          m.addColorStop(1, "#064a27");
          g.fillStyle = m;
          g.beginPath();
          g.roundRect(-14 * z, 20 * z, 28 * z, 78 * z, 6 * z);
          g.fill();
          const n = g.createLinearGradient(-13 * z, 0, 13 * z, 0);
          n.addColorStop(0, "#5b5e66");
          n.addColorStop(0.35, "#fff");
          n.addColorStop(0.6, "#9a9ea8");
          n.addColorStop(1, "#33353b");
          g.fillStyle = n;
          g.beginPath();
          g.roundRect(-13 * z, 3 * z, 26 * z, 19 * z, 3 * z);
          g.fill();
          g.fillStyle = "#15161a";
          g.beginPath();
          g.arc(8 * z, 3 * z, 6.5 * z, 0, 7);
          g.fill();
          /* la mano, in controluce */
          g.fillStyle = "#1c0f0d";
          g.strokeStyle = "#7a3a1c";
          g.lineWidth = 1.2 * z;
          for (let i = 0; i < 4; i++) {
            g.beginPath();
            g.roundRect(-24 * z, (38 + i * 17) * z, 44 * z, 18 * z, 9 * z);
            g.fill();
            g.stroke();
          }
          g.beginPath();
          g.moveTo(16 * z, 34 * z);
          g.quadraticCurveTo(44 * z, 44 * z, 38 * z, 110 * z);
          g.lineTo(54 * z, H);
          g.lineTo(-26 * z, H);
          g.lineTo(-20 * z, 106 * z);
          g.lineTo(18 * z, 100 * z);
          g.fill();
          g.beginPath();
          g.ellipse(14 * z, 22 * z, 8 * z, 17 * z, -0.5, 0, 7);
          g.fill();
          g.stroke();
          g.restore();
          g.globalCompositeOperation = "lighter";
          fiamma(fx, fy + 3 * z, 2.1 * z * (0.93 + 0.07 * Math.sin(t * 17) * Math.sin(t * 9)), clamp(ve, -0.6, 0.6) + onda * -0.06, clamp(t * 5));
        }
        if (lascia && ora > lascia && t > 5) via();
        if (!fine || o.isConnected) requestAnimationFrame(giro);
      };
      vibra(18);
      requestAnimationFrame(giro);
      setTimeout(via, 45000);
    });

  const FAI = { cade, buio, scontro, fiamme };
  const fai = async (k, da) => {
    if (scena || aperto || !FAI[k]) return;
    scena = 1;
    try {
      await FAI[k](da);
    } catch (e) {
      console.warn("segreti", e);
      D.documentElement.classList.remove("uvk");
      D.querySelectorAll(".uvs, .uvf").forEach(e => e.remove());
    }
    scena = 0;
    U.trova(k) || guarda();
  };

  /* ---------- la pagina ---------- */
  let qui = "";
  const info = () => {
    const b = $("uvi"),
      s = S[qui],
      si = qui && U.ha(qui);
    if (!b) return;
    D.querySelectorAll(".uvg").forEach(e => e.classList.toggle("qui", e.dataset.k === qui));
    b.innerHTML = !qui
      ? "<p>Sette segreti, nascosti nell'app. Tocca un guscio.</p>"
      : si
        ? s.n
          ? `<p>${s.n}</p><button type="button" class="hbtn" data-ri="${qui}">Rifallo</button>`
          : ""
        : `<p>${s.i || "Questo non si cerca. Arriva."}</p>`;
  };
  const disegna = () => {
    const n = U.quanti(),
      y = U.anno(),
      V = U.leggendarie(),
      /* quest'anno e poi le collezioni passate */ anni = [...new Set([...(U.carta(U.ID[0]) ? [String(y)] : []), ...Object.keys(V).sort().reverse()])].filter(a => +a === y || V[a].length);
    $("uvp").classList.toggle("pt", n === U.ID.length);
    $("uvbox").innerHTML =
      `<p class="uvn" aria-label="${n} trovati su 7">${n}<small>/7</small></p><div class="uvi" id="uvi" aria-live="polite"></div><div class="uvc">` +
      U.ID.map(
        (k, i) =>
          `<button type="button" class="uvg${U.ha(k) ? " si" : ""}" data-k="${k}" style="--q:${-(i * 1.37).toFixed(2)}s;--k:${S[k].c.map(x => Math.round(x * 255))}" aria-label="${U.ha(k) ? S[k].n || "Trovato" : "Ancora chiuso"}">${img((U.ha(k) ? "ap-" : "ch-") + k)}</button>`
      ).join("") +
      "</div>" +
      anni
        .map(a => {
          const L = V[a] || [],
            tutte = L.length === U.ID.length,
            /* una sola all'anno, quella scelta */ pl = U.platinum(a),
            ora = +a === y;
          return (
            (pl ? `<h2 class="uvh">La tua Platinum ${a}</h2><div class="uvpl"><button type="button" data-le="${pl}" data-an="${a}" aria-label="Platinum: ${window.DRPLEGG ? window.DRPLEGG.nome(pl) : pl}">${mini(pl, +a, true)}</button></div>` : "") +
            `<h2 class="uvh">Leggendarie ${a}</h2><p class="uvz">${pl ? "Le tue, per sempre." : tutte ? "Le hai tutte. Una sola può diventare Platinum, e la scegli tu." : ora ? "Una in ogni guscio. Trovale tutte e sette, e ne scegli una da platinare." : "Le tue, per sempre."}</p>` +
            (+a === U.sceglie() ? `<button type="button" class="hbtn uvsc" data-sc="${a}">Scegli la tua Platinum</button>` : U.prova() && tutte ? `<button type="button" class="hbtn uvsc" data-sc="${a}" data-pr>Prova la scelta</button>` : "") +
            `<div class="uvl">` +
            (ora ? U.ID.map(k => (L.includes(U.carta(k)) ? U.carta(k) : "")) : L).map(c => (c ? `<button type="button" data-le="${c}" data-an="${a}" aria-label="Leggendaria: ${window.DRPLEGG ? window.DRPLEGG.nome(c) : c}" data-bi>${mini(c, +a, false)}</button>` : `<i class="uvm no">${GO}</i>`)).join("") +
            "</div>" +
            /* Luca le ha anche tutte Platinum */ (U.prova() && tutte ? `<h2 class="uvh">Platinum ${a}</h2><div class="uvl">${L.map(c => `<button type="button" data-le="${c}" data-an="${a}" aria-label="Platinum: ${window.DRPLEGG ? window.DRPLEGG.nome(c) : c}">${mini(c, +a, true)}</button>`).join("")}</div>` : "")
          );
        })
        .join("") +
      `<p class="uvz">Le Leggendarie ${y} si sbloccano solo nel ${y}. Chi le ha, le tiene per sempre.${localStorage.getItem("jerks-mu") ? "" : ' <a href="#diary">Entra</a>, così quello che trovi non lo perdi.'}</p>`;
    info();
  };
  $("uvbox").addEventListener("click", e => {
    const b = e.target.closest(".uvg"),
      r = e.target.closest("[data-ri]"),
      l = e.target.closest("[data-le]"),
      c = e.target.closest("[data-sc]");
    if (c) return scegli(+c.dataset.sc, "pr" in c.dataset);
    if (l) return window.DRPLEGG && window.DRPLEGG.esce(l.dataset.le, +l.dataset.an, null, "bi" in l.dataset);
    if (r) {
      const k = r.dataset.ri;
      if (k === "scontro") {
        location.hash = "#home";
        return setTimeout(() => {
          $("masc").scrollIntoView({ block: "center", behavior: "instant" });
          setTimeout(fai, 500, k);
        }, 300);
      }
      return fai(k);
    }
    if (!b) return;
    qui = b.dataset.k;
    b.classList.remove("tr");
    void b.offsetWidth;
    b.classList.add("tr");
    vibra(10);
    info();
  });
  addEventListener("drp-uova", () => $("uvp").classList.contains("on") && disegna());
  addEventListener("hashchange", () => setTimeout(guarda, 700));
  D.addEventListener("visibilitychange", () => setTimeout(guarda, 700));
  setTimeout(guarda, 400);
  return {
    scena: fai,
    scopri,
    pagina: () => {
      qui = "";
      disegna();
    }
  };
})();
