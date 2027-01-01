/* L'IMMERSIVA DELLE FUSIONI (Luca, 1 gen 2027: "l'animazione della fusione deve essere epica. Ricordati sempre l'immersivo in 2D", "utilizza le skill in comune dei fit che hanno fatto"). Ogni feat ha il suo mondo, nato dal pezzo: quello che i due hanno in comune lì dentro. Tutto a quinte piatte, bianco e nero di vernice come la carta; i soli colori sono le due luci, una per artista, che si fondono.
   DRPIM.ha(id) dice se quel pezzo ha il suo mondo. DRPIM.parti(tela, {id, carta, fine}) -> {via, a(t)}. Tempi dall'inizio del mondo.
   PUSH IT, Kid Yugi e ANNA: l'hangar di notte del video, le ponteggiature piene di statue bianche (gli eroi del suo disco). Due luci lontane corrono ognuna per conto suo, si incrociano e si scopre che sono i fari della stessa macchina. Le statue alzano le braccia, la macchina spinge, e dentro al bianco ci sono loro due. */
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
const float ALT=2.9,LAR=1.62;
/* luce di un neon sul metro z */
float neon(float z){float k=floor(z/2.4);float a=step(ne1.x,k)*step(k,ne1.y);return a*(1.-ne1.z*step(.55,h1(k+floor(T*17.))))*ne1.w;}
vec3 luce(vec3 p,vec3 n,vec3 v,float lu){
  vec3 c=vec3(0);
  vec3 L=pa-p;float d=dot(L,L);L/=sqrt(d);vec3 h=normalize(L-v);
  c+=ca*inten.x*(max(dot(n,L),0.)*.95+lu*pow(max(dot(n,h),0.),38.)*1.6)/(.35+d*.62);
  L=pb-p;d=dot(L,L);L/=sqrt(d);h=normalize(L-v);
  c+=cb*inten.y*(max(dot(n,L),0.)*.95+lu*pow(max(dot(n,h),0.),38.)*1.6)/(.35+d*.62);
  float k=floor(p.z/2.4);
  for(float i=-1.;i<2.;i++){float zc=(k+i+.5)*2.4;vec3 q=vec3(sign(p.x)*.55,ALT-.12,zc);L=q-p;d=dot(L,L);L/=sqrt(d);h=normalize(L-v);
    c+=vec3(.80,.90,1.)*neon(zc)*(max(dot(n,L),0.)*.62+lu*pow(max(dot(n,h),0.),26.)*.8)/(.5+d*.55);}
  return c;
}
/* il mondo lungo un raggio. y negativa = riflesso nel pavimento */
vec3 mondo(vec3 ro,vec3 rd,float px,float rif,out float prof){
  vec3 c=vec3(0);float A=0.;float s=sign(rd.x);float ax=max(abs(rd.x),1e-4);prof=60.;
  float zm=40.;
  /* la macchina */
  if(au.y>.001&&rd.z>0.){float t=(au.x-ro.z)/rd.z;if(t>.02){vec3 p=ro+rd*t;vec2 q=vec2((p.x-au.z)/1.50,(abs(p.y)-.0)/.86);
    if(abs(q.x)<.5&&q.y<1.&&q.y>0.){vec4 m=texture(mac,vec2(q.x+.5,1.-q.y*.955-.03));float a=m.a;if(a>.01){vec3 b=m.rgb*m.rgb*1.3*(.35+1.3*neon(p.z-.5)+.9*neon(p.z-3.))*au.y;
      b+=m.rgb*(ca*inten.x+cb*inten.y)*.05;float g=exp(-t*fog);c=mix(vec3(0),b,g);A=a;prof=t;}}
  }}
  float tM=prof;
  /* ponteggio davanti: tubi */
  for(int k=0;k<2;k++){
    float X=LAR-(k==0?.34:-.02);float t=(X-s*ro.x)/ax;if(t>tM||t<0.||A>.99)continue;vec3 p=ro+rd*t;float y=abs(p.y);if(y>ALT)continue;
    float w=px*t*1.2,r=.021;
    float fz=mod(p.z+.0,1.2)-.6;float d1=abs(fz);
    float yy=y<.16?.16:y<1.40?1.33:2.60;float d2=min(abs(y-.10),min(abs(y-1.36),abs(y-2.62)));
    float cel=floor(p.z/2.4);float u=fract(p.z/2.4),dg=1e3;if(k==1){float e=h1(cel+s*3.)>.5?u:1.-u;float l=y<1.36?y/1.36:(y-1.36)/1.26;dg=abs(e-l)*.95;}
    float d=min(d1,min(d2,dg));float a=smoothstep(r+w,r-w,d)*min(1.,r/w*1.6);
    if(a>.01){float e=clamp(d/r,0.,1.);vec3 n=d1<min(d2,dg)?vec3(-s*sqrt(1.-e*e),0.,sign(fz)*e):vec3(-s*sqrt(1.-e*e),e,0.);
      vec3 b=(k==0?vec3(.34,.36,.40):vec3(.22,.23,.27))*luce(vec3(p.x,y,p.z),n,rd,.8);b+=.006;c+=(1.-A)*a*b*exp(-t*fog);A+=(1.-A)*a;if(a>.5)prof=min(prof,t);}
    /* la mensola */
    float pl=smoothstep(.045+w,.045-w,min(abs(y-.055),abs(y-1.31)));if(k==0){c+=(1.-A)*pl*vec3(.10,.10,.12)*luce(vec3(p.x,y,p.z),vec3(-s,0.,0.),rd,.2)*exp(-t*fog);A+=(1.-A)*pl;}
  }
  /* le statue, su due piani */
  {float t=(LAR-.12-s*ro.x)/ax;if(t>0.&&t<tM&&A<.99){vec3 p=ro+rd*t;float y=abs(p.y),pi=y<1.33?0.:1.;float y0=pi<.5?.10:1.36;
    float u=p.z/.60+pi*.5+(s>0.?.25:0.),c0=floor(u),id=c0+pi*57.+(s>0.?311.:0.);float rr=h1(id),r2=h1(id+7.7);
    float al=step(rr*.55+.18,su),sal=al*abs(sin(T*7.2+r2*.9))*.075+.022*bat*(1.-al)*r2;
    vec2 q=vec2(fract(u),(y-y0-sal)/(1.14*(.92+.1*r2)));
    if(q.y>0.&&q.y<1.&&y<ALT){float f=al>.5?2.+floor(r2*3.99):floor(r2*2.3);float mi=h1(id+3.1)>.5?1.:-1.;q.x=.5+(q.x-.5)*mi;
      vec2 uv=vec2((f+clamp(q.x,.004,.996))/6.,1.-q.y);vec2 gx=vec2(px*t/.60/6.,0.)*(1./max(ax,.12)),gy=vec2(0.,px*t/1.14);
      vec4 m=textureGrad(st,uv,gx,gy);
      if(m.a>.02){vec2 n2=(m.rg*2.-1.);n2.x*=mi;float nz=sqrt(max(.03,1.-dot(n2,n2)));vec3 n=normalize(vec3(-s*nz,n2.y,n2.x));
        vec3 b=vec3(.93,.95,1.)*luce(vec3(s*(LAR-.2),y,p.z),n,rd,1.)*(.25+.75*m.b);
        b+=vec3(.010,.011,.014)*m.b;c+=(1.-A)*m.a*b*exp(-t*fog);A+=(1.-A)*m.a;if(m.a>.5)prof=min(prof,t);}}
  }}
  /* parete di lamiera, soffitto */
  {float t=(LAR+.16-s*ro.x)/ax;vec3 p=ro+rd*t;float tc=rd.y!=0.?((rd.y>0.?ALT:-ALT)-ro.y)/rd.y:1e3;if(tc<0.)tc=1e3;
    if(tc<t){t=tc;p=ro+rd*t;}
    if(t<tM&&A<.99&&t<42.){float y=abs(p.y);vec3 b;
      if(t<tc){float on=sin(p.z*26.);vec3 n=normalize(vec3(-s,0.,cos(p.z*26.)*.55*exp(-t*.25)));float ru=no(vec2(p.z*1.3,y*.7+s*4.))*.6+no(vec2(p.z*9.,y*1.6))*.4;
        b=vec3(.115,.12,.135)*(.45+.9*ru)*luce(vec3(s*LAR,y,p.z),n,rd,.25);}
      else{float tr=smoothstep(.07+px*t,.05,abs(mod(p.z,1.2)-.6))+smoothstep(.04+px*t,.03,abs(abs(p.x)-1.0));b=vec3(.05,.052,.06)*(.25+tr)*(.15+neon(p.z));
        float tu=smoothstep(.055+px*t,.035,abs(abs(p.x)-.55))*smoothstep(1.02,.98,abs(mod(p.z,2.4)-1.2));b+=vec3(.88,.95,1.)*tu*neon(p.z)*3.2;}
      c+=(1.-A)*b*exp(-t*fog);prof=min(prof,t);A=1.;}}
  return c;
}
/* alone di una luce visto dalla camera */
vec3 alone(vec3 l,vec3 col,float k,vec3 ro,vec3 rd,float prof,float y){
  vec3 L=vec3(l.x,y,l.z)-ro;float z=dot(L,vec3(0,0,1));if(z<.05||k<.01)return vec3(0);
  float tt=dot(L,rd);vec3 q=L-rd*tt;float d=length(q);float oc=smoothstep(-.4,.1,prof-tt+.25);
  float r=.055;float nu=smoothstep(r*1.25,r*.55,d)*3.4;float al=.030/(d*d+.012)*.22+.055/(d+.05)*.35;
  /* lama orizzontale, da obiettivo anamorfico */
  float la=exp(-abs(q.y)*48.)*exp(-abs(q.x)*1.5)*.85;
  return (mix(col,vec3(1),.75)*nu+col*(al+la))*k*oc*exp(-tt*fog*.7);
}
vec3 scena(vec2 p){
  float ca2=cos(cam.w),sa=sin(cam.w);p=mat2(ca2,-sa,sa,ca2)*p;
  vec3 ro=vec3(cam.x,cam.y,cam.z),rd=normalize(vec3(p.x+mira.y,p.y-mira.x,mira.z));float px=1./(min(R.x,R.y*.62)*mira.z)*1.15;
  float prof,tf=rd.y<0.?-ro.y/rd.y:1e3;vec3 c=mondo(ro,rd,px,0.,prof);
  if(tf<prof+.0||(rd.y<0.&&tf<40.)){
    vec3 f=ro+rd*tf;
    /* la macchina tocca terra davanti al pavimento: il raggio oltre il piano è riflesso */
    bool dietro=prof<tf;if(!dietro){
    float ac=no(f.xz*vec2(1.3,.8))*.65+no(f.xz*vec2(4.,2.6)+7.)*.35,po=smoothstep(.40,.62,ac);
    vec2 w=(vec2(no(f.xz*vec2(9.,5.)+T*.3),no(f.xz*vec2(8.,6.)-T*.25+9.))-.5)*mix(.10,.012,po)*(1.+2.5*onda*0.);
    vec3 r2=normalize(vec3(rd.x+w.x,rd.y,rd.z+w.y));float pr;vec3 ri=mondo(ro,r2,px*2.,1.,pr);
    float fre=mix(.10,.9,pow(1.-abs(rd.y),4.));
    vec3 b=vec3(.10,.104,.115)*(.5+.6*ac)*(1.-.6*po)*luce(f,vec3(0,1,0),rd,.0)*exp(-tf*fog);
    c=b+ri*mix(.30,.95,po)*fre;
    /* le luci riflesse, lunghe */
    for(int i=0;i<2;i++){vec3 l=i==0?pa:pb,k=i==0?ca*inten.x:cb*inten.y;float X=(l.x-ro.x)/(l.z-ro.z)-rd.x/rd.z;if(l.z>ro.z+.1)c+=k*exp(-abs(X+w.x*1.5)*(10.+8.*po))*.42*exp(-abs(f.z-l.z)*.16)*mix(.5,1.,po)*step(f.z,l.z);}
    /* l'onda della spinta sul cemento */
    prof=tf;}
  }
  /* aria: nebbia accesa dalle luci e dai neon */
  float nn=0.;for(float i=0.;i<7.;i++){float zc=(floor(ro.z/2.4)+i+.5)*2.4;vec3 L=vec3(0.,ALT-.1,zc)-ro;float t=dot(L,rd);float d=length((L-rd*t)*vec3(.8,1.,1.));nn+=neon(zc)*exp(-d*1.5)*exp(-t*.10)*step(0.,t);}
  c+=vec3(.20,.24,.30)*nn*.40;
  c+=alone(pa,ca,inten.x,ro,rd,prof,pa.y)+alone(pb,cb,inten.y,ro,rd,prof,pb.y);
  return c;
}
float gocce(float x,float t){return .16*(no(vec2(x*4.2+3.,t*.4))-.5)+.13*exp(-pow(sin(x*8.3+.7),2.)*6.)*(.4+h1(floor(x*8.3/3.1416+.72)))+.06*exp(-pow(sin(x*17.+2.),2.)*9.);}
void main(){
  vec2 g=gl_FragCoord.xy,p=(g-.5*R)/min(R.x,R.y*.62);vec3 c=vec3(0);float A=1.;
  vec2 ce=p-vec2(0.,mira.x-.05);float r=length(ce*vec2(1.,.94)),q=0.;
  if(onda>.001){float e=(r-onda)/.060;q=exp(-e*e)*smoothstep(1.5,.3,onda);p-=normalize(ce+1e-4)*q*.055;}
  if(foto<.999){c=scena(p);c+=pow(q,7.)*vec3(.75,.82,.95)*.55+q*c*.5;
    c*=1.-bui;c=1.-exp(-c*1.75);c=pow(c,vec3(.80));c=mix(c,c*c*(3.-2.*c),.45);
    c*=1.-.35*smoothstep(.35,1.15,length(p*vec2(1.1,.8)));}
  /* loro due: la foto vera del pezzo, in bianco e nero come sulla carta */
  if(foto>.001){vec2 u=(g-fr.xy)/fr.zw;vec2 e=max(fc.xy-g,g-fc.xy-fc.zw);float dentro=smoothstep(1.5,-1.5,max(e.x,e.y)-0.);
    vec3 f=texture(ft,vec2(u.x,1.-u.y)).rgb;float l=dot(f,vec3(.3,.59,.11));l=clamp((l-.02)*1.22,0.,1.);l=pow(l,.88);
    vec3 b=vec3(l)*vec3(.98,.99,1.02);
    /* le due luci che passano: da sinistra la sua, da destra l'altra */
    float x=g.x/R.x;b+=(ca*exp(-x*3.2)*inten.x+cb*exp(-(1.-x)*3.2)*inten.y)*(.10+.9*l)*luc;
    b*=1.-.4*luc*smoothstep(.3,1.1,length((g/R-.5)*vec2(1.,1.3)));b+=(h2(g+T)-.5)*.045;
    c=mix(c,b,foto);A=mix(1.,dentro,foto)*(1.-sco);}
  /* il bianco: cola via dall'alto */
  if(bia>.001){float y=g.y/R.y,x=g.x/R.x,lim=bia>=1.?-1.:0.;
    float gy=mix(-.35,1.25,1.-bia)+0.;float d=(1.-y)-( (1.-bia)*1.55-.30-gocce(x,T)*(1.-abs(2.*bia-1.)*.5));
    float a=bia>.995?1.:smoothstep(-.004,.004,d);float sp=exp(-max(d,0.)*16.);vec3 w=mix(vec3(.93,.945,.97),vec3(.62,.66,.74),sp*.55)+smoothstep(.02,.008,abs(d-.016))*.35;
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
  /* il mondo di ogni pezzo */
  const MONDI = { "61Ogxw9YYTE": { dur: 13.4 } },
    CASA = "oro/imm/",
    prepara = (id, foto) => Promise.all([img(CASA + "statue.webp?1"), img(CASA + "auto.webp?1"), img(foto, 1)]);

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
        gl.shaderSource(z, s);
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
    /* la camera: si avanza piano nel buio, ci si ferma davanti alla macchina, poi è lei che viene addosso */
    const BT = 0.6, // un colpo di cassa
      met = corsa([[0, 0], [1.2, 0.5], [3.6, 5.2], [5.2, 9.4], [6.2, 10.2], [7.7, 10.5], [8.4, 11.4]]),
      rol = corsa([[0, 0.05], [1.8, -0.07], [3.5, 0.13], [4.8, -0.09], [5.5, 0], [6.6, 0.03], [7.5, -0.05], [8.3, 0.1]]),
      cx = corsa([[0, 0], [1.6, -0.25], [3.1, 0.35], [4.6, -0.2], [5.5, 0], [9, 0]]),
      zm = corsa([[0, 0.95], [3, 0.72], [5, 0.9], [5.6, 1.02], [7.2, 0.9], [7.7, 0.8], [8.3, 0.55]]),
      /* le due luci: [tempo, x], [tempo, metro] */
      ax = corsa([[0.3, -1.0], [1.5, -0.95], [2.4, 0.85], [3.3, -0.95], [4.3, 0.75], [5.15, -0.47]]),
      az = corsa([[0.3, 12], [1.5, 7.5], [2.4, 5.2], [3.3, 8.4], [4.3, 12.5], [5.15, 12.55], [7.3, 12.4], [7.7, 12.7], [8.35, 11.72]]),
      bx = corsa([[0.7, 1.0], [1.8, 0.95], [2.8, -0.85], [3.7, 0.95], [4.5, -0.7], [5.15, 0.47]]),
      bz = corsa([[0.7, 15], [1.8, 8.5], [2.8, 6.2], [3.7, 9.4], [4.5, 13], [5.15, 12.55], [7.3, 12.4], [7.7, 12.7], [8.35, 11.72]]);
    const AZ = [0.22, 0.56, 1.0],
      RO = [1.0, 0.24, 0.58];
    const disegna = t => {
      const b = t / BT,
        bat = Math.exp(-(b - Math.floor(b)) * 4) * (t > 1 ? 1 : 0),
        ins = ss(5.1, 5.3, t),
        col = Math.exp(-Math.max(0, t - 5.15) * 3.2) * ss(5.13, 5.16, t),
        sp = ss(7.45, 8.3, t),
        M0 = met(t),
        tre = (ins * 0.006 + 0.02 * sp + 0.03 * col) * (1 - ss(8.3, 8.5, t)),
        foto = t > 8.45 ? 1 : 0;
      u("R", c.width, c.height);
      u("T", t);
      u("bat", bat);
      u("bui", -0.7 * (1 - ins));
      u("fog", mx(0.15, 0.105, ins));
      u("cam", cx(t) + tre * Math.sin(t * 71), 0.74 - 0.18 * ss(4.6, 5.6, t) + tre * Math.sin(t * 93 + 1), M0, rol(t));
      u("mira", mx(-0.12, -0.16, ins) + 0.012 * bat, 0.10 * Math.sin(t * 0.9) * (1 - ins), zm(t) * (1 - 0.03 * bat));
      const m = mx(0, 1, ss(6.9, 8.1, t)),
        k = [AZ.map(v => mx(v, 1, m * 0.8)), RO.map(v => mx(v, 1, m * 0.8))],
        fo = t => 1 + 1.3 * col + 0.5 * ins * bat + 7 * ss(7.5, 8.35, t);
      u("pa", ax(t), mx(0.55 + 0.12 * Math.sin(t * 3), 0.345, ins), az(t));
      u("pb", bx(t), mx(0.55 + 0.12 * Math.sin(t * 2.7 + 2), 0.345, ins), bz(t));
      const lz = foto ? 1 - ss(11.2, 12.2, t) : 1;
      u("ca", ...(foto ? AZ : k[0]));
      u("cb", ...(foto ? RO : k[1]));
      u("inten", foto ? lz : ss(0.1, 0.6, t) * 1.25 * fo(t), foto ? lz : ss(0.5, 1.1, t) * 1.25 * fo(t));
      u("au", (az(t) + bz(t)) / 2 + 0.03, ss(5.13, 5.17, t), 0);
      /* i neon: uno a ogni colpo, e quando i fari si agganciano tutti insieme */
      const acc = Math.floor((t - 0.3) / BT);
      u("ne1", Math.floor(M0 / 2.4) - 1, t < 5.13 ? acc : 30, t < 5.13 ? 0.55 : col > 0.15 ? 0.6 : 0.06, (t < 0.3 ? 0 : t < 5.13 ? 0.5 + 0.75 * bat : 0.95 + 0.45 * bat) * (1 - 0.35 * ss(6.9, 7.4, t) + 0.35 * sp));
      u("su", ss(5.3, 6.9, t));
      u("onda", t > 5.15 && t < 6.3 ? (t - 5.15) * 1.25 : t > 7.5 && t < 8.5 ? (t - 7.5) * 1.5 : 0);
      /* bianco: la macchina arriva, poi cola e ci sono loro */
      const pie = ss(8.02, 8.36, t);
      u("bia", t < 8.45 ? 0 : 1 - ss(8.5, 9.35, t) * 1.0001);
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
          P = M.chi || [[0.275, 0.36], [0.57, 0.28]],
          dr = 0.012 * (t - 9),
          a1 = chi(P[0][0] + dr, P[0][1], 1.72 + 0.05 * (t - 8.5) + 0.03 * bat),
          a2 = chi(P[1][0] - dr, P[1][1], 1.75 + 0.05 * (t - 10) + 0.03 * bat),
          k1 = ss(9.95, 10.2, t),
          x = 1 - Math.pow(1 - Math.min(1, Math.max(0, (t - 11.05) / 1.15)), 3),
          e = x,
          fr = R0.map((v, i) => mx(mx(a1[i], a2[i], k1), v, e)),
          k = fr[2] / R0[2],
          /* la finestra della carta, portata con la foto: all'inizio è più grande dello schermo */
          fc = [fr[0] + (C0[0] - R0[0]) * k, fr[1] + (C0[1] - R0[1]) * k, C0[2] * k, C0[3] * k];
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
      if (t < 8.45 && pie > 0) u("bui", -14 * pie * pie);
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
    return { via: chiudi, vai: () => requestAnimationFrame(giro), a: disegna, FINE };
  };
  /* quello che esce dalla carta verso chi guarda, come nelle Leggendarie */
  const esce = () => `<div class="usc" aria-hidden="true"><i></i><i></i><img alt="" src="${CASA}auto.webp?1"><b></b><b></b></div>`;
  return { esce, ha: id => !!MONDI[id], prepara, parti };
})();
