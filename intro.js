/* Intro d'apertura (Luca, 29 dic 2026: "a livello di tutta l'app... nello stile nostro"). Due gocce, verde e gialla, si rincorrono e si scontrano;
   verde e arancio girano in un turbine, sempre staccati (Luca: "non una caramella"). Il turbine diventa il logo: la scia verde le lettere, l'arancio il punto
   esclamativo. Droppino e Droppina, piccolissimi, surfano sulle scie (Luca: "piccolini che navigano sopra quel mare"); alla fine
   arrivano a saltelli, ti guardano e sorridono come in una foto, si apre la Home e loro scendono al loro posto (#masc, dove pulsano).
   È calcolata dalla scheda grafica (parente di goccia-liquido.js). Se il telefono non ce la fa: il logo semplice, che si apre a goccia.
   Parte solo all'apertura dalla Home, una volta per apertura. Intanto sotto l'app si carica: il logo resta finché la Home è pronta (al massimo 6 secondi). Un tocco la salta. */
(() => {
  "use strict";
  const D = document;
  try {
    if ((location.hash && location.hash !== "#home") || sessionStorage.getItem("jerks-in") || !Element.prototype.animate) return;
    sessionStorage.setItem("jerks-in", "1");
  } catch (_) {
    return;
  }
  const o = D.createElement("div");
  o.id = "in";
  o.setAttribute("aria-hidden", "true");
  o.innerHTML = `<i class="n-r"></i><i class="n-b"></i><i class="n-l"></i><svg viewBox="0 0 443 107"><g><path d="M10.8 100V-0.3H69.1Q87.8 -0.3 101.3 5.5Q114.9 11.4 122.2 22.6Q129.4 33.8 129.4 49.9Q129.4 65.9 122.2 77.1Q114.9 88.3 101.3 94.2Q87.8 100 69.1 100ZM46.8 75.1H66.9Q72.9 75.1 77.6 73.3Q82.2 71.6 85.6 68.4Q88.9 65.3 90.7 61Q92.4 56.7 92.4 51.5V48Q92.4 42.7 90.7 38.5Q88.9 34.3 85.6 31.1Q82.2 28 77.6 26.3Q72.9 24.6 66.9 24.6H46.8Z"/></g><g><path d="M141.4 100V-0.3H228.3Q239.5 -0.3 247 4.4Q254.5 9 258.3 16.6Q262.1 24.2 262.1 32.9Q262.1 43 257.6 50.8Q253.2 58.6 244.6 63.3L264.4 100H223.8L208.6 68.7H177.4V100ZM177.4 43.7H215.6Q219.7 43.7 222.4 41.2Q225.2 38.6 225.2 34.1Q225.2 31 223.9 28.9Q222.6 26.8 220.5 25.7Q218.4 24.6 215.6 24.6H177.4Z"/></g><g><path d="M273.5 100V-0.3H354.1Q364 -0.3 371.6 4.2Q379.1 8.6 383.4 16.5Q387.6 24.5 387.6 34.8Q387.6 45.5 383.3 53.5Q379 61.5 371.4 65.9Q363.8 70.3 354.1 70.3H309.5V100ZM309.5 45.3H344Q349.6 45.3 352.3 42.7Q354.9 40.1 354.9 35Q354.9 31.5 353.7 29.2Q352.5 27 350.1 25.8Q347.7 24.6 344 24.6H309.5Z"/></g><g><path transform="translate(400 0) scale(2.65)" d="M2.6 0h10.800l-2.100 21.500h-6.600z"/></g><g><path transform="translate(396.400 59.100) scale(2.067)" d="M12 1.800c3.600 4.600 7.400 8.600 7.400 13a7.400 7.400 0 0 1-14.800 0c0-4.400 3.800-8.400 7.400-13zM10 11.200v6.400l5.200-3.200z"/></g><g class="n-t"><path transform="translate(96.4 128) scale(.062)" d="M42 400V57H204Q262 57 304 76Q345 95 367 133Q390 171 390 228Q390 285 367 324Q345 362 304 381Q262 400 204 400ZM122 335H202Q226 335 245 329Q265 322 278 310Q292 297 300 278Q307 260 307 235V222Q307 197 300 178Q292 159 278 147Q265 134 245 128Q226 121 202 121H122ZM449 400V137H509L515 180H519Q524 166 534 155Q543 144 557 137Q571 130 588 130Q597 130 605 132Q613 133 619 136V200H589Q572 200 559 205Q547 210 539 220Q531 230 527 243Q523 256 523 272V400ZM795 406Q748 406 714 391Q681 376 663 345Q645 314 645 268Q645 221 663 191Q681 161 714 146Q748 131 795 131Q842 131 876 146Q909 161 927 191Q945 221 945 268Q945 314 927 345Q909 376 876 391Q842 406 795 406ZM795 351Q820 351 836 342Q853 333 861 316Q869 298 869 274V263Q869 238 861 221Q853 204 836 195Q820 186 795 186Q770 186 754 195Q737 204 729 221Q721 238 721 263V274Q721 298 729 316Q737 333 754 342Q770 351 795 351ZM999 492V137H1059L1065 175H1069Q1085 151 1109 141Q1132 131 1161 131Q1197 131 1224 145Q1251 160 1266 191Q1281 221 1281 268Q1281 315 1266 346Q1251 376 1225 391Q1199 406 1164 406Q1146 406 1129 402Q1113 398 1099 390Q1086 382 1076 369H1073V492ZM1140 346Q1162 346 1177 338Q1192 329 1199 313Q1206 297 1206 273V264Q1206 240 1199 223Q1192 207 1177 199Q1162 190 1139 190Q1117 190 1102 199Q1087 208 1080 225Q1072 242 1072 265V271Q1072 289 1077 303Q1081 317 1089 326Q1098 336 1110 341Q1123 346 1140 346ZM1559 406Q1531 406 1514 398Q1496 389 1488 372Q1480 355 1480 330V192H1438V137H1482L1497 60H1554V137H1613V192H1554V319Q1554 335 1560 343Q1566 351 1584 351H1613V398Q1607 400 1597 402Q1587 404 1577 405Q1567 406 1559 406ZM1664 400V38H1737V169H1741Q1752 156 1766 147Q1781 139 1797 135Q1814 131 1832 131Q1864 131 1886 141Q1908 152 1920 174Q1931 196 1931 231V400H1857V243Q1857 229 1854 219Q1850 209 1843 203Q1836 196 1826 193Q1816 191 1804 191Q1786 191 1770 199Q1755 207 1746 221Q1737 235 1737 253V400ZM2134 406Q2087 406 2053 391Q2019 377 2002 346Q1984 316 1984 268Q1984 222 2001 191Q2019 161 2052 146Q2085 131 2132 131Q2178 131 2210 145Q2242 160 2259 190Q2275 219 2275 265V285H2060Q2061 308 2069 323Q2078 338 2094 345Q2111 353 2135 353Q2147 353 2158 350Q2170 347 2179 341Q2188 336 2194 327Q2200 319 2201 308H2274Q2274 331 2264 349Q2255 367 2236 380Q2217 393 2192 399Q2166 406 2134 406ZM2060 239H2198Q2198 225 2193 215Q2188 204 2180 198Q2171 191 2159 187Q2147 184 2133 184Q2112 184 2096 190Q2080 197 2072 209Q2063 221 2060 239ZM2456 400V137H2516L2521 177H2525Q2536 161 2551 151Q2566 141 2583 136Q2601 131 2619 131Q2649 131 2671 142Q2692 153 2703 177H2707Q2718 161 2733 151Q2748 141 2766 136Q2783 131 2802 131Q2832 131 2853 141Q2874 151 2886 173Q2897 195 2897 230V400H2823V242Q2823 228 2820 218Q2816 208 2810 202Q2804 196 2795 193Q2786 191 2775 191Q2758 191 2744 199Q2730 207 2721 221Q2713 235 2713 253V400H2640V242Q2640 228 2636 218Q2633 208 2626 202Q2620 196 2611 193Q2602 191 2591 191Q2574 191 2560 199Q2546 207 2538 221Q2529 235 2529 253V400ZM3059 406Q3011 406 2985 382Q2959 358 2959 306V137H3033V294Q3033 308 3037 318Q3040 328 3047 334Q3054 340 3064 343Q3074 346 3086 346Q3105 346 3120 338Q3135 330 3144 316Q3153 301 3153 283V137H3227V400H3167L3161 360H3157Q3146 376 3130 386Q3115 396 3097 401Q3078 406 3059 406ZM3414 406Q3385 406 3361 401Q3336 395 3318 385Q3300 375 3289 360Q3279 344 3279 325Q3279 322 3279 320Q3280 318 3280 317H3353Q3353 318 3353 319Q3353 320 3353 321Q3353 333 3362 341Q3371 348 3385 351Q3399 355 3415 355Q3429 355 3443 353Q3457 350 3467 345Q3476 339 3476 328Q3476 316 3465 310Q3453 304 3434 301Q3415 297 3390 293Q3370 289 3352 283Q3333 278 3318 269Q3304 261 3295 247Q3287 233 3287 212Q3287 191 3297 175Q3306 160 3324 150Q3341 140 3365 135Q3389 131 3417 131Q3443 131 3466 135Q3488 140 3505 149Q3522 159 3532 173Q3542 187 3542 204Q3542 207 3541 209Q3541 212 3541 213H3468V210Q3468 201 3461 195Q3454 188 3442 185Q3431 182 3416 182Q3408 182 3398 183Q3388 184 3380 187Q3371 189 3366 194Q3360 198 3360 205Q3360 214 3370 220Q3379 225 3395 228Q3411 231 3430 234Q3452 238 3473 243Q3494 248 3511 256Q3529 264 3539 279Q3549 294 3549 319Q3549 343 3539 360Q3530 377 3511 387Q3493 397 3469 402Q3444 406 3414 406ZM3602 97V38H3675V97ZM3602 400V137H3675V400ZM3877 406Q3830 406 3797 391Q3764 376 3747 345Q3730 315 3730 268Q3730 221 3747 191Q3765 161 3797 146Q3830 131 3877 131Q3906 131 3931 137Q3956 144 3975 157Q3994 171 4004 191Q4014 211 4014 238H3940Q3940 221 3932 209Q3924 198 3910 192Q3895 186 3876 186Q3853 186 3837 195Q3821 204 3813 221Q3806 238 3806 263V274Q3806 298 3814 316Q3822 333 3838 342Q3854 351 3879 351Q3898 351 3912 345Q3926 338 3935 326Q3943 314 3943 298H4014Q4014 325 4004 345Q3994 365 3975 379Q3957 392 3932 399Q3906 406 3877 406Z"/></g></svg>`;
  D.body.appendChild(o);
  const q = s => o.querySelector(s),
    Q = s => [...o.querySelectorAll(s)],
    nf = D.createElement("style");
  nf.textContent = "body{overflow:hidden!important}";
  D.head.appendChild(nf);
  let fatto = false,
    pronta = false,
    L = 0,
    liquido = null,
    W = innerWidth,
    HH = innerHeight;
  const T = [],
    dopo = (f, ms) => T.push(setTimeout(f, ms)),
    calmo = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const an = (e, k, da, dura, ea) => e.animate(k, { delay: da, duration: dura, easing: ea || "linear", fill: "both" });
  const togli = () => {
    T.forEach(clearTimeout);
    removeEventListener("pagehide", mai);
    removeEventListener("keydown", salta);
    if (liquido) liquido.via();
    fatto = "via";
    o.remove();
    nf.remove();
  };
  /* se la pagina si ricarica da sola per una versione nuova, l'intro riparte da capo */
  const mai = () => {
    try {
      sessionStorage.removeItem("jerks-in");
    } catch (_) {}
  };
  addEventListener("pagehide", mai);
  const salta = () => {
    if (fatto === "via") return;
    fatto = "via";
    o.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, fill: "forwards" });
    setTimeout(togli, 230);
  };
  o.addEventListener("click", salta);
  addEventListener("keydown", salta);

  /* ---- il liquido. Gira in un filo suo (Worker) con la sua tela: il caricamento della Home non lo può far scattare. È una funzione che basta a sé stessa, perché viene copiata di là.
     Dove il filo a parte non c'è, gira qui. Prima di partire misura la scheda grafica e sceglie la nitidezza: se nemmeno al minimo regge i 60 al secondo, dice "no" e si usa il logo semplice.
     Riceve { W, H } e { pronta }; manda "scritta", "esce", "fine", "no". */
  const motore = (c, dati, manda) => {
    "use strict";
    const RUMORE = `float h1(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
float no(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}
`;
    /* i due surfisti: dove passa l'onda si calcola una volta per fotogramma, con gli stessi conti di scia() */
    const VS = `#version 300 es
precision highp float;
in vec2 a;
uniform vec4 A[2]; // Droppino e Droppina: distanza dal centro, larghezza
uniform float T,C,V;
flat out vec4 Z[2]; // dove poggiano, larghezza, inclinazione
${RUMORE}
void main(){
  gl_Position=vec4(a,0,1);
  if(V>0.){Z[0]=A[0];Z[1]=A[1];return;} // lo sguardo finale: x, y, larghezza, inclinazione
  for(int i=0;i<2;i++){
    float r=A[i].x,f=float(1-i),n=0.,g=0.;vec2 q=vec2(0); // lui sull'onda arancio, lei su quella verde
    for(int j=0;j<4;j++){g=(C+.5-f*.5-.6*log(r)-n)*6.28318;q=vec2(cos(g),sin(g))*r;n=(no(q*5.+vec2(T*1.3,f*7.))-.5)*.2*smoothstep(.03,.2,r);}
    q.y/=1.28;q=mat2(.966,-.259,.259,.966)*q;
    Z[i]=vec4(q+vec2(0,.006*sin(T*13.+f*2.)),A[i].y,.38*sin(g)+.12*sin(T*9.+f*3.));
  }
}`;
    /* misure: 1 = il lato S dello schermo, zero al centro, y verso l'alto. Il quarto numero di ogni goccia è il colore: 0 verde, 1 giallo */
    const FS = `#version 300 es
precision highp float;
out vec4 o;
uniform vec2 R;
uniform float S,T,LW; // lato, tempo, larghezza del logo
uniform vec4 B[14];   // gocce: x, y, raggio, colore
flat in vec4 Z[2];    // i due surfisti: dove poggiano, larghezza, inclinazione
uniform float M,F,U,O,J,G,Y,Q,E; // quanto si vedono i surfisti, lampo, onda d'urto, luce, occhio del turbine, logo, arancio rimasto nel punto esclamativo, larghezza del turbine, lampo d'oro
uniform float W;      // occhi: 0 chiusi, 1 aperti, 2 che sorridono
uniform float C;      // giro del turbine
uniform float V,P;    // il saluto finale: quanta luce verde e oro c'è dietro, il lampo della foto addosso a loro
uniform vec4 N;       // la goccia che si apre: centro, grandezza, quanto e' spesso il bordo
uniform sampler2D I,X;
${RUMORE}float sm(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
vec3 K(vec3 c,float h){float m=min(min(c.r,c.g),c.b);return mix(c,m+(c.g-m)*vec3(1.16,.8,.1),h);}
float scia(vec2 p,int i){ // il turbine: una scia per colore che si avvolge, spessa e sottile a caso, con un filo che si stacca
  p=mat2(.966,.259,-.259,.966)*p;p.y*=1.28; // visto un po' di sbieco
  if(length(p)>Q+.25)return length(p)-Q;
  float r=length(p)+1e-4,f=float(i),l=log(r),a=atan(p.y,p.x)*.159155;
  float k=a+.6*l-C+f*.5+(no(p*5.+vec2(T*1.3,f*7.))-.5)*.2*smoothstep(.03,.2,r);
  // lungo la scia: il rumore gira insieme a lei
  float g=no(vec2(cos((a-C)*6.2832),sin((a-C)*6.2832))*2.2+vec2(f*9.,l*2.6)),u=(Q-r)*.3;
  float e=abs(fract(k)-.5)*r/.62-min(r*(.055+.25*g*g),u);
  float h=no(vec2(cos((a-C)*6.2832),sin((a-C)*6.2832))*3.+vec2(f*5.+3.,l*4.));
  e=min(e,abs(fract(k+.17)-.5)*r/.62-min(r*(.075*h-.022),u));
  return max(max(e,r-Q),J-r)*.8;
}
float logo(vec2 p){
  vec2 u=vec2(p.x/LW*443.+221.5,53.5-p.y/LW*443.);
  vec2 t=(u+30.)/vec2(503.,167.),k=clamp(t,.003,.997);
  return (texture(X,k).r+length((t-k)*vec2(503.,167.)))*LW/443.;
}
float goccia(vec2 p){ // la forma del marchio, alta circa 2, con la punta in su
  const float b=.52,a=.8542;
  p.x=abs(p.x);
  float k=dot(p,vec2(-b,a));
  if(k<0.)return length(p)-.74;
  if(k>a*1.423)return length(p-vec2(0,1.423));
  return dot(p,vec2(a,b))-.74;
}
float orlo(vec2 p){return abs(goccia((p-N.xy)/N.z)*N.z-N.w*.5)-N.w*(.8+.35*sin(atan(p.y-N.y,p.x-N.x)*5.+T*8.));} // il bordo liquido della goccia che si apre
vec2 campo(vec2 p){ // distanza dal liquido, e di quanto vince l'arancio sul verde: i due colori non si toccano mai
  vec2 v=vec2(9.);
  for(int i=0;i<14;i++){if(B[i].z>.001){int j=int(B[i].w);v[j]=sm(v[j],length(p-B[i].xy)-B[i].z,.06);}}
  float l=G>.001?logo(p)+(1.-G)*(.02*sin(p.x*24.+T*8.)+.02*sin(p.y*31.-T*7.)):0.,m=(p.x/LW*443.+221.5-397.)*LW/443.;
  for(int i=0;i<2;i++){
    if(Q>.001)v[i]=sm(v[i],scia(p,i),.03);
    // la scia verde diventa le lettere, quella arancio il punto esclamativo
    if(G>.001)v[i]=mix(v[i],max(l,i==0?m:-m),G);
  }
  float c=v.x-v.y,d=max(min(v.x,v.y),(.007-abs(c)*.5)*(1.-G)-G);
  c-=(1.-Y)*3.;
  if(N.w>.0001){d=V>0.?min(d,orlo(p)):sm(d,orlo(p),.07);}
  return vec2(d,c);
}
vec4 viso(vec2 u,int i){
  float a=min(floor(W),1.),b=clamp(1.-u.y,.004,.996);u.x=(u.x+float(i))*.5;
  return mix(texture(I,vec2(u.x,(a+b)/3.)),texture(I,vec2(u.x,(a+1.+b)/3.)),W-a);
}
vec3 dietro(vec2 p){
  float r=length((p-vec2(0,.02))*vec2(.9,.75));
  vec3 c=vec3(.039,.051,.047)*.8+vec3(.02,.24,.13)*exp(-r*r*5.)*O;
  return c;
}
void main(){
  vec2 p=(gl_FragCoord.xy-R*.5)/S;
  vec2 p0=p;
  if(U>0.&&U<2.5){float r=length(p),k=r-U;p-=normalize(p+1e-4)*.05*exp(-k*k*120.)*(1.-U/2.5);}
  float px=1.5/S,ho=9.;
  if(N.z>.0001)ho=goccia((p-N.xy)/N.z)*N.z;
  if(ho<-px){o=vec4(0);return;}
  float a=smoothstep(-px,px,ho);
  vec3 c=dietro(p);
  vec2 k=campo(p);float d=k.x,h=smoothstep(-.1,.1,k.y);
  c+=K(vec3(.06,.8,.42),h)*exp(-max(d,0.)*13.)*.3;
  c+=vec3(1.,.9,.6)*exp(-dot(p,p)*260.)*smoothstep(.1,.3,Q)*smoothstep(.05,0.,J)*.6; // la luce in mezzo al turbine
  h=smoothstep(-.004,.004,k.y);
  if(d<px){
    const vec2 e=vec2(.006,0.);
    vec2 g=vec2(campo(p+e).x-d,campo(p+e.yx).x-d)/e.x;
    float s=clamp(-d/mix(mix(.11,.045,step(.001,Q)),.034,G),0.,1.),z=sqrt(max(s*(2.-s),0.));
    float mo=no(p*9.+vec2(0,T*1.7))-.5;
    vec3 n=normalize(vec3(g*(1.-z)*1.5+vec2(mo,no(p*8.-T)-.5)*mix(.6,.22,G),.28+z));
    vec3 l=mix(mix(vec3(.02,.36,.18),vec3(.74,.4,.02),h),K(vec3(.13,.89,.49),h),clamp(.32+n.y*.42+z*.34+G*.22,0.,1.));
    l+=K(vec3(.05,.5,.27),h)*mo*.5*z*(1.-G*.6);
    l+=K(vec3(.35,1.,.68),h)*pow(1.-n.z,2.4)*.55;
    vec3 r=reflect(vec3(0,0,-1),n);
    float lu=smoothstep(.03,.3,s);l+=lu*smoothstep(.85,.94,dot(r,normalize(vec3(-.55,.7,.42))))*mix(.95,.6,G);
    l+=lu*smoothstep(.93,.97,dot(r,normalize(vec3(.75,.25,.5))))*mix(.6,.25,G);
    // il riflesso che passa sul logo
    float q=p.x-p.y*.35-(fract(T*.42)*3.-1.2);l+=G*step(.99,G)*exp(-q*q*160.)*.4;
    c=mix(c,l,smoothstep(px,-px,d));
  }
  if(V>0.)c=mix(c,mix(vec3(.03,.42,.22),vec3(.6,.38,.04),smoothstep(-.35,.35,p.x))*(.25+.95*exp(-dot(p,p)*3.5)),V*(N.z>.0001?smoothstep(-.004,.02,orlo(p)):1.));
  // i surfisti: piccolissimi, coi piedi nell'onda, la schiuma sotto e la loro ombra sul liquido
  if(M>.001&&V<=0.)for(int i=0;i<2;i++){
    vec2 q=p-Z[i].xy;float z=Z[i].z,n=sin(Z[i].w),m=cos(Z[i].w);q=mat2(m,-n,n,m)*q/z;
    float f=length((q-vec2(0,.02))*vec2(1.,3.2)),t=.05*sin(q.x*26.+T*21.);
    c*=1.-.45*M*exp(-dot(q-vec2(.1,.3),q-vec2(.1,.3))*5.)*step(d,0.);
    c=mix(c,K(vec3(.3,1.,.62),float(1-i)),M*smoothstep(.58,.3,f+t)*.75);
    vec2 u=vec2(q.x+.5,q.y/1.2+.08);
    if(u.x>.004&&u.x<.996&&u.y>0.&&u.y<1.){vec4 im=viso(u,i);c=mix(c,im.rgb*1.08,im.a*M*smoothstep(.1,.16,u.y+t*.4));}
  }
  c*=a;
  // lo sguardo: grandi, davanti al logo; la goccia che si apre li spinge giu
  if(V>0.)for(int i=0;i<2;i++){
    vec2 q=p0-Z[i].xy;float z=Z[i].z,n=sin(Z[i].w),m=cos(Z[i].w);q=mat2(m,-n,n,m)*q/z;
    vec2 u=vec2(q.x+.5,q.y/1.2+.5),e=vec2(abs(q.x+.004)-.105,q.y);
    if(u.x>.004&&u.x<.996&&u.y>0.&&u.y<1.){
      float k=smoothstep(.02,.34,u.y)*M;if(N.z>.0001)k*=a*smoothstep(0.,.012,orlo(p));
      vec4 im=viso(u,i);k*=im.a;c=mix(c,im.rgb*(.8+.35*P),k);
    }
  }
  c+=a*mix(mix(vec3(.75,1.,.85),vec3(1.,.93,.7),smoothstep(-.3,.3,p.x)),vec3(1.1,.74,.16),E)*F*(.3+1.2*exp(-dot(p,p)*7.));
  c+=(h1(gl_FragCoord.xy+T)-.5)*.012*a;
  o=vec4(clamp(c,0.,a),a);
}`;
    const lin = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a))),
      dol = x => x * x * (3 - 2 * x),
      molla = x => (x <= 0 ? 0 : 1 - Math.exp(-6 * x) * Math.cos(11 * x)),
      colpo = (t, a, k) => (t < a ? 0 : Math.exp(-(t - a) * k));
    /* i tempi, in secondi: scontro, il turbine diventa il logo, logo fermo */
    const URTO = 0.85,
      ATTESA = 0.55,
      LOGO = 2.4,
      FERMO = 3.45,
      USCITA = 1.7;
    /* gli schizzi dello scontro: metà verdi a sinistra, metà gialli a destra */
    const SC = Array.from({ length: 14 }, (_, i) => {
      const a = Math.PI / 2 + ((i + 0.5) / 14) * 2 * Math.PI,
        f = 0.55 + 0.45 * Math.abs(Math.sin(i * 7.3 + 1));
      return [Math.cos(a) * 1.15 * f, Math.sin(a) * 1.5 * f + 0.2, 0.018 + 0.026 * Math.abs(Math.sin(i * 3.1 + 0.5)), i < 7 ? 0 : 1];
    });
    /* t = scena, v = tempo vero (le gocce continuano a girare anche se si aspettano le immagini), e = uscita da 0 a 1 */
    const scena = (t, v, e, lw, alto) => {
      const b = [];
      if (t < URTO) {
        const r = 0.17 + 1.15 * (1 - lin(t, 0, 0.5)) ** 2 - 0.17 * lin(t, 0.6, URTO) ** 2;
        for (const h of [0, 1])
          [0.07, 0.054, 0.04, 0.028, 0.018, 0.01].forEach((z, i) => {
            const a = 2.2 + v * 8 - i * 0.24 + h * Math.PI;
            b.push([Math.cos(a) * (r + i * 0.012), Math.sin(a) * (r + i * 0.012), z, h]);
          });
      } else if (t < 1.75) {
        const u = t - URTO,
          g = 1 - Math.exp(-3.2 * u);
        SC.forEach(([x, y, r, h]) => {
          const c = Math.cos(u * 3),
            s = Math.sin(u * 3);
          b.push([(x * c - y * s) * 0.9 * g, (x * s + y * c) * 0.9 * g, r * (1 - lin(t, 1.2, 1.75)), h]);
        });
      }
      /* il turbine parte forte, rallenta mentre passano loro due, poi accelera e si stringe. In giri */
      const u = Math.max(0, t - URTO),
        C = t + 1.1 * (1 - Math.exp(-2.5 * u)) + 2.2 * Math.max(0, t - 2.1) ** 2;
      /* i surfisti entrano larghi, seguono l'onda verso il centro e alla fine li risucchia */
      const giu = lin(t, 2.05, 2.45) ** 2,
        su = molla(lin(t, 1.1, 1.8)),
        r = (0.36 - 0.1 * lin(t, 1.1, 2.1)) * (1 - 0.85 * giu),
        z = 0.108 * su * (1 - 0.75 * giu);
      /* uscita, in secondi: loro due arrivano a saltelli, guardano in camera, sorridono (il lampo di una foto) e dondolano la testa; poi si apre la goccia e scendono verso il loro posto in Home.
         Simpatici, non inquietanti (Luca): mai il buio dietro, mai la faccia vuota, mai gli occhi che brillano */
      const x = e * USCITA,
        SGUARDO = 0.62,
        vicini = dol(lin(x, 0, 0.5)),
        giuu = lin(x, 0.98, 1.46) ** 2.2,
        largo = 0.1 + 0.32 * vicini - 0.12 * giuu,
        faccia = i => {
          const w = Math.max(0, x - (i > 0 ? 0.07 : 0)), // lei parte un attimo dopo
            salto = 0.13 * Math.abs(Math.sin((Math.min(w, 0.56) / 0.28) * Math.PI)) * (1 - 0.55 * lin(w, 0.28, 0.3));
          return [
            i * (0.07 + 0.125 * vicini - 0.02 * giuu),
            -0.05 + salto - (alto / 2 + 0.4) * giuu,
            largo,
            i * (0.05 + 0.1 * Math.sin((w - 0.1) * 9)) * lin(x, 0.05, 0.3)
          ];
        };
      const y = lin(x, 0.92, USCITA),
        n = y ? 0.022 * molla(lin(y, 0, 0.3)) + 3.1 * lin(y, 0.18, 1) ** 2.6 : 0;
      return {
        b,
        A: e ? [...faccia(-1), ...faccia(1)] : [r, z, 0, 0, r * 0.94, z, 0, 0],
        M: e ? lin(x, 0, 0.1) : lin(t, 1.1, 1.2) * (1 - lin(t, 2.38, 2.46)),
        V: e ? 0.001 + 0.999 * dol(lin(x, 0, 0.35)) : 0,
        P: 0.35 * lin(x, SGUARDO, SGUARDO + 0.05) * colpo(x, SGUARDO, 5),
        F: 1.05 * colpo(t, URTO, 7) + 0.35 * colpo(t, 2.78, 8) + 0.5 * lin(x, SGUARDO, SGUARDO + 0.05) * colpo(x, SGUARDO, 5),
        U: x > SGUARDO ? (x - SGUARDO) * 1.9 : t > 2.78 ? (t - 2.78) * 1.9 : t > URTO ? (t - URTO) * 1.9 : 0,
        O: 0.35 + 0.65 * lin(t, 2.4, 3),
        J: 0,
        G: dol(lin(t, LOGO, LOGO + 0.44)),
        Y: 1 - lin(t, 3.1, 3.5),
        Q: t < URTO ? 0 : 0.54 * molla((t - URTO) * 1.1) * (1 - 0.75 * dol(lin(t, 2.25, 2.7))),
        C,
        E: t < 1.6 ? lin(t, 0, URTO) : 0,
        lw: lw * (1 - 0.3 * colpo(t, 2.48, 5) * Math.cos((t - 2.48) * 13)) * (1 + 0.012 * Math.sin(v * 2.4) * lin(t, FERMO, FERMO + 0.5)),
        N: [0, 0.02, n, 0.03 * lin(y, 0, 0.2) + 0.07 * lin(y, 0.2, 0.7)],
        W: e ? 2 - lin(x, 0.3, 0.35) + lin(x, SGUARDO - 0.03, SGUARDO + 0.03) : 1 + lin(t, 1.55, 1.6)
      };
    };
    const prossimo = self.requestAnimationFrame ? f => self.requestAnimationFrame(f) : f => setTimeout(() => f(performance.now()), 16);
    let vivo = true,
      gl = null;
    const spegni = () => {
      if (!vivo) return;
      vivo = false;
      const x = gl && gl.getExtension("WEBGL_lose_context");
      if (x) x.loseContext();
    };
    const no = e => {
      if (!vivo) return;
      spegni();
      manda("no", String(e));
    };
    try {
      gl = c.getContext("webgl2", { alpha: true, antialias: false, powerPreference: "high-performance" });
      if (!gl) throw "senza webgl2";
      c.addEventListener("webglcontextlost", () => no("scheda persa"));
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
      const u = Object.fromEntries(["R", "S", "T", "LW", "B", "A", ..."MFUOJGYQECWVPNIX"].map(n => [n, gl.getUniformLocation(pr, n)]));
      ["I", "X"].forEach((n, i) => {
        gl.uniform1i(u[n], i);
        gl.activeTexture(gl.TEXTURE0 + i);
        gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
        for (const w of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, w, gl.CLAMP_TO_EDGE);
        for (const w of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, w, gl.LINEAR);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      });
      let W = dati.W,
        H = dati.H,
        nit = 1,
        lato = 1,
        lw = 1;
      const misure = (w, h) => {
        lato = Math.min(W, H * 0.64);
        lw = Math.min(W * 0.74, 560) / lato;
        c.width = w || Math.round(W * nit);
        c.height = h || Math.round(H * nit);
        gl.viewport(0, 0, c.width, c.height);
      };
      const G = new Float32Array(56);
      const disegna = (t, v, e) => {
        const z = scena(t, v, e, lw, H / lato);
        G.fill(0);
        z.b.slice(0, 14).forEach((g, i) => G.set(g, i * 4));
        gl.uniform2f(u.R, c.width, c.height);
        gl.uniform1f(u.S, (lato * c.width) / W);
        gl.uniform1f(u.T, v);
        gl.uniform1f(u.LW, z.lw);
        gl.uniform4fv(u.B, G);
        gl.uniform4fv(u.A, z.A);
        gl.uniform4fv(u.N, z.N);
        for (const k of "MFUOJGYQECWVP") gl.uniform1f(u[k], z[k]);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      };
      /* la misura: la scena più pesante in piccolo, tre volte, aspettando davvero che sia finita. Vale la più veloce: la prima paga l'avvio */
      const max = Math.min(dati.dpr, 2);
      {
        const k = Math.min(1, Math.sqrt((dati.nit ? 3e3 : 4e5) / (W * H))),
          uno = new Uint8Array(4);
        misure(Math.round(W * k), Math.round(H * k));
        let ms = 1e9;
        for (let i = 0; i < 3 && (i < 1 || ms < 60); i++) {
          const a = performance.now();
          disegna(2, 2 + i, 0);
          gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, uno);
          ms = Math.min(ms, performance.now() - a);
        }
        nit = dati.nit || Math.min(max, k * Math.sqrt(8 / Math.max(ms, 0.3)));
        if (nit < 0.6 && !dati.nit) throw "lento " + ms.toFixed(1);
      }
      misure();
      /* le sagome in numeri con la virgola, ammorbidite: coi soli 256 livelli i riflessi vengono seghettati.
         I pixel si leggono con WebGL e non con una tela 2D: quella, anche da qui, aspetta il filo principale e bloccava la scena */
      const sagoma = (posto, i, scala, giri) => {
        const w = i.width,
          h = i.height,
          x = gl.createTexture(),
          fb = gl.createFramebuffer(),
          p = new Uint8Array(w * h * 4);
        let f = new Float32Array(w * h);
        gl.activeTexture(gl.TEXTURE0 + posto);
        const suo = gl.getParameter(gl.TEXTURE_BINDING_2D);
        gl.bindTexture(gl.TEXTURE_2D, x);
        gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, i);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, x, 0);
        gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, p);
        for (let n = 0; n < f.length; n++) f[n] = (p[n * 4] - 128) / scala;
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.deleteFramebuffer(fb);
        gl.deleteTexture(x);
        gl.bindTexture(gl.TEXTURE_2D, suo);
        for (let g = 0; g < giri; g++) {
          const s = g % 2 ? w : 1,
            n = f.slice();
          for (let i = 2 * s; i < f.length - 2 * s; i++) n[i] = (f[i] * 2 + f[i - s] + f[i + s] + f[i - 2 * s] + f[i + 2 * s]) / 6;
          f = n;
        }
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, w, h, 0, gl.RED, gl.FLOAT, f);
      };
      let im = false,
        pronta = false,
        prima = 0,
        lenti = 0,
        n = 0,
        t = 0,
        v = 0,
        te = 0,
        esce = false,
        scritta = false;
      Promise.all(
        dati.im.map(x =>
          fetch(x)
            .then(r => (r.ok ? r.blob() : Promise.reject(x)))
            .then(b => createImageBitmap(b))
        )
      )
        .then(x => {
          if (!vivo) return;
          gl.activeTexture(gl.TEXTURE0);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, x[0]);
          sagoma(1, x[1], 3, 2);
          im = true;
        })
        .catch(no);
      /* le immagini non arrivano: le due gocce non possono girare per sempre */
      setTimeout(() => im || no("immagini"), 2500);
      const f = ora => {
        if (!vivo) return;
        const dt = prima ? ora - prima : 0;
        n++;
        /* la misura era ottimista: si scende. 33 ms invece sono normali: è l'iPhone in risparmio energetico, che va a 30 */
        if (dt > 42 && ++lenti > 3 && nit > 0.6) {
          lenti = 0;
          nit *= 0.75;
          misure();
        }
        prima = ora;
        /* un singhiozzo rallenta la scena, non la fa saltare */
        const s = Math.min(dt, 60) / 1e3;
        v += s;
        t = im ? t + s : Math.min(ATTESA, t + s);
        if (esce) te += s;
        disegna(t, v, Math.min(1, te / USCITA));
        if (!scritta && t > 3.05) {
          scritta = true;
          manda("scritta");
        }
        if (te >= USCITA) {
          manda("fine", n);
          return spegni();
        }
        if (!esce && t > FERMO && pronta) {
          esce = true;
          manda("esce");
        }
        prossimo(f);
      };
      prossimo(f);
      return d => {
        if (d.pronta) pronta = true;
        if (d.W && vivo) {
          W = d.W;
          H = d.H;
          misure();
        }
        if (d.spegni) spegni();
      };
    } catch (e) {
      no(e);
      return () => {};
    }
  };
  /* accende il motore nel filo a parte, se il telefono sa disegnare anche là */
  const accendi = () => {
    const c = D.createElement("canvas"),
      dati = {
        W,
        H: HH,
        dpr: devicePixelRatio,
        nit: window.DRPNIT,
        im: ["facce.webp?v=1", "forma-logo.png?v=1"].map(n => new URL("goccia/" + n, D.baseURI).href)
      };
    let di = null,
      w = null;
    const via = () => {
      removeEventListener("resize", gira);
      if (w) w.terminate();
      else if (di) di({ spegni: 1 });
      liquido = null;
    };
    const gira = () => {
      W = innerWidth;
      HH = innerHeight;
      if (di) di({ W, H: HH });
    };
    const senti = (che, x) => {
      if (fatto === "via") return;
      if (che === "scritta") {
        const a = [
          { opacity: 0, transform: "translateY(9px)" },
          { opacity: 1, transform: "none" }
        ];
        an(q(".n-t"), a, 0, 420, "cubic-bezier(.2,.8,.2,1)");
      } else if (che === "esce") {
        fatto = true;
        an(q(".n-t"), [{ opacity: 1 }, { opacity: 0 }], 0, 160);
        q(".n-b").style.visibility = "hidden";
      } else if (che === "fine") togli();
      else if (che === "no") {
        console.info("intro semplice:", x);
        via();
        c.remove();
        /* già in uscita: la Home è lì sotto, basta togliersi */
        if (fatto) return salta();
        fine(logo(0));
      }
    };
    c.className = "n-w";
    o.insertBefore(c, q("svg"));
    addEventListener("resize", gira);
    liquido = { di: d => di && di(d), via };
    try {
      if (!window.Worker || !c.transferControlToOffscreen) throw 0;
      const x = new OffscreenCanvas(1, 1).getContext("webgl2"),
        l = x.getExtension("WEBGL_lose_context");
      if (l) l.loseContext();
      const u = URL.createObjectURL(
        new Blob([`let r;const m=${motore};onmessage=e=>{r?r(e.data):(r=m(e.data.c,e.data,(a,b)=>postMessage([a,b])))}`], { type: "text/javascript" })
      );
      w = new Worker(u);
      URL.revokeObjectURL(u);
    } catch (_) {
      w = null;
      /* mentre si accende può già dire di no: si risponde un attimo dopo */
      di = motore(c, dati, (a, b) => setTimeout(() => senti(a, b), 0));
      return;
    }
    w.onmessage = e => senti(e.data[0], e.data[1]);
    w.onerror = e => senti("no", e.message);
    di = d => w.postMessage(d);
    const k = c.transferControlToOffscreen();
    w.postMessage({ c: k, ...dati }, [k]);
  };

  /* ---- riserva: il logo semplice, che sboccia dal centro */
  const logo = B => {
    const G = Q("svg g"),
      k = q("svg").getBoundingClientRect().width / 443;
    an(q(".n-l"), [{ opacity: 0 }, { opacity: 1 }], 0, 400);
    const M = "cubic-bezier(.2,1.400,.35,1)";
    [0, 1, 2].forEach(i =>
      an(
        G[i],
        [
          { opacity: 0, transform: "scale(.05)" },
          { opacity: 1, offset: 0.12 },
          { opacity: 1, transform: "none" }
        ],
        B + [60, 0, 60][i],
        620,
        M
      )
    );
    an(
      G[3],
      [
        { opacity: 0, transform: "scale(.05)" },
        { opacity: 1, offset: 0.12 },
        { opacity: 1, transform: "none" }
      ],
      B + 110,
      620,
      M
    );
    /* la goccia del punto esclamativo sboccia per ultima */
    an(
      G[4],
      [
        { opacity: 0, transform: "scale(0)" },
        { opacity: 1, offset: 0.1 },
        { opacity: 1, transform: "none" }
      ],
      B + 470,
      440,
      "cubic-bezier(.3,2,.4,1)"
    );
    an(
      G[5],
      [
        { opacity: 0, transform: `translateY(${9 * k}px)` },
        { opacity: 1, transform: "none" }
      ],
      B + 640,
      420,
      "cubic-bezier(.2,.8,.2,1)"
    );
    return B + 1240;
  };
  /* ---- riserva, uscita: il logo torna nel centro e da lì si apre una goccia sulla Home */
  const buca = (k, x, y) => {
    const p = (a, b) => (x + a * k).toFixed(1) + " " + (y + b * k).toFixed(1),
      c = 4.087;
    return `path(evenodd,"M-9 -9H${W + 9}V${HH + 9}H-9ZM${p(0, -13)}C${p(3.6, -8.4)} ${p(7.4, -4.4)} ${p(7.4, 0)}C${p(7.4, c)} ${p(c, 7.4)} ${p(0, 7.4)}C${p(-c, 7.4)} ${p(-7.4, c)} ${p(-7.4, 0)}C${p(-7.4, -4.4)} ${p(-3.6, -8.4)} ${p(0, -13)}Z")`;
  };
  const apri = () => {
    if (fatto) return;
    fatto = true;
    W = innerWidth;
    HH = innerHeight;
    o.style.cursor = "";
    const G = Q("svg g"),
      k = q("svg").getBoundingClientRect().width / 443,
      E = "cubic-bezier(.55,-.25,.9,.5)";
    if (calmo || !CSS.supports("clip-path", buca(1, 9, 9))) {
      fatto = false;
      return salta();
    }
    an(G[5], [{ opacity: 1 }, { opacity: 0 }], 0, 140);
    [0, 0, 0, 0, 199.7].forEach((x, i) =>
      an(
        G[i],
        [
          { opacity: 1, transform: "none" },
          { opacity: 1, offset: 0.85 },
          { opacity: 0, transform: i > 3 ? `translate(${-x * k}px,${-36 * k}px) scale(.04)` : "scale(.04)" }
        ],
        [20, 0, 20, 0, 0][i],
        330,
        E
      )
    );
    an(q(".n-l"), [{ opacity: 1 }, { opacity: 0 }], 150, 380);
    const K = (Math.hypot(W, HH) / 2 / 7.4) * 1.08,
      x = W / 2,
      y = HH / 2,
      ap = (e, da) =>
        an(
          e,
          [
            { clipPath: buca(0.01, x, y), easing: "cubic-bezier(.3,.8,.4,1)" },
            { clipPath: buca(8, x, y), offset: 0.32, easing: "cubic-bezier(.7,0,.6,1)" },
            { clipPath: buca(K, x, y) }
          ],
          da,
          760
        );
    q(".n-r").style.visibility = "visible";
    ap(q(".n-r"), 362);
    ap(q(".n-b"), 340);
    o.style.pointerEvents = "none";
    dopo(togli, 1160);
  };
  /* quando la Home ha i dati si caricano subito anche le immagini delle prime due schermate */
  addEventListener(
    "jerks-dati",
    () =>
      setTimeout(() => {
        const I = [...D.querySelectorAll("main img[loading=lazy]")].filter(i => {
          const r = i.getBoundingClientRect();
          return r.width && r.top < HH * 2.2 && r.left < W * 1.5;
        });
        I.forEach(i => {
          i.loading = "eager";
        });
        const p = I.filter(i => i.getBoundingClientRect().top < HH).map(i =>
          i.complete
            ? 0
            : new Promise(k => {
                i.addEventListener("load", k, { once: true });
                i.addEventListener("error", k, { once: true });
              })
        );
        Promise.all(p).then(() => {
          pronta = true;
        });
      }, 0),
    { once: true }
  );
  const fine = ms => {
    dopo(function f() {
      if (pronta || performance.now() - L > 6000) return apri();
      dopo(f, 80);
    }, ms);
  };
  L = performance.now();
  if (calmo) {
    Q("svg g").forEach(g => an(g, [{ opacity: 0 }, { opacity: 1 }], 0, 300));
    return fine(1100);
  }
  accendi();
  /* la Home è pronta, o si è aspettato abbastanza */
  dopo(function f() {
    if (!liquido) return;
    if (pronta || performance.now() - L > 6000) return liquido.di({ pronta: 1 });
    dopo(f, 80);
  }, 300);
  /* dispositivo troppo lento: non si tiene nessuno fuori dalla porta */
  dopo(() => fatto || salta(), 9000);
})();
