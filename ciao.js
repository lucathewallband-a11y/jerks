/* "Chiudi app", la schermata con "Spegni" e la sigla di chiusura (Luca, 30 dic 2026: "una schermata con una bella animazione, sempre con la goccia, col tasto spegni, e da quello chiudi l'app"; "al livello dell'intro").
   La Home si chiude a goccia, nel turbine dell'intro cresce la goccia grande con scritto "Spegni", loro due si affacciano dai lati. Toccata, la goccia si beve il turbine e scoppia, loro salutano,
   un tuffo, e lo schermo si chiude a goccia sul nero. Un tocco fuori, "Resta" o Esc: si torna alla Home.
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
uniform vec4 G;            // la goccia grande: centro, grandezza, quanto e' schiacciata
uniform float J;           // l'occhio del turbine
uniform vec4 B[12];        // gli schizzi dello scoppio: x, y, raggio, colore
uniform sampler2D I;
float h1(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
// per le onde: conti interi, uguali su ogni telefono. Con sin() certi Android danno allo stesso punto due valori diversi e la vernice si spezza in quadrati
precision highp int;
float hi(vec2 p){uvec2 u=uvec2(ivec2(p))*uvec2(1597334677u,3812015801u);uint n=(u.x^u.y)*1597334677u;n=(n^(n>>15))*2246822519u;return float(n>>8)/16777216.;}
float no(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hi(i),hi(i+vec2(1,0)),f.x),mix(hi(i+vec2(0,1)),hi(i+1.),f.x),f.y);}
float sm(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
vec3 K(vec3 c,float h){float m=min(min(c.r,c.g),c.b);return mix(c,m+(c.g-m)*vec3(1.16,.8,.1),h);}
float scia(vec2 p,int i){
  p-=G.xy;p=mat2(.966,.259,-.259,.966)*p;p.y*=1.28;p.x=-p.x;
  if(length(p)>Q+.25)return length(p)-Q;
  float r=length(p)+1e-4,f=float(i),l=log(r),a=atan(p.y,p.x)*.159155;
  float k=a+.6*l-C+f*.5+(no(p*5.+vec2(T*1.3,f*7.))-.5)*.2*smoothstep(.03,.2,r);
  float g=no(vec2(cos((a-C)*6.2832),sin((a-C)*6.2832))*2.2+vec2(f*9.,l*2.6)),u=(Q-r)*.3;
  float e=abs(fract(k)-.5)*r/.62-min(r*(.055+.25*g*g),u);
  float h=no(vec2(cos((a-C)*6.2832),sin((a-C)*6.2832))*3.+vec2(f*5.+3.,l*4.));
  e=min(e,abs(fract(k+.17)-.5)*r/.62-min(r*(.075*h-.022),u));
  return max(max(e,r-Q),J-r)*.8;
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
  if(B[0].z>.001)for(int i=0;i<12;i++){int j=int(B[i].w);v[j]=sm(v[j],length(p-B[i].xy)-B[i].z,.06);}
  float c=v.x-v.y,d=max(min(v.x,v.y),.007-abs(c)*.5);
  if(N.w>.0001){float z=abs(N.z),e=abs(goccia((p-N.xy)/z)*z-N.w*.5)-N.w*(.8+.35*sin(atan(p.y-N.y,p.x-N.x)*5.+T*8.));d=sm(d,e,.07);c=mix(c,-p.x*.0-1.,smoothstep(.02,-.02,e));}
  return vec2(d,c);
}
// la goccia grande: molle, gonfia, con la punta che ondeggia
float grande(vec2 p){
  p=(p-G.xy)/G.z;p.x*=1.+G.w*.5;p.y=(p.y+.74)/(1.-G.w*.6)-.74;
  p.x+=(.05*sin(T*1.9)+.03*sin(T*3.1+1.))*max(p.y+.3,0.)*max(p.y+.3,0.);
  float a=atan(p.y,p.x);
  return (goccia(p)+.014*sin(a*3.+T*2.3)+.01*sin(a*5.-T*3.1))*G.z*.94;
}
vec3 gocciona(vec3 c,vec2 p,float px){
  float d=grande(p),z=G.z;
  c*=1.-.6*exp(-max(d,0.)/z*7.);c+=vec3(.05,.8,.4)*exp(-max(d,0.)/z*4.)*.3; // la luce che fa intorno
  if(d>px)return c;
  const vec2 e=vec2(.004,0.);
  vec2 g=vec2(grande(p+e)-d,grande(p+e.yx)-d)/e.x,u=(p-G.xy)/z;
  float s=clamp(-d/(z*.7),0.,1.),h=sqrt(max(s*(2.-s),0.));
  vec3 n=normalize(vec3(g*(1.-h)*1.25,.12+h));
  // dentro: verde scuro in alto, chiaro in fondo, dove la luce esce; il turbine si vede piegato dal liquido
  float gi=clamp(.42-u.y*.42-u.x*.12,0.,1.);
  vec3 l=mix(vec3(.0,.17,.085),vec3(.07,.86,.44),clamp(gi*gi*.75+.34*h,0.,1.));
  l+=vec3(.25,1.,.55)*exp(-dot(u-vec2(.16,-.42),u-vec2(.16,-.42))*5.)*.42;
  float ve=no(u*2.4+vec2(T*.35,-T*.5)),v2=no(u*4.6+vec2(-T*.4,T*.6)+ve*2.);
  l+=vec3(.08,.6,.32)*smoothstep(.3,.75,v2)*.22*h;
  // l'orlo: chiaro a sinistra, arancio a destra come la luce di lei
  float or=pow(1.-n.z,2.6);
  l+=mix(vec3(.4,1.,.7),vec3(1.,.66,.14),smoothstep(-.25,.7,n.x))*or*.85;
  vec3 r=reflect(vec3(0,0,-1),n);float lu=smoothstep(.02,.12,s);
  // i riflessi di una finestra: un arco lungo a sinistra, uno corto a destra in basso, un punto in alto
  float ra=length(u),an=atan(u.y,-u.x);
  l+=vec3(.95,1.,.97)*smoothstep(.035,.02,abs(ra-.57-.02*sin(an*2.+T)))*smoothstep(.62,.5,abs(an-.02))*.95;
  l+=vec3(1.,.93,.75)*smoothstep(.03,.012,abs(ra-.6))*smoothstep(.3,.2,abs(atan(u.y,u.x)+.75))*.7;
  l+=smoothstep(.055,.03,length((u-vec2(-.2,.62))*vec2(1.5,.75)))*.8;
  l+=lu*smoothstep(.8,1.,dot(r,normalize(vec3(-.45,.7,.55))))*.22;
  // bollicine che salgono
  for(int i=0;i<5;i++){float f=float(i),k=fract(T*(.16+.03*f)+f*.37);vec2 b=u-vec2(.34*sin(f*2.4+T*.7)*(1.-k*.7),-.6+1.35*k);float q=length(b)/(.026+.012*sin(f*5.));
    l+=vec3(.5,1.,.75)*(smoothstep(1.,.75,q)*smoothstep(.35,.95,q)*.5+smoothstep(.4,.1,length(b-vec2(-.01,.012))/.02)*.5)*smoothstep(0.,.1,k)*smoothstep(1.,.8,k);}
  return mix(c,l,smoothstep(px,-px,d));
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
  if(Q>.001||N.w>.0001||B[0].z>.001)c=liquido(c,p,px,1.);
  if(G.z>.002)c=gocciona(c,p,px);
  for(int i=0;i<2;i++){
    float z=P[i].z,h=float(i),sx=h*2.-1.;if(z<.01)continue;
    vec2 q=p-P[i].xy;float n=sin(P[i].w),m=cos(P[i].w);q=mat2(m,-n,n,m)*q/z;
    c*=1.-.55*exp(-dot(q-vec2(0,.5),q-vec2(0,.5))*4.);
    // il braccio: liquido del suo colore, con la mano a goccia
    if(V>.01){
      vec2 a=vec2(sx*.3,.2);float d=min(cap(q,a,M[i].xy,.13,.1),1.);
      d=sm(d,cap(q,M[i].xy,M[i].zw,.1,.085),.06);
      vec2 w=q-M[i].zw,v=normalize(M[i].zw-M[i].xy);w=vec2(dot(w,vec2(v.y,-v.x)),dot(w,v));
      d=sm(d,length((w-vec2(0,.05))*vec2(1.,.9))-.115,.05);d+=(1.-V)*.14;
      float s=clamp(-d/.085,0.,1.),y=sqrt(s*(2.-s));
      vec3 l=mix(mix(vec3(.02,.3,.15),vec3(.66,.38,.02),h),K(vec3(.16,.84,.46),h),clamp(.22+y*.7+w.y*.5-w.x*.9,0.,1.));
      l+=smoothstep(.055,.0,length(w-vec2(-.04,.09)))*.7;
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
  c+=vec3(.8,1.,.8)*F*(.1+1.3*exp(-dot(p,p)*7.));
  if(Z.x<8.){ // si chiude a goccia sul nero, con l'orlo di liquido; alla fine la goccia è piena
    float g=max(Z.x,.0001),d=goccia((p-vec2(0,Z.z))/g)*g;
    vec3 v=mix(vec3(.03,.42,.22),vec3(.2,.95,.55),clamp(.5+(p.y-Z.z)/g*.45,0.,1.));
    v+=smoothstep(g*.3,0.,length(p-vec2(-g*.27,Z.z+g*.14)))*.55*Z.y;
    c=mix(c,v,Z.y*step(.002,Z.x));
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
  /* in secondi. Entrata: la Home è chiusa, la goccia è pronta. Dal tocco su "Spegni": lo scoppio, il tuffo, schermo nero. SVEGLIA = quanto dura la riapertura */
  const CHIUSA = 0.36,
    PRONTA = 0.85,
    BOTTO = 0.42,
    TUFFO = 1.95,
    NERO = 2.5,
    FINE = 2.8,
    SVEGLIA = 0.6,
    GY = 0.17,
    GR = 0.27,
    FRASI = ["CI VEDIAMO|ALLA PROSSIMA", "SEE YOU|SOON"];
  const SC = Array.from({ length: 12 }, (_, i) => {
    const a = ((i + 0.5 + 0.8 * Math.sin(i * 5.1)) / 12) * 2 * Math.PI,
      f = 0.35 + 0.8 * Math.abs(Math.sin(i * 7.3 + 1));
    return [Math.cos(a) * f, Math.sin(a) * f, 0.022 + 0.055 * Math.abs(Math.sin(i * 3.1 + 0.5)) ** 2, i % 3 ? 0 : 1];
  });
  /* t = tempo della schermata, w = tempo dal tocco su "Spegni" (0 = non ancora), s = riapertura da 0 a 1, g = quanto il dito sta schiacciando */
  const scena = (t, w, s, g, W, H, S) => {
    const alto = H / S / 2,
      largo = W / S,
      saluto = dol(lin(w, 0.72, 0.92)) * (1 - lin(w, TUFFO - 0.12, TUFFO + 0.05)),
      nz = s ? 0.06 * molla(lin(s, 0, 0.3)) + 3.4 * lin(s, 0.15, 1) ** 2.4 : 3.4 * (1 - lin(t, 0, CHIUSA)) ** 2.2,
      bordo = s ? 0.05 * lin(s, 0, 0.15) + 0.05 * lin(s, 0.15, 0.7) : 0.1 * lin(t, 0, 0.08) * (1 - lin(t, CHIUSA - 0.04, CHIUSA + 0.08)),
      beve = lin(w, 0, BOTTO) ** 1.6,
      viva = w < BOTTO,
      /* lo scoppio: il turbine torna fuori come un'onda ad anello */ on = lin(w, BOTTO, BOTTO + 0.5);
    const P = [],
      M = [];
    [0, 1].forEach(i => {
      const v = i ? 1 : -1,
        /* affacciati dai lati, come nell'intro; ogni tanto si abbassano un attimo e tornano */ su = molla(lin(t, 0.62 + i * 0.12, 1.5 + i * 0.12)),
        giu = Math.exp(-(((((t + i * 2.9) % 6.5) - 5.2) / 0.32) ** 2)) * (w ? 0 : 1),
        lato = v * (largo / 2 - 0.07 + 0.42 * (1 - su) + 0.13 * giu),
        /* dopo lo scoppio vengono al centro con un salto */ k0 = dol(lin(w, BOTTO + 0.04 + i * 0.07, 0.82 + i * 0.07)),
        arco = 0.16 * Math.sin(Math.PI * k0),
        sal = Math.abs(Math.sin(w * 7.4 + i * 1.57)) * saluto,
        o = Math.sin(w * 15 + i * 1.1) * saluto,
        k = Math.max(0, w - TUFFO - i * 0.06),
        salto = k ? 2.6 * k - 9.4 * k * k : -0.05 * dol(lin(w, TUFFO - 0.16, TUFFO)),
        a = 0.12 + 0.46 * o,
        dondola = 0.03 * Math.sin(t * 1.7 + i * 2);
      P.push(
        lato + (v * 0.215 - lato) * k0 + v * 0.35 * k,
        -0.62 + 0.015 * Math.sin(t * 2.1 + i) * (1 - k0) + 0.24 * k0 + arco + 0.055 * sal + salto,
        0.43 * (1 + 0.03 * sal) * (0.3 + 0.7 * Math.min(1, su * 1.4)),
        v * (0.3 + dondola) * (1 - k0) + v * (0.05 * Math.sin(w * 7.4 + i) * saluto + 3.4 * k)
      );
      M.push(v * 0.45, 0.42, v * (0.45 + Math.sin(a) * 0.27), 0.42 + Math.cos(a) * 0.27);
    });
    /* chiude lo schermo, resta un attimo una goccia piena, scoppia; se la finestra non si è chiusa ricompare piccola e respira */
    const c = lin(w, TUFFO + 0.12, NERO),
      f = Math.max(0, w - FINE - 0.35);
    let z = w < TUFFO + 0.12 ? 9 : 0.052 + (alto * 1.5 + 0.8) * (1 - c) ** 2.6;
    if (w > NERO + 0.08) z = 0.052 * (1 + 0.5 * lin(w, NERO + 0.08, NERO + 0.16)) * (1 - lin(w, NERO + 0.16, NERO + 0.26));
    if (f > 0) z = 0.034 * molla(f) * (1 + 0.06 * Math.sin(f * 2.2)) * (1 - lin(s, 0, 0.12));
    const B = new Float32Array(48);
    if (w > BOTTO && w < 1.35)
      SC.forEach(([x, y, r, h], i) => {
        const u = w - BOTTO,
          e = 1 - Math.exp(-4 * u);
        B.set([x * e * 0.95, GY + y * e * 0.95 - 1.1 * u * u, r * (1 - lin(w, 0.85, 1.35)), h], i * 4);
      });
    const batte = (t * 0.62) % 1,
      respiro = 0.03 * (Math.exp(-(((batte - 0.1) / 0.05) ** 2)) + 0.6 * Math.exp(-(((batte - 0.27) / 0.06) ** 2)));
    /* occhi: un battito ogni tanto, e un sorriso quando la goccia viene toccata */
    const ciglia = (t % 3.7) / 0.16;
    return {
      P,
      M,
      B,
      V: saluto,
      E: w || g > 0.3 ? 2 : ciglia < 1 && t > 1 ? 0 : 1 + dol(lin(t % 7.4, 4.6, 4.75)) * (1 - dol(lin(t % 7.4, 6.2, 6.35))),
      Q: viva ? 0.66 * molla(lin(t, 0.3, 1.5)) * (1 - beve) + 0.02 * g : on < 1 ? 0.12 + 1.35 * on ** 0.7 + 0.2 * (1 - on) : 0,
      J: viva ? 0.34 * lin(t, 0.3, 0.8) * (1 - beve) : on < 1 ? 0.12 + 1.35 * on ** 0.7 - 0.05 : 0,
      C: -0.42 * t - 1.3 * (1 - Math.exp(-2.6 * t)) - 3.2 * beve,
      F: 0.6 * (t < CHIUSA ? 0 : Math.exp(-(t - CHIUSA) * 14)) + (w > BOTTO ? 0.8 * Math.exp(-(w - BOTTO) * 9) : 0),
      U: w > BOTTO ? (w < BOTTO + 0.7 ? (w - BOTTO) * 3.8 : 0) : t > CHIUSA && t < CHIUSA + 0.7 ? (t - CHIUSA) * 3.8 : 0,
      G: [0, GY, viva ? GR * molla(lin(t, 0.34, 1.3)) * (1 + respiro * (w ? 0 : 1) + 0.28 * beve) : 0, viva ? 0.16 * g + (w ? 0.2 * Math.sin(w * 30) * Math.exp(-w * 7) : 0) : 0],
      Z: [z, dol(lin(w, NERO - 0.16, NERO - 0.02)), -0.02],
      /* grandezza negativa = solo il bordo, senza buco: è la goccia che si chiude sul nero */
      N: z < 8 && z > 0.06 && w < NERO ? [0, -0.02, -z, 0.06 * Math.min(1, z * 2) * (1 - lin(w, NERO - 0.14, NERO - 0.03))] : [0, w && !s ? 0 : GY, nz, nz > 0.001 ? bordo : 0]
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
    o.setAttribute("role", "dialog");
    o.setAttribute("aria-label", "Chiudi app");
    o.innerHTML = '<button type="button" class="ci-s" aria-label="Spegni"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v8M6.3 6.6a8 8 0 1 0 11.4 0"/></svg><span>Spegni</span></button><button type="button" class="ci-r">Resta</button>';
    const bs = o.firstChild,
      br = o.lastChild;
    nf.textContent = "body{overflow:hidden!important}";
    /* anche la barra del telefono diventa nera */
    const tc = D.querySelector("meta[name=theme-color]"),
      tc0 = tc && tc.content;
    if (tc) tc.content = "#000000";
    D.head.appendChild(nf);
    let via = false,
      spenta = false,
      sveglia = 0,
      preme = 0,
      spegni = () => {},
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
    const premi = e => {
      e.stopPropagation();
      if (via || sveglia || preme) return;
      preme = 1;
      io.classList.add("giu");
      spegni();
    };
    bs.addEventListener("click", premi);
    /* un tocco fuori da "Spegni": dalla schermata, o da chiusa, si riapre la Home; a metà saluto ci si torna subito */
    const tocco = () => {
      if (via || sveglia) return;
      sveglia = 1;
      if (!spenta && preme) {
        io.style.pointerEvents = "none";
        io.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: "forwards" });
        return setTimeout(togli, 210);
      }
      riparti();
    };
    /* chi esce dall'app e poi torna li trova che si riapre da sola */
    const torna = () => {
      if (D.hidden) nascosta = true;
      else if (nascosta) spenta ? tocco() : preme && togli();
    };
    /* la sigla è finita: si prova a chiudere davvero. Il browser lo permette solo in certi casi, sennò non succede niente */
    const fine = () => {
      spenta = true;
      bs.remove();
      br.remove();
      io.tabIndex = 0;
      io.setAttribute("role", "button");
      io.setAttribute("aria-label", "DRP è chiusa. Tocca per riaprirla");
      io.focus({ preventScroll: true });
      try {
        window.close();
      } catch (_) {}
    };
    o.addEventListener("click", tocco);
    o.addEventListener("keydown", e => {
      if (e.key === "Tab") {
        e.preventDefault();
        if (!preme) (D.activeElement === bs ? br : bs).focus({ preventScroll: true });
      } else if (e.key === "Escape" || (spenta && /^(Enter| )$/.test(e.key))) {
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
      io.classList.add("pi");
      io.insertAdjacentHTML("afterbegin", "<b></b><b></b>");
      let a = 0;
      spegni = () => {
        scrivi();
        a = setTimeout(() => {
          io.classList.add("no");
          a = setTimeout(fine, 500);
        }, 1700);
      };
      ferma = () => clearTimeout(a);
      riparti = () => {
        io.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: "forwards" });
        setTimeout(togli, 310);
      };
      if (preme) spegni();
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
    /* "Spegni" sta sulla goccia grande, "Resta" sotto */
    const posti = () => {
      const S = Math.min(innerWidth, innerHeight * 0.64);
      io.style.setProperty("--s", S + "px");
      io.style.setProperty("--g", innerHeight / 2 - S * GY + "px");
    };
    posti();
    io.tabIndex = -1;
    io.focus({ preventScroll: true });
    if (calmo) return piatta();
    const c = D.createElement("canvas");
    o.prepend(c);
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
      const u = Object.fromEntries([..."RSTQCFUNPMEVIZGJB"].map(n => [n, gl.getUniformLocation(pr, n)]));
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      for (const w of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, w, gl.CLAMP_TO_EDGE);
      for (const w of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, w, gl.LINEAR);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      let W = 1,
        H = 1,
        S = 1,
        nit = 1,
        t = 0,
        w = 0,
        dito = 0,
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
      const disegna = (t, w, s) => {
        const z = scena(t, w, s, dito, W, H, S);
        gl.uniform2f(u.R, c.width, c.height);
        gl.uniform1f(u.S, (S * c.width) / W);
        gl.uniform1f(u.T, t);
        for (const k of "QCFUVEJ") gl.uniform1f(u[k], z[k]);
        gl.uniform3fv(u.Z, z.Z);
        gl.uniform4fv(u.N, z.N);
        gl.uniform4fv(u.P, z.P);
        gl.uniform4fv(u.M, z.M);
        gl.uniform4fv(u.G, z.G);
        gl.uniform4fv(u.B, z.B);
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
          posti();
          disegna(t, w, te);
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
          disegna(1.6 + i * 0.1, 0, 0);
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
        } else if (!preme && !sveglia && t > 12 && dt < 30) {
          return; /* chi resta a guardare: 30 al secondo, il telefono non scalda */
        } else if (dt > 42 && ++lenti > 3 && nit > 0.6) {
          lenti = 0;
          nit *= 0.75;
          misure();
        }
        ultimo = ora;
        const s = Math.min(dt, 60) / 1e3;
        t += s;
        if (preme) w += s; /* Luca: "una chiusura veloce": dal tocco, meno di tre secondi */
        const giu = !preme && !sveglia && bs.matches(":active") ? 1 : 0;
        dito += (giu - dito) * Math.min(1, s * 16);
        io.classList.toggle("su", t > PRONTA);
        if (!scritto && w > 0.62) {
          scritto = true;
          scrivi();
        }
        if (w > TUFFO) scritta.classList.add("via");
        if (sveglia) te += s / SVEGLIA;
        disegna(t, w, Math.min(1, te));
        if (te >= 1) return togli();
        if (!spenta && w > FINE) fine();
      };
      riparti = () => {
        cancelAnimationFrame(n);
        ultimo = 0;
        io.classList.add("via");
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
