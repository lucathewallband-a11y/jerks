/* Le prime schermate della Home, una cosa alla volta (Luca, 1 gen 2027: "come se fosse un sito commerciale, uno che mi interessa a vendere questa cosa").
   Una goccia di vetro e vernice con dentro i pezzi veri: ogni pochi secondi ne cade un altro e allarga la sua onda. Verde la musica, gialla i fatti, stessa misura.
   Usa la vernice di tasti.js (DRPT.BASE). Una scheda grafica sola per tutte le gocce. Ferma fuori schermo, mentre si scorre e con "Riduci movimento". Senza webgl2 resta la copertina ritagliata a goccia (lancio.css).
   DRPLAN.monta(tela, { c: colore, voci: [{ id, t, a, src: [indirizzi], z: ingrandimento, alto }], cambia(voce) }) */
window.DRPLAN = (() => {
  "use strict";
  const D = document,
    T0 = window.DRPT,
    fermo = matchMedia("(prefers-reduced-motion:reduce)"),
    OGNI = 5200, // ogni quanto cade il pezzo dopo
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
  p.x*=1.+.016*sin(T*1.3+p.y*1.7)+.05*b*sin(U*34.);
  p.y*=1.+.012*sin(T*1.05+1.)-.05*b*sin(U*34.);
  p.x+=.022*sin(T*.9+p.y*2.1)*smoothstep(.5,-1.4,p.y);
  return goccia(p);
}
vec3 img(sampler2D s,vec4 a,vec2 p){return texture(s,a.xy+p*a.zw).rgb;}
void main(){
  vec2 f=vec2(gl_FragCoord.x,H-gl_FragCoord.y)/q,p=(f-G.xy)/G.z;
  float px=1./(G.z*q),d=forma(p);
  // gocce a mezz'aria attorno
  vec4 c=vec4(0);
  for(int i=0;i<6;i++){
    float k=float(i);
    vec2 o=vec2(mod(k,2.)<.5?-1.:1.,1.)*vec2(.98+.16*sin(k*2.4),0.)+vec2(0,-1.15+k*.33+.05*sin(T*.7+k*2.));
    float r=.030+.028*fract(k*.618+.2),e=length(p-o)-r;
    if(e<px){float z=sqrt(max(0.,1.-pow(max(0.,1.+e/r),2.)));vec3 n=normalize(vec3((p-o)/r,z+.25));c=vec4(vernice(n,1.,1.),1.)*smoothstep(px,-px,e);}
  }
  // alone di luce del colore
  c+=vec4(C*.34*exp(-4.2*max(d,0.))*smoothstep(0.,W.y*.2,f.y)*smoothstep(0.,W.y*.24,W.y-f.y)*smoothstep(0.,W.x*.16,min(f.x,W.x-f.x)),0.)*(1.-c.a);
  if(d<px){
    vec2 e=vec2(.012,0.);
    vec2 g=normalize(vec2(forma(p+e.xy)-forma(p-e.xy),forma(p+e.yx)-forma(p-e.yx))+1e-5);
    // bordo di vernice: più grosso in basso, dove pesa
    float an=atan(p.x,p.y),bo=.066+.050*smoothstep(-.7,.8,p.y)+.022*(no(vec2(an*2.6+4.,T*.16))-.5)+.014*sin(an*5.+T*.5)*smoothstep(-.9,.3,p.y);
    float v=-d/bo; // 0 fuori, 1 dove comincia il vetro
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
    vec3 a=img(t0,A0,w),b=s>0.?img(t1,A1,w):a;
    vec3 l0=mix(b,a,s>0.?smoothstep(-px*2.,px*2.,fr):1.);
    l0*=1.+ri*.35;
    // ombra in basso, dove si legge il titolo
    l0*=mix(1.,.20,smoothstep(-.22,.52,p.y));
    // ombra che il bordo fa sull'immagine
    l0*=.42+.58*smoothstep(.9,2.5,v);
    // labbro di vernice dell'onda
    if(s>0.&&s<1.&&abs(fr)<sp){
      float k=fr/sp,z=sqrt(1.-k*k);vec3 n=normalize(vec3(normalize(dc+1e-5)*k,z*.8+.12));
      l0=mix(l0,vernice(n,1.,1.),smoothstep(1.,.86,abs(k))*smoothstep(1.,.8,s));
    }
    if(U>0.&&s<=0.){
      float r=.115,k=length((p-pc)*vec2(1.+.35*ca,1.-.2*ca))-r;
      if(k<px){float z=sqrt(max(0.,1.-pow(max(0.,1.+k/r),2.)));vec3 n=normalize(vec3((p-pc)/r,z+.2));l0=mix(l0,vernice(n,1.,1.),smoothstep(px,-px,k));}
    }
    // luci sul vetro: finestra in alto a sinistra, filo di luce in basso a destra
    vec3 nv=normalize(vec3(g*vec2(smoothstep(0.,.3,abs(p.x)),1.)*(1.-smoothstep(.8,5.,v))*smoothstep(-1.15,-.5,p.y)*.95+p*.16,1.));
    l0+=vec3(.95,1.,.98)*studio(reflect(vec3(0,0,-1),nv))*.42;
    vec2 q1=p-vec2(-.34,-.34);q1=mat2(.82,.57,-.57,.82)*q1;
    l0+=.30*smoothstep(1.,.2,length(q1/vec2(.075,.27)));
    l0+=C*.55*smoothstep(1.9,1.,v)*smoothstep(-.1,.7,dot(g,normalize(vec2(.5,.8))));
    // il bordo
    float k=clamp(v,0.,1.)*2.-1.,z=sqrt(max(0.,1.-k*k));
    vec3 n=normalize(vec3(-g*k,z*.85+.10));
    vec3 rim=vernice(n,1.,mix(.9,1.,smoothstep(1.,-.6,p.y)));
    l0=mix(rim,l0,smoothstep(1.-.035,1.+.035,v));
    float m=smoothstep(px,-px,d);
    c=mix(c,vec4(l0,1.),m);
  }
  o=vec4(fine(c.rgb)*step(.002,c.a+c.r+c.g+c.b),max(c.a,0.));
}`;
  let gl, sup, pr, u, pronto, gira = 0, scorre = 0, lenti = 0, nitido = 1, prima = 0;
  const L = [];
  const accendi = () => {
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
  const spegni = () => {
    gl = pr = null;
    L.forEach(b => b.el.classList.remove("viva"));
  };
  const foto = async v => {
    for (const s of v.src) {
      const i = new Image();
      i.crossOrigin = "anonymous";
      i.src = s;
      try {
        await i.decode();
        /* YouTube risponde con un francobollo grigio quando la misura grande non c'è */
        if (i.naturalWidth > 130) return i;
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
  /* dov'è la gente nella copertina: conta i colori della pelle, in piccolo. Serve a mettere il volto in mezzo alla goccia e a saltare le copertine buie o senza nessuno, che da sole non fanno venire voglia di niente */
  const P = D.createElement("canvas");
  P.width = 64;
  P.height = 36;
  const Px = P.getContext("2d", { willReadFrequently: true });
  const gente = i => {
    const h = Math.min(i.naturalHeight, (i.naturalWidth * 9) / 16);
    Px.drawImage(i, 0, (i.naturalHeight - h) / 2, i.naturalWidth, h, 0, 0, 64, 36);
    const d = Px.getImageData(0, 0, 64, 36).data;
    let n = 0,
      sx = 0,
      l = 0;
    for (let k = 0; k < 2304; k++) {
      const r = d[k * 4],
        g = d[k * 4 + 1],
        b = d[k * 4 + 2];
      l += (r + g + b) / 3;
      if (r > 90 && g > 38 && b > 20 && r > g + 12 && g > b - 4 && r - b > r * 0.2 && r - b < 130) n++, (sx += (k % 64) + 0.5);
    }
    return { buona: l / 2304 > 44 && n > 90 && n < 1100, x: n > 60 ? sx / n / 64 : 0.5 };
  };
  const ritaglio = (i, v, x) => {
    const l = i.naturalWidth,
      h = i.naturalHeight,
      z = (v.z || 1) * (Math.abs(l / h - 4 / 3) < 0.02 ? 1.34 : 1),
      alto = h / z / 2.24, // pixel dell'immagine per ogni misura della goccia
      largo = l / z / 1.56,
      s = Math.min(alto, largo);
    return [v.alto ? 0.5 : Math.max((0.74 * s) / l + 0.02, Math.min(1 - (0.74 * s) / l - 0.02, x)), v.alto ? 0.42 : 0.5 + (0.34 * alto) / h, s / l, s / h];
  };
  const misura = b => {
    const r = b.tela.parentNode.getBoundingClientRect();
    if (!r.width) return;
    b.w = r.width;
    b.h = r.height;
    b.el.style.setProperty("--h", Math.round(b.h) + "px");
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
    const r = b.h / 2.3,
      U = b.dal ? Math.min(1, (t - b.dal) / ONDA) : 0;
    gl.uniform1f(u.T, (t / 1000) % 900);
    gl.uniform1f(u.H, h);
    gl.uniform1f(u.q, b.q);
    gl.uniform3fv(u.C, b.c);
    gl.uniform1f(u.X, 0);
    gl.uniform2f(u.W, b.w, b.h);
    gl.uniform3f(u.G, b.w / 2, r * 1.49, r);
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
    b.el.querySelector("b").textContent = v.t;
    b.el.querySelector("small").textContent = v.a;
    b.cambia(v, b.el);
  };
  const prepara = async (v, tutte) => {
    const i = await foto(v),
      c = gente(i);
    if (!c.buona && !v.alto && !tutte) throw Error("copertina senza nessuno");
    return { v, rit: ritaglio(i, v, c.x), tr: trama(i) };
  };
  /* il pezzo dopo si prepara mentre guardi questo */
  const carica = async b => {
    for (let n = 0; n < b.voci.length && gl; n++) {
      b.i = (b.i + 1) % b.voci.length;
      try {
        b.nuovo = await prepara(b.voci[b.i]);
        return;
      } catch (_) {}
    }
  };
  const passo = () => {
    gira = 0;
    if (!gl || !pr) return;
    const t = performance.now(),
      V = L.filter(b => b.vicina && b.ora);
    if (!V.length || D.hidden || D.querySelector(".modal.on,.mvp.on,.dv.on,#zap.on")) return (prima = 0);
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
        if (b.vicina && !b.ora && !b.chiama) parte(b);
      });
      avanti();
    },
    { rootMargin: "160px 0px" }
  );
  const parte = async b => {
    b.chiama = 1;
    try {
      if (!T0) throw Error("senza vernice");
      await (pronto = pronto || accendi());
      for (let n = 0; n < b.voci.length && !b.ora; n++)
        try {
          b.ora = await prepara(b.voci[(b.i = n)]);
        } catch (_) {}
      if (!b.ora) b.ora = await prepara(b.voci[(b.i = 0)], 1);
      scrivi(b, b.ora.v);
      misura(b);
      b.prossimo = performance.now() + OGNI * 0.7;
      avanti();
      carica(b);
    } catch (e) {
      console.info("lancio:", e.message);
      gl = null;
    }
  };
  const monta = (el, o) => {
    if (!el || !o.voci.length || L.some(b => b.el === el)) return;
    el.insertAdjacentHTML("afterbegin", `<i class="lnf"><img alt="" src="${o.voci[0].src[o.voci[0].src.length - 1]}"></i><canvas aria-hidden="true"></canvas>`);
    const tela = el.querySelector("canvas"),
      b = { el, tela, x2: tela.getContext("2d"), c: o.c, voci: o.voci, cambia: o.cambia, i: 0 };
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
