/* L'IMMERSIVA DELLE FUSIONI (Luca, 1 gen 2027: "l'animazione della fusione deve essere epica. Ricordati sempre l'immersivo in 2D", "utilizza le skill in comune dei fit che hanno fatto"). Ogni feat ha il suo mondo, nato dal pezzo: quello che i due hanno in comune lì dentro. Tutto a quinte piatte, bianco e nero di vernice come la carta; i soli colori sono le due luci, una per artista, che si fondono.
   id = la coppia, "ANNA|Kid Yugi". DRPIM.ha(id) dice se ha il suo mondo. DRPIM.parti(tela, {id, pezzi, im, ogni, fine}) -> {via, vai, a(t)}. Tempi dall'inizio del mondo: fino a 8,45 il mondo, poi il bianco cola e ci sono loro, a 11,05 la foto si stringe nella carta, 12,55 fine.
   PUSH IT, Kid Yugi e ANNA: l'hangar di notte del video, le ponteggiature piene di statue bianche (gli eroi del suo disco). Due luci lontane corrono ognuna per conto suo, si incrociano e si scopre che sono i fari della stessa macchina.
   CANTO D'AMORE, Angelina Mango e Marco Mengoni: il regista del video dice che li ha messi in una gabbia di aspettative. Qui è una parete di celle tutte uguali, con dentro figure tutte uguali. Le due voci salgono, e chi viene toccato si sveglia e fiorisce. Quando si intrecciano la gabbia va in pezzi.
   POESIE CLANDESTINE, Aka 7even e LDA: il teatro buio e l'altalena di stoffa bianca del video. Due altalene, due luci, e poesie scritte a mano che passano di nascosto da una all'altra. A ogni giro arrivano un po' più vicini, finché si prendono per mano e si accende tutto.
   VOLEVO CAPIRE, Madame e Marracash: lei racconta di averlo interrogato come un oracolo, e il pezzo chiede se vali per quello che hai. Si guarda in su dal cortile dei palazzi del video: una finestra chiede, quella davanti risponde, e piovono monete. Quella grande si ferma sulla domanda, si gira e dà la risposta.
   BAD BAD BAD, Geolier e Shiva: una storia finita, la neve, il mare d'inverno, la luna. Si scende con la neve lungo due catene, una luce per uno, fino a un cuore di metallo. Tre volte bad, tre colpi: al terzo va in pezzi, e i pezzi si risaldano con dentro la luce di tutti e due.
   L'AMMOR, Tommy Cash e TonyPitony: il videogioco del video, un borgo del Sud a cubetti. Uno corre da una parte e uno dall'altra, prendono i cuori con le ali e si scontrano davanti alla chiesa (il loro finto matrimonio): nasce il cuore grande, si fa giorno e si apre il portone. */
