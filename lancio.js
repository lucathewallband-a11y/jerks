/* Le prime schermate della Home, una cosa alla volta (Luca, 1 gen 2027: "come se fosse un sito commerciale, uno che mi interessa a vendere questa cosa").
   Una goccia di vetro e vernice con dentro una CARTA vera, intera (Luca, 2 gen 2027: "le immagini all'interno sono spixellate, ci vogliamo mettere le carte, tipo carte curiosity e carte musica"). Ogni pochi secondi cade una goccia, la vernice allaga il vetro e quando si riapre c'è la carta dopo. Verde la musica, gialla i fatti, stessa misura.
   Tre strati: il fondo scuro (.lnb), la carta (.lnc, pezzi della pagina: nitida su ogni schermo), e davanti il vetro con bordo, colate e luci, disegnato con la vernice di tasti.js (DRPT.BASE). Una scheda grafica sola per tutte le gocce. Ferma fuori schermo, mentre si scorre e con "Riduci movimento". Finché la vernice non è pronta, o se il telefono non ce la fa, davanti c'è lo stesso vetro fermo (sfondi/ampolla-*.webp, fatto da questo shader con jerks/lancio/riserva.js). Le carte cambiano lo stesso.
   DRPLAN.monta(elemento, { c: colore, voci: [{ carta() = html, ... }], cambia(voce, elemento) }) */
