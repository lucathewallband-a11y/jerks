/* I capitoli dell'album (Luca, 1 gen 2027, delle linguette di prima: "ma quanto fa cagare... Diamogli un po' di stile a livello drop").
   Ogni capitolo è una goccia 3D del materiale della sua carta (oro/d/linguette.webp). Quella scelta scoppia in una colata viva col nome sopra, che gocciola sul libro; quando cambi, la colata scivola sull'altra, si tinge e schizza.
   Una tela sola, piccola, con la stessa vernice dei tasti DROP (DRPT.BASE). Ferma quando scorri, quando l'album è chiuso o fuori vista, e con "Riduci movimento". Senza webgl2 resta la pastiglia colorata di album.css. */
(() => {
  "use strict";
  const R = document.getElementById("gdtab"),
    PG = document.getElementById("gdp2"),
    T0 = window.DRPT,
    fermo = matchMedia("(prefers-reduced-motion:reduce)"),
    SU = 11, // spazio sopra e sotto ai tasti, uguale al foglio di stile
    GIU = 28,
    /* c = colore della vernice, x = quanto è metallo, m = tinta del metallo, i = riflessi arcobaleno */
    MAT = {
      cu: { c: [0.1, 0.86, 0.45], x: 0, m: [1, 1, 1], i: 0 },
      oro: { c: [1, 0.74, 0.2], x: 0.82, m: [1.3, 0.98, 0.42], i: 0 },
      trap: { c: [0.72, 0.75, 0.8], x: 1, m: [1, 1, 1], i: 0 },
      punk: { c: [1, 0.27, 0.6], x: 0, m: [1, 1, 1], i: 0 },
      lava: { c: [0.16, 0.66, 1], x: 0, m: [1, 1, 1], i: 0 },
      fu: { c: [0.94, 0.95, 0.99], x: 0.15, m: [1, 1, 1], i: 0.12 },
      le: { c: [0.9, 0.9, 0.95], x: 0.7, m: [1.1, 1.1, 1.1], i: 1 },
      re: { c: [1, 0.45, 0.08], x: 0, m: [1, 1, 1], i: 0 },
      an: { c: [0.1, 0.86, 0.45], x: 0, m: [1, 1, 1], i: 0 }
    };
  if (!R || !T0) return;
  const FS =
    T0.BASE +
    `uniform vec4 Z;     // la colata: centro, mezza larghezza e altezza
uniform vec4 W;     // tinta del metallo, arcobaleno
uniform vec3 J[5];  // colature: x, lunghezza, raggio
uniform vec3 B[11]; // spruzzi e gocce che cadono: x, y, raggio
float corpo(vec2 p){
  vec2 u=p-Z.xy;
  u.y+=(.7*sin(p.x*.06+T*1.1)+.4*sin(p.x*.11-T*1.5))*smoothstep(0.,Z.w,abs(u.y));
  float d=rq(u,Z.zw,min(Z.w,Z.z)*.98);
  for(int i=0;i<5;i++)if(J[i].z>.1)d=sm(d,cap(p,vec2(J[i].x,Z.y+Z.w-7.),5.+J[i].y,J[i].z,J[i].z*(.74+.3*smoothstep(4.,16.,J[i].y))),6.);
  for(int i=0;i<11;i++)if(B[i].z>.1)d=sm(d,length(p-B[i].xy)-B[i].z,7.);
  return d;
}
float alto(vec2 p,float d){
  float f=clamp((1.-d)/11.,0.,1.);
  vec2 u=p*.02;
  return 11.*sqrt(max(f*(2.-f),0.))+mix(7.,5.,X)*no(u+vec2(T*.13,-T*.2)+1.4*vec2(no(u*.9-T*.11),no(u.yx*.8+T*.09+5.)));
}
void main(){
  vec2 p=vec2(gl_FragCoord.x,H-gl_FragCoord.y)/q;
  float d=corpo(p),px=.75/q;
  if(d>16.){o=vec4(0);return;}
  float om=exp(-max(corpo(p-vec2(0,4)),0.)*.28)*.5*smoothstep(16.,8.,d);
  vec4 c=vec4(C*.06*om,om);
  if(d<1.){
    vec2 e=vec2(1.,0);float a=alto(p,d);
    vec3 n=normalize(vec3(-(alto(p+e,corpo(p+e))-a),-(alto(p+e.yx,corpo(p+e.yx))-a),1.25));
    vec3 l=vernice(n,1.,1.)*mix(vec3(1),W.rgb,X);
    vec3 r=.79+.21*cos(6.283*(p.x*.007+p.y*.010+n.x*.40+n.y*.30+T*.05)+vec3(0,-2.1,2.1));
    l=mix(l,l*r*1.12+r*.16,W.w);
    c=mix(c,vec4(l,1),smoothstep(px,-px,d));
  }
  c.rgb=fine(c.rgb)*step(.001,c.a);
  o=vec4(min(c.rgb,vec3(c.a)),c.a);
}`;
  let tela, gl, pr, u, io,
    vista = true,
    gira = 0,
    conta = 0,
    scorre = 0,
    passo = null, // il passaggio in corso: {da, a, t0, verso}
    ora = null, // dove sta la colata: {t, x, w}
    largo = 0;
  const misura = () => {
    const w = R.scrollWidth,
      h = R.offsetHeight,
      q = Math.min(devicePixelRatio || 1, 2);
    if (!w || !h) return false;
    if (w !== largo || tela.height !== Math.round(h * q)) {
      largo = w;
      tela.width = Math.round(w * q);
      tela.height = Math.round(h * q);
      tela.style.width = w + "px";
      tela.style.height = h + "px";
    }
    return q;
  };
  const posto = b => ({ t: b.dataset.t, x: b.offsetLeft + b.offsetWidth / 2, w: Math.max(33, b.offsetWidth / 2 + 3) });
  const lin = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a))),
    dolce = t => t * t * (3 - 2 * t),
    molla = t => 1 - Math.pow(1 - t, 3) + 0.16 * Math.sin(t * Math.PI) * t,
    mix = (a, b, k) => a + (b - a) * k,
    caso = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
  const DUR = 0.56,
    CY = SU + 33,
    CH = 20;
  const disegna = (ms, q) => {
    const t = ms / 1e3,
      b = R.querySelector('[aria-pressed="true"]');
    if (!b) return;
    const A = posto(b);
    if (!ora || fermo.matches) (ora = A), (passo = null);
    if (A.t !== ora.t && (!passo || passo.a !== A.t)) passo = { da: ora, a: A.t, t0: t, v: A.x > ora.x ? 1 : -1, c: ora.c || MAT[ora.t], s: Math.round(A.x) + 7 };
    let x0 = A.x - A.w,
      x1 = A.x + A.w,
      k = 1,
      hh = CH,
      M = MAT[A.t];
    const e = passo ? t - passo.t0 : 9;
    if (passo) {
      const z = Math.min(1, e / DUR),
        D = passo.da,
        avanti = molla(lin(z, 0, 0.72)),
        dietro = molla(lin(z, 0.24, 1)),
        [s, d] = passo.v > 0 ? [dietro, avanti] : [avanti, dietro];
      x0 = mix(D.x - D.w, x0, s);
      x1 = mix(D.x + D.w, x1, d);
      k = dolce(lin(z, 0.1, 0.65));
      hh = CH * (1 - 0.5 * Math.sin(Math.PI * lin(z, 0, 0.85)) + 0.1 * Math.sin(Math.PI * lin(z, 0.8, 1)));
      const a = passo.c,
        o = M;
      M = { c: o.c.map((v, i) => mix(a.c[i], v, k)), m: o.m.map((v, i) => mix(a.m[i], v, k)), x: mix(a.x, o.x, k), i: mix(a.i, o.i, k) };
    }
    /* se cambia ancora a metà strada, riparte da dove si trova */
    ora = { t: passo ? passo.a : A.t, x: (x0 + x1) / 2, w: (x1 - x0) / 2, c: M };
    const J = new Float32Array(15),
      B = new Float32Array(33),
      g = caso(Math.round(A.x * 3) + 11),
      cola = fermo.matches ? 1 : dolce(lin(e, 0.4, 1.5)),
      W = x1 - x0;
    for (let i = 0; i < 4; i++) {
      const l = [0.12, 1, 0.3, 0.62][(i + (Math.round(A.x) % 2) * 2) % 4],
        x = x0 + 15 + ((W - 30) * (i + 0.2 + g() * 0.6)) / 4,
        r = 2.6 + l * 1.3;
      J.set([x, cola * (1 + l * 15 + Math.sin(t * 0.7 + i * 2) * l * 1.6), r], i * 3);
      /* la più lunga ogni tanto lascia cadere una goccia sul libro */
      if (l === 1) {
        const f = ((t + A.x) % 5.5) - 4.7;
        if (f > 0 && e > 2) B.set([x, CY + hh + 14 + f * f * 42, 2.6 * lin(f, 0.72, 0.5)], 30);
      }
    }
    /* gli schizzi, quando arriva */
    const sz = e - DUR * 0.5;
    if (passo && sz > 0 && sz < 0.75) {
      const g = caso(passo.s);
      for (let i = 0; i < 10; i++) {
        const l = i % 2 ? 1 : -1,
          vx = l * (26 + g() * 120) + passo.v * 46,
          vy = -(30 + g() * 105),
          r = 1.6 + g() * 3;
        B.set([A.x + l * A.w * (0.35 + 0.6 * g()) + vx * sz, CY - 6 + vy * sz + 330 * sz * sz, r * lin(sz, 0.75, 0.35)], i * 3);
      }
    }
    if (passo && e > 1.6) passo = null;
    else if (passo && e > DUR) passo.da = ora;
    gl.viewport(0, 0, tela.width, tela.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform1f(u.T, (t % 900) + 20);
    gl.uniform1f(u.H, tela.height);
    gl.uniform1f(u.q, q);
    gl.uniform3fv(u.C, M.c);
    gl.uniform1f(u.X, M.x);
    gl.uniform4f(u.W, ...M.m, M.i);
    gl.uniform4f(u.Z, (x0 + x1) / 2, CY, W / 2, hh);
    gl.uniform3fv(u.J, J);
    gl.uniform3fv(u.B, B);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const giro = ms => {
    gira = 0;
    if (!gl || !vista || !PG.classList.contains("on")) return;
    const q = misura();
    if (q && (passo || fermo.matches || (ms - scorre > 180 && ++conta % 2))) disegna(ms, q);
    if (!fermo.matches) gira = requestAnimationFrame(giro);
  };
  const via = () => {
    if (gl && !gira) gira = requestAnimationFrame(giro);
  };
  const spegni = () => {
    R.classList.remove("viva");
    gl = null;
  };
  const accendi = async () => {
    try {
      tela = document.createElement("canvas");
      tela.className = "lgt";
      tela.setAttribute("aria-hidden", "true");
      const g = tela.getContext("webgl2", { alpha: true, antialias: false, premultipliedAlpha: true });
      if (!g) return;
      tela.addEventListener("webglcontextlost", e => (e.preventDefault(), spegni()));
      tela.addEventListener("webglcontextrestored", () => (tela.remove(), accendi()));
      g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
      g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
      g.enableVertexAttribArray(0);
      g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
      [pr, u] = await T0.programma(g, FS, ["T", "H", "q", "C", "X", "Z", "W", "J", "B"]);
      g.useProgram(pr);
      gl = g;
      R.prepend(tela);
      /* la prima comparsa: la colata nasce piccola dalla sua goccia */
      const b = R.querySelector('[aria-pressed="true"]');
      if (b && !fermo.matches) ora = { ...posto(b), w: 8, t: "" , c: MAT[b.dataset.t] };
      R.classList.add("viva");
      via();
    } catch (e) {
      console.warn("linguette", e);
      tela.remove();
    }
  };
  new MutationObserver(via).observe(R, { subtree: true, attributes: true, attributeFilter: ["aria-pressed", "hidden"] });
  new MutationObserver(via).observe(PG, { attributes: true, attributeFilter: ["class"] });
  PG.addEventListener("scroll", () => (scorre = performance.now()), { passive: true });
  addEventListener("resize", via);
  io = new IntersectionObserver(L => ((vista = L[L.length - 1].isIntersecting), via()));
  io.observe(R);
  accendi();
})();