window.DRPIM = (() => {
  "use strict";
  const ss = (a, b, x) => ((x = Math.min(1, Math.max(0, (x - a) / (b - a)))), x * x * (3 - 2 * x)),
    mx = (a, b, t) => a + (b - a) * t,
    corsa = P => x => {
      if (x <= P[0][0]) return P[0][1];
      for (let i = 1; i < P.length; i++) if (x < P[i][0]) return mx(P[i - 1][1], P[i][1], ss(P[i - 1][0], P[i][0], x));
      return P[P.length - 1][1];
    };
  const VS = "#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0,1);}";
  const FS = `#version 300 es
precision highp float;
out vec4 o;
uniform vec2 R;              // tela, in pixel
uniform float neo,pie;       // neo = il mondo di pioggia, pie = la vernice che riempie tutto
uniform float T,bui,bat,fog,su,onda,bia,foto,sco,luc; // su = braccia alzate, onda = raggio della spinta, bia = bianco, sco = la foto torna carta
uniform vec4 cam;            // x, altezza, metro, inclinazione
uniform vec3 mira;           // orizzonte, sterzo, apertura
uniform vec3 pa,pb,ca,cb;    // le due luci: posto e colore
uniform vec2 inten;          // quanto sono accese
uniform vec3 au;             // macchina: metro, quanto si vede, x
uniform vec4 ne1;            // neon: primo metro acceso, ultimo, tremolio, forza
uniform vec4 fr,fc;          // foto: rettangolo intero e finestra, in pixel dal basso
uniform sampler2D st,mac,ft;
float h1(float n){return fract(sin(n*91.345)*47453.5453);}
float h2(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float no(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
/* ---- la citta' di casse: pezzi comuni a tutti i mondi ---- */
const vec3 VE=vec3(.04,1.,.42),AR=vec3(1.,.42,.03);
/* una cassa: q in metri dal suo centro (1.2 x .9), w = quanto e' grande un pixel. n = come e' girata la superficie, al = quanto e' chiara, lu = dove si accende, sp = quanto luccica */
void altop(vec2 q,float r,float w,inout vec3 n,inout float al,inout float sp,inout float lu){
  float d=length(q)/r;if(d>1.08)return;vec2 u=q/max(length(q),1e-4);float a=w/r,pi=0.;
  if(d>.90){pi=(d-.98)*7.;al=.34;sp=1.;lu=smoothstep(.10+a,.03,abs(d-.98));}
  else if(d>.74){pi=(d-.82)*9.;al=.035;sp=.35;}
  else if(d>.27){pi=-.75;al=.030+.012*sin(d*70.)*smoothstep(.06,.01,a);sp=.30;}
  else{pi=d*3.4;al=.06;sp=.8;}
  n=normalize(vec3(u*pi*smoothstep(.55,.08,a),1.));
}
void cassa(vec2 q,float id,float w,out vec3 n,out float al,out float sp,out float lu){
  n=vec3(0,0,1);al=.028;sp=.25;lu=0.;float k=h1(id);vec2 e=vec2(.6,.45)-abs(q);float b=min(e.x,e.y);
  if(k<.34)altop(q,.40,w,n,al,sp,lu);
  else if(k<.55){altop(vec2(abs(q.x)-.28,q.y+.06),.25,w,n,al,sp,lu);float f=smoothstep(.02+w,.0,abs(q.y-.32))*step(abs(q.x),.42);lu=max(lu,f);al=mix(al,.2,f);}
  else if(k<.70){vec2 g=fract(q/.235+.5)-.5;if(abs(q.x)<.47&&abs(q.y)<.35)altop(g*.235,.098,w,n,al,sp,lu);lu=0.;}
  else if(k<.86){vec2 c=vec2(floor((q.x+.5)/.2),floor((q.y+.36)/.08));vec2 f=abs(fract(vec2((q.x+.5)/.2,(q.y+.36)/.08))-.5);
    float h=3.+6.*h1(id+c.x*3.1+floor(T*3.3)*.37)*(.45+.55*bat)+1.5*bat;float in_=step(abs(q.x),.5)*step(abs(q.y),.36)*smoothstep(.42,.36,f.x)*smoothstep(.36,.26,f.y);lu=in_*step(c.y,h)*.9;al=.02;}
  else{float y=sin(q.y*46.);n=normalize(vec3(0.,y*.8*smoothstep(.05,.01,w),1.));al=.05;sp=.6;}
  /* spigoli di metallo */
  float m=smoothstep(.035+w,.02,b);al=mix(al,.16,m);sp=mix(sp,1.,m);lu*=1.-m;al*=smoothstep(.0,.012+w*.5,b);
}
/* i cerchi delle gocce sull'acqua */
vec2 cerchi(vec2 p){vec2 o=vec2(0);for(float k=0.;k<2.;k++){vec2 q=p*(2.3+k*1.1)+k*3.7,i=floor(q),f=fract(q)-.5;float r=h2(i+k),t=fract(T*(.9+.5*r)+r*7.);vec2 c=f-(vec2(h2(i+3.1),h2(i+5.7))-.5)*.5;float d=length(c);o+=c/max(d,.01)*sin((d-t*.45)*58.)*exp(-pow((d-t*.45)*13.,2.))*(1.-t);}return o;}
/* la pioggia: tre distanze. lc = la luce che la accende in quel punto */
vec3 piove(vec2 p,vec3 lc,float forza){vec3 c=vec3(0);for(float i=0.;i<4.;i++){float s=mix(26.,7.,i/3.),v=mix(1.5,3.4,i/3.);vec2 q=vec2(p.x+p.y*.06*(1.+i*.3),p.y);float k=floor(q.x*s),r=h1(k+i*57.);float y=q.y*.55+T*v*(.8+.4*r)+r*9.,j=floor(y),f=fract(y);float on=step(.50,h2(vec2(k,j+i*9.)));
  float x=fract(q.x*s)-.5-(r-.5)*.6;float l=.05+.10*i/3.;c+=on*smoothstep(.10+.05*i,.0,abs(x))*smoothstep(0.,l,f)*smoothstep(l*2.6,l,f)*mix(.16,.42,i/3.);}return c*lc*forza;}
//MONDO
/* la mano del pittore, la stessa dei due sulla carta: pennellate in diagonale, pochi toni netti, china dove cambia la luce */
vec2 mano(vec2 p){vec2 d=mat2(.80,.60,-.60,.80)*p;d+=.10*vec2(no(p*2.3),no(p*2.3+7.));return vec2(no(d*vec2(7.,30.)),no(d*vec2(15.,62.)+3.1))-.5;}
vec3 dipinto(vec3 c,vec2 m){float mx=max(c.r,max(c.g,c.b)),n=5.,k=sqrt(mx)*n+(m.x*.9+m.y*.4)*smoothstep(.015,.22,mx),f=floor(k),q=(f+smoothstep(.40,.60,k-f))/n;q*=q;
  float L=sqrt(mx),e=length(vec2(dFdx(L),dFdy(L)));c*=mix(1.,clamp(q*1.12/max(mx,.004),.35,1.7),.8);c*=1.-.75*smoothstep(.05,.16,e)*smoothstep(.55,.15,mx);
  return c+(1.-smoothstep(0.,.16,mx))*mix(vec3(.004,.030,.026),vec3(.030,.010,.004),smoothstep(-.3,.3,m.x))*(.35+.5*m.y);}
float gocce(float x,float t){return .16*(no(vec2(x*4.2+3.,t*.4))-.5)+.13*exp(-pow(sin(x*8.3+.7),2.)*6.)*(.4+h1(floor(x*8.3/3.1416+.72)))+.06*exp(-pow(sin(x*17.+2.),2.)*9.);}
void main(){
  vec2 g=gl_FragCoord.xy,p=(g-.5*R)/min(R.x,R.y*.62);vec3 c=vec3(0);float A=1.;
  vec2 ce=p-vec2(0.,mira.x-.05);float r=length(ce*vec2(1.,.94)),q=0.;
  if(onda>.001){float e=(r-onda)/.060;q=exp(-e*e)*smoothstep(1.5,.3,onda);p-=normalize(ce+1e-4)*q*.055;}
  if(foto<.999){vec2 mn=neo>.5?mano(p):vec2(0);p+=mn*vec2(.0075,.0055);c=scena(p);if(neo>.5)c=dipinto(c,mn);c+=pow(q,7.)*(neo>.5?mix(VE,AR,smoothstep(-.25,.25,p.x))*.8:vec3(.75,.82,.95)*.55)+q*c*.5;if(neo>.5)c+=piove(p,c*1.2+mix(VE,AR,smoothstep(-.4,.4,p.x))*.16+vec3(.03,.05,.07),1.);
    c*=1.-bui;c=1.-exp(-c*1.75);c=pow(c,vec3(.80));c=mix(c,c*c*(3.-2.*c),.45);
    c*=1.-.35*smoothstep(.35,1.15,length(p*vec2(1.1,.8)));}
  /* loro due: la foto vera del pezzo, in bianco e nero come sulla carta */
  if(foto>.001){vec2 u=(g-fr.xy)/fr.zw;vec2 e=max(fc.xy-g,g-fc.xy-fc.zw);float dentro=smoothstep(1.5,-1.5,max(e.x,e.y)-0.);
    vec3 f=texture(ft,vec2(u.x,1.-u.y)).rgb;if(neo>.5){vec2 k=g/R;vec3 b=f*(1.-.35*luc*smoothstep(.35,1.1,length((k-.5)*vec2(1.,1.3))));b+=(ca*exp(-k.x*4.)*inten.x+cb*exp(-(1.-k.x)*4.)*inten.y)*(.03+.16*dot(b,vec3(.33)))*luc;b+=piove(p,mix(ca,cb,smoothstep(.2,.8,k.x))*.6+.25,.55*luc);c=b;A=dentro*(1.-sco);}else{float l=dot(f,vec3(.3,.59,.11));l=clamp((l-.02)*1.22,0.,1.);l=pow(l,.88);
    vec3 b=vec3(l)*vec3(.98,.99,1.02);
    /* le due luci che passano: da sinistra la sua, da destra l'altra */
    float x=g.x/R.x;b+=(ca*exp(-x*3.2)*inten.x+cb*exp(-(1.-x)*3.2)*inten.y)*(.10+.9*l)*luc;
    b*=1.-.4*luc*smoothstep(.3,1.1,length((g/R-.5)*vec2(1.,1.3)));b+=(h2(g+T)-.5)*.045;
    c=mix(c,b,foto);A=mix(1.,dentro,foto)*(1.-sco);}}
  /* il bianco: cola via dall'alto */
  float bi=bia<0.?-bia:bia;if(bi>.001){float y=g.y/R.y,x=g.x/R.x,lim=bi>=1.?-1.:0.;
    float gy=mix(-.35,1.25,1.-bi)+0.;float d=(bia<0.?y:1.-y)-( (1.-bi)*1.55-.30-gocce(x,T)*(1.-abs(2.*bi-1.)*.5));
    float a=bi>.995?1.:smoothstep(-.004,.004,d);float sp=exp(-max(d,0.)*16.);vec3 w;if(neo>.5){/* vernice verde e arancio, lucida, al posto del bianco */
      float n=no(vec2(x*3.,y*2.2-T*.5))*.7+no(vec2(x*9.,y*5.-T))*.3,m=smoothstep(.40,.60,x+(n-.5)*.34);w=mix(vec3(.02,.72,.30),vec3(1.,.40,.02),m)*(.50+.55*n);w+=mix(VE,AR,m)*smoothstep(.62,.80,n)*.35;w*=1.-.55*sp;w+=mix(vec3(.5,1.,.7),vec3(1.,.8,.4),m)*smoothstep(.016,.004,abs(d-.014))*.8;}
    else w=mix(vec3(.93,.945,.97),vec3(.62,.66,.74),sp*.55)+smoothstep(.02,.008,abs(d-.016))*.35;
    c=mix(c,w,a);A=max(A,a);}
  c+=(h2(g*.7+fract(T)*61.)-.5)*.016*A;
  o=vec4(clamp(c,0.,1.)*A,A);
}`;
  const IMG = {},
    img = (u, anon) =>
      (IMG[u] =
        IMG[u] ||
        new Promise((ok, no) => {
          const i = new Image();
          if (anon) {
            i.crossOrigin = "anonymous";
            i.referrerPolicy = "no-referrer";
          }
          i.onload = () => ok(i);
          i.onerror = () => (delete IMG[u], no(Error(u)));
          i.src = u;
        }));
  /* IL MONDO DI OGNI PEZZO, per coppia in ordine alfabetico: tex = le due immagini, luci = il colore di ognuno, glsl = vec3 scena(vec2 p), passo = cosa succede a ogni istante fino al bianco (8,45 s), chi = dove stanno i due nella foto, esce = quello che buca la carta */
  const MONDI = {};
  {
    /* la camera: si avanza piano nel buio, ci si ferma davanti alla macchina, poi è lei che viene addosso */
    const met = corsa([[0, 0], [1.2, 0.5], [3.6, 5.2], [5.2, 9.4], [6.2, 10.2], [7.7, 10.5], [8.4, 11.4]]),
      rol = corsa([[0, 0.05], [1.8, -0.07], [3.5, 0.13], [4.8, -0.09], [5.5, 0], [6.6, 0.03], [7.5, -0.05], [8.3, 0.1]]),
      cx = corsa([[0, 0], [1.6, -0.25], [3.1, 0.35], [4.6, -0.2], [5.5, 0], [9, 0]]),
      zm = corsa([[0, 0.95], [3, 0.72], [5, 0.9], [5.6, 1.02], [7.2, 0.9], [7.7, 0.8], [8.3, 0.55]]),
      /* le due luci: [tempo, x], [tempo, metro] */
      ax = corsa([[0.3, -1.0], [1.5, -0.95], [2.4, 0.85], [3.3, -0.95], [4.3, 0.75], [5.15, -0.47]]),
      az = corsa([[0.3, 12], [1.5, 7.5], [2.4, 5.2], [3.3, 8.4], [4.3, 12.5], [5.15, 12.55], [7.3, 12.4], [7.7, 12.7], [8.35, 11.72]]),
      bx = corsa([[0.7, 1.0], [1.8, 0.95], [2.8, -0.85], [3.7, 0.95], [4.5, -0.7], [5.15, 0.47]]),
      bz = corsa([[0.7, 15], [1.8, 8.5], [2.8, 6.2], [3.7, 9.4], [4.5, 13], [5.15, 12.55], [7.3, 12.4], [7.7, 12.7], [8.35, 11.72]]);
    const AZ = [0.04, 1.0, 0.42],
      RO = [1.0, 0.42, 0.03],
      ORO = [1.0, 0.78, 0.2];
    MONDI["ANNA|Kid Yugi"] = {
      tex: ["statue", "auto"],
      neo: 1,
      due: "due-push",
      luci: [AZ, RO],
      chi: [[0.28, 0.42, 1.4], [0.74, 0.47, 1.4]],
      esce: '<div class="usc" aria-hidden="true"><i></i><i></i><img alt="" src="oro/imm/auto.webp?1"><b></b><b></b></div>',
      passo(t, u, bat) {
        const ins = ss(5.1, 5.3, t),
          col = Math.exp(-Math.max(0, t - 5.15) * 3.2) * ss(5.13, 5.16, t),
          sp = ss(7.45, 8.3, t),
          M0 = met(t),
          tre = (ins * 0.006 + 0.02 * sp + 0.03 * col) * (1 - ss(8.3, 8.5, t));
        u("bui", -0.7 * (1 - ins));
        u("fog", mx(0.15, 0.105, ins));
        u("cam", cx(t) + tre * Math.sin(t * 71), 0.74 - 0.18 * ss(4.6, 5.6, t) + tre * Math.sin(t * 93 + 1), M0, rol(t));
        u("mira", mx(-0.12, -0.16, ins) + 0.012 * bat, 0.10 * Math.sin(t * 0.9) * (1 - ins), zm(t) * (1 - 0.03 * bat));
        const m = ss(6.9, 8.1, t),
          fo = 1 + 1.3 * col + 0.5 * ins * bat + 2.2 * ss(7.5, 8.35, t);
        u("pa", ax(t), mx(0.55 + 0.12 * Math.sin(t * 3), 0.345, ins), az(t));
        u("pb", bx(t), mx(0.55 + 0.12 * Math.sin(t * 2.7 + 2), 0.345, ins), bz(t));
        u("ca", ...AZ.map((v, i) => mx(v, ORO[i], m * 0.7)));
        u("cb", ...RO.map((v, i) => mx(v, ORO[i], m * 0.7)));
        u("inten", ss(0.1, 0.6, t) * 1.25 * fo, ss(0.5, 1.1, t) * 1.25 * fo);
        u("au", (az(t) + bz(t)) / 2 + 0.03, ss(5.13, 5.17, t), 0);
        /* i neon: uno a ogni colpo, e quando i fari si agganciano tutti insieme */
        u("ne1", Math.floor(M0 / 2.4) - 1, t < 5.13 ? Math.floor((t - 0.3) / 0.6) : 30, t < 5.13 ? 0.55 : col > 0.15 ? 0.6 : 0.06, (t < 0.3 ? 0 : t < 5.13 ? 0.5 + 0.75 * bat : 0.95 + 0.45 * bat) * (1 - 0.35 * ss(6.9, 7.4, t) + 0.35 * sp));
        u("su", ss(5.3, 6.9, t));
        u("onda", t > 5.15 && t < 6.3 ? (t - 5.15) * 1.25 : t > 7.5 && t < 8.5 ? (t - 7.5) * 1.5 : 0);
      },
      glsl: `/* PUSH IT: un vicolo fra due muri di casse, di notte, sotto la pioggia. Nelle nicchie le statue, in fondo la macchina */
const float LAR=1.62;const vec3 MA=vec3(1.,.10,.50);
float neon(float z){float k=floor(z/2.4);float a=step(ne1.x,k)*step(k,ne1.y);return a*(1.-ne1.z*step(.55,h1(k+floor(T*17.))))*ne1.w;}
vec3 tinta(float k,float s){float r=h1(k*1.7+s*9.3);return r<.24?MA:(s<0.?VE:AR);}
vec3 nebbia(float y){return (vec3(.020,.038,.058)+vec3(.040,.052,.046)*exp(-abs(y-.6)*.55))*(.8+.35*ne1.w);}
vec3 luce(vec3 p,vec3 n,vec3 v,float lu){
  vec3 c=vec3(.020,.032,.055)*(.5+.5*n.y);
  vec3 L=pa-p;float d=dot(L,L);L/=sqrt(d);vec3 h=normalize(L-v);
  c+=ca*inten.x*(max(dot(n,L),0.)*.95+lu*pow(max(dot(n,h),0.),38.)*1.8)/(.35+d*.62);
  L=pb-p;d=dot(L,L);L/=sqrt(d);h=normalize(L-v);
  c+=cb*inten.y*(max(dot(n,L),0.)*.95+lu*pow(max(dot(n,h),0.),38.)*1.8)/(.35+d*.62);
  float k=floor(p.z/2.4);
  for(float i=-1.;i<2.;i++){float zc=(k+i+.5)*2.4;for(float s=-1.;s<2.;s+=2.){vec3 q=vec3(s*.95,1.75+.9*h1(k+i+s),zc);L=q-p;d=dot(L,L);L/=sqrt(d);h=normalize(L-v);
    c+=tinta(k+i,s)*neon(zc)*(max(dot(n,L),0.)*1.0+lu*pow(max(dot(n,h),0.),24.)*1.1)/(.45+d*.60);}}
  return c;
}
vec3 mondo(vec3 ro,vec3 rd,float px,float rif,out float prof){
  vec3 c=vec3(0);float A=0.;float s=sign(rd.x);float ax=max(abs(rd.x),1e-4);prof=60.;
  /* la macchina */
  if(au.y>.001&&rd.z>0.){float t=(au.x-ro.z)/rd.z;if(t>.02){vec3 p=ro+rd*t;vec2 q=vec2((p.x-au.z)/1.50,abs(p.y)/.86);
    if(abs(q.x)<.5&&q.y<1.&&q.y>0.){vec4 m=texture(mac,vec2(q.x+.5,1.-q.y*.955-.03));float a=m.a;if(a>.01){float k=floor(p.z/2.4);
      vec3 la=mix(VE,AR,smoothstep(-.35,.35,q.x))*(.4+1.2*neon(p.z-.5));vec3 b=m.rgb*m.rgb*1.5*la*au.y+m.rgb*m.rgb*m.rgb*MA*.5*neon(p.z-3.);
      b+=m.rgb*(ca*inten.x+cb*inten.y)*.05;c=b*exp(-t*fog);A=a;prof=t;}}
  }}
  float tM=prof;
  /* muro di casse; una colonna si' e una no, fino a due piani, e' una nicchia con dentro una statua */
  float t=(LAR-s*ro.x)/ax;
  if(t>0.&&t<tM&&t<60.){vec3 p=ro+rd*t;float y=abs(p.y),col=floor(p.z/1.2),par=mod(col+(s>0.?1.:0.),2.);float alt=5.5+5.*h1(floor(col/2.)*3.3+s);
    float w=px*t/max(ax,.16)*.55;vec2 q=vec2(fract(p.z/1.2)-.5,0.)*1.2;float pi=y<1.32?0.:1.;
    bool nic=par<.5&&y<2.62&&y>.05;float neo_=neon(p.z);vec3 tc=tinta(floor(p.z/2.4),s);
    if(nic){ /* cornice accesa della nicchia */
      float yy=y-(pi<.5?.06:1.34),H=pi<.5?1.24:1.24;vec2 e=vec2(.6-abs(q.x),min(yy,H-yy));float b=min(e.x,e.y);
      if(b<.055){float li=smoothstep(.014+w,.0,abs(b-.030));vec3 n=normalize(vec3(-s,0.,0.));c+=(1.-A)*(vec3(.06,.065,.075)*luce(vec3(s*LAR,y,p.z),n,rd,.6)+tc*li*neo_*2.1)*exp(-t*fog);A=1.;prof=t;}
      else{ /* la statua, mezzo passo dentro */
        float t2=(LAR+.16-s*ro.x)/ax;vec3 p2=ro+rd*t2;float y2=abs(p2.y),y0=pi<.5?.10:1.38;float id=col*3.+pi*57.+(s>0.?311.:0.),rr=h1(id),r2=h1(id+7.7);
        float al=step(rr*.55+.18,su),sal=al*abs(sin(T*7.2+r2*.9))*.06+.018*bat*(1.-al)*r2;vec2 v=vec2((p2.z/1.2-col-.5)*1.2/.62+.5,(y2-y0-sal)/(1.12*(.92+.08*r2)));
        if(v.y>0.&&v.y<1.&&v.x>0.&&v.x<1.){float f=al>.5?2.+floor(r2*3.99):floor(r2*2.3);float mi=h1(id+3.1)>.5?1.:-1.;v.x=.5+(v.x-.5)*mi;
          vec4 m=textureGrad(st,vec2((f+clamp(v.x,.004,.996))/6.,1.-v.y),vec2(px*t2/.62/6./max(ax,.12),0.),vec2(0.,px*t2/1.12));
          if(m.a>.02){vec2 n2=m.rg*2.-1.;n2.x*=mi;float nz=sqrt(max(.03,1.-dot(n2,n2)));vec3 n=normalize(vec3(-s*nz,n2.y,n2.x));
            vec3 b=vec3(.42,.45,.52)*luce(vec3(s*(LAR-.25),y2,p2.z),n,rd,5.)*(.3+.7*m.b);
            /* il neon della nicchia le disegna il contorno */
            b+=tc*neo_*pow(1.-nz,1.6)*2.4*m.b+mix(VE,AR,step(0.,n2.x))*pow(1.-nz,2.)*.6;c+=(1.-A)*m.a*b*exp(-t2*fog);A+=(1.-A)*m.a;prof=t2;}}
        /* fondo della nicchia */
        vec3 b=tc*neo_*.17*(1.2-abs(q.x))+vec3(.004,.006,.010);c+=(1.-A)*b*exp(-t*fog);A=1.;prof=min(prof,t2);}
    }else if(y<alt){float cy=floor(y/.9);q.y=(fract(y/.9)-.5)*.9;float id=col*7.+cy*131.+(s>0.?57.:0.);vec3 n;float al,sp,lu;cassa(q,id,w,n,al,sp,lu);
      vec3 N=normalize(vec3(-s*n.z,n.y,n.x));float acc=step(h1(id+.7),.34),tr=h1(id+2.2);vec3 tl=tr<.3?MA:tr<.75?(s<0.?VE:AR):(s<0.?AR:VE);
      vec3 b=vec3(.9,.95,1.1)*al*luce(vec3(s*LAR,y,p.z),N,rd,sp*5.)*3.4;
      b+=al*sp*(s<0.?VE:AR)*.10*max(N.y,0.);b+=tl*lu*acc*(.12+neo_)*1.5;
      /* acqua che cola sulle casse */
      float co=no(vec2(p.z*23.,y*1.5+T*1.1));b+=al*sp*smoothstep(.72,.9,co)*(ca*inten.x+cb*inten.y+tc*neo_)*.35;
      c+=(1.-A)*b*exp(-t*fog);A=1.;prof=min(prof,t);}
  }
  if(A<1.){ /* sopra i tetti: torri lontane e cielo basso */
    float x=rd.x/max(rd.z,.05),y=abs(rd.y)/max(rd.z,.05);vec3 b=vec3(.012,.020,.036)+vec3(.030,.042,.046)*exp(-y*1.1);
    for(float i=0.;i<2.;i++){float sc=mix(9.,5.,i),k=floor(x*sc+i*3.3),h=.55+1.3*h1(k+i*31.);if(y<h){vec2 g=vec2(fract(x*sc+i*3.3),y*sc*2.);float fi=h2(vec2(k*9.+floor(g.x*9.),floor(g.y*6.)));b=mix(b,vec3(.006,.010,.018),.55);
        b+=(fi<.03?VE:fi<.065?AR:fi<.08?MA:vec3(0))*smoothstep(.5,.2,abs(fract(g.x*9.)-.5))*smoothstep(.5,.2,abs(fract(g.y*6.)-.5))*.26*(.5+.5*ne1.w)*smoothstep(0.,.25,y);}}
    c+=(1.-A)*b;}
  c+=nebbia(abs(ro.y+rd.y*min(prof,30.)))*(1.-exp(-min(prof,40.)*fog*.9))*step(.5,A);
  return c;
}
vec3 alone(vec3 l,vec3 col,float k,vec3 ro,vec3 rd,float prof,float y){
  vec3 L=vec3(l.x,y,l.z)-ro;float z=L.z;if(z<.05||k<.01)return vec3(0);
  float tt=dot(L,rd);vec3 q=L-rd*tt;float d=length(q);float oc=smoothstep(-.4,.1,prof-tt+.25);
  float r=.055;float nu=smoothstep(r*1.25,r*.55,d)*3.4;float al=.030/(d*d+.012)*.22+.055/(d+.05)*.35;
  float la=exp(-abs(q.y)*48.)*exp(-abs(q.x)*1.5)*.85;
  return (mix(col,vec3(1.,.95,.7),.45)*nu+col*(al+la))*k*oc*exp(-tt*fog*.7);
}
vec3 scena(vec2 p){
  float ca2=cos(cam.w),sa=sin(cam.w);p=mat2(ca2,-sa,sa,ca2)*p;
  vec3 ro=vec3(cam.x,cam.y,cam.z),rd=normalize(vec3(p.x+mira.y,p.y-mira.x,mira.z));float px=1./(min(R.x,R.y*.62)*mira.z)*1.15;
  float prof,tf=rd.y<0.?-ro.y/rd.y:1e3;vec3 c=mondo(ro,rd,px,0.,prof);
  if(rd.y<0.&&tf<40.&&prof>=tf){
    vec3 f=ro+rd*tf;
    float ac=no(f.xz*vec2(1.3,.8))*.65+no(f.xz*vec2(4.,2.6)+7.)*.35,po=smoothstep(.34,.50,ac);
    vec2 w=(vec2(no(f.xz*vec2(9.,5.)+T*.3),no(f.xz*vec2(8.,6.)-T*.25+9.))-.5)*mix(.09,.012,po)+cerchi(f.xz)*.05*po*exp(-tf*.25);
    vec3 r2=normalize(vec3(rd.x+w.x,rd.y+abs(w.y)*.3,rd.z+w.y));float pr;vec3 ri=mondo(ro,r2,px*2.,1.,pr);
    float fre=mix(.22,1.,pow(1.-abs(rd.y),3.));
    vec3 b=vec3(.050,.054,.062)*(.5+.6*ac)*(1.-.6*po)*luce(f,vec3(0,1,0),rd,.0)*exp(-tf*fog);
    c=b+ri*mix(.38,1.05,po)*fre;
    for(int i=0;i<2;i++){vec3 l=i==0?pa:pb,k=i==0?ca*inten.x:cb*inten.y;float X=(l.x-ro.x)/(l.z-ro.z)-rd.x/rd.z;if(l.z>ro.z+.1)c+=k*exp(-abs(X+w.x*1.5)*(10.+8.*po))*.42*exp(-abs(f.z-l.z)*.16)*mix(.5,1.,po)*smoothstep(l.z-.1,l.z-1.6,f.z);}
    prof=tf;
  }
  /* aria accesa dai neon, ogni lato del suo colore */
  vec3 nn=vec3(0);for(float i=0.;i<6.;i++){float k=floor(ro.z/2.4)+i,zc=(k+.5)*2.4;for(float s=-1.;s<2.;s+=2.){vec3 L=vec3(s*1.2,1.6,zc)-ro;float t=dot(L,rd);float d=length(L-rd*t);nn+=tinta(k,s)*neon(zc)*exp(-d*1.7)*exp(-t*.10)*step(0.,t);}}
  c+=nn*.13;
  c+=alone(pa,ca,inten.x,ro,rd,prof,pa.y)+alone(pb,cb,inten.y,ro,rd,prof,pb.y);
  return c;
}
`
    };
  }
  {
    const CO = [0.04, 1.0, 0.42],
      AM = [1.0, 0.42, 0.03];
    const su = corsa([[0, 0], [1, 0.35], [3.2, 2.7], [5.6, 6.3], [6.6, 7.1], [8.45, 7.5]]),
      testa = corsa([[0, -0.95], [0.9, -0.3], [2.2, 0.35], [5.2, 0.75], [6.2, 1.6], [7, 2.6]]),
      zo = corsa([[0, 1.25], [1.6, 1.0], [4.6, 0.86], [5.9, 1.06], [6.5, 0.9], [7.6, 0.84], [8.35, 0.62]]),
      amp = corsa([[0, 0.5], [1.5, 0.36], [4.2, 0.24], [5.9, 0.045], [6.3, 0.03], [7, 0.16], [8.4, 0.3]]);
    MONDI["Angelina Mango|Marco Mengoni"] = {
      tex: ["statue", "foglie"],
      neo: 1,
      due: "due-canto",
      luci: [CO, AM],
      bt: 0.56,
      esce: '<div class="usc mic" aria-hidden="true"><i></i><i></i><img alt="" src="oro/imm/mic.webp?1"></div>',
      passo(t, u, bat) {
        const ro = ss(6.1, 7.5, t),
          sc = Math.exp(-Math.max(0, t - 6.15) * 2.6) * ss(6.12, 6.16, t),
          tre = 0.016 * sc;
        u("bui", 0);
        u("cam", 0.05 * Math.sin(t * 1.1) + tre * Math.sin(t * 83), su(t), su(t) + testa(t), 0.05 * Math.sin(t * 0.8) * (1 - ro));
        u("mira", amp(t), ro, zo(t) * (1 - 0.018 * bat));
        u("ca", ...CO);
        u("cb", ...AM);
        u("inten", ss(0.05, 0.5, t) * (1 + 0.35 * bat + 1.6 * sc + 2.2 * ss(7.4, 8.4, t)), ss(0.25, 0.8, t) * (1 + 0.35 * bat + 1.6 * sc + 2.2 * ss(7.4, 8.4, t)));
        u("su", ss(6.0, 6.8, t));
        u("onda", t > 6.15 && t < 7.4 ? (t - 6.15) * 1.3 : 0);
      },
      glsl: `
float voce(float y,int i){float k=float(i)*3.14159;return mira.x*sin(y*2.7-T*2.3+k)+.25*mira.x*sin(y*6.1+T*2.9+k*1.7+1.);}
float fondoV(float y,int i){return cos(y*2.7-T*2.3+float(i)*3.14159);}
/* una voce: cinque fili che vibrano */
vec3 filo(vec2 q,int i,vec3 c,float quale){
  float cima=cam.z,y=q.y;if(y>cima+.25)return vec3(0);
  float x=voce(y,i),dx=(voce(y+.01,i)-x)/.01,pe=1./sqrt(1.+dx*dx),f=fondoV(y,i);
  float dav=smoothstep(-.25,.25,f);dav=quale>.5?dav:1.-dav;if(dav<.01)return vec3(0);
  float fine=smoothstep(cima-.2,cima-.5,y),a=0.,e=.010+.010*smoothstep(-1.,1.,f);
  for(int k=0;k<5;k++){float s=float(k)-2.;float o=s*e*(1.1+.9*sin(y*4.3+T*3.1+s*1.3))+.004*sin(y*40.-T*26.+s*2.)*bat;
    float d=abs(q.x-x-o)*pe;a+=exp(-d*d/(.000009*(1.+f*.5)))*1.1+.0011/(d+.006);}
  float al=abs(q.x-x)*pe;float h=.030/(al+.05)*.26;
  float yt=cima-.22;vec2 te=vec2(q.x-voce(yt,i),y-yt);float pu=.00055/(dot(te,te)+.00012);
  return (c*(a*.8+h)+mix(c,vec3(1.,.95,.8),.35)*pow(min(a*.42,1.6),2.)*.42)*fine*dav+mix(c,vec3(1.,.95,.8),.3)*pu*dav;
}
/* luce delle voci su un punto di una quinta: posto, normale */
vec3 tocca(vec2 q,vec3 n,float lu){vec3 s=vec3(0);for(int i=0;i<2;i++){float yy=min(q.y,cam.z-.2);vec3 L=vec3(voce(yy,i)-q.x,yy-q.y,.13+.07*fondoV(yy,i));float d=dot(L,L);L/=sqrt(d);
  s+=(i==0?ca*inten.x:cb*inten.y)*(max(dot(n,L),0.)+lu*pow(max(dot(n,normalize(L+vec3(0,0,1))),0.),30.)*1.5)*.034/(d+.018);}return s;}
float sveglia(float yc){return smoothstep(.30,-.35,yc-(cam.z-.25));}
const vec3 MA=vec3(1.,.10,.50);
vec3 giorno(vec2 p){ // fuori: la notte sopra i tetti, le torri di casse e una luna che e' un altoparlante
  vec2 s=p-vec2(0.,.22);float r=length(s),a=atan(s.y,s.x);
  vec3 c=mix(vec3(.030,.055,.085),vec3(.010,.018,.034),smoothstep(-.6,.9,p.y));
  float nu=no(p*vec2(2.2,3.4)+vec2(T*.10,0.))*.6+no(p*vec2(5.,8.)-T*.08)*.4;c+=mix(VE,AR,smoothstep(-.4,.4,p.x))*nu*nu*.10*smoothstep(1.2,.1,r);
  float R0=.235*(1.+.03*bat);
  for(float k=0.;k<4.;k++){float q=abs(r-R0*(1.-k*.235));float w=k<.5?1.:.35;c+=mix(MA,mix(VE,AR,smoothstep(-.15,.15,s.x)),k<.5?0.:1.)*(smoothstep(.009,.002,q)*1.5+.0016/(q*q+.0011)*.35)*w;}
  c=mix(c,c*.35+vec3(.012,.014,.020),smoothstep(R0,R0-.01,r)*.5);c+=MA*exp(-max(r-R0,0.)*5.)*.16;
  for(float i=0.;i<2.;i++){float sc=mix(5.5,3.4,i),k=floor(p.x*sc+i*.37),h=-.62+.75*h1(k*3.1+i*17.)*smoothstep(.05,.5,abs(p.x))+.16*i-.25*i;if(p.y<h){vec2 g=vec2(fract(p.x*sc+i*.37),p.y*sc*1.25);float f=h2(vec2(k*7.+floor(g.x*4.),floor(g.y*4.)));vec2 e=abs(vec2(fract(g.x*4.),fract(g.y*4.))-.5);
    c=vec3(.008,.012,.020)+(f<.10?VE:f<.19?AR:f<.24?MA:vec3(.03))*smoothstep(.34,.26,max(e.x,e.y))*.55;c+=vec3(.05,.07,.09)*smoothstep(.03,.0,h-p.y);}}
  return c;}
/* dietro le celle: il muro di casse */
vec4 muro(vec2 p){vec2 q=vec2(p.x*1.42+cam.x*.62,p.y*1.42+cam.y*.62)/.42,ce=floor(q/vec2(1.2,.9)+.5),l=q-ce*vec2(1.2,.9);float id=h2(ce+5.),di=length(ce*vec2(.504,.378)-vec2(cam.x,cam.y)*.62-vec2(0.,.1));
  float v=clamp(mira.y*2.6-di*1.15-.25*id,0.,1.);v=v*v*(3.-2.*v);float sz=1.-v;if(sz<.03)return vec4(0);float an=v*(id-.5)*5.;l=mat2(cos(an),-sin(an),sin(an),cos(an))*l/sz;if(abs(l.x)>.6||abs(l.y)>.45)return vec4(0);
  vec3 n;float al,sp,lu;cassa(l,ce.x*7.+ce.y*131.,1.42/.42*1.3/(R.x*mira.z),n,al,sp,lu);vec2 w=vec2(p.x,p.y+cam.y);float k=h2(ce+9.);vec3 tc=k<.3?MA:k<.65?VE:AR;
  return vec4(al*2.6*(tocca(w,n,sp*2.)+vec3(.05,.07,.11)*(.5+.5*n.y))+tc*lu*step(h2(ce+2.),.30)*(.20+.5*bat)*.9,1.);}
/* una fila di celle. d = quanto è lontana, gr = spessore del telaio, pie = 1 con le figure dentro */
vec4 celle(vec2 p,float par,float sca,float gr,float fig,float seme){
  vec2 q=vec2(p.x*sca+cam.x*par,p.y*sca+cam.y*par),G=vec2(.50,.66),ce=floor(q/G+vec2(.5,0.)),l=q-(ce+vec2(0.,.5))*G;
  float id=h2(ce+seme),di=length(vec2(ce.x*G.x-cam.x*par,(ce.y+.5)*G.y-cam.y*par-.1));
  float v=clamp(mira.y*2.6-di*1.15-.25*id,0.,1.);v=v*v*(3.-2.*v);
  float an=v*(id-.5)*5.,co=cos(an),si=sin(an),sz=1.-v*.999;vec2 k=mat2(co,-si,si,co)*l/max(sz,.001);
  vec4 o=vec4(0);if(sz<.02)return o;
  float px=1.3*sca/(R.x*mira.z)/max(sz,.05);
  vec2 b=G*.5-abs(k);float m=min(b.x,b.y);if(m<-.002)return o;
  /* un punto del mondo davanti, per la luce */
  vec2 w=vec2(p.x,p.y+cam.y);
  float e=m/gr;
  if(m<gr+px){vec3 n=b.x<b.y?vec3(-sign(k.x)*sqrt(max(0.,1.-pow(1.-e,2.)))*-.8,0.,1.-.6*e):vec3(0.,sign(k.y)*.8*sqrt(max(0.,1.-pow(1.-e,2.))),1.-.6*e);n=normalize(n);
    vec3 c=vec3(.34,.37,.42)*(tocca(w,n,1.)+vec3(.030,.042,.060)+mira.y*mix(VE,AR,smoothstep(-.3,.3,p.x))*.3*max(n.y,0.));float ac=sveglia((ce.y+.5)*G.y/sca+(cam.y-cam.y*par/sca));vec3 tc=id<.3?MA:id<.65?VE:AR;c+=tc*smoothstep(.5,.1,abs(e-.5))*(.05+.95*ac)*(fig>.5?.85:.0)*(.75+.25*bat);float a=smoothstep(gr+px,gr-px,m);o=vec4(c*a,a);}
  if(fig>.5&&m>gr*.6&&o.a<.99){
    float sv=sveglia((ce.y+.5)*G.y/sca*1.+(cam.y-cam.y*par/sca));
    vec3 tc2=id<.3?MA:id<.65?VE:AR;
    /* la parete di fondo della cella: carta a quadretti */
    vec2 g=abs(fract(k*vec2(20.,20.))-.5);float li=smoothstep(.44,.5,max(g.x,g.y));
    vec3 c=(vec3(.055,.058,.066)+vec3(.03)*li)*(vec3(.14,.20,.28)+tc2*sv*1.5+tocca(w,vec3(0,0,1),0.)*1.3)*(1.-.5*smoothstep(.0,.33,abs(k.y+.1)));
    float a=.96*(1.-mira.y);
    /* la pianta che cresce alle spalle */
    for(int j=0;j<3;j++){float h=h1(id*31.+float(j)*3.7),cr=smoothstep(.15*float(j),.75+.15*float(j),sv);if(cr<.02)continue;float s2=.56*cr*(.8+.35*h);vec2 f=(k-vec2((float(j)-1.)*.145,-G.y*.5+gr))/s2;float r=(float(j)-1.)*-.38+.10*sin(T*1.7+h*9.);f=mat2(cos(r),-sin(r),sin(r),cos(r))*f;
      if(abs(f.x)<.49&&f.y>0.&&f.y<.98){vec4 t=textureLod(mac,vec2((floor(h*3.99)+f.x+.5)/4.,1.-f.y),log2(max(1.,512.*px/s2*.9)));vec2 n2=t.rg*2.-1.;vec3 n=vec3(n2,sqrt(max(.05,1.-dot(n2,n2))));vec3 z=vec3(.55,.62,.62)*(tocca(w,n,1.)*1.1+vec3(.02,.03,.04)+tc2*.25*sv*max(.2,n.y)+mira.y*vec3(.06,.10,.12))*(.3+.7*t.b);c=mix(c,z,t.a);a=max(a,t.a);}}
    /* la figura: tutte uguali, ondeggiano insieme come un metronomo. Svegliata, alza le braccia */
    {float al=step(.55,sv),ri=sin(T*5.61)*mix(.012,.035,al);vec2 f=vec2((k.x-ri*(k.y+.33)*1.6)/.285,(k.y+G.y*.5-gr*.9-al*.018*abs(sin(T*5.61+id*3.)))/.57);
      if(abs(f.x)<.5&&f.y>0.&&f.y<1.){float q2=al>.5?2.+floor(id*3.99):0.,mi=al>.5&&id>.5?-1.:1.;vec4 t=textureGrad(st,vec2((q2+clamp(f.x*mi+.5,.004,.996))/6.,1.-f.y),vec2(px/.285/6.,0.),vec2(0.,px/.57));
        vec2 n2=t.rg*2.-1.;n2.x*=mi;vec3 n=vec3(n2,sqrt(max(.03,1.-dot(n2,n2))));vec3 z=vec3(.46,.50,.58)*(tocca(w,n,4.)*1.25+tc2*sv*pow(1.-n.z,1.5)*1.6+vec3(.030,.034,.042)*max(.2,n.y*.5+.6)+mira.y*vec3(.10,.14,.18)*max(.15,n.z*.5+n.y*.5))*(.25+.75*t.b);c=mix(c,z,t.a);a=max(a,t.a);}}
    o+=(1.-o.a)*vec4(c*a,a);}
  return o;
}
vec3 scena(vec2 p){
  float c0=cos(cam.w),s0=sin(cam.w);p=mat2(c0,-s0,s0,c0)*p/mira.z;vec2 w=vec2(p.x,p.y+cam.y);
  vec3 c=mix(vec3(.012,.013,.017)+vec3(.05,.035,.028)*exp(-abs(p.x)*3.)*.4,giorno(p*mira.z),smoothstep(0.,.35,mira.y));
  vec4 a=muro(p);a.rgb*=.75;c=c*(1.-a.a)+a.rgb; // lontano: il muro di casse
  c+=filo(w,0,ca,0.)*inten.x+filo(w,1,cb,0.)*inten.y;
  a=celle(p,1.,1.,.014,1.,1.);c=c*(1.-a.a)+a.rgb;
  c+=filo(w,0,ca,1.)*inten.x+filo(w,1,cb,1.)*inten.y;
  a=celle(p,1.9,.62,.030,0.,9.);a.rgb*=.55;c=c*(1.-a.a)+a.rgb; // vicine: la gabbia davanti agli occhi
  /* il giardino che entra dai bordi quando la gabbia cede */
  if(su>.01)for(int j=0;j<10;j++){float h=h1(float(j)*7.3+2.),s=j%2==0?-1.:1.,y=-1.0+float(j/2)*.44+.1*h,cr=smoothstep(.09*float(j/2),.45+.11*float(j/2),su);if(cr<.02)continue;
    vec2 f=(p*mira.z-vec2(s*(.60-.06*h),y))/(.80*cr*(.8+.4*h));float r=s*(1.05-.28*float(j/2)+.4*h)-.0+.05*sin(T*1.5+h*8.);f=mat2(cos(r),-sin(r),sin(r),cos(r))*f;
    if(abs(f.x)<.49&&f.y>0.&&f.y<.98){vec4 t=texture(mac,vec2((floor(h*3.99)+f.x+.5)/4.,1.-f.y));vec2 n2=t.rg*2.-1.;n2=mat2(cos(r),sin(r),-sin(r),cos(r))*n2;vec3 n=vec3(n2,sqrt(max(.05,1.-dot(n2,n2))));vec3 z=vec3(.20,.27,.26)*(vec3(.06,.10,.13)+.35*max(n.z,0.)*mix(VE,AR,smoothstep(-.3,.3,p.x))*.5)+mix(VE,AR,step(0.,n.x))*pow(1.-n.z,1.3)*.75+MA*max(dot(n,normalize(vec3(-p.x,.25-p.y,.2))),0.)*.22+pow(max(dot(n,normalize(vec3(-s*.3,.5,1.))),0.),40.)*vec3(.5,.7,.7)*.5;z*=1.*(.25+.75*t.b);c=mix(c,z,t.a);}}
  return c;
}
`,
      chi: [[0.28, 0.52, 1.4], [0.67, 0.34, 1.4]]
    };
  }
  {
    const TE = [0.04, 1.0, 0.42],
      VI = [1.0, 0.42, 0.03];
    /* l'altalena: ogni volta che tornano verso il centro arrivano un po' più vicini, a 6,1 si prendono le mani */
    const AMP = corsa([[0, 0.1], [1.7, 0.17], [3.9, 0.235], [6.1, 0.3]]),
      ang = (t, f) => (t < 6.1 ? AMP(t) * (0.3 + 0.7 * Math.cos(((t - 6.1) * 6.28319) / 2.2 - f * (1 - ss(4.4, 6, t)))) : 0.3),
      cy = corsa([[0, 0.1], [1.3, 0.02], [2.9, 0.06], [4.4, 0.14], [5.9, 0.06], [6.2, 0.07], [7.3, 0.34], [7.7, 0.3], [8.4, 0.06]]),
      zo = corsa([[0, 1.5], [1.3, 1.22], [2.9, 1.2], [4.4, 0.66], [5.5, 0.74], [6.1, 1.5], [6.35, 1.42], [7.3, 0.6], [7.7, 0.66], [8.4, 2.1]]);
    const man0 = (x, s, L) => [s * (-0.62 + 0.178 * Math.cos(x) + L * Math.sin(x)), 1.56 + 0.178 * Math.sin(x) - L * Math.cos(x), x];
    MONDI["Aka 7even|LDA"] = {
      tex: ["altalena", "lampadario"],
      neo: 1,
      due: "due-poesie",
      luci: [TE, VI],
      bt: 0.55,
      lf: 0.6,
      esce: '<div class="usc let" aria-hidden="true"><i></i><i></i><img alt="" src="oro/imm/lettera.webp?1"></div>',
      passo(t, u, bat) {
        const L = 1.505, // quanto è lunga l'altalena fino alla mano
          a = ang(t, 0),
          b = ang(t, 0.5),
          A = man0(a, 1, L),
          B = man0(b, -1, L),
          se = ss(1.5, 2.5, t),
          cx = mx(mx(A[0] - 0.1, B[0] + 0.1, se) * 0.9, 0, ss(3.0, 4.2, t)),
          ro = ss(6.15, 7.3, t),
          col = Math.exp(-Math.max(0, t - 6.1) * 2.8) * ss(6.07, 6.11, t),
          tr = 0.012 * col;
        u("bui", 0);
        u("pa", ...A);
        u("pb", ...B);
        u("cam", cx + tr * Math.sin(t * 79), cy(t) + tr * Math.sin(t * 97), 0, 0.10 * Math.sin((t - 6.1) * 1.43 + 1.57) * (1 - ss(5.2, 6.1, t)) + 0.13 * Math.sin((t - 6.1) * 2.3) * ss(6.1, 7, t) * (1 - ss(7.6, 8.3, t)));
        u("mira", ro, col, zo(t) * (1 + 0.012 * bat));
        u("ca", ...TE);
        u("cb", ...VI);
        const k = 1 + 0.3 * bat + 1.8 * col + 3 * ss(7.6, 8.4, t);
        u("inten", ss(0.05, 0.6, t) * k, ss(0.4, 1.2, t) * k);
        u("su", t < 6.1 ? 0 : ss(6.1, 7.2, t) + 0.25 * bat * ro);
        u("onda", t > 6.1 && t < 7.4 ? (t - 6.1) * 1.3 : 0);
      },
      glsl: `
const float PX=.62,PY=1.56,LU=1.25,SP=.62,TER=-.56; // perni, lunghezza della stoffa, grandezza della figura, palco
vec3 ld(vec2 w,vec3 n,float lu,float lon){vec3 s=vec3(0);for(int i=0;i<2;i++){vec3 L=vec3((i==0?pa.xy:pb.xy)-w,.16+lon);float d=dot(L,L);L/=sqrt(d);
  s+=(i==0?ca*inten.x:cb*inten.y)*(max(dot(n,L),0.)+lu*pow(max(dot(n,normalize(L+vec3(0,0,1))),0.),34.)*1.3)*.15/(d+.10+lon*lon);}
  vec3 L=normalize(vec3(-w.x*.7,1.15-w.y,.55));s+=vec3(1.,.62,.26)*.55*su*(max(dot(n,L),0.)*.75+lu*.5*pow(max(dot(n,normalize(L+vec3(0,0,1))),0.),22.));return s;}
/* un'altalena: la stoffa fin lassù, e chi ci sta seduto */
vec4 alta(vec2 w,int i,float px){
  float m=i==0?1.:-1.,th=i==0?pa.z:pb.z;vec2 q=vec2(w.x*m+PX,w.y-PY);float c0=cos(th),s0=sin(th);vec2 k=mat2(c0,-s0,s0,c0)*q;
  /* la stoffa segue con un filo di ritardo */
  float u=clamp(-k.y/LU,0.,1.),fl=.018*sin(k.y*5.+T*2.3+float(i)*2.)*u*u*(1.-u)*(1.-u)*9.;vec4 o=vec4(0);
  if(k.y>-LU-SP&&k.y<-LU+.002&&abs(k.x)<SP*.5){vec2 v=vec2(k.x/SP+.5,(-k.y-LU)/SP);vec4 t=textureLod(st,v,log2(max(1.,800.*px/SP)));
    vec2 n2=t.rg*2.-1.;n2=vec2(c0*n2.x-s0*n2.y,s0*n2.x+c0*n2.y);n2.x*=m;vec3 n=vec3(n2,sqrt(max(.03,1.-dot(n2,n2))));
    vec3 z=vec3(.95,.96,1.)*(ld(w,n,1.,0.)+vec3(.016,.020,.026)*(1.+n.y))*(.25+.75*t.b);o=vec4(z*t.a,t.a);}
  else if(k.y>-LU&&k.y<.3){for(int s=0;s<2;s++){float X=s==0?mix(-.066,-.0775,u):mix(.054,.0625,u)+fl,l=mix(.011,.0185,u),d=(k.x-X)/l;if(abs(d)>1.15)continue;
    float a=smoothstep(1.+px/l,1.-px/l,abs(d)),f=d*7.+sin(k.y*9.)*.9;vec3 n=normalize(vec3((d*.9+.55*cos(f))*m,0.,1.));
    vec3 z=vec3(.95,.96,1.)*(ld(w,n,.6,0.)+vec3(.012,.016,.02))*(.7+.3*sin(f));o.rgb=mix(o.rgb,z,a);o.a=max(o.a,a);}}
  return o;}
/* le poesie: fogli scritti a mano che passano da uno all'altra di nascosto, e poi volano tutti */
vec4 foglio(vec2 w,vec2 c,float gr,float a,float gi,float se,float px){
  vec2 q=w-c;if(dot(q,q)>gr*gr*1.1)return vec4(0);float co=cos(a),si=sin(a),fo=cos(gi);q=mat2(co,-si,si,co)*q;q.x/=max(abs(fo),.06);
  q/=gr;q.x+=.10*sin(q.y*3.+se*9.+T*3.)*(1.-abs(fo)*.5);vec2 b=vec2(.52,.72)-abs(q);float m=min(b.x,b.y),p2=px/gr;if(m<-p2)return vec4(0);
  vec3 n=normalize(vec3(sin(gi)*.8+.35*cos(q.y*3.+se*9.),.25*sin(q.x*4.),.6+abs(fo)));
  float r=(q.y+.6)/.125,ri=floor(r),lu2=.30+.18*h1(ri+se*17.),ink=0.;if(ri>=0.&&ri<9.&&q.x<lu2&&q.x>-.42){float y=fract(r)-.5,x=q.x*34.+se*40.+ri*9.;float l=.30*sin(x)*sin(x*.37+ri)+.14*sin(x*2.3);ink=smoothstep(.17+p2*6.,.06,abs(y-l))*step(.16,abs(sin(x*.19+ri*2.)));}
  vec3 z=vec3(.97,.96,.93)*(ld(w,n,.5,0.)*1.5+vec3(.03));z*=1.-.85*ink*smoothstep(.02,.004,px/gr*.25);float al=smoothstep(-p2,p2,m);return vec4(z*al,al);}
/* la parete di casse: q in metri, tocca = la luce che ci arriva */
vec3 casse(vec2 q,float px,float se,float ac,vec3 lz){vec2 k=q/.30,ce=floor(k/vec2(1.2,.9)+.5),l=k-ce*vec2(1.2,.9);vec3 n;float al,sp,lu,h=h2(ce+se+9.);cassa(l,ce.x*7.+ce.y*131.+se,px/.30,n,al,sp,lu);
  vec3 tc=h<.34?vec3(1.,.10,.50):h<.67?VE:AR;return al*2.2*(lz*(.35+.65*max(0.,n.z))+lz*sp*pow(max(0.,n.y*.6+n.z*.6),14.)*1.6+vec3(.04,.07,.10)*(.5+.5*n.y))+tc*lu*step(h2(ce+se+2.),ac)*(.28+.55*bat);}
vec3 sala(vec2 w,float px){ // il fondo: colonne, drappi
  vec2 q=vec2(w.x-cam.x*.45,w.y-cam.y*.45);vec3 c;
  float g=.46,x=q.x+g*.5,ic=floor(x/g),l=(x-(ic+.5)*g);float R0=.082*(1.-.05*q.y);
  float ap=clamp(su*1.5-abs(ic+.0)*.16,0.,1.);
  float fo=q.x*34.+2.5*sin(q.x*7.)+sin(q.y*2.+q.x*9.)*.5;vec3 n=normalize(vec3(.8*cos(fo),.0,1.));
  c=casse(q,px,1.,.10+.5*su,ld(w,vec3(0.,0.,1.),0.,.20)*1.3);
  /* i drappi bianchi che si srotolano quando si prendono per mano */
  {float u=q.x+.23,i2=floor(u/g),x2=u-(i2+.5)*g,h=h1(i2*3.1+4.),fi=1.45-2.6*clamp(su*1.35-.30*h-abs(i2)*.05,0.,1.);float la=.10+.018*sin(q.y*5.+T*2.+h*9.);
    if(abs(x2)<la&&q.y>fi){float f=x2*130.+sin(q.y*4.+T*1.6+h*7.)*1.7;vec3 n3=normalize(vec3(.7*cos(f),.1,1.));vec3 z=mix(VE,AR,smoothstep(-.35,.35,x2+i2*g))*(.45+.38*sin(f))*(ld(w,n3,.3,.10)*.55);c=mix(c,z,smoothstep(la,la-px*1.5,abs(x2))*smoothstep(0.,px*3.,q.y-fi));}}
  if(abs(l)<R0+px){float e=l/R0,sc=sin(asin(clamp(e,-1.,1.))*11.);vec3 n4=normalize(vec3(e+.35*cos(asin(clamp(e,-1.,1.))*11.)*.5,0.,sqrt(max(.02,1.-e*e))));
    vec3 z=vec3(.10,.13,.15)*(.62+.38*sc)*(ld(w,n4,.9,.14)+vec3(.012,.03,.035));z+=(mod(ic,2.)<.5?VE:AR)*smoothstep(.0045+px,.0015,abs(abs(l)-R0*.80))*(.35+.5*bat+.6*su);c=mix(c,z,smoothstep(R0+px,R0-px,abs(l)));}
  return c;}
vec3 mondo(vec2 w,float px,float rif){
  vec3 c=sala(w,px);
  /* il lampadario: c'era già, spento */
  {vec2 q=(w-vec2(.035*sin(T*1.1),.995)-vec2(cam.x,cam.y)*.12)/.80;if(abs(q.x)<.5&&abs(q.y)<.5){vec4 t=textureLod(mac,vec2(q.x+.5,.5-q.y),log2(max(1.,800.*px/.80)));
    vec3 z=t.rgb*(vec3(.035,.05,.06)+ld(w,vec3(0,0,1),0.,.1)*.6+vec3(1.5,1.2,.85)*su)*1.1;c=mix(c,z,t.a);
    if(su>.01){const vec3 P[3]=vec3[3](vec3(.303,.245,7.),vec3(.305,.056,11.),vec3(.305,-.14,15.));float s=0.,tr=.75+.25*sin(T*23.);
      for(int j=0;j<3;j++){float y=j==0?.25:j==1?.0625:-.1375,W2=j==0?.1875:j==1?.3125:.425,N=j==0?7.:j==1?11.:15.;float st2=2.*W2/(N-1.),i3=clamp(floor((q.x+W2)/st2+.5),0.,N-1.);vec2 d=q-vec2(-W2+i3*st2,y-.0055*sin(i3/(N-1.)*3.14)*(1.+float(j)));float ac=step(h1(i3+float(j)*20.)*.8,su*1.2);s+=ac*(.00016/(dot(d,d)+.00006))*(.8+.2*sin(T*19.+i3*5.));}
      c+=vec3(1.,.82,.55)*s*min(su,1.3);}}
    c+=vec3(1.,.76,.48)*su*.16*exp(-length((w-vec2(0.,.98))*vec2(.8,1.))*2.1);}
  for(int i=0;i<2;i++){vec4 a=alta(w,i,px);c=c*(1.-a.a)+a.rgb;}
  /* prima di toccarsi: un foglio a ogni avvicinamento, col suo colore */
  if(rif<.5){
  for(int j=0;j<6;j++){float f=float(j),t0=.7+f*.88,t=(T-t0)/1.35;if(t<0.||t>1.||T>6.15)continue;bool da=j%2==0;vec2 A=da?pa.xy:pb.xy,B=da?pb.xy:pa.xy;float e=t*t*(3.-2.*t);vec2 P=mix(A,B,e)+vec2(0.,.26*sin(t*3.14)+.03*sin(t*14.));
    vec4 a=foglio(w,P,.062,.5*sin(t*9.+f),t*9.+f,f,px);a.rgb+=(da?ca:cb)*.25*a.a;c=c*(1.-a.a)+a.rgb;c+=(da?ca:cb)*.0016/(dot(w-P,w-P)+.006)*sin(t*3.14);}
  if(mira.x>.001||T>6.1)for(int j=0;j<26;j++){float f=float(j),h=h1(f*3.3+1.),h3=h1(f*5.7+2.),t=T-6.1-.25*h3;if(t<0.)continue;float r=(1.-exp(-t*2.1))*(.22+.72*h),an=f*2.4+t*(1.5-.7*h),de=sin(an);
    vec2 P=vec2(cos(an)*r,.07+de*r*.50+.30*t*(h3-.25)+.1*t);vec4 a=foglio(w,P,(.050+.035*h3)*(1.+.25*de*-1.),an*.7+h*6.,t*(3.+4.*h)+f,h,px);c=c*(1.-a.a)+a.rgb;}
  /* la luce nelle mani */
  for(int i=0;i<2;i++){vec2 d=w-(i==0?pa.xy:pb.xy);float r=dot(d,d);vec3 k=i==0?ca*inten.x:cb*inten.y;c+=mix(k,vec3(1)*dot(k,vec3(.4)),.45)*.00042/(r+.00022)+k*(.0042/(r+.03))*.8;}
  c+=vec3(1.,.9,.8)*mira.y*.02/(dot(w-pa.xy,w-pa.xy)+.02);}
  return c;}
vec3 scena(vec2 p){
  float c0=cos(cam.w),s0=sin(cam.w);vec2 w=mat2(c0,-s0,s0,c0)*p/mira.z+cam.xy;float px=1.2/(min(R.x,R.y*.62)*mira.z);
  if(w.y>TER)return mondo(w,px,0.);
  /* il palco lucido: un velo d'acqua */
  float pr=TER-w.y,z=1./(pr+.16);vec2 r=vec2(w.x,TER+pr*1.05);r.x+=.018*sin(z*9.+T*1.7)*pr*3.+.010*(no(vec2(w.x*26.,z*16.-T*.9))-.5)*(1.+6.*pr);r.y+=.03*(no(vec2(w.x*9.,z*22.+T*1.3))-.5)*pr*5.;
  vec3 c=mondo(r,px*2.5,1.)*mix(.85,.34,smoothstep(0.,.55,pr));
  float as=abs(fract(w.x*(1.+pr*-.9)*3.6)-.5);c+=(vec3(.05,.052,.056)*(.6+.4*no(vec2(w.x*40.,z*3.))))*ld(vec2(w.x,TER+.02),vec3(0,1,.2),0.,pr*1.2)*smoothstep(.0,.02+.02*pr,as);
  return c;}
`,
      chi: [[0.28, 0.56, 1.6], [0.73, 0.31, 1.6]]
    };
  }
  {
    const GI = [0.04, 1.0, 0.42],
      BL = [1.0, 0.42, 0.03];
    /* la moneta: quanto è lontana e quanto ha girato (in mezzi giri). A 6,1 si ferma sulla domanda, a 7,1 mostra la risposta */
    const lo = corsa([[0, 13], [1.6, 9.2], [3.6, 5.6], [5.2, 3.4], [6.1, 1.38], [6.9, 1.34], [7.15, 1.42], [7.6, 1.3], [8.4, 0.3]]),
      gi = t => (t < 6.1 ? -(6.1 - t) * 2.2 - 5 * (1 - Math.exp(-(6.1 - t) * 1.1)) * 0.6 : ss(6.78, 7.16, t)),
      rol = corsa([[0, -0.3], [3.2, 1.35], [6.1, 2.95], [7, 3.02], [8.45, 3.7]]),
      sal = corsa([[0, 0], [6.1, 3.6], [7.1, 3.75], [8.45, 6.5]]);
    MONDI["Madame|Marracash"] = {
      tex: ["statue", "moneta"],
      neo: 1,
      due: "due-volevo",
      luci: [GI, BL],
      bt: 0.6,
      lf: 0.75,
      esce: '<div class="usc sol" aria-hidden="true"><i></i><i></i><img alt="" src="oro/imm/soldo.webp?1"></div>',
      passo(t, u, bat) {
        const c1 = Math.exp(-Math.max(0, t - 6.1) * 3.2) * ss(6.07, 6.11, t),
          c2 = Math.exp(-Math.max(0, t - 7.12) * 2.6) * ss(7.09, 7.13, t),
          tr = 0.012 * (c1 + 1.4 * c2);
        u("bui", 0);
        u("cam", 0.34 * Math.sin(t * 0.9 + 0.5) * (1 - ss(5.2, 6.1, t)) + tr * Math.sin(t * 81), 0.34 * Math.cos(t * 0.75) * (1 - ss(5.2, 6.1, t)) + tr * Math.sin(t * 97), sal(t), rol(t));
        u("mira", -0.05, 0.16 * Math.sin(t * 0.7 + 2) * (1 - ss(4.6, 6, t)), mx(0.74, 0.62, ss(0, 3, t)) * (1 + 0.02 * bat));
        u("pa", lo(t), gi(t) * Math.PI, 0.5 - 0.5 * ss(4.8, 6.1, t));
        u("pb", c1, c2, Math.min(t, 6.1));
        u("ca", ...GI);
        u("cb", ...BL);
        u("inten", ss(0.1, 1, t) * (1 + 0.35 * bat + 0.9 * c1), ss(0.1, 1, t) * (1 + 0.35 * bat + 0.9 * c2));
        u("su", ss(7.08, 8.35, t));
        u("onda", t > 6.1 && t < 7.05 ? (t - 6.1) * 1.4 : t > 7.12 && t < 8.3 ? (t - 7.12) * 1.5 : 0);
      },
      glsl: `
#define TET mix(15.,cam.z+2.6,su)
/* il cielo in fondo al cortile: prima grigio, poi si apre */
vec3 cielo(vec2 d){float r=length(d),n=no(d*3.+T*.05)*.5+no(d*7.-T*.07)*.3+no(d*15.)*.2;
  vec3 g=vec3(.05,.10,.11)*(.55+.75*n)+mix(VE,AR,smoothstep(-.5,.5,d.x))*n*n*.16;float a=atan(d.y,d.x);
  vec3 s=mix(vec3(.05,.08,.10),vec3(.015,.03,.045),smoothstep(.0,1.3,r+.5*(n-.5)))+ca*.30*max(0.,-d.x+.15)*n+cb*.35*max(0.,d.x+.15)*n;
  s+=mix(VE,AR,smoothstep(-.3,.3,d.x))*smoothstep(.55,.95,.5+.5*sin(a*16.+T*.4))*smoothstep(1.4,.1,r)*.5;for(float k=1.;k<4.;k++)s+=mix(VE,AR,smoothstep(-.3,.3,d.x))*.0035/(pow(r-.24*k*(1.+.04*bat),2.)+.0012)*.25;
  return mix(g,s*1.1,su);}
/* il colore di una finestra: a sinistra chiede lei, a destra risponde lui */
vec3 dichi(float id,float mu){return mu<.5?ca*inten.x:mu<1.5?cb*inten.y:(id>.5?ca*inten.x:cb*inten.y);}
/* quando si accende: una da una parte, poi una dall'altra */
float accesa(vec2 c,float mu,out float fl){float h=h2(c+mu*17.3),q=h2(c*1.7+mu*5.1+3.);float t0=(mu<.5||(mu>1.5&&q>.5)?0.:.6)+floor(h*9.)*1.2*.62+.15;
  float s=step(t0,pb.z)*step(fract(h*57.),.58);if(T>6.1&&s<.5){t0=6.1+.012*c.y+q*.35;s=step(t0,T);if(q>.5){t0=7.12+.25*fract(h*91.);s=step(t0,T);}}
  fl=s*exp(-max(0.,T-t0)*2.6);return s;}
vec3 muro(vec3 ro,vec3 rd,float W,out float di){
  /* quale parete tocca il raggio */
  vec2 tt=(W*sign(rd.xy)-ro.xy)/(rd.xy+1e-5);bool X=tt.x<tt.y;float t=X?tt.x:tt.y;di=t;vec3 h=ro+rd*t;
  if(h.z>TET){di=(TET-ro.z)/rd.z;return vec3(-1);}
  float mu=X?(h.x<0.?0.:1.):(h.y<0.?2.:3.),rn=X?abs(rd.x):abs(rd.y),ru=X?rd.y:rd.x,u=X?h.y:h.x,z=h.z;
  vec2 G=vec2(.5,.66);vec2 ce=vec2(floor(u/G.x),floor(z/G.y)),l=vec2(u,z)-(ce+.5)*G;float id=h2(ce+mu*17.3),q=h2(ce*1.7+mu*5.1+3.),fl,on=accesa(ce,mu,fl);
  vec3 cl=mix(dichi(q,mu),vec3(1.,.10,.50),step(.80,id)*.85);float px=t*1.25/(min(R.x,R.y*.62)*mira.z)/max(rn,.12);
  /* intonaco: macchie, scrostature, giunti dei pannelli */
  float m=no(vec2(u*2.1+mu*9.,z*.9))*.6+no(vec2(u*7.,z*3.+mu*4.))*.4,sc=smoothstep(.55,.60,no(vec2(u*3.3+mu*31.,z*2.1))*.7+no(vec2(u*17.,z*15.))*.3),co=no(vec2(u*16.,z*.7+mu*3.));
  float gi2=min(abs(l.y+G.y*.5-.0),abs(l.y-G.y*.5));float ba=.11*(.5+.8*m)*(1.-.45*sc)*(.75+.35*co)*(.55+.45*smoothstep(.006,.014+px,gi2));
  vec3 c=ba*vec3(.96,.98,1.04)*(vec3(.11,.12,.14)+vec3(.20,.42,.44)*pow(clamp(z/15.,0.,1.),2.)*.7+su*mix(VE,AR,X&&mu>.5?1.:X?0.:smoothstep(-W*.5,W*.5,u))*.35);
  /* la luce delle finestre che cade sul muro attorno */
  for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){vec2 c2=ce+vec2(i,j);float f2,o2=accesa(c2,mu,f2);if(o2<.5)continue;vec2 d=vec2(u,z)-(c2+.5)*G;float e=length(max(abs(d)-vec2(.10,.16),0.));c+=ba*mix(dichi(h2(c2*1.7+mu*5.1+3.),mu),vec3(1.,.10,.50),.0)*(.9+2.6*f2)*exp(-e*9.)*1.15;}
  c+=ba*(ca*inten.x*(X&&mu>.5?.30:.10)+cb*inten.y*(X&&mu<.5?.30:.10))*smoothstep(0.,4.,pb.z);
  /* la finestra, incassata */
  vec2 b=vec2(.125,.20);float e=max(abs(l.x)-b.x,abs(l.y)-b.y);
  float tel=smoothstep(.030+px,.030-px,e);c=mix(c,c*1.9+.006,tel);
  if(e<px){vec2 k=l+vec2(ru,rd.z)/max(rn,.05)*.055;vec2 r2=b-abs(k);float de=min(r2.x,r2.y);vec3 f;
    if(de<0.)f=vec3(.05,.052,.06)*(.4+1.1*(on*1.2+.15))*mix(vec3(1),cl,on)*1.2;
    else{float tap=mix(-b.y*1.02,b.y,fract(id*13.)*.75+(.0));tap=on>.5?b.y*(.55+.4*fract(id*13.)):tap;
      f=vec3(.010,.012,.016)+cielo(vec2(k)*3.+id*9.)*.05;
      if(on>.5){float g=.55+.45*(k.y+b.y)/(2.*b.y);f=mix(cl,vec3(1),.22+.3*fl)*(1.05+2.2*fl)*g;
        /* tende e chi si affaccia */
        float te=smoothstep(.055,.050,b.x-abs(k.x));f*=1.-te*(.35+.25*sin(k.x*260.));
        if(q<.72){float fi=floor(fract(id*29.)*5.99);vec2 v=vec2((k.x+.02*sin(T*2.+id*40.))/.25+.5,(k.y+b.y+.13)/.50);if(v.x>0.&&v.x<1.&&v.y<1.){vec4 s=textureLod(st,vec2((fi+clamp(v.x,.01,.99))/6.,1.-v.y),log2(max(1.,800.*px/.50)));f=mix(f,cl*.05+max(s.r*2.-1.,0.)*cl*.3,s.a);}}}
      f*=.25+.75*smoothstep(.0,.012,abs(k.x)-.002);
      if(k.y>tap)f=vec3(.16,.165,.18)*(.55+.45*sin(k.y*420.))*(.25+.5*m)*(on>.5?vec3(.35)+cl*.35:vec3(.5+.6*z/15.));}
    c=mix(c,f,smoothstep(px,-px,e));}
  /* i balconi: visti da sotto, la soletta e la ringhiera */
  float bh=h2(vec2(ce.x,mu+.5));if(bh>.42){float AG=.17,tz=(W-AG)/W; // piano della ringhiera
    float t2=X?(( W-AG)*sign(rd.x)-ro.x)/rd.x:((W-AG)*sign(rd.y)-ro.y)/rd.y;vec3 h3=ro+rd*t2;float u3=X?h3.y:h3.x,z3=h3.z;
    float kz=ceil(z3/G.y),zs=kz*G.y-.0;
    /* sotto la soletta */
    if(zs<z){float ts=(zs-ro.z)/rd.z;vec3 hs=ro+rd*ts;float us=X?hs.y:hs.x,cu=floor(us/G.x);if(h2(vec2(cu,mu+.5))>.42){float lu=abs(us-(cu+.5)*G.x),a=smoothstep(.215+px,.215-px,lu);float f0,o0=accesa(vec2(cu,kz-1.),mu,f0);vec3 cc=dichi(h2(vec2(cu,kz-1.)*1.7+mu*5.1+3.),mu);c=mix(c,vec3(.10)*(.5+.6*m)*(vec3(.06)+cc*o0*(.8+2.*f0)+vec3(.06,.10,.11)*su),a);}}
    float cu=floor(u3/G.x);if(h2(vec2(cu,mu+.5))>.42){float lu=abs(u3-(cu+.5)*G.x),zz=z3-floor(z3/G.y)*G.y;if(lu<.215){float ri=max(smoothstep(.005+px,.005,abs(fract(u3*34.)-.5)/34.),max(smoothstep(.009+px,.009-px,abs(zz-.215)),smoothstep(.02+px,.02-px,zz)));ri*=step(zz,.225);float f0,o0=accesa(vec2(cu,floor(z3/G.y)),mu,f0);
      c=mix(c,vec3(.035,.037,.042)+step(zz,.02)*vec3(.06,.09,.10)*(z3/15.+.2)+vec3(.02,.04,.04)*su,ri*.92);}}}
  return c;}
vec3 metallo(vec2 n,vec2 q,float oc){float y=n.y*1.5+q.y*.35,x=n.x*1.5+q.x*.35;float e=.10+.75*pow(clamp(y*.9+.35,0.,1.),1.5)+.6*exp(-pow((y-.05-x*.35)/.16,2.))+.2*(.5+.5*sin(y*5.2+x*1.3+.6));
  vec3 c=vec3(.97,.98,1.02)*e*(.15+1.15*pow(oc,1.6))*(.50+.25*su);c+=(ca*inten.x*clamp(-n.x*1.3-.05,0.,1.)+cb*inten.y*clamp(n.x*1.3-.05,0.,1.))*1.1*oc;return c;}
/* una moneta che gira: centro e raggio sullo schermo, mezzi giri, asse */
vec4 moneta(vec2 p,vec2 c,float r,float gi,float as,float px){vec2 q=(p-c)/r;if(dot(q,q)>1.5)return vec4(0);float co=cos(as),si=sin(as);q=mat2(co,-si,si,co)*q;
  float cf=cos(gi),sf=sin(gi),th=.10,pp=px/r;vec4 o=vec4(0);
  /* il bordo zigrinato */
  for(int i=0;i<5;i++){float s=(float(i)/4.-.5)*th*2.;vec2 k=vec2(q.x,(q.y-s*sf)/max(abs(cf),.02));float a=smoothstep(1.+pp/max(abs(cf),.1),1.-pp,length(k));vec3 z=vec3(.5,.52,.56)*(.25+.5*step(.5,fract(q.x*24.)))*(.4+.8*abs(sf))+(ca*inten.x*max(0.,-q.x)+cb*inten.y*max(0.,q.x))*.35;o=mix(o,vec4(z,1.),a);}
  float s=th*sf*sign(cf);vec2 k=vec2(q.x,(q.y-s)/max(abs(cf),.02));if(dot(k,k)<1.02&&abs(cf)>.03){float fa=cf>0.?0.:1.;
    vec2 v=vec2((fa+clamp(k.x*.5+.5,.002,.998))*.5,.5-k.y*.5);vec4 t=textureLod(mac,v,log2(max(1.,512.*px/(2.*r))));vec2 n=(t.rg*2.-1.);n.y=n.y*abs(cf)+sf*sign(cf)*.55;
    vec3 z=metallo(n,q,t.b);o=mix(o,vec4(z,1.),t.a);}
  return o;}
vec3 scena(vec2 p0){
  float c0=cos(cam.w),s0=sin(cam.w);vec2 p=mat2(c0,-s0,s0,c0)*p0;float W=1.+5.*su*su;
  vec3 ro=vec3(cam.xy*W*.9,cam.z),rd=normalize(vec3(p+vec2(mira.y,mira.y*.6),mira.z));float di;
  vec3 c=muro(ro,rd,W,di);vec2 sd=rd.xy/rd.z;float tc=(TET-ro.z);vec3 ci=cielo(sd*mix(6.,1.1,su)-ro.xy/tc*2.);
  if(c.x<0.)c=ci;else{float f=1.-exp(-di*mix(.085,.05,su));c=mix(c,mix(vec3(.018,.045,.050),mix(VE,AR,smoothstep(-.4,.4,rd.x))*.22,su),f*mix(.75,.9,su));}
  /* la luce del cielo scende nel cortile */
  c+=mix(vec3(.03,.07,.075),vec3(.10,.13,.12),su)*exp(-length(sd)*mix(3.4,1.4,su));
  /* i fili tesi tra i palazzi */
  for(int k=0;k<5;k++){float zk=2.2+float(k)*2.7,t=(zk-ro.z)/rd.z;if(t<.1)continue;vec2 h=ro.xy+rd.xy*t;float a=k%2==0?h.x:h.y,b=k%2==0?h.y:h.x,y=.55*sin(float(k)*2.3)+.05*b*b;float w=t/(min(R.x,R.y*.62)*mira.z);if(abs(b)<W)c=mix(c,vec3(.01),.8*smoothstep(.006+w,.006-w*.5,abs(a-y))*(1.-su));}
  float px=1.3/min(R.x,R.y*.62);
  /* le monetine che piovono. Quando quella grande si ferma restano a mezz'aria, poi volano via */
  for(int j=0;j<16;j++){float f=float(j),h=h1(f*3.7+1.),h3=h1(f*9.1+4.),d=mod(h*9.-pb.z*(2.6+1.6*h3),9.)+.35;if(h3>pb.z*.5)continue;d+=max(0.,T-7.12)*(6.+6.*h);float a=f*2.4+h;vec2 P=vec2(cos(a),sin(a))*(.42+.45*h3)-ro.xy*.5;P=P/d*mira.z;P=mat2(c0,s0,-s0,c0)*P;
    vec4 m=moneta(p0,P,.075/d*mira.z,pb.z*(7.+6.*h)+f+.5*sin(T*1.5+f)*step(6.1,T),a+T*.2,px);m.a*=smoothstep(.35,.7,d)*smoothstep(9.3,8.,d);c=mix(c,m.rgb*(.35+.65*exp(-d*.25)),m.a);}
  /* LA moneta */
  {float r=.60/pa.x*mira.z;vec2 P=vec2(0.,mira.x)-mat2(c0,s0,-s0,c0)*(cam.xy*.45)/pa.x*mira.z*.6;c+=(ca*pb.x*1.3+cb*pb.y*1.3+vec3(.10)*smoothstep(5.,1.,pa.x))*exp(-max(0.,length(p0-P)-r*.8)*5.);
    vec4 m=moneta(p0,P,r,pa.y,pa.z,px);c=mix(c,m.rgb*(1.+.9*pb.x+.9*pb.y)+(ca*pb.x+cb*pb.y)*.25,m.a*smoothstep(13.,11.5,pa.x));}
  return c;}
`,
      chi: [[0.27, 0.43, 1.35], [0.74, 0.50, 1.4]]
    };
  }
  {
    const GH = [0.04, 1.0, 0.42],
      RS = [1.0, 0.42, 0.03];
    /* si scende con la neve lungo le due catene, dalla luna al mare. Tre colpi: 3,4 il primo, 4,75 il secondo, 6,1 tutti e due insieme */
    const COL = [3.4, 4.75, 6.1],
      cy = corsa([[0, 5.9], [0.5, 5.5], [3.3, 0.86], [3.45, 0.84], [4.7, 0.76], [6.1, 0.72], [7.6, 0.74], [8.4, 0.72]]),
      zo = corsa([[0, 0.8], [2.4, 0.86], [3.4, 1.12], [3.5, 1.0], [4.75, 1.16], [4.9, 1.02], [6.1, 1.22], [6.3, 0.74], [7.1, 0.72], [7.7, 1.0], [8.4, 2.3]]),
      la = corsa([[0, 6.3], [0.4, 5.9], [3.4, 1.1]]),
      lb = corsa([[0, 7.2], [0.9, 6.4], [3.4, 2.0], [4.75, 1.1]]);
    MONDI["Geolier|Shiva"] = {
      tex: ["cuore", "catena"],
      neo: 1,
      due: "due-bad",
      luci: [RS, GH],
      bt: 0.675,
      lf: 0.5,
      esce: '<div class="usc cuo" aria-hidden="true"><i></i><i></i><img alt="" src="oro/imm/cuorex.webp?1"></div>',
      passo(t, u, bat) {
        const k = COL.map(c => Math.exp(-Math.max(0, t - c) * 3.4) * ss(c - 0.03, c + 0.01, t)),
          ex = t < 6.1 ? 0 : (1 - Math.exp(-(t - 6.1) * 2.6)) * (1 - ss(7.0, 7.62, t)),
          tr = 0.014 * (k[0] + k[1] + 1.6 * k[2]),
          ri = Math.exp(-Math.max(0, t - 7.6) * 3) * ss(7.57, 7.61, t);
        u("bui", 0);
        u("cam", 0.1 * Math.sin(t * 0.9) * (1 - ss(5, 6, t)) + tr * Math.sin(t * 83), cy(t) + tr * Math.sin(t * 97), ex, 0.07 * Math.sin(t * 0.8 + 1) * (1 - ss(5.4, 6.1, t)) + 0.05 * k[0] - 0.05 * k[1]);
        u("fog", k[2]);
        u("mira", 0.07, ri, zo(t) * (1 + 0.03 * (k[0] + k[1])));
        u("pa", la(t), t < 3.4 ? 1 : 0, k[0]);
        u("pb", lb(t), t < 4.75 ? 1 : 0, k[1]);
        u("au", t < 3.4 ? 0 : 0.35 + 0.9 * k[0] + 0.25 * bat, t < 4.75 ? 0 : 0.35 + 0.9 * k[1] + 0.25 * bat, t < 6.1 ? 0 : 0.5 + 0.9 * k[2] + 0.3 * bat);
        u("ca", ...GH);
        u("cb", ...RS);
        const f = 1 + 0.2 * bat + 2.5 * ss(7.6, 8.4, t);
        u("inten", ss(0.1, 0.8, t) * f, ss(0.3, 1.1, t) * f);
        u("su", ss(7.0, 7.65, t));
        u("onda", t > 6.1 && t < 7.3 ? (t - 6.1) * 1.4 : t > 3.4 && t < 4.2 ? (t - 3.4) * 1.6 : t > 4.75 && t < 5.5 ? (t - 4.75) * 1.6 : 0);
      },
      glsl: `
const float CU=.66,CY=.74; // grandezza e altezza del cuore
/* dove sta la catena a quell'altezza, e dove sono le luci che ci scendono */
float cate(float y,float s){float h=max(y-1.0,0.);return s*(.155+.16*h-.012*h*h)+.03*sin(T*1.1+s+h*.7)*min(h,1.5)*(1.-.0*h);}
vec2 lu(int i){float y=i==0?pa.x:pb.x;return vec2(cate(y,i==0?-1.:1.),y);}
vec3 ld(vec2 w,vec3 n,float lus){vec3 s=vec3(0);for(int i=0;i<2;i++){float a=i==0?pa.y:pb.y;vec2 P=a>.5?lu(i):vec2(i==0?-.42:.42,CY+.12);vec3 L=vec3(P-w,a>.5?.12:.34);float d=dot(L,L);L/=sqrt(d);
  s+=(i==0?ca*inten.x:cb*inten.y)*(max(dot(n,L),0.)+lus*pow(max(dot(n,normalize(L+vec3(0,0,1))),0.),30.)*1.5)*(a>.5?.075/(d+.05):.16/(d+.12));}return s;}
float nubi(vec2 p){return no(p)*.5+no(p*2.1+7.)*.28+no(p*4.3+3.)*.15+no(p*9.)*.07;}
vec3 ferro(vec2 n,vec2 q){float y=n.y*1.25+q.y*.35,x=n.x*1.25+q.x*.35;float e=.03+.62*pow(clamp(y*.9+.25,0.,1.),2.4)+.85*exp(-pow((y-.12-x*.3)/.10,2.))+.5*exp(-pow((y+.45+x*.25)/.16,2.));return vec3(.94,.98,1.06)*e;}
/* le torri di casse e le finestre, lontane nella pioggia */
vec3 torri(vec2 q,vec3 c,float base){for(float i=0.;i<3.;i++){float sc=mix(7.5,3.2,i/2.),k=floor(q.x*sc+i*.37),xk=abs((k+.5-i*.37)/sc),h=base+(.30+1.15*h1(k*3.1+i*17.))*(1.-.25*i)*smoothstep(.0,.40,xk);if(q.y<h){vec2 g=vec2(fract(q.x*sc+i*.37),q.y*sc*1.25);vec2 gi=floor(g*4.);float f=h2(vec2(k*7.+gi.x,gi.y));vec2 e=abs(fract(g*4.)-.5);
  c=mix(vec3(.012,.030,.036),vec3(.004,.008,.012),i/2.)+(f<.09?VE:f<.18?AR:f<.22?vec3(1.,.10,.50):vec3(.02,.03,.035))*smoothstep(.34,.26,max(e.x,e.y))*mix(.35,.8,i/2.);c+=vec3(.05,.10,.11)*smoothstep(.012,.0,h-q.y);}}return c;}
vec3 fondo(vec2 w,float px){
  /* cielo d'inverno, la luna lassù e sulla riga del mare il Vesuvio da una parte e i palazzi dall'altra */
  vec2 q=vec2(w.x-cam.x*.6,w.y);float n=nubi(vec2(q.x*1.6+T*.05,q.y*2.3));
  vec3 c=mix(vec3(.020,.058,.060),vec3(.006,.012,.018),smoothstep(0.,2.6,q.y))*(.45+1.1*n)+mix(VE,AR,smoothstep(-.4,.4,q.x))*n*n*.10*exp(-q.y*.8);
  vec2 m=q-vec2(.06,5.35+(cam.y-5.35)*.35);float r=length(m),R0=.46;
  vec3 mg=vec3(1.,.10,.50);c+=mg*(.030/(r*r+.16))*(.35+.9*n)*.55;
  if(r<R0+px){vec3 N=vec3(m/R0,sqrt(max(0.,1.-r*r/R0/R0)));float cr=nubi(m*5.+3.),c2=no(m*13.+1.);float z=(.62+.5*smoothstep(.62,.38,cr))*(.86+.2*c2)*(.35+.75*max(0.,dot(N,normalize(vec3(-.45,.3,.8)))));vec3 al=vec3(.018,.020,.028)*(1.+2.*z);for(float k=0.;k<4.;k++){float e9=abs(r-R0*(.97-k*.235)*(1.+(k>0.?.02*bat:0.)));al+=(k<.5?mg:mix(VE,AR,smoothstep(-.2,.2,m.x)))*(smoothstep(.014,.004,e9)*1.4+.0006/(e9*e9+.0016));}c=mix(c,al,smoothstep(R0+px,R0-px,r));}
  c=mix(c,c*.35+vec3(.012,.035,.040)*n,smoothstep(.50,.72,nubi(vec2(q.x*1.1-T*.09+9.,q.y*3.4)))*smoothstep(R0*2.6,0.,r)*.8);
  c=torri(q,c,0.);if(false){float mo=q.x+.18,v=.245*exp(-pow(abs(mo+.14)/.155,1.25))+.175*exp(-pow(abs(mo-.07)/.13,1.3))-.035*exp(-pow((mo+.14)/.028,2.))+.008*no(vec2(mo*40.,1.));v*=step(mo,.55);
  float ic=floor(q.x*26.),pal=q.x>.16?(.035+.13*pow(h1(ic),2.)*smoothstep(.16,.5,q.x)+.05*h1(ic+9.)):0.;float pr=max(v,pal);
  if(q.y<pr+px&&q.y>-.02){vec3 k=vec3(.018,.021,.028)+vec3(.05,.056,.07)*smoothstep(.0,.25,pr-q.y)*0.;if(v>=pal)k+=vec3(.13,.14,.16)*smoothstep(.10,.26,q.y+.05*(no(vec2(mo*60.,q.y*9.))-.5))*(.45+.55*no(vec2(mo*70.+q.y*40.*sign(mo+.14),q.y*12.)));
    vec2 g=vec2(q.x*130.,q.y*120.),gi=floor(g);if(q.y<.05+.0*pr||pal>v){float on=step(pal>v?.80:.90,h2(gi));k+=vec3(1.,.86,.62)*on*.32*(.6+.4*sin(T*3.+h2(gi)*40.));}c=mix(c,k,smoothstep(pr+px,pr-px,q.y));}}
  c+=mix(VE,AR,smoothstep(-.3,.3,q.x))*.10*exp(-abs(q.y)*9.);
  return c;}
/* le tre scritte si accendono una per colpo */
float riga(float v){return v<.455?au.x:v<.60?au.y:au.z;}
const vec2 SE[12]=vec2[12](vec2(.2,.25),vec2(.42,.16),vec2(.33,.42),vec2(.6,.2),vec2(.82,.24),vec2(.52,.4),vec2(.74,.44),vec2(.2,.5),vec2(.42,.6),vec2(.62,.62),vec2(.5,.78),vec2(.84,.56));
vec3 tinta(float x){return mix(ca,cb,smoothstep(.36,.64,x));}
/* il cuore, intero o in un pezzo solo. uv da 0 a 1, y in giù */
vec4 cuore(vec2 uv,vec2 w,float ro,float px){
  if(uv.x<0.||uv.x>1.||uv.y<0.||uv.y>1.)return vec4(0);vec4 t=textureLod(st,uv,log2(max(1.,768.*px/CU)));if(t.a<.01)return vec4(0);
  vec2 n=t.rg*2.-1.;float c0=cos(ro),s0=sin(ro);n=mat2(c0,s0,-s0,c0)*n;vec3 N=vec3(n,sqrt(max(.03,1.-dot(n,n))));
  vec3 c=ferro(n,(uv-.5)*vec2(2.,-2.)+.25*vec2(sin(T*.9),cos(T*.7)))*(.30+.35*smoothstep(3.,1.,cam.y)+.9*su)+ld(w,N,1.)*.75;
  c*=1.-.8*t.b;c+=tinta(uv.x)*t.b*riga(uv.y)*1.25+vec3(1)*t.b*max(0.,riga(uv.y)-.8)*.8;
  /* le crepe: partono da dove ha colpito ogni luce */
  float d1=9.,d2=9.;vec2 wu=uv+.010*(vec2(no(uv*31.),no(uv*29.+5.))-.5);for(int i=0;i<12;i++){float d=distance(wu,SE[i]);if(d<d1){d2=d1;d1=d;}else d2=min(d2,d);}
  float e=d2-d1,rg=max(step(distance(uv,vec2(.16,.2)),pa.y<.5?.34+.05*sin(uv.y*40.):0.),step(distance(uv,vec2(.84,.2)),pb.y<.5?.36+.05*sin(uv.y*37.):0.));if(T>6.1)rg=1.;
  float fo=1.5*(pa.z+pb.z)+2.*fog+mira.y*3.+.95+.3*bat;c=mix(c,vec3(.0),rg*smoothstep(.016,.004,e)*.8*(1.-su));c+=(tinta(uv.x)*.9+.35)*rg*(exp(-e/.006)+.22*exp(-e/.035))*fo*(T>6.1?1.2:.8);
  return vec4(c*t.a,t.a);}
vec4 catena(vec2 w,float s,float px){
  if(w.y<CY+.20)return vec4(0);float x=cate(w.y,s),dx=(cate(w.y+.02,s)-x)/.02;float L=.050,l=(w.x-x)/sqrt(1.+dx*dx)/L;if(abs(l)>.5)return vec4(0);
  /* dopo il terzo colpo le catene si spezzano e salgono via */
  float v=w.y+(T>6.1?-(T-6.1)*(T-6.1)*2.6-(T-6.1)*.8:0.);if(v<CY+.255+.012*s)return vec4(0);v=(v-CY-.255)/(L*2.);
  vec4 t=textureGrad(mac,vec2(l+.5,1.-fract(v)),vec2(px/L,0.),vec2(0.,px/L/2.));vec2 n=t.rg*2.-1.;vec3 N=vec3(n,sqrt(max(.03,1.-dot(n,n))));
  vec3 c=(ferro(n,vec2(l,0.))*(.30+.30*smoothstep(3.,1.,cam.y)+.5*smoothstep(1.6,0.,abs(w.y-5.3)))+ld(w,N,1.)*1.1)*(.2+.9*t.b);return vec4(c*t.a,t.a);}
float neve(vec2 w,float px){float s=0.;for(int k=0;k<5;k++){float f=float(k),g=.16+.10*f,par=.55+.28*f;vec2 q=vec2(w.x*1.+cam.x*(par-1.)+.05*sin(w.y*2.+T*.8+f*2.)+T*.035*(1.+f),w.y+cam.y*(par-1.)*.6+min(T,6.1)*(.16+.07*f)-max(0.,T-6.95)*max(0.,T-6.95)*(1.5+.5*f));vec2 i=floor(q/g),l=q/g-i;float h=h2(i+f*19.),h3=h2(i*1.7+f*7.);
    vec2 c=vec2(.2+.6*h,.2+.6*h3);float r=(.018+.022*h3)*(1.+.25*f)*.16/g*(1.+f*.5),d=length((l-c));float bl=k>3?.9:.35;s+=smoothstep(r*(1.+bl)+px/g,r*(1.-bl),d)*step(.35,fract(h*17.))*(k>3?.28:.55+.12*f);}return s;}
vec3 mondo(vec2 w,float px){
  vec3 c=fondo(w,px);
  for(int s=0;s<2;s++){vec4 a=catena(w,s==0?-1.:1.,px);c=c*(1.-a.a)+a.rgb;}
  vec2 uv=(w-vec2(0.,CY))/CU*vec2(1.,-1.)+.5;
  if(cam.z<.002){float ro=.05*sin(T*1.3)*(1.-su)+.10*(pa.z*sin(T*26.)-pb.z*sin(T*26.))*.4;float c0=cos(ro),s0=sin(ro);vec2 k=uv-vec2(.5,.0);k=mat2(c0,-s0,s0,c0)*k+vec2(.5,.0);vec4 a=cuore(k,w,ro,px);c=c*(1.-a.a)+a.rgb;}
  else if(length(uv-.5)<1.5){
    for(int i=0;i<12;i++){vec2 d=SE[i]-vec2(.5,.47);float h=h1(float(i)*5.1+1.),ro=cam.z*(h-.5)*2.6;vec2 P=SE[i]+d*cam.z*(1.25+1.1*h)+vec2(0.,.10*sin(T*1.5+h*9.))*cam.z;vec2 q=uv-P;if(dot(q,q)>.16)continue;float c0=cos(ro),s0=sin(ro);q=mat2(c0,-s0,s0,c0)*q;vec2 k=SE[i]+q;
      vec2 wu=k+.010*(vec2(no(k*31.),no(k*29.+5.))-.5);float d1=distance(wu,SE[i]),d2=9.;for(int j=0;j<12;j++)if(j!=i)d2=min(d2,distance(wu,SE[j]));if(d2<d1)continue;
      vec4 a=cuore(k,w,ro,px);c=c*(1.-a.a)+a.rgb;}}
  /* quello che c'era dentro */
  {vec2 d=w-vec2(0.,CY);float r=length(d);vec3 k=mix(ca,cb,smoothstep(-.3,.3,d.x));c+=(k*.5+.5)*(fog*1.6+cam.z*.55+mira.y*1.5+.12*su)*(.020/(r*r+.02))*.8;}
  for(int i=0;i<2;i++){float a=i==0?pa.y:pb.y;vec3 k=i==0?ca*inten.x:cb*inten.y;if(a>.5){vec2 d=w-lu(i);float r=dot(d,d);c+=mix(k,vec3(1),.6)*.00050/(r+.00018)+k*.0052/(r+.022);float co=d.y;if(co>0.)c+=k*exp(-abs(d.x-(cate(w.y,i==0?-1.:1.)-lu(i).x))*70.)*exp(-co*2.2)*.5;}}
  c+=ca*pa.z*.05/(dot(w-vec2(-.24,CY+.2),w-vec2(-.24,CY+.2))+.03)+cb*pb.z*.05/(dot(w-vec2(.24,CY+.2),w-vec2(.24,CY+.2))+.03);
  return c;}
vec3 scena(vec2 p){
  float c0=cos(cam.w),s0=sin(cam.w);vec2 w=mat2(c0,-s0,s0,c0)*p/mira.z+cam.xy;float px=1.2/(min(R.x,R.y*.62)*mira.z);vec3 c;
  if(w.y>0.)c=mondo(w,px);
  else{ /* il mare d'inverno */
    float d=-w.y,z=1./(d+.07);vec2 o=vec2(no(vec2(w.x*z*2.2+T*.35,z*7.-T*.9)),no(vec2(w.x*z*5.-T*.5,z*15.+T*1.3)))-.5;float on=o.x*.65+o.y*.35;
    vec2 r=vec2(w.x+on*.30*min(d*3.,1.),d*1.05+on*.42*min(d*3.5,1.)+.01);c=mondo(r,px*3.)*mix(.95,.50,smoothstep(0.,.6,d))+vec3(.010,.013,.018);
    float cr=smoothstep(.20,.34,o.x+.35*o.y);c+=cr*(vec3(.05,.056,.066)+ld(vec2(w.x,.02),vec3(0.,.7,.7),0.)*.16)*smoothstep(0.,.1,d);}
  
  return c;}
`,
      chi: [[0.43, 0.46, 1.25], [0.78, 0.56, 1.4]]
    };
  }
  {
    const AR = [1.0, 0.42, 0.03],
      LI = [0.04, 1.0, 0.42];
    /* i due corrono da una parte e dall'altra del borgo, un salto ogni due colpi; a 6,1 si incontrano in aria davanti alla chiesa */
    const BE = 0.46,
      xa = t => (t < 6.1 ? -14 - (6.1 - t) * 92 - 26 * Math.max(0, 1 - t) : -14 + 3 * ss(6.1, 6.7, t)),
      salto = (t, f) => {
        const q = (((t - 6.1) / BE + f) % 3 + 3) % 3;
        return q > 1.15 ? 0 : 4 * (q / 1.15) * (1 - q / 1.15);
      },
      ya = (t, f) => (t < 5.55 ? 24 * salto(t, f) : t < 6.1 ? 46 * Math.sin(((t - 5.55) / 0.55) * 1.5708) : 46 * (1 - ss(6.35, 6.8, t))),
      cz = corsa([[0, 1.5], [2.1, 1.32], [2.5, 1.0], [3, 1.34], [4.1, 1.28], [4.9, 0.6], [5.6, 0.66], [6.1, 1.2], [6.25, 1.14], [6.95, 0.62], [7.5, 0.74], [8.4, 5]]),
      cam = corsa([[0, 0], [2.15, 0], [2.85, 1], [4.1, 1], [4.9, 2]]),
      cy = corsa([[0, 34], [2.1, 40], [2.5, 62], [3, 38], [4.1, 40], [4.9, 84], [5.6, 80], [6.1, 62], [6.25, 64], [6.95, 92], [7.5, 62], [8.1, 34]]);
    MONDI["Tommy Cash|TonyPitony"] = {
      tex: ["borgo", "borgo"],
      neo: 1,
      luci: [LI, AR],
      bt: BE,
      lf: 0.7,
      esce: '<div class="usc ali" aria-hidden="true"><i></i><i></i><img alt="" src="oro/imm/ali.webp?1"></div>',
      passo(t, u, bat) {
        const A = [xa(t), ya(t, 0)],
          B = [-xa(t), ya(t, 1.5)],
          k = cam(t),
          X = k <= 1 ? mx(A[0] + 14, B[0] - 14, k) : mx(B[0] - 14, 0, k - 1),
          c = Math.exp(-Math.max(0, t - 6.1) * 3) * ss(6.08, 6.11, t),
          tr = 1.6 * c,
          passi = q => (q[1] > 1 ? 4 : t > 6.75 ? 1 : Math.floor(t * 11) % 4);
        u("bui", 0);
        u("cam", X + tr * Math.sin(t * 83), cy(t) + tr * Math.sin(t * 97), ss(6.95, 7.55, t), 0);
        u("mira", 0.07, t < 6.1 ? 0 : (t - 6.1) * 150, cz(t) * (1 + 0.015 * bat));
        u("pa", A[0], A[1], passi(A));
        u("pb", B[0], B[1], passi(B));
        u("au", t < 6.1 ? 0 : ss(6.1, 6.3, t) * (1 + 0.16 * bat) + 0.35 * c, c, 0);
        u("ca", ...LI);
        u("cb", ...AR);
        const f = 1 + 0.25 * bat + 1.2 * c;
        u("inten", ss(0.05, 0.5, t) * f, ss(0.05, 0.5, t) * f);
        u("su", ss(6.1, 7.2, t));
        u("onda", t > 6.1 && t < 7.4 ? (t - 6.1) * 1.3 : 0);
      },
      glsl: `
const float NP=110.; // cubetti per unità
vec4 tx(vec2 q){return texelFetch(st,ivec2(q),0);}
float bay(vec2 c){ivec2 i=ivec2(mod(c,4.));int v=i.x+i.y*4;const float B[16]=float[16](0.,8.,2.,10.,12.,4.,14.,6.,3.,11.,1.,9.,15.,7.,13.,5.);return (B[v]+.5)/16.;}
float scal(float v,vec2 c,float n){return floor(v*n+bay(c))/n;} // pochi grigi, mescolati a puntini
/* un cubetto: x tono, y quanto è acceso da sé, z 1 = prende la luce dei due, w di chi è la luce (0 lei di sinistra, 1 destra) */
struct Cub{float t,g,l,w;};
bool spr(inout Cub o,vec2 c,vec2 org,vec2 dim,vec2 at,float sc,float gi,float lu,float w){vec2 q=floor((c-org)/sc);if(q.x<0.||q.y<0.||q.x>=dim.x||q.y>=dim.y)return false;if(gi<0.)q.x=dim.x-1.-q.x;vec4 v=tx(vec2(at.x+q.x,at.y+dim.y-1.-q.y));if(v.a<.5)return false;o=Cub(v.r,v.g*lu,1.,w);return true;}
/* una fila di case: base, di quanto si sposta con la camera, tono */
bool fila(inout Cub o,vec2 c,float base,float par,float sf,float to,float pass){float y=c.y-base;if(y<0.||y>=100.)return false;float x=c.x-floor(cam.x*(1.-par))+sf;vec2 q=vec2(mod(x,288.),127.-y);vec4 v=tx(q);if(v.a<.5)return false;
  float wx=c.x,ac=0.;if(par>.99)ac=wx<0.?step(wx,pa.x+6.):step(pb.x-6.,wx);else ac=step(.30,h2(floor(vec2(x/24.,y/22.))+par));ac=max(ac,step(length(c-vec2(0.,58.)),mira.y));
  o=Cub(v.r*to,v.g*ac*(par>.99?1.:.5*to+.15),par>.99?1.:.35*to,wx<0.?0.:1.);if(v.g>.3&&ac<.5)o.t=.12*to;return true;}
Cub borgo(vec2 c){
  Cub o;float s=step(c.x,0.);
  /* chi corre */
  {vec2 P=vec2(floor(pa.x),floor(pa.y)+1.);float f=pa.z;if(spr(o,c,P-vec2(12.,0.),vec2(24.,32.),vec2(400.+mod(f,4.)*26.,2.+floor(f/4.)*34.),1.,1.,1.,0.)){o.t=o.t*1.15+.04;return o;}
   P=vec2(floor(pb.x),floor(pb.y)+1.);f=pb.z;if(spr(o,c,P-vec2(12.,0.),vec2(24.,32.),vec2(400.+mod(f,4.)*26.,72.+floor(f/4.)*34.),1.,-1.,1.,1.)){o.t=o.t*1.15+.04;return o;}}
  /* il cuore grande, nato dal salto */
  if(au.x>.01){float sc=au.x*(1.25);vec2 P=vec2(-21.*sc,76.-20.*sc+2.*sin(T*3.));if(spr(o,c,P,vec2(42.,40.),vec2(300.,160.),sc,1.,1.,c.x<0.?0.:1.)){o.g*=1.1+au.y;return o;}
    for(int k=0;k<2;k++){float e=k==0?-1.:1.;vec2 q=floor(vec2(e*c.x-17.*sc,c.y-(80.+2.*sin(T*3.)))/sc);float al=.5+.5*sin(T*13.);if(q.x>=0.&&q.x<22.){float y=q.y-floor(q.x*mix(-.25,.62,al)),h=9.-q.x*.34;if(y<h&&y>-h+4.*step(.5,mod(floor(q.x/4.),2.))){o=Cub(.95-.14*mod(floor(q.x/4.+y/5.),2.),.25,1.,k==0?0.:1.);return o;}}}}
  /* i cuori con le ali da prendere al volo */
  {float i=floor(c.x/56.+.5),x0=i*56.;if(abs(x0)>60.){bool via=x0<0.?pa.x>x0-6.:pb.x<x0+6.;float y0=36.+14.*h1(i*3.1)+floor(3.*sin(T*4.+i*2.)+.5);float d=x0<0.?pa.x-x0+6.:x0+6.-pb.x;
    if(!via){if(spr(o,c,vec2(x0-20.,y0),vec2(40.,20.),vec2(400.+44.*step(.5,fract(T*3.5+i*.3)),150.),1.,1.,1.,x0<0.?0.:1.))return o;}
    else if(d<46.){vec2 q=c-vec2(x0,y0+10.);float r=length(q),a=atan(q.y,q.x);if(abs(r-d*.62)<1.6&&fract(a*1.273)<.42){o=Cub(1.,1.,1.,x0<0.?0.:1.);return o;}}}}
  /* il riso */
  if(T>6.1){float yy=floor(c.y+(T-6.1)*58.*(.7+.6*h1(c.x*1.3)));if(h2(vec2(c.x,yy))>.988&&c.y<250.-0.*T&&length(c-vec2(0.,58.))<mira.y){o=Cub(1.,.55,1.,h1(c.x+yy)>.5?1.:0.);return o;}}
  /* la terra sotto: sassi e chi ci dorme */
  if(c.y<0.){float y=-c.y;if(y<=7.){vec2 g=vec2(c.x+3.*mod(floor(y/4.),2.),y);float e=step(1.,mod(g.x,7.))*step(1.,mod(y,4.));o=Cub(mix(.20,.50+.22*h2(floor(vec2(g.x/7.,y/4.))),e)*(y<1.5?1.3:1.),0.,1.,0.);return o;}
    if(y<=10.){o=Cub(.30,0.,.8,0.);return o;}
    float x=mod(c.x+70.,190.);if(spr(o,vec2(x,c.y),vec2(20.,-64.+floor(2.*sin(T*5.))),vec2(32.,50.),vec2(359.,161.),1.,1.,0.,0.)){o.t*=.75;o.l=.8;return o;}
    vec2 g=c/vec2(15.,11.),i=floor(g),l=fract(g)-.5;float h=h2(i);vec2 d=(l-vec2(h-.5,h2(i+4.)-.5)*.5)*vec2(15.,11.);float r=1.5+4.*fract(h*13.);if(h>.35&&length(d*vec2(.8,1.1))<r){o=Cub(.26+.16*step(d.x*.5,d.y-.5),0.,.8,0.);return o;}
    o=Cub(.075+.03*step(.8,h2(c)),0.,.6,0.);return o;}
  /* la chiesa, in mezzo al borgo */
  if(abs(c.x)<50.){vec2 q=vec2(c.x+48.,145.-c.y);if(q.y>=0.&&q.x>=0.&&q.x<96.){vec4 v=tx(vec2(300.+q.x,q.y));if(v.a>.5){bool po=v.b<.25&&v.r<.25&&q.y>90.&&abs(c.x)<14.;float ac=step(length(c-vec2(0.,58.)),mira.y);o=Cub(v.r,v.g*max(ac,.18),1.,c.x<0.?0.:1.);
      if(po&&abs(c.x+.5)<13.5*cam.z)o=Cub(1.,3.,0.,2.);return o;}}}
  if(abs(c.x)>=50.&&fila(o,c,0.,1.,20.,1.,1.))return o;
  if(fila(o,c,46.,.72,130.,.62,0.))return o;
  if(fila(o,c,92.,.5,40.,.40,0.))return o;
  /* il mare con le barche, il cielo a puntini, il sole */
  float y=c.y-142.,x=c.x-floor(cam.x*.72);
  if(y<14.){if(y<0.){o=Cub(.16,0.,.2,0.);return o;}float bx=mod(x+floor(T*4.),90.)-40.,by=y-7.;if(by>=0.&&by<3.&&abs(bx)<7.-(2.-by)*1.5){o=Cub(.75,0.,.2,0.);return o;}if(by>=3.&&by<11.&&bx>-1.&&bx<7.-(by-3.)){o=Cub(.9,0.,.2,0.);return o;}
    o=Cub(scal(.20+.16*step(.72,h2(vec2(floor((x+floor(T*6.)*(mod(y,2.)*2.-1.))/5.),y)))+.25*su,c,6.),0.,.2,0.);return o;}
  vec2 m=vec2(c.x-floor(cam.x*.9),c.y-172.);float r=length(m+.5),an=atan(m.y,m.x);
  if(r<30.){o=Cub(scal(.72+.28*smoothstep(-30.,26.,m.y+m.x*-.3)+.2*su,c,5.),.12+.5*su,0.,2.);return o;}
  float v=.30*exp(-(r-30.)*.022)+.07+su*(.30+.28*step(.5,fract(an*3.82+T*.12)));float nu=no(vec2(x*.028+T*.15,c.y*.075))*.6+no(vec2(x*.07-T*.1,c.y*.16))*.4;v+=.26*smoothstep(.55,.72,nu)*(1.+su);
  if(su<.5&&h2(c+7.)>.9965&&nu<.5)v=.8;
  o=Cub(scal(v,c,7.),0.,0.,0.);return o;}
vec3 scena(vec2 p){
  vec2 w=p/mira.z*NP+cam.xy,c=floor(w),f=fract(w)-.5;float px=NP/(min(R.x,R.y*.62)*mira.z);
  /* l'onda del cuore: ogni cubetto fa un giro su se stesso */
  float d0=length(c-vec2(0.,58.)),on=mira.y>0.?exp(-pow((d0-mira.y)/9.,2.)):0.;
  Cub k=borgo(c);
  float bev=smoothstep(.40,.17,px); // da lontano lo smusso non si legge
  vec2 a=abs(f);float e=max(a.x,a.y);vec2 nn=step(.34,a)*sign(f)*step(vec2(a.y,a.x)-.001,a);vec3 n=normalize(vec3(nn*.85*bev,1.));
  vec3 alb=vec3(.30,.44,.50)*k.t*k.t*.95+.004;
  vec3 L0=normalize(vec3(-.35,.75,.65));vec3 col=alb*(.30+.62*max(dot(n,L0),0.))*mix(.62,.85,su);
  for(int i=0;i<2;i++){vec3 P=vec3((i==0?pa.xy:pb.xy)+vec2(0.,16.),17.);vec3 L=P-vec3(c+.5+f*.9,0.);float d=dot(L,L);L/=sqrt(d);vec3 q=i==0?ca*inten.x:cb*inten.y;
    col+=q*k.l*(alb*1.6+.02)*(max(dot(n,L),0.)*900./(d+260.))+q*k.l*pow(max(dot(n,normalize(L+vec3(0,0,1))),0.),26.)*bev*(.10+k.t)*240./(d+200.);
    col+=q*.10*exp(-sqrt(d)*.045);}
  vec3 pr=k.w<.5?ca:k.w<1.5?cb:vec3(1.,.10,.50);col=mix(col,(mix(pr,vec3(1),.02+.25*step(.97,k.t))*(.5+.75*k.t))*(.85+.35*max(dot(n,L0),0.)+.25*bat),clamp(k.g,0.,1.));col+=max(0.,k.g-1.)*vec3(1.1);
  /* gli spigoli tra un cubetto e l'altro */
  col*=1.-bev*.55*smoothstep(.42,.5,e);
  col+=on*(mix(ca,cb,step(0.,c.x))*.6+.5)*.8;
  /* la luce che esce dal portone */
  col+=vec3(1.,.62,.26)*cam.z*.55*exp(-length((w-vec2(0.,30.))*vec2(1.,.7))*.045);
  col+=(mix(ca,cb,smoothstep(-20.,20.,w.x))*.5+.06)*min(au.x,1.)*exp(-length(w-vec2(0.,80.))*.045)*(.5+au.y*1.5);
  return col;}
`,
      chi: [[0.297, 0.475, 3.0], [0.667, 0.475, 3.0]]
    };
  }
  {
    /* THE LADY IS A TRAMP, TonyPitony e Ditonellapiaga: la scalinata di Sanremo, qui fatta di casse e sotto la pioggia. I due scendono a tempo di swing incrociandosi, ogni gradino toccato si accende del colore di chi ci passa; in fondo si trovano e si accende tutta. */
    const VE = [0.04, 1.0, 0.42],
      RA = [1.0, 0.42, 0.03];
    const PA = 0.5, // un passo
      NG = 11,
      DZ = 0.36,
      DH = 0.17,
      /* a che gradino sta e da che parte: f = mezzo passo di ritardo per l'altro */
      balla = (t, s, f) => {
        const q = Math.min(NG, Math.max(0, (t - 0.6 - f) / PA)),
          i = Math.floor(q),
          r = Math.min(1, (q - i) / 0.62),
          k = ss(0, 1, r),
          lato = n => (n >= NG ? 0.2 * s : s * (n % 2 ? -1 : 1) * (0.62 - 0.03 * n)),
          g = NG - mx(i, Math.min(NG, i + 1), k);
        return [mx(lato(i), lato(Math.min(NG, i + 1)), k), g * DH + 0.16 * 4 * r * (1 - r) * (q < NG && q > 0 ? 1 : 0), 3 + (g - 0.5) * DZ, i];
      },
      cy = corsa([[0, 2.75], [2.2, 2.0], [4.6, 1.1], [6.1, 0.55], [7.2, 1.15], [8.4, 0.75]]),
      cz = corsa([[0, 4.3], [0.8, 4.2], [3.3, 2.9], [6.1, 1.3], [6.35, 1.45], [7.3, -0.3], [7.7, -0.1], [8.4, 2.1]]),
      be = corsa([[0, -0.02], [2.2, 0.03], [6.1, -0.02], [7.3, 0.12], [8.4, -0.05]]);
    MONDI["Ditonellapiaga|TonyPitony"] = {
      tex: ["statue", "statue"],
      neo: 1,
      due: "due-lady",
      luci: [VE, RA],
      bt: PA,
      esce: '<div class="usc mic" aria-hidden="true"><i></i><i></i><img alt="" src="oro/imm/mic.webp?1"></div>',
      passo(t, u, bat) {
        const A = balla(t, -1, 0),
          B = balla(t, 1, 0),
          c = Math.exp(-Math.max(0, t - 6.1) * 2.8) * ss(6.07, 6.11, t),
          tr = 0.012 * c,
          sw = Math.sin((t - 0.6) * (Math.PI / PA)) * (1 - ss(6.9, 7.6, t)),
          m = ss(0.1, 0.7, t) * (1 + 0.3 * bat + 1.4 * c + 1.8 * ss(7.6, 8.4, t));
        u("bui", 0);
        u("cam", 0.10 * sw + tr * Math.sin(t * 83), cy(t) + tr * Math.sin(t * 97), cz(t), 0.035 * sw);
        u("mira", be(t), 0, 0.92);
        u("pa", A[0], A[1], A[2]);
        u("pb", B[0], B[1], B[2]);
        u("au", A[3], B[3], c);
        u("ca", ...VE);
        u("cb", ...RA);
        u("inten", m, m);
        u("su", ss(6.1, 7.3, t));
        u("onda", t > 6.1 && t < 7.4 ? (t - 6.1) * 1.3 : 0);
      },
      glsl: `
const float DZ=.36,DH=.17,Z0=3.,LW=1.02;const float NG=12.;
const vec3 FU=vec3(1.,.10,.50);
vec3 ld(vec3 w,vec3 n,float lu){vec3 s=vec3(0);for(int i=0;i<2;i++){vec3 L=(i==0?pa:pb)+vec3(0.,.30,-.16)-w;float d=dot(L,L);L/=sqrt(d);s+=(i==0?ca*inten.x:cb*inten.y)*(max(dot(n,L),0.)+lu*pow(max(dot(n,normalize(L+vec3(0,.2,-1))),0.),24.)*1.6)*.13/(d+.10);}
  s+=(ca*step(w.x,0.)+cb*step(0.,w.x))*su*.10;return s;}
/* quanto è acceso un gradino, e di chi */
vec3 acceso(float i,float x){float k=11.-i,tp=.6+(k-.38)*.5,v=step(tp,T)*step(0.,i);float s=mod(k,2.)<.5?1.:-1.;/* da che parte stava lei */vec3 a=x*-s>0.?ca:cb;float e=T-tp;
  vec3 c=a*v*(.28+1.5*exp(-max(e,0.)*3.2));float on=smoothstep(0.,.10,T-6.1-.075*i);c=mix(c,mix(ca,cb,smoothstep(-.35,.35,x))*(.75+.75*pow(.5+.5*sin(T*6.283/.5-i*1.1),3.)),on*step(6.1,T));return c*mix(1.,.0,step(NG-.5,i));}
vec3 cielo(vec2 q){vec3 c=mix(vec3(.022,.060,.062),vec3(.006,.012,.018),smoothstep(-.1,1.1,q.y));float n=no(q*vec2(2.2,3.4)+vec2(T*.1,0.))*.6+no(q*6.-T*.08)*.4;c+=mix(VE,AR,smoothstep(-.5,.5,q.x))*n*n*.12;
  for(float i=0.;i<3.;i++){float sc=mix(7.5,3.6,i/2.),k=floor(q.x*sc+i*.37),h=.10+.55*h1(k*3.1+i*17.)*smoothstep(.05,.6,abs((k+.5-i*.37)/sc))-.06*i;if(q.y<h){vec2 g=vec2(fract(q.x*sc+i*.37),q.y*sc*1.25),gi=floor(g*4.);float f=h2(vec2(k*7.+gi.x,gi.y));vec2 e=abs(fract(g*4.)-.5);
    c=vec3(.008,.018,.022)+(f<.09?VE:f<.18?AR:f<.22?FU:vec3(.02,.03,.035))*smoothstep(.34,.26,max(e.x,e.y))*.6;c+=vec3(.05,.10,.11)*smoothstep(.012,.0,h-q.y);}}
  /* il grande altoparlante acceso in cima: la conchiglia del palco */
  float r=length(q-vec2(0.,.02));for(float k=0.;k<5.;k++){float R0=.56-k*.105,e=abs(r-R0*(1.+.015*bat));vec3 t=mod(k,2.)<.5?FU:mix(VE,AR,smoothstep(-.2,.2,q.x));c+=t*(smoothstep(.010,.003,e)*1.3+.0012/(e*e+.0016)*.55)*(.35+.5*su+.25*bat);}
  return c;}
vec3 giu(vec3 ro,vec3 rd,float px,bool rif,out float td){
  vec3 c=vec3(0);td=1e4;vec3 n=vec3(0);
  /* i gradini, dal più vicino */
  for(float i=0.;i<NG;i++){float z=Z0+i*DZ,t=(z-ro.z)/rd.z;if(t<=0.)continue;vec3 h=ro+rd*t;
    if(abs(h.x)<LW&&h.y>=i*DH&&h.y<(i+1.)*DH){float y=h.y-i*DH;vec3 a=acceso(i,h.x);float p2=px*t;
      /* alzata: una fila di casse basse */
      vec2 k=vec2(h.x/.255,(y-DH*.5)/.17);float id=floor(k.x+.5);k.x-=id;vec2 q=vec2(k.x*.255,y-DH*.46);float d=length(q)/.066;vec3 nn=vec3(0,0,-1);float al=.05;
      if(d<1.){nn=normalize(vec3(q/.066*(d<.3?-.9:.7),-1.));al=.035+.05*smoothstep(.9,1.,d);}
      c=al*2.4*(ld(h,nn,1.5)+vec3(.03,.06,.07)+a*.5);c+=a*smoothstep(.10+p2*12.,.02,abs(d-.97))*.55;
      float b=DH-y;c+=a*(smoothstep(.016+p2,.006,b)*1.7+exp(-b*26.)*.40);c+=vec3(.05,.08,.09)*smoothstep(.014+p2,.004,b);
      td=t;return c;}
    /* pedata: bagnata, riflette il gradino sopra */
    float yt=(i+1.)*DH,t2=(yt-ro.y)/rd.y;if(t2>0.){vec3 g=ro+rd*t2;if(g.z>=z&&g.z<z+DZ&&abs(g.x)<LW){vec3 a=acceso(i,g.x),a2=acceso(i+1.,g.x);float u=(g.z-z)/DZ,w2=no(vec2(g.x*30.,g.z*26.-T*2.));c=vec3(.030,.045,.050)*(ld(g,vec3(0,1,0),2.)*2.2+vec3(.05,.09,.10));
      c+=a2*(.30+.35*w2)*smoothstep(.1,1.,u)*.55+a*smoothstep(.10,.0,u)*.5;td=t2;return c;}}
  }
  /* le due ali di casse ai lati */
  {float X=LW+.02,t=((rd.x>0.?X:-X)-ro.x)/rd.x;vec3 h=ro+rd*t;float top=max(0.,(h.z-Z0)/DZ)*DH+1.15+.5*h1(floor(h.z/1.2)*3.+step(0.,h.x));if(t>0.&&h.y>0.&&h.y<top&&h.z<Z0+NG*DZ){
    vec2 k=vec2(h.z,h.y)/.52,ce=floor(k/vec2(1.2,.9)),l=k-(ce+.5)*vec2(1.2,.9);float al,sp,lu,id=h2(ce+7.*step(0.,h.x));vec3 nn;cassa(l,ce.x*7.+ce.y*131.+step(0.,h.x)*17.,px*t/.52/max(abs(rd.x),.15),nn,al,sp,lu);
    vec3 N=vec3(-sign(rd.x)*nn.z,nn.y,nn.x),tc=id<.3?FU:rd.x<0.?VE:AR;c=al*2.6*(ld(h,normalize(N),sp*2.)*1.3+vec3(.03,.06,.07))+tc*lu*step(h2(ce+2.),.45+.5*su)*(.25+.6*bat);c*=exp(-max(0.,t-2.)*.10);td=t;return c;}}
  if(rd.y<0.&&!rif){td=-ro.y/rd.y;return vec3(-1.);}
  return cielo(rd.xy/max(rd.z,.2)*1.15-vec2(ro.x*.1,.42));}
/* chi balla: la figura è presa dalle statue, a ogni passo cambia posa */
vec4 figura(vec3 ro,vec3 rd,vec3 P,float n,float lei,float px,float td){float t=(P.z-ro.z)/rd.z;if(t<=0.||t>td+.30)return vec4(0);vec3 h=ro+rd*t;float H=.92;vec2 v=vec2((h.x-P.x)/(H*.5),(h.y-P.y)/H);float la=.16*sin(T*6.2832+lei*3.1416);v.x-=la*v.y*.5;if(abs(v.x)>.5||v.y<0.||v.y>1.)return vec4(0);
  float fi=T>6.1?(lei>.5?4.:2.):2.+mod(n+lei*2.,4.),mi=mod(n+lei,2.)<.5?1.:-1.;if(T>6.1)mi=lei>.5?-1.:1.;vec4 s=textureLod(st,vec2((fi+clamp(v.x*mi+.5,.004,.996))/6.,1.-v.y),log2(max(1.,800.*px*t/H)));
  vec2 n2=s.rg*2.-1.;n2.x*=mi;vec3 N=vec3(n2,-sqrt(max(.03,1.-dot(n2,n2))));vec3 k=lei>.5?cb*inten.y:ca*inten.x,k2=lei>.5?ca*inten.x:cb*inten.y;
  vec3 c=vec3(.012,.02,.024)+k*(.03+1.5*pow(clamp(1.+N.z,0.,1.),1.9))+k*max(0.,N.y)*.40+k2*max(0.,(lei>.5?-N.x:N.x))*.22+vec3(1)*pow(max(0.,dot(N,normalize(vec3(-.3,.7,-.6)))),18.)*.5;c*=.3+.7*s.b;return vec4(c*s.a,s.a);}
vec3 tutto(vec3 ro,vec3 rd,float px,bool rif,out float td){vec3 c=giu(ro,rd,px,rif,td);if(c.x<0.)return c;bool av=pa.z<pb.z;
  for(int i=0;i<2;i++){bool a=(i==0)!=av;vec4 f=figura(ro,rd,a?pa:pb,a?au.x:au.y,a?0.:1.,px,td);c=c*(1.-f.a)+f.rgb;}
  for(int i=0;i<2;i++){vec3 P=(i==0?pa:pb)+vec3(0,.5,.12);float t=dot(P-ro,rd);vec3 d=ro+rd*t-P;c+=(i==0?ca*inten.x:cb*inten.y)*.0030/(dot(d,d)+.03)*(1.-0.);}return c;}
vec3 scena(vec2 p){
  float c0=cos(cam.w),s0=sin(cam.w);p=mat2(c0,-s0,s0,c0)*p;vec3 ro=vec3(cam.xyz),rd=normalize(vec3(p.x,p.y*1.+mira.x-.10,mira.z));float px=1.3/(min(R.x,R.y*.62)*mira.z),td;
  vec3 c=tutto(ro,rd,px,false,td);
  if(c.x<0.){/* il palco bagnato */vec3 h=ro+rd*td;vec3 r2=vec3(rd.x,-rd.y,rd.z);float w1=no(vec2(h.x*9.,h.z*22.+T*1.4))-.5,w2=no(vec2(h.x*26.,h.z*50.-T*2.))-.5;r2.x+=.05*w1;r2.y+=.05*w1+.03*w2;vec2 ce=cerchi(h.xz);r2.xy+=ce*.02;float t2;c=tutto(h+vec3(0,.001,0),normalize(r2),px*3.,true,t2)*.55;c+=vec3(.03,.045,.05)*ld(h,vec3(0,1,0),1.)*1.6;td=1e4;}
  /* i fiori di Sanremo: petali fucsia, prima pochi e poi a pioggia */
  for(int j=0;j<22;j++){float f=float(j),h=h1(f*3.3+1.),h3=h1(f*7.1+2.);if(j>5&&T<6.1)continue;float v=.20+.22*h3,y=j>5?1.25-(T-6.1)*(.55+.9*h)+.9*h3*0.:1.2-fract(T*v*.5+h)*2.4,x=(h3-.5)*1.1+.07*sin(T*2.+f);if(j>5)y=-.55+(1.-exp(-(T-6.1)*3.))*(.5+1.25*h)-(T-6.1)*(T-6.1)*.16,x*=(1.-exp(-(T-6.1)*3.))*1.25;
    vec2 q=p-vec2(x,y);float a=f+T*(1.5+h),gr=.020+.022*h;if(dot(q,q)>gr*gr*2.)continue;q=mat2(cos(a),-sin(a),sin(a),cos(a))*q/gr;q.x/=max(.25,abs(cos(T*3.*h+f)));float d=length(vec2(q.x*1.5,q.y-.12*q.x*q.x));float m=smoothstep(1.,.86,d);c=mix(c,FU*(.45+.55*smoothstep(-1.,1.,q.y))+vec3(.5,.3,.3)*smoothstep(.15,.0,abs(q.x))*.4,m);}
  c+=mix(ca,cb,smoothstep(-.1,.1,p.x))*au.z*.05/(dot(p+vec2(0,.25),p+vec2(0,.25))+.05);
  return c;}
`,
      chi: [[0.21, 0.37, 1.5], [0.72, 0.55, 1.5]]
    };
  }
  const CASA = "oro/imm/",
    /* foto = un indirizzo, o un quadro già composto */
    prepara = (id, foto) => Promise.all([...MONDI[id].tex.map(n => img(CASA + n + ".webp?1")), MONDI[id].due ? img(CASA + MONDI[id].due + ".webp?2") : typeof foto === "string" ? img(foto, 1) : foto]);

  const parti = (c, { id, foto, carta, im, pezzi, fine, ogni }) => {
    const M = MONDI[id];
    if (!M || !pezzi) return null;
    let gl, pr;
    try {
      gl = c.getContext("webgl2", { alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: "high-performance" });
      if (!gl) return null;
      pr = gl.createProgram();
      for (const [k, s] of [
        [gl.VERTEX_SHADER, VS],
        [gl.FRAGMENT_SHADER, FS]
      ]) {
        const z = gl.createShader(k);
        gl.shaderSource(z, s.replace("//MONDO", M.glsl));
        gl.compileShader(z);
        gl.attachShader(pr, z);
      }
      gl.bindAttribLocation(pr, 0, "a");
      gl.linkProgram(pr);
      if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw Error(gl.getAttachedShaders(pr).map(z => gl.getShaderInfoLog(z)).join());
      gl.useProgram(pr);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      const af = gl.getExtension("EXT_texture_filter_anisotropic");
      pezzi.forEach((i, n) => {
        gl.activeTexture(gl.TEXTURE0 + n);
        gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
        gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, n ? gl.BROWSER_DEFAULT_WEBGL : gl.NONE);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, i);
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        if (af && !n) gl.texParameterf(gl.TEXTURE_2D, af.TEXTURE_MAX_ANISOTROPY_EXT, 4);
        gl.uniform1i(gl.getUniformLocation(pr, ["st", "mac", "ft"][n]), n);
      });
    } catch (e) {
      console.warn("immersiva", e);
      return null;
    }
    const U = {},
      u = (n, ...v) => gl["uniform" + v.length + "f"]((U[n] = U[n] || gl.getUniformLocation(pr, n)), ...v),
      W = innerWidth,
      H = innerHeight;
    let q = Math.min(devicePixelRatio || 1, 2, Math.sqrt(1.15e6 / (W * H))),
      vivo = true,
      lenti = 0,
      prima = 0;
    const misura = () => {
      c.width = Math.round(W * q);
      c.height = Math.round(H * q);
      gl.viewport(0, 0, c.width, c.height);
    };
    misura();
    const BT = M.bt || 0.6, // un colpo di cassa
      [LA, LB] = M.luci,
      bian = t => (t < 8.45 ? 0 : 1 - ss(8.5, 9.35, t) * 1.0001);
    const disegna = t => {
      const b = t / BT,
        bat = Math.exp(-(b - Math.floor(b)) * 4) * (t > 1 ? 1 : 0),
        foto = t > 8.45 ? 1 : 0,
        lz = foto ? 1 - ss(11.2, 12.2, t) : 1;
      u("R", c.width, c.height);
      u("T", t);
      u("bat", bat);
      if (foto) {
        u("bui", 0);
        u("onda", 0);
        u("ca", ...LA);
        u("cb", ...LB);
        u("inten", lz * (M.lf || 1), lz * (M.lf || 1));
      } else M.passo(t, u, bat);
      /* bianco: la macchina arriva, poi cola e ci sono loro */
      const pie = ss(8.02, 8.36, t);
      u("bia", M.neo ? (t < 8.45 ? 0 : bian(t)) : bian(t));
      u("neo", M.neo ? 1 : 0);
      u("foto", foto);
      u("luc", lz);
      /* la foto: prima lui, poi lei, poi tutti e due, e la cornice gli si chiude attorno */
      if (foto && im) {
        const F = im(),
          R0 = [F.img.left, H - F.img.bottom, F.img.width, F.img.height],
          C0 = [F.fin.left, H - F.fin.bottom, F.fin.width, F.fin.height],
          A = R0[2] / R0[3],
          chi = (u0, v0, z) => {
            const h = H * z,
              w = h * A;
            return [W / 2 - u0 * w, H * 0.56 - (1 - v0) * h, w, h];
          },
          P = M.chi,
          dr = 0.012 * (t - 9),
          a1 = chi(P[0][0] + dr, P[0][1], P[0][2] + 0.05 * (t - 8.5) + 0.03 * bat),
          a2 = chi(P[1][0] - dr, P[1][1], P[1][2] + 0.05 * (t - 10) + 0.03 * bat),
          k1 = ss(9.95, 10.2, t),
          x = 1 - Math.pow(1 - Math.min(1, Math.max(0, (t - 11.05) / 1.15)), 3),
          e = x,
          fr = R0.map((v, i) => mx(mx(a1[i], a2[i], k1), v, e)),
          k = fr[2] / R0[2],
          /* la finestra della carta, portata con la foto: all'inizio è più grande dello schermo */
          fc = [fr[0] + (C0[0] - R0[0]) * k, fr[1] + (C0[1] - R0[1]) * k, C0[2] * k, C0[3] * k];
        /* una foto in verticale: la finestra parte larga come la foto e si chiude sulla carta; sotto "alta" ci sono le scritte del video */
        if (M.alta) {
          const a = 1 - ss(11.05, 11.4, t),
            su = Math.max(mx(fc[1], fr[1], a), fr[1] + fr[3] * (1 - M.alta)),
            ci = mx(fc[1] + fc[3], fr[1] + fr[3], a);
          fc[2] = mx(fc[2], fr[2], a);
          fc[0] = mx(fc[0], fr[0], a);
          fc[1] = su;
          fc[3] = ci - su;
        }
        u("fr", ...fr.map(v => v * q));
        u("fc", ...fc.map(v => v * q));
        /* la carta vera viaggia con la foto, così la cornice arriva insieme */
        const sc = ss(11.08, 11.5, t);
        u("sco", sc);
        ogni && ogni(t, fr, R0, e);
      } else {
        u("sco", 0);
        u("fr", 0, 0, 1, 1);
        u("fc", 0, 0, 1, 1);
        ogni && ogni(t);
      }
      if (t < 8.45 && pie > 0) M.neo ? u("bia", -ss(8.1, 8.42, t)) : u("bui", -14 * pie * pie);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const chiudi = () => {
      if (!vivo) return;
      vivo = false;
      const e = gl.getExtension("WEBGL_lose_context");
      if (e) e.loseContext();
      c.remove();
    };
    let t0 = 0,
      FINE = 12.55;
    const giro = n => {
      if (!vivo) return;
      t0 = t0 || n;
      const t = (n - t0) / 1000;
      /* se il telefono fatica scende la nitidezza, non il ritmo */
      if (t > 0.3 && n - prima > 27 && ++lenti === 6 && q > 0.45) {
        q *= 0.75;
        lenti = 0;
        misura();
      }
      prima = n;
      if (t > FINE) {
        chiudi();
        fine && fine();
        return;
      }
      disegna(t);
      requestAnimationFrame(giro);
    };
    return { via: chiudi, vai: () => requestAnimationFrame(giro), a: disegna, FINE, neo: !!M.neo };
  };
  return { esce: id => MONDI[id].esce, ha: id => !!MONDI[id], prepara, parti };
})();
