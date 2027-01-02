/* BANNER DI BUON ANNO (Luca, 31 dic 2026): in cima alla Home al posto del singolo in vetrina, fino a venerdì 8 gennaio 2027 compreso, ora italiana (Luca, 1 gen: "facciamo durare una settimana"). Poi torna da solo il banner di sempre.
   È una scena con un inizio: la goccia di DRP cade dal logo nel lago di vernice, dallo schizzo escono il 2027 e i tre artisti, poi resta viva e calma ("deve essere la grafica più figa che abbiamo fatto").
   I numeri sono in 3D vero (Blender): anno/l-*.webp è l'immagine, anno/n-*.webp dice da che parte guarda ogni punto, così la luce ci si muove sopra. Il resto (lago, riflessi, schizzi) lo calcola la scheda grafica.
   Le tre foto sono quelle ufficiali dei canali YouTube degli artisti e si caricano da lì: nel repo ci sono solo le sagome (anno/m-*.webp).
   Passata la festa si possono togliere questo file, auguri.css, la cartella anno/ e le righe "auguri" in app.js e index.html. */
(() => {
  const FINE = Date.parse("2027-01-09T00:00:00+01:00"),
    yt = i => `https://yt3.googleusercontent.com/${i}=s1024-c-k-c0x00ffffff-no-rj`;
  /* dal più lontano al più vicino. x, y = centro della foto (zero al centro della scena, sul pelo della vernice, y in su), l = lato; ombra = dove comincia e quanto dura l'ombra in basso, e quanta luce resta */
  const CHI = [
    /* Olly viene dalla copertina ufficiale di "Olly racconta TUTTA VITA" (canale VEVO): quella del canale è sgranata e accanto agli altri due si vedeva (Luca, 1° gennaio). taglio = quadrato preso dalla foto: x, y, lato */
    { n: "Olly", f: "olly", x: -3, y: 349, l: 236, da: 0.7, a: 0.86, resta: 0.1, t: 1.95, taglio: [574, 20, 420], foto: "https://i.ytimg.com/vi/r0wkOyUcSuc/maxresdefault.jpg" },
    { n: "ANNA", f: "anna", x: -100, y: 203, l: 352, da: 0.55, a: 0.95, resta: 0.12, t: 1.5, yt: "DxmCUtAFGeyEOmPHdzuWHNucbbKv10LRHtdUfILU1MiGse2mbwaThOKlYLzxjRFHBSAc2t0s" },
    { n: "22simba", f: "22simba", x: 98, y: 203, l: 357, da: 0.55, a: 0.95, resta: 0.12, t: 1.7, yt: "86dZkpWUTfA9xGE5AOHhPSbOrlIYPvOt0WTxRrNcCvWtspHYvILLFvvmpwNrjhFI-Z5nVdHLAg" }
  ];
  /* i numeri: sinistra, alto, destra, basso, nelle stesse misure; st = come si spostano nella scena larga del computer */
  const LET = {
    20: { q: [-182.4, 517.8, 185.6, 251.8], st: [-338, -312] },
    27: { q: [-221.6, 255.3, 225.5, -5.2], st: [326, 0] },
    buon: { q: [-100.3, 549.9, 100.8, 477.2], st: [-424, -258] }
  };
  /* gocce ferme a mezz'aria: x, y, raggio, sfocatura, oro */
  const GOCCE = [
    [-168, 436, 13, 0.55, 0], [172, 505, 9, 0.3, 0], [186, 392, 15, 0.6, 1], [-186, 300, 6, 0.2, 1], [-126, 508, 5, 0.15, 1], [128, 470, 4, 0.1, 0],
    [-150, 545, 7, 0.35, 0], [187, 330, 4, 0.1, 0], [-60, 455, 3.4, 0.1, 0], [178, 225, 5, 0.2, 1], [-185, 205, 4, 0.12, 0], [-172, 372, 3, 0.1, 1]
  ];
  const prendi = u =>
    new Promise((ok, no) => {
      const i = new Image();
      if (/^http/.test(u)) i.crossOrigin = "anonymous";
      i.referrerPolicy = "no-referrer";
      i.onload = () => ok(i);
      i.onerror = no;
      i.src = u;
    });
  const tenace = (u, n = 0) => prendi(u).catch(e => (n > 3 ? Promise.reject(e) : new Promise(k => setTimeout(k, 900 * 2 ** n)).then(() => tenace(u, n + 1))));

  /* un artista in bianco e nero, ritagliato, con l'ombra della vernice in basso. I lineamenti restano quelli della foto */
  const uno = (a, foto, sag) => {
    const c = document.createElement("canvas"),
      l = (c.width = c.height = 1024),
      x = c.getContext("2d");
    const [fx, fy, fl] = a.taglio || [0, 0, foto.width];
    x.drawImage(foto, fx, fy, fl, fl, 0, 0, l, l);
    x.globalCompositeOperation = "saturation";
    x.fillStyle = "#808080";
    x.fillRect(0, 0, l, l);
    const g = x.createLinearGradient(0, 0, 0, l),
      b = Math.round(a.resta * 255);
    g.addColorStop(a.da, "#fff");
    g.addColorStop(a.a, `rgb(${b},${b},${b})`);
    x.globalCompositeOperation = "multiply";
    x.fillStyle = g;
    x.fillRect(0, 0, l, l);
    x.globalCompositeOperation = "destination-in";
    x.drawImage(sag, 0, 0, l, l);
    return c;
  };

  /* quanto è grande la scena nel banner; ci si mette sopra anche il riquadro da toccare */
  const spazio = n => {
    const { width: W, height: H } = n.getBoundingClientRect(),
      largo = +getComputedStyle(n).getPropertyValue("--largo") || 0,
      tasti = H - n.querySelector(".ngp").offsetTop + 7, // i numeri stanno appena sopra ai tasti
      s = Math.min(W / (largo ? 1080 : 390), (H - tasti - (largo ? 44 : 52)) / (largo ? 400 : 560)),
      base = Math.max(tasti, (largo ? 104 : 112) * s);
    n.querySelector(".ngs").style.cssText = `left:${W / 2 - (195 - largo * 34) * s}px;bottom:${base}px;width:${390 * s}px;height:${(largo ? 380 : 440) * s}px`;
    return { W, H, s, largo, base };
  };
  /* se la scheda grafica non c'è: la stessa scena, ferma */
  const ferma = async n => {
    n.classList.add("su", "att");
    const t = document.createElement("canvas"),
      x = t.getContext("2d"),
      { W, H, s, largo, base } = spazio(n),
      k = Math.min(devicePixelRatio || 1, 2);
    t.className = "ngc";
    n.querySelector(".ngc").replaceWith(t);
    t.width = W * k;
    t.height = H * k;
    x.setTransform(s * k, 0, 0, s * k, (W / 2) * k, (H - base) * k);
    x.beginPath();
    x.rect(-2e3, -2e3, 4e3, 2e3);
    x.clip();
    const v = await Promise.all([
      tenace("anno/l-20.webp?v=1"),
      ...CHI.map(a => Promise.all([tenace(a.foto || yt(a.yt)), tenace("anno/m-" + a.f + ".webp?v=2")]).then(([f, m]) => uno(a, f, m), () => null)),
      tenace("anno/l-27.webp?v=1"),
      tenace("anno/l-buon.webp?v=1")
    ]);
    [LET[20], ...CHI, LET[27], LET.buon].forEach((a, i) => {
      if (!v[i]) return;
      if (a.q) x.drawImage(v[i], a.q[0] + largo * a.st[0], -a.q[1] - largo * a.st[1], a.q[2] - a.q[0], a.q[1] - a.q[3]);
      else x.drawImage(v[i], a.x - a.l / 2 + largo * 34, -a.y - a.l / 2 + largo * 62, a.l, a.l);
    });
    n.classList.add("via");
    n.classList.remove("att");
  };

  const VS = `#version 300 es
in vec2 a;void main(){gl_Position=vec4(a,0,1);}`;
  const FS = `#version 300 es
precision highp float;precision highp int;precision highp sampler2D; // sugli Android ogni precisione va detta
out vec4 o;
uniform vec2 R;          // tela in pixel
uniform vec3 S;          // pixel per misura, x del centro, altezza del pelo della vernice (pixel dal basso)
uniform float T,U,LA,FL,AP; // tempo, secondi dallo scontro, scena larga, lampo, quanto e' accesa la scena
uniform vec4 Q[6];       // riquadri: 20, Olly, ANNA, 22simba, 27, BUON (sinistra, basso, largo, alto)
uniform vec4 E[6];       // per ognuno: quanto e' sotto, stiramento, tremolio, luce
uniform vec4 G[12];      // gocce a mezz'aria: x, y, raggio, sfocatura (negativa = oro)
uniform vec4 B[40];      // schizzi: x, y, raggio, colore
uniform int NB;
uniform float M[6];      // livello di dettaglio di ogni immagine: texture() dentro agli if, su certi Android, fa quadretti neri
uniform vec4 D;          // la goccia che cade: x, y, grandezza
uniform sampler2D t0,t1,t2,t3,t4,t5,n0,n4,t6;
// il caso con i numeri interi: quello solito col seno, su molti Android, cambia da una cella all'altra e fa righe e quadrati
float h1(vec2 p){uvec2 q=uvec2(ivec2(floor(p)))*uvec2(1597334677u,3812015801u);uint n=(q.x^q.y)*1597334677u;n^=n>>15;return float(n>>8)*(1./16777216.);}
float no(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}
float sm(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float goccia(vec2 p){const float b=.52,a=.8542;p.x=abs(p.x);float k=dot(p,vec2(-b,a));if(k<0.)return length(p)-.74;if(k>a*1.423)return length(p-vec2(0,1.423));return dot(p,vec2(a,b))-.74;}
const vec3 VE=vec3(.10,.86,.45),OR=vec3(1.,.62,.10);
vec2 qui(vec2 p,int i){ // dove cade p dentro al riquadro i; la gelatina trema dal basso in su
  vec4 q=Q[i],e=E[i];float y=(p.y-q.y+e.x)/e.y;
  p.x+=e.z*sin(y*.021+T*17.)*smoothstep(0.,120.,y);
  float x=(p.x-q.x-q.z*.5)*mix(1.,e.y,.45)+q.z*.5;
  return vec2(x/q.z,1.-y/q.w);
}
#define DENTRO(u) step(0.,u.x)*step(u.x,1.)*step(0.,u.y)*step(u.y,1.)
/* la luce viva sulla vernice: due lame che girano piano, piu' quella che passa ogni tanto */
vec3 viva(vec4 c,vec4 n,vec2 p,float l){
  n.rgb/=max(n.a,.05);vec3 v=normalize(vec3(n.r*2.-1.,n.b*2.-1.,1.-n.g*2.)+1e-4);float orlo=smoothstep(.55,1.,n.a)*smoothstep(.55,1.,c.a);vec3 r=reflect(vec3(0,0,-1),v);
  float a=T*.5,w=0.;
  w+=smoothstep(.90,.985,dot(r,normalize(vec3(sin(a)*.9,.62,.55))))*.40;
  w+=smoothstep(.95,.99,dot(r,normalize(vec3(-.8+.4*sin(a*.7),.1+.3*cos(a*.8),.6))))*.30;
  float bo=pow(1.-clamp(v.z,0.,1.),2.2);
  vec3 k=c.rgb*(.94+.10*sin(p.y*.012+p.x*.006-T*.8));
  k+=orlo*w*vec3(.80,1.,.88);
  k+=orlo*bo*(max(v.x,0.)*OR*.35+max(-v.x,0.)*VE*.35)*(.7+.3*sin(T*.9));
  float s=(p.x+p.y*.45)-(fract(T*.13)*2200.-900.);
  k+=orlo*exp(-s*s*.0006)*(.10+.55*pow(max(r.y,0.),2.))*vec3(.85,1.,.9);
  return k*l+c.a*FL*vec3(.25,.6,.35)*(.4+bo);
}
vec3 vernice(vec3 b,vec3 n){
  vec3 r=reflect(vec3(0,0,-1),n);
  vec3 c=b*(.30+.52*clamp(.5+n.y*.5,0.,1.)+.28*n.z);
  c+=b*pow(clamp(1.-n.z,0.,1.),2.2)*.6;
  c+=smoothstep(.86,.95,dot(r,normalize(vec3(-.5,.72,.42))))*.9;
  c+=smoothstep(.93,.98,dot(r,normalize(vec3(.75,.2,.5))))*.4*vec3(1.,.9,.7);
  return c;
}
void sopra(inout vec3 c,vec4 k){c=c*(1.-k.a)+k.rgb;}
vec3 foto(vec3 c,sampler2D t,int i,vec2 p){
  vec2 u=qui(p,i);
  // l'ombra morbida che ognuno fa su chi sta dietro
  vec2 w=u+vec2(.012,-.02);
  c*=1.-.62*textureLod(t,clamp(w,.004,.996),5.).a*smoothstep(-.02,.06,w.y)*smoothstep(1.,.75,w.y)*smoothstep(-.02,.1,w.x)*smoothstep(1.02,.9,w.x)*AP;
  if(u.x<0.||u.x>1.||u.y<0.||u.y>(i==1?2.6:1.25))return c;
  u.y=min(u.y,.995); // sotto alla foto continua il buio
  vec4 k=textureLod(t,u,M[i]);float l=E[i].w;
  k*=smoothstep(0.,.09,u.x)*smoothstep(1.,.91,u.x);      // dove la foto finisce, si scioglie
  if(i==1)k.rgb*=mix(1.,1.12,smoothstep(.06,.45,k.g)); // la sua luce portata a quella degli altri due
  k.rgb*=mix(.92,1.16,smoothstep(.05,.6,k.g));           // un po' piu' di luce sui volti
  // la vernice verde gli rimbalza addosso dal basso, e un filo di luce dai lati
  float bs=smoothstep(i==1?.7:.25,i==1?1.1:.95,u.y),bl=textureLod(t,u+vec2(.02,-.01),4.).a,br=textureLod(t,u-vec2(.02,.01),4.).a;
  vec3 x=k.rgb*mix(vec3(1.),vec3(.55,1.25,.85),bs*.6);
  x+=k.rgb*((1.-bl)*OR*.16+(1.-br)*VE*.16);
  x=x*l+k.rgb*FL*vec3(.5,1.,.7);
  sopra(c,vec4(x,k.a));return c;
}
vec3 mondo(vec2 p,float lod){
  // dietro c'e' la citta' di pioggia, e si riflette nel lago
  vec2 g=(p-vec2(0.,300.-70.*LA))/vec2(330.+330.*LA,330.);
  float r=exp(-dot(g,g)*1.9);
  vec3 c=textureLod(t6,clamp(vec2(1.-abs(mod(.5+p.x/mix(640.,1100.,LA),2.)-1.),.585-p.y/(mix(640.,1100.,LA)*1.5)),.002,.998),lod).rgb*mix(.25,.72,AP)+vec3(.0,.05,.03)*r*AP+vec3(.05,.03,.0)*exp(-dot(g-vec2(.8,.1),g-vec2(.8,.1))*3.)*AP;
  c+=FL*vec3(.25,.9,.5)*exp(-dot(p*vec2(.006,.005),p*vec2(.006,.005)));
  for(int i=0;i<12;i++){ // gocce lontane, fuori fuoco
    vec4 k=G[i];float f=abs(k.w);if(f<.29)continue;vec2 q=(p-k.xy)/k.z;float d=length(q);if(d>1.6)continue;
    vec3 b=vernice(k.w<0.?OR:VE,vec3(q*.8,sqrt(max(1.-d*d*.64,.05))));c=mix(c,b*.85,smoothstep(1.+f*.5,1.-f*.6,d));
  }
  vec2 u=qui(p,0);
  if(DENTRO(u)>.5){vec4 k=textureLod(t0,u,M[0]+lod);if(k.a>.003)sopra(c,vec4(viva(k,textureLod(n0,u,max(M[0]-1.,0.)),p,E[0].w),k.a));}
  c=foto(c,t1,1,p);c=foto(c,t2,2,p);c=foto(c,t3,3,p);
  u=qui(p,4);
  vec2 w=u+vec2(-.012,-.035);c*=1.-.5*textureLod(t4,clamp(w,.004,.996),5.).a*DENTRO(w);
  if(DENTRO(u)>.5){vec4 k=textureLod(t4,u,M[4]+lod);if(k.a>.003)sopra(c,vec4(viva(k,textureLod(n4,u,max(M[4]-1.,0.)),p,E[4].w),k.a));}
  u=qui(p,5);if(DENTRO(u)>.5){float la=(p.x-(fract(T*.13)*2200.-1100.))*.02;vec4 k=textureLod(t5,u,M[5]+lod);sopra(c,vec4(k.rgb*(1.+.25*exp(-la*la)),k.a)*E[5].w);}
  for(int i=0;i<12;i++){ // gocce vicine
    vec4 k=G[i];float f=abs(k.w);if(f>=.29||k.z<.3)continue;vec2 q=(p-k.xy)/k.z;q.y*=.86;float d=length(q);if(d>1.3)continue;
    vec3 b=vernice(k.w<0.?OR:VE,vec3(q,sqrt(max(1.-d*d,.03))));c=mix(c,b,smoothstep(1.+.6/k.z,1.-.6/k.z-f*.3,d));
  }
  return c;
}
float liquido(vec2 p){
  float d=1e3;
  if(D.z>.1)d=goccia((p-D.xy)/D.z)*D.z;
  for(int i=0;i<40;i++){if(i>=NB)break;if(B[i].z>.1)d=sm(d,length((p-B[i].xy)*vec2(1.,.9))-B[i].z,16.);}
  if(NB>0)d=sm(d,p.y+2.+abs(p.x)*.07-9.*exp(-U*3.),18.);
  return d;
}
void main(){
  vec2 p=(gl_FragCoord.xy-S.yz)/S.x;
  float acqua=p.y;
  vec3 c;
  // cerchi che si allargano dallo scontro
  float an=U>0.?exp(-U*.9):0.;
  if(p.y>0.)c=mondo(p,0.);
  else{
    float d=-p.y,z=1./(d*.011+.16),x=p.x*z*.02;            // lontananza sul lago
    float w=sin(z*9.+T*1.5+2.*sin(x*1.7+T*.4))*.5+(no(vec2(x*2.2,z*5.+T*.9))-.5)*1.3+sin(z*21.-T*2.2+x*2.)*.25;
    float rr=length(vec2(p.x*.011,(z-6.2)*.34));w+=an*3.2*sin(rr*11.-U*12.)*exp(-(rr-U*1.1)*(rr-U*1.1)*2.);
    vec2 q=vec2(p.x+w*(1.5+d*.075),d*1.02+w*(1.+d*.05));
    q.y=abs(q.y);
    c=mondo(q,.6+d*.012);
    float fr=mix(.80,.34,smoothstep(0.,110.,d));
    c=c*fr*vec3(.86,1.,.94);
    c+=smoothstep(.75,1.5,w)*vec3(.10,.42,.26)*.28*AP;
    c*=1.-smoothstep(0.,3.,3.-d)*.35;                      // il filo dove il lago comincia
  }
  // schizzi e goccia che cade
  if(D.z>.1||NB>0){
    float d=p.y>-1.5?liquido(p):1e3,px=1.2/S.x;
    if(d<px){
      vec2 e=vec2(1.2,0.),g=vec2(liquido(p+e)-d,liquido(p+e.yx)-d)/e.x;
      float s=clamp(-d/11.,0.,1.),z=sqrt(max(s*(2.-s),0.));
      vec3 k=vernice(VE,normalize(vec3(g*(1.-z)*1.3+(vec2(no(p*.05+T),no(p*.05-T))-.5)*.4,.25+z)));
      c=mix(c,k,smoothstep(px,-px,d));
    }else c+=VE*exp(-d*.05)*.16*step(-1.5,p.y);
  }
  c+=FL*vec3(.55,1.,.75)*exp(-dot(p*vec2(.008,.012),p*vec2(.008,.012)))*.9;
  c+=(h1(gl_FragCoord.xy+floor(fract(T)*60.)*17.)-.5)*.016;            // grana, contro le righe nel buio
  o=vec4(clamp(c,0.,1.),1.);
}`;

  const lin = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a))),
    dol = x => x * x * (3 - 2 * x),
    molla = (x, f = 9, s = 5) => (x <= 0 ? 0 : 1 - Math.exp(-s * x) * Math.cos(f * x)),
    URTO = 0.62,
    DURA = 4.2;
  /* gli schizzi: una corona allo scontro, poi due ventagli quando esce il 27 */
  const caso = i => Math.abs(Math.sin(i * 127.1 + 3.7) * 43758.5) % 1,
    SCH = Array.from({ length: 20 }, (_, i) => {
      const uno = i < 13,
        a = uno ? ((i + 0.5) / 13) * 2 - 1 : (i % 2 ? 1 : -1) * (0.35 + caso(i) * 0.65);
      return { x: uno ? 0 : a * 150, t: uno ? 0 : 0.2 + caso(i + 9) * 0.14, vx: a * (uno ? 330 : 150), vy: (uno ? 760 - 330 * Math.abs(a) : 620) * (0.72 + 0.4 * caso(i + 5)), r: 6 + 11 * caso(i + 2) };
    });

  let inizio = 0, // quando è partita: se la Home si ridisegna la scena continua, non riparte da capo
    prima = null;
  const saliti = [0, 0, 0]; // gli artisti già arrivati

  const scena = (n, tela, rotta) => {
    if (prima) prima();
    const gl = tela.getContext("webgl2", { alpha: false, antialias: false, powerPreference: "high-performance" });
    if (!gl) throw Error("senza webgl2");
    const calmo = matchMedia("(prefers-reduced-motion:reduce)").matches,
      pr = gl.createProgram();
    [VS, FS].forEach((s, i) => {
      const z = gl.createShader(i ? gl.FRAGMENT_SHADER : gl.VERTEX_SHADER);
      gl.shaderSource(z, s);
      gl.compileShader(z);
      gl.attachShader(pr, z);
    });
    gl.linkProgram(pr);
    const par = gl.getExtension("KHR_parallel_shader_compile");
    let u = null,
      vivo = true,
      visto = true,
      t0 = 0,
      nit = Math.min(devicePixelRatio || 1, 3),
      W = 0,
      H = 0,
      s = 1,
      largo = 0,
      base = 0,
      ultimo = 0,
      scorre = 0,
      lenti = 0,
      conta = 0,
      acceso = -1;
    const luce = [1, 1, 1],
      arrivo = [0, 0, 0], // quando sono arrivate le foto
      forza = [0, 0, 0];
    const via = (prima = () => {
      vivo = false;
      removeEventListener("scroll", sc);
      const x = gl.getExtension("WEBGL_lose_context");
      if (x) x.loseContext();
      prima = null;
    });
    tela.addEventListener("webglcontextlost", () => vivo && (via(), rotta()));
    const sc = () => (scorre = performance.now());
    addEventListener("scroll", sc, { passive: true });
    const lati = [1, 1024, 1024, 1024, 1, 1];
    const metti = (i, im) => {
      if (im && i < 6) lati[i] = im.width;
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, im ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
      if (im) {
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
        gl.generateMipmap(gl.TEXTURE_2D);
      } else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
    };
    const misure = () => {
      ({ W, H, s, largo, base } = spazio(n));
      const k = Math.min(nit, Math.sqrt(3.4e6 / (W * H)));
      tela.width = Math.round(W * k);
      tela.height = Math.round(H * k);
      gl.viewport(0, 0, tela.width, tela.height);
    };
    const dy3 = () => (largo ? -62 : 0);
    const disegna = (t, ora) => {
      const k = tela.width / W,
        q = new Float32Array(24),
        e = new Float32Array(24),
        g = new Float32Array(48),
        b = new Float32Array(160),
        U = t - URTO;
      const riq = (i, [a, al, d, ba], dx, dy) => q.set([a + dx, ba + dy, d - a, al - ba], i * 4),
        lett = (i, L) => riq(i, L.q, largo * L.st[0], largo * L.st[1]);
      lett(0, LET[20]);
      lett(4, LET[27]);
      lett(5, LET.buon);
      /* i numeri: saltano su dal lago, si allungano, tremano e si fermano */
      const su = (i, da, alto) => {
        const x = t - da,
          m = molla(x, 8, 5.2),
          piedi = i === 4 || largo; // chi sta nel lago non ne esce: si allunga
        e.set([alto * (piedi ? Math.max(0, 1 - m) : 1 - m), 1 + (piedi ? 1.7 : 0.6) * Math.max(0, m - 1) - (piedi ? 0.7 : 0) * Math.max(0, Math.exp(-5.2 * Math.max(x, 0)) * Math.cos(8 * x)) * (x > 0.5), x > 0 ? 8 * Math.exp(-3.2 * x) : 0, 1], i * 4);
      };
      su(4, URTO + 0.1, 285);
      su(0, URTO + 0.42, largo ? 285 : 540);
      const bu = t - 2.25;
      e.set([-90 * (1 - molla(bu, 8, 6)), 1, 0, dol(lin(bu, 0, 0.18))], 20);
      CHI.forEach((a, i) => {
        riq(i + 1, [a.x - a.l / 2, a.y + a.l / 2, a.x + a.l / 2, a.y - a.l / 2], largo * 34, dy3());
        const x = arrivo[i] ? t - Math.max(a.t, arrivo[i]) : -1,
          resp = t > 3 ? Math.sin(t * 0.9 + i * 2.1) * 1.5 : 0;
        /* salgono al buio, poi la luce li accende */
        e.set([430 * (1 - molla(x, 5, 5.2)) + resp - 5 * forza[i], 1 + 0.03 * forza[i], 0, (0.05 + 0.95 * dol(lin(x, 0.22, 0.75))) * luce[i]], (i + 1) * 4);
      });
      GOCCE.forEach(([x, y, r, f, oro], i) => {
        const m = 1 - Math.exp(-3.2 * Math.max(0, U - 0.05 - 0.02 * i)),
          xx = largo ? x * 2.6 : x,
          yy = largo ? y * 0.42 + 215 : y; // lontane da BUON
        g.set([xx * m + 5 * Math.sin(t * 0.5 + i * 1.7), yy * m + 7 * Math.sin(t * 0.7 + i * 2.3), U > 0 ? r * m : 0, oro ? -f : f], i * 4);
      });
      let nb = 0;
      if (U > 0 && U < 1.9)
        SCH.forEach(a => {
          const x = U - a.t;
          if (x > 0) {
            /* ognuno si tira dietro la sua coda */
            for (const [z, k] of [[x, 1], [x - 0.035, 0.62]]) {
              const y = a.vy * z - 850 * z * z;
              if (z > 0 && y > -25 && nb < 40) b.set([a.x + a.vx * z, y, a.r * k * (1 - 0.3 * x), 0], nb++ * 4);
            }
          }
        });
      /* la goccia parte dal punto esclamativo del logo, in alto a sinistra */
      const c = lin(t, 0.05, URTO),
        lx = (76 - W / 2) / s,
        ly = (H - base - 40) / s;
      gl.uniform2f(u.R, tela.width, tela.height);
      gl.uniform3f(u.S, s * k, tela.width / 2, base * k);
      gl.uniform1f(u.T, ora);
      gl.uniform1f(u.U, U > 0 ? U : 0);
      gl.uniform1f(u.LA, largo);
      gl.uniform1f(u.FL, U > 0 ? 0.85 * Math.exp(-6 * U) + 0.3 * Math.exp(-9 * Math.abs(t - 2.05)) : 0);
      gl.uniform1f(u.AP, 0.5 + 0.5 * dol(lin(t, URTO, URTO + 0.9)));
      gl.uniform4fv(u.Q, q);
      gl.uniform4fv(u.E, e);
      gl.uniform4fv(u.G, g);
      gl.uniform4fv(u.B, b);
      gl.uniform1i(u.NB, nb);
      gl.uniform1fv(u.M, lati.map((l, i) => Math.max(0, Math.log2(l / (q[i * 4 + 2] * s * k)) - 0.25)));
      gl.uniform4f(u.D, lx * (1 - dol(c)), ly * (1 - c * c), t < URTO && t > 0 ? 4 + 20 * lin(t, 0, 0.3) : 0, 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const giro = f => {
      if (!vivo) return;
      if (!tela.isConnected) return via();
      requestAnimationFrame(giro);
      if (!u) {
        if (par && !gl.getProgramParameter(pr, par.COMPLETION_STATUS_KHR)) return;
        if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) {
          console.warn("auguri", gl.getProgramInfoLog(pr), ...gl.getAttachedShaders(pr).map(z => gl.getShaderInfoLog(z)));
          via();
          return rotta(9);
        }
        gl.useProgram(pr);
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        gl.enableVertexAttribArray(0);
        gl.bindAttribLocation(pr, 0, "a");
        gl.vertexAttribPointer(gl.getAttribLocation(pr, "a"), 2, gl.FLOAT, false, 0, 0);
        u = {};
        ["R", "S", "T", "U", "LA", "FL", "AP", "Q", "E", "G", "B", "NB", "D", "M"].forEach(k => (u[k] = gl.getUniformLocation(pr, k)));
        ["t0", "t1", "t2", "t3", "t4", "t5", "n0", "n4", "t6"].forEach((k, i) => {
          gl.uniform1i(gl.getUniformLocation(pr, k), i);
          metti(i);
        });
        misure();
        new ResizeObserver(() => vivo && (misure(), (ultimo = 0))).observe(n);
        carica();
      }
      if (!visto || document.hidden) return;
      const t = t0 ? Math.max(0, f - t0) / 1e3 : 0;
      /* finita l'entrata, 30 fotogrammi al secondo, fermi mentre si scorre */
      const calma = t > DURA && forza.every((x, i) => x === +(acceso === i));
      if (calma && (f - ultimo < 30 || f - scorre < 140)) return;
      if (!t0 && f - ultimo < 60) return;
      const dt = Math.max(0, Math.min(60, f - ultimo));
      if (t0 && t < DURA && t > 0.2) {
        conta++;
        lenti += dt > 24;
        if (conta === 24) {
          if (lenti > 9 && nit > 1.1) {
            nit *= 0.72;
            misure();
          }
          conta = lenti = 0;
        }
      }
      ultimo = f;
      for (let i = 0; i < 3; i++) {
        const a = acceso === i ? 1 : 0,
          m = acceso < 0 || a ? 1 : 0.3,
          v = dt / 130;
        forza[i] += Math.max(-v, Math.min(v, a - forza[i]));
        luce[i] += Math.max(-v, Math.min(v, m - luce[i]));
      }
      disegna(calmo && t0 ? DURA + 1 : t, calmo ? 2 : f / 1e3);
      if (t > 2.3 || (calmo && t0)) n.classList.add("su");
    };
    /* le immagini grandi entrano una alla volta: tutte insieme fermavano la pagina quasi un secondo mentre si apre */
    let fila = Promise.resolve();
    const turno = f => {
      const p = fila.then(() => new Promise(k => setTimeout(k, 30))).then(() => vivo && f());
      fila = p.catch(() => {});
      return p;
    };
    const carica = () => {
      const nn = ["anno/l-20.webp?v=1", "anno/l-27.webp?v=1", "anno/l-buon.webp?v=1", "anno/n-20.webp?v=1", "anno/n-27.webp?v=1", "mondo/lotta.webp?v=3"].map(x => tenace(x));
      const ff = CHI.map((a, i) =>
        Promise.all([tenace(a.foto || yt(a.yt)), tenace("anno/m-" + a.f + ".webp?v=2")]).then(async ([f, m]) => {
          const c = await turno(() => uno(a, f, m));
          await turno(() => metti(i + 1, c));
          if (!vivo) return;
          c.width = 0;
          arrivo[i] = saliti[i] || (inizio ? Math.max(0.01, (performance.now() - inizio) / 1e3) : 0.01);
          saliti[i] = arrivo[i];
        })
      );
      Promise.all(nn).then(async v => {
        await Promise.all([0, 4, 5, 6, 7, 8].map((p, i) => turno(() => metti(p, v[i]))));
        /* si aspetta che l'intro sia finita e, al massimo due secondi, le foto */
        await Promise.race([Promise.allSettled(ff), new Promise(k => setTimeout(k, 2e3))]);
        const via_ = () => {
          if (!vivo) return;
          if (!visto || document.hidden || document.getElementById("in")) return setTimeout(via_, 60);
          /* si vede già la riserva: i numeri non spariscono per rientrare, la scena parte dalla fine */
          if (!inizio && n.classList.contains("att")) inizio = performance.now() - (DURA + 1) * 1e3;
          if (inizio && performance.now() - inizio > 2300) n.classList.add("su", "subito");
          t0 = inizio = inizio || performance.now();
          requestAnimationFrame(() => requestAnimationFrame(() => (n.classList.add("via"), n.classList.remove("att"))));
        };
        via_();
      }, e => (console.warn("auguri", e), n.classList.add("su", "att")));
      ff.forEach(p => p.catch(e => console.warn("auguri foto", e)));
    };
    if ("IntersectionObserver" in window) new IntersectionObserver(v => (visto = v[v.length - 1].isIntersecting)).observe(n);
    requestAnimationFrame(giro);
    return i => (acceso = i);
  };

  /* le tre zone da toccare, in percentuale del riquadro degli artisti, dal più lontano al più vicino. Sotto ognuno ha il suo tasto di vernice (.dropar, tasti.js) */
  const ZONE = {
    Olly: "36% 0, 66% 0, 66% 22%, 60% 42%, 50% 48%, 36% 30%",
    ANNA: "0 22%, 30% 17%, 42% 34%, 52% 60%, 52% 100%, 0 100%",
    "22simba": "62% 26%, 70% 17%, 92% 17%, 100% 40%, 100% 100%, 52% 100%, 52% 62%"
  };
  window.auguri = {
    ora: via => Date.now() < FINE && !CHI.some(a => via(a.n)),
    html: () =>
      `<div class="ngy${document.getElementById("in") ? "" : " att su subito"}" role="group" aria-label="Buon 2027 a tutti quanti da DRP"><canvas class="ngc" aria-hidden="true"></canvas><div class="ngs">${CHI.map((a, i) => `<button type="button" tabindex="-1" aria-hidden="true" data-a="${a.n}" data-z="${i}" style="clip-path:polygon(${ZONE[a.n]})"></button>`).join("")}</div><div class="ngp">${[1, 0, 2].map(i => `<button type="button" class="dropar" data-a="${CHI[i].n}" data-z="${i}" aria-label="Apri il DROP di ${CHI[i].n}"><span class="orb"></span><b>${CHI[i].n}</b></button>`).join("")}</div><span class="ngt">A tutti quanti, da DRP</span></div>`,
    monta: (q, apri) => {
      const n = q.querySelector(".ngy");
      if (!n) return;
      n.addEventListener("click", e => {
        const b = e.target.closest("[data-a]");
        if (!b) return;
        /* la vernice scoppia dal dito; da tastiera, dal tasto */
        const t = n.querySelector(`.dropar[data-a="${b.dataset.a}"]`),
          r = t.getBoundingClientRect();
        e.detail ? apri(b.dataset.a, e.clientX, e.clientY) : apri(b.dataset.a, r.left + r.width / 2, r.top + r.height / 2);
      });
      if (window.DRPT) n.querySelectorAll(".dropar").forEach(DRPT.aggiungi); // sennò li trova tasti.js quando arriva
      let accendi = () => {},
        volte = 0;
      const vai = () => {
        try {
          accendi = scena(n, n.querySelector(".ngc"), rotta);
        } catch (e) {
          console.warn("auguri", e);
          ferma(n).catch(() => {});
        }
      };
      /* il telefono può togliere la scheda grafica a chi sta in sottofondo: al ritorno la scena riparte da dov'era */
      const rotta = k => {
        accendi = () => {};
        if (!n.isConnected) return;
        if (k || ++volte > 3) return ferma(n).catch(() => {});
        if (document.hidden) return document.addEventListener("visibilitychange", () => rotta(), { once: true });
        const t = document.createElement("canvas");
        t.className = "ngc";
        n.querySelector(".ngc").replaceWith(t);
        vai();
      };
      /* appena finita l'intro la scena non è pronta: le immagini tardano, si mette la riserva coi suoi tasti */
      let vuoto = 0;
      const guardia = setInterval(() => {
        if (!n.isConnected || n.classList.contains("via")) return clearInterval(guardia);
        if (!document.hidden && !document.getElementById("in") && ++vuoto > 1) n.classList.add("su", "att"), clearInterval(guardia);
      }, 120);
      setTimeout(() => n.isConnected && vai(), 50); // prima la Home piena: accendere la scheda grafica la ferma
      /* chi si tocca si illumina, gli altri due vanno in ombra */
      const su = e => {
        const b = e.target.closest && e.target.closest("[data-a]");
        accendi(b ? +b.dataset.z : -1);
      };
      ["pointerover", "pointerdown", "focusin"].forEach(k => n.addEventListener(k, su));
      ["pointerleave", "pointerup", "pointercancel", "focusout"].forEach(k => n.addEventListener(k, e => (k === "pointerup" && e.pointerType === "mouse") || accendi(-1)));
    }
  };
})();
