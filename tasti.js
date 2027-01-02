/* I tasti DROP di vernice viva (Luca, 30 dic 2026: "avere quei tasti così banali mi sembra una cosa un po' triste", "in base a tutte le cose più fighe che abbiamo fatto a livello di animazione").
   Ogni tasto è una colata del suo colore che respira e gocciola, con un buco a forma di goccia: in DROP si affaccia lui, in DROP CURIOSITY lei, negli altri c'è il simbolo.
   Toccato, scoppia: il liquido allaga lo schermo, sotto cambia pagina e si apre. IL PLAYER NON SI COPRE MAI: quando la pagina cambia, il liquido ha già il buco sul video.
   Una scheda grafica sola per tutti (`gl`), disegnata e poi copiata nella tela di ogni tasto. Fuori schermo e con "Riduci movimento" sta ferma. Senza webgl2 restano i tasti disegnati in sistema.css.
   DRPT.parti(tasto, vai) = scoppio e poi vai(). */
window.DRPT = (() => {
  "use strict";
  const D = document,
    fermo = matchMedia("(prefers-reduced-motion:reduce)"),
    VS = `#version 300 es
in vec2 a;void main(){gl_Position=vec4(a,0,1);}`,
    /* pezzi comuni: rumore, forme, luci. Misure in pixel dello schermo, y verso il basso */
    BASE = `#version 300 es
precision highp float;
out vec4 o;
uniform float T,H,q; // tempo, altezza della tela, pixel veri per pixel
uniform vec3 C;      // colore
uniform float X;     // cromo
float h1(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
// per le onde: conti interi, uguali su ogni telefono. Con sin() certi Android danno allo stesso punto due valori diversi e la vernice si spezza in quadrati
precision highp int;
float hi(vec2 p){uvec2 u=uvec2(ivec2(p))*uvec2(1597334677u,3812015801u);uint n=(u.x^u.y)*1597334677u;n=(n^(n>>15))*2246822519u;return float(n>>8)/16777216.;}
float no(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(hi(i),hi(i+vec2(1,0)),f.x),mix(hi(i+vec2(0,1)),hi(i+1.),f.x),f.y);}
float sm(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float rq(vec2 p,vec2 b,float r){vec2 d=abs(p)-b+r;return length(max(d,0.))+min(max(d.x,d.y),0.)-r;}
float goccia(vec2 p){p.y=-p.y;const float b=.52,a=.8542;p.x=abs(p.x);float k=dot(p,vec2(-b,a));if(k<0.)return length(p)-.74;if(k>a*1.423)return length(p-vec2(0,1.423));return dot(p,vec2(a,b))-.74;}
float cap(vec2 p,vec2 a,float l,float r,float s){float h=clamp((p.y-a.y)/max(l,.01),0.,1.);return length(p-a-vec2(0,l*h))-mix(r,s,h);}
// lo studio che si specchia nella vernice: finestra grande in alto a sinistra, striscia a destra, terra scura
float studio(vec3 r){
  float f=smoothstep(.0,.10,r.x+.60)*smoothstep(.0,.10,-.16-r.x)*smoothstep(.0,.08,-r.y-.40)*smoothstep(.0,.10,.80+r.y);
  f*=1.-.55*smoothstep(.025,.0,abs(r.x+.33));
  f+=.40*smoothstep(.0,.04,r.x-.54)*smoothstep(.0,.04,.64-r.x)*smoothstep(.0,.2,.55-abs(r.y+.05));
  return f;
}
// di notte, sotto la pioggia (Luca, 1 gen 2027): il corpo resta scuro e carico, e ci si specchiano le insegne, verdi da una parte e arancio dall'altra
vec3 insegne(vec3 r){
  float y=smoothstep(.75,.1,abs(r.y+.05)),s=.6+.4*sin(r.y*23.+1.);
  return vec3(.30,.95,.36)*smoothstep(.09,.0,abs(r.x+.74))*y*s+vec3(1.,.62,.16)*smoothstep(.11,.0,abs(r.x-.72))*y*s;
}
vec3 vernice(vec3 n,float z,float e){ // n normale, z quanto è pieno, e ombra
  vec3 r=reflect(vec3(0,0,-1),n);
  float su=-n.y;
  vec3 l=mix(C*C*.20,C*.80+.01,smoothstep(-.55,.62,su+n.z*.26));
  l=mix(l,C*C*.12,smoothstep(.45,1.,-su)*.9);
  l+=C*.45*pow(max(0.,1.-n.z),2.);
  float ry=-r.y+.10*r.x;
  vec3 cr=mix(vec3(.035,.05,.07),vec3(.70,.68,.55),smoothstep(-.34,.10,ry));
  cr=mix(cr,vec3(.19,.20,.14),smoothstep(.12,.60,ry));cr=mix(cr,vec3(.02,.03,.04),smoothstep(-.42,-.62,ry)*.8*smoothstep(.8,.55,n.z));cr=mix(cr,vec3(.30,.31,.12),smoothstep(-.6,-.85,ry));
  cr*=mix(vec3(.72,1.10,.92),vec3(1.22,.92,.66),smoothstep(-.5,.5,r.x));
  l=mix(l,cr,X);
  l*=e;
  l*=1.+.16*smoothstep(-.1,.5,-r.y);
  l+=vec3(1.,.95,.76)*studio(r)*(.60+.18*X)*smoothstep(.26,.5,n.z);
  float lu=dot(l,vec3(.3,.6,.1));l=mix(vec3(lu),l,.90)*mix(vec3(.92,.98,.70),vec3(1.10,.99,.84),smoothstep(.05,.5,lu)); // la pellicola: ombre sporche, luci calde
  l+=insegne(r)*(.44+.45*X);
  return l;
}
vec3 fine(vec3 c){return c+(h1(gl_FragCoord.xy+T)-.5)*.014;}
`,
    /* ---------- il tasto ---------- */
    TASTO =
      BASE +
      `uniform vec2 M;       // margine attorno al tasto
uniform vec4 Z;       // larghezza, altezza, angolo, 1 = triangolo a goccia (PUNK, LAVA, MUNDI, BOLO e LIGURIA)
uniform vec4 G;       // buco a goccia: centro, grandezza, quanto respira
uniform vec4 J[6];    // colature: x, lunghezza, raggio, goccia che cade (distanza)
uniform vec4 K;       // tocco: x, y, quanto tempo fa, forza
uniform vec2 S;       // il liquido che sbatte quando scorri: verticale, orizzontale
uniform vec4 V;       // chi sta nel buco: scostamento x, y, larghezza, inclinazione
uniform vec4 E;       // occhi: quanto aperti (sinistro, destro), dove guarda
uniform float N;      // 1 = personaggio, 0 = simbolo
uniform sampler2D I,O;
float buco(vec2 p){
  vec2 u=(p-G.xy)/G.z;float a=atan(u.y,u.x);
  return (goccia(u)-(.022*sin(a*3.+T*1.3)+.014*sin(a*5.-T*1.9))*G.w)*G.z;
}
// dalla punta (raggio ra) alla pancia (raggio rb)
float cono(vec2 p,vec2 a,vec2 b,float ra,float rb){
  p-=a;b-=a;float h=dot(b,b);vec2 q=vec2(abs(dot(p,vec2(b.y,-b.x))),dot(p,b))/h;float r=ra-rb;vec2 c=vec2(sqrt(h-r*r),r);
  float k=c.x*q.y-c.y*q.x,n=dot(q,q);if(k<0.)return sqrt(h*n)-ra;if(k>c.x)return sqrt(h*(n+1.-2.*q.y))-rb;return dot(c,q)-ra;
}
float triangolo(vec2 p){ // largo 184, alto 196
  p.x=abs(p.x-92.);float d=cono(p,vec2(0,11),vec2(39,140),7.,50.);
  return sm(d,length(p-vec2(0,118))-75.,16.);
}
float corpo(vec2 p){
  vec2 c=Z.xy*.5;
  float w=1.3*sin(p.x*.031+T*.9)+1.*sin(p.x*.057-T*1.3)+S.x*3.*sin(p.x*.02+T*2.);
  vec2 u=p-c;u.y+=w*smoothstep(0.,c.y,abs(u.y));u.x+=1.4*sin(p.y*.045+T*1.1)*smoothstep(c.x*.8,c.x,abs(u.x));
  float d=Z.w>.5?triangolo(u+c):rq(u,c-2.,Z.z),gi=Z.w>.5?26.:10.;
  for(int i=0;i<6;i++){vec4 j=J[i];if(j.z<.1)continue;
    float l=j.y;d=sm(d,cap(p,vec2(j.x,Z.y-gi),gi+l,j.z*1.05,j.z*(.72+.35*smoothstep(4.,20.,l))),15.);
    if(j.w>0.)d=sm(d,length((p-vec2(j.x,Z.y+l+j.w))*vec2(1.,.82))-j.z*.8*smoothstep(18.,7.,j.w),6.);
  }
  return d;
}
float alto(vec2 p,float d,float b){ // spessore: bordo tondo fuori e attorno al buco, onde lente in mezzo
  float f=clamp((1.-d)/18.,0.,1.),g=clamp((b+1.)/15.,0.,1.);
  float h=17.*sqrt(max(f*(2.-f),0.))+15.*sqrt(max(g*(2.-g),0.));
  vec2 u=p*.0125+vec2(S.y*.2,S.x*.3);
  float w=no(u+vec2(T*.10,-T*.16)+1.5*vec2(no(u*.9-T*.09),no(u.yx*.8+T*.07+5.)));
  h+=w*mix(21.,17.,X)+no(p*.028+vec2(-T*.2,T*.13))*mix(3.5,1.,X);
  if(K.w>.0){float r=length(p-K.xy),k=r-K.z*420.;h+=K.w*9.*sin(k*.11)*exp(-k*k*.0009);}
  return h;
}
void main(){
  vec2 p=vec2(gl_FragCoord.x,H-gl_FragCoord.y)/q-M;
  float d=corpo(p),b=buco(p),px=.75/q;
  float A=smoothstep(px,-px,d);
  // l'ombra sotto al tasto, col suo colore dentro
  float om=exp(-max(corpo(p-vec2(0,9)),0.)*.13)*.62;
  vec4 c=vec4(C*.05*om*(1.-X),om*smoothstep(0.,14.,min(min(p.x+M.x,Z.x+M.x-p.x),H/q-M.y-p.y)));
  if(d<1.){
    vec2 e=vec2(1.2,0);
    float a0=alto(p,d,b),
      ax=alto(p+e,corpo(p+e),buco(p+e)),ay=alto(p+e.yx,corpo(p+e.yx),buco(p+e.yx));
    vec3 n=normalize(vec3(-(ax-a0),-(ay-a0),1.2*1.15));
    vec3 l=vernice(n,1.,1.);
    // nel buco: nero lucido, col colore che riverbera dal bordo
    if(b<1.){
      vec2 u=(p-G.xy)/G.z;
      float t=clamp(-b/G.z,0.,1.);
      vec3 v=mix(C*mix(.42,.3,X),vec3(.012),smoothstep(0.,.3,t));
      v+=C*.30*exp(-dot(u-vec2(0,.45),u-vec2(0,.45))*2.6);
      v*=mix(.35,1.,smoothstep(-.02,.22,t+u.y*.12));
      l=mix(l,v,smoothstep(px,-px,b));
    }
    c=mix(c,vec4(l,1),A);
  }
  // chi si affaccia: dal bordo di sotto lo taglia il liquido, sopra esce dal buco
  {
    vec2 g=p-G.xy-V.xy;float s=sin(V.w),k=cos(V.w);g=mat2(k,-s,s,k)*g;
    float ra=N>.5?1.2:1.34375;
    vec2 u=vec2(g.x/V.z+.5,g.y/(V.z*ra)+.5);
    float lb=smoothstep(px*1.5,-px*1.5,b+1.);
    float fu=N>.5?smoothstep(G.y-G.z*.16,G.y-G.z*.30,p.y):0.; // da qui in su può uscire
    float ve=max(lb,fu);
    vec2 us=u-vec2(-.02,.035);
    if(us.x>0.&&us.x<1.&&us.y>0.&&us.y<1.){float so=textureLod(I,us,3.).a*fu*(1.-lb);c.rgb*=1.-.5*so;}
    if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.){
      vec4 im=texture(I,u);
      if(N>.5){
        im.rgb*=mix(1.12,.45,smoothstep(.52,.86,u.y));
        vec2 y=(u-vec2(.4989,.5072)-E.zw*vec2(.05,.03));
        y.y/=max(y.x<0.?E.x:E.y,.05);
        vec2 w=y+vec2(.4989,.5072);
        float oc=texture(O,w).a,al=textureLod(O,w,3.5).a;
        im.rgb=mix(im.rgb,vec3(1),oc*im.a);im.rgb+=C*al*.35*im.a;
      }
      im*=ve;
      c.rgb=im.rgb+c.rgb*(1.-im.a);c.a=im.a+c.a*(1.-im.a);
    }
  }
  c.rgb=fine(c.rgb)*step(.001,c.a);
  o=vec4(min(c.rgb,vec3(c.a)),c.a);
}`,
    /* ---------- lo scoppio a tutto schermo ---------- */
    ONDA =
      BASE +
      `uniform vec2 R;      // schermo
uniform vec4 P;      // da dove parte: centro, mezza larghezza e altezza del tasto
uniform float A,F;   // quanto è cresciuto, quanto si è aperto
uniform vec4 Y;      // il video: sinistra, alto, destra, basso
uniform vec4 B[14];  // spruzzi: x, y, raggio
float campo(vec2 p){
  vec2 u=p-P.xy;float a=atan(u.y,u.x),L=length(R);
  float br=.5+.28*sin(a*5.+1.)+.22*sin(a*9.-2.)+.16*sin(a*14.+T*3.);
  float d=rq(u,P.zw+A*A*L*.55*vec2(1.),min(P.w,44.)+A*L*.5)-A*L*.42*br*(1.-A*.4)-A*A*L*.9;
  for(int i=0;i<14;i++)if(B[i].z>.1)d=sm(d,length(p-B[i].xy)-B[i].z,34.);
  if(F>.0){
    vec2 c=(Y.xy+Y.zw)*.5,h=(Y.zw-Y.xy)*.5;float f=F*F;
    float w=(10.*sin(a*4.+T*6.)+16.*no(p*.02+T*2.))*smoothstep(0.,.25,F);
    float k=rq(p-c,h+5.+f*L*1.05,8.+f*L*.5)-max(w,0.); // mai più stretto del video
    d=max(d,-k);
  }
  return d;
}
float alto(vec2 p,float d){
  float f=1.-exp(min(d,0.)/13.);vec2 u=p*.0085;
  return 34.*sqrt(max(f*(2.-f),0.))+44.*no(u*.9+vec2(T*.5,-T*.9)+1.3*vec2(no(u-T*.4),no(u.yx+T*.3+7.)));
}
void main(){
  vec2 p=vec2(gl_FragCoord.x,H-gl_FragCoord.y)/q;
  float d=campo(p),px=.75/q;
  if(d>px){float s=exp(-d*.05)*.45;o=vec4(0,0,0,F>0.?0.:s);return;}
  vec2 e=vec2(1.6,0);float a0=alto(p,d);
  vec3 n=normalize(vec3(-(alto(p+e,campo(p+e))-a0),-(alto(p+e.yx,campo(p+e.yx))-a0),1.6*1.15));
  float al=smoothstep(px,-px,d);
  o=vec4(fine(vernice(n,1.,1.))*al,al);
}`;
  const lin = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a))),
    caso = s => () => (s = (s * 16807) % 2147483647) / 2147483647,
    img = u =>
      new Promise((ok, no) => {
        const i = new Image();
        i.onload = () => ok(i);
        i.onerror = no;
        i.src = u;
      });
  /* occhi: gli stessi disegni della Home */
  const OCCHI = {
    lui: [186, "M-23-11Q-16-14-4-14L15-15Q25-15 24-6Q22 6 14 11Q-2 18-15 12Q-25 5-23-11z"],
    lei: [187, "M-24-1C-21-13-9-19 4-18C16-17 24-12 33-9C28-4 26 0 24 4C19 13 10 17 0 17C-14 17-24 10-24-1z"]
  };
  /* `im` si carica solo quando il tasto si avvicina */
  const TIPI = {
    dropgo: { c: [0.11, 0.87, 0.46], im: "goccia/felpa-verde.webp?v=96", chi: "lui" },
    dropcu: { c: [1, 0.72, 0.05], im: "goccia/droppina.webp?v=1", chi: "lei" },
    droptr: { c: [0.72, 0.75, 0.8], im: "tasti/trap.webp?v=1", cromo: 1 },
    droppk: { c: [1.26, 0.44, 0.94], im: "tasti/punk.webp?v=1" }, // rosa chiaro e freddo, staccato dal rosso di MUNDI (Luca, 1 gen 2027). Sopra 1 apposta: la luce da pellicola scalda e scurisce
    dropin: { c: [0.1, 0.62, 0.97], im: "tasti/lava.webp?v=1" },
    droprm: { c: [0.86, 0.1, 0.22], im: "tasti/mundi.webp?v=1" },
    dropbo: { c: [0.56, 0.36, 1.12], im: "tasti/bolo.webp?v=1" }, // il viola di Emilio, lo skater di Bologna
    dropli: { c: [1.06, 0.4, 0.08], im: "tasti/liguria.webp?v=1" }, // l'arancione della Lanterna al tramonto
    /* piccolo, col nome di un artista: apre il DROP con solo la sua roba (banner di buon anno) */
    dropar: { c: [0.11, 0.87, 0.46], im: "tasti/drop.webp?v=1", mini: 1 },
    /* DROP THE SILENCE, il gioco di carte: della famiglia ma piccolo, DROP e CURIOSITY restano i protagonisti (Luca, 1 gen 2027: "un po' più discreto... con calma") */
    giobt: { c: [0.13, 0.89, 0.49], im: "tasti/silence.webp?v=1", mini: 1 }
  };
  let prontoT, gl, sup, pT, pO, uT, uO, vuota;
  /* Preparare una vernice costa caro alla scheda grafica (secondi, su un telefono non nuovo) e intanto si fermava tutta la pagina. Ora si prepara una vernice alla volta, si aspetta che abbia finito senza bloccare niente, le si fa disegnare un punto, e solo allora si usa. Fino a quel momento restano i disegni del foglio di stile. Vale anche per liquido.js */
  let coda = Promise.resolve();
  const dormi = ms => new Promise(z => setTimeout(z, ms));
  const programma = (g, fs, nomi) =>
    (coda = coda
      .catch(() => {})
      .then(async () => {
        const vivo = () => {
          if (g.isContextLost()) throw Error("scheda grafica persa");
        };
        vivo();
        const par = g.getExtension("KHR_parallel_shader_compile"),
          pr = g.createProgram();
        for (const [k, s] of [
          [g.VERTEX_SHADER, VS],
          [g.FRAGMENT_SHADER, fs]
        ]) {
          const z = g.createShader(k);
          g.shaderSource(z, s);
          g.compileShader(z);
          g.attachShader(pr, z);
        }
        g.bindAttribLocation(pr, 0, "a");
        g.linkProgram(pr);
        g.flush();
        for (let i = 0; par && i < 200 && !g.getProgramParameter(pr, par.COMPLETION_STATUS_KHR); i++) await dormi(40), vivo();
        if (!g.getProgramParameter(pr, g.LINK_STATUS)) throw Error((g.getAttachedShaders(pr) || []).map(z => g.getShaderInfoLog(z)).join() || "programma");
        g.useProgram(pr);
        g.viewport(0, 0, 1, 1);
        g.drawArrays(g.TRIANGLES, 0, 3);
        const f = g.fenceSync(g.SYNC_GPU_COMMANDS_COMPLETE, 0);
        g.flush();
        for (let i = 0; f && i < 150 && g.getSyncParameter(f, g.SYNC_STATUS) !== g.SIGNALED; i++) await dormi(40), vivo();
        g.deleteSync(f);
        await dormi(60);
        return [pr, Object.fromEntries(nomi.map(n => [n, g.getUniformLocation(pr, n)]))];
      }));
  const trama = s => {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, s);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  };
  const accendi = () => {
    const nuova = !sup;
    sup = sup || D.createElement("canvas");
    gl = sup.getContext("webgl2", { alpha: true, antialias: false, premultipliedAlpha: true, preserveDrawingBuffer: false });
    if (!gl) throw Error("senza webgl2");
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    pT = null;
    prontoT = programma(gl, TASTO, ["T", "H", "q", "C", "X", "M", "Z", "G", "J", "K", "S", "V", "E", "N", "I", "O"]).then(x => ([pT, uT] = x));
    prontoT.catch(() => {});
    const v = D.createElement("canvas");
    v.width = v.height = 1;
    vuota = trama(v);
    /* se il telefono si riprende la scheda grafica tornano i tasti disegnati; se la ridà, torna la vernice */
    if (nuova) {
      const s0 = sup;
      s0.addEventListener("webglcontextlost", e => {
        e.preventDefault();
        if (sup !== s0) return;
        spegni();
        /* l'iPhone spesso la riprende quando si apre un gioco e non la ridà: tornati in Home se ne chiede una nuova */
        let n = 0;
        const ancora = () => {
          if (gl || sup !== s0 || n++ > 40) return;
          if (D.hidden || /\b(gio-on|sk-on|zapping|giocando)\b/.test(D.body.className)) return void setTimeout(ancora, 1500);
          sup = null;
          nasci();
        };
        setTimeout(ancora, 2500);
      });
      s0.addEventListener("webglcontextrestored", () => sup === s0 && nasci());
    }
  };
  let L = [],
    gira = 0,
    corsa = 0;
  const spegni = () => {
    L.forEach(b => (b.a.classList.remove("vivo"), b.tela.remove(), (b.io = null)));
    L = [];
    occhio.disconnect();
    gl = pO = null;
    cancelAnimationFrame(gira);
    gira = 0;
  };
  /* la tela condivisa cresce soltanto: ogni tasto ne usa l'angolo in basso */
  const spazio = (w, h) => {
    if (sup.width < w) sup.width = w;
    if (sup.height < h) sup.height = h;
    gl.viewport(0, 0, w, h);
  };
  const MX = 11,
    MY = 14,
    GIU = 44;
  const tre = b => b.k === "droppk" || b.k === "dropin" || b.k === "droprm" || b.k === "dropbo" || b.k === "dropli";
  const misura = b => {
    const r = b.a.getBoundingClientRect();
    if (!r.width) return false;
    /* s = quanto è grande rispetto al telefono: onde, colature e bordo crescono insieme al tasto. Da qui in poi le misure sono divise per s */
    const s = (b.s = TIPI[b.k].mini ? r.height / 104 : tre(b) ? r.width / 184 : Math.max(1, r.height / 204)),
      q = Math.min(devicePixelRatio || 1, TIPI[b.k].mini ? 3 : r.width > 500 ? 1.5 : 2) * nitido;
    b.w = r.width / s;
    b.h = r.height / s;
    b.q = q * s;
    b.tela.width = Math.round((b.w + MX * 2) * b.q);
    b.tela.height = Math.round((b.h + MY + GIU) * b.q);
    Object.assign(b.tela.style, { left: -MX * s + "px", top: -MY * s + "px", width: r.width + MX * 2 * s + "px", height: r.height + (MY + GIU) * s + "px" });
    b.ang = tre(b) ? (b.k === "droprm" ? 62 : 46) : (parseFloat(getComputedStyle(b.a).borderTopLeftRadius) || 40) / s; // nel trittico cola solo la pancia: sotto a MUNDI c'è il vuoto tra gli altri due
    const o = b.a.querySelector(".orb").getBoundingClientRect(); // il buco sta dove il foglio di stile mette la goccia
    b.g = [o.left - r.left + o.width / 2, o.top - r.top + (o.height * 1.423) / 2.163, o.height / 2.163].map(x => x / s);
    const R = caso(b.i * 97 + 11),
      n = TIPI[b.k].mini ? 2 : Math.max(3, Math.min(6, Math.round(b.w / 75)));
    const lun = tre(b) && { droppk: [0.12, 1, 0.3], dropin: [0.7, 0.2, 0.45], droprm: [0.25, 0.9, 0.1], dropbo: [0.5, 0.15, 1], dropli: [1, 0.3, 0.6] }[b.k]; // una lunga e due corte, mai in fila uguali
    b.j = Array.from({ length: n }, (_, i) => {
      /* mai oltre 34 px sotto al tasto (per s), goccia che cade compresa: il foglio di stile lascia quello spazio, così un tasto non cola sull'altro (Luca, 30 dic 2026). Una lunga, due medie, le altre appena accennate: in fila uguali sembrano una frangia */
      const g = lun ? lun[i] : [1, 0.2, 0.6, 0.12, 0.8, 0.3][(i * 2 + b.i) % 6];
      return { x: b.ang + ((b.w - b.ang * 2) * (i + 0.1 + R() * 0.8)) / n, r: 4 + g * 4.4 + R(), l: 2 + g * 14, p: 8 + R() * 7, f: R() * 12, cade: g > 0.5 };
    });
    return true;
  };
  let nitido = 1,
    lenti = 0,
    prima = 0,
    scorre = 0;
  const dito = { x: 0, y: 0, v: 0 },
    scossa = { y: 0, v: 0 };
  let sy = scrollY;
  const disegna = (b, t) => {
    const W = b.tela.width,
      H = b.tela.height;
    spazio(W, H);
    gl.useProgram(pT);
    gl.clearColor(0, 0, 0, 0);
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(0, 0, W, H);
    gl.clear(gl.COLOR_BUFFER_BIT);
    const u = uT,
      k = TIPI[b.k],
      e = t - b.nato,
      z = b.g[2];
    gl.uniform1f(u.T, t + b.i * 13);
    gl.uniform1f(u.H, H);
    gl.uniform1f(u.q, b.q);
    gl.uniform3fv(u.C, k.c);
    gl.uniform1f(u.X, k.cromo || 0);
    gl.uniform2f(u.M, MX, MY);
    gl.uniform4f(u.Z, b.w, b.h, b.ang, tre(b) ? 1 : 0);
    gl.uniform4f(u.G, b.g[0], b.g[1], z, 1);
    const J = new Float32Array(24);
    b.j.forEach((j, i) => {
      /* cresce piano, si assottiglia, la goccia si stacca e cade, il resto torna su */
      const c = ((t + j.f) % j.p) / j.p,
        su = c < 0.72 ? 0.35 + 0.65 * (c / 0.72) ** 1.6 : 0.35 + 0.65 * Math.exp(-(c - 0.72) * 14),
        ca = lin(c, 0.72, 0.8);
      J.set([j.x, j.l * su, j.r, j.cade && ca > 0 && ca < 1 ? 1 + 18 * ca * ca : 0], i * 4);
    });
    gl.uniform4fv(u.J, J);
    const tt = t - b.toc;
    gl.uniform4f(u.K, b.tx / b.s, b.ty / b.s, tt, tt < 1.4 ? Math.exp(-tt * 3) : 0);
    gl.uniform2f(u.S, scossa.y, scossa.y * 0.4);
    /* chi si affaccia: sale con una molla, respira, ogni tanto si abbassa e ricompare. Lei è più dispettosa: lo fa più spesso e strizza l'occhio */
    let dy = 0,
      in_ = 0,
      sx = 1,
      dx = 1,
      gx = 0,
      gy = 0;
    if (k.chi) {
      const lei = k.chi === "lei",
        P = lei ? 7.4 : 10.6,
        c = (e + (lei ? 3 : 0)) % P,
        giu = lin(c, P - 1.5, P - 1.15) * (1 - lin(c, P - 0.55, P - 0.15)),
        nasce = e < 1.6 ? Math.exp(-4.6 * e) * Math.cos(9 * e) : 0;
      dy = nasce * 1.25 + giu * (lei ? 0.95 : 0.55) + 0.018 * Math.sin(t * 1.7 + b.i);
      in_ = 0.045 * Math.sin(t * 0.8 + b.i * 2) + scossa.y * 0.12 + (lei ? -0.05 : 0.05);
      const bat = x => 1 - Math.exp(-(((x - 0.09) * 22) ** 2)),
        B = bat((t + b.i * 1.7) % 3.7);
      sx = dx = Math.min(B, 1 - 0.85 * lin(c, P - 1.6, P - 1.45) * (1 - lin(c, P - 0.4, P - 0.25)));
      if (lei) dx = Math.min(dx, 1 - 0.92 * lin(c, 2.2, 2.3) * (1 - lin(c, 2.75, 2.9)));
      /* guarda il dito se c'è, sennò si gira ogni tanto verso il nome */
      const g = Math.sin(t * 0.55 + b.i * 2);
      gx = g > 0.45 ? 1 : g < -0.75 ? -0.7 : 0;
      if (dito.v > t - 2) {
        gx = Math.max(-1, Math.min(1, (dito.x - b.sx - b.g[0] * b.s) / 140));
        gy = Math.max(-1, Math.min(1, (dito.y - b.sy - b.g[1] * b.s) / 120));
      }
      b.ox += (gx - b.ox) * 0.16;
      b.oy += (gy - b.oy) * 0.16;
      gl.uniform4f(u.V, scossa.y * 4, z * (0.0 + dy), z * 2.2, in_);
      gl.uniform4f(u.E, sx, dx, b.ox, b.oy);
      gl.uniform1f(u.N, 1);
    } else {
      gl.uniform4f(u.V, 0, z * (-0.33 + 0.03 * Math.sin(t * 1.6 + b.i)), z * 1.04, 0.05 * Math.sin(t * 1.1 + b.i) + scossa.y * 0.1);
      gl.uniform4f(u.E, 1, 1, 0, 0);
      gl.uniform1f(u.N, 0);
    }
    gl.uniform1i(u.I, 0);
    gl.uniform1i(u.O, 1);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, b.occhi || vuota);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, b.chi || vuota);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    b.x2.clearRect(0, 0, W, H);
    b.x2.drawImage(sup, 0, sup.height - H, W, H, 0, 0, W, H);
  };
  /* trenta volte al secondo bastano: metà fatica */
  const giro = ora => {
    gira = 0;
    if (!gl) return;
    const V = L.filter(b => b.si && b.chi);
    if (!V.length || D.hidden || corsa || D.body.classList.contains("zapping")) return;
    gira = requestAnimationFrame(giro);
    const dt = ora - prima;
    if (dt < 30) return;
    if (scorre > ora) return (prima = ora); // mentre scorri sta fermo, come il resto della vernice (liquido.js)
    if (dt < 400 && dt > 58) {
      if (++lenti > 14 && nitido > 0.55) {
        lenti = 0;
        nitido *= 0.8;
        L.forEach(misura);
      }
    } else if (lenti) lenti--;
    prima = ora;
    const vel = Math.max(-60, Math.min(60, scrollY - sy));
    sy = scrollY;
    scossa.v += vel * 0.006 - scossa.y * 0.2;
    scossa.v *= 0.86;
    scossa.y = Math.max(-1, Math.min(1, scossa.y + scossa.v));
    for (const b of V) {
      if (dito.v > ora / 1e3 - 2) {
        const r = b.a.getBoundingClientRect();
        b.sx = r.left;
        b.sy = r.top;
      }
      disegna(b, ora / 1e3);
    }
  };
  const avanti = () => {
    if (!gl) return;
    if (fermo.matches) return L.forEach(b => b.si && b.chi && disegna(b, b.nato + 4.4));
    if (!gira) gira = requestAnimationFrame(giro);
  };
  const occhio = new IntersectionObserver(
    E =>
      E.forEach(e => {
        const b = L.find(b => b.a === e.target);
        if (!b) return;
        b.si = e.isIntersecting;
        /* un'immagine non arrivata non spegne gli altri tasti: si riprova */
        const va = () => b.si && gl && carica(b).then(avanti, x => (x && x.type === "error" ? ((b.io = null), setTimeout(va, 3000)) : spegni()));
        va();
      }),
    { rootMargin: "80px 0px" }
  );
  const carica = b =>
    (b.io ||= (async () => {
      const k = TIPI[b.k],
        i = await img(b.a.dataset.im || k.im).catch(() => img(k.im));
      await prontoT;
      if (!gl) return;
      if (!misura(b)) return void (b.io = null); // ancora nascosto: si riprova quando si vede
      if (k.chi) {
        const c = D.createElement("canvas"),
          x = c.getContext("2d"),
          [sx, f] = OCCHI[k.chi];
        c.width = 460;
        c.height = 552;
        x.fillStyle = "#fff";
        for (const [cx, v] of [
          [sx, -1],
          [273, 1]
        ]) {
          x.setTransform(v, 0, 0, 1, cx, 280);
          x.fill(new Path2D(f));
        }
        b.occhi = trama(c);
      }
      b.chi = trama(i);
      b.nato = performance.now() / 1e3;
      disegna(b, b.nato + (fermo.matches ? 4.4 : 0));
      b.a.classList.add("vivo");
    })());
  /* un tasto in più, anche arrivato dopo */
  const aggiungi = a => {
    if (!gl || L.some(b => b.a === a)) return;
    const tela = D.createElement("canvas");
    tela.className = "tv";
    tela.setAttribute("aria-hidden", "true");
    a.prepend(tela);
    const b = { a, i: L.length, tela, x2: tela.getContext("2d"), k: Object.keys(TIPI).find(k => a.classList.contains(k)), toc: -9, tx: 0, ty: 0, ox: 0, oy: 0, sx: 0, sy: 0 };
    L.push(b);
    occhio.observe(a);
    a.addEventListener(
      "pointerdown",
      e => {
        const r = a.getBoundingClientRect();
        b.tx = e.clientX - r.left;
        b.ty = e.clientY - r.top;
        b.toc = performance.now() / 1e3;
      },
      { passive: true }
    );
  };
  const nasci = () => {
    if (gl) return;
    try {
      accendi();
    } catch (e) {
      console.warn("tasti", e);
      gl = null;
      return;
    }
    L = [];
    D.querySelectorAll(".dropgo,.dropcu,.droptr,.droppk,.dropin,.droprm,.dropbo,.dropli,.dropar,.giobt").forEach(aggiungi);
    new ResizeObserver(() => {
      L.forEach(b => b.chi && misura(b));
      avanti();
    }).observe(D.querySelector(".due"));
    addEventListener("pointermove", e => ((dito.x = e.clientX), (dito.y = e.clientY), (dito.v = performance.now() / 1e3)), { passive: true });
    addEventListener("scroll", () => (scorre = performance.now() + 160), { passive: true });
    ["visibilitychange", "scroll"].forEach(k => D.addEventListener(k, avanti, { passive: true }));
    addEventListener("hashchange", () => setTimeout(avanti, 60));
    /* lo scoppio si prepara con calma, quando il telefono non ha altro da fare */
    (window.requestIdleCallback || (f => setTimeout(f, 1500)))(() => {
      if (gl) programma(gl, ONDA, ["T", "H", "q", "C", "X", "R", "P", "A", "F", "Y", "B"]).then(x => gl && ([pO, uO] = x), e => console.warn("onda", e));
    });
  };
  /* ---------- lo scoppio ---------- */
  const CAMBIA = 400, // quando sotto cambia pagina
    FINE = 1050;
  /* da = [x, y]: scoppia da lì e non dal tasto */ const parti = (a, vai, video, da) => {
    const b = L.find(b => b.a === a);
    if (!gl || !pO || !b || !b.chi || fermo.matches || corsa) return vai();
    corsa = 1;
    /* un solo setTimeout corto, partito dal tocco: così iPhone lo considera ancora un tocco e lascia partire l'audio. Niente promesse né requestAnimationFrame qui */
    let F0 = 0,
      Y = [0, 0, innerWidth, innerHeight];
    setTimeout(() => {
      vai();
      const v = video();
      if (v) Y = v;
      F0 = performance.now();
    }, CAMBIA);
    const c = D.createElement("canvas"),
      x = c.getContext("2d"),
      s = Math.max(1, Math.min(innerWidth, innerHeight) / 520), // sugli schermi grandi onde e spruzzi più grandi
      W = innerWidth / s,
      H = innerHeight / s,
      k = TIPI[b.k],
      q = s * Math.min(1.25, devicePixelRatio || 1) * Math.min(1, Math.sqrt(620000 / (innerWidth * innerHeight))) * nitido,
      r = a.getBoundingClientRect(),
      R = caso(Math.floor(performance.now()) + 1),
      px = da ? da[0] : b.toc > performance.now() / 1e3 - 1 ? r.left + b.tx : r.left + r.width / 2,
      py = da ? da[1] : b.toc > performance.now() / 1e3 - 1 ? r.top + b.ty : r.top + r.height / 2,
      Sp = Array.from({ length: 14 }, (_, i) => {
        const g = (i / 14) * 6.283 + R() * 0.4;
        return [Math.cos(g), Math.sin(g), 0.55 + R() * 0.75, 9 + R() * 22];
      });
    c.className = "tonda";
    c.width = Math.round(W * q);
    c.height = Math.round(H * q);
    D.body.append(c);
    navigator.vibrate && navigator.vibrate(12);
    const t0 = performance.now(),
      f = () => {
        const ora = performance.now(),
          t = ora - t0,
          fi = F0 ? (ora - F0) / (FINE - CAMBIA) : 0;
        if (fi >= 1 || !gl || t > 2600) {
          c.remove();
          corsa = 0;
          return avanti();
        }
        spazio(c.width, c.height);
        gl.useProgram(pO);
        gl.scissor(0, 0, c.width, c.height);
        gl.clear(gl.COLOR_BUFFER_BIT);
        const A = Math.min(1, t / (CAMBIA - 40)),
          B = new Float32Array(56);
        Sp.forEach(([sx, sy, v, z], i) => {
          const g = 1 - (1 - A) ** 2.2;
          B.set([px / s + sx * v * g * H * 0.62, py / s + sy * v * g * H * 0.62 + 160 * A * A, z * Math.min(1, A * 5), 0], i * 4);
        });
        gl.uniform1f(uO.T, t / 1e3 + 3);
        gl.uniform1f(uO.H, c.height);
        gl.uniform1f(uO.q, q);
        gl.uniform3fv(uO.C, k.c);
        gl.uniform1f(uO.X, k.cromo || 0);
        gl.uniform2f(uO.R, W, H);
        gl.uniform4f(uO.P, (r.left + r.width / 2) / s, (r.top + r.height / 2) / s, r.width / 2 / s, r.height / 2 / s);
        gl.uniform1f(uO.A, A * A * (0.35 + 0.65 * A));
        gl.uniform1f(uO.F, fi ? Math.max(0.0001, fi) : 0);
        gl.uniform4fv(uO.Y, Y.map(x => x / s));
        gl.uniform4fv(uO.B, B);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        x.clearRect(0, 0, c.width, c.height);
        x.drawImage(sup, 0, sup.height - c.height, c.width, c.height, 0, 0, c.width, c.height);
        requestAnimationFrame(f);
      };
    f();
  };
  /* Accendere una scheda grafica ferma la pagina finché il telefono non risponde: su un Android vero la Home arrivava dopo cinque secondi (misura di Luca, 1 gen 2027). Prima si riempie la Home, poi si accendono, una alla volta. Se i dati non arrivano, comunque dopo sei secondi */
  let accese = new Promise(ok => {
    if (window.DRPDATI) return ok();
    addEventListener("jerks-dati", ok, { once: true });
    setTimeout(ok, 6000);
  });
  const calma = f => (accese = accese.then(() => dormi(60)).then(f).catch(e => console.warn("vernice", e)));
  calma(nasci);
  return { parti, aggiungi, L: () => L, VS, BASE, programma, calma }; // VS e BASE: la stessa vernice la usa liquido.js
})();
