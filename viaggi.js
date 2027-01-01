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
      DUR, chiude: DUR - 2.1, luogo: "22simba-", quinte: ["nonna", "fronte", "case", "lontano", "strada", "gradino", "gatto1", "gatto2", "ramo1", "ramo2", "chioma", "radici", "treno"], nuvole: ["nuv1", "nuv2", "nuv3"],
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
      DUR, chiude: DUR - 2.1, luogo: "olly-", quinte: ["onda1", "onda2", "lanterna", "porto", "scogli", "gozzo", "collina", "caruggio1", "caruggio2", "panni1", "arco", "piazza", "amici", "stadio", "curva", "bandiera", "acca"], nuvole: ["nuv1", "nuv2", "nuv3"],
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
  SHADER.vsfera = MACCHIA + `void main(){float m=mac();if(m<0.)discard;float r=length(u);float A=smoothstep(1.,.965,r)*al;if(A<.004)discard;vec3 c=mix(vec3(.93,.94,1.),vec3(.72,.76,.98),smoothstep(-.3,1.,dot(u,vec2(-.6,-.7))));for(int i=0;i<5;i++){float f=float(i);vec2 o=vec2(sin(f*2.4+.5),cos(f*3.7+1.))*.55;float z=.10+.07*sin(f*5.);c=mix(c,vec3(.68,.72,.95),.7*smoothstep(z+.03,z-.03,length(u-o)));}gl_FragColor=vec4(c*A,A);}`;
  window.DRPVIA = { VIAGGI, SHADER, ss, mix, corsa, scala, rgb };
})();
