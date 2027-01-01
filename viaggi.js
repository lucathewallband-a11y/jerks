/* I VIAGGI (Luca, 31 dic 2026: "falli in 2D, in stile Pokémon Pocket, come se fosse un viaggio che fa la carta, dall'apertura alla chiusura"). Tenendo premuta una Leggendaria la carta si apre, la camera attraversa il mondo di quell'artista e alla fine la carta gli si richiude attorno. Tutto piatto: quinte dipinte messe una davanti all'altra, che scorrono a velocità diverse. La foto resta la sua, ferma, mai in rilievo.
   Misure: la finestra della carta è larga 1,41 e alta 2,17; al massimo dell'ingrandimento un telefono in piedi ne vede circa 1 di larghezza. Il disegno sta in leggenda.js, qui c'è cosa si vede e quando. */
(() => {
  const ss = (a, b, x) => ((x = Math.min(1, Math.max(0, (x - a) / (b - a)))), x * x * (3 - 2 * x)), mix = (a, b, t) => a + (b - a) * t;
  /* passa per i punti dati senza scatti e senza tornare indietro: P = [[tempo, valore], ...] */
  const corsa = P => { const n = P.length, d = [], m = []; for (let i = 0; i < n - 1; i++) d[i] = (P[i + 1][1] - P[i][1]) / (P[i + 1][0] - P[i][0]); m[0] = m[n - 1] = 0; for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : 2 / (1 / d[i - 1] + 1 / d[i]); return q => { if (q <= P[0][0]) return P[0][1]; if (q >= P[n - 1][0]) return P[n - 1][1]; let i = 0; while (q > P[i + 1][0]) i++; const h = P[i + 1][0] - P[i][0], t = (q - P[i][0]) / h, t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * P[i][1] + (t3 - 2 * t2 + t) * h * m[i] + (3 * t2 - 2 * t3) * P[i + 1][1] + (t3 - t2) * h * m[i + 1]; }; };
  /* colori per altezza: [[quota, "#..."], ...] */
  const rgb = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16) / 255);
  const scala = L => { const P = L.map(([a, c]) => [a, rgb(c)]); return h => { if (h <= P[0][0]) return P[0][1]; for (let i = 1; i < P.length; i++) if (h < P[i][0]) { const t = (h - P[i - 1][0]) / (P[i][0] - P[i - 1][0]); return P[i][1].map((v, k) => mix(P[i - 1][1][k], v, t)); } return P[P.length - 1][1]; }; };
  /* apre la carta: una macchia di vernice che si allarga dal punto o, coi bordi mossi; ma = raggio, e ne resta un filo d'oro */
  const MACCHIA = `uniform float ma;uniform vec2 mo;uniform vec4 fi;float mac(){vec2 q=(gl_FragCoord.xy-fi.xy)*fi.z-mo;float a=atan(q.y,q.x),r=length(q)*(1.+.07*sin(a*5.+T*.9)+.045*sin(a*9.-T*1.3+1.)+.02*sin(a*17.+T));return ma-r;}`;
  const SHADER = {
    vcielo: MACCHIA + `uniform vec3 k0,k1,k2,k3;uniform vec4 so;uniform float st,rg,gl;float h1(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}void main(){float m=mac();if(m<-.03)discard;float y=u.y*.5+.5;vec3 c=y<.333?mix(k0,k1,y*3.):y<.667?mix(k1,k2,y*3.-1.):mix(k2,k3,y*3.-2.);
if(st>.01){for(int i=0;i<2;i++){float f=float(i),n=11.+9.*f;vec2 p=P.xy*n+vec2(3.7*f,gl*n*(.10+.05*f)),g=floor(p),q=fract(p)-.5;float r=h1(g+f*17.);vec2 o=(vec2(h1(g+3.1),h1(g+7.7))-.5)*.6;float d=length(q-o),b=.55+.45*sin(T*(1.+3.*r)+r*40.);c+=step(.62,r)*st*b*(smoothstep(.10,.02,d)*(.35+.65*r)+.10*smoothstep(.35,.0,d))*vec3(.85,.9,1.);}}
if(so.w>.003){vec2 q=P.xy-so.xy;float d=length(q),R=so.z,a=atan(q.y,q.x);c=mix(c,vec3(1.,.92,.74),so.w*.5*exp(-max(d-R,0.)/R*1.3));float ra=smoothstep(.90,.965,sin(a*18.+T*.12));ra*=smoothstep(R*1.09,R*1.14,d)*smoothstep(R*3.4,R*1.5,d);c=mix(c,vec3(.86,.62,.26),ra*.8*so.w);float an=smoothstep(.006,.0,abs(d-R*1.045)-.0035);c=mix(c,vec3(1.,.90,.62),an*so.w);float di=smoothstep(.003,-.003,d-R);vec2 n=q/R;float lu2=.5+.5*dot(n,normalize(vec2(.5,.8)));vec3 s=mix(vec3(.66,.42,.13),vec3(.99,.83,.45),smoothstep(.1,1.,lu2));s=mix(s,vec3(1.,.97,.80),.5*smoothstep(.02,.0,abs(fract(d/R*4.-.06*sin(a*3.+T*.4))-.5)-.44)*.5);c=mix(c,s,di*so.w);}
c+=(h1(floor(gl_FragCoord.xy*.7))-.5)*.022;float orlo=smoothstep(.05,.0,abs(m-.012));c=mix(c,vec3(1.,.80,.36)*(1.05-.4*smoothstep(.0,.03,m)),orlo*step(m,.05));float A=smoothstep(-.012,.0,m);gl_FragColor=vec4(c*A,A);}`,
    /* un film dipinto, a tutta finestra */
    vfilm: MACCHIA + `uniform sampler2D t;void main(){float m=mac();if(m<-.03)discard;vec3 c=texture2D(t,vec2(u.x,-u.y)*.5+.5).rgb;float orlo=smoothstep(.05,.0,abs(m-.012));c=mix(c,vec3(1.,.80,.36)*(1.05-.4*smoothstep(.0,.03,m)),orlo*step(m,.05));float A=smoothstep(-.012,.0,m);gl_FragColor=vec4(c*A,A);}`,
    /* una quinta dipinta. ne = nebbia (colore e quanta), sf = quanto è mossa dalla corsa, tr = finestre che tremano */
    vquinta: MACCHIA + `uniform sampler2D t;uniform vec4 ne;uniform vec3 tn;uniform float sf,sp,tr,fo2;uniform vec2 pd;uniform float lu3,svela;uniform vec4 sve;float rn(){return fract(sin(dot(gl_FragCoord.xy,vec2(12.9,78.2)))*43758.5);}void main(){float m=mac();if(m<0.)discard;vec2 k=vec2(u.x*sp,-u.y)*.5+.5;k.y=min(k.y*lu3,.998);vec4 c;if(sf>.004){c=vec4(0.);for(int i=0;i<9;i++){c+=texture2D(t,k+vec2(0.,sf*((float(i)+rn())/9.-.5)));}c/=9.;}else c=texture2D(t,k);c.rgb/=max(c.a,.001);float A=c.a*al*smoothstep(0.,.02,m);if(svela<.999){float d=length((k-vec2(sve.x,sve.y))*vec2(1.,sve.z));A*=smoothstep(svela*sve.w+.02,svela*sve.w-.06,d);}if(A<.004)discard;if(tr>.5){float w=smoothstep(.10,.35,c.r-c.b)*smoothstep(.6,.9,c.r);float n=fract(sin(dot(floor(k*vec2(5.,14.)),vec2(12.9,78.2)))*437.5);c.rgb*=1.+w*(.10*sin(T*(1.+n*3.)+n*30.)+.06);}c.rgb*=tn;float b=ne.w+(1.-ne.w)*fo2*smoothstep(pd.x,pd.y,P.y);c.rgb=mix(c.rgb,ne.rgb,b);gl_FragColor=vec4(clamp(c.rgb,0.,1.)*A,A);}`,
    /* una nuvola: rosso luce, verde orlo; i tre colori li dà l'ora. sc = quanto si è sciolta */
    vnuvola: MACCHIA + `uniform sampler2D t;uniform vec3 n1,n2,n3;uniform float sf,sp,sc;uniform vec4 ne;float rn(){return fract(sin(dot(gl_FragCoord.xy,vec2(12.9,78.2)))*43758.5);}float no(vec2 p){return .5+.25*sin(p.x*7.+2.*sin(p.y*5.+T*.7))+.25*sin(p.y*9.-T*.5+2.*sin(p.x*4.));}void main(){float m=mac();if(m<0.)discard;vec2 k=vec2(u.x*sp,-u.y)*.5+.5;k+=.004*vec2(sin(k.y*9.+T*.5),sin(k.x*8.+T*.4));vec4 c;if(sf>.004){c=vec4(0.);for(int i=0;i<7;i++){c+=texture2D(t,k+vec2(0.,sf*((float(i)+rn())/7.-.5)));}c/=7.;}else c=texture2D(t,k);c.rgb/=max(c.a,.001);float A=c.a*al*smoothstep(0.,.02,m);if(sc>.001){float n=no(k*vec2(1.6,.8)*2.)*.8+.2*(1.-c.r);A*=smoothstep(sc*1.25-.16,sc*1.25,n);}if(A<.004)discard;vec3 o=mix(n2,n1,smoothstep(.42,1.,c.r));o=mix(o,n3,c.g*.92);o=mix(o,ne.rgb,ne.w);gl_FragColor=vec4(o*A,A);}`,
    /* petali del balcone */
    vpetalo: MACCHIA + `uniform float an,gi2;uniform vec3 n1;void main(){float m=mac();if(m<0.)discard;float c=cos(an),s=sin(an);vec2 q=mat2(c,-s,s,c)*u;q.x/=.35+.65*abs(cos(gi2));q.y+=.25*q.x*q.x;float r=length(q*vec2(1.5,1.));r+=.22*smoothstep(.25,.0,abs(q.x))*smoothstep(.3,1.,q.y);float A=smoothstep(.92,.86,r)*al;if(A<.004)discard;vec3 o=n1*mix(.72,1.12,smoothstep(-.8,.8,q.y))+.10*smoothstep(.05,.0,abs(q.x));gl_FragColor=vec4(clamp(o,0.,1.)*A,A);}`,
    /* uccelli: una V che batte le ali */
    vuccello: MACCHIA + `uniform float an;uniform vec3 n1;void main(){float m=mac();if(m<0.)discard;vec2 q=u;float x=abs(q.x),y=an*(x*1.3-.9*x*x)-.12*x*(1.-an);float d=abs(q.y-y)-.13*(1.-x)*(1.-x*.3)-.02;float A=smoothstep(.05,.0,d)*step(x,.97)*al;if(A<.004)discard;gl_FragColor=vec4(n1*A,A);}`,
    /* il tronco: tre fili d'oro intrecciati, la stessa vernice dei lati della carta. gi2 = quota al centro dello schermo, gl = zoom, pd = (spostamento, base), sc = fin dove è cresciuto */
    vtronco: MACCHIA + `uniform float gi2,gl,sc;uniform vec2 pd;float sto(float y){return .035+.045*sin(y*1.15+.4)+.022*sin(y*2.7);}vec4 fil(vec2 q){float b=q.y-pd.y,w=(.030+.034*exp(-b*2.2)+.012*exp(-b*.35))*smoothstep(sc,sc-.45,q.y);vec4 v=vec4(0.);for(int i=0;i<3;i++){float f=float(i)*2.094,a=q.y*7.5+f+.6*sin(q.y*1.9+f);float x=q.x-sto(q.y)-w*.85*sin(a),r=w*(.62+.12*sin(q.y*3.+f));float z=r*r-x*x;if(z>0.){float k=sqrt(z)+w*.55*cos(a);if(k>v.x||v.y<.5){v=vec4(k,1.,x/r,cos(a));}}}return v;}void main(){float m=mac();if(m<0.)discard;vec2 q=vec2(P.x/gl+pd.x,P.y/gl+gi2);if(q.y>sc||q.y<pd.y)discard;float px=fi.z/gl;float A=0.;vec3 o=vec3(0.);for(int i=0;i<4;i++){vec2 d=vec2(mod(float(i),2.)-.5,floor(float(i)*.5)-.5)*px*.8;vec4 f=fil(q+d);if(f.y<.5)continue;A+=.25;vec2 g=vec2(f.z*1.15,-.28*f.w);vec3 c=lac(g,.3+q.y*.12,.16,0.);c*=mix(.35,1.12,smoothstep(1.,.62,abs(f.z)))*mix(.62,1.08,smoothstep(-1.,.4,f.w));o+=c*.25;}if(A<.004){float om=max(fil(q+vec2(-.012,.008)).y,fil(q+vec2(-.006,.004)).y)*.34;if(om<.01)discard;gl_FragColor=vec4(vec3(.05,.03,.01)*om,om);return;}vec3 c=o/A;float s=exp(-pow((q.y-sc+.10)/.10,2.));c+=vec3(1.,.72,.3)*s*.7;A*=smoothstep(pd.y,pd.y+.06,q.y);gl_FragColor=vec4(fine(c)*A,A);}`,
    /* onda d'oro sull'asfalto */
    vanello: MACCHIA + `uniform float an;uniform vec3 n1;void main(){float m=mac();if(m<0.)discard;float r=length(u),a=0.;for(int i=0;i<3;i++){float t=clamp(an-.16*float(i),0.,1.);a+=smoothstep(.05,.0,abs(r-t*.95)-.006)*(1.-t)*step(.01,t);}a*=al;gl_FragColor=vec4(n1*a,a*.4);}`,
    /* scia dritta */
    vlama: MACCHIA + `uniform vec3 n1;void main(){float m=mac();if(m<0.)discard;float y=u.y*.5+.5;float a=al*exp(-u.x*u.x*9.)*pow(1.-y,1.4)*smoothstep(0.,.05,y);gl_FragColor=vec4(n1*a,a*.3);}`,
    /* la luna è un disco d'oro: quello di "La cura" e di "Miria" */
    vdisco: MACCHIA + `void main(){float m=mac();if(m<0.)discard;float r=length(u);float A=smoothstep(1.,.98,r)*al;if(A<.004)discard;float a=atan(u.y,u.x);float so=.5+.5*sin(r*95.);float ri=pow(abs(cos(a-1.1+.12*sin(T*.5))),14.)+.55*pow(abs(cos(a+.35-.1*sin(T*.4))),22.);vec3 c=mix(vec3(.62,.40,.13),vec3(.98,.76,.36),.55+.45*u.y);c*=.80+.20*so;c+=vec3(1.,.88,.58)*ri*(.34+.22*so)*step(.36,r);float sp=smoothstep(.015,.0,abs(r-.66)-.004)+smoothstep(.015,.0,abs(r-.83)-.004);c*=1.-.35*sp;vec3 e=mix(vec3(.985,.96,.90),vec3(.86,.80,.70),smoothstep(-.3,.3,-u.y));c=mix(c,e,smoothstep(.352,.34,r));c=mix(c,vec3(.75,.50,.18),smoothstep(.012,.0,abs(r-.30)-.004)*step(r,.36));c=mix(c,vec3(.06,.04,.02),smoothstep(.05,.04,r));c+=.25*smoothstep(.04,.0,abs(r-.97));gl_FragColor=vec4(c*A,A);}`,
    /* luce: bagliore morbido o lama */
    vluce: MACCHIA + `uniform vec3 n1;void main(){float m=mac();if(m<0.)discard;float r=length(u);float a=al*exp(-r*r*4.)*smoothstep(1.,.6,r);gl_FragColor=vec4(n1*a,a*.25);}`
  };
  const VIAGGI = {};

  /* 22SIMBA, "2 passi dal cielo non uno in più". Cose vere sue: il parcheggio e le case basse di Saronno, i fiori sul balcone della nonna, il gatto che è la speranza e la nube nera dei brutti pensieri (dal fumetto de "La cura"). Dal parcheggio di notte su fino al sole: gli ultimi due passi sono i due gradini d'oro */
  {
    const CIMA = 9.6, DUR = 14.2;
    const cam = corsa([[0, CIMA], [1.05, CIMA], [2.45, -0.02], [2.95, 0.02], [4.3, 1.42], [5.2, 1.95], [6.1, 2.75], [7.2, 4.7], [8.3, 6.6], [9.3, 7.9], [10.4, 9.25], [11.4, CIMA], [DUR, CIMA]]),
      lato = corsa([[0, 0], [1.2, 0], [2.5, 0.05], [4.4, -0.13], [5.7, 0.06], [7.2, -0.03], [8.4, 0.08], [9.4, -0.07], [11, 0], [DUR, 0]]),
      zoom = corsa([[0, 1], [1.1, 1.02], [1.8, 1.22], [2.6, 1.06], [4.4, 1.13], [6, 1.02], [7.4, 1.18], [9, 1.05], [11.5, 1.07], [12.3, 1], [DUR, 1]]);
    /* i colori sono quelli della carta: bianco, oro, e il nero caldo che le sta attorno. L'unico altro colore è il rosso dei gerani della nonna */
    const cielo = scala([[-1.2, "#8a6433"], [0, "#5a4023"], [0.9, "#33241a"], [2.1, "#1b130c"], [3.6, "#0f0a07"], [4.8, "#120c08"], [5.7, "#2f2113"], [6.5, "#7a5a30"], [7.3, "#c39a58"], [8.1, "#e6c98f"], [9, "#f1e0bb"], [9.8, "#f4ead3"], [10.8, "#f3ede2"]]);
    const lit = scala([[2, "#6d5a42"], [5.2, "#8a6f4c"], [6.4, "#d9bd8c"], [7.3, "#f6e6c6"], [8.4, "#fdf6e8"], [9.6, "#ffffff"]]),
      omb = scala([[2, "#241a11"], [5.2, "#2e2115"], [6.4, "#7d5c33"], [7.3, "#c79c5c"], [8.4, "#e3cda4"], [9.6, "#dccfb8"]]),
      orl = scala([[2, "#c99a4e"], [5.2, "#e0ae5c"], [6.4, "#ffd98f"], [7.3, "#fff0c9"], [8.4, "#ffffff"], [9.6, "#ffffff"]]);
    /* l'albero della vita (il simbolo del disco "Miria"): nasce dalla goccia che cade dalla carta, cresce davanti a te e in cima gli fa da corona. Rami: [quota, lato, disegno, larghezza] */
    const RAMI = [[0.55, 1, "ramo2", 0.34], [1.12, -1, "ramo1", 0.40], [1.75, 1, "ramo1", 0.42], [2.62, -1, "ramo2", 0.44], [3.15, 1, "ramo1", 0.48], [3.75, -1, "ramo1", 0.50], [4.35, 1, "ramo2", 0.50], [4.95, -1, "ramo2", 0.52], [5.55, 1, "ramo1", 0.54], [6.25, -1, "ramo1", 0.56], [6.95, 1, "ramo2", 0.54], [7.6, -1, "ramo2", 0.52]], TD = 1.1,
      storto = y => 0.035 + 0.045 * Math.sin(y * 1.15 + 0.4) + 0.022 * Math.sin(y * 2.7);
    /* nuvole: [disegno, quota, profondità, x, y, larghezza, specchio, deriva] */
    const NUV = [["nuv2", 5.3, 3.4, -0.35, 0.1, 0.9, 1, 1], ["nuv3", 5.7, 2.6, 0.45, 0, 0.8, -1, -1], ["nuv1", 6.2, 1.7, -0.48, 0, 1.1, 1, 1], ["nuv2", 6.5, 1.25, 0.55, 0, 1.15, 1, -1], ["nuv3", 6.95, 2.2, 0.05, 0, 0.8, 1, 1], ["nuv1", 7.35, 1.35, 0.52, 0, 1.2, -1, -1], ["nuv2", 7.6, 1.0, -0.62, 0, 1.3, -1, 1], ["nuv3", 8.1, 2.4, 0.35, 0, 0.8, 1, -1], ["nuv1", 8.45, 1.5, -0.5, 0, 1.1, 1, 1], ["nuv2", 8.8, 0.95, 0.6, 0, 1.3, 1, -1]];
    /* quelle in cima, dietro e davanti a lui */
    const CID = [["nuv1", 3, -0.42, -0.16, 1.05, 1, 1], ["nuv2", 2.7, 0.45, -0.20, 1.05, -1, -1], ["nuv3", 2.1, 0.02, -0.34, 1.2, 1, 1]], CIA = [["nuv2", 1.0, -0.42, -0.74, 1.35, 1, 1], ["nuv1", 0.92, 0.46, -0.79, 1.4, 1, -1], ["nuv3", 0.8, -0.04, -1.02, 1.9, -1, 1]];
    /* la nube nera: [disegno, x, y, larghezza, specchio, verso] */
    const FUMO = [["nuv1", -0.35, 0.62, 1.3, 1, -1], ["nuv2", 0.38, 0.38, 1.3, -1, 1], ["nuv3", -0.12, 0.10, 1.35, 1, -1], ["nuv1", 0.42, -0.14, 1.35, 1, 1], ["nuv2", -0.44, -0.34, 1.4, 1, -1], ["nuv3", 0.18, -0.62, 1.5, -1, 1]];
    /* da dove crescono: punto di partenza nell'immagine, proporzione, strada da fare */
    const SVE = { ramo1: [0, 0.79, 0.66, 1.15], ramo2: [0, 0.25, 0.64, 1.15], chioma: [0, 0.85, 1.2, 1.35], radici: [0.5, 0.18, 0.28, 0.6] };
    const PET = Array.from({ length: 34 }, (_, i) => { const r = k => (Math.sin(i * 12.9 + k * 78.2) * 43758.5) % 1, a = k => Math.abs(r(k)); return { x: a(1) - 0.5, y: a(2), s: 0.011 + 0.017 * a(3) * a(3), v: 0.7 + a(4), f: a(5) * 6.3, c: [[0.89, 0.13, 0.25], [1, 0.34, 0.42], [0.77, 0.07, 0.18], [1, 0.62, 0.66]][i % 4], d: 0.8 + a(6) }; });
    VIAGGI["22simba"] = {
      DUR, chiude: DUR - 2.1, ogg: { sh: "vdisco", w: 1.2 }, luogo: "22simba-", quinte: ["nonna", "fronte", "case", "lontano", "strada", "gradino", "gatto1", "gatto2", "ramo1", "ramo2", "chioma", "radici", "treno"], nuvole: ["nuv1", "nuv2", "nuv3"],
      sole: [0, 0.33],
      disegna(q, V) {
        const Y = cam(q), X = lato(q) + V.dx, Z = zoom(q), vel = (cam(q + 0.02) - cam(q - 0.02)) / 0.04, giu = q < 2.45, A = V.H / V.W, sm = 0.018 * vel;
        /* da profondità a schermo */
        const p = (y0, d, ox, oy) => { const z = 1 + (Z - 1) * Math.min(1.6, 1 / d); return [(ox - X / d) * z, ((y0 - Y) / d + oy) * z, z]; };
        const vede = (y, h) => Math.abs(y) - h < 1.12;
        const qui = (n, y0, d, ox, oy, w, o = {}) => { const [x, y1, z] = p(y0, d, ox, oy), L = o.lu3 || 1, h0 = w * V.asp(n) * z, h = h0 * L, y = y1 - (h - h0) / 2, W2 = w * z; if (!vede(y, h / 2)) return; V.dis("vquinta", { t: V.X[n], c: [x, y, 0], s: [W2 / 2, h / 2], sf: Math.min(0.12, Math.abs(sm / d / h)), sp: 1, tr: 0, tn: [1, 1, 1], ne: [0, 0, 0, 0], fo2: 0, pd: [0, 1], lu3: 1, svela: 1, sve: SVE[n] || [0, 0.5, 1, 1.3], ...o }); };
        const nube = (n, y0, d, ox, oy, w, sp, o = {}) => { const [x, y, z] = p(y0, d, ox, oy), h = w * V.asp(n) * z; if (!vede(y, h / 2)) return; const a = y0 + (oy + 0.12) * 0.6; V.dis("vnuvola", { t: V.X[n], c: [x, y, 0], s: [(w * z) / 2, h / 2], sp, sf: Math.min(0.14, Math.abs(sm / d / h)), sc: 0, n1: lit(a), n2: omb(a), n3: orl(a), ne: [...cielo(a), Math.min(0.55, Math.max(0, (d - 1.2) * 0.17))], ...o }); };
        /* cielo */
        const b = Y * 1.0, sole = p(CIMA, 2.3, 0, 0.33), so = ss(5.2, 8.6, Y);
        V.dis("vcielo", { c: [0, 0, 0], s: [0.72, 1.1], k0: cielo(b - 0.75), k1: cielo(b - 0.1), k2: cielo(b + 0.5), k3: cielo(b + 1.15), st: ss(0.9, 2.4, Y) * (1 - ss(5.6, 7.1, Y)), gl: Y, so: [sole[0], sole[1], 0.52 * sole[2], so] });
        /* luna */
        if (Y > 0.6 && Y < 6.4 && !giu) { const m = p(3.0, 9, 0.05, 0.21), a = ss(0.7, 1.5, Y) * (1 - ss(3.9, 4.7, Y)); V.dis("vluce", { c: [m[0], m[1], 0], s: [0.6, 0.6], n1: [1, 0.74, 0.36], al: 0.42 * a }); V.dis("vdisco", { c: [m[0], m[1], 0], s: [0.135, 0.135], al: a }); }
        const ne = (d, k) => [...cielo(b - 0.35), k];
        qui("lontano", 0, 4.4, 0, 0.28, 1.75, { ne: ne(6, 0.10 + 0.9 * ss(3.6, 6.2, Y)), lu3: 4, al: 1 - ss(5.9, 6.6, Y) });
        { const t = (q - 2.6) / 2.6; if (t > 0 && t < 1) qui("treno", 0, 4.3, 0.42 - 0.84 * t, 0.15, 0.36, { sf: 0, tr: 1, ne: ne(4, 0.12) }); }
        qui("case", 0, 2.6, 0.02, -0.10, 1.9, { ne: ne(2.6, 0.06), tr: 1, fo2: 0.85, pd: [-0.02 - Y / 2.6, -0.42 - Y / 2.6] });
        if (!giu && Y < 6) for (let i = 0; i < 7; i++) { const t = q - 4.7 - i * 0.05, m = p(2.5, 2.4, -0.55 + t * 0.34 + (i % 3) * 0.06, 0.10 + 0.05 * i + t * 0.12 - 0.03 * (i % 2)); if (t > 0) V.dis("vuccello", { c: [m[0], m[1], 0], s: [0.032 - 0.002 * i, 0.03], an: 0.2 + 0.9 * Math.sin(t * 15 + i * 1.9), n1: [0.93, 0.82, 0.6], al: 1 }); }
        /* il gatto sul tetto: guarda, si raccoglie, salta di là */
        const G0 = [-0.4, 2.318], G1 = [0.385, 1.803], tj = 5.45, gs = ss(0, 1, (q - tj) / 0.75);
        qui("nonna", 0, 1.15, -0.44, -0.6 + 3.147 / 2, 1.04, { tr: 1, ne: ne(1, 0.0) });
        qui("fronte", 0, 1.15, 0.535, -0.6 + 2.705 / 2, 0.95, { tr: 1 });
        qui("strada", 0, 1, 0, -0.62, 1.92, { tr: 1 });
        /* la goccia della carta cade con te, tocca l'asfalto e da lì nasce l'albero */
        const TA = -0.62, cima = q < 2.55 ? -9 : Math.min(CIMA / TD - 0.42, mix(TA, Y / TD + 0.42 + 0.1 * Math.sin(q * 1.3) - 0.3 * ss(5.0, 5.6, q) * (1 - ss(6.1, 7.2, q)), ss(2.55, 3.9, q)));
        if (cima > TA) {
          const z = p(0, TD, 0, 0)[2]; V.dis("vtronco", { c: [0, 0, 0], s: [0.72, 1.1], gi2: Y / TD, gl: z, pd: [X / TD, TA], sc: cima });
          RAMI.forEach(([y, l, n, w]) => { const k = ss(0.02, 0.62, cima - y); if (k <= 0.01) return; const W = w * (0.25 + 0.75 * k), dy = n === "ramo1" ? 0.5 - 330 / 420 : 0.5 - 90 / 360; qui(n, 0, TD, storto(y) + l * (W / 2 + 0.008), y - (dy * W * V.asp(n)), W, { sp: l, svela: k, sf: 0 }); });
        }
        if (q > 2.35 && Y < 2) { const r = ss(2.45, 3.3, q), m = p(0, 1, storto(TA), -0.665); qui("radici", 0, 1, storto(TA), -0.735, 0.86, { sf: 0, svela: r }); const c = Math.exp(-(q - 2.45) * 2.6) * ss(2.42, 2.5, q); V.dis("vluce", { c: [m[0], m[1], 0], s: [0.6, 0.22], n1: [1, 0.8, 0.42], al: 1.1 * c }); if (q > 2.45 && q < 3.6) V.dis("vanello", { c: [m[0], m[1], 0], s: [0.85, 0.27], an: (q - 2.45) / 1.1, n1: [1, 0.82, 0.45], al: 1 }); }
        if (!giu) { if (gs <= 0 || gs >= 1) { const g = gs > 0 ? G1 : G0, sq = gs > 0 ? 1 + 0.10 * Math.exp(-(q - tj - 0.75) * 7) * Math.cos((q - tj) * 22) : 1 - 0.13 * ss(tj - 0.35, tj, q); qui("gatto1", 0, 1.15, g[0], g[1] - 0.105 * (1 - sq), 0.185 / Math.sqrt(sq), { sp: gs > 0 ? -1 : 1 }); } else qui("gatto2", 0, 1.15, mix(G0[0], G1[0], gs), mix(G0[1], G1[1], gs) + 0.38 * 4 * gs * (1 - gs), 0.32); }
        if (q > 0.95 && q < 2.5) { const t = ss(1.0, 1.35, q), f = ss(2.2, 2.47, q), y = mix(mix(0.95, 0.16, t), -0.665 * p(0, 1, 0, 0)[2], f * f), m = mix(0.02, p(0, 1, storto(TA), 0)[0], f); V.dis("vlama", { c: [m, y + 0.42, 0], s: [0.05, 0.44], n1: [1, 0.76, 0.34], al: 0.7 * t * (1 - f) }); V.dis("goccia", { c: [m, y, 0], s: [0.075, 0.105], ve: 0.1 + q * 0.3, pu: 1, al: ss(0.95, 1.1, q), lu: 1.4 }); }
        /* la luce del balcone, quando ci passi davanti */
        if (!giu) { const m = p(0, 1.15, -0.4, 1.6), a = ss(0.7, 1.4, Y) * (1 - ss(1.9, 2.8, Y)); if (a > 0.01) V.dis("vluce", { c: [m[0], m[1], 0], s: [0.75, 0.6], n1: [1, 0.62, 0.3], al: 0.34 * a }); }
        /* la nube nera: chiude tutto, poi la luce la scioglie */
        const via = ss(7.05, 8.1, q);
        if (!giu && q > 5.4 && via < 1) { if (via > 0.01) V.dis("vluce", { c: [0, 0.15, 0], s: [1.1, 1.1], n1: [1, 0.80, 0.45], al: 0.75 * Math.sin(Math.PI * via) }); FUMO.forEach(([n, x, y, w, sp, vs], i) => { const e = 1 - ss(5.5 + 0.09 * i, 6.9 + 0.05 * i, q); nube(n, 0, 1, x + vs * (0.75 * e + 0.55 * via) + X, Y + y + 0.25 * via * (y > 0 ? 1 : -1) - 0.3 * e, w, sp, { sf: 0, sc: ss(7.0 + 0.10 * (i % 3), 8.0 + 0.10 * (i % 3), q), n1: [0.135, 0.105, 0.085], n2: [0.022, 0.016, 0.012], n3: mix2([0.45, 0.33, 0.19], [1, 0.82, 0.48], via), ne: [0, 0, 0, 0] }); }); }
        NUV.forEach(([n, y, d, x, oy, w, sp, de]) => nube(n, y, d, x + de * 0.02 * (q - 8), oy, w, sp));
        /* i due passi */
        if (!giu) [[7.45, -0.17, 9.0, 0.44], [8.65, 0.15, 10.05, 0.5]].forEach(([y, x, t, w], i) => { const c = q < t ? 0 : Math.exp(-(q - t) * 2.2) * ss(0, 0.07, q - t), g = p(y, 1.12, x, -0.25 + 0.012 * Math.sin(q * 1.7 + i) - 0.03 * c); V.dis("vluce", { c: [g[0], g[1], 0], s: [0.5, 0.3], n1: [1, 0.8, 0.45], al: 0.25 + 0.75 * c }); qui("gradino", y, 1.12, x, -0.25 + 0.012 * Math.sin(q * 1.7 + i) - 0.03 * c, w, { sf: 0, tn: [1 + 0.35 * c, 1 + 0.35 * c, 1 + 0.4 * c] }); });
        CID.forEach(([n, d, x, y, w, sp, de]) => nube(n, CIMA, d, x + de * 0.012 * (q - 11), y, w, sp, { n1: lit(9.2), n2: omb(9.0), n3: orl(9.4), ne: [0.97, 0.91, 0.78, 0.12 * d - 0.1] }));
        /* in cima l'albero gli apre la corona dietro */
        { const k = ss(9.3, 11.0, q) * (1 - ss(DUR - 1.95, DUR - 1.35, q)), W = 0.78; if (k > 0.01) for (const l of [1, -1]) { const [x, y, z] = p(CIMA, 1.7, 0, 0.16), h = W * V.asp("chioma"); V.dis("vquinta", { t: V.X.chioma, c: [x + l * (W / 2) * z, y, 0], s: [(W / 2) * z, (h / 2) * z], sf: 0, sp: l, tr: 0, tn: [1, 1, 1], ne: [1, 0.93, 0.78, 0.06], fo2: 0, pd: [0, 1], lu3: 1, svela: k, sve: SVE.chioma }); } }
        /* lui: la sua foto, piatta */
        { const [x, y, z] = p(CIMA, 1.25, 0, 0); V.lui(x, y, z); }
        /* le nuvole davanti salgono mentre la vernice della carta scende, e alla fine la vernice le copre */
        const na = 0.55 * (1 - ss(0.1, 0.95, q)) + 0.6 * ss(DUR - 1.05, DUR - 0.5, q); nube("nuv1", CIMA, 1.25, 0.03, -0.70 - na, 1.75, -1, { ma: 9, n1: [0.98, 0.965, 0.94], n2: [0.80, 0.72, 0.60], n3: [1, 1, 1], ne: [0, 0, 0, 0] });
        CIA.forEach(([n, d, x, y, w, sp, de]) => nube(n, CIMA, d, x + de * 0.02 * (q - 11), y - na, w, sp, { ma: 9, n1: [0.965, 0.955, 0.935], n2: [0.80, 0.745, 0.66], n3: [1, 1, 1] }));
        /* il vento coi petali della nonna: partono dal balcone e salgono con te fino in cima */
        const VI = p(CIMA, 1.25, 0, 0.16);
        if (q > 3.7 && q < DUR - 1) PET.forEach((o, i) => { const t = q - 3.75 - o.y * 1.6; if (t < 0) return; const n = ss(0, 1.1, t), sx = -0.38 + 0.3 * o.x, sy = p(0, 1.15, 0, 1.56)[1], fx = o.x * 1.25 + 0.10 * Math.sin(q * o.v + o.f), fy = 1.2 - (((o.y * 2.4 + q * 0.28 * o.v - 0.10 * Y * o.d) % 2.4) + 2.4) % 2.4; const X2 = mix(sx, fx, n), Y2 = mix(sy + 0.25 * t, fy, n); V.dis("vpetalo", { c: [X2, Y2, 0], s: [o.s * 1.3, o.s * 1.3], an: o.f + q * o.v * 1.2, gi2: q * 2.1 * o.v + o.f, n1: o.c, al: ss(0, 0.3, t) * (1 - ss(DUR - 2.4, DUR - 1.4, q)) * (1 - ss(9.0, 9.5, q) * (1 - ss(1, 1.35, Math.hypot(X2 / 0.36, (Y2 - VI[1]) / (0.6 * VI[2]))))) }); });
      }
    };
  }
  function mix2(a, b, t) { return a.map((v, i) => mix(v, b[i], t)); }

  SHADER.vbandiera = SHADER.vquinta.replace("vec4 c;", "k.y+=.045*sin(k.x*8.-T*5.5)*k.x;k.x*=1.+.03*sin(T*5.);vec4 c;");
  SHADER.vpalla = MACCHIA + `uniform float an;void main(){float m=mac();if(m<0.)discard;float c=cos(an),s=sin(an);vec2 q=mat2(c,-s,s,c)*u;vec2 e=vec2(q.x,q.y*1.62);float r=length(e),A=smoothstep(1.,.965,r)*al;if(A<.004)discard;float z=sqrt(max(0.,1.-r*r));vec2 n=mat2(c,s,-s,c)*vec2(q.x*.8,q.y*1.62);vec3 o=lac(n*1.1,.35,.2,0.);o=mix(o,vec3(.95,.68,.26)*(.4+.75*z),.42);float pu=smoothstep(.60,.63,abs(q.x));o=mix(o,vec3(.98,.95,.88)*(.45+.6*z)+.18*n.y,pu);o*=1.-.7*smoothstep(.02,.0,abs(abs(q.x)-.615)-.006);float cu=step(abs(q.x),.34)*smoothstep(.035,.015,abs(q.y-.07));cu=max(cu,step(abs(q.x),.34)*step(abs(q.y-.07),.10)*smoothstep(.16,.10,abs(fract(q.x*9.)-.5)));o=mix(o,vec3(1.,.98,.93),cu*.95);o*=.55+.55*z;o+=vec3(1.,.9,.7)*pow(max(0.,dot(normalize(vec3(n,z)),normalize(vec3(-.4,.7,.7)))),26.)*.6;gl_FragColor=vec4(clamp(o,0.,1.)*A,A);}`;
  SHADER.vfascio = MACCHIA + `uniform float an;void main(){float m=mac();if(m<0.)discard;float r=length(u),a=0.;for(int i=0;i<2;i++){float t=an+3.1416*float(i);vec2 d=vec2(cos(t),sin(t)*.22);float w=dot(u,normalize(d)),l=abs(u.x*normalize(d).y-u.y*normalize(d).x);a+=smoothstep(.02+.16*w,.0,l)*step(0.,w)*exp(-w*1.7)*(.35+.65*abs(cos(t)));}a*=al*smoothstep(1.,.7,r);gl_FragColor=vec4(vec3(1.,.88,.58)*a,a*.3);}`;

  /* OLLY, Genova. Né su né dentro: si corre di lato dietro a una palla da rugby (ci ha giocato fino a 18 anni al Carlini). Il sole che scende agli scogli di Punta Vagno, alla Foce dov'è cresciuto, la Lanterna, i caruggi coi panni stesi dove ha cominciato a suonare, piazza delle Erbe vista dalla finestra, poi il Ferraris pieno. Un colore solo oltre a bianco e oro: il blu del mare e della sua Samp */
  {
    const DUR = 15.6, XF = 12.1, VAI = 1.3;
    const cx = corsa([[0, 0], [VAI, 0], [2.5, 1.75], [3.6, 2.75], [4.5, 3.95], [5.7, 5.2], [6.8, 6.35], [7.5, 7.35], [8.4, 7.95], [9.4, 9.1], [10.6, 11.1], [11.9, XF], [DUR, XF]]),
      cy = corsa([[0, 0], [VAI, 0], [2.0, 0.10], [2.75, -0.02], [3.3, 0.10], [3.95, 0], [4.6, 0.55], [5.2, 0.42], [6.1, 0.02], [6.7, 0.34], [7.4, 0], [8.1, 0.05], [9.0, 0.62], [9.9, 0.42], [11.2, 0], [DUR, 0]]),
      zo = corsa([[0, 1], [VAI, 1.02], [2.2, 1.0], [3.9, 1.1], [5, 1.02], [6.2, 1.12], [7.6, 1.04], [8.3, 1.1], [9.4, 1], [11.9, 1.05], [13.3, 1], [DUR, 1]]);
    /* la palla: dove rimbalza [quando, quota, quanto sale fino al prossimo] */
    const RB = [[VAI, 0.18, 0.42], [2.75, -0.38, 0.5], [3.95, -0.58, 1.05], [5.2, 0.42, 0.22], [6.1, -0.58, 0.95], [7.4, -0.36, 0.30], [8.15, -0.5, 1.35], [10.05, 0.42, 0.5], [11.1, 1.7, 0]];
    const palla = q => { let i = 0; while (i < RB.length - 2 && q >= RB[i + 1][0]) i++; const a = RB[i], b = RB[i + 1], t = Math.min(1.2, (q - a[0]) / (b[0] - a[0])); return [mix(a[1], b[1], t) + 4 * a[2] * t * (1 - t), i, t]; },
      bx = corsa([[VAI, 0.28], [2.2, 0.12], [2.75, 0.02], [3.95, 0.1], [5.2, -0.05], [6.1, 0.12], [7.4, -0.02], [8.15, 0.05], [9.2, 0.12], [10.05, 0], [11.1, -0.1], [DUR, 0]]);
    const alto = scala([[0, "#f3ede2"], [0.8, "#e0b160"], [1.9, "#6b431c"], [3.1, "#20160d"], [4.4, "#0f0a07"], [8.6, "#0f0a07"], [10, "#2a1c10"], [11.4, "#c9a35e"], [XF, "#efe2c6"]]),
      medio = scala([[0, "#f4ead3"], [0.8, "#f0c878"], [1.9, "#c07f35"], [3.1, "#4a3018"], [4.4, "#1b120b"], [8.6, "#1b120b"], [10, "#6b4a24"], [11.4, "#ecd3a0"], [XF, "#f4ead3"]]),
      basso = scala([[0, "#f1e0bb"], [0.8, "#ffd98a"], [1.9, "#f6b95a"], [3.1, "#8a5a28"], [4.4, "#33220f"], [8.6, "#33220f"], [10, "#a8783a"], [11.4, "#f6dfae"], [XF, "#f1e0bb"]]);
    const h = (i, k) => Math.abs((Math.sin(i * 12.9 + k * 78.2) * 43758.5) % 1);
    const CO = Array.from({ length: 46 }, (_, i) => ({ x: h(i, 1) - 0.5, y: h(i, 2), s: 0.009 + 0.012 * h(i, 3), v: 0.7 + h(i, 4), f: 6.3 * h(i, 5), c: [[0.95, 0.76, 0.36], [1, 0.98, 0.94], [0.16, 0.40, 0.82], [0.95, 0.76, 0.36], [0.45, 0.68, 0.98]][i % 5] }));
    VIAGGI.olly = {
      DUR, chiude: DUR - 2.1, ogg: { sh: "vpalla", w: 1.5, gi: 3.2, an: -0.5, lu: [0.62, 0.78, 1] }, luogo: "olly-", quinte: ["onda1", "onda2", "lanterna", "porto", "scogli", "gozzo", "collina", "caruggio1", "caruggio2", "panni1", "arco", "piazza", "amici", "stadio", "curva", "bandiera", "acca"], nuvole: ["nuv1", "nuv2", "nuv3"],
      sole: [0, 0.33],
      disegna(q, V) {
        const X = cx(q) + V.dx, Y = cy(q), Z = zo(q), fine = ss(9.8, 11.9, q), par = 1 - ss(0.9, 2.6, X);
        const p = (d, x, y) => { const z = 1 + (Z - 1) * Math.min(1.5, 1 / d); return [((x - X) / d) * z, (y - Y / d) * z, z]; };
        const metti = (n, d, x, y, w, o = {}) => { const [a, b, z] = p(d, x, y), W = w * z, H0 = W * V.asp(n), H = H0 * (o.lu3 || 1); if (Math.abs(a) - W / 2 > 0.76 || Math.abs(b) - H0 / 2 > 1.14) return; V.dis(o.sh || "vquinta", { t: V.X[n], c: [a, b - (H - H0) / 2, 0], s: [W / 2, H / 2], sf: 0, sp: 1, tr: 0, tn: [1, 1, 1], ne: [0, 0, 0, 0], fo2: 0, pd: [0, 1], lu3: 1, svela: 1, sve: [0, 0.5, 1, 1.3], ...o }); };
        /* cielo e sole: scende nel mare e torna su dietro di lui */
        const kb = basso(X), km = medio(X), ka = alto(X), giu = ss(0.1, 2.3, X), S0 = [mix(0, 0.20, giu), mix(0.33, -0.10, giu) * 1], S1 = p(2.3, XF, 0.33), sole = X < 5 ? S0 : S1, rs = X < 5 ? mix(0.52, 0.30, giu) : 0.52, sw = X < 5 ? 1 - ss(2.7, 3.6, X) : ss(10.2, 11.6, X);
        V.dis("vcielo", { c: [0, 0, 0], s: [0.72, 1.1], k0: kb, k1: kb.map((v, i) => mix(v, km[i], 0.6)), k2: mix2(km, ka, 0.35), k3: ka, st: ss(2.6, 3.8, X) * (1 - ss(9.6, 10.8, X)), gl: X * 0.6, so: [sole[0], sole[1], rs, sw] });
        const nb = (k, c = km) => [...c, k];
        if (X < 5) [["nuv3", 5, -0.6, 0.55, 0.7, 1], ["nuv2", 4, 5.0, 0.34, 0.75, -1], ["nuv1", 4.5, 9.5, 0.62, 0.85, 1]].forEach(([n, d, x, y, w, sp]) => { const [a, b, z] = p(d, x + 0.04 * q, y); V.dis("vnuvola", { t: V.X[n], c: [a, b, 0], s: [(w * z) / 2, (w * z * V.asp(n)) / 2], sp, sf: 0, sc: 0, n1: mix2([1, 0.97, 0.9], [0.95, 0.74, 0.42], giu), n2: mix2([0.86, 0.76, 0.6], [0.58, 0.34, 0.15], giu), n3: [1, 0.93, 0.75], ne: nb(0.25), al: 1 - ss(3, 4, X) }); });
        if (X > 1.8 && X < 11) for (const [x, sp] of [[6.3, 1], [10.6, -1]]) metti("collina", 3.0, x, 0.10, 1.75, { sp, lu3: 2, ne: nb(0.30 + 0.5 * ss(9.4, 10.8, X)), al: 1 - ss(10, 10.9, X) });
        /* il mare */
        const onde = (n, d, y, w, f, m) => { const passo = w * d * (1500 / 1600), giu2 = d < 1.4 ? 0.55 * (1 - ss(0.1, 0.95, q)) : 0; for (let i = 0; i < m; i++) metti(n, d, i * passo + 0.05 * Math.sin(q * 1.1 + f), y - giu2 + 0.012 * Math.sin(q * 2.2 + f), w, { lu3: 1.8, ne: nb(Math.max(0, (d - 1) * 0.11), kb), ...(q < 1.2 && d < 1.4 ? { ma: 9 } : {}) }); },
          vicine = [() => onde("onda2", 1.35, -0.62, 1.6, 2.1, 4), () => onde("onda1", 0.92, -0.92, 1.8, 3.3, 5)];
        if (X < 4.6) {
          metti("porto", 4.2, 5.4, 0.03, 1.55, { ne: nb(0.38, kb), sf: 0 }); metti("porto", 4.2, 11.5, 0.03, 1.55, { sp: -1, ne: nb(0.38, kb) });
          onde("onda2", 3.0, -0.26, 1.6, 0, 3);
          metti("gozzo", 2.3, 2.6 + 0.10 * q, -0.20 + 0.012 * Math.sin(q * 1.9), 0.30, { ne: nb(0.1, kb) });
          onde("onda1", 2.0, -0.42, 1.6, 1.3, 3);
          { const [a, b, z] = p(1.55, 3.15, 0.26 + 0.36); V.dis("vfascio", { c: [a, b, 0], s: [1.5 * z, 1.5 * z], an: q * 1.5, al: 0.75 * ss(0.9, 2.0, X) }); metti("lanterna", 1.55, 3.15, 0.12, 0.52, { tr: 0, ne: nb(0.05, kb) }); V.dis("vluce", { c: [a, b, 0], s: [0.22, 0.22], n1: [1, 0.85, 0.5], al: 0.9 * ss(0.9, 2.0, X) }); }
          if (X >= 1.7) vicine[0]();
          metti("scogli", 1.1, 2.12, -0.55, 1.15, { lu3: 1.4 });
          if (X >= 1.7) vicine[1]();
        }
        /* la città che sale, i caruggi, la piazza */
        /* lo stadio */
        if (X > 7.6) metti("stadio", 1.9, XF + 0.02, 0.0, 2.05, { tr: 1, lu3: 1.3, ne: nb(0.12 + 0.18 * fine) });
        if (X > 2.2 && X < 9.6) {
          const c = { tr: 1 };
          metti("caruggio1", 1, 4.12, 0.394, 1.55, c); metti("caruggio2", 1, 5.62, 0.394, 1.55, c);
          metti("piazza", 1, 7.42, 0.29, 2.1, c); metti("amici", 0.96, 7.62, -0.42 + 0.008 * Math.sin(q * 5), 1.2);
          { const [a, b] = p(1, 7.42, 0.0); if (Math.abs(a) < 1.3) V.dis("vluce", { c: [a, b, 0], s: [1.1, 0.8], n1: [1, 0.74, 0.36], al: 0.2 }); }
          [[4.35, 0.86, 1], [5.1, 0.44, -1], [5.95, 0.98, 1], [4.9, 1.35, 1]].forEach(([x, y, sp], i) => metti("panni1", 0.93, x, y + 0.006 * Math.sin(q * 2 + i) - (Math.abs(q - 5.2) < 0.5 && i === 1 ? 0.05 * Math.exp(-Math.max(0, q - 5.2) * 6) * (q > 5.2 ? 1 : 0) : 0), 0.95, { sp }));
          metti("arco", 0.7, 3.42, 0.8, 0.62, { lu3: 1.8 }); metti("arco", 0.7, 6.52, 0.8, 0.5, { sp: -1, lu3: 2.2 });
        }
        /* i pali: la palla ci passa in mezzo */
        if (X > 8.6 && X < 12) metti("acca", 1.15, 10.62, 0.02, 0.92);
        /* la palla, con la scia */
        if (q > VAI && q < 11.2) {
          const g = palla(q); for (const k of [4, 3, 2, 1, 0]) { const t = q - k * 0.035; if (t < VAI) continue; const [y] = palla(t), pr = q > 9.2 ? 1 - 0.45 * ss(9.2, 10.4, q) : 1, a = [bx(t) - (cx(q) - cx(t)) * 0.8, y - cy(q)]; V.dis("vpalla", { c: [a[0], a[1], 0], s: [0.12 * pr, 0.12 * pr], an: -t * 7.5, al: (k ? 0.05 : 1) * ss(VAI, VAI + 0.12, q) }); }
          const [t0, y0] = RB[g[1]], e = (q - t0) / 0.5; if (g[1] > 0 && g[1] !== 3 && g[1] < 7 && e < 1) V.dis("vanello", { c: [bx(t0) - (X - cx(t0)), y0 - 0.06 - Y, 0], s: [0.34, 0.10], an: e, n1: g[1] === 1 ? [0.7, 0.86, 1] : [1, 0.82, 0.45], al: 1 });
        }
        /* lui: all'inizio lancia la palla, alla fine è nello stadio */
        if (X < 1.7) { V.lui(-X * 1.0, 0, 1); vicine[0](); vicine[1](); } else if (X > 10.2) { const k = ss(10.9, 11.9, q); V.lui((XF - X) / 1.0 + 0, -0.5 * (1 - k), mix(0.9, 1, k)); }
        /* la gradinata davanti: salta */
        const na = 0.9 * (1 - ss(9.0, 10.3, q)) + 0.7 * ss(DUR - 1.05, DUR - 0.5, q), sal = 0.022 * Math.abs(Math.sin(q * 5.2));
        if (q > 9.0) { for (const [x, y, w, sp] of [[-0.52, -0.34, 0.46, 1], [0.50, -0.30, 0.44, 1]]) metti("bandiera", 1, XF + x, y - na * 1.3 + 0.02 * Math.sin(q * 3 + x * 9), w, { sh: "vbandiera", sp, ma: 9 }); metti("curva", 0.9, X - 0.03 * (XF - X), -0.76 + Y / 0.9 - na + sal, 1.72, { lu3: 1.3, ma: 9 }); }
        /* coriandoli */
        if (q > 10.1) CO.forEach(o => { const y = 1.2 - (((o.y * 2.5 + (q - 10) * 0.42 * o.v) % 2.5) + 2.5) % 2.5, x = o.x * 1.45 + 0.07 * Math.sin(q * o.v * 1.6 + o.f), viso = 1 - ss(0.75, 1.15, Math.hypot(x / 0.24, (y - 0.42) / 0.30)); V.dis("vpetalo", { c: [x, y, 0], s: [o.s * 1.25, o.s * 1.6], an: o.f + q * o.v * 1.5, gi2: q * 3 * o.v + o.f, n1: o.c, al: ss(10.1, 10.9, q) * (1 - ss(DUR - 2.4, DUR - 1.4, q)) * (1 - viso) }); });
      }
    };
  }
