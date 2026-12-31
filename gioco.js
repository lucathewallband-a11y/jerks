/* DROP THE SILENCE: la scena del gioco (regole in giocoregole.js, stile in gioco.css, disegni in gioco/). Si scarica solo quando si apre #gioco.
   Le carte sono quelle vere dell'app, disegnate da app.js (DRPGIO.faccia): chi chiede di uscire sparisce anche da qui.
   Nessuno colpisce mai un artista: la carta diventa vernice, è la vernice che colpisce.
   Si gioca toccando la carta e poi il nemico, oppure trascinandola. Il dito non aspetta mai le animazioni: il conto è già fatto, la scena lo racconta. */
(() => {
  "use strict";
  const G = window.DRPGR,
    D = window.DRPGIO,
    esc = D.esc,
    piano = matchMedia("(prefers-reduced-motion:reduce)"),
    B0 = document.createElement("div");
  B0.id = "gio";
  B0.hidden = true;
  B0.innerHTML = '<div class="gx-top"></div><div class="gx-sc"></div><canvas class="gx-ve" aria-hidden="true"></canvas><div class="gx-fo" hidden></div>';
  document.body.append(B0);
  const q = (s, e = B0) => e.querySelector(s),
    TOP = q(".gx-top"),
    SC = q(".gx-sc"),
    FO = q(".gx-fo");
  let S = D.leggi(), // {p partita in corso, v vinte, g giocate, m piano più alto, zi suoni spenti, tu prima battaglia già spiegata, t quando}
    tutte = [],
    B = null, // la battaglia
    sel = 0,
    ferma = false,
    aperto = false;
  const P = () => S.p,
    salva = () => {
      S.t = Date.now();
      D.salva(S);
    },
    dormi = ms => new Promise(f => setTimeout(f, piano.matches ? Math.min(ms, 60) : ms));

  /* ---------- segni ---------- */
  /* piccoli oggetti di vernice in 3D (gioco/segni/, rifatti da segni.py): colpo, scudo, Hype, Colata... Sfondo di un svg vuoto, così ogni misura del foglio di stile resta quella */
  const SEGNO = { x: "r", sp: "d", bm: "b", Ph: "h", Ps: "s", Pp: "p", Pb: "b" },
    segno = (n, c = "") => `<svg class="${c}" viewBox="0 0 24 24" aria-hidden="true" style="background:url(gioco/segni/${n}.webp?v=1) 50%/contain no-repeat"></svg>`;
  const ico = (k, c = "") => segno(SEGNO[k] || k, `i-${k} ${c}`),
    GOC = "M12 1.500c3.900 4.900 7.700 9 7.700 13.500a7.700 7.700 0 0 1-15.400 0C4.300 10.500 8.100 6.400 12 1.500z";
  const TINTA = { gold: "#f5b23a", trap: "#d5dde6", punk: "#ff3f9d", lava: "#38b8ff", cur: "#ffd023", fus: "#ffffff", leg: "#ffe9b0", sil: "#050607" };
  const OCCHI = "M-23-11Q-16-14-4-14L15-15Q25-15 24-6Q22 6 14 11Q-2 18-15 12Q-25 5-23-11z",
    OCCHIA = "M-24-1C-21-13-9-19 4-18C16-17 24-12 33-9C28-4 26 0 24 4C19 13 10 17 0 17C-14 17-24 10-24-1z";
  const figura = c =>
    c === "skizzo"
      ? '<span class="gx-fi"><img src="skizzo/intero.webp?v=1" alt=""></span>'
      : `<span class="gx-fi"><img src="goccia/${c === "droppina" ? "droppina.webp?v=1" : "felpa-verde.webp?v=96"}" alt=""><svg viewBox="0 0 460 552" aria-hidden="true"><g transform="translate(${c === "droppina" ? 187 : 186} 280) scale(-1 1)"><path d="${c === "droppina" ? OCCHIA : OCCHI}"/></g><g transform="translate(273 280)"><path d="${c === "droppina" ? OCCHIA : OCCHI}"/></g></svg></span>`;

  /* ---------- la carta ---------- */
  /* i numeri sono quelli veri: se hai Hype o sei Stonato la carta lo sa già */
  const vera = (m, n) => (B && !B.fine ? { ...m, e: m.e.map(([o, q, t]) => (o[0] === "d" ? [o, G.colpo(q, B.io, n), t] : [o, q, t])) } : m);
  const effetti = m => {
    const v = vera(m);
    return m.k === "sil"
      ? "<i>Non si gioca</i>"
      : v.e
          .map(([o, n, t], j) => {
            const s = o.length > 1 && o[1] === "a" ? o[0] : o,
              k = o[0] === "P" ? o[1] : s,
              d = n - m.e[j][1],
              uno = n === 1;
            /* scritto come si dice: "+1 carta, ogni turno" (Luca, 31 dic 2026: "banalmente fai 1 più una carta") */
            const F = { d: uno ? "danno" : "danni", s: "scudo", h: "Hype", k: "Colata", w: "Stonato", v: "Scoperto", p: uno ? "carta" : "carte", b: uno ? "battito" : "battiti", x: "vita", r: "vita" }[k];
            return `<span class="e-${s}${d > 0 ? " su" : d < 0 ? " giu" : ""}">${ico(s)}${"wv".includes(k) ? "" : `<b${t && n > 9 ? ' class="st"' : ""}>${o === "x" ? "-" : "hpbr".includes(k) || (o[0] === "P" && k === "s") ? "+" : ""}${n}${t ? "×" + t : ""}</b>`}<em>${F}${"wv".includes(k) ? `<u>${o.length > 1 ? "tutti, " : ""}${n} ${uno ? "turno" : "turni"}</u>` : o.length > 1 && o[1] === "a" ? "<u>a tutti</u>" : o[0] === "P" ? "<u>ogni turno</u>" : ""}</em></span>`;
          })
          .join("");
  };
  const cartaH = (id, su = 0, x = {}) => {
    const m = G.mossa(id, su),
      c = x.c ?? m.c;
    return `<${x.tag || "button type=button"} class="gx-c c-${m.k}${su ? " pot" : ""}${x.cl ? " " + x.cl : ""}" ${x.at || ""} aria-label="${esc(D.nome(id))}, costa ${Math.max(0, c)}. ${esc(G.testo(vera(m)))}"><span class="gx-fa">${m.k === "sil" ? '<span class="gx-sil"><img src="gioco/silenzio.webp?v=2" alt=""><b>SILENZIO</b></span>' : D.faccia(id)}</span><span class="gx-ef">${effetti(m)}</span>${m.c >= 0 ? `<span class="gx-co${c < m.c ? " meno" : ""}">${segno("batt")}<b>${c}</b></span>` : ""}${su ? '<span class="gx-pi" aria-hidden="true">+</span>' : ""}</${(x.tag || "button").split(" ")[0]}>`;
  };

  /* sotto alla carta, cosa fa, a parole e subito */
  const conTesto = (id, su, at) => `<div class="gx-ca2">${cartaH(id, su, { at: at || "tabindex=-1", tag: at ? "" : "div" })}<${at ? `button type="button" tabindex="-1" ${at}` : "p"} class="gx-tx">${G.testo(G.mossa(id, su))}</${at ? "button" : "p"}></div>`;
  /* le parole nostre che compaiono in quelle carte, una riga a testa */
  const parole = K => `<ul class="gx-pa2">${K.map(k => `<li>${ico(k)}<span><b>${G.PAROLE[k][0]}.</b> ${G.PAROLE[k][1]}</span></li>`).join("")}</ul>`,
    paroleDi = L => {
      const K = [...new Set(L.flatMap(([id, su]) => G.termini(G.mossa(id, su))))];
      return K.length ? parole(K) : "";
    };

  /* ---------- la vernice che vola ---------- */
  /* Ogni goccia è una macchia sfumata su una tela piccola e nascosta (CA); la scheda grafica la taglia sul bordo, ne ricava il rilievo e la luce: dove due gocce si toccano si fondono, come vernice vera.
     Senza webgl restano le gocce disegnate a mano (palla). */
  const VE = q(".gx-ve"),
    CA = document.createElement("canvas"),
    gl = VE.getContext("webgl", { premultipliedAlpha: true, antialias: false, alpha: true }),
    RID = 0.8; // quanto è piccola la tela nascosta
  let X = (gl ? CA : VE).getContext("2d"),
    pr = null,
    gocce = [],
    gira = 0,
    prima = 0,
    dpr = 1;
  const prepara = () => {
    if (!gl || pr) return;
    const sh = (t, c) => {
      const h = gl.createShader(t);
      gl.shaderSource(h, c);
      gl.compileShader(h);
      return h;
    };
    pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, "attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0,1);}"));
    gl.attachShader(
      pr,
      sh(
        gl.FRAGMENT_SHADER,
        `precision highp float;varying vec2 v;uniform sampler2D t;uniform vec2 p;
float A(vec2 u){return texture2D(t,u).a;}
void main(){
  vec4 c=texture2D(t,v);
  if(c.a<.30){gl_FragColor=vec4(0);return;}
  float x=A(v+vec2(p.x,0.))-A(v-vec2(p.x,0.)),y=A(v+vec2(0.,p.y))-A(v-vec2(0.,p.y));
  float h=clamp((c.a-.40)/.55,0.,1.);
  vec3 n=normalize(vec3(-x*2.6,-y*2.6,.16+h*.95)),b=c.rgb/c.a;
  float su=n.y,sc=step(dot(b,vec3(1.)),.2);
  vec3 l=mix(b*b*.55,b*1.06+.03,smoothstep(-.75,.45,su+n.z*.35));
  l+=b*.4*pow(1.-n.z,2.);
  vec3 r=reflect(vec3(0.,0.,-1.),n);
  float f=smoothstep(.0,.14,r.x+.75)*smoothstep(.0,.14,.02-r.x)*smoothstep(.22,.40,r.y)*smoothstep(.98,.80,r.y);
  f+=.6*smoothstep(.45,.6,r.x)*smoothstep(.95,.75,r.x)*smoothstep(.6,.2,abs(r.y));
  l+=f*vec3(1.);
  l+=sc*pow(1.-n.z,2.5)*mix(vec3(1.,.2,.6),vec3(.2,1.,.55),step(n.x,0.))*.9;
  float a=smoothstep(.36,.48,c.a);
  gl_FragColor=vec4(l*a,a);
}`
      )
    );
    gl.linkProgram(pr);
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.bindAttribLocation(pr, 0, "a");
    gl.vertexAttribPointer(gl.getAttribLocation(pr, "a"), 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    for (const [k, x] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, x);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  };
  const misura = () => {
    dpr = Math.min(2, devicePixelRatio || 1);
    VE.width = innerWidth * dpr;
    VE.height = innerHeight * dpr;
    if (!gl) return;
    CA.width = innerWidth * RID;
    CA.height = innerHeight * RID;
    prepara();
    gl.viewport(0, 0, VE.width, VE.height);
    gl.uniform2f(gl.getUniformLocation(pr, "p"), 1.6 / CA.width, 1.6 / CA.height);
  };
  addEventListener("resize", () => aperto && misura());
  /* la macchia sfumata, una per colore */
  const MAC = {};
  const macchia = c => {
    if (MAC[c]) return MAC[c];
    const m = document.createElement("canvas"),
      x = m.getContext("2d"),
      g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    m.width = m.height = 64;
    for (const [k, a] of [[0, 1], [0.3, 0.93], [0.55, 0.6], [0.8, 0.2], [1, 0]]) g.addColorStop(k, c + Math.round(a * 255).toString(16).padStart(2, "0"));
    x.fillStyle = g;
    x.fillRect(0, 0, 64, 64);
    return (MAC[c] = m);
  };
  const pulisci = () => {
    const k = gl ? RID : dpr;
    X.setTransform(1, 0, 0, 1, 0, 0);
    X.clearRect(0, 0, X.canvas.width, X.canvas.height);
    X.setTransform(k, 0, 0, k, 0, 0);
  };
  const luce = () => {
    if (!gl) return;
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, CA);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const palla = (x, y, r, col, a = 0, st = 1) => {
    if (!(r > 0)) return;
    X.save();
    X.translate(x, y);
    X.rotate(a);
    X.scale(st, 1 / st);
    if (gl) {
      X.drawImage(macchia(col), -r * 1.75, -r * 1.75, r * 3.5, r * 3.5);
      return X.restore();
    }
    X.fillStyle = col;
    X.beginPath();
    X.arc(0, 0, r, 0, 7);
    X.fill();
    X.fillStyle = "rgba(0,0,0,.24)";
    X.beginPath();
    X.arc(0, 0, r, 0.3, 2.84);
    X.arc(0, -r * 0.25, r * 1.02, 2.6, 0.54, true);
    X.fill();
    if (r > 2.4) {
      X.fillStyle = col === "#050607" ? "rgba(255,255,255,.55)" : "rgba(255,255,255,.88)";
      X.beginPath();
      X.ellipse(-r * 0.34, -r * 0.4, r * 0.27, r * 0.15, -0.7, 0, 7);
      X.fill();
    }
    X.restore();
  };
  const disegna = t => {
    const dt = Math.min(0.034, (t - prima) / 1000 || 0.016);
    prima = t;
    pulisci();
    gocce = gocce.filter(g => {
      if (g.sta) {
        /* rimasta attaccata: scivola giù piano e si assottiglia */
        g.l -= dt;
        g.y += g.vy * dt;
        g.vy += 60 * dt;
        const k = Math.min(1, g.l * 2.2);
        palla(g.x, g.y, g.r * k, g.c);
        palla(g.x, g.y - g.r * 0.9 - (g.y - g.y0) * 0.45, g.r * 0.62 * k, g.c);
        return g.l > 0;
      }
      if (g.t0) {
        /* la carta diventata vernice: una palla che vola e lascia la scia */
        const u = Math.min(1, (t - g.t0) / g.ms),
          e = u * u * (3 - 2 * u),
          x = g.x + (g.X - g.x) * e,
          y = g.y + (g.Y - g.y) * e - Math.sin(u * Math.PI) * g.su;
        for (let i = 0; i < 2; i++) gocce.length < 260 && g.r > 6 && g.scia.push({ x: x + (Math.random() - 0.5) * 12, y: y + (Math.random() - 0.5) * 12, r: g.r * (0.18 + Math.random() * 0.3), v: 0 });
        g.scia = g.scia.filter(s => {
          s.r *= 0.9;
          s.v += 320 * dt;
          s.y += s.v * dt;
          if (s.r > 0.7) palla(s.x, s.y, s.r, g.c);
          return s.r > 0.7;
        });
        palla(x, y, g.r * (1 - u * 0.25), g.c, Math.atan2(g.Y - g.y, g.X - g.x), 1.25);
        return u < 1;
      }
      g.vy += 1150 * dt;
      g.x += g.vx * dt;
      g.y += g.vy * dt;
      g.r *= 1 - 1.15 * dt;
      g.l -= dt;
      const v = Math.hypot(g.vx, g.vy);
      palla(g.x, g.y, g.r, g.c, Math.atan2(g.vy, g.vx), 1 + Math.min(0.8, v / 1100));
      return g.l > 0 && g.r > 0.6;
    });
    if (gocce.length && aperto) requestAnimationFrame(disegna);
    else {
      gocce = [];
      gira = 0;
      pulisci();
    }
    luce();
  };
  const parti = () => {
    if (gira) return;
    gira = 1;
    prima = performance.now();
    requestAnimationFrame(disegna);
  };
  const centro = (e, su = 0.5) => {
    const r = e.getBoundingClientRect();
    return [r.left + r.width / 2, r.top + r.height * su];
  };
  const schizza = ([x, y], c, n = 16, f = 1) => {
    if (piano.matches) return;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.283,
        v = (120 + Math.random() * 380) * f;
      gocce.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 170 * f, r: (2.5 + Math.random() ** 2 * 11) * (0.7 + f * 0.3), l: 0.45 + Math.random() * 0.5, c });
    }
    for (let i = 0; i < n / 4; i++) {
      const Y = y + (Math.random() - 0.6) * 74 * f;
      gocce.push({ sta: 1, x: x + (Math.random() - 0.5) * 92 * f, y: Y, y0: Y, vy: 10 + Math.random() * 40, r: (4 + Math.random() * 7) * f, l: 0.7 + Math.random() * 0.8, c });
    }
    parti();
  };
  const lancia = (da, a, c, ms = 230) => {
    if (piano.matches) return Promise.resolve();
    gocce.push({ t0: performance.now(), ms, x: da[0], y: da[1], X: a[0], Y: a[1], su: 54, r: 21, c, scia: [] });
    parti();
    return new Promise(f => setTimeout(f, ms));
  };
  const muovi = (e, k, o) => e && !piano.matches && e.animate(k, { duration: 300, easing: "cubic-bezier(.2,.8,.3,1)", ...o });
  const accende = (c, k = 0.5) => {
    const e = q(".gx-la");
    if (!e || piano.matches) return;
    e.style.setProperty("--l", c === "#050607" ? "#ff2447" : c);
    muovi(e, [{ opacity: k }, { opacity: 0 }], { duration: 420, easing: "ease-out" });
  };
  const forte = () => muovi(q(".gx-ar"), [{ transform: "none" }, { transform: "scale(1.06) translateX(-2%)", offset: 0.16 }, { transform: "scale(1.05) translateX(-2%)", offset: 0.4 }, { transform: "none" }], { duration: 460 });
  const numero = (e, t, cl) => {
    if (!e) return;
    const n = document.createElement("b"),
      [x, y] = centro(e, 0.35);
    n.className = "gx-nu " + cl;
    n.textContent = t;
    n.style.left = x + (Math.random() - 0.5) * 34 + "px";
    n.style.top = y + "px";
    B0.append(n);
    setTimeout(() => n.remove(), 900);
  };

  /* ---------- i suoni ---------- */
  /* Tutti fatti qui dal telefono, nessun file e nessuna musica di nessuno. Ogni carta giocata è la nota dopo di una scala: chi incatena le carte suona una frase, e il materiale è lo strumento. Il Silenzio, quando colpisce, toglie gli acuti.
     Si spengono dal tasto in alto (S.zi, va nell'account col resto) */
  const SU = (() => {
    let A = null,
      M,
      F,
      ru;
    const SC2 = [220, 261.63, 293.66, 329.63, 392, 440, 523.25, 587.33, 659.26, 783.99, 880],
      apri = () => {
        if (S.zi) return false;
        if (!A) {
          const K = window.AudioContext || window.webkitAudioContext;
          if (!K) return false;
          A = new K();
          collega(A);
        }
        if (A.state !== "running") A.resume().catch(() => {});
        return true;
      },
      collega = c => {
        A = c;
        F = A.createBiquadFilter();
        F.type = "lowpass";
        F.frequency.value = 18000;
        M = A.createGain();
        M.gain.value = 1.3;
        const k = A.createDynamicsCompressor();
        F.connect(M).connect(k).connect(A.destination);
        ru = A.createBuffer(1, A.sampleRate, A.sampleRate);
        const d = ru.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      },
      /* un suono intonato: forma, da che nota a che nota, quanto dura, quanto forte, dopo quanto */
      osc = (tipo, f, f2, d, v, t = 0, q = 0) => {
        const o = A.createOscillator(),
          g = A.createGain(),
          T = A.currentTime + t;
        o.type = tipo;
        o.frequency.setValueAtTime(f, T);
        if (f2 !== f) o.frequency.exponentialRampToValueAtTime(f2, T + d);
        g.gain.setValueAtTime(0.0001, T);
        g.gain.exponentialRampToValueAtTime(v, T + 0.006);
        g.gain.exponentialRampToValueAtTime(0.0001, T + d);
        o.connect(g);
        if (q) {
          const b = A.createBiquadFilter();
          b.type = "lowpass";
          b.frequency.setValueAtTime(q, T);
          b.frequency.exponentialRampToValueAtTime(q / 6, T + d);
          g.connect(b).connect(F);
        } else g.connect(F);
        o.start(T);
        o.stop(T + d + 0.03);
      },
      /* un soffio: lo schizzo, il fruscio della carta */
      sof = (f, f2, d, v, t = 0, tipo = "lowpass", Q = 1) => {
        const o = A.createBufferSource(),
          b = A.createBiquadFilter(),
          g = A.createGain(),
          T = A.currentTime + t;
        o.buffer = ru;
        b.type = tipo;
        b.Q.value = Q;
        b.frequency.setValueAtTime(f, T);
        b.frequency.exponentialRampToValueAtTime(f2, T + d);
        g.gain.setValueAtTime(v, T);
        g.gain.exponentialRampToValueAtTime(0.0001, T + d);
        o.connect(b).connect(g).connect(F);
        o.start(T, Math.random() * 0.5, d + 0.03);
      },
      STR = {
        gold: f => (osc("triangle", f, f, 0.5, 0.4), osc("sine", f * 2, f * 2, 0.32, 0.16), osc("sine", f * 5.4, f * 5.4, 0.12, 0.05)),
        trap: f => (osc("sine", f / 2, f / 4, 0.5, 0.6), osc("triangle", f, f, 0.2, 0.2), sof(8000, 9000, 0.05, 0.12, 0.07, "highpass"), sof(8000, 9000, 0.05, 0.08, 0.13, "highpass")),
        punk: f => (osc("sawtooth", f / 2, f / 2, 0.34, 0.24, 0, 3200), osc("sawtooth", f * 0.749, f * 0.749, 0.34, 0.2, 0, 3200), osc("square", f, f, 0.2, 0.07, 0, 2600)),
        lava: f => (osc("sine", f * 0.7, f, 0.16, 0.4), osc("sine", f, f * 1.02, 0.5, 0.26, 0.09), osc("sine", f * 1.6, f * 2.2, 0.09, 0.1, 0.13)),
        cur: f => (osc("square", f, f, 0.14, 0.13, 0, 3000), osc("square", f * 1.5, f * 1.5, 0.2, 0.1, 0.07, 3000)),
        fus: f => (STR.gold(f), osc("triangle", f * 1.5, f * 1.5, 0.6, 0.25, 0.05)),
        leg: f => (STR.gold(f), osc("triangle", f * 1.25, f * 1.25, 0.7, 0.24, 0.06), osc("triangle", f * 1.5, f * 1.5, 0.8, 0.24, 0.12), osc("sine", f * 3, f * 3, 1, 0.1, 0.18))
      },
      fai = {
        tocco: () => sof(3200, 1800, 0.045, 0.45, 0, "bandpass", 2),
        pesca: n => {
          for (let i = 0; i < Math.min(n || 1, 5); i++) sof(1800, 4200, 0.08, 0.32, i * 0.055, "bandpass", 1.4);
        },
        carta: (k, n) => (STR[k] || STR.gold)(SC2[Math.min(n, SC2.length - 1)]),
        colpo: n => {
          const f = Math.min(1.5, 0.7 + n / 20);
          sof(2600, 260, 0.2 * f, 0.42 * f);
          osc("sine", 190, 48, 0.2 * f, 0.55 * f);
          if (n > 11) osc("sine", 90, 34, 0.5, 0.6), sof(5000, 700, 0.4, 0.2, 0.03);
        },
        subito: n => {
          osc("sine", 120, 38, 0.3, 0.7);
          sof(700, 120, 0.25, 0.5);
          /* per un attimo ci si sente ovattati */
          const T = A.currentTime;
          F.frequency.cancelScheduledValues(T);
          F.frequency.setValueAtTime(n > 8 ? 420 : 1100, T + 0.05);
          F.frequency.exponentialRampToValueAtTime(18000, T + (n > 8 ? 1 : 0.5));
        },
        parato: () => (osc("triangle", 520, 480, 0.14, 0.42), osc("sine", 1310, 1290, 0.24, 0.17)),
        scudo: () => (osc("sine", 392, 588, 0.24, 0.42), osc("sine", 1176, 1180, 0.45, 0.14, 0.08)),
        colata: () => [0, 1, 2].forEach(i => osc("sine", 260 + i * 90, 520 + i * 120, 0.09, 0.22, i * 0.07)),
        su: () => (osc("triangle", 440, 440, 0.12, 0.2), osc("triangle", 659, 659, 0.24, 0.2, 0.08)),
        male: () => (osc("sawtooth", 233, 165, 0.36, 0.3, 0, 1500), osc("sawtooth", 247, 172, 0.36, 0.3, 0, 1500)),
        giu: () => (sof(3000, 160, 0.6, 0.45), osc("sawtooth", 330, 40, 0.6, 0.2, 0, 2400), [440, 659, 880].forEach((f, i) => osc("triangle", f, f, 0.5, 0.16, 0.24 + i * 0.07))),
        meta: () => (osc("sawtooth", 58, 50, 1.6, 0.5, 0, 900), osc("sawtooth", 61, 47, 1.6, 0.4, 0, 900), sof(200, 3000, 1, 0.14)),
        premio: () => [440, 523.25, 659.26, 880].forEach((f, i) => osc("triangle", f, f, 0.45, 0.22, i * 0.08)),
        vinta: () => ([[220, 0], [329.63, 0.1], [440, 0.2], [523.25, 0.3], [659.26, 0.4], [880, 0.5]].forEach(([f, t]) => osc("triangle", f, f, 1.6 - t, 0.22, t)), osc("sine", 55, 55, 1.6, 0.5, 0.5), sof(9000, 6000, 1.2, 0.09, 0.5, "highpass")),
        persa: () => [440, 392, 329.63, 220].forEach((f, i) => osc("triangle", f, f * 0.97, 0.7, 0.26, i * 0.22, 1600 - i * 330))
      };
    return {
      collega,
      apri,
      zitti: () => A && A.suspend(),
      fai: (n, ...a) => {
        try {
          apri() && fai[n](...a);
        } catch (_) {
          /* un telefono senza audio gioca lo stesso */
        }
      }
    };
  })();
  const VOCE = { 1: '<path d="M3 9h4l5-4.500v15L7 15H3z"/><path d="M15 8.500c2 1.800 2 5.200 0 7M17.600 6c3.400 3.200 3.400 8.800 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>', 0: '<path d="M3 9h4l5-4.500v15L7 15H3z"/><path d="M15.500 9.500l5 5m0-5l-5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' };

  /* ---------- in alto ---------- */
  const alto = () => {
    const p = P();
    scrivi(TOP, `<a class="hbtn" href="#home">← Home</a>${
      p && p.fase !== "fine" && B0.dataset.s !== "titolo"
        ? `<span class="gx-vi" >${ico("r")}<b></b></span><span class="gx-pn">Piano ${p.qui && p.fase !== "mappa" ? (p.boss ? "finale" : p.qui[0] + 1) : Math.min(G.PIANI, p.f) || "terra"}</span><span class="gx-gd">${p.gad.map(g => `<button type="button" data-gad="${g}" aria-label="${esc(G.GADGET[g].n + ": " + G.GADGET[g].d)}"><img src="${G.GADGET[g].i}" alt=""></button>`).join("")}</span><button type="button" class="hbtn gx-mz" data-mazzo aria-label="Il tuo mazzo, ${p.mazzo.length} carte">${ico("p")}${p.mazzo.length}</button>`
        : ""
    }<button type="button" class="hbtn gx-vo gx-ai" data-come aria-label="Come si gioca">?</button><button type="button" class="hbtn gx-vo" data-voce aria-pressed="${!S.zi}" aria-label="Suoni"><svg viewBox="0 0 24 24" aria-hidden="true">${VOCE[S.zi ? 0 : 1]}</svg></button>`);
    const v = q(".gx-vi b", TOP);
    if (v) {
      v.textContent = B ? Math.max(0, B.io.vita) : p.vita;
      v.parentNode.setAttribute("aria-label", `Vita ${v.textContent} su ${p.max}`);
    }
  };
  const scena = (s, h) => {
    B0.dataset.s = s;
    SC.innerHTML = h;
    SC.scrollTop = 0;
    alto();
    muovi(SC, [{ opacity: 0 }, { opacity: 1 }], { duration: 260 });
  };
  /* foglio sopra a tutto: mazzo, spiegazioni, scelta di una carta */
  let foChiudi = null;
  const foglio = (h, cl = "") => {
    FO.className = "gx-fo " + cl;
    FO.innerHTML = `<div>${h}</div>`;
    FO.hidden = false;
    FO.scrollTop = 0;
  };
  const viaFoglio = () => {
    FO.hidden = true;
    FO.innerHTML = "";
    const f = foChiudi;
    foChiudi = null;
    f && f();
  };
  const griglia = (L, at) => `<div class="gx-gr">${L.map(([id, su], i) => conTesto(id, su, at && `data-${at}="${i}"`)).join("")}</div>`;
  const vediMazzo = () => foglio(`<h2>Il tuo mazzo</h2>${griglia(P().mazzo)}${paroleDi(P().mazzo)}<button type="button" class="btn k" data-via>Chiudi</button>`);
  /* COME SI GIOCA, sempre a un tocco dal "?" in alto */
  const come = () => {
    const p = P(),
      gad = p && p.fase !== "fine" ? p.gad : [],
      riga = (k, b, t) => `<li>${k}<span><b>${b}</b> ${t}</span></li>`;
    foglio(
      `<h2>Come si gioca</h2><ul class="gx-pa2">${[
        ["b", "Hai 3 battiti a turno.", "La goccia verde sulla carta dice quanti ne costa."],
        ["p", "Tocca una carta e leggi cosa fa.", "Poi tocca il nemico. Se non è per lui, tocca ancora la carta."],
        ["d", "Guarda sopra al nemico.", "Lì c'è cosa sta per farti. Toccalo per leggerlo a parole."],
        ["s", "Poi tocca Fine turno.", "Tocca a lui. Le carte rimaste si scartano e ne peschi 5 nuove."],
        ["h", "Vinci e scegli una carta.", "Più gocce ha sotto al nome, più è forte. Il mazzo resta tuo fino in cima."],
        ["r", "La vita non torna da sola.", "La recuperi nel Backstage. In cima, al decimo piano, c'è il Silenzio."]
      ]
        .map(([k, b, t]) => riga(ico(k), b, t))
        .join("")}</ul><h2>I segni</h2>${parole(Object.keys(G.PAROLE))}${
        gad.length ? `<h2>I tuoi gadget</h2><ul class="gx-pa2">${gad.map(g => riga(`<img src="${G.GADGET[g].i}" alt="">`, G.GADGET[g].n + ".", G.GADGET[g].d)).join("")}</ul>` : ""
      }<div class="gx-bt"><button type="button" class="btn k gx-sv" data-voce>${S.zi ? "Accendi i suoni" : "Spegni i suoni"}</button><button type="button" class="btn" data-via>Ho capito</button></div>`,
      "come"
    );
  };
  /* scegli una carta del mazzo per potenziarla o darla in cambio */
  const scegliCarta = (titolo, f, filtro = () => true) =>
    new Promise(ok => {
      const L = P()
        .mazzo.map((c, i) => [c, i])
        .filter(([c]) => filtro(c));
      foglio(`<h2>${titolo}</h2>${griglia(L.map(([c]) => (f === "su" ? [c[0], 1] : c)), "sc")}<button type="button" class="btn k" data-via>Torna indietro</button>`);
      foChiudi = () => ok(-1);
      FO.onclick = e => {
        const b = e.target.closest("[data-sc]");
        if (!b) return;
        FO.onclick = null;
        foChiudi = null;
        viaFoglio();
        ok(L[+b.dataset.sc][1]);
      };
    });

  /* ---------- titolo ---------- */
  let chi = "droppino",
    porta = "",
    mie = [];
  const titolo = () => {
    B = null;
    const p = P(),
      vivo = p && p.fase !== "fine";
    if (!mie.length) mie = D.mie().filter(id => !id.startsWith("leg")).sort(() => Math.random() - 0.5).slice(0, 3);
    scena(
      "titolo",
      `<div class="gx-ti"><h1 class="gx-sg"><img src="gioco/porta-m.webp?v=1" alt=""><img class="gx-sc2" src="gioco/titolo-m.webp?v=1" alt="Drop the silence"></h1>${daPrendere() ? '<button type="button" class="btn gx-pre" data-scegli>Hai vinto una carta: sceglila</button>' : vivo ? "" : "<p>Sali dieci piani e batti il Silenzio. Vinci una carta vera.</p>"}${
        vivo
          ? `<div class="gx-rip">${figura(p.chi)}<button type="button" class="btn" data-riprendi>Riprendi dal piano ${Math.max(1, Math.min(G.PIANI, p.f + (p.fase === "mappa" ? 1 : 0)))}</button><button type="button" class="btn k" data-abbandona>Ricomincia da capo</button></div>`
          : `<h2>Con chi sali?</h2><div class="gx-chi">${Object.entries(G.CHI)
              .map(([k, c]) => `<button type="button" data-chi="${k}" class="ch-${k}" aria-pressed="${k === chi}">${figura(k)}<b>${c.n}</b><i>${ico("r")}${c.vita}</i></button>`)
              .join("")}</div><p class="gx-de">${G.CHI[chi].d}</p>${
              mie.length ? `<h2>Portane una delle tue</h2><div class="gx-po">${mie.map(id => cartaH(id, 0, { at: `data-porta="${esc(id)}"`, cl: id === porta ? "sel" : "" })).join("")}</div><p class="gx-de" data-pde>${porta ? esc(D.nome(porta)) + ". " + G.testo(G.mossa(porta)) : ""}</p>` : ""
            }<button type="button" class="btn gx-via" data-comincia>Sali</button>`
      }${S.v ? `<p class="gx-re">Silenzio abbattuto ${S.v === 1 ? "una volta" : S.v + " volte"}</p>` : S.m ? `<p class="gx-re">Il tuo piano più alto: ${S.m}</p>` : ""}</div>`
    );
  };

  /* ---------- la mappa ---------- */
  const NODO = Object.fromEntries(Object.entries({ b: "n-b", e: "n-e", "?": "n-q", r: "n-r", g: "n-g" }).map(([k, f]) => [k, segno(f)]));
  const NOMI = { b: "Battaglia", e: "Battaglia tosta, con un gadget in palio", "?": "Incontro", r: "Backstage", g: "Gadget" };
  const mappa = () => {
    const p = P();
    B = null;
    p.fase = "mappa";
    p.boss = 0;
    salva();
    const A = G.aperti(p),
      boss = A === "boss",
      ok = (r, c) => !boss && A.some(a => a[0] === r && a[1] === c),
      H = 74,
      alt = (G.PIANI + 2) * H + 40,
      y = r => alt - 60 - r * H,
      x = v => 8 + v * 84,
      fatti = p.via || [];
    let L = "";
    p.mappa.forEach((R, r) =>
      R.forEach((n, c) => {
        if (!n) return;
        const T = r === G.PIANI - 1 ? [[50, y(G.PIANI) - 10, "b"]] : n.v.map(d => [x(p.mappa[r + 1][d].x), y(r + 1), d]);
        T.forEach(([X2, Y2, d]) => {
          const pass = fatti.includes(r + "." + c) && (d === "b" ? p.boss : fatti.includes(r + 1 + "." + d)),
            pr = !boss && p.qui && p.qui[0] === r && p.qui[1] === c;
          L += `<path class="${pass ? "fa" : pr || (boss && p.qui[1] === c && r === p.qui[0]) ? "ora" : ""}" d="M${x(n.x)} ${y(r)}C${x(n.x)} ${y(r) - H * 0.5} ${X2} ${Y2 + H * 0.5} ${X2} ${Y2}"/>`;
        });
      })
    );
    scena(
      "mappa",
      `<div class="gx-ma ch-${p.chi}" style="height:${alt}px"><i class="gx-to" aria-hidden="true"></i><svg viewBox="0 0 100 ${alt}" preserveAspectRatio="none" aria-hidden="true"><g class="so">${L}</g><g class="tu">${L}</g><g class="lu">${L}</g></svg><button type="button" class="gx-nb${boss ? " ok" : ""}" data-n="boss" ${boss ? "" : "disabled"} style="top:${y(G.PIANI) - 44}px" aria-label="Il Silenzio"><img src="gioco/silenzio.webp?v=2" alt=""></button>${p.mappa
        .map((R, r) =>
          R.map((n, c) =>
            n
              ? `<button type="button" class="gx-n n-${{ "?": "q" }[n.t] || n.t}${ok(r, c) ? " ok" : ""}${fatti.includes(r + "." + c) ? " fa" : ""}${p.qui && p.qui[0] === r && p.qui[1] === c ? " qui" : ""}" ${ok(r, c) ? "" : "disabled"} data-n="${r}.${c}" style="left:${x(n.x)}%;top:${y(r)}px" aria-label="Piano ${r + 1}: ${NOMI[n.t]}">${NODO[n.t]}</button>`
              : ""
          ).join("")
        )
        .join("")}${p.qui ? `<span class="gx-io" style="left:${x(p.mappa[p.qui[0]][p.qui[1]].x)}%;top:${y(p.qui[0])}px">${figura(p.chi)}</span>` : ""}</div>${p.qui ? "" : '<p class="gx-gu">Scegli da dove salire</p>'}<div class="gx-le"><span class="n-b">${NODO.b}Nemici</span><span class="n-e">${NODO.e}Tosti</span><span class="n-q">${NODO["?"]}Incontro</span><span class="n-r">${NODO.r}Backstage</span><span class="n-g">${NODO.g}Gadget</span></div>`
    );
    SC.scrollTop = Math.max(0, y(p.qui ? p.qui[0] + 1 : 0) - SC.clientHeight * 0.55);
  };
  const entra = n => {
    const p = P();
    p.via = p.via || [];
    if (n === "boss") {
      p.boss = 1;
      return combatti("boss");
    }
    p.qui = n.split(".").map(Number);
    p.via.push(n);
    p.f = p.qui[0] + 1;
    S.m = Math.max(S.m || 0, p.f);
    const t = p.mappa[p.qui[0]][p.qui[1]].t;
    if (t === "b" || t === "e") combatti(t);
    else if (t === "?") {
      const L = Object.keys(INCONTRI).filter(k => !(p.inv || []).includes(k));
      p.inc = G.uno(p, L.length ? L : Object.keys(INCONTRI));
      p.inv = [...(p.inv || []), p.inc];
      incontro();
    } else if (t === "r") backstage();
    else {
      p.pr = { gad: G.gadget(p), carte: [] };
      premio();
    }
  };

  /* ---------- la battaglia ---------- */
  const combatti = tipo => {
    const p = P();
    /* chi chiude a metà ritrova la stessa battaglia, dall'inizio */
    if (p.fase !== "lotta") {
      p.fase = "lotta";
      p.tipo = tipo;
      p.ch = G.chiC(p, tipo);
      p.sl = p.s;
      salva();
    } else p.s = p.sl;
    let L;
    [B, L] = G.lotta(p, p.ch);
    sel = 0;
    ferma = false;
    const uno = B.ne.length;
    scena(
      "lotta",
      `<i class="gx-la" aria-hidden="true"></i><div class="gx-ar${tipo === "boss" ? " vetta" : p.f > 5 ? " loggia" : ""}"><div class="gx-ga ch-${p.chi}" data-a="-1">${figura(p.chi)}<div class="gx-pz"></div></div><div class="gx-ne q${uno}">${B.ne
        .map(n => `<div class="gx-nm m-${n.t}" data-a="${n.i}" role="button" tabindex="0" style="--c:${G.NEMICI[n.t].col}"><div class="gx-in"></div><div class="gx-cr"><img src="gioco/${n.t}.webp?v=2" alt="" draggable="false"></div><div class="gx-pz"></div></div>`)
        .join("")}</div></div><p class="gx-di" role="status"></p><div class="gx-cm"><div class="gx-ba" role="img"><svg viewBox="0 0 24 24" aria-hidden="true"><defs><clipPath id="gxg"><path d="${GOC}"/></clipPath></defs><path class="fo" d="${GOC}"/><g clip-path="url(#gxg)"><path class="li" d="M-24 0q3-1.200 6 0t6 0 6 0 6 0 6 0 6 0 6 0 6 0V26H-24z"/></g><path class="bo" d="${GOC}"/></svg><b></b></div><div class="gx-pi2"><span data-pila="mazzo">${ico("p")}<b></b></span><span data-pila="scarti">${ico("p")}<b></b></span></div><button type="button" class="btn gx-pa" data-passa>Fine turno</button></div><div class="gx-mn"></div>`
    );
    V = { "-1": { vita: B.io.vita, s: 0 } };
    B.ne.forEach(n => (V[n.i] = { vita: n.vita, s: n.s }));
    V[-1].s = B.io.s;
    allinea();
    mano(true);
    if (S.g || S.v || p.f > 1) S.tu = 1;
    if (!S.tu) guida();
    else dici(tipo === "e" ? "Se lo batti prendi un <b>gadget</b>." : "");
  };
  let V = {}, // quello che si vede: insegue il conto vero mentre la scena lo racconta
    coda = Promise.resolve(),
    inCoda = 0;
  const el = a => q(`.gx-ar [data-a="${a}"]`),
    corpo = a => q(a < 0 ? ".gx-fi" : ".gx-cr", el(a) || B0);
  const dici = t => {
    const e = q(".gx-di");
    if (e) e.innerHTML = t;
  };
  const barra = (a, via = 0) => {
    const e = el(a);
    if (!e) return;
    const x = a < 0 ? B.io : B.ne[a],
      v = V[a],
      w = Math.max(0, (v.vita / x.max) * 100),
      p = Math.min(w, (Math.max(0, via - v.s) / x.max) * 100);
    let b = q(".gx-bv", e);
    if (!b) {
      q(".gx-pz", e).innerHTML = '<div class="gx-bv"><u></u><i></i><s></s><b></b></div><div class="gx-st"></div>';
      b = q(".gx-bv", e);
    }
    b.classList.toggle("sc", v.s > 0);
    q("u", b).style.width = w + "%";
    q("i", b).style.width = w - p + "%";
    const sc = q("s", b);
    scrivi(sc, v.s > 0 ? ico("s") + "<em></em>" : "");
    if (v.s > 0) q("em", sc).textContent = v.s;
    q("b", b).textContent = v.vita + "/" + x.max;
  };
  const stati = a => {
    const e = el(a);
    if (!e) return;
    const x = a < 0 ? B.io : B.ne[a];
    scrivi(q(".gx-st", e), ["h", "k", "w", "v", "sp", "Ph", "Ps", "Pp", "Pb"]
      .filter(k => x[k] > 0)
      .map(k => `<span class="i-${k}" data-k="${k}">${ico(k)}${k[0] === "P" ? "+" : ""}${x[k]}${k[0] === "P" ? "<u>/turno</u>" : ""}</span>`)
      .join(""));
  };
  const DICE = { q: "Al prossimo turno peschi una carta in meno", b: "Al prossimo turno hai un battito in meno", z: "Ti infila nel mazzo carte Silenzio, che non si giocano", w: "Ti rende Stonato: i tuoi colpi fanno un quarto di danni in meno", v: "Ti lascia Scoperto: subisci metà danni in più", h: "Si carica di Hype: da ora colpisce più forte", s: "Si mette lo scudo", c: "Sta caricando. Il colpo grosso arriva dopo" };
  /* si riscrive solo se cambia: Safari ricarica le immagini a ogni riscrittura e i segni sfarfallano */
  const scrivi = (e, h) => e._h !== h && ((e._h = h), (e.innerHTML = h));
  const intento = n => {
    const e = el(n.i);
    if (!e) return;
    B.forteV = B.forte;
    const o = G.piano(B, n);
    scrivi(
      q(".gx-in", e),
      n.vita <= 0
        ? ""
        : (o.a ? `<span class="i-d${o.a[0] * o.a[1] >= 15 ? " gr" : ""}">${ico(o.copia ? "copia" : "d")}<b>${o.a[0]}${o.a[1] > 1 ? "×" + o.a[1] : ""}</b></span>` : "") +
          ["s", "h", "w", "v", "q", "b", "z", "c"].filter(k => o[k]).map(k => `<span class="i-${k}">${ico(k)}${k === "s" ? "<b>" + o.s + "</b>" : ""}</span>`).join("")
    );
  };
  const spiega = n => {
    B.forteV = B.forte;
    const o = G.piano(B, n),
      N = G.NEMICI[n.t],
      f = [];
    if (o.a) f.push(o.copia ? `Rifà il tuo colpo più forte di questo turno: per ora ${o.a[0]}` : `Sta per colpirti: ${o.a[0]}${o.a[1] > 1 ? " per " + o.a[1] + " volte" : ""}`);
    for (const k in DICE) if (o[k]) f.push(DICE[k]);
    if (N.cresce) f.push(`A ogni turno colpisce più forte di ${N.cresce}`);
    if (N.sp) f.push(`Punge: ogni volta che lo colpisci perdi ${N.sp} di vita`);
    return `<b>${N.n}.</b> ${f.join(". ")}.`;
  };
  const allinea = () => {
    if (!B) return;
    V[-1] = { vita: B.io.vita, s: B.io.s };
    B.ne.forEach(n => (V[n.i] = { vita: n.vita, s: n.s }));
    [-1, ...B.ne.map(n => n.i)].forEach(a => (barra(a), stati(a)));
    B.ne.forEach(intento);
    alto();
  };
  const bat = () => {
    const e = q(".gx-ba");
    if (!e) return;
    q("b", e).textContent = B.batt;
    e.setAttribute("aria-label", B.batt + " battiti");
    e.style.setProperty("--l", Math.min(1, B.batt / 3));
    e.classList.toggle("zero", !B.batt);
    q('[data-pila="mazzo"] b').textContent = B.mazzo.length;
    q('[data-pila="scarti"] b').textContent = B.scarti.length;
    q(".gx-pa").classList.toggle("ora", !B.mano.some(c => G.costo(B, c) <= B.batt));
  };
  /* le carte in mano a ventaglio: ognuna si riconosce dal suo numero, così chi resta scivola e chi arriva entra dal mazzo */
  const mano = nuova => {
    const M = q(".gx-mn");
    if (!M) return;
    const W = Math.min(M.clientWidth, 940),
      n = B.mano.length,
      w = Math.min(M.clientHeight * 0.48, W * 0.262, 150),
      passo = n > 1 ? Math.min(w * 0.98, (W - w - 22) / (n - 1)) : 0,
      vecchie = new Map([...M.children].map(e => [+e.dataset.u, e]));
    M.style.setProperty("--w", w + "px");
    let ent = 0;
    B.mano.forEach((c, i) => {
      let e = vecchie.get(c.u);
      const co = G.costo(B, c),
        k = [co, B.io.h, B.io.w, c.su].join();
      if (!e || e.dataset.k !== k) {
        const t = document.createElement("template");
        t.innerHTML = cartaH(c.id, c.su, { at: `data-u="${c.u}"`, c: co > 90 ? 0 : co });
        const f = t.content.firstChild;
        if (e) {
          /* cambiano solo i numeri: la foto resta dov'è, senza sfarfallio */
          q(".gx-ef", e).innerHTML = q(".gx-ef", f).innerHTML;
          const a = q(".gx-co", e),
            b = q(".gx-co", f);
          a && b && a.replaceWith(b);
          e.setAttribute("aria-label", f.getAttribute("aria-label"));
        } else {
          e = f;
          e.style.setProperty("--x", W * 0.1 + "px");
          e.style.setProperty("--y", "120px");
          e.style.setProperty("--r", "-25deg");
          e.style.opacity = 0;
          M.append(e);
          void e.offsetWidth;
          e.style.transitionDelay = ent++ * 55 + "ms";
          setTimeout(() => (e.style.transitionDelay = ""), 500);
        }
        e.dataset.k = k;
      }
      vecchie.delete(c.u);
      const m = i - (n - 1) / 2;
      e.style.opacity = "";
      e.style.setProperty("--x", (M.clientWidth - w) / 2 + 4 + m * passo + "px");
      e.style.setProperty("--y", Math.abs(m) ** 1.7 * 3.2 + "px");
      e.style.setProperty("--r", m * (n > 6 ? 2.4 : 3.4) + "deg");
      e.style.zIndex = i + 1;
      e.classList.toggle("no", co > B.batt);
      e.classList.toggle("sel", c.u === sel);
    });
    vecchie.forEach(e => {
      e.style.setProperty("--x", M.clientWidth + "px");
      e.style.setProperty("--y", "90px");
      e.style.setProperty("--r", "30deg");
      e.style.opacity = 0;
      e.style.pointerEvents = "none";
      e.dataset.u = 0;
      setTimeout(() => e.remove(), 320);
    });
    bat();
  };
  /* la prima battaglia si spiega da sola: un passo alla volta, e solo quando serve */
  const guida = () => {
    if (S.tu || !B || B.fine) return dici("");
    const n = G.vivi(B)[0],
      o = n && G.piano(B, n),
      usate = B.scarti.length + B.via.length > 0;
    if (B.turno > 1) {
      dici(usate && B.batt < 3 ? "" : "Ogni turno hai tre battiti e carte nuove. Lo scudo invece dura un turno solo.");
      if (B.batt < 3) {
        S.tu = 1;
        dici("");
      }
    } else if (!B.mano.some(c => G.costo(B, c) <= B.batt)) dici("Battiti finiti. Tocca <b>Fine turno</b>: ora tocca a lui.");
    else if (usate) dici(o && o.a ? `Quello sopra la sua testa è il prossimo colpo: <b>${o.a[0] * o.a[1]}</b>. Lo scudo lo para.` : "Sopra la sua testa c'è cosa sta per farti. Toccalo per leggerla.");
    else dici("La goccia sulla carta dice quanti battiti costa. Ne hai tre. <b>Tocca una carta.</b>");
  };
  const scegli = u => {
    sel = u;
    mira(-1);
    const c = B.mano.find(c => c.u === u);
    document.querySelectorAll(".gx-mn .gx-c").forEach(e => e.classList.toggle("sel", +e.dataset.u === u));
    q(".gx-ar").classList.toggle("mira", !!c && G.mossa(c.id, c.su).mira && G.costo(B, c) <= B.batt);
    if (!c) return guida();
    const m = G.mossa(c.id, c.su),
      no = G.costo(B, c) > B.batt;
    const T = { k: "La Colata toglie vita a ogni turno.", h: "Con l'Hype ogni colpo fa più danni.", w: "Chi è Stonato colpisce più piano.", v: "Chi è Scoperto subisce più danni." }[G.termini(m).find(k => "khwv".includes(k))] || "";
    dici(`<b>${esc(D.nome(c.id))}.</b> ${G.testo(vera(m))} ${T}${m.k === "sil" ? "" : no ? " <em>Non hai abbastanza battiti.</em>" : S.tu ? "" : m.mira && G.vivi(B).length > 1 ? " <em>Ora tocca chi vuoi colpire.</em>" : m.mira ? " <em>Ora tocca il nemico.</em>" : " <em>Toccala ancora per usarla.</em>"}`);
    if (!no) anteprima(m);
  };
  /* quanto toglieresti, già scritto sulla barra prima di giocare */
  const anteprima = (m, solo = -1) => {
    B.ne.forEach(n => {
      if (n.vita <= 0) return;
      const tot = m.e.reduce((t, [o, x, v]) => t + (o === "da" || (o === "d" && (solo === n.i || (solo < 0 && G.vivi(B).length === 1))) ? G.colpo(x, B.io, n) * (v || 1) : 0), 0);
      if (!inCoda) barra(n.i, tot);
    });
  };
  const mira = a => {
    document.querySelectorAll(".gx-nm").forEach(e => e.classList.toggle("so", +e.dataset.a === a));
    if (!inCoda) B.ne.forEach(n => barra(n.i));
  };
  const usa = (u, a, da) => {
    if (ferma || !B || B.fine) return;
    const c = B.mano.find(c => c.u === u);
    if (!c) return;
    if (G.costo(B, c) > B.batt) {
      const b = q(".gx-ba");
      muovi(b, [{ transform: "none" }, { transform: "translateX(-6px)" }, { transform: "translateX(6px)" }, { transform: "none" }], { duration: 220 });
      return scegli(u);
    }
    const e = q(`.gx-mn [data-u="${u}"]`),
      p0 = da || centro(e),
      L = G.gioca(B, u, a);
    if (!L) return;
    navigator.vibrate && navigator.vibrate(8);
    SU.fai("carta", c.id.split("|")[0], (B.nota = (B.nota ?? -1) + 1));
    sel = 0;
    q(".gx-ar").classList.remove("mira");
    mira(-1);
    guida();
    e.dataset.u = 0;
    muovi(e, [{ opacity: 1 }, { opacity: 0, filter: "brightness(2.4)", scale: 0.5 }], { duration: 170, fill: "forwards" });
    setTimeout(() => e.remove(), 170);
    mano();
    B.ne.forEach(intento);
    racconta(L, p0, TINTA[c.id.split("|")[0]]);
  };
  /* mette in fila quello che è successo e lo anima */
  const racconta = (L, da, col) => {
    inCoda++;
    const b = B;
    coda = coda
      .then(() => b === B && anima(L, da, col))
      .catch(() => {}) // se un'animazione salta, allinea() rimette in pari la scena
      .then(() => {
        inCoda--;
        if (b === B && !inCoda && aperto) allinea();
      });
    return coda;
  };
  const anima = async (L, da, col) => {
    let volo = null;
    for (const x of L) {
      if (!aperto || !B) return;
      const e = el(x.a),
        c = e && corpo(x.a);
      if (x.t === "gioca") volo = { x };
      else if (x.t === "colpo") {
        if (x.a >= 0) {
          if (da && !x.sp) await lancia(da, centro(c, 0.45), col, volo && volo.f ? 130 : 210);
          if (volo) volo.f = 1;
          schizza(centro(c, 0.45), col || "#ff3f9d", x.n > 14 ? 34 : 18, x.n > 14 ? 1.35 : 1);
          SU.fai(x.n ? "colpo" : "parato", x.n);
          accende(col || "#ff3f9d", x.n > 11 ? 0.75 : 0.4);
          if (x.n > 11) forte();
          muovi(c, [{ transform: "none", filter: "brightness(2.2)" }, { transform: `translateX(${8 + Math.min(18, x.n)}px) scale(1.07,.92)`, filter: "brightness(1.3)", offset: 0.3 }, { transform: "none", filter: "none" }], { duration: 300 });
        } else {
          if (!x.sp) schizza(centro(c, 0.45), x.n ? "#050607" : "#9fd8ff", 16);
          muovi(c, [{ transform: "none", filter: "brightness(1.9)" }, { transform: "translateX(-14px) rotate(-3deg)", offset: 0.3 }, { transform: "none", filter: "none" }], { duration: 300 });
          SU.fai(x.n ? "subito" : "parato", x.n);
          if (x.n) accende("#050607", 0.5);
          if (x.n > 8) muovi(SC, [{ transform: "none" }, { transform: "translate(-7px,4px)" }, { transform: "translate(6px,-3px)" }, { transform: "none" }], { duration: 240 });
          if (x.n && navigator.vibrate) navigator.vibrate(25);
        }
        V[x.a].vita = Math.max(0, V[x.a].vita - x.n);
        V[x.a].s = Math.max(0, V[x.a].s - x.s);
        numero(c, x.n ? "-" + x.n : "Parato", (x.n ? (x.a < 0 ? "ma" : "da") : "pa") + (x.n > 11 ? " gro" : ""));
        barra(x.a);
        await dormi(x.sp ? 90 : 130);
      } else if (x.t === "cola") {
        SU.fai("colata");
        schizza(centro(c, 0.6), "#38b8ff", 14, 0.7);
        V[x.a].vita = Math.max(0, V[x.a].vita - x.n);
        numero(c, "-" + x.n, "co");
        barra(x.a);
        await dormi(240);
      } else if (x.t === "stato") {
        if (x.k === "s") {
          V[x.a].s += x.n;
          barra(x.a);
        }
        if (x.k === "r") {
          V[x.a].vita += x.n;
          barra(x.a);
        }
        const T = { s: "Scudo ", h: "Hype +", k: "Colata ", w: "Stonato, turni ", v: "Scoperto, turni ", r: "Vita +", b: "Battiti +", Ph: "Hype ogni turno +", Ps: "Scudo ogni turno +", Pp: "Carte ogni turno +", Pb: "Battiti ogni turno +", q: "Carta in meno", bm: "Battito in meno", z: "Silenzio nel mazzo" }[x.k];
        numero(c, "qz".includes(x.k) || x.k === "bm" ? T : T + x.n, "st s-" + x.k);
        muovi(c, x.a < 0 && "wvqzbm".includes(x.k) ? [{ transform: "none" }, { transform: "rotate(-4deg)" }, { transform: "rotate(3deg)" }, { transform: "none" }] : [{ transform: "none" }, { transform: "translateY(-9px) scale(1.04)" }, { transform: "none" }], { duration: 280 });
        SU.fai(x.k === "s" || x.k === "Ps" ? "scudo" : x.k === "k" ? "colata" : "wvqzbm".includes(x.k) ? "male" : "su");
        stati(x.a);
        await dormi(110);
      } else if (x.t === "mossa") {
        const s = q(".gx-in", e);
        muovi(s, [{ scale: 1 }, { scale: 1.45 }, { scale: 1, opacity: 0.2 }], { duration: 320 });
        if (x.o.a) {
          const d = (e.closest(".gx-ar").clientWidth || 300) * 0.16;
          muovi(c, [{ transform: "none" }, { transform: "translateX(14px) scale(.94,1.06)", offset: 0.35 }, { transform: `translateX(-${d}px) scale(1.12,.95)`, offset: 0.6 }, { transform: "none" }], { duration: 430 });
          await dormi(250);
        } else await dormi(170);
      } else if (x.t === "giu") {
        schizza(centro(c, 0.5), G.NEMICI[B.ne[x.a].t].col, 46, 1.5);
        SU.fai("giu");
        e.classList.add("giu");
        scrivi(q(".gx-in", e), "");
        navigator.vibrate && navigator.vibrate([15, 30, 30]);
        await dormi(260);
      } else if (x.t === "meta") {
        SU.fai("meta");
        e.classList.add("meta");
        dici("<b>Ora colpisce più forte.</b>");
        schizza(centro(c, 0.4), "#050607", 50, 1.7);
        await dormi(600);
      } else if (x.t === "turno" && x.n > 1) {
        B.nota = -1;
        SU.fai("pesca", B.mano.length);
        guida();
        mano();
        allinea();
      } else if (x.t === "fine") {
        await dormi(620);
        return fine(x.x);
      }
    }
    if (da && volo && !volo.f && volo.x.a < 0) schizza(da, col, 12, 0.8);
  };
  const passa = () => {
    if (ferma || !B || B.fine) return;
    ferma = true;
    scegli(0);
    q(".gx-pa").disabled = true;
    /* le ultime carte finiscono di volare, poi tocca a loro */
    coda.then(async () => {
      if (!B || B.fine) return;
      const b = B,
        M = q(".gx-mn"),
        L = G.passa(B);
      [...M.children].forEach((e, i) => {
        e.style.transitionDelay = i * 25 + "ms";
        e.style.setProperty("--x", M.clientWidth + "px");
        e.style.setProperty("--r", "25deg");
        e.style.opacity = 0;
        e.dataset.u = 0;
        setTimeout(() => e.remove(), 380);
      });
      await racconta(L);
      if (b !== B || B.fine) return;
      ferma = false;
      const p = q(".gx-pa");
      if (p) p.disabled = false;
    });
  };
  const fine = x => {
    const p = P(),
      b = B;
    if (!p || !b) return;
    if (x > 0 && p.tipo !== "boss") {
      p.pr = G.vinta(p, b, p.tipo, tutte);
      B = null;
      return premio();
    }
    S.g = (S.g || 0) + 1;
    if (x > 0) S.v = (S.v || 0) + 1;
    p.fase = "fine";
    p.ok = x > 0 ? 1 : 0;
    if (x > 0) biglietti(Date.now().toString(36));
    B = null;
    salva();
    finale();
  };

  /* ---------- premi, backstage, incontri ---------- */
  const premio = () => {
    const p = P(),
      O = p.pr;
    p.fase = "premio";
    if (O.gad && !O.preso) {
      G.metti(p, O.gad);
      O.preso = 1;
    }
    salva();
    const g = O.gad && G.GADGET[O.gad];
    scena(
      "premio",
      `<div class="gx-pr"><h2>${O.al >= 0 ? "Chi entra al suo posto?" : O.carte.length ? "Chi porti con te?" : "Un gadget per te"}</h2>${g ? `<div class="gx-ga2"><img src="${g.i}" alt=""><div><b>${g.n}</b><span>${g.d}</span></div></div>` : ""}${O.carte.length ? `<div class="gx-tre q${O.carte.length}">${O.carte.map((id, i) => conTesto(id, 0, `data-pr="${i}"`)).join("")}</div>${paroleDi(O.carte.map(id => [id, 0]))}` : ""}<div class="gx-bt">${O.carte.length ? `<button type="button" class="btn" data-prendi disabled>Prendila</button><button type="button" class="btn k" data-avanti>${O.al >= 0 ? "Tieni quella di prima" : "Nessuna, grazie"}</button>` : '<button type="button" class="btn" data-avanti>Avanti</button>'}</div></div>`
    );
    SU.fai("premio");
    schizza([innerWidth / 2, innerHeight * 0.3], "#21e27c", 26, 1.4);
    schizza([innerWidth / 2, innerHeight * 0.3], "#ffd023", 26, 1.4);
  };
  const backstage = () => {
    const p = P();
    p.fase = "backstage";
    salva();
    const n = Math.min(p.max - p.vita, Math.round(p.max * 0.35));
    scena(
      "backstage",
      `<div class="gx-pr"><h2>Backstage</h2><div class="gx-due">${figura(p.chi)}</div><div class="gx-op"><button type="button" data-bk="vita"${n ? "" : " disabled"}>${ico("r")}<b>Riprendi fiato</b><span>${n ? `Recuperi ${n} di vita` : "Hai già tutta la vita"}</span></button><button type="button" data-bk="su">${ico("h")}<b>Alza il volume</b><span>Una carta diventa più forte fino alla fine</span></button><button type="button" data-bk="cambia">${ico("p")}<b>Fai cambio</b><span>Dai la tua carta più debole e ne scegli una buona tra tre</span></button></div></div>`
    );
  };
  /* OGNI SCELTA È UN GUADAGNO CHIARO (Luca, 31 dic 2026, giocando col suo esperto: "Taglia una carta... non va bene come regola. Cambiala"). Niente carte buttate e basta: o diventa più forte, o al suo posto ne entra una migliore. Quello che costa è scritto */
  const scritta = ([id, su]) => G.testo(G.mossa(id, su));
  /* dopo che una carta è salita: com'era e com'è adesso */
  const salite = L => {
    P().fase = "mappa";
    SU.fai("premio");
    return new Promise(ok => {
      foglio(
        `<h2>${L.length > 1 ? "Più forti" : "Più forte"} fino alla fine</h2><div class="gx-sal">${L.map(c => `<div>${cartaH(c[0], 1, { tag: "div" })}<p><s>${scritta([c[0], 0])}</s><b>${scritta(c)}</b></p></div>`).join("")}</div><button type="button" class="btn" data-via>Avanti</button>`
      );
      foChiudi = ok;
      requestAnimationFrame(() => FO.querySelectorAll(".gx-sal > div > :first-child").forEach(e => schizza(centro(e), TINTA[L[0][0].split("|")[0]], 26, 1.2)));
    });
  };
  const daAlzare = c => !c[1] && c[0] !== G.SIL;
  const alza = async (p, quante, T) => {
    const L = [];
    for (let k = 0; k < Math.min(quante, Math.max(1, p.mazzo.filter(daAlzare).length)); k++) {
      const i = await scegliCarta(T[k], "su", c => daAlzare(c) && !L.includes(c));
      if (i < 0) return null;
      L.push(p.mazzo[i]);
    }
    L.forEach(c => (c[1] = 1));
    return L;
  };
  /* una carta esce solo se ne entra una tra tre, da 3 gocce in su. Si può ancora dire di no: il mazzo cambia quando si prende quella nuova */
  const cambia = async p => {
    const i = await scegliCarta("Quale dai in cambio?");
    if (i < 0) return "no";
    p.pr = { carte: G.offri(p, p, tutte, 3, false, 2), al: i };
    return "premio";
  };
  const grande = (p, x) => {
    p.pr = { carte: G.offri(p, p, tutte, 1, false, 3), ...x };
    return "premio";
  };
  const INCONTRI = {
    barattolo: {
      c: "skizzo",
      t: "Il barattolo",
      o: [
        ["h", "Pucciane due", "Due carte più forti fino alla fine. Ti costa 7 di vita", async p => {
          const L = await alza(p, 2, ["Quale ci pucci?", "E la seconda?"]);
          if (!L) return "no";
          p.vita = Math.max(1, p.vita - 7);
          await salite(L);
        }],
        ["r", "Tieniti il barattolo", "Recuperi 10 di vita e la tua vita massima sale di 3", p => {
          p.max += 3;
          p.vita = Math.min(p.max, p.vita + 10);
        }]
      ]
    },
    cavo: {
      c: "droppino",
      t: "Il cavo staccato",
      o: [
        ["b", "Attacca il cavo", "Prendi una carta da almeno 5 gocce. In cambio entra anche un Silenzio, che occupa la mano e non si gioca", p => grande(p, { sil: 1 })],
        ["p", "Lascialo staccato", "Scegli una carta in più tra tre", p => {
          p.pr = { carte: G.offri(p, p, tutte, 3) };
          return "premio";
        }]
      ]
    },
    porta: {
      c: "droppina",
      t: "La porta di servizio",
      o: [
        ["b", "Passa di lì", "Prendi un gadget, vale per tutta la salita. Ti costa 12 di vita", p => {
          p.vita = Math.max(1, p.vita - 12);
          p.pr = { gad: G.gadget(p), carte: [] };
          return "premio";
        }],
        ["r", "Fai le scale", "La tua vita massima sale di 5", p => {
          p.max += 5;
          p.vita += 5;
        }]
      ]
    },
    prove: {
      c: "droppina",
      t: "Il soundcheck",
      o: [
        ["h", "Accorda una carta", "Diventa più forte fino alla fine", async p => {
          const L = await alza(p, 1, ["Quale accordi?"]);
          if (!L) return "no";
          await salite(L);
        }],
        ["p", "Cambia strumento", "Dai la tua carta più debole e ne scegli una buona tra tre", cambia],
        ["b", "Chiama un big", "Entra una carta da almeno 5 gocce. Ti costa 8 di vita", p => {
          p.vita = Math.max(1, p.vita - 8);
          return grande(p);
        }]
      ]
    }
  };
  const incontro = () => {
    const p = P(),
      N = INCONTRI[p.inc] || INCONTRI.cavo;
    p.fase = "incontro";
    salva();
    scena("incontro", `<div class="gx-pr"><h2>${N.t}</h2><div class="gx-due">${figura(N.c)}</div><div class="gx-op">${N.o.map(([k, b, s], i) => `<button type="button" data-inc="${i}">${ico(k)}<b>${b}</b><span>${s}</span></button>`).join("")}</div></div>`);
  };
  /* LA CARTA VERA PER CHI BATTE IL SILENZIO (Luca, 31 dic 2026): ogni vittoria vale una carta dell'album, scelta tra quelle del mazzo che ha vinto.
     S.r = le vittorie ancora da premiare, S.rv = quante ne sono già state segnate. Le vittorie di prima del premio valgono lo stesso: se il mazzo non c'è più si sceglie tra tutte ("*") */
  const biglietti = ora => {
    const v = S.v || 0,
      p = P(),
      R = [...(S.r || [])];
    if ((S.rv || 0) >= v) return false;
    for (let n = Math.max(S.rv || 0, v - 6) + 1; n <= v; n++) {
      const gio = (p && p.gio) || {};
      R.push([
        (n === v && ora) || "v" + n,
        ...(n === v && p && p.fase === "fine" && p.ok ? [...new Set(p.mazzo.map(x => x[0]))].filter(id => !id.startsWith("sil")).sort((a, b) => (gio[b] || 0) - (gio[a] || 0)) : ["*"])
      ]);
    }
    S.r = R.slice(-6);
    S.rv = v;
    return true;
  };
  /* la prima vittoria con almeno una carta che non hai: [vittoria, carte] */
  const daPrendere = () => {
    for (const [w, ...L] of S.r || []) {
      const C = D.premi(L[0] === "*" ? tutte : L);
      if (C.some(c => !c.gia)) return [w, C];
    }
    return null;
  };
  const NCARTA = { gold: "Gold", trap: "Trap", punk: "Punk", lava: "Lava", cur: "base" };
  const vera2 = c => D.faccia(c.k + "|" + c.a);
  let vi = null, // [vittoria, carte]
    viS = null; // quella toccata, poi quella presa
  const scegliVera = () => {
    vi = daPrendere();
    viS = null;
    if (!vi) return titolo();
    scena(
      "vera",
      `<div class="gx-pr"><h2 class="gx-h3">Scegli la tua carta</h2><div class="gx-ve2">${vi[1]
        .map((c, i) => `<button type="button" data-vera="${i}" style="--t:${TINTA[c.k]}"${c.gia ? " disabled" : ""} aria-label="${esc(D.nome(c.k + "|" + c.a))}, carta ${NCARTA[c.k]}${c.gia ? ", ce l'hai già" : ""}">${vera2(c)}</button>`)
        .join("")}</div><div class="gx-bt"><button type="button" class="btn" data-verasi disabled>Prendila</button></div></div>`
    );
  };
  /* il Silenzio l'ha coperta di nero: tre colpi, tre note, e la vernice nera si spacca e cola via. Chi non tocca la vede aprirsi da sola */
  const strappa = () => {
    const c = viS,
      w = vi[0],
      t = TINTA[c.k],
      p = P(),
      TUTTI = ["#21e27c", "#ffd023", "#ff3f9d", "#38b8ff"];
    D.prendi(w, c);
    S = D.leggi();
    scena(
      "strappo",
      `<div class="gx-str" style="--t:${t}"><i class="gx-rag" aria-hidden="true"></i><button type="button" class="gx-cov" data-colpo aria-label="Libera la tua carta"><span class="gx-ca3">${vera2(c)}</span><canvas aria-hidden="true"></canvas></button><div class="gx-ami ch-${(p && p.chi) || chi}" aria-hidden="true">${figura((p && p.chi) || chi)}</div></div><div class="gx-bt" hidden>${
        D.ospite() ? '<button type="button" class="btn" data-entra>Entra e tienila per sempre</button>' : '<button type="button" class="btn" data-album>Mettila nell\'album</button>'
      }<button type="button" class="btn k" data-dopo>${daPrendere() ? "Scegli la prossima" : "Rigioca"}</button></div>`
    );
    const o = q(".gx-str"),
      cv = q("canvas", o),
      cov = q(".gx-cov", o),
      W = cv.clientWidth,
      H = cv.clientHeight,
      dp = Math.min(2, devicePixelRatio || 1),
      g = cv.getContext("2d"),
      ca = q(".gx-ca3", o),
      mx = (W - ca.offsetWidth) / 2,
      my = (H - ca.offsetHeight) / 2;
    let colpi = 0,
      idle = 0;
    /* i telefoni più vecchi non hanno gli angoli tondi */
    const tondo = (q, ...a) => (q.roundRect ? q.roundRect(...a) : q.rect(...a.slice(0, 4)));
    cv.width = W * dp;
    cv.height = H * dp;
    g.scale(dp, dp);
    /* il guscio nero: bordo gonfio, gocce che pendono, un riflesso lungo come sul Silenzio */
    const guscio = (dx, su) => {
      const s = new Path2D(),
        b = 7 - dx;
      tondo(s, mx - b, my - b, W - 2 * mx + 2 * b, H - 2 * my + 2 * b, 20 - dx);
      for (let i = 0; i < 9; i++) {
        const x = mx + ((i + 0.5) / 9) * (W - 2 * mx),
          l = [14, 27, 9, 20, 33, 12, 24, 8, 18][i],
          r = [7, 9, 5, 8, 10, 6, 8, 5, 7][i] - dx * 0.7;
        tondo(s, x - r, H - my - 14, 2 * r, l + 14 - dx, r);
      }
      g.fillStyle = su;
      g.fill(s);
      return s;
    };
    const filo = g.createLinearGradient(0, 0, W, H),
      nero = g.createLinearGradient(0, 0, W, H);
    /* il filo di luce sul bordo, verde e rosa come sul Silenzio; il nero ci si gonfia sopra a strati (la sfocatura del foglio da disegno su Safari non c'è) */
    [[0.04, "#f4f8fc"], [0.3, "#21e27c"], [0.52, "#8b97a5"], [0.74, "#ff3f9d"], [1, "#38b8ff"]].forEach(x => filo.addColorStop(...x));
    [[0, "#333a43"], [0.2, "#0d1014"], [0.5, "#050607"], [0.8, "#0a0c10"], [1, "#20252c"]].forEach(x => nero.addColorStop(...x));
    guscio(0, filo);
    g.globalAlpha = 0.34;
    for (let i = 1; i < 8; i++) guscio(i * 0.9, nero);
    g.globalAlpha = 1;
    const dentro = guscio(6.5, nero);
    g.save();
    g.clip(dentro);
    g.lineCap = "round";
    /* i riflessi lunghi, che si spengono alle due punte */
    [["255,255,255", 0.2, 13, 0.1, 0.62], ["255,255,255", 0.27, 4, 0.14, 0.4], [t.slice(1).match(/../g).map(x => parseInt(x, 16)).join(), 0.83, 15, 0.42, 0.9]].forEach(([k, x, l, su, giu]) => {
      const c = g.createLinearGradient(0, H * su, 0, H * giu);
      [[0, 0], [0.35, 1], [0.6, 0.8], [1, 0]].forEach(([p, v]) => c.addColorStop(p, `rgba(${k},${v})`));
      g.strokeStyle = c;
      for (let i = 6; i > 0; i--) {
        g.globalAlpha = 0.04 + 0.025 * (6 - i);
        g.lineWidth = (l * i) / 3;
        g.beginPath();
        g.moveTo(W * (x + 0.03), H * su);
        g.quadraticCurveTo(W * (x - 0.035), H * (su + giu) * 0.5, W * (x + 0.02), H * giu);
        g.stroke();
      }
    });
    g.globalAlpha = 1;
    g.restore();
    g.globalCompositeOperation = "destination-out";
    g.fillStyle = "#000";
    const buco = (x, y, f) => {
      const n = 13;
      g.beginPath();
      for (let i = 0; i <= n * 8; i++) {
        const a = (i / (n * 8)) * 6.2832,
          r = W * 0.17 * f * (1 + 0.16 * Math.sin(a * 5 + x) + 0.34 * Math.max(0, Math.sin(a * n + y)) ** 3);
        g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
      }
      g.fill();
      for (let i = 0; i < 9; i++) {
        const a = Math.random() * 6.2832,
          d = W * (0.24 + Math.random() * 0.2) * f;
        g.beginPath();
        g.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, 2 + Math.random() * 7, 0, 6.2832);
        g.fill();
      }
      /* dal buco cola giù */
      for (let i = 0; i < 4; i++) {
        const X = x + (i - 1.5) * W * 0.07,
          r = 3 + Math.random() * 5;
        g.beginPath();
        tondo(g, X - r, y, 2 * r, W * (0.2 + Math.random() * 0.3) * f, r);
        g.fill();
      }
    };
    const libera = async () => {
      /* il resto si scioglie dall'alto, a colate */
      const N = 26,
        V = Array.from({ length: N }, () => 0.75 + Math.random() * 0.6),
        T0 = performance.now();
      SU.fai("scudo");
      await new Promise(ok => {
        const giro = T => {
          if (!cv.isConnected) return ok();
          const f = (T - T0) / 620;
          V.forEach((v, i) => {
            const y = H * f * f * v * 1.5,
              x = (i / N) * W;
            g.fillRect(x - 1, 0, W / N + 2, y);
            g.beginPath();
            g.arc(x + W / N / 2, y, W / N, 0, 6.2832);
            g.fill();
          });
          f < 1.15 ? requestAnimationFrame(giro) : ok();
        };
        requestAnimationFrame(giro);
      });
      if (!o.isConnected) return;
      cv.remove();
      o.classList.add("lib");
      SU.fai("vinta");
      [t, t, ...TUTTI].forEach((k, i) => setTimeout(() => o.isConnected && schizza(centro(cov), k, i < 2 ? 46 : 24, i < 2 ? 2.2 : 1.7), i * 70));
      TUTTI.forEach((k, i) => setTimeout(() => o.isConnected && schizza([innerWidth * (0.12 + i * 0.25), innerHeight * 0.08], k, 22, 1.4), 700 + i * 170));
      await dormi(1150);
      const T = q(".gx-bt", SC);
      if (T && o.isConnected) {
        T.hidden = false;
        muovi(T, [{ opacity: 0, transform: "translateY(16px)" }, { opacity: 1, transform: "none" }], { duration: 320 });
      }
    };
    colpo = e => {
      if (colpi > 2 || !o.isConnected) return;
      clearTimeout(idle);
      const r = cv.getBoundingClientRect(),
        qui = e && e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom,
        x = qui ? ((e.clientX - r.left) / r.width) * W : W * [0.36, 0.64, 0.5][colpi],
        y = qui ? ((e.clientY - r.top) / r.height) * H : H * [0.34, 0.6, 0.45][colpi];
      colpi++;
      buco(x, y, 0.8 + colpi * 0.25);
      SU.fai("carta", c.k, colpi * 2);
      SU.fai("colpo", 4 + colpi * 3);
      schizza([r.left + (x / W) * r.width, r.top + (y / H) * r.height], colpi < 3 ? TUTTI[(colpi * 2) % 4] : t, 26 + colpi * 8, 1.3 + colpi * 0.2);
      schizza([r.left + (x / W) * r.width, r.top + (y / H) * r.height], "#0b0d11", 20, 1.3);
      muovi(cov, [{ transform: "none" }, { transform: `scale(${1 + colpi * 0.03}) rotate(${colpi % 2 ? -5 : 5}deg)` }, { transform: `scale(.98) rotate(${colpi % 2 ? 3 : -3}deg)` }, { transform: "none" }], { duration: 380 });
      navigator.vibrate && navigator.vibrate(12 + colpi * 10);
      if (colpi === 3) return void setTimeout(libera, 260);
      idle = setTimeout(colpo, 1700);
    };
    if (piano.matches) {
      colpi = 3;
      cv.remove();
      o.classList.add("lib");
      SU.fai("vinta");
      q(".gx-bt", SC).hidden = false;
      return;
    }
    idle = setTimeout(colpo, 2600);
  };
  let colpo = () => {};

  const finale = () => {
    const p = P(),
      pr = p.ok && daPrendere(),
      top = pr ? [] : Object.entries(p.gio || {})
        .filter(([id]) => !id.startsWith("sil"))
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([id]) => id);
    /* il finale lo raccontano le figure: il Silenzio trema e va giù, il tuo personaggio gli salta al posto e il palco si riaccende. Niente frasi (Luca, 31 dic 2026) */
    const boss = '<img class="gx-ub" src="gioco/silenzio.webp?v=2" alt="">';
    scena(
      "fine",
      `<div class="gx-pr ${p.ok ? "gx-vin" : "gx-per"}"><div class="gx-ult ch-${p.chi}" aria-hidden="true"><i></i>${boss}${figura(p.chi)}</div><h1>${(p.ok ? ["Il Silenzio", "è caduto"] : ["Ti hanno", "zittito"]).map(t => `<span>${t}</span>`).join(" ")}</h1>${p.ok ? "" : `<b class="gx-fin">${p.boss ? "Finale" : "Piano " + p.f + " di " + G.PIANI}</b>`}${top.length ? `<h2>I tuoi più suonati</h2><div class="gx-tre q${top.length}">${top.map(id => `<div>${cartaH(id, 0, { tag: "div" })}<button type="button" class="btn k" data-ascolta="${esc(id)}">Ascolta</button></div>`).join("")}</div>` : ""}<div class="gx-bt">${pr ? '<button type="button" class="btn" data-scegli>Scegli la tua carta</button>' : ""}<button type="button" class="btn${pr ? " k" : ""}" data-ancora>${p.ok ? "Rigioca" : "Riprova"}</button></div></div>`
    );
    pieno();
    SU.fai(p.ok ? "vinta" : "persa");
    if (!p.ok || piano.matches) return;
    const C = ["#21e27c", "#ffd023", "#ff3f9d", "#38b8ff"];
    setTimeout(() => {
      const u = aperto && q(".gx-vin .gx-ult");
      if (u) C.forEach((c, i) => schizza([u.getBoundingClientRect().left + u.clientWidth * (0.2 + i * 0.2), centro(u)[1] + u.clientHeight * 0.3], c, 34, 1.9));
    }, 1050);
    C.forEach((c, i) => setTimeout(() => aperto && q(".gx-vin") && schizza([innerWidth * (0.14 + i * 0.24), innerHeight * 0.1], c, 22, 1.4), 1500 + i * 190));
  };
  /* i titoli grandi: ogni riga riempie la stessa larghezza, misurata, su qualunque schermo */
  const pieno = () => {
    const h = q("#gio h1:not(.gx-sg)") || q("h1:not(.gx-sg)", SC);
    if (!h) return;
    const L = Math.min(h.parentNode.clientWidth - 72, innerHeight * 0.42, 430);
    h.querySelectorAll("span").forEach(e => {
      e.style.fontSize = "100px";
      e.style.fontSize = Math.min(120, (100 * L) / e.offsetWidth) + "px";
    });
  };
  document.fonts && document.fonts.ready.then(() => pieno());
  addEventListener("resize", () => aperto && pieno());

  /* ---------- tocchi ---------- */
  B0.addEventListener("click", async e => {
    const b = e.target.closest("button,[data-a],[data-via]");
    if (!b) return void (B0.dataset.s === "lotta" && e.target.closest(".gx-ar") && !ferma && toccaArena());
    const d = b.dataset,
      p = P();
    if ("voce" in d) {
      S.zi = S.zi ? 0 : 1;
      S.zi ? SU.zitti() : SU.fai("su");
      salva();
      const v = q(".gx-sv", FO);
      if (v) v.textContent = S.zi ? "Accendi i suoni" : "Spegni i suoni";
      return alto();
    }
    if (!d.a && !("passa" in d)) SU.fai("tocco");
    if ("via" in d) return viaFoglio();
    if (d.gad) return foglio(`<div class="gx-ga2"><img src="${G.GADGET[d.gad].i}" alt=""><div><b>${G.GADGET[d.gad].n}</b><span>${G.GADGET[d.gad].d}</span></div></div><button type="button" class="btn k" data-via>Chiudi</button>`, "pic");
    if ("mazzo" in d) return vediMazzo();
    if ("come" in d) return come();
    if (d.chi) {
      chi = d.chi;
      SC.querySelectorAll("[data-chi]").forEach(x => x.setAttribute("aria-pressed", x === b));
      q(".gx-de").textContent = G.CHI[chi].d;
      return muovi(q(".gx-fi", b), [{ transform: "none" }, { transform: "translateY(-12px) scale(1.06,.96)" }, { transform: "none" }], { duration: 320 });
    }
    if (d.porta) {
      porta = porta === d.porta ? "" : d.porta;
      SC.querySelectorAll("[data-porta]").forEach(x => x.classList.toggle("sel", x.dataset.porta === porta));
      return void (q("[data-pde]").textContent = porta ? D.nome(porta) + ". " + G.testo(G.mossa(porta)) : "Entra nel mazzo insieme alle altre dieci.");
    }
    if ("comincia" in d) {
      S.p = G.nuova(chi, tutte, (Math.random() * 2 ** 31) | 0, porta);
      porta = "";
      mie = [];
      return mappa();
    }
    if ("riprendi" in d) return riprendi();
    if ("abbandona" in d) {
      if (!d.certo) {
        d.certo = 1;
        return void (b.textContent = "Sicuro? Perdi questa salita");
      }
      S.p = null;
      salva();
      return titolo();
    }
    if (d.n) return entra(d.n);
    if ("passa" in d) return passa();
    if (d.pr) {
      const c = q(`.gx-c[data-pr="${d.pr}"]`);
      if (c.classList.contains("sel")) return prendi();
      SC.querySelectorAll(".gx-c[data-pr]").forEach(x => x.classList.toggle("sel", x === c));
      return void (q("[data-prendi]").disabled = false);
    }
    if ("prendi" in d) return prendi();
    if ("avanti" in d) return mappa();
    if (d.bk) {
      if (d.bk === "vita") p.vita = Math.min(p.max, p.vita + Math.round(p.max * 0.35));
      else if (d.bk === "su") {
        const L = await alza(p, 1, ["Quale alzi?"]);
        if (!L) return;
        await salite(L);
      } else return (await cambia(p)) === "premio" ? premio() : undefined;
      return mappa();
    }
    if (d.inc) {
      const r = await INCONTRI[p.inc].o[+d.inc][3](p);
      if (r === "no") return;
      return r === "premio" ? premio() : mappa();
    }
    if (d.ascolta) return D.ascolta(d.ascolta);
    if ("scegli" in d) return scegliVera();
    if (d.vera) {
      viS = vi[1][+d.vera];
      SC.querySelectorAll("[data-vera]").forEach(x => x.classList.toggle("sel", x === b));
      return void (q("[data-verasi]").disabled = false);
    }
    if ("verasi" in d) return viS && strappa();
    if ("colpo" in d) return colpo(e);
    if ("entra" in d) return D.entra();
    if ("album" in d) return D.album(viS, q(".gx-ca3").getBoundingClientRect());
    if ("dopo" in d) {
      if (daPrendere()) return scegliVera();
      if (S.p && S.p.fase === "fine") S.p = null;
      salva();
      return titolo();
    }
    if ("ancora" in d) {
      S.p = null;
      salva();
      return titolo();
    }
    /* i segni sotto alla vita si leggono toccandoli */
    const st = d.a !== undefined && B && !sel && e.target.closest(".gx-st [data-k]");
    if (st) return leggi(st.dataset.k);
    if (d.a !== undefined && B && !ferma) toccaArena(+d.a);
  });
  const prendi = () => {
    const x = q("[data-pr].sel"),
      p = P();
    if (!x || p.fase !== "premio") return;
    const nuova = [p.pr.carte[+x.dataset.pr], 0];
    p.pr.al >= 0 ? p.mazzo.splice(p.pr.al, 1, nuova) : p.mazzo.push(nuova);
    if (p.pr.sil) p.mazzo.push([G.SIL, 0]);
    p.fase = "mappa";
    schizza(centro(x), TINTA[p.pr.carte[+x.dataset.pr].split("|")[0]], 30, 1.2);
    muovi(x, [{ transform: "none" }, { transform: "translateY(-30px) scale(1.06)" }, { transform: "translateY(-70vh) scale(.3)", opacity: 0 }], { duration: 420, fill: "forwards" });
    setTimeout(mappa, piano.matches ? 0 : 380);
  };
  const leggi = k => {
    if (k === "sp") return dici("<b>Punge.</b> Chi lo colpisce perde vita.");
    const [n, t] = G.PAROLE[k[0] === "P" ? k[1] : k];
    dici(`<b>${n}${k[0] === "P" ? " a ogni turno" : ""}.</b> ${t}`);
  };
  const toccaArena = a => {
    const c = B.mano.find(c => c.u === sel);
    if (c) {
      const m = G.mossa(c.id, c.su);
      if (m.k !== "sil" && (!m.mira || a >= 0 || G.vivi(B).length === 1)) return usa(sel, a >= 0 ? a : G.vivi(B)[0].i);
      return;
    }
    if (a >= 0 && B.ne[a].vita > 0) dici(spiega(B.ne[a]));
    else if (a === -1) dici(`<b>${G.CHI[P().chi].n}.</b> ${G.CHI[P().chi].d}`);
  };
  /* il dito sulla carta: toccata si sceglie, trascinata si gioca */
  let dito = null;
  B0.addEventListener("pointerdown", e => {
    const c = e.target.closest(".gx-mn .gx-c");
    if (!c || ferma || !B || e.button || !+c.dataset.u) return;
    dito = { c, u: +c.dataset.u, x: e.clientX, y: e.clientY, i: e.pointerId, era: sel === +c.dataset.u, r: c.getBoundingClientRect() };
    SU.fai("tocco");
    if (!dito.era) scegli(dito.u);
    try {
      c.setPointerCapture(e.pointerId);
    } catch (_) {}
  });
  const sotto = (x, y) => {
    /* il nemico sotto al dito; se non ce n'è uno, il più vicino purché il dito stia sul palco */
    const V2 = G.vivi(B).map(n => [n.i, el(n.i).getBoundingClientRect()]);
    return (V2.find(([, r]) => x > r.left && x < r.right && y > r.top - 20 && y < r.bottom + 20) || V2.sort((a, b) => Math.abs(a[1].left + a[1].width / 2 - x) - Math.abs(b[1].left + b[1].width / 2 - x))[0] || [-1])[0];
  };
  B0.addEventListener("pointermove", e => {
    if (!dito || e.pointerId !== dito.i || !B) return;
    const dx = e.clientX - dito.x,
      dy = e.clientY - dito.y;
    if (!dito.t) {
      if (Math.hypot(dx, dy) < 9) return;
      dito.t = 1;
      dito.c.classList.add("tr");
    }
    dito.c.style.setProperty("--dx", dx + "px");
    dito.c.style.setProperty("--dy", dy + "px");
    const su = e.clientY < q(".gx-mn").getBoundingClientRect().top - 6,
      c = B.mano.find(c => c.u === dito.u),
      m = c && G.mossa(c.id, c.su);
    dito.c.classList.toggle("su", su);
    if (!m || G.costo(B, c) > B.batt) return;
    const a = su && m.mira ? sotto(e.clientX, e.clientY) : -1;
    if (a !== dito.a) {
      dito.a = a;
      mira(a);
      if (su) anteprima(m, a);
    }
  });
  const lascia = e => {
    if (!dito || e.pointerId !== dito.i) return;
    const d = dito;
    dito = null;
    d.c.classList.remove("tr", "su");
    d.c.style.removeProperty("--dx");
    d.c.style.removeProperty("--dy");
    if (!B || ferma) return;
    const c = B.mano.find(c => c.u === d.u);
    if (!c) return;
    const m = G.mossa(c.id, c.su);
    if (d.t) {
      mira(-1);
      if (e.type === "pointerup" && m.k !== "sil" && e.clientY < q(".gx-mn").getBoundingClientRect().top - 6) return usa(d.u, m.mira ? sotto(e.clientX, e.clientY) : -1, [e.clientX, e.clientY]);
      return scegli(0);
    }
    /* secondo tocco sulla stessa: parte da sola se non c'è da scegliere chi */
    if (e.type === "pointerup" && d.era) {
      if (m.k !== "sil" && (!m.mira || G.vivi(B).length === 1)) return usa(d.u, G.vivi(B)[0].i);
      scegli(0);
    }
  };
  B0.addEventListener("pointerup", lascia);
  B0.addEventListener("pointercancel", lascia);
  B0.addEventListener("dragstart", e => e.preventDefault());
  B0.addEventListener("contextmenu", e => e.target.closest(".gx-c") && e.preventDefault());
  addEventListener("keydown", e => {
    if (!aperto || e.target.matches("input,textarea")) return;
    if (e.key === "Escape") return !FO.hidden ? viaFoglio() : sel ? scegli(0) : void (location.hash = "#home");
    if (!B || ferma || !FO.hidden) return;
    const c = e.target.closest(".gx-mn .gx-c"),
      n = e.target.closest(".gx-nm");
    if (/^[1-9]$/.test(e.key) && B.mano[e.key - 1]) return scegli(B.mano[e.key - 1].u);
    if (e.key === "e") return passa();
    if (e.key !== "Enter" && e.key !== " ") return;
    if (c || n) e.preventDefault();
    if (n) toccaArena(+n.dataset.a);
    else if (c) {
      const u = +c.dataset.u,
        x = B.mano.find(x => x.u === u),
        m = x && G.mossa(x.id, x.su);
      if (u === sel && m && m.k !== "sil" && (!m.mira || G.vivi(B).length === 1)) usa(u, G.vivi(B)[0].i);
      else scegli(u);
    }
  });
  addEventListener("resize", () => aperto && B && !dito && mano());

  const riprendi = () => {
    const p = P();
    ({ lotta: () => combatti(p.tipo), premio, backstage, incontro, fine: finale })[p.fase] ? { lotta: () => combatti(p.tipo), premio, backstage, incontro, fine: finale }[p.fase]() : mappa();
  };
  /* le immagini della prima battaglia arrivano mentre si sceglie con chi salire */
  const scalda = () => ["scena-palco" + (innerWidth >= innerHeight ? "-l" : ""), ...Object.keys(G.NEMICI)].forEach(n => (new Image().src = `gioco/${n}.webp?v=${n.startsWith("scena") ? 1 : 2}`));
  window.DRPGV = {
    apri: async () => {
      aperto = true;
      B0.hidden = false;
      misura();
      B0.dataset.s = "attesa";
      SC.innerHTML = '<p class="gx-de gx-att">Carico il gioco</p>';
      alto();
      tutte = await D.carte();
      if (!aperto) return;
      S = D.leggi();
      /* una partita di un'altra versione delle regole non si riprende */
      if (S.p && S.p.v !== 1) S.p = null;
      if (S.p) G.cambia(S.p, tutte, D.fuori);
      if (biglietti()) salva();
      titolo();
      scalda();
    },
    chiudi: () => {
      aperto = false;
      B = null;
      SU.zitti();
      viaFoglio();
      B0.hidden = true;
      SC.innerHTML = "";
    },
  };
  /* le prove girano sul computer di chi sviluppa: online questo non c'è */
  if (location.hostname === "localhost") Object.assign(window.DRPGV, { stato: () => ({ S, B }), SU, finale: () => ((S = D.leggi()), finale()) });
})();
