/* Droppino fatto di liquido: la scena d'entrata e d'uscita (Luca, 29 dic 2026: "animazioni molto più fighe, una cosa super innovativa").
   È tutto calcolato dalla scheda grafica del telefono: niente video da scaricare. goccia.js la usa se c'è, altrimenti resta la scena semplice.
   DRPL(o, felpa, scritta) -> { via(), stato } oppure null se il telefono non ce la fa. Misure in "larghezze di Droppino", y verso l'alto, zero ai suoi piedi. */
window.DRPL = (() => {
  "use strict";
  const VS = "#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0,1);}";
  const FS = `#version 300 es
precision highp float;
out vec4 o;
uniform vec2 R;      // schermo in pixel
uniform float W,F,T; // larghezza di Droppino, altezza dei piedi, tempo
uniform vec3 B[18];  // gocce: x, y, raggio
uniform float M,V,L,E,P,S,O,Q; // forma, pelle che si apre, lampo, occhi, pozza, onda d'urto, luce, ballo
uniform float H,N; // giallo di Droppina, apertura del varco
uniform sampler2D I,D,X;
vec3 K(vec3 c){float m=min(min(c.r,c.g),c.b);return mix(c,m+(c.g-m)*vec3(1.16,.8,.1),H);}
float h1(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
// per le onde: conti interi, uguali su ogni telefono. Con sin() certi Android danno allo stesso punto due valori diversi e la vernice si spezza in quadrati
precision highp int;
float hi(vec2 p){uvec2 u=uvec2(ivec2(p))*uvec2(1597334677u,3812015801u);uint n=(u.x^u.y)*1597334677u;n=(n^(n>>15))*2246822519u;return float(n>>8)/16777216.;}
float no(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hi(i),hi(i+vec2(1,0)),f.x),mix(hi(i+vec2(0,1)),hi(i+1.),f.x),f.y);}
float sm(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
vec2 corpo(vec2 p){p.x-=Q*.05*p.y*p.y;p.y/=1.+Q*Q*.02;return p;}
float felpa(vec2 p){p=corpo(p);vec2 u=vec2((p.x+.65)/1.3,1.-(p.y+.15)/1.5);float d=texture(D,clamp(u,.004,.996)).r;vec2 f=max(abs(u-.5)-.496,0.);d+=length(f*vec2(1.3,1.5));float b=-p.y-.01;return max(d,b)+max(.05-abs(d-b),0.)*.3;}
float campo(vec2 p){
  float d=9.;
  for(int i=0;i<18;i++){if(B[i].z>.001){vec2 q=p-B[i].xy;d=sm(d,length(q)-B[i].z,.16);}}
  if(M>.001){
    float g=felpa(p)+(1.-V)*(.012*sin(p.y*17.-T*9.)+.01*sin(p.x*21.+T*7.));
    float c=length((p-vec2(0,.42))*vec2(1.,.94))-.3;
    d=sm(d,mix(c,g,M),.12*(1.-M)+.02);
  }
  if(P>.001){vec2 q=p/vec2(P,P*.2);float e=(length(q)-1.)*min(P*.2,.2);e+=.008*sin(p.x*26.-T*10.)*P;d=sm(d,e,mix(.14,.012,V));}
  return d;
}
vec3 fondo(vec2 p){
  float r=length((p-vec2(0,.55))*vec2(.8,.62));
  vec3 c=mix(vec3(.018,.024,.022),vec3(.03,.3,.17),exp(-r*r*1.5)*O);
  float a=atan(p.x,p.y-.55),q=.5+.5*sin(a*9.+T*.7);q*=.5+.5*sin(a*5.-T*1.1+1.);
  c+=vec3(.05,.6,.32)*q*q*O*.42*smoothstep(.3,1.,r)*exp(-r*.9);
  return K(c);
}
vec3 dietro(vec2 p){ // fondo con la scritta: il liquido la piega come una lente
  vec3 c=fondo(p);
  float w=R.x/W;vec2 u=vec2(p.x/w+.5,(p.y-.93)/w/.5);
  if(u.y>0.&&u.y<1.&&u.x>0.&&u.x<1.){float x=texture(X,vec2(u.x,1.-u.y)).a;c=mix(c,K(vec3(.13,.89,.49)*(1.+L)),x);}
  return c;
}
void main(){
  vec2 p=vec2(gl_FragCoord.x-R.x*.5,gl_FragCoord.y-F)/W;
  if(S>.0&&S<3.){vec2 q=(p-vec2(0,.03))*vec2(1.,1.25);float r=length(q),k=r-S;p-=normalize(q+1e-4)*.09*exp(-k*k*90.)*smoothstep(3.,0.,S);}
  vec3 c=dietro(p);
  float d=campo(p),px=1.6/W;
  float br=exp(-max(d,0.)*7.);
  c+=K(vec3(.06,.8,.42))*br*.34*(1.-.5*V);
  if(d<px){
    vec2 e=vec2(.016,0.);
    vec2 g=vec2(campo(p+e)-d,campo(p+e.yx)-d)/e.x;
    float s=clamp(-d/.24,0.,1.),z=sqrt(max(s*(2.-s),0.));
    float mo=no(p*5.+vec2(0,T*1.7))-.5;
    vec3 n=normalize(vec3(g*(1.-z)*1.5+vec2(mo*.6,(no(p*4.5-T)-.5)*.6),.28+z));
    vec3 l=mix(mix(vec3(.02,.36,.18),vec3(.74,.4,.02),H),K(vec3(.13,.89,.49)),clamp(.32+n.y*.42+z*.3,0.,1.));
    l+=K(vec3(.05,.5,.27))*mo*.55*z;
    l=mix(l,dietro(p-n.xy*.22)*1.3+K(vec3(.01,.12,.06)),.34*(1.-z*.4));
    float f=pow(1.-n.z,2.4);
    l+=K(vec3(.35,1.,.68))*f*.62;
    vec3 r=reflect(vec3(0,0,-1),n);
    l+=smoothstep(.85,.94,dot(r,normalize(vec3(-.55,.7,.42))))*vec3(.95);
    l+=smoothstep(.93,.97,dot(r,normalize(vec3(.75,.25,.5))))*vec3(.6);
    l+=smoothstep(.55,.95,r.y*-1.)*K(vec3(.0,.18,.1));
    float A=smoothstep(px,-px,d);
    // la pelle liquida si apre dal basso e sotto c'è lui
    if(V>.001){
      vec2 b=corpo(p);
      vec2 u=vec2(b.x+.5,b.y/1.2);
      float w=b.y+(no(vec2(p.x*7.,T*2.))-.5)*.22+(no(p*17.)-.5)*.05,y=V*1.7-.25;
      float q=smoothstep(y+.012,y-.012,w);
      vec4 im=(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.)?texture(I,vec2(u.x,1.-u.y)):vec4(0);
      im.a*=smoothstep(.0,.07,b.y);
      l=mix(l,im.rgb*im.a+mix(l,dietro(p),V>.999&&b.y>.09?1.:0.)*(1.-im.a),q);
      l+=K(vec3(.55,1.,.75))*exp(-abs(w-y)*34.)*1.1*step(V,.999);
    }
    c=mix(c,l,A);
  }
  // gli occhi si accendono: lama di luce orizzontale
  if(E>.001){
    vec2 q=p-vec2(0,.593);
    for(int i=0;i<2;i++){vec2 k=q-vec2(i==0?-.096:.093,0.);c+=K(vec3(.75,1.,.9))*E*(.012/(abs(k.y)*abs(k.y)*260.+.02+k.x*k.x*.1*3.)+.35*exp(-dot(k,k)*70.))*exp(-abs(k.x)*.9);}
  }
  c+=K(vec3(.7,1.,.85))*L*(.35+.9*exp(-dot(p,p)*1.2));
  c*=1.-.2*dot(gl_FragCoord.xy/R-.5,gl_FragCoord.xy/R-.5)*2.;
  c+=(h1(gl_FragCoord.xy+T)-.5)*.012;
  // il varco: il liquido si buca e di la' c'e' gia' DROP CURIOSITY
  float ve=1.;
  if(N>.001){
    vec2 q=(p-vec2(0,.72))*vec2(1.,.86);
    float a=atan(q.y,q.x),r=length(q)+N*(.035*sin(a*3.+T*3.)+.025*sin(a*7.-T*5.))-N;
    ve=smoothstep(-px,px,r);
    c+=K(vec3(.5,1.,.7))*exp(-max(r,0.)*13.)*.9;
  }
  o=vec4(c*ve,ve);
}`;
  const lin = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a))),
    dol = x => x * x * (3 - 2 * x),
    molla = x => (x <= 0 ? 0 : 1 - Math.exp(-6 * x) * Math.cos(11 * x));
  /* gli schizzi dell'impatto: partono a corona, poi il centro li richiama */
  const SC = Array.from({ length: 17 }, (_, i) => {
    const a = Math.PI * (0.06 + (0.88 * i) / 16),
      f = 0.72 + 0.5 * Math.abs(Math.sin(i * 7.3));
    return [Math.cos(a) * 1.75 * f, Math.sin(a) * 2.3 * f + 0.25, 0.034 + 0.034 * Math.abs(Math.sin(i * 3.1))];
  });
  /* i tempi, in secondi */
  const ENTRA = t => {
    const b = [],
      u = t - 0.46;
    if (t < 0.46) {
      const k = lin(t, 0, 0.46),
        y = 2.4 * (1 - k * k);
      b.push([0, y, 0.085], [0, y + 0.1, 0.05], [0, y + 0.2, 0.026], [0, y + 0.3, 0.013]);
    } else if (t < 1.75)
      SC.forEach(([x, y, r]) => {
        const g = lin(t, 0.95, 1.5) ** 2,
          s = Math.min(u, 0.75);
        b.push([x * s * (1 - 0.32 * s) * (1 - g), (y * s - 2.5 * s * s + 0.04) * (1 - g) + 0.45 * g, r * (1 + 0.6 * g) * (1 - lin(t, 1.55, 1.75))]);
      });
    const bt = Math.max(0, t - 2.05);
    return {
      b,
      M: t < 0.95 ? 0 : 0.001 + 0.999 * dol(lin(t, 1.02, 1.55)),
      V: lin(t, 1.5, 2.12),
      L: t > 0.46 ? Math.exp(-(t - 0.46) * 9) + 0.5 * Math.exp(-(((t - 2.12) * 14) ** 2)) : 0,
      E: t < 2.08 ? 0 : 1.5 * Math.exp(-(t - 2.08) * 3.6) + 0.05,
      P: t < 0.46 ? 0 : 0.62 * molla(u * 0.9),
      S: t < 0.46 ? 0 : u * 2.6,
      O: 0.25 + 0.75 * lin(t, 0.4, 0.9) + 0.35 * Math.max(0, Math.sin(bt * 9.6)) * (bt ? 1 : 0),
      Q: bt ? Math.sin(bt * 9.6) * Math.min(1, bt * 3) * (1 - lin(t, 3.2, 3.36)) : 0,
      k: t > 2.55 && t < 3.02 ? "felice" : "",
      ap: lin(t, 2.08, 2.2)
    };
  };
  const ESCE = t => {
    const m = lin(t, 1.28, 1.72),
      su = lin(t, 2.02, 2.5),
      b = [];
    if (t > 1.5) {
      const r = 0.24 * lin(t, 1.5, 1.8) - 0.12 * su,
        y = 0.3 + 3.2 * su * su;
      b.push([0, y, r], [0, y - 0.16 * su, r * 0.7], [0, y - 0.32 * su, r * 0.45], [0, y - 0.48 * su, r * 0.22]);
      for (let i = 0; i < 6; i++) {
        const a = i * 1.05 + t * 7,
          q = 0.5 * (1 - lin(t, 1.5, 2));
        if (q > 0.02) b.push([Math.cos(a) * q, 0.35 + Math.sin(a) * q * 0.7, 0.05]);
      }
    }
    return {
      b,
      M: t > 0.63 && t < 1.72 ? 1 - dol(m) : 0,
      V: 1 - lin(t, 0.92, 1.36),
      L: 0.4 * Math.exp(-(((t - 2.08) * 12) ** 2)),
      E: t < 0.9 ? 0.05 : 0.9 * Math.exp(-(((t - 0.95) * 9) ** 2)),
      P: 0.62 * molla(lin(t, 0.6, 1.5)) * (1 - dol(lin(t, 1.75, 2.1))),
      S: t < 2.02 ? 0 : (t - 2.02) * 3,
      O: 1 - lin(t, 2.1, 2.6),
      Q: Math.sin(t * 9.6) * lin(t, 0.55, 0.7) * (1 - lin(t, 0.8, 0.95)),
      k: t < 0.62 ? "" : t < 1.02 ? "occhiolino" : "dorme",
      ap: 1
    };
  };
  /* Droppina (Luca, 29 dic 2026: "la stessa identica animazione, ma ti porta in tutto un altro mondo"): stessa entrata, poi torna liquida, allaga lo schermo e dentro si apre il varco. VARCO = quando si può cambiare pagina sotto, FINE = quando togliere tutto */
  const TUFFO = t => {
    const s = ENTRA(Math.min(t, 3.36)),
      a = lin(t, 3.16, 3.9);
    if (t < 3.1) return s;
    return {
      ...s,
      b: a ? [[0, 0.5 + 0.25 * a, 0.12 + 4.2 * a * a * a]] : [],
      V: 1 - dol(lin(t, 3.12, 3.5)),
      M: t < 3.95 ? 1 : 0.002,
      P: 0.62 + 1.6 * a * a,
      Q: 0,
      k: "felice",
      L: 0.45 * Math.exp(-(((t - 3.86) * 9) ** 2)),
      S: t < 4.12 ? 0 : (t - 4.12) * 3,
      N: 2.3 * lin(t, 4.08, 4.95) ** 1.5
    };
  };
  const img = u =>
    new Promise((ok, no) => {
      const i = new Image();
      i.onload = () => ok(i);
      i.onerror = no;
      i.src = u;
    });
  const FO = {};
  const forma = (n = "forma") => (FO[n] = FO[n] || img(`goccia/${n}.png?v=1`));
  /* la scritta, una lettera alla volta; "|" va a capo e ogni riga riempie la larghezza */
  const scritta = (x, t, S, esce) => {
    const c = x.canvas,
      w = c.width,
      h = c.height,
      R = S.split("|"),
      passo = R.length > 1 ? 0.032 : esce ? 0.06 : 0.055;
    x.clearRect(0, 0, w, h);
    x.fillStyle = "#000";
    x.textBaseline = "alphabetic";
    /* su uno schermo largo e basso la scritta su due righe si stringe, sennò esce in alto */
    const lui = Math.min(innerWidth * 0.74, innerHeight * 0.42, 380),
      largo = R.length > 1 ? Math.min(0.94, ((innerHeight * 0.76 - lui * 0.85 - 16) / innerWidth) * 2.25) : 0.94;
    let y = h * 0.93,
      i = S.length - R.length + 1;
    for (const riga of R.reverse()) {
      const z = Math.min((h * 0.92) / (R.length > 1 ? 1.45 : 1), (w * 1.2) / riga.length);
      x.font = `900 ${z}px ${getComputedStyle(document.body).fontFamily}`;
      if ("fontStretch" in x) x.fontStretch = "expanded";
      const L = [...riga].map(l => x.measureText(l).width * 0.95),
        tot = L.reduce((a, b) => a + b, 0),
        k = Math.min(1, (w * largo) / tot);
      let p = (w - tot * k) / 2;
      i -= riga.length;
      [...riga].forEach((l, n) => {
        const j = i + n,
          a = esce ? molla((t - 0.42 - j * passo) * 1.3) * (1 - lin(t, 1.7 + j * passo * 0.66, 1.95 + j * passo * 0.66)) : molla((t - 0.72 - j * passo) * 1.3);
        if (a > 0.01) {
          x.save();
          x.translate(p + (L[n] * k) / 2, y);
          x.scale(k * (0.7 + 0.3 * a), k * a);
          x.globalAlpha = Math.min(1, a * 1.6);
          x.fillText(l, -L[n] / 2 / 0.95, 0);
          x.restore();
        }
        p += L[n] * k;
      });
      y -= z * k * 0.72 + h * 0.05;
    }
  };
  /* l'uscita si ferma un attimo sulla scritta, così si fa in tempo a leggerla (RESTA = quanto) */
  const RESTA = 0.55,
    indugia = t => (t < 1.05 ? t : t < 1.4 + RESTA ? 1.05 + ((t - 1.05) * 0.35) / (0.35 + RESTA) : t - RESTA);
  return {
    pronta: () => forma().catch(() => {}),
    /* ina: true = Droppina, "lui" = la stessa scena in verde, che allaga e si apre sul DROP */ avvia: async (o, src, S, OC, esce, ina) => {
      const c = document.createElement("canvas"),
        gl = c.getContext("webgl2", { alpha: !!ina, antialias: false, powerPreference: "high-performance" });
      if (!gl) return null;
      const fine = () => gl.getExtension("WEBGL_lose_context")?.loseContext();
      try {
        const [a, d] = await Promise.all([img(src), forma(ina === true ? "forma-ina" : "forma")]);
        const pr = gl.createProgram();
        for (const [k, s] of [
          [gl.VERTEX_SHADER, VS],
          [gl.FRAGMENT_SHADER, FS]
        ]) {
          const z = gl.createShader(k);
          gl.shaderSource(z, s);
          gl.compileShader(z);
          gl.attachShader(pr, z);
        }
        gl.linkProgram(pr);
        if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw gl.getProgramInfoLog(pr) || [...gl.getAttachedShaders(pr)].map(z => gl.getShaderInfoLog(z)).join();
        gl.useProgram(pr);
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        gl.enableVertexAttribArray(gl.getAttribLocation(pr, "a"));
        gl.vertexAttribPointer(gl.getAttribLocation(pr, "a"), 2, gl.FLOAT, false, 0, 0);
        const U = n => gl.getUniformLocation(pr, n),
          tex = (k, s) => {
            gl.activeTexture(gl.TEXTURE0 + k);
            gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
            gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
            for (const w of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, w, gl.CLAMP_TO_EDGE);
            for (const w of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, w, gl.LINEAR);
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, s);
          };
        const x = document.createElement("canvas").getContext("2d");
        x.canvas.width = Math.min(1600, innerWidth * Math.min(2, devicePixelRatio));
        x.canvas.height = x.canvas.width / 2;
        /* lui con gli occhi disegnati sopra: la felpa e lo sguardo sono un'immagine sola */
        const y = document.createElement("canvas").getContext("2d");
        y.canvas.width = 460;
        y.canvas.height = 552;
        let faccia = "";
        const lui = (k, ap) => {
          const f = k + ap.toFixed(2);
          if (f === faccia) return false;
          faccia = f;
          y.clearRect(0, 0, 460, 552);
          y.shadowBlur = 0;
          y.drawImage(a, 0, 0, 460, 552);
          if (ap > 0.02)
            for (const [cx, v, kk] of [
              [186, -1, k === "occhiolino" ? "" : k],
              [273, 1, k === "occhiolino" ? "felice" : k]
            ]) {
              y.save();
              y.translate(cx, 280);
              y.scale(v, ap);
              y.shadowColor = "rgba(255,255,255,.75)";
              y.shadowBlur = 16;
              y.fillStyle = "#fff";
              y.fill(new Path2D(OC[kk] || OC[""]));
              y.restore();
            }
          return true;
        };
        lui("", 0);
        tex(0, y.canvas);
        /* la sagoma in numeri con la virgola, ammorbidita: coi soli 256 livelli i riflessi venivano seghettati */
        {
          const k = document.createElement("canvas").getContext("2d", { willReadFrequently: true }),
            w = (k.canvas.width = d.width),
            h = (k.canvas.height = d.height);
          k.drawImage(d, 0, 0);
          const p = k.getImageData(0, 0, w, h).data;
          let f = Float32Array.from({ length: w * h }, (_, i) => (p[i * 4] - 128) / 400);
          for (let g = 0; g < 4; g++) {
            const s = g % 2 ? w : 1;
            f = f.map((v, i) => (v * 2 + (f[i - s] ?? v) + (f[i + s] ?? v) + (f[i - 2 * s] ?? v) + (f[i + 2 * s] ?? v)) / 6);
          }
          tex(1, d);
          gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, w, h, 0, gl.RED, gl.FLOAT, f);
        }
        tex(2, x.canvas);
        ["I", "D", "X"].forEach((n, i) => gl.uniform1i(U(n), i));
        const u = Object.fromEntries(["R", "W", "F", "T", "B", ..."MVLEPSOQHN"].map(n => [n, U(n)]));
        /* nitidezza che si adatta: se il telefono fatica, scende da sola */
        let q = Math.min(devicePixelRatio, 1.75),
          vivo = true,
          t0 = 0,
          prima = 0,
          lenti = 0;
        const dim = () => {
          c.width = Math.round(innerWidth * q);
          c.height = Math.round(innerHeight * q);
          gl.viewport(0, 0, c.width, c.height);
        };
        dim();
        const G = new Float32Array(54);
        const f = ora => {
          if (!vivo) return;
          t0 = t0 || ora;
          if (prima && ora - prima > 30 && ++lenti > 3 && q > 0.8) {
            lenti = 0;
            q *= 0.72;
            dim();
          }
          prima = ora;
          const t = esce && !ina ? indugia((ora - t0) / 1e3) : (ora - t0) / 1e3,
            s = (ina ? TUFFO : esce ? ESCE : ENTRA)(t);
          if (t < 2.4) {
            scritta(x, t, S, esce);
            gl.activeTexture(gl.TEXTURE2);
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, x.canvas);
          }
          if (lui(s.k, s.ap)) {
            gl.activeTexture(gl.TEXTURE0);
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, y.canvas);
          }
          G.fill(0);
          s.b.slice(0, 18).forEach((g, i) => G.set(g, i * 3));
          gl.uniform2f(u.R, c.width, c.height);
          gl.uniform1f(u.W, Math.min(innerWidth * 0.74, innerHeight * 0.42, 380) * q);
          gl.uniform1f(u.F, innerHeight * 0.24 * q);
          gl.uniform1f(u.T, t);
          gl.uniform1f(u.H, ina === true ? 1 : 0);
          gl.uniform1f(u.N, s.N || 0);
          gl.uniform3fv(u.B, G);
          for (const k of "MVLEPSOQ") gl.uniform1f(u[k], s[k]);
          gl.drawArrays(gl.TRIANGLES, 0, 3);
          requestAnimationFrame(f);
        };
        c.className = "gs-l";
        o.prepend(c);
        requestAnimationFrame(f);
        return () => {
          vivo = false;
          fine();
        };
      } catch (e) {
        console.warn("liquido", e);
        fine();
        return null;
      }
    },
    prontaIna: () => Promise.all([forma("forma-ina"), img("goccia/droppina.webp?v=1")]).catch(() => {}),
    VARCO: 3.98,
    FINE: 4.95,
    RESTA,
    ENTRA,
    ESCE,
    TUFFO
  };
})();