/*<anna*/
  /* ANNA, La Spezia. Si guida: la macchina rosa sulla passeggiata Morin con la doppia fila di palme, le Apuane di marmo, il castello San Giorgio; il ponte Thaon di Revel è aperto e lo si salta; la galleria, le case delle Cinque Terre, e in fondo alla strada lei, davanti al disco del papà dj. Il colore è il rosa della sua pelliccia */
  {
    const DUR = 15.8, YH = 0.13, HC = 0.5, G0 = 23, G1 = 30.5, T0 = 39, T1 = 53, FINE = 78;
    /* la strada: ogni punto dello schermo sa quanto è lontano (z) e a che metro della strada sta (W) */
    const TERRA = `uniform float di,be,yh,hc;float h1(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}`;
    SHADER.vasfalto = MACCHIA + TERRA + `uniform vec3 k0,k1;uniform vec2 gap,ma2;uniform float so,no;void main(){float m=mac();if(m<0.)discard;float y=yh-P.y;if(y<.0015)discard;float z=hc/y,W=z+di,X=(P.x-be*z*z*.0016)*z;float fo=exp(-z*.055),aa=clamp(z*z*.004+.006,.004,.25);
/* mare: fasce d'oro e rosa sotto al sole */float on=sin(W*5.+2.*sin(X*1.7+T*.8))*.5+.5,on2=sin(W*13.-T*1.6+X*3.)*.5+.5;vec3 mare=mix(k1*.42,k1*.95,on*.55+.2);mare=mix(mare,vec3(1.,.86,.62),so*exp(-abs(P.x)*(3.4+2.*on2))*(.25+.75*on2));mare+=vec3(1.,.8,.9)*step(.985,h1(floor(vec2(X*9.,W*7.))))*(.5+.5*sin(T*5.+W*9.))*fo*.6;
float mezzo=step(ma2.x,W)*step(W,ma2.y);float vuoto=smoothstep(gap.x,gap.x+.05,W)*smoothstep(gap.y,gap.y-.05,W);
/* asfalto lucido */vec3 c=mix(vec3(.17,.07,.14),vec3(.27,.12,.22),h1(floor(vec2(X*46.,W*22.)))*.5);c+=k0*.20*exp(-abs(P.x)*2.6)*(.6+.4*on2);float rg=step(.5,fract(W*.28));c=mix(c,vec3(1.,.95,.9),smoothstep(.034+aa*.4,.03,abs(X))*rg);c=mix(c,vec3(1.,.95,.9),smoothstep(.02+aa*.4,.015,abs(abs(X)-.80)));
/* cordolo bianco e rosa, poi il marciapiede a losanghe */float cu=step(.5,fract(W*.7));vec3 cor=mix(vec3(1.,.97,.95),vec3(.93,.18,.56),cu);float a=abs(X);c=mix(c,cor,smoothstep(.88-aa*.2,.88+aa*.2,a));vec2 g=vec2(X*1.5+W*.5,X*1.5-W*.5);float lo=step(.5,fract(g.x*.9))==step(.5,fract(g.y*.9))?1.:0.;vec3 ma3=mix(vec3(1.,.90,.88),vec3(.93,.66,.76),lo*fo);ma3=mix(ma3,vec3(.97,.78,.83),1.-fo);c=mix(c,ma3,smoothstep(1.0-aa*.2,1.0+aa*.2,a));
float lar=mix(2.5,1.02,mezzo);float fuori=smoothstep(lar-aa*.3,lar+aa*.3,a);c=mix(c,vec3(1.,.98,.96),smoothstep(.10+aa*.3,.06,abs(a-lar)));vec3 verde=mix(vec3(.50,.10,.32),vec3(.32,.05,.24),h1(floor(vec2(X*6.,W*6.))));vec3 lat=mix(mare,verde,step(0.,X)*(1.-mezzo)*(1.-no));c=mix(c,lat,fuori);c=mix(c,mare,vuoto);c*=mix(1.,.50,no);c=mix(k0,c,fo);gl_FragColor=vec4(c,1.);}`;
    /* galleria: muro di roccia con l'arco, e dentro le luci rosa */
    SHADER.vgalleria = MACCHIA + TERRA + `uniform vec2 tu;uniform vec3 k0;void main(){float m=mac();if(m<0.)discard;vec2 d=vec2(P.x,P.y-yh);float R=1.42,z0=tu.x-di,z1=tu.y-di;vec3 c=vec3(0.);float A=0.;
if(z0>.04){vec2 q=vec2(d.x*z0,d.y*z0+hc);float r=length(q);if(r>R||q.y<0.){if(q.y<0.)discard;float top=5.2-.5*abs(q.x)*.5+.5*sin(q.x*1.3)+.25*sin(q.x*3.7);if(q.y>top)discard;float ro=h1(floor(vec2(q.x*2.2+sin(q.y*2.),q.y*3.+sin(q.x*1.7))));c=mix(vec3(.20,.06,.16),vec3(.55,.24,.38),ro*.8)*(.55+.45*q.y/5.);float a=atan(q.y,q.x);if(r<R+.34){float b=step(.06,fract(a*6.));c=mix(vec3(.55,.34,.42),mix(vec3(1.,.93,.88),vec3(.95,.72,.80),step(.5,fract(a*3.))),b);}if(r<R+.05)c=vec3(1.,.45,.78);c=mix(c,k0,1.-exp(-z0*.045));gl_FragColor=vec4(c,1.);return;}}
/* dentro */float aq=dot(d,d),bq=d.y*hc,z=(-bq+sqrt(max(0.,bq*bq+aq*(R*R-hc*hc))))/max(aq,1e-5);bool terra=false;if(d.y<0.&&hc/(-d.y)<z){z=hc/(-d.y);terra=true;}if(z>z1)discard;float W=z+di;vec2 q=vec2(d.x*z,d.y*z+hc);float a=atan(q.y,q.x);float an=exp(-pow(fract(W*.42)-.5,2.)*190.);
if(terra){float X=q.x;c=vec3(.10,.03,.08);c=mix(c,vec3(1.,.95,.9),smoothstep(.045,.03,abs(X))*step(.5,fract(W*.28)));c=mix(c,mix(vec3(1.),vec3(.93,.18,.56),step(.5,fract(W*.7))),step(.9,abs(X))*.8);c+=vec3(1.,.25,.62)*an*.5+vec3(1.,.7,.86)*exp(-pow((abs(X)-.5)*5.,2.))*.22;}
else{c=mix(vec3(.16,.04,.13),vec3(.26,.08,.20),step(.5,fract(a*5.+floor(W*2.)*.5)));c+=vec3(1.,.24,.62)*an*1.5+vec3(1.,.85,.94)*smoothstep(.75,1.,an);c+=vec3(1.,.62,.84)*smoothstep(.05,.0,abs(abs(a-1.5708)-.62)-.012)*1.1;}
c*=exp(-z*.10)*1.15;c=mix(c,vec3(1.,.80,.88),smoothstep(7.,0.,z1-z)*(terra?.3:.75)*step(z1,24.));A=1.;gl_FragColor=vec4(c*A,A);}`;
    /* luccichio a quattro punte */
    SHADER.vbrilla = MACCHIA + `uniform vec3 n1;void main(){float m=mac();if(m<0.)discard;vec2 q=abs(u);float s=smoothstep(.06,.0,q.x*q.y*6.)*smoothstep(1.,.15,length(u));float a=al*(s+.5*exp(-dot(u,u)*16.));gl_FragColor=vec4(mix(n1,vec3(1.),s)*a,a*.5);}`;
    /* il disco del papà dj, nero e rosa, che gira */
    SHADER.vvinile = MACCHIA + `uniform float an;void main(){float m=mac();if(m<0.)discard;float r=length(u),a=atan(u.y,u.x);float A=smoothstep(1.,.985,r)*al;if(A<.004)discard;float so=.5+.5*sin(r*150.);vec3 c=mix(vec3(.95,.24,.60),vec3(1.,.62,.82),.5+.5*u.y);c*=.80+.20*so;float ri=pow(abs(cos(a-1.0+.1*sin(T*.5))),18.)+.6*pow(abs(cos(a+.5)),26.);c+=vec3(1.,.85,.94)*ri*(.35+.25*so);c=mix(c,vec3(1.,.80,.42),smoothstep(.02,.0,abs(r-.97)-.012));c*=1.-.3*smoothstep(.012,.0,abs(r-.72)-.003);vec3 e=mix(vec3(1.,.97,.95),vec3(.96,.80,.50),step(.5,fract(a*.9549+an)));c=mix(c,e,smoothstep(.34,.33,r));c=mix(c,vec3(.1,.02,.07),smoothstep(.04,.03,r));gl_FragColor=vec4(c*A,A);}`;
    const met = corsa([[0, 0], [1.5, 0.2], [2.4, 4], [5.1, 20.5], [6.4, 31.5], [7.6, 39.5], [9.0, 52], [10.6, 63], [12.0, 69.2], [13.1, 70.4], [DUR, 70.6]]),
      curva = corsa([[0, 0], [2.6, 0], [3.8, 5], [5.0, 0], [7.2, -2], [9.2, 0], [10.3, -7], [11.6, 0], [DUR, 0]]);
    const su = scala([[0, "#f7dbe6"], [12, "#b04a90"], [26, "#7a2a78"], [39, "#3a1250"], [52, "#16081f"], [62, "#1c0a28"], [69, "#7a2a78"], [70.6, "#f0a6c8"]]),
      me = scala([[0, "#fbe7ec"], [12, "#f08aba"], [26, "#d8589c"], [39, "#8a2a78"], [52, "#3a1248"], [62, "#4a1658"], [69, "#e070ac"], [70.6, "#f9cfe0"]]),
      gi = scala([[0, "#fff3ea"], [12, "#ffd0a8"], [26, "#ffab98"], [39, "#e0689a"], [52, "#7a2a70"], [62, "#a03a80"], [69, "#ffb8b4"], [70.6, "#fff0ea"]]);
    const h = (i, k) => Math.abs((Math.sin(i * 12.9 + k * 78.2) * 43758.5) % 1);
    /* le cose lungo la strada: [disegno, x, metro, larghezza, quanto affonda, verso] */
    const COSE = [];
    for (let i = 0; i < 13; i++) { const w = 2.5 + i * 1.75; if (w < G0 - 1.2) { COSE.push([i % 2 ? "palma1" : "palma2", -1.75, w, 1.5, 0, 1], [i % 2 ? "palma2" : "palma1", 1.75, w + 0.5, 1.5, 0, -1]); if (i % 2) COSE.push(["lume", -1.2, w + 0.9, 0.34, 0, 1], ["lume", 1.2, w + 0.9, 0.34, 0, 1]); } }
    for (let i = 0; i < 6; i++) COSE.push(["barca", -3.9 - 0.9 * h(i, 3), 5 + i * 3.1, 2.0, 0.12, i % 2 ? 1 : -1]);
    COSE.push(["ponte", -1.9, G0 - 0.6, 2.3, 0, 1], ["ponte", 1.9, G0 - 0.6, 2.3, 0, -1], ["ponte", -1.9, G1 + 0.6, 2.3, 0, 1], ["ponte", 1.9, G1 + 0.6, 2.3, 0, -1]);
    for (let i = 0; i < 2; i++) COSE.push(["palma1", -1.6, 33 + i * 2.4, 1.5, 0, 1], ["palma2", 1.6, 33.6 + i * 2.4, 1.5, 0, -1]);
    [[-3.5, 56.2, 4.6, 1], [3.6, 57.8, 4.8, -1], [-3.7, 59.6, 5.2, 1], [3.8, 61.6, 5.4, -1], [-3.8, 63.6, 5.4, 1], [3.9, 66, 5.4, -1], [-3.9, 67.6, 5.2, 1]].forEach(([x, w, l, s]) => COSE.push(["case", x, w, l, 0.35, s]));
    COSE.push(["scoglio", 2.3, 55.4, 1.3, 0.1, 1], ["scoglio", -2.2, 62.4, 1.2, 0.1, -1]);
    for (let i = 0; i < 4; i++) COSE.push(["lume", -1.2, 54.5 + i * 3, 0.34, 0, 1], ["lume", 1.2, 55.5 + i * 3, 0.34, 0, 1]);
    COSE.push(["cassa", -1.28, 73.2, 0.72, 0, 1], ["cassa", 1.28, 73.2, 0.72, 0, -1]);
    const ST = Array.from({ length: 44 }, (_, i) => ({ x: 1.4 * (h(i, 1) - 0.5), y: h(i, 2), s: 0.02 + 0.045 * h(i, 3) ** 2, f: 6.3 * h(i, 4), v: 0.5 + h(i, 5) })), CU = Array.from({ length: 30 }, (_, i) => ({ x: 1.45 * (h(i, 6) - 0.5), y: h(i, 7), s: 0.012 + 0.016 * h(i, 8), v: 0.6 + h(i, 9), f: 6.3 * h(i, 10), c: [[1, 0.52, 0.77], [1, 0.9, 0.95], [0.93, 0.19, 0.56], [0.96, 0.8, 0.45]][i % 4] }));
    VIAGGI.anna = {
      DUR, chiude: DUR - 2.1, ogg: { t: "specchio", w: 1.3, gi: 0.5, an: -0.25, y: -0.5, lu: [1, 0.5, 0.78] }, luogo: "anna-", quinte: ["palma1", "palma2", "lume", "barca", "apuane", "colle", "ponte", "case", "scoglio", "pesce", "cassa", "cruscotto", "specchio"], nuvole: ["nuv1", "nuv2", "nuv3"],
      sole: [0, 0.33],
      disegna(q, V) {
        const D = met(q), be = curva(q), sal = Math.sin(Math.PI * ss(5.15, 6.45, q)), via = ss(1.25, 2.5, q), ar = ss(11.5, 12.9, q), hc = HC + 0.62 * sal, yh = YH - 0.22 * sal + 0.004 * Math.sin(q * 23) * via * (1 - ar) + mix(-0.3, 0, via) - 0.18 * ar, notte = ss(34, 52, D) * (1 - ss(66, 70.5, D));
        const dq = (n, x, y, w, o = {}) => { const W = w, H = w * V.asp(n); if (Math.abs(x) - W / 2 > 0.78 || Math.abs(y) - H / 2 > 1.16) return; V.dis("vquinta", { t: V.X[n], c: [x, y, 0], s: [W / 2, H / 2], sf: 0, sp: 1, tr: 0, tn: [1, 1, 1], ne: [0, 0, 0, 0], fo2: 0, pd: [0, 1], lu3: 1, svela: 1, sve: [0, 0.5, 1, 1.3], ...o }); };
        const k0 = gi(D), k1 = me(D), k2 = su(D), spost = -be * 0.03;
        /* il sole basso sul golfo: all'inizio sta dietro di lei, poi è in fondo alla strada */
        const sy = mix(0.33, yh + 0.13 - 0.016 * D, via), sr = mix(0.5, 0.3, via);
        V.dis("vcielo", { c: [0, 0, 0], s: [0.72, 1.1], k0, k1: k0.map((v, i) => mix(v, k1[i], 0.35)), k2: k1, k3: k2, st: notte, gl: D * 0.01, so: [spost, sy, sr, 1 - ss(20, 33, D)] });
        if (D < T0 + 1) [["nuv1", -0.35, 0.58, 0.8, 1], ["nuv2", 0.42, 0.42, 0.7, -1], ["nuv3", 0.1, 0.86, 0.9, 1]].forEach(([n, x, y, w, sp], i) => V.dis("vnuvola", { t: V.X[n], c: [x * (1 + 0.012 * D) + spost, y + yh - YH + 0.004 * D, 0], s: [w / 2, (w * V.asp(n)) / 2], sp, sf: 0, sc: 0, n1: [1, 0.90, 0.93], n2: mix2([0.97, 0.66, 0.78], [0.62, 0.24, 0.52], ss(4, 24, D)), n3: [1, 0.86, 0.66], ne: [...k1, 0.25], al: 0.95 * (1 - ss(28, 37, D)) * ss(-1, 0.1 + i * 0.02, D) }));
        const nb = (k, c = k0) => [...c, k];
        if (D < T0 + 1) { const g = 1 + 0.008 * D; dq("apuane", -0.18 + spost * 1.2, yh + 0.13 * g, 1.9 * g, { ne: nb(0.28) }); dq("colle", 0.56 + 0.006 * D + spost * 1.6, yh + 0.2 * g, 0.98 * g, { ne: nb(0.16), sp: 1, tr: 1 }); }
        else dq("apuane", 0.1 + spost, yh + 0.09, 1.5, { ne: nb(0.55, k1) });
        /* il disco in fondo alla strada: sale e diventa il suo sole */
        if (D > 54) { const s = ss(10.2, 12.6, q); V.dis("vluce", { c: [0, mix(yh, 0.36, s), 0], s: [0.55 + 0.6 * s, 0.55 + 0.6 * s], n1: [1, 0.45, 0.74], al: 0.55 * ss(54, 62, D) }); V.dis("vvinile", { c: [spost * (1 - s), mix(yh + 0.02, 0.36, s), 0], s: [mix(0.07, 0.56, s), mix(0.07, 0.56, s)], an: -q * 0.5 }); }
        V.dis("vasfalto", { c: [0, (yh - 1.1) / 2, 0], s: [0.72, (yh + 1.1) / 2], di: D, be, yh, hc, k0, k1, gap: [G0, G1], ma2: [G0 - 1.6, G1 + 1.6], so: 1 - ss(30, 45, D) + ss(66, 70, D), no: notte });
        /* dal più lontano al più vicino, la galleria sta in mezzo */
        const metti = ([n, x, w, l, giu, sp]) => { const z = w - D; if (z < 0.34 || z > 26) return; const W = l / z, H = W * V.asp(n), cx = x / z + be * z * 0.0016; if (Math.abs(cx) - W / 2 > 0.8) return; dq(n, cx, yh - hc / z - giu / z + H / 2, W, { sp, tr: n === "case" ? 1 : 0, ne: nb(0.9 * (1 - Math.exp(-z * 0.055)), notte > 0.5 ? k1 : k0), al: ss(0.34, 0.6, z) * (1 - ss(22, 26, z)), tn: [1, 1, 1].map(v => v * (1 - (n === "lume" || n === "cassa" ? 0 : 0.28) * notte)) }); };
        const L = COSE.filter(c => c[2] > D).sort((a, b) => b[2] - a[2]), dopo = L.filter(c => c[2] > T1), prima = L.filter(c => c[2] < T0);
        if (D > T0 - 8) dopo.forEach(metti);
        if (D > T0 - 26 && D < T1 - 0.05) V.dis("vgalleria", { c: [0, 0, 0], s: [0.72, 1.1], di: D, be: 0, yh, hc, tu: [T0, T1], k0 });
        prima.forEach(metti);
        /* i pesci saltano mentre si vola sul mare */
        if (q > 5 && q < 6.8) [[-0.36, 5.1, 0.30, 1], [0.34, 5.4, 0.36, -1], [-0.12, 5.75, 0.22, 1]].forEach(([x, t, w, sp]) => { const k = (q - t) / 1.0; if (k > 0 && k < 1) { dq("pesce", x + 0.22 * sp * (0.5 - k) * -1, -0.62 + 2.6 * k * (1 - k), w, { sp: -sp }); for (let i = 0; i < 4; i++) V.dis("vbrilla", { c: [x + 0.13 * Math.cos(i * 2.1 + k * 3), -0.62 + 2.6 * k * (1 - k) + 0.12 * Math.sin(i * 2.1), 0], s: [0.05, 0.05], n1: [1, 0.7, 0.86], al: Math.sin(k * 3.14) }); } });
        /* lei: scivola giù quando si sale in macchina, e alla fine è lei in fondo alla strada */
        if (q < 2.4) { const k = ss(1.05, 2.2, q); V.lui(0, -2.1 * k * k, 1 + 0.25 * k); } else if (q > 11.2) { const k = ss(11.4, 13.1, q); V.lui(0, -1.5 * (1 - k), mix(0.8, 1, k)); }
        if (q > 11.2 || q < 2.2) { const k = q < 3 ? ss(0.5, 1.1, q) * (1 - ss(1.3, 2.1, q)) : ss(11.9, 13.0, q) * (1 - ss(DUR - 1.05, DUR - 0.5, q)); [["nuv3", -0.36, -0.66, 1.05, 1], ["nuv1", 0.38, -0.68, 1.05, -1], ["nuv2", 0.0, -0.86, 1.25, 1]].forEach(([n, x, y, w, sp], i) => V.dis("vnuvola", { t: V.X[n], c: [x + 0.012 * Math.sin(q + i * 2), y - 0.95 * (1 - k), 0], s: [w / 2, (w * V.asp(n)) / 2], sp, sf: 0, sc: 0, n1: [1, 0.95, 0.97], n2: [0.97, 0.62, 0.80], n3: [1, 0.88, 0.70], ne: [1, 0.8, 0.88, 0.1], al: 1, ma: 9 })); }
        /* la macchina: cofano, volante, mani; lo specchietto coi fili di perle che dondolano */
        const au = ss(1.35, 2.45, q) * (1 - ss(11.3, 12.5, q)), tre = 0.004 * Math.sin(q * 31) + 0.003 * Math.sin(q * 47);
        if (au > 0.003) { dq("cruscotto", 0.012 * be * 0.3, -0.66 - 1.15 * (1 - au) - 0.07 * sal + tre, 1.52, { ma: 9 }); dq("specchio", 0.21 + 0.008 * Math.sin(q * 2.3) - 0.01 * be * 0.2, 0.84 + 0.75 * (1 - au) + tre * 0.7, 0.5, { ma: 9 }); }
        /* luccichii e cuori di carta */
        ST.forEach(o => { const a = Math.max(0, Math.sin(q * o.v * 2.6 + o.f)) ** 3, y = 1.05 - 1.15 * o.y; V.dis("vbrilla", { c: [o.x, y, 0], s: [o.s, o.s], n1: [1, 0.72, 0.87], al: a * (0.35 + 0.65 * Math.max(notte, ar)) * (Math.hypot(o.x / 0.34, (y - 0.3) / 0.42) < 1 && q > 11 ? 0 : 1) }); });
        const fe = ss(11.8, 12.8, q) * (1 - ss(DUR - 2.4, DUR - 1.4, q)) + (1 - ss(1.6, 2.6, q)) * ss(0.5, 1, q);
        if (fe > 0.01) CU.forEach(o => { const y = 1.2 - (((o.y * 2.5 + q * 0.34 * o.v) % 2.5) + 2.5) % 2.5, x = o.x + 0.07 * Math.sin(q * o.v * 1.4 + o.f), viso = 1 - ss(0.75, 1.15, Math.hypot(x / 0.46, (y - 0.28) / 0.5)); V.dis("vpetalo", { c: [x, y, 0], s: [o.s * 0.7, o.s * 2.4], an: o.f + q * o.v, gi2: q * 2 * o.v + o.f, n1: o.c, al: fe * (1 - viso) }); });
      }
    };
  }
