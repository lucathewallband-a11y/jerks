/* LA LEGGENDARIA (Luca, 31 dic 2026: "che pulsa, bianca con i lati dorati. Una cosa fine ma che si vede che è importante"; Luca, 30 dic 2026: "si devono muovere come le dinamiche di Pokémon TCGP", "con tanto di animazione"). Una scena 3D vera: il turbine dell'intro in fondo, l'artista, la vernice che sale, la cornice, il nome, ognuno alla sua profondità. Si inclina e si gira col dito; un tocco e la camera entra nella carta. Tutto disegnato in WebGL, niente librerie. */
(() => {
  const VS = `attribute vec2 p;uniform mat4 M;uniform vec3 c;uniform vec2 s;varying vec3 P;varying vec2 u;void main(){u=p;P=vec3(c.xy+p*s,c.z);gl_Position=M*vec4(P,1.);}`;
  const TESTA = `precision highp float;varying vec3 P;varying vec2 u;uniform vec3 C;uniform float T,ga,al,lu,ph;uniform sampler2D luce;
float sr(vec2 q){q=abs(q)-vec2(.94,1.443)+.15;return length(max(q,0.))+min(max(q.x,q.y),0.)-.15;}
float buco(){float t=C.z/(C.z-P.z);vec2 q=mix(C,P,t).xy;return P.z>C.z-.02?0.:mix(1.,smoothstep(.006,-.006,sr(q)),ga);}
vec3 lin(vec3 c){return pow(c,vec3(2.2));}
vec3 olio(float x){x=fract(x)*7.;float f=fract(x);f=f*f*(3.-2.*f);vec3 a=vec3(.353,.133,1.),b=vec3(.753,.169,1.),c=vec3(1.,.247,.62),d=vec3(1.,.624,.69),e=vec3(.604,.941,1.),g=vec3(.086,.84,.91),h=vec3(.141,.4,1.);vec3 o=x<1.?mix(a,b,f):x<2.?mix(b,c,f):x<3.?mix(c,d,f):x<4.?mix(d,e,f):x<5.?mix(e,g,f):x<6.?mix(g,h,f):mix(h,a,f);return lin(o);}
uniform vec3 c1,c2,c3;vec3 mondo(float x){x=fract(x)*4.;float f=fract(x);f=f*f*(3.-2.*f);vec3 o=x<1.?mix(c1,c2,f):x<2.?mix(c2,c3,f):x<3.?mix(c3,c2,f):mix(c2,c1,f);return lin(o);}
vec2 vis(){return (C.xy-P.xy)/max(C.z-P.z,.25);}
float env(vec2 g){vec2 q=clamp(g/5.2+.5,0.,1.);float e=texture2D(luce,vec2(q.x,q.y)).r;return e*e*6.;}
uniform float pla;uniform float bt,bf,nt;/* il battito: bt = quanto è acceso, bf = quanta strada ha fatto l'onda dalla goccia in giù */ float onda(float l){float e=(bf*4.2-distance(P.xy,vec2(0.,1.45)))/l;return bt*exp(-e*e);}
vec3 oro(float r,float x){float k=smoothstep(.0,1.5,r);vec3 a=mix(vec3(.16,.062,.008),vec3(.95,.53,.12),smoothstep(0.,.55,k));a=mix(a,vec3(1.,.86,.52),smoothstep(.5,.95,k));return a*(.42+.85*k)+max(r-1.4,0.)*.35+vec3(.05,.022,.0)*x;}
vec3 latte(vec2 g,float r){vec3 n=normalize(vec3(-g*.9,1.));float d=dot(n,normalize(vec3(-.45,.65,.8)));float k=smoothstep(-.35,.98,d);vec3 c=mix(vec3(.42,.345,.25),vec3(.90,.88,.845),k);return c*mix(vec3(1.),vec3(.012,.0135,.027),nt)+max(r-.9,0.)*.10*(1.-.97*nt)+vec3(.9,.55,.2)*pow(max(r-.5,0.),1.5)*.018*nt;}
float plq(){return smoothstep(0.,.5,pla*4.4-distance(P.xy,vec2(0.,1.45)));}
vec3 lac(vec2 g,float film,float so,float mo){vec2 v=vis();float r=env(g-v*.95);float x=film+.42*g.x-.34*g.y+ph-.22*v.x+.12*v.y;vec3 i=mo>.5?mondo(x):olio(x);float n=1./sqrt(1.+dot(g,g));vec3 o=mo>.5?latte(g,r)*(1.+.10*bt)+vec3(1.,.62,.2)*onda(.5)*.16:oro(r,.5+.5*sin(film*6.))+vec3(1.,.70,.36)*(onda(.42)*2.2+bt*.16);
if(pla>.001){vec2 w=g-v*.95;vec3 m=vec3(env(w*.93+.012),r,env(w*1.07-.012));m=pow(max(m-so*.8,0.)*1.08,vec3(1.1));vec3 q=m*vec3(.90,.93,1.)*1.05+m.g*i*.6+i*.012;q+=vec3(.010,.011,.014);float k=plq(),e=pla*4.4-distance(P.xy,vec2(0.,1.45))-.12;o=mix(o,q,k)+(pla<.999?1.:0.)*exp(-e*e*60.)*vec3(1.3,1.25,1.5);}return o;}
vec3 fine(vec3 r){r=mix(r,.7+.3*(1.-exp(-(r-.7)/.55)),step(.7,r));r=pow(clamp(r,0.,1.),vec3(.4545));return mix(r,r*(.62+.76*r),step(r,vec3(.5)));}
`;
  /* I SETTE MONDI (Luca, 31 dic 2026: "più leggendaria, più integrata alla carta", "per ogni cosa un'animazione immersiva"): ognuno ha il suo, in rilievo dietro all'artista. x = quanto sporge il bianco, y = quanto è d'oro. en = 0 carta ferma, 1 sei dentro */
  const MONDI = {
    /* "A squarciagola": onde d'urto dalla bocca */
    olly: `vec2 sc(vec2 p){vec2 q=p-vec2(.0,.55);float a=atan(q.y,q.x),d=length(q)*(1.+.035*sin(a*7.+1.)+.018*sin(a*15.+T*.6));float w=sin(d*9.-T*1.1-ur*9.);float f=exp(-d*.28)*smoothstep(.15,.6,d);return vec2(.075*w*f*(1.+en*.7),smoothstep(.80,.90,w)*smoothstep(.35,.7,d)*smoothstep(3.6,2.6,d));}`,
    /* "2 passi dal cielo non uno in più": si sale fra le nuvole, dietro di lui il sole d'oro */
    "22simba": `float nu(vec2 p,float y,float s){float x=p.x+T*.035*s;float h=0.;for(int i=0;i<3;i++){float f=float(i),w=.62-.13*f;float c=floor(x/w+.5*f);for(int j=-1;j<2;j++){float n=c+float(j),u=fract(sin(n*12.9+f*7.7+s*3.1)*437.5);vec2 q=vec2((n-.5*f)*w+w*.5+.12*(u-.5),y-.12*f+.20*(u-.5));float ra=w*(.52+.30*u);float d=length((p-vec2(q.x-T*.035*s,q.y))*vec2(1.,1.12));h=max(h,sqrt(max(ra*ra-d*d,0.)));}}return max(h,smoothstep(y,y-.5,p.y)*.30);}
vec2 sc(vec2 p){vec2 q=p-vec2(0.,.62);float d=length(q),a=atan(q.y,q.x);float so=smoothstep(.985,.975,d),ra=smoothstep(.93,.98,sin(a*18.+T*.12))*smoothstep(1.05,1.12,d)*smoothstep(3.2,1.3,d);float sa=ur*2.2;float h=.05*so*sqrt(max(1.-d*d*.96,0.)),o=max(so,ra);for(int i=0;i<3;i++){float f=float(i);float n=nu(p,.34-f*.62+sa*(1.+f*.35),1.+f);if(n>.001){h=.25+n*.42;o=0.;}}return vec2(h,o);}`,
    /* lo sguardo della sua copertina: un'iride d'oro dietro ai suoi occhi */
    macello: `vec2 sc(vec2 p){vec2 q=p-vec2(0.,.13);float a=atan(q.y,q.x),d=length(q);float fi=sin(a*34.+2.*sin(a*5.+d*2.)+T*.15)*.5+.5;float z=smoothstep(.55,.75,d)*smoothstep(2.5,1.9,d);float an=exp(-pow((d-2.05-.05*sin(T))/.05,2.))+exp(-pow((d-.95+.25*en)/.035,2.));return vec2(.035*fi*z+.05*an,z*smoothstep(.80,.97,fi)*.8+min(an,1.));}`,
    /* il suo nome, diciotto carati: l'oro fuso cola dall'alto e riempie tutto */
    "18k": `vec2 sc(vec2 p){float x=p.x*3.4+.5*sin(p.y*1.3+T*.25);float f=sin(x*2.+1.2*sin(p.y*.9-T*.3))*.5+.5;float g=.5*sin(p.x*4.3+1.)+.28*sin(p.x*9.7+2.)+.16*sin(p.x*17.);float l=.70-.62*g+.05*sin(T*.8+p.x*6.)-en*5.2;float b=p.y-l;float o=smoothstep(-.012,.012,b);return vec2(o*(.06*f+.07*min(b*7.,1.)),o);}`,
    /* "Pianeti": orbite e mondi che girano */
    ultimo: `vec2 sc(vec2 p){float h=0.,o=0.;vec2 q=p-vec2(.05,.35);float cr=.94,sr=.34;q=vec2(q.x*cr+q.y*sr,-q.x*sr+q.y*cr);for(int i=0;i<5;i++){float f=float(i),R=.95+f*.42;vec2 e=vec2(q.x/R,q.y/(R*.62));float l=length(e);o=max(o,smoothstep(.012,.004,abs(l-1.)*R));h+=.012*exp(-pow((l-1.)*R/.02,2.));float an=f*2.4+T*(.16-.02*f)+ur*(1.7-.22*f),ra=.085+.10*fract(f*.618+.2);vec2 c=vec2(cos(an)*R,sin(an)*R*.62);float d=length(q-c),z=max(1.-d*d/(ra*ra),0.);h=max(h,ra*.8*sqrt(z));float sp=smoothstep(.0,.06,z);o=mod(f,2.)<.5?max(o,sp):mix(o,0.,sp);if(f>2.5&&f<3.5){float y=abs(length((q-c)*vec2(1.,3.2))-ra*1.75);o=max(o,smoothstep(.02,.008,y)*(1.-sp*step(c.y,q.y)));}}vec2 g=floor(p*7.),k=fract(p*7.)-.5;float n=fract(sin(dot(g,vec2(12.9,78.2)))*43758.5);o=max(o,step(.90,n)*smoothstep(.13,.05,length(k+.25*(n-.95)*8.))*(.6+.4*sin(T*2.+n*90.)));return vec2(h,o);}`,
    /* "Million Dollar Babe": imbottitura bianca coi bottoni d'oro */
    anna: `vec2 sc(vec2 p){p+=.05*vec2(sin(p.y*1.6+T*.5),cos(p.x*1.4+T*.4))*(1.+en);vec2 q=vec2(p.x+p.y*.72,p.x-p.y*.72)*1.55;vec2 c=abs(fract(q)-.5)*2.;float cu=(1.-pow(c.x,3.))*(1.-pow(c.y,3.));vec2 b=abs(fract(q+.5)-.5);vec2 bp=vec2(b.x+b.y,(b.x-b.y)/.72)/3.1;float d=length(bp),z=max(1.-d*d/.0042,0.);float cc=max(c.x,c.y);return vec2(.13*pow(cu,.42)+.055*sqrt(z),max(smoothstep(.0,.12,z),smoothstep(.955,.985,cc)*.9));}`,
    /* la sua chitarra e "Vertigine": sei corde d'oro tese, vibrano quando le pizzichi */
    juli: `vec2 sc(vec2 p){vec2 q=vec2(p.x*.90+p.y*.43,-p.x*.43+p.y*.90);float h=0.,o=0.;for(int i=0;i<6;i++){float f=float(i),w=.022+.007*(5.-f);float v=(.012+.055*ur)*sin(q.y*(2.2+f*.5)+f)*sin(T*(17.+f*3.));float d=abs(q.x-(f-2.5)*.46-v);float z=max(1.-d*d/(w*w),0.);h=max(h,w*1.5*sqrt(z));o=max(o,smoothstep(.0,.25,z));h-=.02*exp(-d*d/.012)*(1.-step(.01,z));}h+=.018*sin(length(q-vec2(0.,-.3))*9.-T*1.2-ur*4.);return vec2(h,o);}`
  };
  /* il turbine: si calcola, così scorre davvero e resta nitido anche quando ci entri */
  const MARE = sc => `uniform float gi,ve,sp,sm,en,ur,pz;
${sc}
float H(vec2 p){vec2 q=p+.10*vec2(sin(p.y*1.7+T*.31)+.5*sin(p.y*3.7-p.x*1.9+1.+T*.23),sin(p.x*2.1-T*.27+2.)+.5*sin(p.x*3.3+p.y*2.7-T*.19));float r=length(q)+.03,a=atan(q.y,q.x),f=2.*a-4.6*log(r/.24)+gi;float k=smoothstep(.12,.85,r),c=sin(f)*.5+.5;return k*(.25*(1.-pow(1.-pow(c,1.5),1.6))+.021*sin(2.*f+1.1+2.*sin(p.x*2.+p.y))+.006*sin(4.*a+5.*log(r)+3.*sin(p.y*3.)-gi*.5));}
void main(){float w=buco();if(w<.004)discard;vec2 p=P.xy*sm+vec2(ve*.7,ve*.4);float e=.006,h=H(p);vec2 mo=vec2(0.);vec2 g;if(sp<.5&&pz>.01){vec2 w0=sc(P.xy);mo=w0;vec2 wx=sc(P.xy+vec2(e,0.)),wy=sc(P.xy+vec2(0.,e));g=vec2(H(p+vec2(e,0.))-h,H(p+vec2(0.,e))-h)/e*-1.*mix(1.,.45,pz)-vec2(wx.x-w0.x,wy.x-w0.x)/e*1.15*pz;}else g=vec2(H(p+vec2(e,0.))-h,H(p+vec2(0.,e))-h)/e*-1.;g.y=-g.y*-1.;float r=length(p),A=1.;if(sp>.5){A=smoothstep(.17,.215,h)*smoothstep(3.4,2.2,r);if(A*w<.004)discard;}
float fi=.13*sin(atan(p.y,p.x)+.6)+.22*log(r/.24+.2)+.5*h+ve*.31+.08*sin(p.x*1.3+p.y*1.7+T*.2);vec3 c=lac(g,fi,.27,1.);if(mo.y*pz>.004){vec3 lg=lac(g,fi+.2,.12,0.);vec3 dg=min(lg*vec3(1.,.90,.74)+vec3(.13,.062,.010),vec3(1.12,.80,.36));c=mix(c,mix(dg,lg,max(plq(),nt)),clamp(mo.y,0.,1.)*pz);}float no=1.-plq();{float ve2=abs(fract(h*9.+.15*sin(p.x*3.+p.y*2.))-.5)*2.;float fl=smoothstep(.10,.0,ve2)*smoothstep(.06,.14,h)*smoothstep(.28,.2,h);c=mix(c,oro(env(g*.8-vis()*.95)+.35,.5),fl*no*.0);}c*=(1.05-mix(.5,.22,no)*smoothstep(1.3,3.6,r))*mix(lu,.70+.30*lu,no);c*=mix(vec3(1.),mix(vec3(1.,.90,.74),vec3(1.),smoothstep(.1,1.,lu)),no);float al2=al*w*A;gl_FragColor=vec4(fine(c)*al2,al2);}`;
  const DAVANTI = sc => `uniform float en,ur,ve,ym;\n${sc}\nvoid main(){vec2 w0=sc(P.xy);float y=smoothstep(ym,ym-.35,P.y);float A=w0.y*al*y*smoothstep(3.2,1.6,length(P.xy));if(A<.01)discard;float e=.004;vec2 g=-vec2(sc(P.xy+vec2(e,0.)).x-w0.x,sc(P.xy+vec2(0.,e)).x-w0.x)/e*1.2;vec3 c=lac(g,ve,.1,0.)*1.15*lu;gl_FragColor=vec4(fine(c)*A,A);}`;
  /* il liquido che abbraccia l'artista: un orlo di vernice bianca attorno alla sua sagoma, con la sua ombra. b = sagoma sfocata (x stretta, y larga) */
  const ORLO = `uniform sampler2D b;uniform float su;float lab(vec2 k){vec2 q=texture2D(b,k).rg;float n=.5*sin(k.x*19.+sin(k.y*13.+T*.3)*1.6)+.4*sin(k.y*27.+k.x*9.-T*.25);return smoothstep(.03,.50,q.y*(1.+.55*n));}
void main(){float w=buco();vec2 k=vec2(u.x,-u.y)*.5+.5;float h=lab(k);float e=.007;vec2 g=vec2(lab(k+vec2(e,0.))-h,-(lab(k+vec2(0.,e))-h))/e*-.075;float A=smoothstep(.27,.32,h);vec2 q=texture2D(b,k+vec2(-.012,-.018)).rg;float om=smoothstep(.25,.75,q.x);float so=smoothstep(.0,.2,h)*(1.-A)*.30;vec3 c=lac(g,.3+h*.4,.2,1.);float fo=smoothstep(.10,.20,h)*smoothstep(.30,.21,h);c=mix(c,lac(g*1.6,.6,.1,0.),fo*.0);c*=1.-om*mix(.30,.7,plq());float al2=al*w;c=fine(c*lu);gl_FragColor=vec4(c*A*al2+vec3(.10,.06,.02)*so*al2,(A+so)*al2);}`;
  /* vernice e cornice: rilievo già pronto nelle immagini */
  const PELLE = `uniform sampler2D t;uniform float cor,su,ve,sq;vec4 q4(vec2 k){return vec4(texture2D(t,k*vec2(.5,.33333)).r,texture2D(t,k*vec2(.5,.33333)+vec2(.5,0.)).r,texture2D(t,k*vec2(.5,.33333)+vec2(0.,.33333)).r,texture2D(t,k*vec2(.5,.33333)+vec2(.5,.33333)).r);}
#define B(a,b,v) v*(smoothstep(a-1.3,a+1.3,D)-smoothstep(b-1.3,b+1.3,D))
float filo(float D){return B(0.,5.,2.4)+B(5.,13.,.75)+B(13.,15.,.3)+B(24.,28.,-1.9)+B(28.,31.,1.1)+B(31.,37.,-1.2)+.08*sin(D*.33);}
void main(){vec2 n1_=vec2(0.);float D_=0.,fm=0.;vec2 k=vec2(u.x,-u.y)*.5+.5;float w=cor>.5?1.:buco();if(cor<.5){float s=smoothstep(.72,.2,k.y);k.x+=s*.006*sin(k.y*11.+T*1.3);k.y+=su+.004*sin(k.x*9.+T*1.1)*(1.-s);if(k.y<0.)discard;}k=clamp(k,vec2(.002),vec2(.998));vec4 a=q4(k);if(cor<.5&&k.y>.55){vec2 z=vec2(.0021,.0014);a.xy=(q4(k+z).xy+q4(k-z).xy+q4(k+z*vec2(-1.,1.)).xy+q4(k+z*vec2(1.,-1.)).xy+a.xy)*.2;}if(a.a*w<.004)discard;vec2 b=texture2D(t,k*vec2(.5,.33333)+vec2(0.,.66666)).rg,e2=texture2D(t,k*vec2(.5,.33333)+vec2(.5,.66666)).rr;vec2 g=a.xy*2.-1.;g=g*.7/(1.-abs(g)+.004);
if(cor>.5){vec2 h=P.xy*374.,q=abs(h)-vec2(312.,500.);float D=62.-length(max(q,0.))-min(max(q.x,q.y),0.);vec2 n=q.x>0.&&q.y>0.?normalize(q)*sign(h):q.x>q.y?vec2(sign(h.x),0.):vec2(0.,sign(h.y));
n1_=n;D_=D;float m=smoothstep(46.,54.,length((P.xy-vec2(0.,1.46))*374.*vec2(1.,.72)));fm=m;a.a=mix(a.a,smoothstep(-1.,1.,D)*smoothstep(37.,35.,D),m);}
float fi=a.z*2.5-.5+(cor>.5?0.:.05*sin(k.y*7.-T*.6));vec3 c=vec3(0.);if(cor>.5&&fm>.5){for(int i=0;i<5;i++)c+=lac(n1_*filo(D_+(float(i)-2.)*sq*.45)+P.yx*vec2(.05,.03),fi,.17,0.)*.2;}else c=lac(g,fi,cor>.5?.17:.17+.3*e2.x,1.-cor);if(cor<.5)c*=1.-.7*plq()*smoothstep(-1.0,-1.17,P.y);if(cor>.5)c+=plq()*olio(fi*2.2+ph+.15)*e2.x*(.25+.35*sin(T*1.4)*.4);float al2=al*w*smoothstep(.35,.65,a.a);gl_FragColor=vec4(fine(c*mix(cor>.5?b.x:mix(1.,b.x,.38),b.x,plq())*lu)*al2,al2);}`;
  const UOMO = `uniform sampler2D f,m;uniform sampler2D b;uniform vec4 fr;uniform vec2 pie;uniform float pia;/* pia = nel viaggio il bordo bianco non serve: attorno non c'è più la vernice */uniform float bu,na,rm,fas,sv,sal,en,px,ni;void main(){float w=buco();vec2 k=vec2(u.x,-u.y)*.5+.5;float a=clamp((texture2D(m,k).a-.5)*1.35+.5,0.,1.);vec2 v=vis();vec2 d=vec2(.012,.008)*rm;
float r1=a*(1.-texture2D(m,k+vec2(d.x*(1.+v.x*1.6),-d.y)).a),r2=a*(1.-texture2D(m,k+vec2(-d.x*(1.-v.x*1.6),-d.y)).a);vec2 kf=fr.xy+k*fr.zw;vec3 c=texture2D(f,kf).rgb;/* PATINA DA CARTA (Luca, 31 dic 2026: "sembra vecchio lui", "dammi una patina, come se fosse un filtro"): la pelle si ammorbidisce solo dove il contrasto è poco, occhi e contorni restano netti; le pieghe scure salgono verso la luce attorno. È un filtro uguale per tutti, i lineamenti non si toccano */{vec3 s=c;float n=1.;for(int i=0;i<12;i++){float q=float(i)*2.4,R=(.0014+.0004*float(i))*ni;vec3 t=texture2D(f,kf+R*vec2(cos(q),sin(q))).rgb,e=t-c;float w=exp(-dot(e,e)*48.);s+=t*w;n+=w;}s/=n;c=mix(c,s,.62);vec3 l=texture2D(f,kf,px).rgb;float dl=dot(l-c,vec3(.3,.59,.11));c+=(l-c)*.46*smoothstep(0.,.06,dl)*smoothstep(.55,.24,dl)*smoothstep(.10,.32,dot(l,vec3(.3,.59,.11)));c=mix(c,1.-(1.-c)*(1.-l*.5),.08);}c=(c-.5)*1.05+.51;float g=dot(c,vec3(.3,.59,.11));c=mix(vec3(g),c,.92)*mix(vec3(1.02,1.,.965),vec3(.99,1.,1.02),plq());/* grana della stampa, la stessa per tutte */c+=(fract(sin(dot(floor(k*rm*1500.),vec2(12.9898,78.233)))*43758.5453)-.5)*.035;
float pq=plq();vec3 lA=mix(vec3(1.,.93,.80),mix(c1,vec3(1.),.12),pq),lB=mix(vec3(1.,.80,.46),mix(c3,vec3(1.),.12),pq);lB*=1.+.5*bt*(1.-pq);r1*=1.-pia;r2*=1.-pia;r1*=mix(.16+.9*nt,1.,pq);r2*=mix(.16+.7*nt,1.,pq);lA=mix(lA,vec3(1.,.70,.32),nt*(1.-pq));lB=mix(lB,vec3(1.,.62,.22),nt*(1.-pq));float so=smoothstep(.62,.95,k.x),ss2=smoothstep(.38,.05,k.x);c=mix(c,c*(.6+lA*.9),so*.6);c=mix(c,c*(.6+lB*.9),ss2*.55);c*=mix(1.,.0,bu);c+=(lA*r1*.85+lB*r2*.8)*(1.+bu*.5);
vec2 sf=texture2D(b,k).rg;float av=(1.-smoothstep(.42,.98,sf.x+.12*v.x*(k.x-.5)))*(1.-bu*.8)*(1.-pia);vec3 lm=mix(vec3(1.,.955,.875)+vec3(.0,-.04,-.12)*bt,mix(c1,vec3(.85,.88,1.),.6),pq);float av2=av*mix(.62,.35,pq)*(1.-.85*nt);c*=1.-.22*nt;c=mix(c,lm,av2);
/* il fascio di luce che gli passa sopra quando il mondo si spegne */if(fas>-5.){float z=exp(-pow((P.y-fas)/.36,2.));c*=mix(vec3(1.),vec3(.13,.095,.075)+z*vec3(1.3,1.16,.95),clamp(en,0.,1.));}
/* la vernice gli risale addosso dal basso */float on=.075*sin(P.x*4.3+sin(P.x*2.1+T*.4)*1.7+1.)+.03*sin(P.x*13.+2.*sin(P.x*5.));float yy=P.y+on;float ris=smoothstep(sal+.006,sal-.006,yy);float lr=smoothstep(sal-.05,sal-.005,yy)*ris;float sm2=smoothstep(sal+.06,sal,yy)*(1.-ris);c*=1.-.35*sm2*(1.-pq);vec3 ve=mix(vec3(.93,.92,.90),vec3(.55,.57,.66),pq)+vec3(.07,.07,.07)*lr-vec3(.13,.15,.19)*smoothstep(sal-.02,sal-.10,yy)*smoothstep(sal-.2,sal-.10,yy)*(1.-pq);ve*=mix(vec3(1.),vec3(.20,.21,.28),nt);float rk=ris*mix(.97,.0,pq);c=mix(c,ve,rk);
if(sv>.5){float q=clamp(1.-(1.-av2)*(1.-rk),0.,1.);vec3 cc=(lm*av2*(1.-rk)+ve*rk)/max(q,.001);float A=q*a*w*al*(1.-smoothstep(.55,1.,smoothstep(pie.x,pie.y,P.y)));gl_FragColor=vec4(cc*A,A);return;}
float pi=smoothstep(pie.x,pie.y,P.y);c*=1.-.8*pi*pq;float al2=a*w*al*na*(1.-smoothstep(.55,1.,pi));gl_FragColor=vec4(clamp(c,0.,1.)*al2,al2);}`;
  const OMBRA = `void main(){float w=buco();float a=al*w*exp(-dot(u,u)*3.2);a*=mix(.42,1.,plq());gl_FragColor=vec4(mix(vec3(.16,.09,.02),vec3(.012,0.,.045),plq())*a,a);}`;
  /* una goccia sospesa: palla di vernice, tonda da ogni lato */
  const GOCCIA = `uniform float ve,pu;void main(){vec2 q=u*1.35;if(pu>.5){q*=1.12;q.y+=.2;float y=max(q.y,0.)/1.42;q.x/=max(1.-.80*pow(y,1.15),.05);if(q.y>0.)q.y/=1.42;}float r=length(q);float w=buco();float ha=exp(-dot(u,u)*4.5)*.5*lu;float A=smoothstep(1.,.96,r);if((A+ha)*w<.004)discard;float n=sqrt(max(1.-r*r,.02));vec2 g=q/n*.8;vec3 c=lac(g,ve+.3*r,.1,0.)*1.2;float pq=plq();c=mix(c*.95,c,pq);c+=pq*olio(ve+ph+.4*q.y+.1)*(.10+.75*smoothstep(-.1,.95,dot(q,vec2(.45,-.75))))*1.1;c*=lu;vec3 h=mix(vec3(1.,.62,.2)*(.35+bt*.9),olio(ve+.1),pq)*ha*(1.-A);float al2=al*w;gl_FragColor=vec4(fine(c)*A*al2+fine(h)*al2*.7,A*al2);}`;
  const NOME = `uniform sampler2D t,t2;uniform float fo;void main(){float w=buco(),pq=plq();vec2 k=vec2(u.x,-u.y)*.5+.5;vec4 a=mix(texture2D(t,k),texture2D(t2,k),pq);vec2 v=vis();float x=k.x*.62-k.y*.18+v.x*.9+ph*.5+fo;vec3 c=.5+.5*cos(6.283*(x*1.2+vec3(.0,.33,.62)));c=mix(vec3(.80,.70,1.),mix(c,vec3(1.),.62),.8);float s=smoothstep(.13,0.,abs(fract(x*.9)-.5));c+=s*.55;c=mix(c,mix(vec3(.62,.66,.76),vec3(1.),smoothstep(.25,.75,.5+.5*sin(x*9.+k.y*3.)))+s*.3+(c-.8)*.35,pq);{vec2 k0=k;float k=.5+.5*sin(x*8.+k0.y*2.4);float ri=smoothstep(.58,.62,k0.y);vec3 n=mix(vec3(.47,.28,.045),mix(vec3(.88,.64,.22),vec3(.58,.37,.08),ri),smoothstep(.15,.9,k));n+=s*vec3(.5,.42,.26)+bt*vec3(.16,.10,.02);c=mix(n,c,pq);}float al2=a.r*w*al;float b=a.g*(1.-a.r)*w*al*.85*mix(.0,1.,pq);gl_FragColor=vec4(clamp(c,0.,1.)*mix(1.,.86,a.b*pq)*al2,al2+b);}`;
  /* OTTO GOCCE (Luca, 31 dic 2026: "sono già le carte più forti del gioco... fai 8, solo per le leggendarie"): fisse, le stesse per tutte e sette. co = quante se ne vedono, da sinistra, una alla volta */
  const OTTO = `uniform sampler2D t;uniform float co;void main(){float w=buco();vec2 k=vec2(u.x,-u.y)*.5+.5;float i=floor(clamp((k.x-.055)/.89,0.,.999)*8.);float s=smoothstep(i,i+1.,co);if(s*w<.004)discard;vec2 c=vec2(.055+.89*(i+.5)/8.,.82);vec2 q=(k-c)/mix(.55,1.,s)+c;vec4 a=texture2D(t,clamp(q,0.,1.));a.rgb/=max(a.a,.001);float om=texture2D(t,clamp(q-vec2(0.,.035),0.,1.),3.5).a*.34;vec2 v=vis();float x=u.x*.8+u.y*.25-v.x*1.4+ph;float g=exp(-pow((fract(x*.5+T*.09)-.5)*9.,2.));vec3 o=a.rgb;float l=dot(o,vec3(.3,.6,.1));o=mix(o,vec3(l*.96,l*1.02,l*1.16)*1.12,plq());o+=o*g*.5+vec3(1.,.8,.4)*bt*.16*l;float A=a.a*s*w*al,B=om*s*w*al*(1.-a.a);gl_FragColor=vec4(clamp(o,0.,1.)*A+mix(vec3(.25,.13,.02),vec3(0.),plq())*B,A+B);}`;
  /* e davanti il numero, che batte quando le gocce ci sono tutte (Luca, 31 dic 2026: "metti un numero fatto bene, centrale") */
  const NUM = `uniform sampler2D t;void main(){float w=buco();vec2 k=vec2(u.x,-u.y)*.5+.5;vec4 a=texture2D(t,k);a.rgb/=max(a.a,.001);float om=texture2D(t,clamp(k-vec2(0.,.03),0.,1.),3.).a*.45*smoothstep(1.,.8,abs(u.x));vec2 v=vis();float x=u.x*.3+u.y*.25-v.x*1.4+ph;float g=exp(-pow((fract(x*.5+T*.09)-.5)*9.,2.));vec3 o=a.rgb;float l=dot(o,vec3(.3,.6,.1));o=mix(o,vec3(l*.96,l*1.02,l*1.16)*1.12,plq());o+=o*g*.4+vec3(1.,.8,.4)*bt*.10*l;float A=a.a*w*al,B=om*w*al*(1.-a.a);if(A+B<.004)discard;gl_FragColor=vec4(clamp(o,0.,1.)*A+vec3(.12,.06,.01)*B,A+B);}`;
  const DIETRO = `uniform sampler2D t;void main(){float w=smoothstep(.006,-.006,sr(P.xy));if(w<.004)discard;vec2 q=vec2(-P.x,-P.y)/vec2(.78,.259);float d=1.-texture2D(t,q*.5+.5).r;float in2=step(max(abs(q.x),abs(q.y)),1.);vec2 e=vec2(1./450.,1./150.);float gx=1.-texture2D(t,q*.5+.5+vec2(e.x,0.)).r-d,gy=1.-texture2D(t,q*.5+.5+vec2(0.,e.y)).r-d;float l=smoothstep(.49,.52,d)*in2;float b=smoothstep(.72,.5,d);vec2 g=vec2(gx,-gy)*-22.*b;float om=smoothstep(.30,.5,d)*in2;vec3 c=lac(g,.55+P.x*.3+d*.5,.05,0.)*1.5+mix(vec3(.05,.03,.0),olio(.6+P.x*.35+ph)*.10+.25*l*vec3(.7,.6,1.),plq());gl_FragColor=vec4(fine(c)*l*w,w*max(l,om*mix(.12,.75,plq()))*al);}`;
  const LAMPO = `void main(){float r=length(P.xy);float a=al*(exp(-r*r*1.4)+.55*al);gl_FragColor=vec4(mix(mix(vec3(1.,.82,.5),vec3(.75,.6,1.),plq()),vec3(1.),clamp(a,0.,1.))*min(a,1.),min(a,1.)*.9);}`;
  const ALONE = `void main(){float d=max(sr(P.xy*.985),0.);float q=1.-plq();float o=bf*4.2-distance(P.xy,vec2(0.,1.45));float a=al*(exp(-d*7.)*(.20+.55*bt)+exp(-d*2.6)*(.05+.20*bt)+exp(-d*5.)*bt*exp(-o*o*3.)*.5);a*=smoothstep(1.05,.55,max(abs(u.x),abs(u.y)));vec3 c=mix(vec3(.80,.82,1.),vec3(1.,.70,.28),q)*mix(.45,1.,q);gl_FragColor=vec4(c*a,a*.6);}`;
  const FONDO = `void main(){float r=length(u*vec2(1.,1.2));float a=exp(-r*r*2.6);gl_FragColor=vec4(vec3(.027,.027,.032)+mix(vec3(.20,.125,.035)*(.55+1.1*bt),vec3(.075,.035,.17),step(.5,pla))*a*lu,1.);}`;

  const per = (a, b) => { const o = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) o[j * 4 + i] += a[k * 4 + i] * b[j * 4 + k]; return o; };
  const ss = (a, b, x) => ((x = Math.min(1, Math.max(0, (x - a) / (b - a)))), x * x * (3 - 2 * x));
  const mix = (a, b, t) => a + (b - a) * t;
  /* tre tentativi, dal secondo la foto è più piccola: con poca rete la scena parte lo stesso */
  const carica = async u => { for (const [k, ms] of [[0, 0], [1, 700], [2, 2500]]) { try { if (ms) await new Promise(o => setTimeout(o, ms)); return await una(!k ? u : /=s2048/.test(u) ? u.replace("=s2048", "=s" + (1201 - k)) : /=[sw]\d/.test(u) ? u : u + (u.includes("?") ? "&" : "?") + "r=" + k); } catch (e) { if (k === 2) throw e; } } };
  const una = u => new Promise((o, n) => { const i = new Image(); i.crossOrigin = "anonymous"; i.referrerPolicy = "no-referrer"; i.onload = () => o(i); i.onerror = () => n(Error("immagine " + u)); i.src = u; });

  /* dati: {base, foto, maschera, taglio:[x,y,w] nel quadrato della foto, posto:[cx,cy,mx,my] in unità carta, nome, num} */
  window.LEGGENDA = async (tela, D) => {
    const g = ["webgl2", "webgl"].reduce((x, n) => x || tela.getContext(n, { alpha: !!D.trasp, antialias: true, powerPreference: "high-performance", preserveDrawingBuffer: !!D.fermo }), null);
    const w2 = window.WebGL2RenderingContext && g instanceof WebGL2RenderingContext;
    if (!g) throw Error("webgl");
    const pr = f => {
      const p = g.createProgram();
      for (const [k, s] of [[g.VERTEX_SHADER, VS], [g.FRAGMENT_SHADER, TESTA + f]]) { const h = g.createShader(k); g.shaderSource(h, s); g.compileShader(h); if (!g.getShaderParameter(h, g.COMPILE_STATUS)) throw Error(g.getShaderInfoLog(h)); g.attachShader(p, h); }
      g.bindAttribLocation(p, 0, "p"); g.linkProgram(p);
      const U = {}; for (let i = 0, n = g.getProgramParameter(p, g.ACTIVE_UNIFORMS); i < n; i++) { const a = g.getActiveUniform(p, i); U[a.name] = [g.getUniformLocation(p, a.name), a.type]; }
      return { p, U };
    };
    const Q = { mare: pr(MARE(MONDI[D.f] || MONDI.olly)), oro7: pr(DAVANTI(MONDI[D.f] || MONDI.olly)), orlo: pr(ORLO), pelle: pr(PELLE), uomo: pr(UOMO), ombra: pr(OMBRA), goccia: pr(GOCCIA), nome: pr(NOME), otto: pr(OTTO), num: pr(NUM), dietro: pr(DIETRO), lampo: pr(LAMPO), fondo: pr(FONDO), alone: pr(ALONE) };
    const tex = (i, mip, pm) => { const t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, pm ? 1 : 0); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, i); for (const [a, b] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, a, b); if (w2 && mip) { g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); } return t; };
    const [li, co, lu, ot, nu, fo, ma, lo] = await Promise.all([...["liquido", "cornice", "luce", "otto", "num"].map(n => D.base + n + ".webp" + (D.v ? "?" + D.v : "")), D.foto, D.maschera, D.logo].map(u => carica(u)));
    /* la stessa foto, quattro volte più grande, dove il canale ce l'ha solo tagliata (la copertina): si posa sopra all'altra */
    const piu = D.piu && (await carica(D.piu.foto).catch(() => 0));
    let fot = fo; if (piu) { const n = 2048, c = document.createElement("canvas"); c.width = c.height = n; const x = c.getContext("2d"); x.imageSmoothingQuality = "high"; const h = Math.round(n * D.piu.h), k = document.createElement("canvas"); k.width = n; k.height = h; const y = k.getContext("2d"); y.imageSmoothingQuality = "high"; y.drawImage(piu, 0, 0, n, h); y.globalCompositeOperation = "destination-in"; const s = y.createLinearGradient(0, h - 90, 0, h); s.addColorStop(0, "#000"); s.addColorStop(1, "#0000"); y.fillStyle = s; y.fillRect(0, 0, n, h); x.drawImage(fo, 0, 0, n, n); x.drawImage(k, 0, 0); fot = c; }
    await document.fonts.load("850 100px Archivo", D.nome).catch(() => 0);
    const X = { li: tex(li, 1), co: tex(co, 1), lu: tex(lu), ot: tex(ot, 1, 1), nu: tex(nu, 1, 1), fo: tex(fot, 1), ma: tex(ma, 1), lo: tex(lo) };
    { /* la sagoma sfocata, una volta sola: serve al liquido che gli sta attorno e alla luce sui bordi */
      const n = 176, c = document.createElement("canvas"); c.width = c.height = n; const x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(ma, 0, 0, n, n); const d = x.getImageData(0, 0, n, n);
      const sfoca = (o, s) => { const r = Math.ceil(s * 2.6), w = Array.from({ length: 2 * r + 1 }, (_, i) => Math.exp(-((i - r) ** 2) / (2 * s * s))), t = w.reduce((a, b) => a + b); for (const [dx, dy] of [[1, 0], [0, 1]]) { const q = new Float32Array(n * n); for (let y = 0; y < n; y++) for (let i = 0; i < n; i++) { let v = 0; for (let k = -r; k <= r; k++) { const a = i + k * dx, b = y + k * dy; if (a >= 0 && b >= 0 && a < n && b < n) v += o[b * n + a] * w[k + r]; else v += (b >= n ? o[(n - 1) * n + Math.min(n - 1, Math.max(0, a))] : 0) * w[k + r]; } q[y * n + i] = v / t; } o = q; } return o; };
      const a = Float32Array.from({ length: n * n }, (_, i) => d.data[i * 4 + 3]), s1 = sfoca(a, 2.4), s2 = sfoca(a, 6.5); for (let i = 0; i < n * n; i++) { d.data[i * 4] = s1[i]; d.data[i * 4 + 1] = s2[i]; d.data[i * 4 + 3] = 255; } x.putImageData(d, 0, 0); X.sf = tex(c); }
    { /* nome e riga in fondo: rosso = scritta, verde = ombra, blu = parti più quiete */
      const c = document.createElement("canvas"), W = (c.width = 1200), H = (c.height = 560), x = c.getContext("2d"); x.fillStyle = "#000"; x.fillRect(0, 0, W, H);
      const scr = (o, dy, riga) => { x.textAlign = "center"; x.textBaseline = "alphabetic"; let z = 218; const N = D.nome.toUpperCase(); x.font = `850 ${z}px Archivo`; try { x.letterSpacing = "-4px"; } catch (e) {} const w = x.measureText(N).width; if (w > 1070) { z *= 1070 / w; x.font = `850 ${z}px Archivo`; } x.fillStyle = o; x.fillText(N, W / 2, 186 + dy);
        try { x.letterSpacing = "9px"; } catch (e) {} x.font = "800 46px Archivo"; x.fillText(riga, W / 2 + 4, 498 + dy);
        try { x.letterSpacing = "1px"; } catch (e) {} x.font = "650 40px Archivo"; x.textAlign = "left"; x.fillText(D.num, 96, 498 + dy); };
      const fai = riga => { x.globalCompositeOperation = "source-over"; x.fillStyle = "#000"; x.fillRect(0, 0, W, H); x.globalCompositeOperation = "lighter"; x.shadowColor = "#0f0"; x.shadowBlur = 16; x.shadowOffsetY = 6; scr("#0f0", 0, riga); scr("#0f0", 0, riga); x.shadowColor = "transparent"; scr("#f00", 0, riga); return tex(c, 1); };
      X.no = fai("LEGGENDARIA"); X.np = fai("PLATINUM" + (D.anno ? " " + D.anno : "")); }
    const b = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
    g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
    let com = {};
    const dis = (n, u) => {
      const q = Q[n]; g.useProgram(q.p); let k = 0; u = { ...com, al: 1, lu: 1, ...u };
      for (const a in q.U) { const [l, t] = q.U[a], v = u[a]; if (v === undefined) continue; if (t === g.SAMPLER_2D) { g.activeTexture(g.TEXTURE0 + k); g.bindTexture(g.TEXTURE_2D, v); g.uniform1i(l, k++); } else if (t === g.FLOAT) g.uniform1f(l, v); else if (t === g.FLOAT_VEC2) g.uniform2fv(l, v); else if (t === g.FLOAT_VEC3) g.uniform3fv(l, v); else if (t === g.FLOAT_VEC4) g.uniform4fv(l, v); else g.uniformMatrix4fv(l, false, v); }
      g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
    };
    /* le sette gocce, una per segreto, più qualche schizzo vicino alla camera */
    const G7 = [[-0.76, 1.12, -0.75, 0.085], [0.78, 1.2, -0.5, 0.055], [0.8, 0.72, 0.16, 0.075], [-0.86, 0.35, -0.3, 0.05], [0.62, 1.34, -0.95, 0.04], [-0.6, 1.36, 0.1, 0.034], [0.88, 0.2, -0.6, 0.05]];
    const SP = [[-0.75, 0.55, 0.75, 0.05], [0.7, -0.35, 0.95, 0.06], [-0.5, -0.5, 1.15, 0.035], [0.9, 0.95, 0.6, 0.04]];
    /* S = stato: {t, rx, ry, ex, ey, cz, fov, lx, ly, gi, ph, uomo, buio, su, corn, nome, lampo, goc:[...], est} */
    const disegna = S => {
      const w = tela.width, h = tela.height, a = w / h; g.viewport(0, 0, w, h);
      const fy = 1 / Math.tan(S.fov / 2), n = 0.05, f = 30, Pj = new Float32Array([fy / a, 0, 0, 0, 0, fy, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, (2 * f * n) / (n - f), 0]);
      /* camera che guarda (lx,ly,lz) */
      const E = [S.ex, S.ey, S.cz * (1 - 0.014 * S.bt)], L = [S.lx, S.ly, S.lz]; let z = E.map((v, i) => v - L[i]), m = Math.hypot(...z); z = z.map(v => v / m); let x = [z[2], 0, -z[0]]; m = Math.hypot(...x); x = x.map(v => v / m); const ro = S.ro || 0, y0 = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]], cr = Math.cos(ro), sr = Math.sin(ro), x1 = x.map((v, i) => v * cr + y0[i] * sr), y = y0.map((v, i) => v * cr - x[i] * sr); x = x1;
      const dot = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
      const V = new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, E), -dot(y, E), -dot(z, E), 1]);
      const cy = Math.cos(S.ry), sy = Math.sin(S.ry), cx = Math.cos(S.rx), sx = Math.sin(S.rx);
      /* R = Rx * Ry */
      const R = [cy, sx * sy, -cx * sy, 0, 0, cx, sx, 0, sy, -sx * cy, cx * cy, 0, 0, 0, 0, 1];
      const PV = per(Pj, V), M = per(PV, new Float32Array(R)), C = [dot([R[0], R[1], R[2]], E), dot([R[4], R[5], R[6]], E), dot([R[8], R[9], R[10]], E)];
      const I = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
      com = { pia: 0, nt: S.nt || 0, pla: S.pla || 0, bt: S.bt * (1 - 0.45 * (S.pla || 0)), bf: S.bf, c1: D.colori[0], c2: D.colori[1], c3: D.colori[2], M, C, T: S.t, ga: S.ga, ph: S.ph, luce: X.lu };
      S.parte ? (g.clearColor(0, 0, 0, 0), g.clear(g.COLOR_BUFFER_BIT)) : dis("fondo", { M: I, c: [0, 0, 0], s: [1, 1], lu: S.alone });
      const cor = (s, l) => S.corn > 0.003 && dis("pelle", { t: X.co, cor: 1, sq: Math.max(1.3, (1.5 * 374 * Math.max(0.3, Math.abs(C[2]))) / ((h * fy) / 2) / Math.max(0.35, Math.abs(cy))), su: 0, c: [0, 0.053, 0], s: [1.0695 * s, 1.583], al: S.corn, lu: l || 1 });
      if (S.corn > 0.003 && !S.parte) dis("alone", { c: [0, 0, -0.01], s: [2.3, 2.8], al: S.corn * S.alone });
      if (C[2] < 0) { /* il dorso */
        const C2 = C; com.C = [C2[0], C2[1], -C2[2]]; com.ga = 1;
        dis("mare", { c: [0, 0, 0], s: [1, 1.5], gi: S.gi, ve: 0.4, sp: 0, sm: 1.25, lu: 0.75 }); dis("dietro", { t: X.lo, c: [0, 0, 0], s: [1, 1.5] }); cor(-1); if (S.lampo > 0.003) dis("lampo", { c: [0, 0, 0], s: [4, 4], al: S.lampo }); return; }
      const v = S.mondo;
      S.parte !== "davanti" && dis("mare", { c: [0, 0.15, -1.75], s: [9, 9], gi: S.gi, ve: 0, sp: 0, sm: 0.72, lu: v * (1 - 0.86 * S.not), pz: S.pz, en: S.en, ur: S.ur });
      const K = [];
      if (S.pz < 0.98) K.push([-1.15, () => dis("mare", { c: [0, 0.2, -1.15], s: [6, 6], gi: S.gi * 1.35 + 2.1, ve: 1.3, sp: 1, sm: 0.8, lu: v * 1.1, al: 1 - S.pz })]);
      if (S.est > 0.01) K.push([-0.72, () => dis("mare", { c: [0, 0.2, -0.72], s: [6, 6], gi: S.gi * 1.7 + 4, ve: 2.6, sp: 1, sm: 0.72, lu: v * 1.15, al: S.est })]);
      if (S.uomo > 0.003) {
        const [px, py, mx, my] = D.posto;
        K.push([-0.405, () => dis("orlo", { b: X.sf, su: S.su, c: [px, py, -0.405], s: [mx * 1.0, my * 1.0], al: S.uomo * (1 - S.not), lu: 1 })]);
        K.push([-0.46, () => dis("ombra", { c: [px, py - 0.1, -0.46], s: [mx * 1.5, my * 1.35], al: 0.55 * S.uomo })]);
        K.push([-0.34, () => dis("uomo", { px: 4.6, ni: 1.23 / D.posto[2], f: X.fo, m: X.ma, b: X.sf, fas: S.fas, en: S.not, sv: S.sv || 0, sal: S.sal, fr: D.taglio, c: [px, py, -0.34], s: [mx, my], pie: [-0.45 + 0.9 * S.su, -1 + 0.9 * S.su], bu: S.buio, rm: 1.2 / mx, na: S.uomo, lu: 1 })]);
      }
      if (S.fg > 0.01) { const zf = D.f === "macello" ? -0.32 : 0.30; K.push([zf, () => dis("oro7", { ga: 0, c: [0, 0.2, zf], s: [2.6, 2.6], en: S.en, ur: S.ur, ve: 0.3, ym: D.f === "ultimo" ? 0.12 : D.f === "olly" ? -0.1 : 9, al: S.fg })]); }
      if (S.su < 0.98 && !(S.giu > 0.98)) K.push([0.03, () => dis("pelle", { t: X.li, cor: 0, su: -S.su - (S.giu || 0), c: [0, 0.053, 0.03], s: [1.0695 * (1 + 1.1 * (S.ap || 0)), 1.583], lu: 1 })]);
      if (S.via) K.push([-0.001, () => mondoPiatto(S, w, h, fy, M, C)]);
      K.push([0.0, () => cor(1)]);
      /* L'OGGETTO CHE ESCE (Luca, 1 gen 2027: "prendiamo spunto?", da una carta dove la sfera buca la cornice e fa lei la luce): quando il viaggio si chiude, una cosa dell'artista salta fuori dal bordo verso chi guarda e illumina la carta */
      if (S.ogg && via && via.ogg) { const G = via.ogg, t = S.ogg, e = ss(0, 0.34, t), v = ss(0.62, 1, t), Z = C[2] - 0.35, z = mix(mix(-0.1, 0.42, e), Z, v * v), x = mix(mix(0.1, G.x || 0.5, e), 1.1, v * v * 0.6), y = mix(mix(-0.1, G.y || -0.62, e), -1.0, v * v * 0.6) + 0.03 * Math.sin(S.t * 3), W = (G.w * mix(0.25, 1, e)) / 2, a = ss(0, 0.1, t) * (1 - ss(0.86, 1, t)), fuori = { ve: via.veste, ma: 99, mo: [0, 0], fi: [0, 0, 0, 0] }, an = (G.an || 0) + (G.gi || 0.5) * (t - 0.45);
        K.push([z - 0.03, () => dis("vraggiera", { ...fuori, ve: [0, 0, 1, 0], c: [x, y, z - 0.03], s: [W * 3.4, W * 3.4], n1: G.lu || [1, 0.78, 0.36], an: S.t * 0.25, al: a * (0.75 + 0.25 * Math.sin(S.t * 9)) })]);
        K.push([z, () => { if (G.sh) dis(G.sh, { ...fuori, c: [x, y, z], s: [W, W * (G.as || 1)], an, al: a }); else { const H = W * via.A[G.t], r = Math.hypot(W, H); dis("vgiro", { ...fuori, t: via.X[G.t], c: [x, y, z], s: [r, r], pd: [r / W, r / H], an, ne: [0, 0, 0, 0], al: a }); } }]);
        for (let i = 0; i < 7; i++) { const b = i * 2.4 + 0.5, d = W * (1.2 + 2.2 * ss(0.05, 0.9, t) * (0.6 + 0.4 * Math.sin(i * 5))), zz = z + 0.02 + 0.05 * i * e; K.push([zz, () => dis("goccia", { c: [x + d * Math.cos(b), y + d * Math.sin(b), zz], s: [0.05 + 0.012 * (i % 3), 0.05 + 0.012 * (i % 3)], ve: i * 0.2 + S.t * 0.3, pu: 0, al: a, lu: 1.3 })]); } }
      G7.forEach((q, i) => { const o = S.goc && S.goc(i), t = S.t, p = o || [q[0] + 0.02 * Math.sin(t * 0.7 + i * 2), q[1] + 0.03 * Math.sin(t * 0.9 + i), q[2], q[3], 1]; if (p[4] > 0.003) K.push([p[2], () => dis("goccia", { c: [p[0], p[1], p[2]], s: [p[3] * 1.35, p[3] * 1.35], ve: i * 0.143 + 0.05, pu: p[5] || 0, al: p[4], lu: p[6] || 1 })]); });
      if (S.sch > 0.003) SP.forEach((q, i) => K.push([q[2], () => dis("goccia", { ga: 0, c: [q[0], q[1] + 0.05 * Math.sin(S.t + i), q[2]], s: [q[3] * 1.35, q[3] * 1.35], ve: i * 0.23, pu: 0, al: S.sch })]));
      if (S.gem) K.push([S.gem[2], () => dis("goccia", { c: S.gem.slice(0, 3), s: [S.gem[3] * 1.35, S.gem[3] * 1.35], ve: 0.1 + S.t * 0.2, pu: 1, al: S.gem[4], lu: 1.5 })]);
      if (S.nome > 0.003) K.push([0.17, () => dis("nome", { t: X.no, t2: X.np, c: [0, -0.985, 0.17], s: [0.90, 0.42], al: S.nome, fo: S.fo })]);
      if (S.nome > 0.003 && S.otto > 0.01) K.push([0.19, () => dis("otto", { t: X.ot, co: S.otto, c: [0, -0.985, 0.19], s: [0.86, 0.2494], al: S.nome })]);
      if (S.nome > 0.003 && S.otto > 7.2) { const e = Math.min(1, (S.otto - 7.2) / 0.8), z = 1 + 1.3 * (1 - e) ** 3; K.push([0.2, () => dis("num", { t: X.nu, c: [0, -0.985, 0.2], s: [0.258 * z, 0.2494 * z], al: S.nome * e })]); }
      K.sort((a, b) => a[0] - b[0]).forEach(k => k[0] < C[2] - 0.06 && (!S.parte || (S.parte === "dietro") === k[0] < -0.4) && k[1]());
      if (S.lampo > 0.003) dis("lampo", { M: PV, c: [0, 0.15, 0.3], s: [6, 6], al: S.lampo });
    };
    const SAL = D.f === "macello" ? -0.80 : -0.56;
    const FOV = 0.62, CZ0 = 5.9;
    let CZ = CZ0;
    /* il battito: due colpi vicini e una pausa, come un cuore calmo; l'onda parte dalla goccia e corre lungo i lati d'oro */
    const BATTE = 2.6,
      batte = t => { const x = (((t % BATTE) + BATTE) % BATTE), c = (a, l) => (x < a ? 0 : ss(0, 0.14, x - a) * Math.exp(-(x - a - 0.14 > 0 ? x - a - 0.14 : 0) / l)); return { bt: D.quieto ? 0.25 : Math.min(1, 0.6 * c(0, 0.16) + c(0.36, 0.5)), bf: D.quieto ? -9 : x < 0.36 ? x * 1.1 : (x - 0.36) * 0.95 }; };
    const base = t => ({ ...batte(t), t, rx: 0, ry: 0, ex: 0, ey: 0, cz: CZ, fov: FOV, lx: 0, ly: 0.04, lz: 0, gi: t * 0.35, ph: 0.02 * Math.sin(t * 0.5), uomo: 1, buio: 0, su: 0, corn: 1, nome: 1, otto: 8, lampo: 0, ga: 1, est: 0, pz: 1, en: 0, ur: 0, not: 0, fg: 0, fas: -9, sal: SAL, sch: 0, mondo: 1, alone: 1, fo: 0 });
    /* L'ARRIVO: sei dentro al turbine, le sette gocce girano e si fondono, lampo, la camera esce dalla cornice e scopri che era una carta; un giro su sé stessa e si ferma */
    const ARRIVO = 7.2;
    const arrivo = (q, S) => {
      const fuori = ss(3.0, 4.9, q), gi = ss(4.15, 6.3, q);
      S.gi = S.t * 0.35 + 9 * Math.pow(Math.min(q, 3.1) / 3.1, 2.2) + 2.2 * ss(3, 5.5, q); S.mondo = 0.10 + 0.25 * ss(0.2, 2.6, q) + 0.65 * ss(2.7, 3.1, q); S.alone = fuori;
      S.cz = mix(1.75, CZ, fuori * fuori * (3 - 2 * fuori) * 0.35 + fuori * 0.65); S.fov = mix(1.15, FOV, fuori); S.ro = mix(-0.5, 0, ss(0, 3.4, q)); S.lz = mix(-0.6, 0, fuori); S.ly = mix(0.15, 0.04, fuori); S.ey = mix(0.15, 0, fuori); S.est = 1 - fuori;
      const e = 1 - Math.pow(1 - gi, 2.6); S.ry = Math.PI * 2 * e * (q > 4.15 ? 1 : 0); S.rx = 0.16 * Math.sin(Math.PI * gi);
      S.ga = ss(3.0, 3.3, q); S.uomo = ss(3.6, 3.9, q); S.pz = ss(2.9, 3.4, q); S.buio = 1 - ss(5.0, 6.0, q); S.su = 1 - ss(2.85, 3.9, q); S.corn = ss(2.9, 3.2, q); S.nome = ss(5.5, 6.1, q); S.otto = 8 * Math.min(1, Math.max(0, (q - 5.9) / 1.15)); S.fo = -1.1 * (1 - ss(5.5, 7.1, q)); S.sch = 0.9 * (1 - fuori);
      S.lampo = 1.25 * Math.max(0, ss(2.62, 2.86, q) - ss(2.88, 3.7, q)) + 0.35 * Math.max(0, ss(5.7, 5.85, q) - ss(5.85, 6.5, q));
      S.goc = i => { if (q > 2.95) { const k = ss(3.0, 4.4, q), a = G7[i]; return [a[0] * k, 0.15 + (a[1] - 0.15) * k, mix(-0.55, a[2], k), a[3], k]; } const n = ss(0.1 + i * 0.16, 0.75 + i * 0.16, q), k = Math.pow(ss(0.9, 2.75, q), 1.3), r = mix(mix(2.2, 0.95, n), 0.02, k), an = i * 0.8976 + q * 1.1 + 7.5 * k; return [r * Math.cos(an) * 0.72, 0.15 + r * Math.sin(an) * 0.95, mix(-0.2, -0.5, k), 0.085 * (1 - 0.3 * k), n, 0, 1.2 + k]; };
      const gm = ss(2.2, 2.8, q) * (1 - ss(2.86, 3.0, q)); const go0 = S.goc; S.goc = i => { const o = go0(i); if (q < 2.95) o[4] *= 1 - gm; return o; }; if (gm > 0.003) S.gem = [0, 0.15, -0.4, 0.12 + 0.5 * ss(2.2, 2.85, q), gm];
    };
    /* ENTRARE: la camera passa la cornice, gira attorno all'artista in mezzo al turbine e torna fuori */
    const DENTRO = 8.4;
    /* colpo secco che si spegne: serve all'urlo, ai flash, alle corde pizzicate */
    const colpi = (q, L, d) => L.reduce((a, t) => a + (q < t ? 0 : Math.exp(-(q - t) / d) * ss(0, 0.05, q - t)), 0);
    const integ = (q, L, d) => L.reduce((a, t) => a + (q < t ? 0 : 1 - Math.exp(-(q - t) / d)), 0);
    /* k = quanto sei dentro, o = a che punto del giro (0..1), a = quanto sei di lato (-1..1) */
    const VIE = {
      olly: (q, S, k, o, a) => { const L = [1.7, 3.0, 4.3], c = colpi(q, L, 0.42); S.ur = 1.5 * integ(q, L, 0.7); S.cz = mix(CZ, 1.62 - 0.22 * o, k) - 0.17 * c * k; S.ex = a * 0.35 + 0.035 * c * Math.sin(q * 61); S.ey = 0.1 * k + 0.03 * c * Math.sin(q * 73); S.ro = 0.05 * a + 0.02 * c * Math.sin(q * 47); S.fg = k * Math.min(1, c * 0.9); S.goc = i => { const g = G7[i], r = 1 + 0.55 * k * (0.4 + c * 0.7 + 0.25 * o); return [g[0] * r, 0.4 + (g[1] - 0.4) * r, g[2] + 0.75 * c * k, g[3] * (1 + 0.3 * k), 1]; }; },
      "22simba": (q, S, k, o, a) => { const su = Math.sin(Math.PI * ss(1.4, 6.4, q)); S.ur = 0.3 * Math.sin(Math.PI * ss(0.3, 2.8, q)) - 0.62 * Math.sin(Math.PI * ss(1.8, 7.6, q)); S.cz = mix(CZ, 1.75, k); S.ey = mix(0, -0.75 + 1.75 * su, k); S.ly = mix(0.04, 0.33 + 0.1 * su, k); S.ex = 0.45 * a; S.ro = 0.10 * a; S.goc = i => { const g = G7[i], y = ((i * 0.41 + q * 0.42) % 3.6) - 1.5; return [mix(g[0], g[0] * 1.1 + 0.1 * Math.sin(q + i), k), mix(g[1], y, k), mix(g[2], i % 2 ? 0.42 : -0.6, k), g[3] * mix(1, 1.35, k), 1]; }; },
      macello: (q, S, k, o, a) => { const n = ss(1.3, 2.3, q) * (1 - ss(5.7, 6.7, q)); S.not = n; S.cz = mix(CZ, 1.86 - 0.22 * o, k); S.ly = mix(0.04, 0.13, k); S.ey = mix(0, 0.13, k); S.ex = a * 0.16; S.nt = n; S.fg = n; S.fas = mix(mix(1.1, 0.09, ss(1.5, 2.9, q)), -0.6, ss(5.0, 6.3, q)); S.goc = i => { const g = G7[i]; return [g[0], g[1], g[2], g[3], 1 - n]; }; },
      "18k": (q, S, k, o, a) => { S.en = ss(1.2, 3.9, q) * (1 - ss(5.8, 7.6, q)); S.cz = mix(CZ, 1.7, k); S.ey = mix(0, 0.85 * (1 - ss(1.2, 4.2, q)) + 0.05, k); S.ly = mix(0.04, 0.66 - 0.31 * ss(1.4, 4.2, q), k); S.ex = 0.55 * a; S.ro = -0.07 * a; S.goc = i => { const g = G7[i], y = 1.9 - ((i * 0.53 + q * 0.95) % 3.7); return [mix(g[0], (i % 2 ? 1 : -1) * (0.62 + 0.09 * i % 0.4), k), mix(g[1], y, k), mix(g[2], i % 3 ? 0.35 : -0.55, k), g[3] * mix(1, 1.15, k), 1, k > 0.5 ? 1 : 0]; }; },
      ultimo: (q, S, k, o, a) => { S.nt = ss(0.7, 2.2, q) * (1 - ss(6.0, 7.4, q)); S.ur = 2.4 * ss(0.8, 7.2, q); S.cz = mix(CZ, 1.95, k); S.ex = a * 1.05; S.lx = a * 0.12; S.ey = mix(0, 0.12 + 0.3 * Math.cos(o * 6.28), k); S.ro = -0.16 * a; S.fg = k; S.goc = i => { const g = G7[i], an = i * 0.8976 + q * (0.55 + 0.07 * i), r = 0.95 + 0.10 * (i % 3); return [mix(g[0], r * Math.cos(an), k), mix(g[1], 0.12 + 0.26 * Math.cos(an) + 0.12 * (i % 3) - 0.62 * ss(0, 0.7, Math.sin(an)), k), mix(g[2], -0.34 + 0.95 * Math.sin(an), k), g[3] * mix(1, [1.9, 0.8, 1.4, 1, 0.7, 2.3, 1.1][i], k), 1]; }; },
      anna: (q, S, k, o, a) => { const c = colpi(q, [1.9, 2.35, 3.7, 4.9, 5.2], 0.13); S.en = k; S.cz = mix(CZ, 1.62, k); S.ex = a * 0.62; S.lx = a * 0.2; S.ey = mix(0, 0.22 - 0.12 * o, k); S.ro = 0.11 * a; S.lampo = 0.42 * c * k; S.goc = i => { const g = G7[i]; return [mix(g[0], g[0] * 1.15, k), mix(g[1], g[1] * 0.95 + 0.05 * Math.sin(q * 1.3 + i), k), mix(g[2], g[2] * 0.7, k), g[3] * (1 + 0.8 * c * k), 1, 0, 1 + 1.6 * c]; }; },
      juli: (q, S, k, o, a) => { const L = [1.6, 2.5, 3.1, 4.4, 5.0]; S.nt = ss(0.7, 2.0, q) * (1 - ss(6.0, 7.4, q)); S.ur = Math.min(1.4, colpi(q, L, 0.45)); { const z = Math.sin(Math.PI * ss(1.6, 6.2, q)), f = 1.08 - 0.62 * z; S.fov = mix(FOV, f, k); S.cz = mix(CZ, 1.62 * Math.tan(0.54) / Math.tan(f / 2) - 0.1, k); } S.ex = a * 0.9; S.lx = a * 0.05; S.ey = mix(0, -0.25 + 0.6 * o, k); S.ro = mix(0, -0.42 + 0.5 * o, k); S.fg = 0.0; S.goc = i => { const g = G7[i], c = S.ur; return [g[0] * mix(1, 1.05, k), mix(g[1], g[1] * 0.9 + 0.06 * c * Math.sin(q * 38 + i * 2), k), mix(g[2], g[2] * 1.2, k), g[3], 1]; }; }
    };
    const dentro = (q, S) => {
      const k = ss(0, 1.6, q) * (1 - ss(6.5, 8.2, q)), o = ss(1.0, 7.0, q), a = Math.sin((o - 0.5) * Math.PI) * ss(0.6, 1.8, q) * (1 - ss(6.2, 7.8, q));
      S.fov = mix(FOV, 1.08, k); S.ly = mix(0.04, 0.35, k); S.lz = mix(0, -0.45, k); S.rx *= 1 - k; S.ry *= 1 - k; S.en = k; S.est = 0; const w = ss(0.5, 1.5, q) * (1 - ss(6.7, 7.7, q)); S.ap = w; S.corn = 1 - w; S.ga = 1 - w; S.bt *= 1 - 0.9 * k; S.nome = 1 - ss(0.15, 0.8, q) * (1 - ss(7.3, 8.0, q)); S.mondo = 1 + 0.12 * k; S.fo = 0.8 * ss(7.4, 8.4, q); S.gi += 3 * ss(0.4, 7.2, q);
      (VIE[D.f] || VIE.olly)(q, S, k, o, a);
    };
    /* PLATINUM: la vernice cambia materia, dalla goccia in giù, mentre la carta fa un giro */
    const PLATINO = 6;
    const platino = (q, S) => {
      const a = ss(0, 1.3, q), e = 1 - Math.pow(1 - ss(1.5, 4.6, q), 2.2);
      S.goc = i => { const g0 = G7[i], k = Math.pow(ss(0.1 + i * 0.09, 1.5 + i * 0.04, q), 1.4), t = ss(3.4, 5.2, q), n = k * (1 - t), an = i * 0.8976 + q * 2.4, r = 0.55 * (1 - ss(0.9, 1.6, q)); return [mix(g0[0], r * Math.cos(an), n), mix(g0[1], 1.45 + r * Math.sin(an) * 0.6, n), mix(g0[2], 0.35, n), g0[3], q > 1.62 && q < 3.4 ? 0 : 1]; };
      S.rx = -0.14 * a * (1 - ss(1.3, 2.6, q)) + 0.1 * Math.sin(Math.PI * ss(1.5, 4.6, q)); S.ry = Math.PI * 2 * e; S.cz = CZ - 0.5 * a * (1 - ss(3.6, 5.2, q)); S.pla = ss(1.5, 3.9, q) * 0.999 + (q > 3.95 ? 0.001 : 0);
      S.lampo = 0.5 * Math.max(0, ss(1.45, 1.62, q) - ss(1.62, 2.4, q)) + 0.3 * Math.max(0, ss(4.0, 4.2, q) - ss(4.2, 5.0, q)); S.gi += 5 * e; S.fo = -1.1 * (1 - ss(4.2, 5.8, q)); S.mondo = 1 + 0.4 * Math.sin(Math.PI * ss(1.5, 4.6, q));
    };
    /* IL VIAGGIO (viaggi.js): quinte piatte dentro alla finestra della carta. Le misure stanno attaccate alla cornice, così entrando e uscendo non si muove niente di un pelo */
    let via = null;
    const FERMA = 1.443, LARGA = 1.41 / 1.88;
    const viaggio = async () => { const G = window.DRPVIA, v = G && G.VIAGGI[D.f]; if (!v) return false; for (const n in G.SHADER) Q[n] = Q[n] || pr(G.SHADER[n]); const T = {}, A = {}; await Promise.all([...v.quinte.map(n => [n, v.luogo + n]), ...v.nuvole.map(n => [n, n])].map(async ([n, f]) => { const i = await carica(D.via(f + ".webp")); A[n] = i.naturalHeight / i.naturalWidth; T[n] = tex(i, 1, 1); })); let vid = null; if (v.film) { /* un viaggio può essere un film dipinto: si scarica tutto prima, così non si ferma a metà */ const r = await fetch(D.via(v.film.f)); if (!r.ok) throw Error(v.film.f); const mp4 = await r.arrayBuffer(); if (tela.chiusa) return false; vid = document.createElement("video"); vid.muted = vid.playsInline = true; vid.setAttribute("muted", ""); vid.setAttribute("playsinline", ""); vid.setAttribute("aria-hidden", "true"); vid.tabIndex = -1; vid.preload = "auto"; vid.className = "lgvd"; if (tela.parentNode) tela.parentNode.insertBefore(vid, tela); const apri = src => new Promise((ok, no) => { /* l'iPhone non apre il primo fotogramma finché non si prova a farlo partire o a spostarlo */ vid.onloadeddata = ok; vid.onloadedmetadata = () => { vid.currentTime = 0.02; setTimeout(ok, 2500); }; vid.onerror = no; vid.src = src; vid.load(); const a = vid.play(); if (a) a.then(() => vid.pause(), () => 0); setTimeout(no, 15000); }); const b = URL.createObjectURL(new Blob([mp4], { type: "video/mp4" })); tela.film = { vid, b }; await apri(b).catch(() => apri(D.via(v.film.f))); T.film = tex(vid, 0, 1); let guai = 0; vid.onerror = () => { if (guai++ < 3) apri(D.via(v.film.f)).catch(() => 0); }; } via = { ...v, X: T, A, vid, veste: G.VESTE[D.f] || [0, 0, 1, 0],
      /* il cielo di ogni viaggio è lo sfondo della sua carta: la lacca bianca col disegno d'oro. Di notte si abbassa la luce, il disegno resta */
      cielo: (u, dis) => { const k = [u.k1, u.k2].map(c => c[0] * 0.3 + c[1] * 0.56 + c[2] * 0.14), L = Math.min(1, Math.max(0, ((k[0] + k[1]) / 2 - 0.1) / 0.5)); dis("mare", { c: [0, 0.15, -1.75], s: [9, 9], gi: 0, ve: 0, sp: 0, sm: 0.72, pz: 1, en: 0.15, ur: 0, nt: 0, lu: 0.16 + 0.84 * L * L * (3 - 2 * L) }); } }; return true; };
    /* il film va a tempo con la scena. Se il telefono non lo fa partire (risparmio energetico) si va avanti a mano, fotogramma per fotogramma */
    let vt = -1, vk = 0; const proietta = q => { const v = via.vid, F = via.film, t = Math.max(0.02, Math.min(F.dura - 0.06, q - F.da)); if (q < F.da || q > F.da + F.dura - 0.1) { if (!v.paused) v.pause(); if (Math.abs(v.currentTime - t) > 0.1 && !v.seeking) v.currentTime = t; } else if (v.paused) { if (!vk) { vk = 1; if (Math.abs(v.currentTime - t) > 0.1) v.currentTime = t; v.play().then(() => (vk = 0), () => (vk = 2)); } else if (vk === 2 && !v.seeking && Math.abs(v.currentTime - t) > 0.07) v.currentTime = t; } else if (Math.abs(v.currentTime - t) > 0.35 && !v.seeking) v.currentTime = t; if (v.readyState > 1 && !v.seeking && Math.abs(v.currentTime - vt) > 0.02) { vt = v.currentTime; g.bindTexture(g.TEXTURE_2D, via.X.film); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, 1); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, v); } };
    const mondoPiatto = (S, w, h, fy, M3, C3) => {
      const o = S.via, pz = (fy * h) / 2 / S.cz, K = pz / LARGA, cy = h / 2 - S.ly * pz, sx = 0.95 * pz, sy = 1.453 * pz, x0 = Math.max(0, Math.round(w / 2 - sx)), y0 = Math.max(0, Math.round(cy - sy)); const tieni = com;
      g.enable(g.SCISSOR_TEST); g.scissor(x0, y0, Math.min(w, Math.round(w / 2 + sx)) - x0, Math.min(h, Math.round(cy + sy)) - y0);
      com = { ...tieni, C: [0, 0, 9], ga: 0, M: new Float32Array([(2 * K) / w, 0, 0, 0, 0, (2 * K) / h, 0, 0, 0, 0, 0, 0, 0, (2 * cy) / h - 1, 0, 1]), ma: o.ma, pia: 1, mo: via.sole, fi: [w / 2, cy, 1 / K, 0] };
      const [px, py, mx, my] = D.posto, q = (LARGA * S.cz) / (S.cz + 0.34);
      if (via.vid) proietta(o.q); via.disegna(o.q, { dis: (n, u) => n === "vcielo" && via.cielo ? via.cielo(u, dis) : dis(n, { ve: via.veste, ...u }), X: via.X, asp: n => via.A[n], dx: o.dx, W: 1.41, H: 2.17, lui: (x, y, z, al = 1) => dis("uomo", { px: 4.6, ni: 1.23 / mx, f: X.fo, m: X.ma, b: X.sf, fas: -9, en: 0, sv: 0, sal: -9, fr: D.taglio, c: [x + px * q * z, y + py * q * z, 0], s: [mx * q * z, my * q * z], pie: [-5, -6], bu: 0, rm: 1.2 / mx, na: o.lui, al, lu: 1 }) });
      g.disable(g.SCISSOR_TEST); com = tieni;
    };
    const dentro2 = (q, S) => {
      const E = via.DUR, k = ss(0, 1.15, q) * (1 - ss(E - 1.8, E - 0.1, q)), fuo = ss(E - 1.75, E - 0.55, q), cz1 = (FERMA / Math.tan(FOV / 2)) / 1.04, gg = [S.rx, S.ry];
      S.cz = mix(CZ, Math.min(CZ, cz1), k); S.ly = mix(0.04, 0, k); S.rx *= Math.pow(1 - k, 2); S.ry *= Math.pow(1 - k, 2); S.bt *= 1 - 0.9 * k;
      const ma = q < 3 ? 2.0 * Math.pow(ss(0.12, 1.3, q), 1.5) : mix(2.0, -0.04, ss(E - 1.95, E - 0.75, q));
      if (tela.width / tela.height < 0.62) S.corn = 1 - ss(0.93, 1, k); S.via = { q, ma, dx: 0.10 * Math.max(-1, Math.min(1, gg[1])) * k, lui: ss(0, 0.25, q) * (1 - ss(E - 0.4, E - 0.05, q)) };
      S.giu = ss(0.05, 1.0, q) * (1 - fuo); S.nome = 1 - ss(0, 0.28, q) * (1 - ss(E - 0.85, E - 0.3, q)); S.fo = -1.1 * ss(E - 2, E - 1.9, q) * (1 - ss(E - 1.0, E - 0.05, q));
      const g7 = i => { const a = G7[i], t = S.t; return [a[0] + 0.02 * Math.sin(t * 0.7 + i * 2), a[1] + 0.03 * Math.sin(t * 0.9 + i), a[2], a[3], 1 - ss(0, 0.5, q) * (1 - ss(E - 0.8, E - 0.2, q))]; }; S.goc = g7; S.ogg = q > E - 2.0 && q < E ? (q - E + 2.0) / 2.0 : 0;
    };
    return { viaggio, get pronto() { return !!via; }, get chiude() { return via ? via.chiude : 6.5; }, get durata() { return via ? via.DUR : DENTRO; }, disegna, base, arrivo, dentro: (q, S) => (via ? dentro2 : dentro)(q, S), platino, lontano: v => (CZ = v), ARRIVO, DENTRO, PLATINO, g };
  };
})();
/* DRPLEGG: quello che vede l'app. D7 = i dati delle sette carte; le tre immagini di ognuna (dietro, sagoma, davanti) stanno in oro/leg/, la foto resta su YouTube come per tutte le altre carte */
(() => {
  const P = window.DRPLEGP, D7 = P.D7, CASA = "oro/leg/", rid = matchMedia("(prefers-reduced-motion: reduce)");
  const crea = (t, c) => { const e = document.createElement(t); if (c) e.className = c; return e; };
  let ap = null;
  /* NITIDEZZA (Luca, 31 dic 2026: "alza tantissimo la qualità della definizione"). Si parte dai pixel veri dello schermo e si scende solo se il telefono salta davvero dei passi, mai sotto 1,6. Prima ci si fermava a 2 e bastava il risparmio energetico, che porta tutto a 30 passi al secondo, per finire a 0,8. La carta ferma e la scena hanno ognuna la sua, e restano buone per la volta dopo */
  const NIT = { carta: 0, scena: 0 }, TOP = () => Math.min(devicePixelRatio || 1, 3), GIU = () => Math.min(devicePixelRatio || 1, 1.6);
  /* o = {platino, arrivo, trasforma, r rettangolo di partenza, prove, album(rett, bianca) la porta nel suo posto} */
  const apri = (a, o) => new Promise(fine => {
    if (ap) ap();
    const d = D7[a]; if (!d) return fine();
    const prima = document.activeElement, B = crea("div"), tela = crea("canvas"), ch = crea("button", "lgch");
    B.id = "leg"; B.setAttribute("role", "dialog"); B.setAttribute("aria-modal", "true"); B.setAttribute("aria-label", "Carta Leggendaria: " + a);
    ch.type = "button"; ch.textContent = "Chiudi"; const inv = crea("button", "lgin"); inv.type = "button"; B.append(tela, ch, inv);
    /* la carta appena nata non rifà la scena: va nell'album (Luca, 1 gen 2027: "un'animazione dove la carta viene aggiunta all'album, non fare la ripetizione"). "pl" = la Platinum, "bi" = la bianca, "" = si è aperta dall'album e si entra */
    let nuova = "", presto = 0; const mai = x => { nuova = o.album ? x : ""; inv.textContent = nuova ? "Metti nell'album" : "Entra"; }; mai(o.trasforma ? "pl" : o.arrivo ? "bi" : "");
    const posa = () => { const f = crea("div", "lgfe"); f.style.cssText = "visibility:hidden;transform:translate(-50%,-48.5%)"; f.innerHTML = P.mini(a, nuova === "pl"); B.append(f); const r = (f.querySelector(".lgm") || f).getBoundingClientRect(), bi = nuova === "bi"; f.remove(); o.album(r, bi); via("album"); };
    if (o.r) { const x = o.r.left + o.r.width / 2, y = o.r.top + o.r.height / 2; B.style.setProperty("--lx", x + "px"); B.style.setProperty("--ly", y + "px"); B.classList.add("lgda"); }
    document.body.append(B); document.documentElement.classList.add("lgsu"); ch.focus({ preventScroll: true });
    /* ogni quanto lo schermo si ridisegna da solo, misurato prima di disegnare qualcosa: 8, 16 o 33 millesimi */
    let passo = 16.7, dove = "carta", nit = NIT.carta || TOP(); { const L = []; let p = 0; const m = n => { if (p) L.push(n - p); p = n; if (L.length < 14 && !M && vivo) requestAnimationFrame(m); else if (L.length > 3) passo = Math.max(8, L.sort((a, b) => a - b)[L.length >> 2]); }; requestAnimationFrame(m); }
    let M = null, vivo = true, raf = 0, fase = "", t0 = 0, q = 0, ul = 0, t = 0, pla = o.platino ? 1 : 0, lento = 0, conta = 0;
    /* il dito: dove vuole andare la carta (tx,ty), dov'è (rx,ry), velocità */
    let tieni = 0, premuto = 0, rx = 0, ry = 0, vx = 0, vy = 0, tx = 0, ty = 0, giri = 0, giu = null, fermo = 0;
    /* chiusa la carta si restituisce TUTTO, anche se non aveva finito di caricarsi: la scheda grafica, la tela e il film col suo decodificatore. Restavano occupati, e su Android la memoria che manca se la riprende dal player di YouTube (Luca, 1 gen 2027: la faccina triste al ritorno in DROP CURIOSITY) */
    const libera = () => { tela.chiusa = true; const g = ["webgl2", "webgl"].reduce((x, n) => x || tela.getContext(n), null), x = g && g.getExtension("WEBGL_lose_context"); x && x.loseContext(); tela.width = tela.height = 1; M = null; const f = tela.film; if (f) { tela.film = null; f.vid.onerror = f.vid.onloadeddata = f.vid.onloadedmetadata = null; f.vid.pause(); f.vid.removeAttribute("src"); f.vid.load(); URL.revokeObjectURL(f.b); } };
    const via = come => { if (!vivo) return; vivo = false; ap = null; cancelAnimationFrame(raf); removeEventListener("resize", mis); document.removeEventListener("keydown", tasto, true); document.removeEventListener("visibilitychange", vis); B.classList.add("lgvia"); document.documentElement.classList.remove("lgsu");
      setTimeout(() => { B.remove(); libera(); }, 260); come !== "album" && prima && prima.focus && prima.focus({ preventScroll: true }); fine(come === "album" ? come : ""); };
    ap = via;
    const mis = () => { const w = B.clientWidth, h = B.clientHeight; tela.width = Math.round(w * nit); tela.height = Math.round(h * nit); const a = w / h; /* la carta intera sempre dentro, col posto per il tasto */ if (M) M.lontano(Math.max(a > 0.8 ? 6.3 : 5.6, 3.95 / Math.min(a, 1))); };
    const tasto = e => { if (e.key === "Escape") { e.stopPropagation(); e.preventDefault(); via(); } else if (e.key === "Tab") { const L = [...B.querySelectorAll("button")], i = L.indexOf(document.activeElement); e.preventDefault(); L[(i + (e.shiftKey ? L.length - 1 : 1)) % L.length].focus(); } else if (e.target.tagName !== "BUTTON" || e.target === ch) { if (e.key === "ArrowLeft") giri--; else if (e.key === "ArrowRight") giri++; else if (e.key === " " && M && !fase && !(giri % 2)) { entraci(); } else return; e.preventDefault(); } };
    const parte = (f, voluto) => { if (rid.matches && !voluto) { if (f === "platino") pla = 1; fase = ""; return; } fase = f; q = 0; };
    /* si entra quando le quinte del viaggio sono arrivate. Con poca rete si aspetta, e intanto il tasto si riempie: prima dopo 6 secondi partiva la scena vecchia, e Luca sul telefono vedeva sempre quella (1 gen 2027). La scena di prima resta solo a chi il viaggio non ce l'ha, o se le immagini non arrivano proprio */
    let viag = Promise.resolve(), chiesto = 0; const haVia = () => window.DRPVIA && window.DRPVIA.VIAGGI[d.f];
    const entraci = da => { if (!vivo || !M || fase || chiesto || (rid.matches && da === "sola")) return; if (giri % 2) giri++; const v = () => { chiesto = 0; B.classList.remove("lgat"); if (vivo && M && !fase) { B.classList.add("lgsa"); parte("dentro", 1); } }; if (M.pronto) return v(); const m = M; chiesto = 1; B.classList.add("lgat"); Promise.race([viag, new Promise(o => setTimeout(o, 30000))]).then(() => M === m && v()); };
    inv.addEventListener("click", () => (nuova ? posa() : entraci()));
    const vis = () => { ul = 0; if (!document.hidden && vivo && M) { cancelAnimationFrame(raf); raf = requestAnimationFrame(giro); } };
    const DUR = { arrivo: 7.2, dentro: 8.4, platino: 6 };
    const giro = n => {
      if (!vivo) return; if (document.hidden) return; raf = requestAnimationFrame(giro);
      const dt = ul ? Math.min(0.05, (n - ul) / 1000) : 0.016;
      /* se il telefono fatica si abbassa la nitidezza, mai la fluidità */
      if (ul) { lento += n - ul; if (++conta === 24) { if (lento / 24 > Math.max(21, passo * 1.25) && nit > GIU()) { NIT[dove] = nit = Math.max(GIU(), nit * 0.84); mis(); } lento = conta = 0; } }
      { const d = fase ? "scena" : "carta"; if (d !== dove) { dove = d; lento = conta = 0; const v = NIT[d] || TOP(); if (v !== nit) { nit = v; mis(); } } }
      ul = n; t += dt; if (fase) q += dt;
      if (!giu) { const f = 0.5 * Math.sin(t * 0.9), g = 0.5 * Math.cos(t * 0.7), k = Math.min(1, (t - fermo) / 1.5); tx = 0.16 * f * k * (rid.matches ? 0 : 1); ty = 0.09 * g * k * (rid.matches ? 0 : 1); }
      const my = giri * Math.PI + tx; vx += ((my - ry) * 90 - vx * 13) * dt; vy += ((ty - rx) * 90 - vy * 13) * dt; ry += vx * dt; rx += vy * dt;
      premuto += ((giu && giu.m < 14 && !fase && !(giri % 2) ? 1 : 0) - premuto) * Math.min(1, dt * 7); const S = M.base(t); S.pla = pla; S.cz *= 1 - 0.10 * premuto; S.bt = Math.max(S.bt, premuto * 0.9); S.rx = rx; S.ry = Math.atan2(Math.sin(ry), Math.cos(ry));
      if (fase) { const f = fase; if (q >= (f === "dentro" ? M.durata : DUR[f])) { fase = ""; if (f === "platino") pla = S.pla = 1; if (f === "arrivo") { fermo = t; /* la prima volta si entra da soli: nessuno deve scoprire che bisogna tenere premuto */ presto = 1; setTimeout(() => { presto = 0; !giu && entraci("sola"); }, 1300); } } else { const kx = S.rx, ky = S.ry; M[f](q, S); if (f !== "dentro") { S.rx += kx * 0.5; S.ry += ky * 0.5; } } }
      M.disegna(S); B.classList.toggle("lgfa", !!fase || !!presto);
    };
    tela.addEventListener("pointerdown", e => { if (giu) return; giu = { id: e.pointerId, x: e.clientX, y: e.clientY, g: giri, t: performance.now(), m: 0, lx: e.clientX, lt: performance.now(), v: 0 }; clearTimeout(tieni); /* come su Pokémon TCG Pocket (Luca, 31 dic 2026): tieni premuta la carta e si entra nella scena */ tieni = setTimeout(() => { if (vivo && M && giu && giu.m < 14 && !fase && !(giri % 2)) { giu.f = 1; tx = ty = 0; entraci(); } }, 420); try { tela.setPointerCapture(e.pointerId); } catch (_) {} });
    tela.addEventListener("pointermove", e => { if (!giu || e.pointerId !== giu.id) return; const w = Math.min(innerWidth, 560), dx = e.clientX - giu.x, dy = e.clientY - giu.y, n = performance.now(); giu.m = Math.max(giu.m, Math.hypot(dx, dy)); giu.v = giu.v * 0.6 + 0.4 * ((e.clientX - giu.lx) / Math.max(1, n - giu.lt)); giu.lx = e.clientX; giu.lt = n; if (!fase || (fase === "dentro" && M.pronto)) { tx = (dx / w) * 2.7; ty = Math.max(-0.6, Math.min(0.6, (dy / w) * 1.5)); } });
    const su = e => { if (!giu || e.pointerId !== giu.id) return; const g = giu; giu = null; fermo = t; clearTimeout(tieni); if (g.f) return;
      if (e.type === "pointerup" && g.m < 9 && performance.now() - g.t < 450) { if (fase === "dentro") { q = Math.max(q, M.chiude); } else if (fase) { q = DUR[fase]; } else if (giri % 2) giri++; return; }
      if (!fase) { const k = Math.round(tx / Math.PI + g.v * 0.32); giri += Math.max(-2, Math.min(2, k)); } tx = ty = 0; };
    for (const n of ["touchstart", "contextmenu"]) B.addEventListener(n, e => e.target.tagName !== "BUTTON" && e.preventDefault(), { passive: false }); tela.addEventListener("pointerup", su); tela.addEventListener("pointercancel", su);
    ch.addEventListener("click", via); document.addEventListener("keydown", tasto, true); document.addEventListener("visibilitychange", vis); addEventListener("resize", mis);
    if (o.prove) { const L = crea("div", "lgpr"); [["Arrivo", () => { mai("bi"); pla = 0; parte("arrivo"); }], ["Normale", () => { mai(""); fase = ""; pla = 0; }], ["Diventa Platinum", () => { mai("pl"); pla = 0; parte("platino"); }]].forEach(([n, f]) => { const b = crea("button"); b.type = "button"; b.textContent = n; b.addEventListener("click", f); L.append(b); }); B.append(L); }
    /* senza scheda grafica, o se la foto non arriva, resta la carta ferma, grande */
    /* mentre la scena si carica si vede già la carta: con poca rete lo schermo non resta mai nero */ const attesa = crea("div", "lgfe"); if (!o.arrivo && !o.trasforma) { attesa.innerHTML = P.mini(a, o.platino); B.prepend(attesa); }
    const ferma = () => { if (!vivo) return; if (o.pronta) o.pronta(); attesa.remove(); tela.remove(); const f = crea("div", "lgfe"); f.innerHTML = P.mini(a, o.platino); B.prepend(f); if (nuova) B.classList.add("lgok"); };
    tela.addEventListener("webglcontextlost", e => { e.preventDefault(); if (vivo) { cancelAnimationFrame(raf); M = null; ferma(); } });
    window.LEGGENDA(tela, { ...d, quieto: rid.matches, base: CASA, foto: P.foto(d), piu: d.piu && { ...d.piu, foto: P.piu(d) }, v: P.v, maschera: CASA + d.f + "-sagoma.webp?" + P.v, via: f => "oro/via/" + f + "?" + P.v, logo: "goccia/forma-logo.png" }).then(m => { if (!vivo) return; M = m; mis(); viag = P.viaggi().then(() => vivo && m.viaggio()).catch(() => 0); B.classList.add("lgok"); setTimeout(() => attesa.remove(), 350); if (o.arrivo && !rid.matches) { pla = 0; parte("arrivo"); } else if (o.trasforma) { pla = 0; if (o.pronta) o.pronta(); parte("platino"); } else if (o.entra) entraci(); if (rid.matches && o.trasforma) pla = 1; vis(); }, ferma);
  });
  window.DRPLEGV = { apri };
})();
