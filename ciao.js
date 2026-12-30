/* Sigla di chiusura (Luca, 30 dic 2026: "un tasto chiudi app, simpatico da trovare"; poi "l'animazione è un po' triste, fai un saluto carino, tipo ci vediamo alla prossima").
   Parte dai due che sbirciano in Home tra Pop-Punk e Lava (#chiudi). La Home si chiude a goccia, saltano su loro due e salutano con la mano, un tuffo, e lo schermo si chiude a goccia sul nero.
   Poi prova a chiudere davvero la finestra: il browser lo permette solo se non hai ancora cambiato pagina. Se no resta nero come un'app chiusa, con una goccina: toccata, o tornando nell'app, si riapre.
   Il liquido è parente di quello di intro.js (scia, goccia, luci). Si carica solo quando il tasto si avvicina allo schermo. */
(() => {
  "use strict";
  const D = document,
    VS = `#version 300 es
in vec2 a;void main(){gl_Position=vec4(a,0,1);}`,
    /* misure: 1 = il lato S dello schermo, zero al centro, y verso l'alto */
    FS = `#version 300 es
precision highp float;
out vec4 o;
uniform vec2 R;
uniform float S,T;
uniform float Q,C,F,U; // turbine: larghezza e giro; lampo; onda d'urto
uniform vec3 Z;            // la goccia che chiude lo schermo: grandezza, quanto è piena, altezza
uniform vec4 N;            // il buco a goccia da cui si vede la Home: centro, grandezza, bordo
uniform vec4 P[2];         // Droppino e Droppina: dove poggiano, larghezza, inclinazione
uniform vec4 M[2];         // il braccio: gomito, mano
uniform float E;           // occhi: riga dell'immagine (1 aperti, 2 che sorridono)
uniform float V;           // quanto si vedono le braccia
uniform sampler2D I;
float h1(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
float no(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}
float sm(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
vec3 K(vec3 c,float h){float m=min(min(c.r,c.g),c.b);return mix(c,m+(c.g-m)*vec3(1.16,.8,.1),h);}
float scia(vec2 p,int i){
  p=mat2(.966,.259,-.259,.966)*p;p.y*=1.28;p.x=-p.x;
  if(length(p)>Q+.25)return length(p)-Q;
  float r=length(p)+1e-4,f=float(i),l=log(r),a=atan(p.y,p.x)*.159155;
  float k=a+.6*l-C+f*.5+(no(p*5.+vec2(T*1.3,f*7.))-.5)*.2*smoothstep(.03,.2,r);
  float g=no(vec2(cos((a-C)*6.2832),sin((a-C)*6.2832))*2.2+vec2(f*9.,l*2.6)),u=(Q-r)*.3;
  float e=abs(fract(k)-.5)*r/.62-min(r*(.055+.25*g*g),u);
  float h=no(vec2(cos((a-C)*6.2832),sin((a-C)*6.2832))*3.+vec2(f*5.+3.,l*4.));
  e=min(e,abs(fract(k+.17)-.5)*r/.62-min(r*(.075*h-.022),u));
  return max(e,r-Q)*.8;
}
float goccia(vec2 p){
  const float b=.52,a=.8542;p.x=abs(p.x);
  float k=dot(p,vec2(-b,a));
  if(k<0.)return length(p)-.74;
  if(k>a*1.423)return length(p-vec2(0,1.423));
  return dot(p,vec2(a,b))-.74;
}
float cap(vec2 p,vec2 a,vec2 b,float r,float s){vec2 q=p-a,d=b-a;float h=clamp(dot(q,d)/max(dot(d,d),1e-5),0.,1.);return length(q-d*h)-mix(r,s,h);}
vec2 campo(vec2 p){ // distanza dal liquido, e quale dei due colori vince: non si toccano mai
  vec2 v=vec2(9.);
  if(Q>.001)v=vec2(scia(p,0),scia(p,1));
  float c=v.x-v.y,d=max(min(v.x,v.y),.007-abs(c)*.5);
  if(N.w>.0001){float e=abs(goccia((p-N.xy)/N.z)*N.z-N.w*.5)-N.w*(.8+.35*sin(atan(p.y-N.y,p.x-N.x)*5.+T*8.));d=sm(d,e,.07);c=mix(c,-p.x*.0-1.,smoothstep(.02,-.02,e));}
  return vec2(d,c);
}
vec3 liquido(vec3 c,vec2 p,float px,float me){
  vec2 k=campo(p);float d=k.x,h=smoothstep(-.1,.1,k.y);
  c+=K(vec3(.06,.8,.42),h)*exp(-max(d,0.)*13.)*.3*me;
  h=smoothstep(-.004,.004,k.y);
  if(d<px){
    const vec2 e=vec2(.006,0.);
    vec2 g=vec2(campo(p+e).x-d,campo(p+e.yx).x-d)/e.x;
    float s=clamp(-d/.05,0.,1.),z=sqrt(max(s*(2.-s),0.)),pf=smoothstep(0.,.5,-d);
    float mo=no(p*9.+vec2(0,T*1.7))-.5;
    vec3 n=normalize(vec3(g*(1.-z)*1.5+vec2(mo,no(p*8.-T)-.5)*.6,.28+z));
    vec3 l=mix(mix(vec3(.02,.36,.18),vec3(.74,.4,.02),h),K(vec3(.13,.89,.49),h),clamp(.32+n.y*.42+z*.34-pf*.7,0.,1.));
    l+=K(vec3(.05,.5,.27),h)*mo*.5*z;
    l+=K(vec3(.35,1.,.68),h)*pow(1.-n.z,2.4)*.55;
    vec3 r=reflect(vec3(0,0,-1),n);float lu=smoothstep(.03,.3,s)*(1.-pf);
    l+=lu*smoothstep(.85,.94,dot(r,normalize(vec3(-.55,.7,.42))))*.95;
    l+=lu*smoothstep(.93,.97,dot(r,normalize(vec3(.75,.25,.5))))*.6;
    c=mix(c,l*(1.-pf*.55),smoothstep(px,-px,d));
  }
  return c;
}
void main(){
  vec2 p=(gl_FragCoord.xy-R*.5)/S;float px=1.5/S,ho=9.;
  if(U>0.&&U<2.5){float r=length(p),k=r-U;p-=normalize(p+1e-4)*.04*exp(-k*k*120.)*(1.-U/2.5);}
  if(N.z>.0001)ho=goccia((p-N.xy)/N.z)*N.z;
  if(ho<-px){o=vec4(0);return;}
  float r=length((p-vec2(0,.02))*vec2(.9,.75));
  vec3 c=vec3(.031,.041,.037)+vec3(.02,.24,.13)*exp(-r*r*5.);
  if(Q>.001||N.w>.0001)c=liquido(c,p,px,1.);
  for(int i=0;i<2;i++){
    float z=P[i].z,h=float(i),sx=h*2.-1.;if(z<.01)continue;
    vec2 q=p-P[i].xy;float n=sin(P[i].w),m=cos(P[i].w);q=mat2(m,-n,n,m)*q/z;
    c*=1.-.55*exp(-dot(q-vec2(0,.5),q-vec2(0,.5))*4.);
    // il braccio: liquido del suo colore, con la mano a goccia
    if(V>.01){
      vec2 a=vec2(sx*.3,.2);float d=min(cap(q,a,M[i].xy,.115,.075),1.);
      d=sm(d,cap(q,M[i].xy,M[i].zw,.075,.06),.05);
      vec2 w=q-M[i].zw,v=normalize(M[i].zw-M[i].xy);w=vec2(dot(w,vec2(v.y,-v.x)),dot(w,v));
      d=sm(d,goccia((w-vec2(0,.05))/.135)*.135,.045);d+=(1.-V)*.14;
      float s=clamp(-d/.085,0.,1.),y=sqrt(s*(2.-s));
      vec3 l=mix(mix(vec3(.02,.3,.15),vec3(.66,.38,.02),h),K(vec3(.16,.84,.46),h),clamp(.22+y*.7+w.y*.5-w.x*.9,0.,1.));
      l+=smoothstep(.055,.0,length(w-vec2(-.035,.075)))*.7;
      c=mix(c,l,smoothstep(px/z,-px/z,d));
    }
    vec2 u=vec2(q.x+.5,q.y/1.2);
    if(u.x>.004&&u.x<.996&&u.y>.004&&u.y<.996){
      float b=1.-u.y,rg=E;
      vec4 im=texture(I,vec2((u.x+h)*.5,(rg+b)/3.));
      vec3 t=im.rgb;
      c=mix(c,t*1.05,im.a*smoothstep(0.,.12,u.y));
    }
  }
  c+=vec3(.8,1.,.8)*F*(.3+1.2*exp(-dot(p,p)*7.));
  if(Z.x<8.){ // si chiude a goccia sul nero, con l'orlo di liquido; alla fine la goccia è piena
    float g=max(Z.x,.0001),d=goccia((p-vec2(0,Z.z))/g)*g,l=.012+.05*min(g,1.),n=no(p*7.+T*2.);
    vec3 v=mix(vec3(.03,.42,.22),vec3(.2,.95,.55),clamp(.5+(p.y-Z.z)/g*.45,0.,1.));
    v+=smoothstep(g*.3,0.,length(p-vec2(-g*.27,Z.z+g*.14)))*.55*Z.y;
    c=mix(c,v,max(Z.y,smoothstep(-l*(1.+n),-l*(.6+n),d))*step(.002,Z.x));
    c=mix(c,vec3(.05,.55,.3)*exp(-max(d,0.)*mix(9.,30.,Z.y))*.35*min(1.,Z.x*20.),smoothstep(-px,px,d));
    if(N.w>.0001)c=liquido(c,p,px,1.);
  }
  c+=(h1(gl_FragCoord.xy+T)-.5)*.012*step(8.,Z.x);
  float a=smoothstep(-px,px,ho);
  o=vec4(clamp(c,0.,1.)*a,a);
}`;
  const lin = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a))),
    dol = x => x * x * (3 - 2 * x),
    molla = x => (x <= 0 ? 0 : 1 - Math.exp(-5.5 * x) * Math.cos(10 * x));
  /* in secondi: la Home è chiusa, saltano su, il tuffo, schermo nero. SVEGLIA = quanto dura la riapertura */
  const CHIUSA = 0.36,
    TUFFO = 2.05,
    NERO = 2.62,
    FINE = 2.95,
    SVEGLIA = 0.6,
    FRASI = ["CI VEDIAMO|ALLA PROSSIMA", "SEE YOU|SOON"];
  /* t = scena, s = riapertura da 0 a 1 */
  const scena = (t, s, W, H, S) => {
    const alto = H / S / 2,
      saluto = dol(lin(t, 0.62, 0.8)) * (1 - lin(t, TUFFO - 0.12, TUFFO + 0.05)),
      nz = s ? 0.06 * molla(lin(s, 0, 0.3)) + 3.1 * lin(s, 0.15, 1) ** 2.4 : 3.1 * (1 - lin(t, 0, CHIUSA)) ** 2.2,
      bordo = s ? 0.05 * lin(s, 0, 0.15) + 0.05 * lin(s, 0.15, 0.7) : 0.1 * lin(t, 0, 0.08) * (1 - lin(t, CHIUSA - 0.04, CHIUSA + 0.08));
    const P = [],
      M = [];
    [0, 1].forEach(i => {
      const v = i ? 1 : -1,
        su = molla(lin(t, 0.34 + i * 0.09, 0.98 + i * 0.09)),
        /* a tempo, uno su e una giù: saltellano mentre salutano */ sal = Math.abs(Math.sin(t * 7.4 + i * 1.57)) * saluto,
        o = Math.sin(t * 15 + i * 1.1) * saluto,
        k = Math.max(0, t - TUFFO - i * 0.06),
        /* il tuffo: si abbassano, saltano, giù a testa in giù */ salto = k ? 2.6 * k - 9.4 * k * k : -0.05 * dol(lin(t, TUFFO - 0.16, TUFFO)),
        a = 0.12 + 0.46 * o;
      P.push(v * (0.215 + 0.35 * k), -0.38 + 0.055 * sal + salto, 0.43 * su * (1 + 0.03 * sal), v * (0.05 * Math.sin(t * 7.4 + i) * saluto + 3.4 * k));
      M.push(v * 0.45, 0.42, v * (0.45 + Math.sin(a) * 0.27), 0.42 + Math.cos(a) * 0.27);
    });
    /* chiude lo schermo, resta un attimo una goccia piena, scoppia; se la finestra non si è chiusa ricompare piccola e respira */
    const c = lin(t, TUFFO + 0.12, NERO),
      f = Math.max(0, t - FINE - 0.35);
    let z = t < TUFFO + 0.12 ? 9 : 0.052 + (alto * 1.5 + 0.8) * (1 - c) ** 2.6;
    if (t > NERO + 0.08) z = 0.052 * (1 + 0.5 * lin(t, NERO + 0.08, NERO + 0.16)) * (1 - lin(t, NERO + 0.16, NERO + 0.26));
    if (f > 0) z = 0.034 * molla(f) * (1 + 0.06 * Math.sin(f * 2.2)) * (1 - lin(s, 0, 0.12));
    return {
      P,
      M,
      V: saluto,
      E: 2,
      Q: 0.7 * dol(lin(t, 0.08, 0.6)) * (1 - dol(lin(t, 0.75, 1.5))),
      C: -2.4 * t - 1.6 * (1 - Math.exp(-3 * t)),
      F: 0.6 * (t < CHIUSA ? 0 : Math.exp(-(t - CHIUSA) * 14)),
      U: t > CHIUSA && t < CHIUSA + 0.7 ? (t - CHIUSA) * 3.8 : 0,
      Z: [z, dol(lin(t, NERO - 0.16, NERO - 0.02)), -0.02],
      N: [0, 0, nz, nz > 0.001 ? bordo : 0]
    };
  };

  let o = null;
  const ciao = () => {
    if (o) return;
    o = D.createElement("div");
    const io = o,
      nf = D.createElement("style"),
      prima = D.activeElement,
      calmo = matchMedia("(prefers-reduced-motion:reduce)").matches;
    o.id = "ciao";
    o.tabIndex = 0;
    o.setAttribute("role", "button");
    o.setAttribute("aria-label", "DRP è chiusa. Tocca per riaprirla");
    nf.textContent = "body{overflow:hidden!important}";
    /* anche la barra del telefono diventa nera */
    const tc = D.querySelector("meta[name=theme-color]"),
      tc0 = tc && tc.content;
    if (tc) tc.content = "#000000";
    D.head.appendChild(nf);
    let via = false,
      spenta = false,
      sveglia = 0,
      nascosta = false,
      ferma = () => {},
      riparti = () => {};
    const togli = () => {
      if (via) return;
      via = true;
      ferma();
      io.remove();
      nf.remove();
      if (tc) tc.content = tc0;
      o = null;
      removeEventListener("hashchange", togli);
      removeEventListener("popstate", togli);
      D.removeEventListener("visibilitychange", torna);
      if (prima && prima.focus) prima.focus({ preventScroll: true });
    };
    /* un tocco: se è chiusa si riapre, se la sigla è ancora a metà si torna subito alla Home */
    const tocco = () => {
      if (via || sveglia) return;
      sveglia = 1;
      if (!spenta) {
        io.style.pointerEvents = "none";
        io.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: "forwards" });
        return setTimeout(togli, 210);
      }
      riparti();
    };
    /* chi esce dall'app e poi torna li trova che si riapre da sola */
    const torna = () => {
      if (D.hidden) nascosta = true;
      else if (nascosta) spenta ? tocco() : togli();
    };
    /* la sigla è finita: si prova a chiudere davvero. Il browser lo permette solo in certi casi, sennò non succede niente */
    const fine = () => {
      spenta = true;
      try {
        window.close();
      } catch (_) {}
    };
    o.addEventListener("click", tocco);
    o.addEventListener("keydown", e => {
      if (e.key === "Tab") return e.preventDefault();
      if (/^(Enter| |Escape)$/.test(e.key)) {
        e.preventDefault();
        tocco();
      }
    });
    addEventListener("hashchange", togli);
    addEventListener("popstate", togli);
    D.addEventListener("visibilitychange", torna);
    const piatta = () => {
      if (via) return;
      ferma();
      io.className = "pi";
      io.innerHTML = "<b></b><b></b>";
      scrivi();
      const a = setTimeout(() => {
        io.classList.add("no");
        setTimeout(fine, 500);
      }, 1700);
      ferma = () => clearTimeout(a);
      riparti = () => {
        io.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: "forwards" });
        setTimeout(togli, 310);
      };
    };
    /* il saluto scritto: due righe, una del colore di lui e una del colore di lei, lettera per lettera */
    const scritta = D.createElement("div");
    scritta.className = "ci-t";
    scritta.setAttribute("aria-hidden", "true");
    const frase = FRASI[Math.random() < 0.7 ? 0 : 1];
    let n0 = 0;
    scritta.innerHTML = frase
      .split("|")
      .map(r => `<p>${[...r].map(l => `<i style="--i:${n0++}">${l === " " ? "&nbsp;" : l}</i>`).join("")}</p>`)
      .join("");
    const scrivi = () => {
      io.appendChild(scritta);
      const S = Math.min(innerWidth, innerHeight * 0.64);
      scritta.style.top = innerHeight / 2 - S * 0.34 + "px";
      [...scritta.children].forEach(p => {
        p.style.fontSize = "100px";
        p.style.fontSize = Math.min(S * 0.2, ((S * 0.92) / p.offsetWidth) * 100) + "px";
      });
    };
    D.body.appendChild(o);
    o.focus({ preventScroll: true });
    if (calmo) return piatta();
    const c = D.createElement("canvas");
    o.appendChild(c);
    let gl = null;
    try {
      gl = c.getContext("webgl2", { alpha: true, antialias: false, powerPreference: "high-performance" });
      if (!gl) throw "senza webgl2";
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
      if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw [...gl.getAttachedShaders(pr)].map(z => gl.getShaderInfoLog(z)).join() + gl.getProgramInfoLog(pr);
      gl.useProgram(pr);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(gl.getAttribLocation(pr, "a"));
      gl.vertexAttribPointer(gl.getAttribLocation(pr, "a"), 2, gl.FLOAT, false, 0, 0);
      const u = Object.fromEntries([..."RSTQCFUNPMEVIZ"].map(n => [n, gl.getUniformLocation(pr, n)]));
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      for (const w of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, w, gl.CLAMP_TO_EDGE);
      for (const w of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, w, gl.LINEAR);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      let W = 1,
        H = 1,
        S = 1,
        nit = 1,
        t = 0,
        te = 0,
        ultimo = 0,
        lenti = 0,
        fermo = 0,
        scritto = false,
        n = 0;
      const misure = (w, h) => {
        W = innerWidth;
        H = innerHeight;
        S = Math.min(W, H * 0.64);
        c.width = w || Math.round(W * nit);
        c.height = h || Math.round(H * nit);
        gl.viewport(0, 0, c.width, c.height);
      };
      const disegna = (t, s) => {
        const z = scena(t, s, W, H, S);
        gl.uniform2f(u.R, c.width, c.height);
        gl.uniform1f(u.S, (S * c.width) / W);
        gl.uniform1f(u.T, t);
        for (const k of "QCFUVE") gl.uniform1f(u[k], z[k]);
        gl.uniform3fv(u.Z, z.Z);
        gl.uniform4fv(u.N, z.N);
        gl.uniform4fv(u.P, z.P);
        gl.uniform4fv(u.M, z.M);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      };
      ferma = () => {
        cancelAnimationFrame(n);
        removeEventListener("resize", ridi);
        c.removeEventListener("webglcontextlost", persa);
        const x = gl.getExtension("WEBGL_lose_context");
        if (x) x.loseContext();
        ferma = () => {};
      };
      const persa = () => (sveglia ? togli() : (c.remove(), piatta())),
        ridi = () => {
          misure();
          disegna(t, te);
        };
      c.addEventListener("webglcontextlost", persa);
      addEventListener("resize", ridi);
      /* la misura, come nell'intro: la scena in piccolo, poi si sceglie la nitidezza */
      misure();
      if (window.DRPNIT) nit = window.DRPNIT;
      else {
        const k = Math.min(1, Math.sqrt(4e5 / (W * H))),
          uno = new Uint8Array(4);
        misure(Math.round(W * k), Math.round(H * k));
        let ms = 1e9;
        for (let i = 0; i < 3 && (i < 1 || ms < 60); i++) {
          const a = performance.now();
          disegna(0.7 + i * 0.1, 0);
          gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, uno);
          ms = Math.min(ms, performance.now() - a);
        }
        nit = Math.min(devicePixelRatio, 2, k * Math.sqrt(8 / Math.max(ms, 0.3)));
        if (nit < 0.6) throw "lento " + ms.toFixed(1);
      }
      misure();
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      const giro = ora => {
        if (via) return;
        n = requestAnimationFrame(giro);
        const dt = ultimo ? ora - ultimo : 0;
        /* da chiusa bastano 30 fotogrammi al secondo; dopo mezzo minuto restano fermi, così la batteria riposa */
        if (spenta && !sveglia) {
          if (dt < 30) return;
          if ((fermo += dt) > 3e4) return cancelAnimationFrame(n);
        } else if (dt > 42 && ++lenti > 3 && nit > 0.6) {
          lenti = 0;
          nit *= 0.75;
          misure();
        }
        ultimo = ora;
        const s = Math.min(dt, 60) / 1e3;
        t += s; /* Luca: "una chiusura veloce": tre secondi in tutto */
        if (!scritto && t > 0.5) {
          scritto = true;
          scrivi();
        }
        if (t > TUFFO) scritta.classList.add("via");
        if (spenta && sveglia) te += s / SVEGLIA;
        disegna(t, Math.min(1, te));
        if (te >= 1) return togli();
        if (!spenta && t > FINE) fine();
      };
      riparti = () => {
        cancelAnimationFrame(n);
        ultimo = 0;
        n = requestAnimationFrame(giro);
      };
      const im = new Image();
      im.onload = () => {
        if (via || c.parentNode !== io) return;
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
        n = requestAnimationFrame(giro);
      };
      im.onerror = piatta;
      im.src = "goccia/facce.webp?v=1";
    } catch (e) {
      console.info("ciao semplice:", e);
      c.remove();
      piatta();
    }
  };
  window.DRPCIAO = ciao;
  new Image().src = "goccia/facce.webp?v=1";
})();
