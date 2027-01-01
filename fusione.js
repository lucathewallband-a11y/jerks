/* LA FUSIONE (Luca, 30 dic 2026: "le classi che si pongono insieme e creano un'altra razza", "bianco, grigio bianco"; "devono essere fighissime"): le due carte si sciolgono, ognuna nel colore della sua classe, i liquidi si inseguono, si toccano, il colore se ne va e la vernice bianca prende la forma della carta nuova. Stessa vernice dell'intro (BASE di tasti.js).
   DRPF.parti(tela, {a, b: colori, da: [x,y,w,h,gradi] delle due carte, ca: [x,y,w,h] della carta nuova, fine}) -> {via, a(t)}. Tempi in secondi dall'inizio della scena: 1 le carte sono ferme vicine, 1,65 coperte, 3,5 la bianca è formata, 4,6 finito. */
window.DRPF = (() => {
  "use strict";
  const B = window.DRPT;
  if (!B || !B.BASE) return null;
  /* [colore, cromo] di ogni classe */
  const CL = { gold: [1, 0.68, 0.16, 0], trap: [0.7, 0.74, 0.8, 1], punk: [1, 0.16, 0.56, 0], lava: [0.1, 0.56, 1, 0] },
    /* due della stessa classe: il secondo è la stessa materia, più scura, così si vedono incontrarsi */
    SC = { gold: [0.86, 0.36, 0.07, 0], trap: [0.36, 0.38, 0.43, 1], punk: [0.6, 0.03, 0.42, 0], lava: [0.02, 0.24, 0.78, 0] },
    N = 16,
    FS =
      B.BASE.replace("uniform vec3 C;", "vec3 C;").replace("uniform float X;", "float X;") +
      `uniform vec4 A,D;            // colore e cromo delle due classi
uniform vec4 P[2];          // carte: centro, mezze misure
uniform vec2 Q;             // le loro inclinazioni
uniform vec4 F;             // carta nuova: centro, mezze misure
uniform vec4 S[${N}];       // schizzi: posto, raggio, quanto è già bianco
uniform vec4 V;             // copertura, viaggio, forma della carta, scolo
uniform float I;            // quanto è bianco
uniform float G;            // riempie lo schermo: angoli più tondi
vec2 gi(vec2 p,float a){float c=cos(a),s=sin(a);return vec2(c*p.x+s*p.y,c*p.y-s*p.x);}
float da_,db_;
float uno(vec2 p,int i){
  vec4 c=P[i];vec2 u=gi(p-c.xy,i==0?Q.x:Q.y);float s=i==0?1.:-1.;
  float w=2.4*sin(u.y*.05+T*3.+s)+2.*sin(u.x*.06-T*2.4);
  float r=mix(c.z*.19,min(c.z,c.w),V.y),d=rq(u,c.zw+w*(.25+V.y),r);
  if(V.x<1.){ // la vernice cola dall'alto e copre la carta
    float g=(V.x*1.55-.28)*2.*c.w-c.w+c.w*.34*(no(vec2(u.x/c.z*2.6+s*7.,T*.5))-.5)*2.+c.w*.2*exp(-pow(sin(u.x/c.z*4.4+s*2.),2.)*9.)*V.x;
    d=-sm(-d,-(u.y-g),1.)*1.;d=max(d,u.y-g);
  }
  return d;
}
float corpo(vec2 p){
  da_=uno(p,0);db_=uno(p,1);
  float k=mix(2.,F.z*.95,smoothstep(.15,.8,V.y)),d=sm(da_,db_,k);
  if(V.z>0.){
    vec2 u=p-F.xy;float g=1.-V.z;
    vec2 w=vec2(sin(u.y*.028+T*5.),sin(u.x*.03-T*4.6))*F.z*.07*g;
    d=mix(d,rq(u+w,F.zw,F.z*mix(.17,.75,G)),smoothstep(0.,1.,V.z));
  }
  for(int i=0;i<${N};i++){vec4 s=S[i];if(s.z>.3)d=sm(d,length((p-s.xy)*vec2(1.,.94))-s.z,s.z*1.7);}
  if(V.w>0.){ // scola via e sotto c'è la carta
    vec2 u=(p-F.xy)/F.zw;
    float n=.30*(no(vec2(u.x*2.1+3.,T*.4))-.5)+.17*exp(-pow(sin(u.x*4.1+.7),2.)*7.)*sin(V.w*3.14),g=(V.w*2.75-1.34+n)*F.w+F.y;
    d=-sm(-d,p.y-g,14.);d=max(d,g-p.y);
  }
  return d;
}
float alto(vec2 p,float d){
  float b=F.z*.17,f=clamp((1.-d)/b,0.,1.),h=b*.92*sqrt(max(f*(2.-f),0.));
  vec2 u=p*.011;
  float m=no(u+vec2(T*.5,-T*.62)+1.8*vec2(no(u*.9-T*.4),no(u.yx*.8+T*.33+5.)));
  return h+m*mix(26.,34.,V.z)+no(p*.03+vec2(-T*.6,T*.4))*3.;
}
void main(){
  vec2 p=vec2(gl_FragCoord.x,H-gl_FragCoord.y)/q;
  float d=corpo(p),px=.75/q;
  if(d>26.){o=vec4(0);return;}
  float a=smoothstep(px,-px,d),om=exp(-max(d,0.)*.13)*.42*(1.-V.w)*smoothstep(0.,.3,V.x);
  vec4 c=vec4(0,0,0,om);
  if(d<1.){
    // di chi è questo punto: i due liquidi si avvolgono uno nell'altro
    vec2 u=p*.012;
    float mu=no(u+vec2(T*.7,-T*.5)+2.2*vec2(no(u*1.3+T*.5),no(u*1.1-T*.6+4.)))-.5;
    float w=smoothstep(-10.,10.,(da_-db_)+mu*F.z*1.7*V.y);
    if(I<0.)w=mix(w,smoothstep(-.10,.10,(p.x-F.x)/F.z*.55+(no(p*.007+vec2(T*.3,-T*.45))-.5)*1.3),smoothstep(0.,1.,-I));
    vec4 k=mix(A,D,w);
    float z=length((p-F.xy)/F.z)+mu*1.1,bi=smoothstep(z-.45,z+.10,I*3.1-.5);
    vec2 e=vec2(1.4,0);
    float h=alto(p,d);
    vec3 n=normalize(vec3(-(alto(p+e,corpo(p+e))-h),-(alto(p+e.yx,corpo(p+e.yx))-h),1.4*1.25));
    C=k.rgb;X=k.a;vec3 l=vernice(n,1.,1.);
    // la razza nuova: perla, con appena un'ombra di colore dove la superficie gira
    C=vec3(.90,.915,.95);X=.50;vec3 b=vernice(n,1.,1.);
    b=b*.97+.035*cos(6.283*(n.x*.7-n.y*.5+p.y*.002+vec3(0,.33,.67)))*(1.-n.z*.5);
    float fr=exp(-pow((z+.17-(I*3.1-.5))*5.,2.))*step(.01,I)*(1.-smoothstep(.9,1.,I));
    l=mix(l,b,bi)+fr*vec3(.55,.6,.7);
    c=mix(c,vec4(l,1),a);
  }
  c.rgb=fine(c.rgb)*step(.001,c.a);
  o=vec4(min(c.rgb,vec3(c.a)),c.a);
}`;
  const sm = (a, b, x) => ((x = Math.min(1, Math.max(0, (x - a) / (b - a)))), x * x * (3 - 2 * x)),
    mx = (a, b, t) => a + (b - a) * t;
  /* pieno = la bianca non prende la forma della carta: riempie lo schermo e, quando l'ha coperto, chiama pieno() */
  const parti = (c, { a, b, da, ca, fine, pieno, neo }) => {
    let gl, pr, U;
    try {
      gl = c.getContext("webgl2", { alpha: true, antialias: false, premultipliedAlpha: true });
      if (!gl) return null;
      pr = gl.createProgram();
      for (const [k, s] of [
        [gl.VERTEX_SHADER, B.VS],
        [gl.FRAGMENT_SHADER, FS]
      ]) {
        const z = gl.createShader(k);
        gl.shaderSource(z, s);
        gl.compileShader(z);
        gl.attachShader(pr, z);
      }
      gl.bindAttribLocation(pr, 0, "a");
      gl.linkProgram(pr);
      if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw Error(gl.getAttachedShaders(pr).map(z => gl.getShaderInfoLog(z)).join());
      gl.useProgram(pr);
      U = n => gl.getUniformLocation(pr, n);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    } catch (e) {
      console.warn("fusione", e);
      return null;
    }
    const u = Object.fromEntries("T H q A D P Q F S V I G".split(" ").map(n => [n, U(n)])),
      W = innerWidth,
      H = innerHeight,
      [fx, fy, fw, fh] = ca,
      G = Array.from({ length: N }, (_, i) => ({ g: (i / N) * 6.283 + Math.random() * 0.4, v: 0.55 + Math.random() * 0.95, r: fw * (0.018 + Math.random() * 0.04), t: Math.random() * 0.12 }));
    let q = Math.min(devicePixelRatio || 1, 2) * (W * H > 9e5 ? 0.62 : 0.85),
      vivo = true,
      lenti = 0,
      prima = 0;
    const misura = () => {
      c.width = Math.round(W * q);
      c.height = Math.round(H * q);
      gl.viewport(0, 0, c.width, c.height);
    };
    misura();
    /* nel mondo di pioggia sono sempre verde e arancio, e non diventano bianchi */
    gl.uniform4fv(u.A, neo ? [0.02, 0.86, 0.36, 0] : CL[a] || CL.gold);
    gl.uniform4fv(u.D, neo ? [1, 0.4, 0.02, 0] : (a === b ? SC : CL)[b] || CL.gold);
    const disegna = t => {
      const cop = sm(1, 1.65, t),
        via = sm(1.62, 2.35, t),
        gira = Math.max(0, t - 1.62),
        /* si inseguono in cerchio, sempre più vicini */
        an = Math.PI * 1.15 * sm(1.7, 2.75, t),
        str = 1 - sm(1.95, 2.65, t),
        forma = t < 2.7 ? 0 : 1 - Math.exp(-(t - 2.7) * 5.2) * Math.cos((t - 2.7) * 8.5),
        P = [],
        r = fw * 0.27;
      da.forEach(([x, y, w, h], i) => {
        const dx = x - fx,
          dy = y - fy,
          l = str * (1 + 0.25 * Math.sin(Math.min(1, gira / 0.5) * Math.PI)),
          k = Math.cos(an),
          s = Math.sin(an);
        P.push(fx + (dx * k - dy * s * 0.9) * l, fy + (dy * k + dx * s * 0.9) * l, mx(w / 2, r, via), mx(h / 2, r, via));
      });
      const S = new Float32Array(N * 4);
      G.forEach((z, i) => {
        const e = t - 2.42 - z.t;
        if (e <= 0 || e > 1.5) return;
        const d = fw * z.v * (1 - Math.exp(-e * 3.4)) * 0.95;
        S.set([fx + Math.cos(z.g) * d, fy + Math.sin(z.g) * d * 1.15 + 420 * e * e, z.r * sm(0, 0.12, e) * (1 - sm(0.8, 1.5, e)), 1], i * 4);
      });
      gl.uniform1f(u.T, t);
      gl.uniform1f(u.H, c.height);
      gl.uniform1f(u.q, q);
      gl.uniform4fv(u.P, P);
      gl.uniform2f(u.Q, (da[0][4] * Math.PI * (1 - via)) / 180, (da[1][4] * Math.PI * (1 - via)) / 180);
      const la = pieno ? sm(2.72, 3.25, t) : 0;
      gl.uniform4f(u.F, mx(fx, W / 2, la), mx(fy, H / 2, la), mx(fw / 2, W * 0.74, la), mx(fh / 2, H * 0.66, la));
      gl.uniform4fv(u.S, S);
      gl.uniform4f(u.V, cop, via, Math.max(0, forma), sm(3.45, 4.6, t));
      gl.uniform1f(u.G, pieno ? 1 : 0);
      gl.uniform1f(u.I, neo ? -sm(2.3, 2.75, t) : sm(2.3, 3.3, t));
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      if (t > 1 && t < 4.62) gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const chiudi = () => {
      if (!vivo) return;
      vivo = false;
      const e = gl.getExtension("WEBGL_lose_context");
      if (e) e.loseContext();
      c.remove();
    };
    const t0 = performance.now(),
      giro = n => {
        if (!vivo) return;
        const t = (n - t0) / 1000;
        /* se il telefono fatica scende la nitidezza, non il ritmo */
        if (t > 1 && n - prima > 30 && ++lenti === 5 && q > 0.7) {
          q *= 0.7;
          lenti = 0;
          misura();
        }
        prima = n;
        if (pieno && t > 3.3) {
          pieno();
          pieno = () => {};
        }
        disegna(t);
        if (t > 4.65) {
          chiudi();
          fine && fine();
        } else requestAnimationFrame(giro);
      };
    requestAnimationFrame(giro);
    return {
      via: chiudi,
      /* per le prove: ferma la scena a un istante */ a: t => {
        vivo = false;
        disegna(t);
        gl.finish();
      }
    };
  };
  /* IL TASTO SOTTO AL VIDEO (Luca, 1 gen 2027: "una cosa figa che tu sblocchi"; "rimani sempre a livello di qualità delle animazioni che abbiamo in app"): la stessa materia della scena. Nasce dai due colori che arrivano dai lati, si toccano e in mezzo fiorisce il bianco. Poi respira: i due spingono, il bianco li tiene.
     DRPF.tasto(tela, {a, b: colori, testo: mezza larghezza della scritta, nato: chiamata quando la vernice è pronta, dice se deve nascere adesso}) -> Promise di {a(t), via}. La tela sborda dal tasto di MT: lati, sopra, sotto */
  const MT = [16, 8, 30],
    FT =
      B.BASE.replace("uniform vec3 C;", "vec3 C;").replace("uniform float X;", "float X;") +
      `uniform vec4 A,D;       // colore e cromo dei due
uniform vec4 Z;            // larghezza, altezza, angolo, mezza scritta
uniform vec4 N;            // nascita: quanto sono entrati, quanto sono uniti, quanto bianco, quanto respira
uniform vec3 J[6];         // colature: x, lunghezza, raggio
float corpo(vec2 p){
  vec2 c=Z.xy*.5,u=p-c;
  u.y+=(1.5*sin(p.x*.033+T*1.1)+1.1*sin(p.x*.061-T*1.5))*smoothstep(0.,c.y,abs(u.y));
  u.x+=1.6*sin(p.y*.05+T*1.2)*smoothstep(c.x*.8,c.x,abs(u.x));
  float d=rq(u,c-1.5,Z.z);
  if(N.y<1.){ // ancora due: entrano dai lati e si cercano
    float h=c.x*.52,g=(1.-N.x)*(c.x+h);
    vec2 b=vec2(h*mix(.8,1.,N.x),c.y*mix(.5,.97,N.x));
    float w=5.*sin(p.y*.06+T*6.);
    float e=sm(rq(u-vec2(-c.x+h-g+w,0),b,min(b.y,mix(60.,Z.z,N.y))),rq(u-vec2(c.x-h+g-w,0),b,min(b.y,mix(60.,Z.z,N.y))),mix(20.,70.,N.y));
    d=mix(e,d,smoothstep(0.,1.,N.y));
  }
  for(int i=0;i<6;i++){vec3 j=J[i];float l=j.y*N.y;if(l>.5)d=sm(d,cap(p,vec2(j.x,Z.y-12.),11.+l,j.z*1.1,j.z*.8),14.);}
  return d;
}
float alto(vec2 p,float d){
  float f=clamp((1.-d)/20.,0.,1.),h=18.*sqrt(max(f*(2.-f),0.));
  vec2 u=p*.0125;float v=.14+.5*(1.-N.y);
  h+=no(u+vec2(T*v,-T*v*1.3)+1.6*vec2(no(u*.9-T*v*.8),no(u.yx*.8+T*v*.7+5.)))*mix(26.,15.,N.z*smoothstep(Z.w+40.,Z.w-10.,abs(p.x-Z.x*.5)));
  return h+no(p*.03+vec2(-T*.25,T*.17))*2.;
}
void main(){
  vec2 p=vec2(gl_FragCoord.x,H-gl_FragCoord.y)/q-vec2(${MT[0]}.,${MT[1]}.);
  float d=corpo(p),px=.75/q;
  if(d>12.){o=vec4(0);return;}
  vec4 c=vec4(0,0,0,exp(-max(d,0.)*.3)*.4);
  if(d<1.){
    vec2 e=vec2(1.3,0),u=p*.016;float h=alto(p,d);
    vec3 n=normalize(vec3(-(alto(p+e,corpo(p+e))-h),-(alto(p+e.yx,corpo(p+e.yx))-h),1.3*1.25));
    float x=p.x-Z.x*.5,mu=no(u+vec2(T*.22,-T*.3)+1.8*vec2(no(u*1.2+T*.25),no(u*1.1-T*.2+4.)))-.5;
    float w=smoothstep(-8.,8.,x+mu*46.);
    vec4 k=mix(A,D,w);
    C=k.rgb;X=k.a;vec3 l=vernice(n,1.,1.);
    // il bianco in mezzo: largo quanto la scritta, le punte dei colori lo mordono e si ritirano
    float lim=(Z.w+15.+N.w*9.*sin(T*1.5))*N.z+(N.z-1.)*40.,y=abs(x)+mu*38.-lim,bi=1.-smoothstep(-7.,7.,y);
    C=vec3(.90,.915,.95);X=.42;vec3 b=vernice(n,1.,1.);
    b=max(b,vec3(.60,.62,.68)); // sotto alla scritta mai scuro
    b=b*.97+.035*cos(6.283*(n.x*.7-n.y*.5+p.y*.004+vec3(0,.33,.67)))*(1.-n.z*.5);
    l=mix(l,b,bi)+exp(-pow((y-4.)*.13,2.))*vec3(.20,.22,.26)*N.z;
    c=mix(c,vec4(l,1),smoothstep(px,-px,d));
  }
  c*=mix(smoothstep(-${MT[0]}.,2.,min(p.x,Z.x-p.x)),1.,N.y); // mentre entra non si vede il taglio della tela
  c.rgb=fine(c.rgb)*step(.001,c.a);
  o=vec4(min(c.rgb,vec3(c.a)),c.a);
}`;
  const tasto = async (c, { a, b, testo, nato }) => {
    const w = c.parentNode.offsetWidth,
      h = c.parentNode.offsetHeight,
      gl = w && c.getContext("webgl2", { alpha: true, antialias: false, premultipliedAlpha: true });
    if (!gl) return null;
    let vivo = true,
      vista = true,
      q = Math.min(devicePixelRatio || 1, 2),
      lenti = 0,
      prima = 0,
      t0 = 0;
    const via = () => {
      if (!vivo) return;
      vivo = false;
      io.disconnect();
      const e = gl.getExtension("WEBGL_lose_context");
      if (e) e.loseContext();
      c.remove();
    };
    const io = new IntersectionObserver(L => (vista = L[L.length - 1].isIntersecting));
    io.observe(c);
    c.addEventListener("webglcontextlost", via);
    let pr, u;
    try {
      [pr, u] = await B.programma(gl, FT, ["T", "H", "q", "A", "D", "Z", "N", "J"]);
    } catch (e) {
      console.warn("tasto fusione", e);
      via();
      return null;
    }
    if (!vivo || !c.isConnected) return via(), null;
    nato = nato();
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const misura = () => {
        c.width = Math.round((w + MT[0] * 2) * q);
        c.height = Math.round((h + MT[1] + MT[2]) * q);
        gl.viewport(0, 0, c.width, c.height);
      },
      G = [0.1, 0.25, 0.41, 0.6, 0.77, 0.91].map((x, i) => [x * w, [9, 15, 5, 12, 18, 7][i], [3.6, 4.6, 3.1, 4, 4.9, 3.4][i]]);
    misura();
    /* il cromo chiaro accanto al bianco non si vede: qui la trap è lacca nera */
    const TR = [0.1, 0.11, 0.135, 0.2];
    gl.uniform4fv(u.A, a === "trap" ? TR : CL[a] || CL.gold);
    gl.uniform4fv(u.D, b === "trap" ? TR : (a === b ? SC : CL)[b] || CL.gold);
    gl.uniform4f(u.Z, w, h, 26, testo);
    const disegna = t => {
      const n = nato ? t : t + 9;
      gl.uniform1f(u.T, t + 3);
      gl.uniform1f(u.H, c.height);
      gl.uniform1f(u.q, q);
      /* entrano, si toccano con un rimbalzo, fiorisce il bianco */
      gl.uniform4f(u.N, sm(0, 0.5, n), sm(0.38, 0.85, n), n < 0.6 ? 0 : 1 - Math.exp(-(n - 0.6) * 5) * Math.cos((n - 0.6) * 9), sm(1.4, 2.4, n));
      gl.uniform3fv(u.J, G.flatMap(([x, l, r], i) => [x, l * (0.62 + 0.38 * Math.sin(t * 0.8 + i * 1.9)) * sm(0.7, 1.8, n), r]));
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const giro = n => {
      if (!vivo) return;
      if (!c.isConnected || !c.offsetWidth) return via();
      t0 = t0 || n;
      const t = (n - t0) / 1000,
        s = n - prima;
      /* dopo la nascita bastano 30 immagini al secondo: accanto c'è un video che va */
      if (vista && !document.hidden && (t < 2 || s > 30)) {
        if (s > 48 && s < 400 && ++lenti === 6 && q > 0.9) {
          q *= 0.7;
          lenti = 0;
          misura();
        }
        prima = n;
        disegna(t);
      }
      requestAnimationFrame(giro);
    };
    if (matchMedia("(prefers-reduced-motion:reduce)").matches) disegna(9);
    else requestAnimationFrame(giro);
    return {
      via,
      /* per le prove */ a: t => {
        vivo = false;
        nato = true;
        disegna(t);
        gl.finish();
      }
    };
  };
  return { parti, tasto };
})();
