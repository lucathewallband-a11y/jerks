/* LA VERNICE DI DROP THE SILENCE: schizzi, getti, mira, nemici che si sciolgono, sipario, macchie sul palco.
   Sta tutta sulla scheda grafica. Primo passaggio: ogni goccia è un punto sfumato su una lastra piccola e nascosta. Secondo: il bordo si taglia, se ne ricavano rilievo e luce, e dove due gocce si toccano si fondono come vernice vera. Il telefono calcola solo dove stanno le gocce; il secondo passaggio lavora solo sul rettangolo dove ce n'è.
   Si regola da sola: se i fotogrammi arrivano tardi scende di nitidezza e fa meno gocce.
   Senza scheda grafica restano le gocce disegnate a mano (palla).
   DRPVE(tela, raf, piano) ; piano.matches = l'utente vuole meno movimento */
window.DRPVE = (VE, raf, piano) => {
  "use strict";
  const gl = VE.getContext("webgl", { premultipliedAlpha: true, antialias: false, alpha: true, depth: false, stencil: false, powerPreference: "high-performance" }),
    X = gl ? null : VE.getContext("2d"),
    RID = 0.8, // la lastra nascosta rispetto allo schermo
    MAX = 1100, // gocce per fotogramma
    dati = new Float32Array(MAX * 8),
    R = Math.random,
    COL = {},
    rgb = c => COL[c] || (COL[c] = c.slice(1).match(/../g).map(x => parseInt(x, 16) / 255));
  let W = 0,
    H = 0,
    k = 1, // pixel della tela per punto
    lw = 1,
    lh = 1,
    n = 0,
    bx = [0, 0, 0, 0],
    P1,
    P2,
    P3,
    u1,
    u2,
    u3,
    buf,
    tri,
    tex,
    fb,
    pmax = 64,
    q = 1, // qualità: 1, 0.75, 0.55
    gocce = [],
    fune = null,
    velo = null,
    gira = 0,
    prima = 0,
    fermo = 0,
    lento = null,
    lenti = 0,
    conta = 0,
    attivo = false,
    suolo = 0,
    posa = null; // chi riceve le gocce cadute a terra
  const FV = "attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}";
  const prog = (v, f, nomi) => {
    const p = gl.createProgram();
    [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(([t, c]) => {
      const h = gl.createShader(t);
      gl.shaderSource(h, c);
      gl.compileShader(h);
      if (!gl.getShaderParameter(h, gl.COMPILE_STATUS) && !gl.isContextLost()) console.warn("gioco vernice", gl.getShaderInfoLog(h));
      gl.attachShader(p, h);
    });
    gl.bindAttribLocation(p, 0, "a");
    gl.bindAttribLocation(p, 1, "b");
    gl.linkProgram(p);
    return [p, Object.fromEntries(nomi.map(x => [x, gl.getUniformLocation(p, x)]))];
  };
  const prepara = () => {
    if (!gl || P1 || gl.isContextLost()) return;
    /* a = x, y, raggio, angolo ; b = allungata, colore */
    [P1, u1] = prog(
      "attribute vec4 a,b;uniform vec3 s;varying vec3 c;varying vec3 r;void main(){c=b.yzw;r=vec3(cos(a.w),sin(a.w),b.x);gl_Position=vec4(a.x/s.x*2.-1.,1.-a.y/s.y*2.,0.,1.);gl_PointSize=a.z*3.5*b.x*s.z;}",
      "precision mediump float;varying vec3 c;varying vec3 r;void main(){vec2 p=(gl_PointCoord*2.-1.)*r.z;p=vec2(p.x*r.x+p.y*r.y,p.y*r.x-p.x*r.y);p=vec2(p.x/r.z,p.y*r.z);float d=1.-dot(p,p);if(d<=0.)discard;float a=d*sqrt(d);gl_FragColor=vec4(c*a,a);}",
      ["s"]
    );
    [P2, u2] = prog(
      FV,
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
}`,
      ["t", "p"]
    );
    /* il sipario: una colata che sale, copre tutto e se ne va in alto gocciolando */
    [P3, u3] = prog(
      FV,
      `precision highp float;varying vec2 v;uniform vec3 c,d;uniform float t,g;
float o(float x,float s){return sin(x*3.1+s)*.5+sin(x*7.3-s*1.7)*.28+sin(x*15.1+s*2.3)*.14;}
void main(){
  float x=v.x*g,su=t*1.5-.16+o(x,1.)*.11,z=max(0.,sin(x*13.+2.));
  float giu=(t-1.)*1.7-.3-.22*z*z*z*(1.-.4*sin(x*5.))-.05*o(x,4.);
  float a=smoothstep(-.012,.02,su-v.y)*smoothstep(-.012,.02,v.y-giu);
  a*=.87+.06*sin(v.y*9.+x*4.+t*5.)+.05*sin(x*9.-v.y*14.-t*7.);
  vec3 k=mix(c,d,smoothstep(.0,.03,v.y-su+.1+.05*o(x,7.)));
  gl_FragColor=vec4(k*a,a);
}`,
      ["c", "d", "t", "g"]
    );
    buf = gl.createBuffer();
    tri = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, tri);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, dati.byteLength, gl.DYNAMIC_DRAW);
    tex = gl.createTexture();
    fb = gl.createFramebuffer();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.enableVertexAttribArray(0);
    pmax = gl.getParameter(gl.ALIASED_POINT_SIZE_RANGE)[1];
  };
  const misura = () => {
    W = innerWidth;
    H = innerHeight;
    k = Math.min(X ? 2 : 1.6, devicePixelRatio || 1) * q;
    VE.width = Math.round(W * k);
    VE.height = Math.round(H * k);
    if (!gl) return;
    prepara();
    if (!P1) return;
    lw = Math.round(W * RID);
    lh = Math.round(H * RID);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, lw, lh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  };
  /* su iPhone, tornando da un'altra app, la scheda grafica può aver buttato tutto: si rifà */
  VE.addEventListener("webglcontextlost", e => (e.preventDefault(), (P1 = null), (gocce = [])));
  VE.addEventListener("webglcontextrestored", () => attivo && misura());

  /* ---------- una goccia ---------- */
  const palla = (x, y, r, c, a = 0, st = 1) => {
    if (!(r > 0.3)) return;
    if (X) {
      const col = typeof c === "string" ? c : `rgb(${c.map(v => Math.round(v * 255))})`;
      X.save();
      X.translate(x, y);
      X.rotate(a);
      X.scale(st, 1 / st);
      X.fillStyle = col;
      X.beginPath();
      X.arc(0, 0, r, 0, 7);
      X.fill();
      if (r > 2.4) {
        X.fillStyle = "rgba(255,255,255,.7)";
        X.beginPath();
        X.ellipse(-r * 0.34, -r * 0.4, r * 0.27, r * 0.15, -0.7, 0, 7);
        X.fill();
      }
      return X.restore();
    }
    if (n >= MAX) return;
    const C = typeof c === "string" ? rgb(c) : c,
      e = r * 1.75 * st + 3,
      i = n++ * 8;
    if (r * 3.5 * st * RID > pmax) r = pmax / (3.5 * st * RID);
    dati[i] = x;
    dati[i + 1] = y;
    dati[i + 2] = r;
    dati[i + 3] = a;
    dati[i + 4] = st;
    dati[i + 5] = C[0];
    dati[i + 6] = C[1];
    dati[i + 7] = C[2];
    if (x - e < bx[0]) bx[0] = x - e;
    if (y - e < bx[1]) bx[1] = y - e;
    if (x + e > bx[2]) bx[2] = x + e;
    if (y + e > bx[3]) bx[3] = y + e;
  };
  const inizia = () => {
    n = 0;
    bx = [1e4, 1e4, -1e4, -1e4];
    if (X) {
      X.setTransform(1, 0, 0, 1, 0, 0);
      X.clearRect(0, 0, VE.width, VE.height);
      X.setTransform(k, 0, 0, k, 0, 0);
    }
  };
  const tre = () => {
    gl.bindBuffer(gl.ARRAY_BUFFER, tri);
    gl.disableVertexAttribArray(1);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const stendi = () => {
    if (X || !P1) return;
    gl.disable(gl.SCISSOR_TEST);
    if (!n && !velo) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.clearColor(0, 0, 0, 0);
      return gl.clear(gl.COLOR_BUFFER_BIT);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.viewport(0, 0, lw, lh);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND);
    if (n) {
      gl.useProgram(P1);
      gl.uniform3f(u1.s, W, H, RID);
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, dati.subarray(0, n * 8));
      gl.enableVertexAttribArray(1);
      gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 32, 0);
      gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 32, 16);
      gl.drawArrays(gl.POINTS, 0, n);
    }
    if (velo) {
      gl.useProgram(P3);
      gl.uniform3fv(u3.c, rgb(velo.c));
      gl.uniform3fv(u3.d, rgb(velo.d));
      gl.uniform1f(u3.t, velo.t);
      gl.uniform1f(u3.g, Math.min(2.4, W / 420));
      tre();
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, VE.width, VE.height);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.disable(gl.BLEND);
    if (!velo) {
      const x = Math.max(0, bx[0] * k) | 0,
        y = Math.max(0, (H - bx[3]) * k) | 0,
        w = Math.min(VE.width, bx[2] * k) - x,
        h = Math.min(VE.height, (H - bx[1]) * k) - y;
      if (w <= 0 || h <= 0) return;
      gl.enable(gl.SCISSOR_TEST);
      gl.scissor(x, y, Math.ceil(w), Math.ceil(h));
    }
    gl.useProgram(P2);
    gl.uniform2f(u2.p, 1.6 / lw, 1.6 / lh);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    tre();
  };

  /* ---------- il tempo ---------- */
  const punta = (g, u) => {
    /* la curva del getto */
    const e = u * u * (3 - 2 * u);
    return [g.x + (g.X - g.x) * e, g.y + (g.Y - g.y) * e - Math.sin(u * Math.PI) * g.su];
  };
  const passo = (g, dt, t) => {
    if (g.t0) {
      /* un getto: una lingua di vernice intera, testa grossa e coda sottile */
      const u = (t - g.t0) / g.ms,
        N = 11;
      for (let i = 0; i < N; i++) {
        const v = u - i * 0.042;
        if (v < 0 || v > 1) continue;
        const [x, y] = punta(g, v),
          o = Math.sin(i * 1.7 + t / 40) * i * 0.35;
        palla(x + o, y - o * 0.6, g.r * (1 - i / (N + 2)) ** 1.3 * (i ? 1 : 1.12), g.c);
      }
      if (u < 1 && gocce.length < 420 && R() < 0.8 * q) {
        const [x, y] = punta(g, Math.max(0, u));
        nuove.push({ x, y, vx: (R() - 0.5) * 130, vy: -40 + R() * 90, r: g.r * (0.12 + R() * 0.2), l: 0.5, c: g.c });
      }
      return u < 1.42;
    }
    if (g.an) {
      /* l'anello del colpo: una corona di vernice che si apre */
      g.l -= dt;
      const u = 1 - g.l / g.L,
        d = g.d * (1 - (1 - u) ** 3),
        N = g.n;
      for (let i = 0; i < N; i++) {
        const a = (i / N) * 6.2832 + g.an;
        palla(g.x + Math.cos(a) * d, g.y + Math.sin(a) * d * g.f, g.r * (1 - u) * (0.7 + 0.5 * Math.sin(i * 2.4 + g.an) ** 2), g.c, Math.atan2(Math.sin(a) * g.f, Math.cos(a)) + 1.571, 1.5);
      }
      return g.l > 0;
    }
    if (g.at > 0) {
      /* il corpo di chi si scioglie: resta su un attimo, poi cede */
      g.at -= dt;
      palla(g.x + Math.sin(t / 26 + g.y) * 1.6, g.y, g.r, g.c);
      return true;
    }
    if (g.sta) {
      /* rimasta attaccata: scivola giù piano e si assottiglia */
      g.l -= dt;
      g.y += g.vy * dt;
      g.vy += 60 * dt;
      const z = Math.min(1, g.l * 2.2);
      palla(g.x, g.y, g.r * z, g.c);
      palla(g.x, g.y - g.r * 0.9 - (g.y - g.y0) * 0.45, g.r * 0.62 * z, g.c);
      return g.l > 0;
    }
    g.vy += (g.g || 1150) * dt;
    g.x += g.vx * dt;
    g.y += g.vy * dt;
    g.r *= 1 - (g.g ? 0.5 : 1.15) * dt;
    g.l -= dt;
    /* arrivata a terra: sul palco resta la macchia */
    if (suolo && g.vy > 0 && g.y > suolo + g.r * 1.2 + (g.p || 0)) {
      if (posa && g.r > 3 && cadute.length < 24) cadute.push([g.x, g.y, g.r * 3.1, g.c]);
      return false;
    }
    palla(g.x, g.y, g.r, g.c, Math.atan2(g.vy, g.vx), 1 + Math.min(0.8, Math.hypot(g.vx, g.vy) / 1100));
    return g.l > 0 && g.r > 0.6;
  };
  let nuove = [],
    cadute = [];
  const asciuga = () => {
    if (posa) cadute.forEach(x => posa(...x));
    cadute = [];
  };
  const giro = t => {
    gira = 0;
    asciuga();
    const vero = t - prima;
    let dt = Math.min(0.034, vero / 1000 || 0.016);
    prima = t;
    /* la qualità segue il telefono, mai il contrario */
    if (vero < 200) {
      conta++;
      lenti += vero > 23;
      if (conta > 40) {
        if (lenti > 22 && q > 0.56) {
          q = q > 0.9 ? 0.75 : 0.55;
          document.getElementById("gio")?.classList.add("lento"); // le gocce sotto alle carte stanno ferme
          misura();
        }
        conta = lenti = 0;
      }
    }
    if (t < fermo) dt = 0;
    else if (lento) {
      if (t > lento.a) lento = null;
      else dt *= lento.v;
    }
    inizia();
    if (fune) tira(t);
    nuove = [];
    let j = 0;
    for (const g of gocce) if (passo(g, dt, t)) gocce[j++] = g;
    gocce.length = j;
    nuove.length && gocce.push(...nuove);
    if (velo) {
      const v = velo,
        u = Math.min(1, (t - v.t0) / v.ms);
      v.t = v.giu ? 1 + u * u * (1.5 - 0.5 * u) : u * (2 - u);
      if (u >= 1) {
        if (v.giu) velo = null;
        else if (!v.fatto) {
          v.fatto = 1;
          v.f();
        }
      }
    }
    stendi();
    VE.classList.toggle("velo", !!velo);
    if ((gocce.length || fune || velo) && attivo) gira = raf(giro);
    else asciuga();
  };
  const parti = () => {
    if (gira || !attivo) return;
    prima = performance.now();
    conta = lenti = 0;
    gira = raf(giro);
  };
  const spruzza = g => gocce.length < 900 && gocce.push(g);

  /* ---------- quello che sa fare ---------- */
  const schizza = ([x, y], c, m = 16, f = 1, pulito = 0) => {
    if (piano.matches) return;
    m = Math.ceil(m * (0.45 + 0.55 * q));
    for (let i = 0; i < m; i++) {
      const a = R() * 6.283,
        v = (120 + R() * 380) * f;
      spruzza({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 170 * f, r: (2.5 + R() ** 2 * 11) * (0.7 + f * 0.3), l: 0.55 + R() * 0.6, c, p: R() * 16 });
    }
    for (let i = 0; i < (pulito ? 0 : m / 4); i++) {
      const Y = y + (R() - 0.6) * 74 * f;
      spruzza({ sta: 1, x: x + (R() - 0.5) * 92 * f, y: Y, y0: Y, vy: 10 + R() * 40, r: (4 + R() * 7) * f, l: 0.4 + R() * 0.5, c });
    }
    parti();
  };
  const lancia = (da, a, c, ms = 230, r = 20, su = 54) => {
    if (piano.matches) return Promise.resolve();
    gocce.push({ t0: performance.now(), ms, x: da[0], y: da[1], X: a[0], Y: a[1], su, r, c });
    parti();
    return new Promise(f => setTimeout(f, ms));
  };
  /* gocce appese in fila, così vicine che sono una corda: cede, si spezza e cola (Trap Ten) */
  const corda = ([x, y], [X2, Y2], c, r = 7) => {
    if (piano.matches) return;
    const m = Math.max(2, Math.ceil(Math.hypot(X2 - x, Y2 - y) / (r * 1.15)));
    for (let i = 0; i <= m; i++) {
      const u = i / m,
        Y = y + (Y2 - y) * u + Math.sin(u * 3.1416) * r * 0.5,
        giu = R() < 0.3;
      spruzza({ sta: 1, x: x + (X2 - x) * u, y: Y, y0: Y, vy: giu ? 46 + R() * 60 : 4 + R() * 9, r: r * (giu ? 0.95 : 0.62 + R() * 0.3), l: giu ? 0.62 + R() * 0.24 : 0.3 + R() * 0.3, c });
    }
    parti();
  };
  const onda = ([x, y], c, d = 110, r = 9, f = 0.8) => {
    if (piano.matches) return;
    spruzza({ an: R() * 6, x, y, d, r, c, f, l: 0.42, L: 0.42, n: Math.min(34, Math.round(d / 4)) });
    parti();
  };
  /* un'immagine diventa vernice dei suoi stessi colori e cola a terra */
  const provino = document.createElement("canvas"),
    px = provino.getContext("2d", { willReadFrequently: true });
  const sciogli = (im, r, c) => {
    if (piano.matches || !im || !im.naturalWidth) return false;
    const N = q > 0.7 ? 15 : 11,
      w = r.width >= r.height ? N : Math.max(4, Math.round((N * r.width) / r.height)),
      h = Math.max(4, Math.round((w * r.height) / r.width)),
      z = r.width / w;
    provino.width = w;
    provino.height = h;
    let D;
    try {
      px.drawImage(im, 0, 0, w, h);
      D = px.getImageData(0, 0, w, h).data;
    } catch (_) {
      return false;
    }
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4;
        if (D[i + 3] < 110) continue;
        const C = [D[i] / 255, D[i + 1] / 255, D[i + 2] / 255],
          s = (x + 0.5) / w - 0.5;
        spruzza({ at: 0.03 + (y / h) * 0.12 + R() * 0.07, x: r.left + (x + 0.5 + (R() - 0.5) * 0.9) * z, y: r.top + (y + 0.5 + (R() - 0.5) * 0.9) * z, vx: s * 190 + (R() - 0.5) * 60, vy: -60 - R() * 130, r: z * (0.5 + R() * 0.3), g: 900, l: 1.5, c: C, p: R() * 26 });
      }
    onda([r.left + r.width / 2, r.top + r.height / 2], c, r.width * 0.8, 12);
    parti();
    return true;
  };
  /* la mira: dalla carta al dito una corda di vernice che scorre */
  const tira = t => {
    const { da: [x, y], a: [X2, Y2], c, ok } = fune,
      cx = x + (X2 - x) * 0.15,
      cy = Math.min(y, Y2) - Math.abs(y - Y2) * 0.12 - 30,
      N = 22,
      B = u => [(1 - u) ** 2 * x + 2 * u * (1 - u) * cx + u * u * X2, (1 - u) ** 2 * y + 2 * u * (1 - u) * cy + u * u * Y2];
    for (let i = 0; i < N; i++) {
      const u = (i + ((t / 90) % 1)) / N,
        [a, b] = B(u);
      palla(a, b, 4 + u * 4.5 + Math.sin(t / 130 + i) * 1.1, c);
    }
    const [a, b] = B(0.93),
      d = Math.atan2(Y2 - b, X2 - a);
    palla(X2, Y2, 13, c, d, 1.25);
    for (const s of [-1, 1]) for (let i = 1; i < 4; i++) palla(X2 - Math.cos(d + s * 0.72) * i * 8, Y2 - Math.sin(d + s * 0.72) * i * 8, 9 - i * 1.5, c);
    if (ok) {
      /* sul bersaglio si chiude un anello */
      for (let i = 0; i < 20; i++) {
        const z = (i / 20) * 6.2832 + t / 900;
        palla(ok[0] + Math.cos(z) * ok[2], ok[1] + Math.sin(z) * ok[2] * 0.86, 3.4 + 1.6 * Math.sin(i * 1.57 + t / 120), c);
      }
    }
  };
  const mira = f => {
    if (piano.matches) return;
    fune = f;
    parti();
  };
  /* il sipario: copre, cambia la scena, scopre */
  let nVelo = 0;
  const sipario = (c, d, f) => {
    if (piano.matches || !P1 || !attivo || document.hidden) return void f();
    let fatto = 0;
    const io = ++nVelo;
    const cambia = () => {
      if (fatto++ || io !== nVelo) return;
      gocce = []; // quelle di prima restano di là
      f();
      /* il primo fotogramma della scena nuova si prepara sotto al sipario chiuso */
      raf(() => raf(() => velo && Object.assign(velo, { giu: 1, t0: performance.now(), ms: 430 })));
      setTimeout(() => io === nVelo && velo && !velo.giu && Object.assign(velo, { giu: 1, t0: performance.now(), ms: 430 }), 300);
    };
    velo = { c, d, t: 0, t0: performance.now(), ms: 300, f: cambia };
    setTimeout(cambia, 700); // un telefono fermo non resta al buio
    setTimeout(() => io === nVelo && (velo = null), 2600);
    parti();
  };
  /* una macchia già asciutta, da posare sul palco: la stessa vernice, stampata una volta sola per colore e forma */
  const TIM = new Map();
  const timbro = (c, i) => {
    const K = c + i;
    if (TIM.has(K)) return TIM.get(K);
    const t = document.createElement("canvas"),
      L = 96,
      x = t.getContext("2d");
    t.width = t.height = Math.round(L * k);
    const vg = gocce,
      vf = fune,
      vv = velo;
    gocce = [];
    fune = velo = null;
    inizia();
    let s = i * 37 + 11;
    const z = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let j = 0; j < 5; j++) palla(48 + (z() - 0.5) * 22, 48 + (z() - 0.5) * 22, 10 + z() * 7, c);
    for (let j = 0; j < 13; j++) {
      const a = (j / 13) * 6.283 + z() * 0.3,
        d = 19 + z() * 20;
      palla(48 + Math.cos(a) * d, 48 + Math.sin(a) * d, 2.2 + z() * 3.6, c, a, 1.5);
      if (j % 2) palla(48 + Math.cos(a) * d * 0.7, 48 + Math.sin(a) * d * 0.7, 4, c, a, 1.6);
    }
    stendi();
    x.drawImage(VE, 0, 0, t.width, t.height, 0, 0, t.width, t.height);
    gocce = vg;
    fune = vf;
    velo = vv;
    if (!gira) {
      inizia();
      stendi();
    }
    TIM.set(K, t);
    return t;
  };
  return {
    schizza,
    lancia,
    corda,
    onda,
    sciogli,
    mira,
    sipario,
    timbro,
    misura: () => attivo && (TIM.clear(), misura()),
    /* il colpo si sente: tutto si ferma un istante */
    ferma: ms => (fermo = performance.now() + ms),
    rallenta: (v, ms) => (lento = { v, a: performance.now() + ms }),
    suolo: (y, f) => ((suolo = y), (posa = f)),
    coperto: () => !!velo && !velo.giu,
    apri: () => ((attivo = true), misura()),
    chiudi: () => {
      attivo = false;
      nVelo++;
      gocce = [];
      fune = velo = null;
      inizia();
      stendi();
    },
    stato: () => ({ q, gocce: gocce.length, k, gl: !!P1 })
  };
};
