/* La vernice dell'intro in tutta l'app (Luca, 30 dic 2026: "coerenza grafica a tutta l'applicazione partendo dall'intro").
   Tre superfici, stessa luce dei tasti DROP (BASE di tasti.js): il fondo (metallo liquido che scorre e prende il colore della sezione), le carte di Drop Magazine (una colata a testa, col buco a goccia attorno alla foto) e "più droppati" (vernice scura, il numero affiora e cola dietro all'artista). Più i pannelli pieni (registi, I vostri concerti).
   Una scheda grafica sola, poi si copia nella tela di ogni pezzo. Disegna solo quello che si vede, trenta volte al secondo; se il telefono fatica scende la nitidezza. Con "Riduci movimento" sta ferma, senza webgl2 resta metallo.css. MAI sopra al player: finestra del video e DROP non hanno niente di questo. */
(() => {
  "use strict";
  const D = document,
    B0 = window.DRPT;
  if (!B0 || !B0.BASE) return;
  const fermo = matchMedia("(prefers-reduced-motion:reduce)"),
    /* fondo: un mare di metallo, grande e lento. U = 1: solo luce e ombra trasparenti, da posare su un colore già suo (Drop Magazine) */
    FONDO =
      B0.BASE +
      `uniform vec2 R;uniform float S,U;
float mare(vec2 p){
  vec2 u=p*vec2(.0030,.0022);u.y+=S;u=mat2(.86,.5,-.5,.86)*u;
  vec2 w=vec2(no(u*1.1+vec2(T*.06,-T*.08)),no(u*.9+vec2(7.-T*.07,T*.05)));
  vec2 z=u*vec2(.7,1.5)+w*2.1;
  return no(z+T*.04)+.35*sin(z.y*3.1+w.x*4.+T*.12)+.12*no(u*4.-w*2.-T*.1);
}
void main(){
  vec2 p=vec2(gl_FragCoord.x,H-gl_FragCoord.y)/q;
  vec2 e=vec2(6.,0);float a=mare(p),dx=mare(p+e)-a,dy=mare(p+e.yx)-a;
  vec3 n=normalize(vec3(-vec2(dx,dy)*46.,1.));
  // pieghe di seta metallica: luce larga, cresta sottile, valle scura
  float l=dot(n,normalize(vec3(-.5,-.8,.42)));
  float k=smoothstep(-.55,.95,l),f=pow(clamp(l,0.,1.),4.),b=exp(-pow((l-.93)*13.,2.)),z=smoothstep(.1,-.7,l);
  if(U>.5){float s=.27*f+.10*b,m=.26*z+.04;o=vec4(vec3(s),clamp(s+m,0.,1.));return;}
  vec3 st=vec3(.105,.115,.135);
  vec3 c=mix(C*.035+vec3(.012,.013,.017),C*.17+st*.40,k);
  c+=(C*.34+st*.45)*f*.62+(C*.4+.45)*b*.10;
  c+=C*.12*smoothstep(.5,.0,p.y/R.y);
  o=vec4(fine(c),1);
}`,
    /* carte. Z: larghezza, altezza, angolo, tipo (0 colata, 1 numero, 2 pannello, 3 solo il numero, sopra alla foto). G: buco, centro e mezze misure */
    CARTA =
      B0.BASE +
      `uniform vec2 M;uniform vec4 Z,G,K,J[4];uniform vec2 S;uniform sampler2D N;uniform float NN;
float buco(vec2 p){vec2 u=(p-G.xy)/G.zw;u.y=u.y*1.0815-.3415;float a=atan(u.y,u.x);
  u.x/=1.351;return (goccia(vec2(u.x*1.0,u.y))-.012*sin(a*3.+T*1.3)-.008*sin(a*5.-T*1.9))*G.z*1.1;}
float corpo(vec2 p){
  if(Z.w>.5)return -40.;
  vec2 c=Z.xy*.5,u=p-c;
  u.y+=(1.2*sin(p.x*.045+T*.9)+.9*sin(p.x*.08-T*1.3)+S.x*3.*sin(p.x*.03+T*2.))*smoothstep(0.,c.y,abs(u.y));
  u.x+=1.2*sin(p.y*.04+T*1.1)*smoothstep(c.x*.7,c.x,abs(u.x));
  float d=rq(u,c-1.5,Z.z);
  for(int i=0;i<4;i++){vec4 j=J[i];if(j.z<.1)continue;
    d=sm(d,cap(p,vec2(j.x,Z.y-9.),9.+j.y,j.z*1.05,j.z*(.75+.3*smoothstep(3.,12.,j.y))),12.);
    if(j.w>0.)d=sm(d,length((p-vec2(j.x,Z.y+j.y+j.w))*vec2(1.,.82))-j.z*.75*smoothstep(12.,4.,j.w),5.);}
  return d;
}
float num(vec2 p){ // distanza dal bordo del numero, che respira e cola
  if(NN<.5)return 50.;
  vec2 w=vec2(no(p*.03+vec2(0,T*.5)),no(p*.03+vec2(9.,-T*.4)))-.5;
  float d=(textureLod(N,(p+w*3.4)/Z.xy,0.).r);
  for(int i=0;i<3;i++){vec4 j=J[i];if(j.z<.1)continue;
    d=sm(d,cap(p,vec2(j.x,j.w-6.),6.+j.y,j.z*1.1,j.z*(.8+.3*smoothstep(4.,16.,j.y))),12.);}
  return d;
}
float alto(vec2 p,float d,float b,float m){
  float f=clamp((1.-d)/15.,0.,1.),g=clamp((b+1.)/12.,0.,1.),h=0.;
  if(Z.w<.5)h=14.*sqrt(max(f*(2.-f),0.))+12.*sqrt(max(g*(2.-g),0.));
  vec2 u=p*.0125+vec2(S.y*.2,S.x*.3);
  float w=no(u+vec2(T*.10,-T*.16)+1.5*vec2(no(u*.9-T*.09),no(u.yx*.8+T*.07+5.)));
  h+=w*(Z.w>2.5?12.:Z.w>1.5?20.:Z.w>.5?34.:19.)+no(p*.028+vec2(-T*.2,T*.13))*3.;
  if(NN>.5){float k=clamp((1.5-m)/13.,0.,1.);h+=17.*sqrt(max(k*(2.-k),0.));}
  if(K.w>.0){float r=length(p-K.xy),k=r-K.z*380.;h+=K.w*8.*sin(k*.12)*exp(-k*k*.0011);}
  return h;
}
void main(){
  vec2 p=vec2(gl_FragCoord.x,H-gl_FragCoord.y)/q-M;
  float d=corpo(p),px=.75/q;
  if(d>18.){o=vec4(0);return;}
  float b=Z.w<.5?buco(p):50.,m=num(p);
  float A=smoothstep(px,-px,d),om=exp(-max(d-1.,0.)*.2)*.4*smoothstep(-2.,8.,p.y-Z.y*.5);
  vec4 c=vec4(0,0,0,Z.w>.5?0.:om);
  if(d<1.){
    vec2 e=vec2(1.3,0);
    float a0=alto(p,d,b,m),
      ax=alto(p+e,corpo(p+e),Z.w<.5?buco(p+e):50.,num(p+e)),ay=alto(p+e.yx,corpo(p+e.yx),Z.w<.5?buco(p+e.yx):50.,num(p+e.yx));
    vec3 n=normalize(vec3(-(ax-a0),-(ay-a0),1.3*1.2));
    vec3 l=vernice(n,1.,1.);
    if(Z.w>.5&&Z.w<1.5){ // vernice scura dello stesso colore, numero chiaro
      float t=smoothstep(px*1.5,-px*1.5,m);
      vec3 r=reflect(vec3(0,0,-1),n);
      vec3 s=mix(C*C*.10+vec3(.004,.006,.007),C*.50,smoothstep(-.35,.75,-n.y+n.z*.12));
      s+=(C*.55+.25)*studio(r)*.7;
      s*=1.-.55*exp(-max(m,0.)*.12)*(1.-t)*step(.5,NN); // ombra del numero
      l=mix(s,l*1.02,t);
    }
    if(Z.w>2.5){float t=smoothstep(px*1.5,-px*1.5,m),w=.6*exp(-max(num(p-vec2(0,3)),0.)*.16);l*=1.03;o=vec4(l*t,max(t,w*smoothstep(0.,14.,min(min(p.x,p.y),Z.x-p.x))));return;}
    if(Z.w<.5){l=mix(l,C*C*.35,smoothstep(px,-px,b));}
    c=mix(c,vec4(l,1),A);
  }
  c.rgb=fine(c.rgb)*step(.001,c.a);
  o=vec4(min(c.rgb,vec3(c.a)),c.a);
}`;
  /* contorno: un cordone di vernice attorno alle immagini (Luca: "dargli un minimo di contorno in linea con le animazioni"). Z: larghezza, altezza, angolo, spessore. In mezzo è vuoto, l'immagine non la tocca */
  const CONT =
    B0.BASE +
    `uniform vec2 M;uniform vec4 Z,J[6];uniform vec2 S;
float corpo(vec2 p){
  vec2 c=Z.xy*.5,u=p-c;float E=Z.w;
  float w=(no(p*.026+vec2(T*.35,-T*.22))-.35)*E*.95+S.x*E*.25*sin(p.x*.03+T*2.);
  float d=max(rq(u,c+1.2,Z.z+1.2),-rq(u+vec2(0,E*.12),c-E-w,max(Z.z-E*.35,2.)));
  if(p.y>Z.y-E*3.)for(int i=0;i<6;i++){vec4 j=J[i];if(j.z<.1)continue;
    d=sm(d,cap(p,vec2(j.x,Z.y-E*.6),E*.6+j.y,j.z*1.15,j.z*(.72+.36*smoothstep(2.,10.,j.y))),E*1.5);
    if(j.w>0.)d=sm(d,length((p-vec2(j.x,Z.y+j.y+j.w))*vec2(1.,.82))-j.z*.72*smoothstep(12.,4.,j.w),4.);}
  return d;
}
float alto(vec2 p,float d){
  float f=clamp((.8-d)/(Z.w*.72),0.,1.);
  return Z.w*1.05*sqrt(max(f*(2.-f),0.))+no(p*.03+vec2(T*.25,-T*.3))*Z.w*.9+no(p*.011+vec2(-T*.14,T*.2+S.x*.4))*Z.w*1.3;
}
void main(){
  vec2 p=vec2(gl_FragCoord.x,H-gl_FragCoord.y)/q-M;
  vec2 v=min(p,Z.xy-p);
  if(min(v.x,v.y)>Z.w*2.6+Z.z*.3){o=vec4(0);return;}
  float d=corpo(p),px=.75/q;
  if(d>9.){o=vec4(0);return;}
  vec4 c=vec4(0,0,0,.5*exp(-max(d,0.)*.42)*smoothstep(9.,5.,d)*(p.y>Z.y?.6:1.));
  if(d<px){
    vec2 e=vec2(.9,0);float a0=alto(p,d);
    vec3 n=normalize(vec3(-(alto(p+e,corpo(p+e))-a0),-(alto(p+e.yx,corpo(p+e.yx))-a0),.9*1.25));
    c=mix(c,vec4(vernice(n,1.,1.),1),smoothstep(px,-px,d));
  }
  c.rgb=fine(c.rgb)*step(.001,c.a);
  o=vec4(min(c.rgb,vec3(c.a)),c.a);
}`;
  let gl, sup, pF, uF, pC, uC, pB, uB, nulla;
  const programma = (fs, nomi) => {
    const pr = gl.createProgram();
    for (const [k, s] of [
      [gl.VERTEX_SHADER, B0.VS],
      [gl.FRAGMENT_SHADER, fs]
    ]) {
      const z = gl.createShader(k);
      gl.shaderSource(z, s);
      gl.compileShader(z);
      gl.attachShader(pr, z);
    }
    gl.bindAttribLocation(pr, 0, "a");
    gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw Error(gl.getAttachedShaders(pr).map(z => gl.getShaderInfoLog(z)).join() || "programma");
    return [pr, Object.fromEntries(nomi.map(n => [n, gl.getUniformLocation(pr, n)]))];
  };
  const tramaF = (d, w, h) => {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, w, h, 0, gl.RED, gl.FLOAT, d);
    for (const [k, v] of [
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
      [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]
    ])
      gl.texParameteri(gl.TEXTURE_2D, k, v);
    return t;
  };
  const prepara = () => {
    gl = sup.getContext("webgl2", { alpha: true, antialias: false, premultipliedAlpha: true });
    if (!gl) return false;
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    [pF, uF] = programma(FONDO, ["T", "H", "q", "C", "R", "S", "U"]);
    [pC, uC] = programma(CARTA, ["T", "H", "q", "C", "X", "M", "Z", "G", "K", "J", "S", "N", "NN"]);
    [pB, uB] = programma(CONT, ["T", "H", "q", "C", "X", "M", "Z", "J", "S"]);
    nulla = tramaF(new Float32Array([50]), 1, 1);
    return true;
  };
  try {
    sup = D.createElement("canvas");
    if (!prepara()) return;
  } catch (e) {
    console.warn("liquido", e);
    return;
  }
  const H = D.documentElement;
  H.classList.add("liquido");
  const hex = s => {
      const m = /#([0-9a-f]{6})/i.exec(s || "");
      if (m) return [0, 2, 4].map(i => parseInt(m[1].substr(i, 2), 16) / 255);
      const r = /rgba?\(([^)]+)/.exec(s || "");
      return r ? r[1].split(/[ ,/]+/).slice(0, 3).map(x => x / 255) : null;
    },
    caso = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
  const spazio = (w, h) => {
    if (sup.width < w) sup.width = w;
    if (sup.height < h) sup.height = h;
    gl.viewport(0, 0, w, h);
  };
  const copia = (x, w, h) => {
    x.clearRect(0, 0, w, h);
    x.drawImage(sup, 0, sup.height - h, w, h, 0, 0, w, h);
  };
  const pulisci = (w, h) => {
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(0, 0, w, h);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
  };
  let nitido = 1;
  /* ---------- il fondo ---------- */
  const fl = D.createElement("canvas"),
    fx = fl.getContext("2d"),
    lastre = () => D.getElementById("mtl"), // le crea metallo.js, che su Safari può arrivare dopo
    ACC = [0.42, 0.48, 0.6];
  fl.id = "fl";
  fl.setAttribute("aria-hidden", "true");
  let col = ACC.slice(),
    pagina = null,
    pg = 0;
  /* pagina: colore. Le altre restano acciaio */
  const PAG = { dpp: "#1fd476", cop: "#6f8fd0", vop: "#1fd476", ctp: "#e0327c", rgp: "#c98324", cup: "#e0a020", srp: "#1fd476" };
  const casa = () => {
    if (!gl) return;
    const p = [...D.querySelectorAll(".mvp.on")].pop() || null;
    if (p === pagina && fl.isConnected) return;
    const dove = p || lastre();
    if (!dove) return;
    pagina = p;
    dove.prepend(fl);
    col = scelto().slice();
    pg = 0;
  };
  const scelto = () => {
    if (pagina) return hex(PAG[pagina.id]) || ACC;
    const i = D.querySelector("#mtl i.si");
    return (i && hex(i.style.getPropertyValue("--m"))) || ACC;
  };
  const fondo = t => {
    if (!fl.isConnected) casa();
    if (++pg % 2 === 0 && pg > 2) return; // quindici volte al secondo: è lento e grande
    const w = innerWidth,
      h = innerHeight,
      q = Math.min(0.42, 420 / Math.max(w, 1)) * nitido,
      W = Math.round(w * q),
      A = Math.round(h * q);
    if (fl.width !== W || fl.height !== A) {
      fl.width = W;
      fl.height = A;
    }
    const m = scelto(),
      v = pagina && pagina.id === "mgp";
    col = col.map((c, i) => c + (m[i] - c) * 0.09);
    spazio(W, A);
    pulisci(W, A);
    gl.useProgram(pF);
    gl.uniform1f(uF.T, t + 40);
    gl.uniform1f(uF.H, A);
    gl.uniform1f(uF.q, q * Math.max(1, Math.min(w, h) / 460)); // sugli schermi grandi onde più grandi
    gl.uniform3fv(uF.C, col);
    gl.uniform2f(uF.R, w, h);
    gl.uniform1f(uF.S, ((pagina ? pagina.scrollTop : scrollY) / 460) * 0.5);
    gl.uniform1f(uF.U, v ? 1 : 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    copia(fx, W, A);
  };
  /* ---------- il numero come rilievo: distanza dal bordo di ogni cifra ---------- */
  const passata = (f, n, da, k) => {
    const v = new Int32Array(n),
      z = new Float64Array(n + 1),
      g = new Float64Array(n);
    let j = 0;
    v[0] = 0;
    z[0] = -1e20;
    z[1] = 1e20;
    for (let i = 0; i < n; i++) g[i] = f[da + i * k];
    for (let i = 1; i < n; i++) {
      let s;
      do {
        const r = v[j];
        s = (g[i] - g[r] + i * i - r * r) / (i - r) / 2;
      } while (s <= z[j] && --j > -1);
      j++;
      v[j] = i;
      z[j] = s;
      z[j + 1] = 1e20;
    }
    j = 0;
    for (let i = 0; i < n; i++) {
      while (z[j + 1] < i) j++;
      const r = v[j];
      f[da + i * k] = g[r] + (i - r) * (i - r);
    }
  };
  const rilievo = b => {
    const n = b.num || b.a.querySelector(".no2"),
      A = scatola(b),
      r = n.getBoundingClientRect(),
      W = 132,
      k = W / A.width,
      Al = Math.round(A.height * k),
      c = D.createElement("canvas"),
      x = c.getContext("2d", { willReadFrequently: true }),
      s = getComputedStyle(n),
      pz = parseFloat(s.fontSize) * k,
      sp = (parseFloat(s.letterSpacing) || 0) * k;
    c.width = W;
    c.height = Al;
    x.font = `900 ${n.classList.contains("kdu") ? "extra-condensed" : "condensed"} ${pz}px ${s.fontFamily}`;
    const T = [...n.textContent],
      m = x.measureText("0"),
      su = m.fontBoundingBoxAscent || pz * 0.88,
      gi = m.fontBoundingBoxDescent || pz * 0.21,
      L = T.reduce((l, g) => l + x.measureText(g).width + sp, 0),
      st = (r.width * k) / Math.max(L, 1); // se il browser non sa stringere il carattere lo stringo io
    x.translate((r.left - A.left) * k, (r.top - A.top + r.height / 2) * k + (su - gi) / 2);
    x.scale(st, 1);
    let px = 0;
    for (const g of T) {
      x.fillText(g, px, 0);
      px += x.measureText(g).width + sp;
    }
    const d = x.getImageData(0, 0, W, Al).data,
      F = new Float64Array(W * Al),
      I = new Float64Array(W * Al);
    for (let i = 0; i < F.length; i++) {
      const a = d[i * 4 + 3] / 255;
      F[i] = a > 0.99 ? 0 : a < 0.01 ? 1e9 : Math.max(0, 0.5 - a) ** 2;
      I[i] = a > 0.99 ? 1e9 : a < 0.01 ? 0 : Math.max(0, a - 0.5) ** 2;
    }
    for (const q of [F, I]) {
      for (let i = 0; i < W; i++) passata(q, Al, i, W);
      for (let i = 0; i < Al; i++) passata(q, W, i * W, 1);
    }
    const o = new Float32Array(W * Al);
    for (let i = 0; i < o.length; i++) o[i] = (Math.sqrt(F[i]) - Math.sqrt(I[i])) / k / b.s;
    /* due passate di sfumo: senza, le creste in mezzo alla cifra fanno le pieghe di un palloncino */
    for (let g = 0; g < (b.tipo === 3 ? 1 : 2); g++) {
      const c = o.slice();
      for (let y = 2; y < Al - 2; y++)
        for (let X = 2; X < W - 2; X++) {
          let s = 0;
          for (let v = -1; v < 2; v++) for (let u = -1; u < 2; u++) s += c[(y + v) * W + X + u];
          o[y * W + X] = s / 9;
        }
    }
    /* da dove cola: tre colonne col fondo più basso */
    const R = caso(b.i * 131 + 7),
      fd = [];
    for (let X = 3; X < W - 3; X++)
      for (let y = Al - 1; y > 0; y--)
        if (o[y * W + X] < -2) {
          fd.push([X, y]);
          break;
        }
    const mx = Math.max(...fd.map(e => e[1])),
      G = fd.filter(e => e[1] > mx - 7);
    const z = Math.min(1, parseFloat(s.fontSize) / b.s / 140);
    b.j = G.length
      ? [0.18, 0.55, 0.85].map((f, i) => {
          const e = G[Math.floor(f * (G.length - 1))];
          return { x: e[0] / k / b.s, y: e[1] / k / b.s, l: [18, 9, 26][(i + b.i) % 3] * z * (b.num ? 0.6 : 1), r: [4.4, 3.2, 5][(i + b.i) % 3] * z * (b.num ? 0.85 : 1), p: 7 + R() * 6, f: R() * 9 };
        })
      : [];
    if (b.n) gl.deleteTexture(b.n);
    b.n = tramaF(o, W, Al);
  };
  /* ---------- le carte ---------- */
  let L = new Map(),
    conta = 0;
  const MX = 7,
    MY = 7,
    GIU = 24;
  /* i numeri della Top 50 hanno posto sotto per colare */
  const scatola = b => {
    const r = b.p.getBoundingClientRect();
    return b.num ? { left: r.left, top: r.top, width: r.width, height: r.height + 26 } : r;
  };
  /* il contorno sta in una tela sua, sopra al bordo dell'immagine; `giu` = quanto può colare sotto */
  const misuraC = (b, r) => {
    const st = getComputedStyle(b.p),
      E = r.width > 300 ? 5.5 : r.width > 200 ? 4.2 : 3.4,
      giu = b.grande ? 30 : 11,
      m = (b.m = [3, 3, giu]);
    b.s = 1;
    b.w = b.p.offsetWidth;
    b.h = b.p.offsetHeight;
    b.ang = Math.min(parseFloat(st.borderRadius) || 0, b.h / 2);
    b.e = E;
    b.q = Math.min(devicePixelRatio || 1, 2, 760 / b.w) * Math.min(1, nitido * 1.15);
    b.tela.width = Math.round((b.w + m[0] * 2) * b.q);
    b.tela.height = Math.round((b.h + m[1] + m[2]) * b.q);
    let x = b.p.offsetLeft,
      y = b.p.offsetTop;
    if (b.perno) {
      const o = b.perno.getBoundingClientRect();
      x = r.left - o.left;
      y = r.top - o.top;
    }
    Object.assign(b.tela.style, { left: x - m[0] + "px", top: y - m[1] + "px", width: b.w + m[0] * 2 + "px", height: b.h + m[1] + m[2] + "px" });
    const R = caso(b.i * 71 + 3),
      n = b.w > 300 ? 6 : 4,
      z = b.grande ? 1 : 0.42;
    b.j = Array.from({ length: n }, (_, i) => ({ x: b.w * ((i + 0.5 + (R() - 0.5) * 0.7) / n), y: 0, l: [15, 5, 10, 3, 18, 7][(i * 5 + b.i) % 6] * z, r: (b.grande ? [4.6, 3.2, 4, 2.8, 5, 3.4] : [2.6, 2, 2.4, 1.8, 2.8, 2])[(i + b.i) % 6], p: 7 + R() * 7, f: R() * 9, cade: b.grande && (i + b.i) % 3 === 0 }));
    return true;
  };
  const misura = b => {
    const r = scatola(b);
    if (!r.width || !r.height) return false;
    if (b.tipo === 4) return misuraC(b, r);
    const m = b.tipo ? [0, 0, 0] : [MX, MY, GIU],
      s = (b.s = b.tipo & 1 ? Math.max(0.8, r.width / 160) : b.tipo ? 1 : Math.max(1, Math.min(1.5, r.width / 175)));
    b.w = r.width / s;
    b.h = r.height / s;
    b.m = m;
    b.q = Math.min(devicePixelRatio || 1, r.width > 300 ? 1 : 1.4) * nitido * s;
    b.tela.width = Math.round((b.w + m[0] * 2) * b.q);
    b.tela.height = Math.round((b.h + m[1] + m[2]) * b.q);
    if (!b.tipo) {
      Object.assign(b.tela.style, { left: -m[0] * s + "px", top: -m[1] * s + "px", width: r.width + m[0] * 2 * s + "px", height: r.height + (m[1] + m[2]) * s + "px" });
      const g = b.a.querySelector(".mgi"),
        /* scale: al passaggio del mouse cresce, qui serve la misura ferma */ z = { l: g.offsetLeft, t: g.offsetTop, w: g.offsetWidth, h: g.offsetHeight };
      b.g = [z.l + z.w / 2, z.t + z.h / 2, z.w / 2, z.h / 2].map(x => x / s);
      const R = caso(b.i * 97 + 5);
      b.j = [0.14, 0.4, 0.62, 0.88].map((f, i) => ({ x: b.w * (f + (R() - 0.5) * 0.08), l: [11, 3, 7, 2][(i + b.i) % 4], r: [5, 3.4, 4.2, 3][(i + b.i) % 4], p: 7 + R() * 6, f: R() * 9, cade: (i + b.i) % 4 === 0 }));
    } else b.g = [0, 0, 1, 1];
    if (b.num) Object.assign(b.tela.style, { left: b.p.offsetLeft + "px", top: b.p.offsetTop + "px", width: r.width + "px", height: r.height + "px" });
    b.c = b.num ? b.fisso : hex(getComputedStyle(b.a).getPropertyValue(b.var)) || b.fisso || [0.11, 0.55, 0.34];
    if (b.tipo & 1) rilievo(b);
    return true;
  };
  const scossa = { y: 0, v: 0 };
  let sy = scrollY;
  const disegna = (b, t) => {
    const W = b.tela.width,
      A = b.tela.height,
      u = b.tipo === 4 ? uB : uC;
    spazio(W, A);
    pulisci(W, A);
    gl.useProgram(b.tipo === 4 ? pB : pC);
    gl.uniform1f(u.T, t + b.i * 11);
    gl.uniform1f(u.H, A);
    gl.uniform1f(u.q, b.q);
    gl.uniform3fv(u.C, b.c);
    gl.uniform1f(u.X, b.cromo ? 1 : 0);
    gl.uniform2f(u.M, b.m[0], b.m[1]);
    b.tipo === 4 ? gl.uniform4f(u.Z, b.w, b.h, b.ang, b.e) : gl.uniform4f(u.Z, b.w, b.h, 20, b.tipo);
    const J = new Float32Array(b.tipo === 4 ? 24 : 16);
    (b.j || []).forEach((j, i) => {
      const c = ((t + j.f) % j.p) / j.p,
        su = c < 0.75 ? 0.3 + 0.7 * (c / 0.75) ** 1.6 : 0.3 + 0.7 * Math.exp(-(c - 0.75) * 13),
        ca = (c - 0.75) / 0.09;
      J.set([j.x, j.l * su, j.r, b.tipo && b.tipo < 4 ? j.y : j.cade && ca > 0 && ca < 1 ? 1 + 11 * ca * ca : 0], i * 4);
    });
    gl.uniform4fv(u.J, J);
    gl.uniform2f(u.S, scossa.y, scossa.y * 0.4);
    if (b.tipo === 4) {
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      return copia(b.x, W, A);
    }
    gl.uniform4fv(u.G, b.g);
    const tt = t - b.toc;
    gl.uniform4f(u.K, b.tx / b.s, b.ty / b.s, tt, tt < 1.4 ? Math.exp(-tt * 3) : 0);
    gl.uniform1f(u.NN, b.n ? 1 : 0);
    gl.uniform1i(u.N, 0);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, b.n || nulla);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    copia(b.x, W, A);
  };
  /* ---------- giro ---------- */
  let gira = 0,
    prima = 0,
    lenti = 0;
  const zitto = () => !gl || D.hidden || D.body.classList.contains("zapping") || D.querySelector("#modal.on,#modal.open,dialog#modal[open]") || D.querySelector(".tonda,#in,#leg");
  /* cambiare misura svuota la tela: si ridisegna subito, sennò lampeggia */
  const rifai = () => L.forEach(b => b.pronto && (b.pronto = misura(b)) && b.si && disegna(b, performance.now() / 1e3));
  const giro = ora => {
    gira = 0;
    if (!gl) return;
    gira = requestAnimationFrame(giro);
    const dt = ora - prima;
    if (dt < 30) return;
    if (zitto()) return (prima = ora);
    if (dt < 400 && dt > 58) {
      if (++lenti > 14 && nitido > 0.5) {
        lenti = 0;
        nitido *= 0.8;
        rifai();
      } else if (lenti > 45 && dt > 90 && ora > 15e3) return quieto();
    } else if (lenti) lenti--;
    prima = ora;
    const vel = Math.max(-60, Math.min(60, scrollY - sy));
    sy = scrollY;
    scossa.v = (scossa.v + vel * 0.006 - scossa.y * 0.2) * 0.86;
    scossa.y = Math.max(-1, Math.min(1, scossa.y + scossa.v));
    const t = ora / 1e3;
    fondo(t);
    L.forEach(b => b.si && b.pronto && (b.tipo < 4 || (b.i + pg) % 2) && disegna(b, t)); // i contorni a turno, sono tanti
  };
  /* nitidezza già al minimo e ancora meno di undici fotogrammi al secondo: su quel telefono la vernice resta, ma ferma, così l'app scorre */
  let stanco = false;
  const quieto = () => {
    stanco = true;
    cancelAnimationFrame(gira);
    gira = 0;
    let f = 0;
    addEventListener("scroll", () => (clearTimeout(f), (f = setTimeout(avanti, 200))), { passive: true });
    avanti();
  };
  const avanti = () => {
    if (!gl) return;
    if (stanco) {
      /* le carte si disegnano da sole quando arrivano in vista; il fondo quando ti fermi */
      if (zitto()) return;
      pg = 0;
      col = scelto().slice();
      fondo(3);
    } else if (fermo.matches) {
      pg = 0;
      col = scelto().slice();
      fondo(3);
      L.forEach(b => b.si && b.pronto && disegna(b, 3));
    } else if (!gira) gira = requestAnimationFrame(giro);
  };
  const occhio = new IntersectionObserver(
    E => {
      E.forEach(e => {
        const b = L.get(e.target);
        if (!b || !gl) return;
        b.si = e.isIntersecting;
        if (!b.si && b.tipo === 4 && b.pronto) {
          // fuori schermo lascia la memoria: le copertine sono centinaia
          b.pronto = false;
          b.tela.width = b.tela.height = 0;
        }
        if (b.si && !b.pronto && (b.pronto = misura(b))) {
          disegna(b, performance.now() / 1e3);
          b.p.classList.add("lqs");
          b.a.classList.add("lqs");
          if (b.vasca) b.p.classList.add("lqv");
          if (b.n) b.a.classList.add("lqn");
          if (b.tipo === 3 && !b.num) b.a.classList.add("lq3");
        }
      });
      avanti();
    },
    { rootMargin: "60px 60px" }
  );
  const nuovo = (a, p, tipo, v, dove, fisso, piu) => {
    const tela = (piu && piu.tela) || D.createElement("canvas"),
      b = { a, p, tipo, var: v, fisso, tela, x: tela.getContext("2d"), i: conta++, toc: -9, tx: 0, ty: 0, ...piu };
    tela.width = tela.height = 0; // di suo una tela è 300x150: prima di essere misurata allargherebbe la pagina
    tela.className = "lq";
    tela.setAttribute("aria-hidden", "true");
    dove(tela);
    L.set(a, b);
    occhio.observe(a);
    a.addEventListener(
      "pointerdown",
      e => {
        const r = b.p.getBoundingClientRect();
        b.tx = e.clientX - r.left;
        b.ty = e.clientY - r.top;
        b.toc = performance.now() / 1e3;
      },
      { passive: true }
    );
  };
  /* di che vernice è il contorno: quella della sezione, il resto cromo */
  const V = [0.11, 0.87, 0.46],
    ROSA = [1, 0.27, 0.58],
    CROMO = [0.72, 0.75, 0.8],
    TINTE = [
      ["#ctk,#pkz,#nov-punk,#apk,#su-punk,.k-punk,#ctp", ROSA],
      ["#nov-lava,#lvz,#su-lava,#cop", [0.1, 0.62, 0.97]],
      ["#feat,#merch,#sette,#u25,#sug,#pro", V],
      ["#cup", [1, 0.72, 0.05]]
    ],
    tinta = e => {
      for (const [q, c] of TINTE) if (e.closest(q)) return c;
      return CROMO;
    };
  const contorni = () => {
    D.querySelectorAll("main :is(.mc,.t1,.c):not(.fin) > :is(.im,.th), main .t1:not(.fin) > .b > .im, .mvp :is(.mc,.t1,.c):not(.fin) > :is(.im,.th), .mvp .t1:not(.fin) > .b > .im").forEach(a => {
      if (L.has(a)) return;
      const c = tinta(a),
        g = !!a.closest(".nvt");
      nuovo(a, a, 4, "", t => (a.parentElement.classList.add("lqp"), a.after(t)), c, { cromo: c === CROMO, grande: g, c });
    });
    D.querySelectorAll("#ctk,.ad2 .dma,#sgk,#pro .prk,main .mvhero.bill").forEach(a => {
      if (L.has(a)) return;
      const c = tinta(a),
        perno = D.createElement("div");
      perno.className = "lqo";
      nuovo(a, a, 4, "", t => (perno.append(t), a.after(perno)), c, { cromo: c === CROMO, grande: !a.matches(".dma"), perno, c }); // sotto al banner c'è una scritta
    });
    /* shop: dove manca la foto il riquadro è una vasca del suo colore */
    D.querySelectorAll("main .shop .im > b, .mvp .shop .im > b").forEach(a => {
      const m = a.parentElement;
      if (m.querySelector("img,.lq")) return;
      const tela = D.createElement("canvas"); // guarda la tela, non la scritta in fondo: sennò si accende tardi
      nuovo(tela, m, 2, "--", t => m.prepend(t), hex(m.style.background) || hex(getComputedStyle(m).backgroundColor), { tela, vasca: 1 });
    });
    D.querySelectorAll(".t1 > .n").forEach((a, i) => {
      if (L.has(a) || parseFloat(getComputedStyle(a).fontSize) < 80) return; // piccoli (pagina Top 50) si impastano: restano di cromo
      const uno = a.textContent.trim() === "1";
      nuovo(a, a, 3, "", t => (a.parentElement.classList.add("lqp"), a.after(t)), uno ? V : CROMO, { num: a, cromo: !uno });
    });
  };
  const cerca = () => {
    if (!gl) return;
    L.forEach((b, a) => {
      if (a.isConnected && b.tela.isConnected) return;
      occhio.unobserve(a);
      if (b.n) gl.deleteTexture(b.n);
      L.delete(a);
    });
    D.querySelectorAll(".mgr > .mgc:not(.fin2)").forEach(a => L.has(a) || nuovo(a, a, 0, "--t", t => a.prepend(t)));
    D.querySelectorAll(".adr").forEach(a => {
      if (L.has(a) || !a.querySelector(".no2")) return;
      const solo = a.matches(".kpi,.kns"); // foto intera: di vernice c'è solo il numero, sopra
      nuovo(a, a.querySelector(".ai"), solo ? 3 : 1, "--c", t => a.querySelector(solo ? ".no2" : ".kti").after(t));
    });
    D.querySelectorAll("#vos .vov, #vobox .vov").forEach(a => L.has(a) || nuovo(a, a, 2, "--", t => a.prepend(t), [0.05, 0.5, 0.28]));
    contorni();
    D.querySelectorAll(".rf > span").forEach(a => L.has(a) || nuovo(a, a, 2, "--fc", t => a.prepend(t)));
  };
  let att = 0;
  const poi = () => (clearTimeout(att), (att = setTimeout(cerca, 120)));
  new MutationObserver(M => M.some(m => [...m.addedNodes].some(n => n.nodeType === 1 && !n.classList.contains("lq") && !n.classList.contains("lqo"))) && poi()).observe(D.body, { childList: true, subtree: true });
  const pagine = new MutationObserver(() => (casa(), avanti()));
  D.querySelectorAll(".mvp").forEach(p => pagine.observe(p, { attributes: true, attributeFilter: ["class"] }));
  let largo = innerWidth;
  addEventListener("resize", () => {
    if (innerWidth === largo) return;
    largo = innerWidth;
    rifai();
    avanti();
  });
  /* il telefono si riprende la scheda grafica (capita tornando da un'altra app): si torna a metallo.css, senza lasciare niente a metà. Se poi la ridà si ricomincia da capo */
  sup.addEventListener("webglcontextlost", e => {
    e.preventDefault();
    gl = null;
    cancelAnimationFrame(gira);
    gira = 0;
    H.classList.remove("liquido");
    fl.remove();
    occhio.disconnect();
    L.forEach(b => {
      b.tela.remove();
      if (b.perno) b.perno.remove();
      [b.a, b.p].forEach(x => x.classList.remove("lqs", "lqn", "lq3", "lqv"));
    });
    D.querySelectorAll(".lqp").forEach(x => x.classList.remove("lqp"));
    L.clear();
  });
  sup.addEventListener("webglcontextrestored", () => {
    try {
      if (!prepara()) return;
    } catch (e) {
      gl = null;
      return console.warn("liquido", e);
    }
    H.classList.add("liquido");
    casa();
    cerca();
    avanti();
  });
  D.addEventListener("visibilitychange", avanti);
  if (fermo.matches) addEventListener("scroll", avanti, { passive: true });
  (D.fonts ? D.fonts.load("900 condensed 100px Archivo", "0123") : Promise.resolve()).catch(() => {}).then(() => {
    casa();
    cerca();
    avanti();
  });
  window.DRPQ = { quieto, L: () => L, nitido: v => (v && ((nitido = v), rifai()), nitido) };
})();