window.DRPLAN = (() => {
  "use strict";
  const D = document,
    T0 = window.DRPT,
    fermo = matchMedia("(prefers-reduced-motion:reduce)"),
    OGNI = 5200, // quanto resta una carta
    ONDA = 1700, // quanto dura il cambio
    PIENA = 0.6; // a che punto la vernice copre tutto: lì cambia la carta
  const FS =
    T0 &&
    T0.BASE +
      `uniform vec2 W;      // larghezza e altezza della tela
uniform vec3 G;      // la goccia: centro, grandezza
uniform float U;     // caduta: 0 prima, 1 finita
// la goccia panciuta: larga 1,72 e alta 2,163, così una carta ci sta dentro intera
float ampolla(vec2 p){p.y=-p.y;const float b=.66,a=.7513;p.x=abs(p.x);float k=dot(p,vec2(-b,a));if(k<0.)return length(p)-.86;if(k>a*1.303)return length(p-vec2(0,1.303));return dot(p,vec2(a,b))-.86;}
const float COLPO=.24; // quando la goccia tocca il centro
float forma(vec2 p){
  float b=exp(-7.*max(U-COLPO,0.))*step(COLPO,U);
  p.x*=1.+.014*sin(T*1.5+p.y*1.7)+.03*b*sin(U*34.);
  p.y*=1.+.012*sin(T*1.5+2.2)-.03*b*sin(U*34.);
  p.x+=.040*sin(T*1.1+p.y*2.1)*smoothstep(-.5,-1.3,p.y); // si piega solo la punta: la pancia tiene la carta
  return ampolla(p);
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
  if(f>.60&&f<.86){float t=(f-.60)*5.4,c=y+l+.20+1.5*t*t;d=unisci(d,length((p-vec2(x,c))*vec2(1.,.80))-r*.86*smoothstep(1.32,1.15,c),.05*step(c,1.25)+.001);}
  return d;
}
float fuori(vec2 p){
  float d=cola(p,-.52,.62,.18+.07*sin(T*.9),.048);
  d=min(d,cola(p,.02,.81,.09+.05*sin(T*1.1+2.),.042));
  d=min(d,cola(p,-.72,.40,.17+.05*sin(T*.8+5.),.036));
  d=molla(d,p,-.23,.77,.17,.054,.36);
  d=molla(d,p,.28,.76,.15,.058,0.);
  d=molla(d,p,.57,.59,.14,.046,.70);
  return d;
}
// la vernice che allaga il vetro e poi si riapre: negativo dov'è la vernice
const float PIENA=.60;
float piena(vec2 p){
  vec2 c=p-vec2(0,-.02);float l=length(c),a=atan(c.y,c.x),o=.10*(no(vec2(cos(a),sin(a))*1.7+vec2(3.,T*.6))-.5)+.03*sin(a*7.+T*3.);
  float s=clamp((U-COLPO)/(PIENA-COLPO),0.,1.),e=clamp((U-PIENA)/(1.-PIENA),0.,1.);
  return e>0.?-(l-1.75*(e*e*(3.-2.*e))*(1.+o)-.02):l-1.75*(1.-pow(1.-s,1.7))*(1.+o);
}
float pelle(vec2 p){float f=clamp(-piena(p)/.20,0.,1.);return .17*sqrt(f*(2.-f))+.13*no(p*2.1+vec2(T*.5,-T*.9)+1.2*vec2(no(p*1.6-T*.4),no(p.yx*1.5+T*.3+7.)));}
void main(){
  vec2 f=vec2(gl_FragCoord.x,H-gl_FragCoord.y)/q,p=(f-G.xy)/G.z;
  float px=1./(G.z*q),corpo=forma(p),d=unisci(corpo,fuori(p),.13);
  // gocce a mezz'aria attorno
  vec4 c=vec4(0);
  for(int i=0;i<3;i++){
    float k=float(i);
    vec2 o=vec2((k<1.5?1.:-1.)*(G.x<W.x*.5?-1.:1.)*(.74+.2*k-.12*k*k),-1.02+.36*k+.11*sin(T*.9+k*2.));o.x+=.05*sin(T*.7+k*1.3);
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
    // sotto c'è la carta: qui solo ombra (l0.a) e luce che si somma (l0.rgb)
    vec4 l0=vec4(0,0,0,.72*(1.-smoothstep(.9,2.7,v)));
    l0.rgb+=C*(.10+.08*re)*smoothstep(-.55,-1.25,p.y);
    // luci sul vetro: finestra in alto a sinistra, riflesso che lo attraversa, filo di luce in basso a destra. Leggere: la carta si deve leggere
    vec3 nv=normalize(vec3(g*(1.-smoothstep(.8,4.,v))*.95+p*.12,1.));
    l0.rgb+=vec3(.95,1.,.98)*studio(reflect(vec3(0,0,-1),nv))*.14;
    vec2 q1=p-vec2(-.53,-.42);q1=mat2(.79,.61,-.61,.79)*q1;
    l0.rgb+=.34*smoothstep(1.,.2,length(q1/vec2(.045,.24)));
    float ri2=p.x*.82+p.y*.42-mix(-2.4,2.4,fract(T/5.2));l0.rgb+=vec3(.85,.95,1.)*.11*exp(-ri2*ri2*26.);
    l0.rgb+=C*(.50+.35*re)*smoothstep(2.1,1.,v)*smoothstep(-.1,.7,dot(g,normalize(vec2(.5,.8))));
    // il cambio: cade una goccia, la vernice allaga, si riapre
    if(U>0.){
      float ca=clamp(U/COLPO,0.,1.);
      if(ca<1.){
        vec2 pc=vec2(.02*sin(ca*6.),mix(-1.4,-.02,ca*ca));
        float r=.12,k=length((p-pc)*vec2(1.+.35*ca,1.-.2*ca))-r;
        if(k<px){float z=sqrt(max(0.,1.-pow(max(0.,1.+k/r),2.)));vec3 n=normalize(vec3((p-pc)/r,z+.2));l0=mix(l0,vec4(vernice(n,1.,1.)+C*.28,1.),smoothstep(px,-px,k));}
      }else{
        float fl=piena(p);
        l0.a=max(l0.a,.55*exp(-9.*max(fl,0.))*(1.-U)*2.);
        if(fl<px){
          float h0=pelle(p);vec3 n=normalize(vec3(-(pelle(p+e.xy)-h0),-(pelle(p+e.yx)-h0),.012*1.1));
          l0=mix(l0,vec4(vernice(n,1.,1.)+C*.20,1.),smoothstep(px,-px,fl));
        }
      }
    }
    // il bordo
    float mz=bo*.5;
    vec2 k=gu*(1.-clamp(-d/mz,0.,1.))-g*(1.-clamp(ve/mz,0.,1.));
    float z=sqrt(max(0.,1.-dot(k,k)));
    vec3 n=normalize(vec3(k,z*.85+.10));
    vec3 rim=vernice(n,1.,mix(.9,1.,smoothstep(1.,-.6,p.y)));
    rim=rim*1.12+C*(.26+.16*re)*smoothstep(-.9,.5,n.z-n.y); // accesa anche di notte: la vernice della città è più scura
    l0=mix(vec4(rim,1.),l0,smoothstep(1.-.035,1.+.035,v));
    float m=smoothstep(px,-px,d);
    c=mix(c,l0,m);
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
    return T0.programma(gl, FS, ["T", "H", "q", "C", "X", "W", "G", "U"]).then(x => {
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
      if (b.dal && !b.detto) cala(b);
      b.dal = b.detto = 0;
    });
    if (T0 && prove++ < 3) setTimeout(vernicia, 2500 * prove);
  };
  const vernicia = () => {
    if (!T0 || pronto) return;
    pronto = accendi();
    const mia = sup;
    mia.addEventListener("webglcontextlost", e => (e.preventDefault(), sup === mia && gl && spegni()));
    pronto.then(
      () => sup === mia && L.forEach(avviva),
      e => (console.info("lancio:", e.message), sup === mia && spegni())
    );
  };
  const avviva = b => {
    misura(b);
    b.prossimo = performance.now() + OGNI * 0.7;
    avanti();
  };
  /* la carta dopo si prepara mentre guardi questa: aspetta, invisibile ma già in pagina, finché tutti i suoi pezzi sono arrivati. Trasparente e non nascosta: con visibility Safari perde le maschere */
  const prepara = async b => {
    if (b.nuova || b.fa) return;
    b.fa = 1;
    for (let n = 0; n < b.voci.length && !b.nuova; n++) {
      b.i = (b.i + 1) % b.voci.length;
      const v = b.voci[b.i],
        e = D.createElement("i");
      if (v === b.v) continue;
      e.className = "lnc";
      e.innerHTML = v.carta();
      b.el.querySelector(".lnb").after(e);
      const I = [...e.querySelectorAll("img")];
      I.forEach(i => (i.loading = "eager"));
      try {
        await Promise.all(I.map(i => i.decode()));
        b.nuova = { v, e };
      } catch (_) {
        e.remove();
      }
    }
    b.fa = 0;
    if (!b.nuova && b.voci.length > 1) setTimeout(() => b.vicina && prepara(b), 8000);
  };
  /* la carta nuova prende il posto della vecchia */
  const cala = b => {
    const n = b.nuova,
      o = b.e;
    if (!n) return;
    b.nuova = null;
    b.v = n.v;
    b.e = n.e;
    n.e.classList.add("su");
    if (o) b.el.classList.contains("viva") ? o.remove() : setTimeout(() => o.remove(), 700);
    b.cambia(n.v, b.el);
    prepara(b);
  };
  const misura = b => {
    const r = b.tela.parentNode.getBoundingClientRect();
    if (!r.width) return;
    b.w = r.width;
    b.h = r.height;
    b.r = b.h / 2.68; /* come --r in lancio.css */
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
    gl.uniform3f(u.G, b.w / 2, b.r * 1.35, b.r); /* sotto ci stanno le colate intere: non toccano mai il tasto */
    gl.uniform1f(u.U, U);
    gl.disable(gl.BLEND);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    b.x2.clearRect(0, 0, w, h);
    b.x2.drawImage(sup, 0, sup.height - h, w, h, 0, 0, w, h);
    /* la carta cambia quando la vernice copre tutto */
    if (b.dal && U >= PIENA && !b.detto) {
      b.detto = 1;
      cala(b);
    }
    if (U >= 1) {
      b.dal = b.detto = 0;
      b.prossimo = t + OGNI;
    }
  };
  const occupata = () => D.querySelector(".modal.on,.mvp.on,.dv.on,#zap.on,#cuv:not([hidden])");
  const passo = () => {
    gira = 0;
    if (!gl || !pr) return;
    const t = performance.now(),
      V = L.filter(b => b.vicina && b.e);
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
        if (!fermo.matches && b.nuova && !b.dal && t > b.prossimo) b.dal = t;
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
  const parte = async b => {
    b.chiama = 1;
    await prepara(b);
    /* senza rete: si riprova */
    if (!b.nuova) return setTimeout(() => ((b.chiama = 0), b.vicina && parte(b)), 6000);
    cala(b);
    vernicia();
    if (pr) avviva(b);
  };
  /* ferma non vuol dire sempre uguale: anche lì le carte si danno il cambio */
  setInterval(() => {
    if (D.hidden || fermo.matches || occupata()) return;
    for (const b of L) if (b.vicina && b.e && !b.el.classList.contains("viva")) cala(b);
  }, OGNI);
  const monta = (el, o) => {
    if (!el || !o.voci.length || L.some(b => b.el === el)) return;
    /* il vetro fermo della prima è già in index.html: si vede prima che arrivino i dati */
    if (!el.querySelector(".lnr")) el.insertAdjacentHTML("afterbegin", '<i class="lnb"></i><i class="lnr"><i class="lng" style="--x:60%;--r:0s"></i><i class="lng" style="--x:33%;--r:-1.9s"></i><i class="lng" style="--x:77%;--r:-3.8s"></i></i>');
    el.insertAdjacentHTML("beforeend", '<canvas aria-hidden="true"></canvas>');
    const tela = el.lastElementChild,
      b = { el, tela, x2: tela.getContext("2d"), c: o.c, voci: o.voci, cambia: o.cambia, i: -1 };
    b.cambia(o.voci[0], el);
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