/*anna>*/
/*<Juli*/  /* JULI, nella luce della sua carta (Luca, 1 gen 2027: "più contestualizzata ai tratti della carta", "dai più verso la carta"). Film in 3D: la stanza coi mobili scansionati nei musei (CC0) e le corde d'oro tese, la fisarmonica rossa sulla sedia, si entra nel mantice, la valle vera di Gignod con la neve di lacca, poi la festa sotto al Cervino (quote SRTM; contains modified Copernicus Sentinel data 2026). Il cielo del film è lo sfondo vero della carta, con le corde già al loro posto: quando si chiude combaciano. Lui è sempre la foto ufficiale */
  {
    const DA = 0.35, DURA = 10.2, DUR = DA + DURA;
    VIAGGI.juli = {
      DUR, chiude: DUR - 2.1, ogg: { t: "fisarmonica", w: 1.75, gi: 0.45, an: -0.2, x: 0.45, y: -0.62, lu: [1, 0.66, 0.42] }, luogo: "juli-", quinte: ["fisarmonica"], nuvole: [], sole: [0, 0.1], film: { f: "juli2.mp4", da: DA, dura: DURA },
      disegna(q, V) {
        V.dis("vfilm", { t: V.X.film, c: [0, 0, 0], s: [0.705, 1.085] });
        if (q < 2) { const k = ss(0.75, 1.75, q); V.lui(0, -2.2 * k * k, 1 + 0.2 * k); } else if (q > DUR - 2.1) V.lui(0, 0, 1, ss(DUR - 2.1, DUR - 1.3, q));
      }
    };
  }
