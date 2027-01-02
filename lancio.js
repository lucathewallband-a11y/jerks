/* Le prime schermate della Home, una cosa alla volta (Luca, 1 gen 2027: "come se fosse un sito commerciale, uno che mi interessa a vendere questa cosa").
   Una goccia di vetro e vernice con dentro i pezzi veri: ogni pochi secondi ne cade un altro e allarga la sua onda. Verde la musica, gialla i fatti, stessa misura.
   Usa la vernice di tasti.js (DRPT.BASE). Una scheda grafica sola per tutte le gocce. Ferma fuori schermo, mentre si scorre e con "Riduci movimento". Finché la vernice non è pronta, o se il telefono non ce la fa, c'è la stessa goccia ferma: foto ritagliata uguale e cornice disegnata (sfondi/goccia-riserva-*.webp, fatta da questo shader). Le foto cambiano lo stesso. Mai una copertina sgranata: se non c'è grande si passa a un altro pezzo (Luca, 1 gen 2027, da un Android: "tutta spizzellata").
   DRPLAN.monta(tela, { c: colore, voci: [{ id, t, a, src: [indirizzi], z: ingrandimento, v: [x, y, lato] del volto, alto }], cambia(voce) }) */
window.DRPLAN = (() => {
  "use strict";
  const D = document,
    T0 = window.DRPT,
    fermo = matchMedia("(prefers-reduced-motion:reduce)"),
    OGNI = 4200, // ogni quanto cade il pezzo dopo
    ONDA = 1500, // quanto dura la caduta con la sua onda
    zitto = 0;
  const FS =
    T0 &&
    T0.BASE +
      `uniform vec2 W;      // larghezza e altezza della tela
uniform vec3 G;      // la goccia: centro, grandezza
uniform float U;     // caduta: 0 prima, 1 finita
uniform vec4 A0,A1;  // ritaglio delle due immagini: centro e scala in x e y
uniform sampler2D t0,t1;
const float COLPO=.30; // quando la goccia tocca il centro
float forma(vec2 p){
  float b=exp(-7.*max(U-COLPO,0.))*step(COLPO,U);
  p.x*=1.+.030*sin(T*1.5+p.y*1.7)+.05*b*sin(U*34.);
  p.y*=1.+.022*sin(T*1.5+2.2)-.05*b*sin(U*34.);
  p.x+=.046*sin(T*1.1+p.y*2.1)*smoothstep(.5,-1.4,p.y);
  return goccia(p);
}
float unisci(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
// una colata: filo che scende da y per l, con la goccia che pesa in fondo
float cola(vec2 p,float x,float y,float l,float r){
  float k=clamp((p.y-y)/l,0.,1.);
  return length(p-vec2(x,y+l*k))-r*mix(.62,1.,smoothstep(.35,1.,k));
}
// colate fuori, sotto alla pancia. Una ogni tanto si stacca, cade e svanisce prima del tasto
// una colata che si gonfia, si allunga, molla la sua goccia e si ritira. Tre fanno a turno: ne cade una ogni due secondi circa
float molla(float d,vec2 p,float x,float y,float l,float r,float fase){
  float f=fract(T/5.4+fase),g=smoothstep(0.,.60,f)*(1.-smoothstep(.60,.72,f));
  d=min(d,cola(p,x+.012*sin(T*1.7+x*9.)*g,y,l+.20*g,r*(1.+.16*g)));
  if(f>.60&&f<.86){float t=(f-.60)*5.4,c=y+l+.20+1.5*t*t;d=unisci(d,length((p-vec2(x,c))*vec2(1.,.80))-r*.86*smoothstep(1.27,1.10,c),.05*step(c,1.2)+.001);}
  return d;
}
float fuori(vec2 p){
  float d=cola(p,-.45,.53,.17+.07*sin(T*.9),.046);
  d=min(d,cola(p,.01,.69,.09+.05*sin(T*1.1+2.),.040));
  d=min(d,cola(p,-.62,.34,.16+.05*sin(T*.8+5.),.034));
  d=molla(d,p,-.20,.66,.17,.052,.36);
  d=molla(d,p,.24,.65,.15,.056,0.);
  d=molla(d,p,.49,.50,.13,.044,.70);
  return d;
}
vec3 img(sampler2D s,vec4 a,vec2 p){vec2 u=a.xy+p*a.zw;return texture(s,u).rgb*smoothstep(-.10,.03,u.y);} // sopra alla copertina, nella punta, va a buio
void main(){
  vec2 f=vec2(gl_FragCoord.x,H-gl_FragCoord.y)/q,p=(f-G.xy)/G.z;
  float px=1./(G.z*q),corpo=forma(p),d=unisci(corpo,fuori(p),.13);
  // gocce a mezz'aria attorno
  vec4 c=vec4(0);
  for(int i=0;i<3;i++){
    float k=float(i);
    vec2 o=vec2((k<1.5?1.:-1.)*(G.x<W.x*.5?-1.:1.)*(.62+.2*k-.12*k*k),-1.02+.36*k+.11*sin(T*.9+k*2.));o.x+=.05*sin(T*.7+k*1.3);
    float r=.030+.028*fract(k*.618+.2),e=length(p-o)-r;
    if(e<px){float z=sqrt(max(0.,1.-pow(max(0.,1.+e/r),2.)));vec3 n=normalize(vec3((p-o)/r,z+.25));c=vec4(vernice(n,1.,1.)+C*.30*(.4+.6*n.z),1.)*smoothstep(px,-px,e);}
  }
  // alone di luce del colore: respira col tempo delle insegne della città (3,43 secondi)
  float re=.5+.5*sin(T*1.8318);
  c+=vec4(C*(.30+.20*re)*exp(-(3.5-.7*re)*max(d,0.))*smoothstep(0.,W.y*.2,f.y)*smoothstep(0.,W.y*.24,W.y-f.y)*smoothstep(0.,W.x*.16,min(f.x,W.x-f.x)),0.)*(1.-c.a);
  if(d<px){
    // bordo di vernice: più grosso in basso, dove pesa
    float an=atan(p.x,p.y),bo=.036+.062*smoothstep(-.7,.8,p.y)+.040*(no(vec2(an*2.6+4.,T*.55))-.5)+.013*sin(an*5.+T*1.4)*smoothstep(-.9,.3,p.y);
    // du: distanza dal filo di fuori, colate comprese; de: dalla goccia e basta
    vec2 e=vec2(.012,0.),P[4]=vec2[4](p+e.xy,p-e.xy,p+e.yx,p-e.yx);
    float du[4],de[4];
    for(int i=0;i<4;i++){float k=forma(P[i]);du[i]=unisci(k,fuori(P[i]),.13);de[i]=k;}
    vec2 gu=normalize(vec2(du[0]-du[1],du[2]-du[3])+1e-5),g=normalize(vec2(de[0]-de[1],de[2]-de[3])+1e-5);
    float ve=corpo+bo,v=-corpo/bo; // 0 fuori, 1 dove comincia il vetro
    // vetro: vicino al bordo l'immagine si piega
    float le=smoothstep(1.,3.6,v);
    vec2 w=p-g*.16*pow(1.-le,2.);
    // la goccia che cade e la sua onda
    float ca=clamp(U/COLPO,0.,1.);
    vec2 pc=vec2(.02*sin(ca*6.),mix(-1.5,-.06,ca*ca));
    float s=max(0.,(U-COLPO)/(1.-COLPO)),rg=s>0.?2.3*(1.-pow(1.-s,1.9)):-1.;
    vec2 dc=p-vec2(0,-.06);float l=length(dc),a2=atan(dc.y,dc.x);
    float fr=l-rg*(1.+.10*(no(vec2(a2*1.9+3.,s*3.))-.5)+.035*sin(a2*7.+s*5.)*(1.-s));
    float sp=.15*(1.-s*.72); // spessore del labbro dell'onda
    float ri=s>0.?sin(clamp(-fr*15.,0.,18.))*exp(fr*3.6)*(1.-s)*step(fr,0.):0.;
    w+=normalize(dc+1e-5)*ri*.07;
    // la foto si muove piano, come ripresa a mano: si avvicina, si allontana, scivola. Mai fuori dal ritaglio
    w=w*(.84+.11*sin(T*.62))+vec2(.05*sin(T*.53),.045*sin(T*.41+1.));
    vec3 a=img(t0,A0,w),b=s>0.?img(t1,A1,w):a;
    vec3 l0=mix(b,a,s>0.?smoothstep(-px*2.,px*2.,fr):1.);
    l0*=1.+ri*.35;
    // un filo d'ombra in basso, dà peso
    l0*=mix(1.,.62,smoothstep(.1,.74,p.y));
    // e in alto, dove passa il titolo
    l0*=mix(.10,1.,smoothstep(-1.05,-.5,p.y));
    l0+=C*(.16+.12*re)*smoothstep(-.35,-1.3,p.y); // la punta prende il colore, non è un buco nero
    // ombra che il bordo fa sull'immagine
    l0*=.42+.58*smoothstep(.9,2.5,v);
    // labbro di vernice dell'onda
    if(s>0.&&s<1.&&abs(fr)<sp){
      float k=fr/sp,z=sqrt(1.-k*k);vec3 n=normalize(vec3(normalize(dc+1e-5)*k,z*.8+.12));
      l0=mix(l0,vernice(n,1.,1.)+C*.28,smoothstep(1.,.86,abs(k))*smoothstep(1.,.8,s));
    }
    if(U>0.&&s<=0.){
      float r=.115,k=length((p-pc)*vec2(1.+.35*ca,1.-.2*ca))-r;
      if(k<px){float z=sqrt(max(0.,1.-pow(max(0.,1.+k/r),2.)));vec3 n=normalize(vec3((p-pc)/r,z+.2));l0=mix(l0,vernice(n,1.,1.)+C*.28,smoothstep(px,-px,k));}
    }
    // luci sul vetro: finestra in alto a sinistra, filo di luce in basso a destra
    vec3 nv=normalize(vec3(g*vec2(smoothstep(0.,.3,abs(p.x)),1.)*(1.-smoothstep(.8,5.,v))*smoothstep(-1.15,-.5,p.y)*.95+p*.16,1.));
    l0+=vec3(.95,1.,.98)*studio(reflect(vec3(0,0,-1),nv))*.16;
    vec2 q1=p-vec2(-.34,-.34);q1=mat2(.82,.57,-.57,.82)*q1;
    l0+=.30*smoothstep(1.,.2,length(q1/vec2(.075,.27)));
    // un riflesso morbido attraversa il vetro
    float ri2=p.x*.82+p.y*.42-mix(-2.2,2.2,fract(T/5.2));l0+=vec3(.85,.95,1.)*.13*exp(-ri2*ri2*26.);
    l0+=C*(.50+.35*re)*smoothstep(2.3,1.,v)*smoothstep(-.1,.7,dot(g,normalize(vec2(.5,.8))));
    // il bordo
    float mz=bo*.5;
    vec2 k=gu*(1.-clamp(-d/mz,0.,1.))-g*(1.-clamp(ve/mz,0.,1.));
    float z=sqrt(max(0.,1.-dot(k,k)));
    vec3 n=normalize(vec3(k,z*.85+.10));
    vec3 rim=vernice(n,1.,mix(.9,1.,smoothstep(1.,-.6,p.y)));
    rim=rim*1.12+C*(.26+.16*re)*smoothstep(-.9,.5,n.z-n.y); // accesa anche di notte: la vernice della città è più scura
    l0=mix(rim,l0,smoothstep(1.-.035,1.+.035,v));
    float m=smoothstep(px,-px,d);
    c=mix(c,vec4(l0,1.),m);
  }
  o=vec4(fine(c.rgb)*step(.002,c.a+c.r+c.g+c.b),max(c.a,0.));
}`;
  let gl, sup, pr, u, pronto, gira = 0, scorre = 0, lenti = 0, nitido = 1, prima = 0;
  const L = [];
  const accendi = async () => {
    sup = D.createElement("canvas");
    gl = sup.getContext("webgl2", { alpha: true, antialias: false, premultipliedAlpha: true });
    if (!gl) throw Error("senza webgl2");
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    return T0.programma(gl, FS, ["T", "H", "q", "C", "X", "W", "G", "U", "A0", "A1", "t0", "t1"]).then(x => {
      [pr, u] = x;
    });
  };
  /* la scheda grafica è sparita, o non è mai arrivata: resta la goccia ferma e si riprova, tre volte al massimo */
  let prove = 0;
  const spegni = () => {
    gl = pr = pronto = null;
    prima = 0;
    L.forEach(b => {
      b.el.classList.remove("viva");
      if (b.poi) b.foto = b.poi;
      else if (b.ora) b.foto = b.ora;
      b.ora = b.poi = b.nuovo = null;
      b.dal = b.detto = 0;
      if (b.foto) mostra(b, b.foto);
    });
    if (T0 && prove++ < 3) setTimeout(vernicia, 2500 * prove);
  };
  const vernicia = () => {
    if (!T0 || pronto) return;
    pronto = accendi();
    const mia = sup;
    mia.addEventListener("webglcontextlost", e => (e.preventDefault(), sup === mia && gl && spegni()));
    pronto.then(
      () => sup === mia && L.forEach(accogli),
      e => (console.info("lancio:", e.message), sup === mia && spegni())
    );
  };
  /* la foto che c'è già nella goccia ferma passa a quella viva, senza salti */
  const accogli = b => {
    if (!gl || !pr || b.ora || !b.foto) return;
    b.ora = { ...b.foto, tr: trama(b.foto.i) };
    b.prossimo = performance.now() + OGNI * 0.7;
    misura(b);
    avanti();
    carica(b);
  };
  const MIN = 160; // pixel di foto per ogni misura della goccia: sotto, si vedrebbe sgranata
  const foto = async v => {
    for (const s of v.src) {
      const i = new Image();
      i.crossOrigin = "anonymous";
      i.src = s;
      try {
        await i.decode();
        /* YouTube risponde con un francobollo grigio quando la misura grande non c'è */
        const r = ritaglio(i, v);
        if (r[2] * i.naturalWidth >= MIN) return { v, i, rit: r };
      } catch (_) {}
    }
    throw Error("foto");
  };
  const trama = i => {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, i);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  };
  /* la copertina riempie la goccia in altezza. Le 4:3 di riserva hanno le bande nere: si taglia dentro. Il volto sta di solito un po' sopra al centro: la goccia lo mette nella pancia */
  /* come sta la copertina nella goccia: il volto (v.v, da volti.json, in centesimi) nella pancia e abbastanza vicino da riconoscerlo. Mai fuori dalla copertina, né sulle bande nere (v.z, e le 4:3 di riserva che le hanno sempre) */
  const ritaglio = (i, v) => {
    const l = i.naturalWidth,
      h = i.naturalHeight,
      q = Math.abs(l / h - 4 / 3) < 0.02 ? (l * 9) / 16 : h, // l'immagine vera dentro alla 4:3
      z = v.z || 1,
      my = (h - q / z) / 2,
      mx = (l - l / z) / 2,
      tanto = Math.min((h - my * 2) / 2.24, (l - mx * 2) / 1.56), // pixel per ogni misura della goccia, a copertina intera
      f = v.v && !v.alto,
      s = f ? Math.max(tanto / 1.9, Math.min(tanto, ((v.v[2] / 100) * l) / 0.6)) : tanto,
      tra = (a, b, c) => Math.max(a, Math.min(b, c)),
      x = tra(mx + 0.76 * s, l - mx - 0.76 * s, f ? (v.v[0] / 100) * l : l / 2),
      y = v.alto ? h * 0.42 : tra(my + (f ? 1.02 : 1.46) * s, h - my - 0.76 * s, f ? (h - q) / 2 + (v.v[1] / 100) * q + 0.16 * s : h / 2);
    return [x / l, y / h, s / l, s / h];
  };
  const misura = b => {
    const r = b.tela.parentNode.getBoundingClientRect();
    if (!r.width) return;
    b.w = r.width;
    b.h = r.height;
    b.el.style.setProperty("--h", Math.round(b.h) + "px");
    const g = getComputedStyle(b.el);
    b.r = (b.h * +g.getPropertyValue("--gk")) / 2.3;
    b.x = b.w * +g.getPropertyValue("--gx");
    b.q = Math.min(devicePixelRatio || 1, r.height > 560 ? 1.4 : 2) * nitido;
    b.tela.width = Math.round(b.w * b.q);
    b.tela.height = Math.round(b.h * b.q);
  };
  const disegna = (b, t) => {
    const w = b.tela.width,
      h = b.tela.height;
    if (sup.width < w) sup.width = w;
    if (sup.height < h) sup.height = h;
    gl.viewport(0, 0, w, h);
    gl.useProgram(pr);
    const U = b.dal ? Math.min(1, (t - b.dal) / ONDA) : 0;
    gl.uniform1f(u.T, (t / 1000) % 900);
    gl.uniform1f(u.H, h);
    gl.uniform1f(u.q, b.q);
    gl.uniform3fv(u.C, b.c);
    gl.uniform1f(u.X, 0);
    gl.uniform2f(u.W, b.w, b.h);
    gl.uniform3f(u.G, b.x, b.h - b.r * 1.3, b.r); /* sotto ci stanno le colate intere: non toccano mai il tasto */
    gl.uniform1f(u.U, U);
    [b.ora, b.poi || b.ora].forEach((x, i) => {
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, x.tr);
      gl.uniform1i(u["t" + i], i);
      gl.uniform4fv(u["A" + i], x.rit);
    });
    gl.disable(gl.BLEND);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    b.x2.clearRect(0, 0, w, h);
    b.x2.drawImage(sup, 0, sup.height - h, w, h, 0, 0, w, h);
    /* il titolo cambia quando la goccia tocca */
    if (b.poi && U > 0.34 && !b.detto) {
      b.detto = 1;
      dice(b, b.poi.v);
    }
    if (U >= 1) {
      gl.deleteTexture(b.ora.tr);
      b.ora = b.poi;
      b.poi = null;
      b.dal = b.detto = 0;
      b.prossimo = t + OGNI;
      carica(b);
    }
  };
  const dice = (b, v) => {
    b.el.classList.add("zitta");
    setTimeout(() => {
      scrivi(b, v);
      b.el.classList.remove("zitta");
    }, 170);
  };
  const scrivi = (b, v) => {
    const g = b.el.querySelector("b");
    /* solo il nome: il resto lo dice l'immagine. Chi non vede sente anche il titolo */
    g.textContent = v.a0 || v.a;
    b.el.setAttribute("aria-label", v.a + ", " + v.t);
    /* sta su una riga: un nome lungo si stringe, non si taglia */
    const l = g.textContent.length;
    g.style.fontSize = l > 19 ? `calc(var(--nf) * ${(19 / Math.min(l, 30)).toFixed(2)})` : "";
    b.cambia(v, b.el);
  };
  const prepara = async v => {
    const f = await foto(v);
    return { ...f, tr: trama(f.i) };
  };
  /* il pezzo dopo si prepara mentre guardi questo */
  const carica = async b => {
    for (let n = 0; n < b.voci.length && gl; n++) {
      b.i = (b.i + 1) % b.voci.length;
      try {
        const x = await prepara(b.voci[b.i]);
        /* la stessa di adesso: sono finite le altre */
        if (b.ora && x.v !== b.ora.v) return void (b.nuovo = x);
        gl && gl.deleteTexture(x.tr);
      } catch (_) {}
    }
    /* nessuna è arrivata: si riprova, sennò restava la stessa per sempre */
    if (gl) setTimeout(() => b.ora && !b.nuovo && !b.poi && carica(b), 8000);
  };
  const occupata = () => D.querySelector(".modal.on,.mvp.on,.dv.on,#zap.on");
  const passo = () => {
    gira = 0;
    if (!gl || !pr) return;
    const t = performance.now(),
      V = L.filter(b => b.vicina && b.ora);
    if (!V.length || D.hidden || occupata()) return (prima = 0);
    if (t < scorre) {
      prima = 0;
    } else {
      if (prima) {
        lenti = t - prima > 42 ? lenti + 1 : Math.max(0, lenti - 1);
        if (lenti > 24 && nitido > 0.55) {
          nitido *= 0.8;
          lenti = 0;
          L.forEach(misura);
        }
      }
      prima = t;
      if (gl.isContextLost()) return spegni();
      for (const b of V) {
        if (!fermo.matches && b.nuovo && !b.dal && t > b.prossimo) {
          b.poi = b.nuovo;
          b.nuovo = null;
          b.dal = t;
        }
        disegna(b, t);
        b.el.classList.add("viva");
      }
      if (fermo.matches) return;
    }
    gira = requestAnimationFrame(passo);
  };
  const avanti = () => gl && pr && !gira && (gira = requestAnimationFrame(passo));
  const occhio = new IntersectionObserver(
    E => {
      E.forEach(e => {
        const b = L.find(b => b.el === e.target);
        b.vicina = e.isIntersecting;
        if (b.vicina && !b.chiama) parte(b);
      });
      avanti();
    },
    { rootMargin: "160px 0px" }
  );
  /* la goccia ferma: la foto sta dove la metterebbe lo shader */
  const mostra = (b, f) => {
    const [x, y, l, h] = f.rit,
      q = b.el.querySelector(".lnf"),
      m = f.i.cloneNode();
    m.alt = "";
    m.style.cssText = `left:${((0.74 - x / l) / 0.0148).toFixed(2)}%;top:${((1.423 - y / h) / 0.02163).toFixed(2)}%;width:${(1 / l / 0.0148).toFixed(2)}%;height:${(1 / h / 0.02163).toFixed(2)}%;--cx:${(x * 100).toFixed(1)}%;--cy:${(y * 100).toFixed(1)}%;--cr:${(1.75 * l * 100 * Math.SQRT2 / Math.hypot(1, l / h)).toFixed(1)}%`;
    q.append(m);
    requestAnimationFrame(() => requestAnimationFrame(() => m.classList.add("su")));
    setTimeout(() => { while (q.children.length > 1) q.firstElementChild.remove(); }, 900);
  };
  const cerca = async b => {
    for (let n = 0; n < b.voci.length; n++) {
      b.i = (b.i + 1) % b.voci.length;
      try {
        return await foto(b.voci[b.i]);
      } catch (_) {}
    }
  };
  const parte = async b => {
    b.chiama = 1;
    const f = await cerca(b);
    /* senza rete: si riprova */
    if (!f) return setTimeout(() => ((b.chiama = 0), b.vicina && parte(b)), 6000);
    b.foto = f;
    scrivi(b, f.v);
    mostra(b, f);
    vernicia();
    if (pr) accogli(b);
  };
  /* ferma non vuol dire sempre uguale: anche lì i pezzi si danno il cambio */
  setInterval(async () => {
    if (D.hidden || fermo.matches || occupata()) return;
    for (const b of L)
      if (b.vicina && b.foto && !b.ora && !b.cambio) {
        b.cambio = 1;
        const f = await cerca(b);
        b.cambio = 0;
        if (!f || b.ora || f.v === b.foto.v) continue;
        b.foto = f;
        mostra(b, f);
        dice(b, f.v);
      }
  }, OGNI);
  const monta = (el, o) => {
    if (!el || !o.voci.length || L.some(b => b.el === el)) return;
    /* la goccia ferma della prima è già in index.html: si vede prima che arrivino i dati */
    if (!el.querySelector(".lnr")) el.insertAdjacentHTML("afterbegin", '<i class="lnr"><i class="lng" style="--x:60%;--r:0s"></i><i class="lng" style="--x:33%;--r:-1.9s"></i><i class="lng" style="--x:77%;--r:-3.8s"></i><i class="lnf"></i></i>');
    el.querySelector(".lnr").insertAdjacentHTML("afterend", '<canvas aria-hidden="true"></canvas>');
    const tela = el.querySelector("canvas"),
      b = { el, tela, x2: tela.getContext("2d"), c: o.c, voci: o.voci, cambia: o.cambia, i: -1 };
    scrivi(b, o.voci[0]);
    L.push(b);
    misura(b);
    new ResizeObserver(() => (misura(b), avanti())).observe(el);
    occhio.observe(el);
  };
  addEventListener("scroll", () => ((scorre = performance.now() + 120), avanti()), { passive: true });
  D.addEventListener("visibilitychange", avanti);
  addEventListener("hashchange", () => setTimeout(avanti, 400));
  D.addEventListener("click", () => setTimeout(avanti, 900));
  return { monta, L };
})();