/*Juli>*/
  SHADER.vsfera = MACCHIA + `void main(){float m=mac();if(m<0.)discard;float r=length(u);float A=smoothstep(1.,.965,r)*al;if(A<.004)discard;vec3 c=mix(vec3(.93,.94,1.),vec3(.72,.76,.98),smoothstep(-.3,1.,dot(u,vec2(-.6,-.7))));for(int i=0;i<5;i++){float f=float(i);vec2 o=vec2(sin(f*2.4+.5),cos(f*3.7+1.))*.55;float z=.10+.07*sin(f*5.);c=mix(c,vec3(.68,.72,.95),.7*smoothstep(z+.03,z-.03,length(u-o)));}gl_FragColor=vec4(c*A,A);}`;
/*<Tre*/
  /* ULTIMO, MACELLO, 18K (Luca, 1 gen 2027: "converti", "dai più verso la carta"). Il cielo è sempre lo sfondo della carta: qui il disegno d'oro entra proprio nella storia. Ultimo: le orbite portano al suo quartiere, che è un pianeta. Macello: i raggi d'oro sono il corridoio della scuola. 18K: l'oro fuso cola, ti segue giù per il muro e torna al suo posto */
  {
    SHADER.vgira = MACCHIA + `uniform sampler2D t;uniform float an;uniform vec4 ne;void main(){float m=mac();if(m<0.)discard;float c=cos(an),s=sin(an);vec2 q=mat2(c,-s,s,c)*u*1.4143;if(max(abs(q.x),abs(q.y))>1.)discard;vec4 k=texture2D(t,vec2(q.x,-q.y)*.5+.5);float A=k.a*al*smoothstep(0.,.02,m);if(A<.004)discard;vec3 o=mix(k.rgb/max(k.a,.001),ne.rgb,ne.w);gl_FragColor=vec4(o*A,A);}`;
    /* sfere di lacca, d'oro o del colore vivo */
    SHADER.vmondo = MACCHIA + `uniform vec3 n1;uniform float an,gl;void main(){float m=mac();if(m<0.)discard;float r=length(u);float A=smoothstep(1.,.97,r)*al;if(A<.004)discard;float z=sqrt(max(0.,1.-r*r));vec2 n=u/max(z,.25);vec3 o=gl<.5?lac(n*.55,.3+an*.1,.14,0.):lac(n*.5,.3,.2,1.);if(gl>1.5){float l=clamp(dot(vec3(u,z),normalize(vec3(-.5,.6,.7))),0.,1.);o=n1*(.25+.85*l)+.7*pow(l,24.);}o*=.55+.45*smoothstep(1.05,.45,length(u-vec2(-.25,.3)));gl_FragColor=vec4(o*A,A);}`;
    /* un anello d'oro attorno: pd = mezzi assi, an = quanto è piegato, gl = 0 tutto, 1 solo davanti, -1 solo dietro */
    SHADER.vorbita = MACCHIA + `uniform vec2 pd;uniform float an,gl,sc;void main(){float m=mac();if(m<0.)discard;float c=cos(an),s=sin(an);vec2 q=mat2(c,-s,s,c)*(P.xy-vec2(0.,sc));if(gl*q.y>0.)discard;float l=length(q/pd),g=length(q/(pd*pd))/max(l,.001),d=abs(l-1.)/max(g,.001);float w=.0055+.004*smoothstep(.0,-pd.y,q.y);float A=smoothstep(w,w*.45,d)*al;if(A<.01)discard;float h=.5+.5*sin(atan(q.y,q.x)*3.+T*.7);vec3 o=mix(vec3(.62,.36,.08),vec3(1.,.86,.50),h*.7+.3*smoothstep(w,0.,d));gl_FragColor=vec4(o*A,A);}`;
    /* l'oro fuso della carta, con lo stesso bordo: sc = quanto è sceso */
    SHADER.vcola = MACCHIA + `uniform float sc,gl;float bo(float x){float g=.5*sin(x*4.3+1.)+.28*sin(x*9.7+2.)+.16*sin(x*17.);return .70-.62*g*(1.+.35*gl)+.05*sin(T*.8+x*6.)+.10*gl*sin(x*31.+1.)*sin(x*7.)-sc;}float h(vec2 p){float x=p.x*3.4+.5*sin(p.y*1.3+T*.25);float f=sin(x*2.+1.2*sin((p.y+sc)*.9-T*.3))*.5+.5,b=p.y-bo(p.x);return .06*f+.07*min(b*7.,1.)+.012*sin((p.y+sc)*6.+f*4.);}void main(){float m=mac();if(m<0.)discard;float b=P.y-bo(P.x);float A=smoothstep(-.007,.007,b)*al;float om=smoothstep(-.16,0.,b)*(1.-A)*.38*al;if(A+om<.004)discard;float e=.006,k=h(P.xy);vec2 g=-vec2(h(P.xy+vec2(e,0.))-k,h(P.xy+vec2(0.,e))-k)/e*.55;vec3 o=lac(g,.35+.05*sin(P.y*3.+T*.3),.12,0.);o=o*1.25+vec3(.07,.06,.02);float l=smoothstep(.02,.95,dot(o,vec3(.45,.45,.1)));o=mix(mix(vec3(.38,.20,.04),vec3(.80,.53,.15),smoothstep(0.,.5,l)),vec3(1.,.88,.52),smoothstep(.45,1.,l));gl_FragColor=vec4(o*A,A+om);}`;
    /* la vernice bianca in basso, quella della carta: scende per far partire il viaggio e risale alla fine. sc = quanto è alta */
    SHADER.vlatte = MACCHIA + `uniform float sc;float bo(float x){return sc+.045*sin(x*5.+.6)+.03*sin(x*11.+2.)+.34*pow(abs(x)/.7,5.)+.012*sin(T*.9+x*7.);}float h(vec2 p){float b=bo(p.x)-p.y;return .10*sqrt(clamp(b*5.,0.,1.))+.02*sin(p.x*9.+2.*sin(p.y*4.+T*.4))+.014*sin(p.y*13.+p.x*5.);}void main(){float m=mac();if(m<0.)discard;float b=bo(P.x)-P.y,A=smoothstep(-.006,.006,b)*al,om=smoothstep(-.09,0.,b)*(1.-A)*.32*al;if(A+om<.004)discard;float e=.006,k=h(P.xy);vec2 g=-vec2(h(P.xy+vec2(e,0.))-k,h(P.xy+vec2(0.,e))-k)/e*.9;vec3 o=lac(g,.3,.24,1.);gl_FragColor=vec4(o*A,A+om);}`;
    const ORO = [0, 0, 1, 0], latte = (V, y, al = 1) => V.dis("vlatte", { c: [0, 0, 0], s: [0.72, 1.1], sc: y, ve: ORO, ma: 9, al });
    /* il corridoio: i raggi d'oro della carta, visti da dentro, sono le righe del pavimento e dei muri. di = quanta strada */
    SHADER.vraggi = MACCHIA + `uniform float di,sc,gl;uniform vec2 pd;void main(){float m=mac();if(m<0.)discard;vec2 q=P.xy-pd;float ax=abs(q.x)/.62,ay=(q.y>0.?q.y/1.02:-q.y/.72);float w=max(ax,ay),z=1./max(w,.02),mu=step(ay,ax);float t=mu>.5?q.y/max(abs(q.x),.001)*.62:q.x/max(abs(q.y),.001)*(q.y>0.?1.02:.72);float W=z+di;float n=mu>.5?9.:8.;float f=abs(fract(t*n*.5+.5)-.5)*2.;float ra=smoothstep(.80,.93,f);float gx=(f-.5)*.5*sign(fract(t*n*.5+.5)-.5);vec3 o=lac(mu>.5?vec2(.5*sign(q.x),gx):vec2(gx,-.5*sign(q.y)),.3+t*.2,.22,1.);vec3 g=lac(vec2(gx*2.,.2)+.3*sin(W*2.),.4+W*.1,.12,0.);g=min(g*vec3(1.,.90,.74)+vec3(.13,.062,.010),vec3(1.12,.80,.36));o=mix(o,g,ra);if(q.y<0.&&mu<.5){float ch=mod(floor(t*2.5+20.)+floor(W*1.25),2.);o=mix(o,vec3(.045,.038,.034),ch*(1.-ra)*.95);}float ba=abs(fract(W*.5)-.5)*2.;o=mix(o,vec3(.04,.034,.03),smoothstep(.90,.93,ba)*step(.5,mu+step(0.,q.y)));o*=mix(1.,.72,mu);o*=exp(-max(z-1.2,0.)*gl);o=mix(o,vec3(.03,.026,.024),smoothstep(7.,13.,z));float A=al*smoothstep(0.,.02,m);gl_FragColor=vec4(o*A,A);}`;
    /* la luce dell'oggetto che esce dalla carta: bagliore, raggi, schegge */
    SHADER.vraggiera = MACCHIA + `uniform vec3 n1;uniform float an;void main(){float r=length(u),a=atan(u.y,u.x)+an;float ra=pow(max(0.,sin(a*5.+1.3*sin(a*2.))),6.)*.8+pow(max(0.,sin(a*13.-an*4.)),14.)*.7;float g=exp(-r*r*7.)*1.1+ra*exp(-r*3.2)*.9;g*=smoothstep(1.,.55,r)*al;float A=min(g*.5,.7);gl_FragColor=vec4((n1*1.15+.4*exp(-r*r*18.))*min(g*1.15,1.1),A);}`;
    const q0 = (V, n, x, y, w, o = {}) => { const H = w * V.asp(n); if (Math.abs(x) - w / 2 > 0.78 || Math.abs(y) - H / 2 > 1.16) return; V.dis("vquinta", { t: V.X[n], c: [x, y, 0], s: [w / 2, H / 2], sf: 0, sp: 1, tr: 0, tn: [1, 1, 1], ne: [0, 0, 0, 0], fo2: 0, pd: [0, 1], lu3: 1, svela: 1, sve: [0, 0.5, 1, 1.3], ...o }); };
    /* gira su sé stesso: il quadrato deve contenere tutta la figura, quindi il lato è 1,42 volte */
    const g0 = (V, n, x, y, w, an, o = {}) => { const r = w / 2, H = r * V.asp(n); V.dis("vgiro", { t: V.X[n], c: [x, y, 0], s: [Math.hypot(r, H), Math.hypot(r, H)], pd: [Math.hypot(r, H) / r, Math.hypot(r, H) / H], an, ne: [0, 0, 0, 0], al: 1, ...o }); };
    SHADER.vgiro = MACCHIA + `uniform sampler2D t;uniform float an;uniform vec2 pd;uniform vec4 ne;void main(){float m=mac();if(m<0.)discard;float c=cos(an),s=sin(an);vec2 q=mat2(c,-s,s,c)*u*pd;if(max(abs(q.x),abs(q.y))>1.)discard;vec4 k=texture2D(t,vec2(q.x,-q.y)*.5+.5);float A=k.a*al*smoothstep(0.,.02,m);if(A<.004)discard;vec3 o=mix(k.rgb/max(k.a,.001),ne.rgb,ne.w);gl_FragColor=vec4(o*A,A);}`;
    const cielo = (V, l) => V.dis("vcielo", { c: [0, 0, 0], s: [0.72, 1.1], k0: [l, l, l], k1: [l, l, l], k2: [l, l, l], k3: [l, l, l], st: 0, gl: 0, so: [0, 0, 0, 0] });

    { const DUR = 13.6, O = [[0.86, 0.50, -0.35, 0.10, 0.9, 0], [1.16, 0.70, -0.35, 0.13, 0.62, 1], [1.5, 0.92, -0.35, 0.085, 0.45, 2], [0.62, 0.36, -0.35, 0.06, 1.2, 0]];
      VIAGGI.ultimo = { DUR, chiude: DUR - 2.1, ogg: { t: "sanba", w: 1.5, gi: 1.6, x: 0.55, y: -0.7 }, luogo: "ultimo-", quinte: ["sanba"], nuvole: [], sole: [0, 0.2],
        disegna(q, V) {
          const no = ss(2.6, 4.6, q) * (1 - ss(8.3, 9.8, q)), arr = ss(1.1, 3.1, q), par = ss(9.0, 11.0, q);
          cielo(V, 0.72 - 0.5 * no);
          /* stelle d'oro */
          for (let i = 0; i < 26; i++) { const a = no * Math.max(0, Math.sin(q * (1.1 + (i % 5) * 0.3) + i * 1.7)) ** 2; if (a > 0.02) V.dis("vbrilla", { c: [-0.68 + ((i * 0.618) % 1) * 1.36, 1.02 - ((i * 0.377) % 1) * 1.25, 0], s: [0.03 + 0.02 * (i % 3), 0.03 + 0.02 * (i % 3)], n1: [1, 0.84, 0.5], al: a }); }
          const R = mix(mix(0.03, 0.80, arr * arr), 0.045, par), X = mix(mix(0.34, 0, arr), -0.42, par), Y = mix(mix(0.62, -0.72, arr), 0.60, par), an = -0.9 - 4.55 * ss(1.5, 10.6, q) * 1.0 - 0.1 * q;
          const giro = (o, i, d) => { const k = mix(0.55, 1, arr) * (1 + 0.5 * arr * (1 - par)), yc = mix(0.3, mix(-0.5, 0.3, par), arr), a = ss(0.3, 1.0, q) * (1 - ss(DUR - 2.0, DUR - 1.2, q)) * (d > 0 ? ss(1.5, 2.2, q) * (1 - ss(9.6, 10.3, q)) : 1); const t = q * o[4] + i * 1.9, c = Math.cos(t), s = Math.sin(t), rx = o[0] * k, ry = o[1] * k * mix(1, 0.55, arr * (1 - par)), ca = Math.cos(o[2]), sa = Math.sin(o[2]); if (a < 0.01) return; V.dis("vorbita", { ve: ORO, c: [0, 0, 0], s: [0.72, 1.1], pd: [rx, ry], an: -o[2], gl: d, sc: yc, al: a }); if ((s < 0 ? 1 : -1) === d) { const x = c * rx, y = s * ry, r = o[3] * (1 - 0.3 * s) * (0.75 + 0.5 * arr * (1 - par)); V.dis("vmondo", { ve: ORO, c: [x * ca - y * sa, yc + x * sa + y * ca, 0], s: [r, r], gl: o[5], an: i, n1: [0.09, 0.79, 0.77], al: a }); } };
          O.forEach((o, i) => giro(o, i, -1));
          const lui = k => V.lui(0, -1.7 * (1 - k), mix(0.85, 1, k));
          if (q > 9.6) lui(ss(9.8, 11.4, q));
          /* il quartiere gira sotto di te: i palazzi, la panchina con gli amici, il pianoforte, il murale */
          const S = R * (1100 / 640) * 1.4143, al = ss(0.9, 1.3, q) * (1 - ss(10.6, 11.2, q));
          if (al > 0.01) { V.dis("vluce", { c: [X, Y, 0], s: [R * 2.3, R * 2.3], n1: [1, 0.80, 0.42], al: 0.5 * no * al }); V.dis("vgira", { t: V.X.sanba, c: [X, Y, 0], s: [S, S], an, ne: [0, 0, 0, 0], al }); }
          if (q < 2.4) { const k = ss(1.05, 2.2, q); V.lui(0, -2.1 * k * k, 1 + 0.25 * k); }
          O.forEach((o, i) => giro(o, i, 1));
          if (q < 1.9) latte(V, -0.62 - 0.9 * ss(0.9, 1.7, q), ss(0.3, 0.6, q)); else if (q > 10) latte(V, -0.62 - 0.9 * (1 - ss(10.2, 11.4, q)), 1 - ss(DUR - 1.3, DUR - 0.8, q));
        } }; }

    { const DUR = 13.4, EY = [-0.19, 0.16], Z = [["porta", -0.50, 3.2, 0.55, -1, 1], ["porta", 0.50, 4.6, 0.55, -1, -1], ["foglio", 0.16, 3.6, 0.16, 0.2, 1, 2], ["banda1", -0.24, 5.6, 0.50, -1, 1], ["foglio", -0.2, 4.9, 0.15, 0.5, 1, -2], ["maiale1", 0.28, 6.6, 0.38, -1, 1], ["porta", -0.5, 7.2, 0.55, -1, 1], ["sedia", 0.18, 7.0, 0.30, 0.42, 1, 3], ["creste", 0.26, 8.3, 0.46, -1, -1], ["banco", -0.2, 8.0, 0.4, 0.5, 1, -2.4], ["bidella", -0.14, 9.4, 0.55, 0.12, 1], ["foglio", 0.24, 9.0, 0.16, 0.3, -1, 2.6], ["prof", -0.28, 10.4, 0.42, -1, 1], ["porta", 0.5, 10.6, 0.55, -1, -1], ["banda2", 0.24, 11.6, 0.5, -1, 1], ["maiale2", -0.28, 12.2, 0.38, -1, -1], ["cuore", 0.05, 11.2, 0.16, 0.5, 1], ["foglio", -0.25, 12.8, 0.16, 0.35, 1, 3], ["porta", -0.5, 13.6, 0.55, -1, 1], ["sedia", 0.25, 13.8, 0.3, 0.5, 1, -3]];
      VIAGGI.macello = { DUR, chiude: DUR - 2.1, ogg: { t: "moto", w: 1.25, gi: -0.3, an: 0.1, x: 0.5, y: -0.45, lu: [1, 0.42, 0.66] }, luogo: "macello-", quinte: ["moto", "preside", "banda1", "banda2", "prof", "bidella", "creste", "maiale1", "maiale2", "banco", "sedia", "foglio", "cuore", "porta", "scritta"], nuvole: [], sole: [0, 0.13],
        disegna(q, V) {
          const D = 13.4 * ss(0.9, 9.3, q) * 0.5 + 0.9 * Math.max(0, Math.min(q, 9.3) - 0.9), tr = 0.006 * Math.sin(q * 37) + 0.005 * Math.sin(q * 53), vx = 0.05 * Math.sin(q * 1.3), vy = 0.05 + 0.02 * Math.sin(q * 2.1) + tr;
          if (q > 1.0 && q < 11.4) {
            V.dis("vraggi", { ve: ORO, c: [0, 0, 0], s: [0.72, 1.1], di: D, pd: [vx, vy], gl: 0.13 + 0.10 * Math.max(0, Math.sin(q * 23) * Math.sin(q * 7.3)) });
            const L = [...Z].sort((a, b) => b[2] - a[2]), fin = D - 0.35;
            const me = (n, x, z0, w, y, sp, rot) => { const z = z0 - D; if (z < 0.42 || z > 9) return; const k = 1 / z, a = ss(0.42, 0.62, z) * (1 - ss(7, 9, z)), W = w * k, H = W * V.asp(n), ne = [0.03, 0.026, 0.024, Math.min(0.9, Math.max(0, (z - 1.4) * 0.15))]; const X = vx + x * k, Y = y < -0.5 ? vy - 0.70 * k + H / 2 : vy + (y - 0.1) * k; if (rot) return g0(V, n, X, Y, W, rot * (q * 0.5 + z0), { ne, al: a }); q0(V, n, X, Y + (n === "porta" ? 0 : 0.03 * k * Math.abs(Math.sin(q * 9 + z0))), W, { sp, ne, al: a }); };
            /* la preside in fondo al corridoio: arriva, e il corridoio finisce nella sua bocca */
            const pz = mix(7.5, 0.085, ss(6.6, 10.5, q) ** 0.72), pk = 1 / pz; if (q > 6.2) { const W = 0.62 * pk, H = W * V.asp("preside"), boc = 0.5 - 0.358, k = ss(9.0, 10.3, q); const Y = mix(vy - 0.62 * pk + H / 2, 0.1 - boc * H, k), X = mix(vx, 0, k) - 0.018 * W; q0(V, "preside", X, Y, W, { ne: [0.03, 0.026, 0.024, Math.min(0.9, Math.max(0, (pz - 1.2) * 0.17))], al: ss(6.2, 6.6, q) }); }
            L.forEach(z => me(...z));
            if (q > 2.0 && q < 3.6) { const k = ss(2.0, 2.3, q); q0(V, "scritta", 0, 0.62, 0.9 * (1 + 0.1 * (q - 2)), { al: k * (1 - ss(3.1, 3.5, q)) * (Math.sin(q * 41) > -0.5 ? 1 : 0.35) }); }
            /* il motorino che scappa davanti a te */
            { const e = ss(4.2, 5.3, q), u = ss(7.6, 8.6, q), W = mix(0.35, 0.62, e) * (1 + 1.2 * u); if (q > 4.2 && q < 8.6) q0(V, "moto", vx * 0.4 + 0.20 * Math.sin(q * 2.2) * (1 - u) + 1.3 * u, mix(-1.7, -0.56, e) + 0.018 * Math.abs(Math.sin(q * 19)) - 0.3 * u, W, { sp: 1 }); }
          }
          /* si entra dalla pupilla e si esce dagli stessi occhi */
          if (q < 2.0) { const k = ss(0.9, 1.95, q), z = 1 + 6.5 * k * k; V.lui(-EY[0] * (z - 1) * ss(0.9, 1.5, q), -EY[1] * (z - 1) * ss(0.9, 1.5, q), z, 1 - ss(1.5, 1.95, q)); }
          const nero = ss(10.0, 10.5, q) * (1 - ss(10.9, 11.3, q)); if (nero > 0.01) V.dis("vbuio", { c: [0, 0, 0], s: [0.72, 1.1], al: nero });
          if (q > 10.4) { const k = ss(10.5, 11.9, q); V.lui(0, 0, mix(1.5, 1, k), ss(10.5, 11.0, q)); }
          if (q < 1.9) latte(V, -0.62 - 0.9 * ss(1.15, 1.75, q), ss(0.3, 0.6, q)); else if (q > 10.5) latte(V, -0.62, ss(10.7, 11.1, q) * (1 - ss(DUR - 1.7, DUR - 1.1, q)));
          /* cuori spezzati e fogli attorno, all'inizio e alla fine */
          const fe = ss(11.2, 11.9, q) * (1 - ss(DUR - 1.9, DUR - 1.1, q)); if (fe > 0.01) for (let i = 0; i < 9; i++) { const y = 1.2 - ((i * 0.37 + q * 0.34) % 2.5), x = (i % 2 ? 1 : -1) * (0.38 + 0.12 * ((i * 0.618) % 1)); g0(V, i % 3 ? "foglio" : "cuore", x, y, 0.13, Math.sin(q * 1.3 + i) * 0.8, { al: fe }); }
        } };
      SHADER.vbuio = MACCHIA + `void main(){if(mac()<0.)discard;gl_FragColor=vec4(vec3(.03,.026,.024)*al,al);}`; }

    { const DUR = 13.6, LU = 1.44 * 3.6, GIU = [["stereo", -0.34, 3.0, 0.46, 1.1, 0.9], ["chitarra", 0.3, 4.1, 0.50, -1.3, 1.15], ["tele", -0.28, 5.2, 0.40, 1.5, 0.95], ["mic", 0.34, 5.9, 0.24, -1.9, 1.25], ["ampli", 0.26, 6.9, 0.36, 1.0, 1.0], ["mic", -0.38, 7.4, 0.2, 2.2, 1.3], ["stereo", 0.3, 8.1, 0.38, -1.2, 1.1]];
      VIAGGI["18k"] = { DUR, chiude: DUR - 2.1, ogg: { t: "stereo", w: 1.35, gi: 0.5, an: -0.25, lu: [0.72, 1, 0.34] }, luogo: "18k-", quinte: ["muro", "pila", "chitarra", "tele", "stereo", "mic", "ampli"], nuvole: [], sole: [0, 0.3],
        disegna(q, V) {
          /* l'oro scende dalla carta e copre tutto; poi si cade più veloci di lui; in fondo ci raggiunge, e alla fine risale al suo posto */
          const c1 = -1 + 4.1 * ss(0.7, 2.3, q), via = ss(2.3, 3.5, q), c2 = 3.1 * ss(9.5, 10.6, q), su = ss(10.7, 12.3, q), sc = q < 2.3 ? c1 : q < 9.4 ? mix(3.1, -0.15 + 0.16 * Math.sin(q * 1.1), via) : q < 10.65 ? Math.max(-0.1, c2) : 3.1 * (1 - su);
          if (q < 2.3 || q > 10.6) { V.dis("vcielo", { c: [0, 0, 0], s: [0.72, 1.1], k0: [1, 1, 1], k1: [1, 1, 1], k2: [1, 1, 1], k3: [1, 1, 1], st: 0, gl: 0, so: [0, 0, 0, 0] }); if (q < 3) { V.lui(0, 0, 1); latte(V, -0.62, ss(0.3, 0.6, q)); } }
          else {
            const t = Math.max(0, q - 2.2), cad = Math.min(1, t / 6.6), Y = LU * 0.97 * (cad < 0.14 ? cad * cad / 0.28 : cad > 0.9 ? 1 - (1 - cad) * (1 - cad) * 5 * 1 - 0 : 0.07 + (cad - 0.14) * (0.95 - 0.07) / 0.76), vel = cad > 0.05 && cad < 0.93 ? 1 : 0, bo = q > 8.8 ? 0.03 * Math.exp(-(q - 8.8) * 5) * Math.cos((q - 8.8) * 26) : 0, sx = 0.02 * Math.sin(q * 1.9);
            const W = 1.5, H = W * V.asp("muro"), y0 = 1.1 - H / 2 + (H - 2.2) * (Y / (LU * 0.97)) + bo; q0(V, "muro", sx, y0, W, { sf: 0.0015 * vel });
            const fa = (1 - Y / (LU * 0.97)) * 5.2; q0(V, "pila", sx * 2, -0.70 - fa + bo, 1.42);
            GIU.forEach(([n, x, t0, w, r, v]) => { const k = (q - t0) / 1.5; if (k < 0 || k > 1.15) return; g0(V, n, x + 0.1 * (k - 0.5) * Math.sign(r), -1.45 + 2.9 * k * v, w, r * (q - t0) * 1.6 + r); });
            /* gocce d'oro che cadono con te */
            for (let i = 0; i < 9; i++) { const y = -1.2 + ((i * 0.53 + q * (0.5 + 0.13 * (i % 4))) % 2.4), x = -0.62 + ((i * 0.618) % 1) * 1.24, r = 0.022 + 0.012 * (i % 3); V.dis("goccia", { c: [x, y, 0], s: [r, r * 1.5], ve: 0.2 + i, pu: 1, al: via * (1 - ss(8.6, 9.2, q)), lu: 1.1 }); }
          }
          V.dis("vcola", { ve: ORO, ma: 9, c: [0, 0, 0], s: [0.72, 1.1], sc, gl: ss(0.6, 1.6, q) * (1 - su), al: ss(0.5, 0.9, q) * (1 - ss(12.2, 12.7, q)) });
          /* lui esce dall'oro */
          if (q > 10.7) { V.lui(0, -0.9 * (1 - ss(10.7, 12.0, q)), mix(0.9, 1, ss(10.7, 12.0, q)), ss(10.7, 11.1, q)); latte(V, -0.62 - 0.9 * (1 - ss(10.9, 12.0, q)), 1 - ss(DUR - 1.3, DUR - 0.8, q)); }
        } }; }
  }
/*Tre>*/
  /* LA SERIE (Luca, 1 gen 2027: "più contestualizzata il panorama ai tratti della carta, e una sorta di coerenza tra le 7"). Tutti i viaggi passano dalla stessa luce, quella della carta: lacca bianca, nero caldo, oro. Resta acceso un solo colore per artista. ve = [tinta, quanto larga, da che forza, quanto] */
  const VESTE = { "22simba": [0.97, 0.06, 0.42, 1], olly: [0.61, 0.07, 0.45, 1], anna: [0.9, 0.07, 0.5, 1], juli: [0, 0, 1, 0], ultimo: [0.49, 0.07, 0.4, 1], macello: [0.93, 0.09, 0.5, 1], "18k": [0.27, 0.09, 0.45, 1] };
  const VESTI = `uniform vec4 ve;vec3 vesti(vec3 c){float M=max(c.r,max(c.g,c.b)),m=min(c.r,min(c.g,c.b)),d=M-m,s=d/max(M,.001),h=d<.001?0.:M==c.r?mod((c.g-c.b)/d,6.):M==c.g?(c.b-c.r)/d+2.:(c.r-c.g)/d+4.;h/=6.;float l=dot(c,vec3(.30,.56,.14));vec3 b=mix(vec3(.030,.026,.023),vec3(.945,.93,.905),pow(smoothstep(.0,.86,l),.92));float o=smoothstep(.065,.085,h)*smoothstep(.155,.135,h)*smoothstep(.50,.66,s)*smoothstep(.42,.66,M);vec3 oro=mix(vec3(.50,.25,.05),vec3(1.,.80,.40),smoothstep(.30,.84,l));float q=abs(fract(h-ve.x+.5)-.5),v=smoothstep(ve.y,ve.y*.7,q)*smoothstep(ve.z,ve.z+.14,s)*smoothstep(.12,.3,M);return mix(c,mix(mix(b,oro,o),c,v),ve.w);}`;
  for (const k in SHADER) if (k !== "vfilm") SHADER[k] = SHADER[k].replace(/void main\(\)\{/, VESTI + "void prima();void main(){prima();vec4 c=gl_FragColor;if(c.a>.003)gl_FragColor=vec4(vesti(clamp(c.rgb/c.a,0.,1.))*c.a,c.a);}void prima(){");
  window.DRPVIA = { VIAGGI, SHADER, ss, mix, corsa, scala, rgb, VESTE };
})();
