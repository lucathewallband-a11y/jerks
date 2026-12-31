/* Il minuto che spiega DRP a chi si è appena iscritto (Luca, 31 dic 2026: "un piccolo video esplicativo dove ti spiega chi è droppino, chi è droppina, chi è schizzo, che cosa fa Drop").
   Non è un file video: lo disegna il telefono, così non si scarica quasi niente, è nitido su ogni schermo e una frase si cambia qui sotto.
   Qui, e solo qui, i tre si presentano per nome (nel resto dell'app i nomi non si scrivono).
   Si apre dopo il codice di condotta e prima delle cinque domande (zapBenvenuto in app.js). "Salta" sempre visibile; toccare a destra va avanti, a sinistra indietro, tenere premuto ferma.
   Tutto dipende solo dal tempo t: scena per scena in SCENE, le frasi in FRASI. Tre strati: tela 2D (fondo, video, personaggi), tela WebGL (il liquido), frasi in HTML.
   Misure in S (il lato dello schermo), zero al centro, y verso l'alto. Senza WebGL il liquido lo fa la tela 2D; con "riduci movimento" sono quadri fermi. */
(() => {
  "use strict";
  const D = document,
    TAU = Math.PI * 2,
    calmo = matchMedia("(prefers-reduced-motion:reduce)").matches,
    VERDE = 0,
    GIALLO = 1,
    BIANCO = 2;
  /* inizio di ogni scena, in secondi */
  const SCENE = [0, 9.4, 17, 28.2, 35.6, 44.6, 59.6],
    DURA = 66;
  /* [da, a, altezza, stile, testo] ; stile: "" normale, g grande, m medio, x urlo, n scritta nera. *verde* _giallo_ | a capo */
  const FRASI = [
    [1.75, 2.85, -0.24, "m", "Drop the music"],
    [3.3, 5.5, 0.6, "g", "La musica|italiana.|*Adesso.*"],
    [5.8, 7.5, 0.62, "m", "Ogni pezzo|ha un anno di vita."],
    [7.8, 9.1, 0.62, "m", "Poi tocca|*al prossimo.*"],
    [10.3, 12.4, 0.55, "", "C'è un pezzo|che ti cambia la giornata."],
    [12.7, 14.3, 0.55, "g", "*Io so*|*qual è.*"],
    [14.6, 16.7, 0.55, "g", "*Droppino.*|Piacere."],
    [17.9, 19.9, 0.8, "m", "Tu non cerchi.|*Trovi.*"],
    [20.1, 22.2, 0.8, "m", "Non è lui?|Avanti un altro."],
    [22.4, 24.5, 0.8, "m", "È lui?|*Droppalo.*"],
    [24.9, 27.8, 0.8, "m", "Una settimana di drop|*dice chi sei.*"],
    [28.9, 31.4, 0.72, "m", "Tra un mese|lo cantano tutti."],
    [31.7, 33.2, 0.72, "g", "_Tu c'eri_|_prima._"],
    [33.4, 35.1, 0.72, "m", "E hai la carta|_che lo dimostra._"],
    [36.6, 38.5, 0.55, "m", "Una canzone|dura tre minuti."],
    [38.7, 40.4, 0.55, "g", "_La storia_|_dietro, no._"],
    [40.6, 42.2, 0.55, "m", "Un'amicizia. Una lite.|Una carbonara."],
    [42.4, 44.2, 0.55, "g", "_Droppina._|So tutto."],
    [45.25, 46.6, 0.62, "", "Poi una goccia|ha incontrato l'altra."],
    [46.95, 48.5, 0.6, "g", "Skizzo."],
    [48.8, 50.1, 0.68, "m", "Una regola sola:|*rispetto.*"],
    [50.3, 52, 0.68, "m", "Hai un dubbio?|*Chiedi a me.*"],
    [52.2, 53.3, 0.68, "g", "*Pubblica.*"],
    [54.1, 55.2, 0.68, "g", "Questa no!"],
    [55.4, 57, 0.68, "m", "Bravo che|*hai chiesto prima.*"],
    [57.2, 59, 0.68, "m", "E se non chiedi?|*Ti rimetto a posto io.*"],
    [60.4, 62.7, 0.62, "m", "Manca solo|una cosa."],
    [63.4, 999, 0.6, "x", "*Tu.*"]
  ];
  const FS = `#version 300 es
precision highp float;
out vec4 o;
uniform vec2 R;
uniform float S,T;
uniform vec4 B[24]; // gocce: x, y, raggio, colore
uniform vec4 F;     // il mare: sotto, sopra, onda, colore
uniform vec2 L;     // la pozza in basso: altezza, colore
uniform int N;
float h1(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
float no(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}
float sm(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float onda(float x,float k){return .5*sin(x*4.3+T*2.6+k)+.3*sin(x*9.1-T*3.4+k*2.)+.2*sin(x*17.+T*5.);}
// distanza e colore: x = d, yzw = quanto verde, giallo, bianco
float campo(vec2 p){
  float d=9.;
  for(int i=0;i<N;i++)d=sm(d,length(p-B[i].xy)-B[i].z,.075);
  if(F.y>F.x){float w=F.z*onda(p.x,0.),v=F.z*onda(p.x,2.4);d=sm(d,max(p.y-F.y-w,F.x+v-p.y),.1);}
  if(L.x>-8.)d=sm(d,p.y-L.x-.016*onda(p.x,1.),.09);
  return d;
}
vec3 tinta(vec2 p){
  vec3 k=vec3(1e-5);
  for(int i=0;i<N;i++){float w=exp(-22.*(length(p-B[i].xy)-B[i].z));k+=vec3(B[i].w<.5,abs(B[i].w-1.)<.5,B[i].w>1.5)*min(w,1e4);}
  if(F.y>F.x){float w=exp(-22.*max(p.y-F.y,F.x-p.y));k+=vec3(F.w<.5,abs(F.w-1.)<.5,F.w>1.5)*min(w,1e4);}
  if(L.x>-8.){float w=exp(-22.*(p.y-L.x));k+=vec3(L.y<.5,abs(L.y-1.)<.5,L.y>1.5)*min(w,1e4);}
  return k/(k.x+k.y+k.z);
}
void main(){
  vec2 p=(gl_FragCoord.xy-R*.5)/S;float px=1.3/S,d=campo(p);
  if(d>.16){o=vec4(0);return;}
  vec3 k=tinta(p);
  vec3 al=k.x*vec3(.06,.8,.42)+k.y*vec3(.85,.55,.05)+k.z*vec3(.5);
  float br=exp(-max(d,0.)*26.)*.26*smoothstep(.16,.05,d);
  vec4 c=vec4(al*br,br*.35);
  if(d<px){
    const vec2 e=vec2(.007,0.);
    vec2 g=vec2(campo(p+e)-d,campo(p+e.yx)-d)/e.x;
    float s=clamp(-d/.075,0.,1.),z=sqrt(max(s*(2.-s),0.)),pf=smoothstep(.05,.5,-d);
    vec2 f=p*vec2(2.6,1.5)+vec2(0,-T*1.1);f+=.9*vec2(no(f*1.3+T*.5),no(f*1.3+7.-T*.4));
    float mo=mix(no(p*6.+vec2(0,T*1.5)),no(f*1.6),pf)-.5,m2=mix(no(p*5.-T),no(f*1.6+3.),pf)-.5;
    float ve=pf*smoothstep(.44,.5,abs(fract(no(f)*3.)-.5));
    vec3 n=normalize(vec3(g*(1.-z)*1.5+vec2(mo,m2)*.62,.28+z));
    vec3 bu=k.x*vec3(.02,.34,.17)+k.y*vec3(.66,.34,.01)+k.z*vec3(.5,.54,.53);
    vec3 ch=k.x*vec3(.13,.9,.5)+k.y*vec3(1.,.74,.13)+k.z*vec3(.97,.98,.97);
    vec3 l=mix(bu,ch,clamp(.36+n.y*.42+z*.32,0.,1.));
    l+=ch*(mo*.34*z+ve*.22);
    l+=ch*pow(1.-n.z,2.4)*.5;
    vec3 r=reflect(vec3(0,0,-1),n);float lu=smoothstep(.03,.3,s)*(1.-pf);
    l+=lu*smoothstep(.85,.94,dot(r,normalize(vec3(-.55,.7,.42))))*.95;
    l+=lu*smoothstep(.93,.97,dot(r,normalize(vec3(.75,.25,.5))))*.6;
    c=mix(c,vec4(min(l,1.),1.),smoothstep(px,-px,d));
  }
  o=c;
}`;
  const lin = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a))),
    dol = x => x * x * (3 - 2 * x),
    fuori = x => 1 - (1 - x) ** 3,
    molla = x => (x <= 0 ? 0 : 1 - Math.exp(-6.5 * x) * Math.cos(11 * x)),
    mix = (a, b, k) => a + (b - a) * k,
    sorte = s => {
      const v = Math.sin(s * 127.1 + 3.7) * 43758.5453;
      return v - Math.floor(v);
    };
  const LOGO = [
    "M10.8 100V-0.3H69.1Q87.8 -0.3 101.3 5.5Q114.9 11.4 122.2 22.6Q129.4 33.8 129.4 49.9Q129.4 65.9 122.2 77.1Q114.9 88.3 101.3 94.2Q87.8 100 69.1 100ZM46.8 75.1H66.9Q72.9 75.1 77.6 73.3Q82.2 71.6 85.6 68.4Q88.9 65.3 90.7 61Q92.4 56.7 92.4 51.5V48Q92.4 42.7 90.7 38.5Q88.9 34.3 85.6 31.1Q82.2 28 77.6 26.3Q72.9 24.6 66.9 24.6H46.8Z",
    "M141.4 100V-0.3H228.3Q239.5 -0.3 247 4.4Q254.5 9 258.3 16.6Q262.1 24.2 262.1 32.9Q262.1 43 257.6 50.8Q253.2 58.6 244.6 63.3L264.4 100H223.8L208.6 68.7H177.4V100ZM177.4 43.7H215.6Q219.7 43.7 222.4 41.2Q225.2 38.6 225.2 34.1Q225.2 31 223.9 28.9Q222.6 26.8 220.5 25.7Q218.4 24.6 215.6 24.6H177.4Z",
    "M273.5 100V-0.3H354.1Q364 -0.3 371.6 4.2Q379.1 8.6 383.4 16.5Q387.6 24.5 387.6 34.8Q387.6 45.5 383.3 53.5Q379 61.5 371.4 65.9Q363.8 70.3 354.1 70.3H309.5V100ZM309.5 45.3H344Q349.6 45.3 352.3 42.7Q354.9 40.1 354.9 35Q354.9 31.5 353.7 29.2Q352.5 27 350.1 25.8Q347.7 24.6 344 24.6H309.5Z",
    "M2.6 0h10.800l-2.100 21.500h-6.600z",
    "M12 1.800c3.600 4.600 7.400 8.600 7.400 13a7.400 7.400 0 0 1-14.800 0c0-4.400 3.800-8.400 7.400-13zM10 11.200v6.400l5.200-3.200z"
  ];
  /* la faccia dei due: le stesse forme di goccia.js e droppina.js */
  const OCCHI = {
    "": "M-23-11Q-16-14-4-14L15-15Q25-15 24-6Q22 6 14 11Q-2 18-15 12Q-25 5-23-11z",
    felice: "M-24 7Q-16-14 1-14Q18-14 24 7Q12-2 0-2Q-13-2-24 7z",
    noia: "M-23-3Q-10-5 0-5L17-6Q25-6 23 1Q18 11 5 12Q-10 13-18 9Q-24 5-23-3z",
    tondi: "M-19-2Q-19-20 0-20Q19-20 19-2Q19 17 0 17Q-19 17-19-2z"
  };
  const IMG = { lui: "goccia/felpa-verde.webp?v=96", lei: "goccia/droppina.webp?v=1", sk: "goccia/skizzo.webp?v=4" };

  let via = null;
  window.DRPPV = dopo => {
    if (via) return;
    const o = D.createElement("div"),
      prima = D.activeElement;
    o.id = "pv";
    o.tabIndex = -1;
    o.setAttribute("role", "dialog");
    o.setAttribute("aria-modal", "true");
    o.setAttribute("aria-label", "Come funziona DRP, in un minuto");
    o.innerHTML = `<canvas class="pv-2"></canvas><canvas class="pv-g"></canvas><div class="pv-t"><div class="pv-b" aria-hidden="true">${SCENE.map(() => "<i></i>").join("")}</div><button type="button" class="pv-s">Salta</button></div><div class="pv-f"><button type="button" class="btn">Tocca a te</button></div><p class="pv-l" aria-live="polite"></p>`;
    const q = s => o.querySelector(s),
      tela = q(".pv-2"),
      x = tela.getContext("2d"),
      barre = [...q(".pv-b").children],
      bottone = q(".pv-f"),
      voce = q(".pv-l"),
      F = FRASI.map(([a, b, y, k, t]) => {
        const p = D.createElement("p");
        p.className = "pv-p " + k;
        p.setAttribute("aria-hidden", "true");
        /* ogni parola è un pezzo a parte, così salta su da sola */
        p.innerHTML = t
          .split("|")
          .map(
            r =>
              "<i>" +
              r
                .replace(/\*([^*]+)\*|_([^_]+)_/g, (_, v, g) =>
                  (v || g)
                    .split(" ")
                    .map(w => (v ? `<b>${w}</b>` : `<b class="o">${w}</b>`))
                    .join(" ")
                )
                .split(/ (?![^<]*>)/)
                .map(w => `<span>${w}</span>`)
                .join(" ") +
              "</i>"
          )
          .join("");
        o.insertBefore(p, q(".pv-t"));
        return {
          a,
          b,
          y,
          p,
          k,
          r: [...p.children],
          w: [...p.querySelectorAll("span")],
          testo: t.replace(/[*_]/g, "").replace(/\|/g, " "),
          su: false
        };
      }),
      A = {},
      P = {};
    const path = d => (P[d] ||= new Path2D(d));
    let W = 1,
      H = 1,
      S = 1,
      alto = 1,
      largo = 1,
      dpr = 1,
      t = 0,
      n = 0,
      ultimo = 0,
      fermo = false,
      finito = false,
      detta = -1,
      gl = null,
      u = {},
      nit = 1,
      lenti = 0;

    /* ---------- le gocce di questo istante ---------- */
    let G = [],
      mare = [0, 0, 0, 0],
      pozza = [-9, 0];
    const goccia = (a, b, r, c = VERDE) => r > 0.002 && G.length < 24 && G.push([a, b, r, c]);
    /* una goccia che cade da y0 a y1, con la coda; v = da 0 a 1 */
    const cade = (gx, y0, y1, v, r, c) => {
      if (v <= 0 || v >= 1) return;
      const y = mix(y0, y1, v * v);
      goccia(gx, y, r, c);
      goccia(gx, y + r * 1.2, r * 0.62, c);
      goccia(gx, y + r * 2.1, r * 0.34, c);
    };
    /* lo scoppio: n schizzi che partono da un punto e ricadono */
    const scoppio = (e, gx, gy, k, forza, r, c, seme = 1) => {
      if (e <= 0 || e > 1.15) return;
      for (let i = 0; i < k; i++) {
        const a = ((i + 0.2 + 0.7 * sorte(seme + i)) / k) * TAU,
          f = forza * (0.45 + 0.75 * sorte(seme * 3 + i * 7)),
          q = 1 - Math.exp(-4.5 * e);
        goccia(
          gx + Math.cos(a) * f * q * 0.42,
          gy + Math.sin(a) * f * q * 0.42 - 1.5 * e * e,
          r * (0.4 + 0.8 * sorte(seme + i * 5)) * (1 - lin(e, 0.45, 1.1)),
          c
        );
      }
    };
    /* il mare che sale, copre tutto e se ne va in alto: cambia la scena sotto quando è pieno (a metà) */
    const ALLAGA = 0.62;
    const allaga = (e, c) => {
      if (e <= -ALLAGA || e >= ALLAGA) return;
      const m = alto + 0.25,
        su = mix(-m, m, fuori(lin(e, -ALLAGA, -0.05))),
        giu = mix(-m, m, lin(e, 0.02, ALLAGA) ** 1.7);
      mare = [e < 0 ? -m - 1 : giu, su + (e > 0 ? 1 : 0), 0.055, c];
      for (let i = 0; i < 5; i++)
        goccia(
          largo * (sorte(i + c * 9) - 0.5),
          (e < 0 ? su : giu) + (e < 0 ? 0.14 : -0.12) * (0.5 + sorte(i * 3 + 1)),
          0.022 + 0.03 * sorte(i * 5),
          c
        );
    };

    /* ---------- pennelli 2D ---------- */
    const X = a => W / 2 + a * S,
      Y = b => H / 2 - b * S;
    const fondo = (c1, c2, y = 0.1) => {
      const g = x.createRadialGradient(W / 2, Y(y), 0, W / 2, Y(y), Math.max(W, H) * 0.72);
      g.addColorStop(0, c1);
      g.addColorStop(1, c2);
      x.fillStyle = g;
      x.fillRect(0, 0, W, H);
    };
    const tondo = (a, b, w, h, r) => {
      x.beginPath();
      if (x.roundRect) x.roundRect(a, b, w, h, r);
      else {
        x.moveTo(a + r, b);
        x.arcTo(a + w, b, a + w, b + h, r);
        x.arcTo(a + w, b + h, a, b + h, r);
        x.arcTo(a, b + h, a, b, r);
        x.arcTo(a, b, a + w, b, r);
        x.closePath();
      }
    };
    /* la sagoma della goccia: centro della pancia, raggio */
    const sagoma = (a, b, r) => {
      x.beginPath();
      x.moveTo(a, b - r * 1.75);
      x.bezierCurveTo(a + r * 0.42, b - r * 1.12, a + r, b - r * 0.62, a + r, b);
      x.arc(a, b, r, 0, Math.PI);
      x.bezierCurveTo(a - r, b - r * 0.62, a - r * 0.42, b - r * 1.12, a, b - r * 1.75);
      x.closePath();
    };
    /* raggi di luce lenti dietro a chi parla */
    const raggi = (cx, cy, colore, forza) => {
      x.save();
      x.translate(X(cx), Y(cy));
      x.rotate(t * 0.09);
      const R = Math.max(W, H);
      const g = x.createRadialGradient(0, 0, S * 0.1, 0, 0, R * 0.8);
      g.addColorStop(0, colore);
      g.addColorStop(1, "transparent");
      x.fillStyle = g;
      x.globalAlpha = forza;
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * TAU,
          w = 0.1 + 0.07 * Math.sin(i * 2.3 + t * 0.6);
        x.beginPath();
        x.moveTo(0, 0);
        x.lineTo(Math.cos(a - w) * R, Math.sin(a - w) * R);
        x.lineTo(Math.cos(a + w) * R, Math.sin(a + w) * R);
        x.fill();
      }
      x.restore();
    };
    /* uno dei due: piedi in (a, b), larghezza w. e = {o: occhi, sx, sy: sguardo, r: inclinazione, k: schiacciato} */
    const chi = (nome, a, b, w, e = {}) => {
      const i = A[nome];
      if (!i || w < 0.01) return;
      const l = w * S,
        h = l * 1.2,
        batte = Math.abs(((t * 1000) % 3700) - 1800) < 70 && !e.o ? 0.12 : 1;
      x.save();
      x.translate(X(a), Y(b));
      x.rotate(e.r || 0);
      const k = e.k || 0;
      x.scale(1 + k * 0.6, 1 - k);
      x.drawImage(i, -l / 2, -h, l, h);
      x.translate(-l / 2, -h);
      x.scale(l / 460, l / 460);
      x.fillStyle = "#fff";
      x.shadowColor = "rgba(255,255,255,.7)";
      x.shadowBlur = 0.03 * l * dpr;
      const forme = e.o === "occhiolino" ? ["", "felice"] : [e.o || "", e.o || ""];
      [186, 273].forEach((cx, j) => {
        x.save();
        x.translate(cx + (e.sx || 0) * 13, 280 + (e.sy || 0) * 10);
        x.scale(j ? 1 : -1, batte);
        x.fill(path(OCCHI[forme[j]]));
        x.restore();
      });
      x.restore();
    };
    /* i video finti: sei quadretti di vernice, niente facce e niente copertine di altri */
    const quadro = (k, a, b, w, h, tq) => {
      const C = [
          ["#0c3b2a", "#2df08a"],
          ["#3a0f4d", "#ff5fa8"],
          ["#0d1f52", "#3cc4ff"],
          ["#4a1409", "#ff8a3c"],
          ["#26262b", "#eef4f0"],
          ["#0a4a3c", "#5dffb0"]
        ][k % 6],
        g = x.createLinearGradient(a, b, a + w * 0.4, b + h);
      g.addColorStop(0, C[0]);
      g.addColorStop(1, "#07090a");
      x.fillStyle = g;
      x.fillRect(a, b, w, h);
      x.fillStyle = C[1];
      x.strokeStyle = C[1];
      const cx = a + w / 2,
        cy = b + h / 2,
        m = Math.min(w, h);
      if (k % 6 === 0) {
        /* le casse che pompano */
        for (let i = 0; i < 4; i++) {
          x.globalAlpha = 1 - i * 0.22;
          x.lineWidth = m * 0.035;
          x.beginPath();
          x.arc(cx, cy, m * (0.1 + i * 0.1) * (1 + 0.09 * Math.sin(tq * 9 - i)), 0, TAU);
          i ? x.stroke() : x.fill();
        }
      } else if (k % 6 === 1) {
        /* il cuore che si spacca */
        const s = m * 0.022 * (1 + 0.06 * Math.sin(tq * 6));
        for (const v of [-1, 1]) {
          x.save();
          x.translate(cx + v * m * 0.018, cy);
          x.rotate(v * (0.07 + 0.04 * Math.sin(tq * 2)));
          x.scale(v * s, s);
          x.beginPath();
          x.moveTo(0, 11);
          x.lineTo(1.6, 6);
          x.lineTo(-1.2, 2);
          x.lineTo(1.4, -2);
          x.lineTo(0, -5);
          x.bezierCurveTo(3, -11, 12, -10, 12, -3);
          x.bezierCurveTo(12, 3, 5, 7, 0, 11);
          x.fill();
          x.restore();
        }
      } else if (k % 6 === 2) {
        /* la città di notte */
        for (let i = 0; i < 9; i++) {
          const z = h * (0.2 + 0.32 * sorte(i + 2));
          x.globalAlpha = 0.35 + 0.4 * sorte(i * 3);
          x.fillRect(a + (i / 9) * w, b + h - z, w / 9 - 1, z);
        }
        x.globalAlpha = 1;
        x.beginPath();
        x.arc(cx + w * 0.17, b + h * 0.26, m * 0.09, 0, TAU);
        x.fill();
      } else if (k % 6 === 3) {
        /* il sole sul mare */
        x.beginPath();
        x.arc(cx, cy, m * 0.24, 0, TAU);
        x.fill();
        x.fillStyle = "#1a0806";
        for (let i = 0; i < 5; i++) x.fillRect(a, cy + m * (0.03 + i * 0.05 + 0.008 * Math.sin(tq * 3 + i)), w, m * (0.012 + i * 0.006));
      } else {
        /* 5 le barre del volume, 4 il vinile */
        if (k % 6 === 5) {
          for (let i = 0; i < 9; i++) {
            const z = h * (0.16 + 0.5 * Math.abs(Math.sin(tq * (3 + sorte(i) * 4) + i * 1.7)));
            tondo(a + w * (0.14 + i * 0.083), cy - z / 2, w * 0.05, z, w * 0.025);
            x.fill();
          }
          return;
        }
        x.save();
        x.translate(cx, cy);
        x.rotate(tq * 1.6);
        x.beginPath();
        x.arc(0, 0, m * 0.32, 0, TAU);
        x.fill();
        x.fillStyle = "#0a0a0b";
        x.beginPath();
        x.arc(0, 0, m * 0.11, 0, TAU);
        x.fill();
        x.globalAlpha = 0.25;
        x.beginPath();
        x.moveTo(0, 0);
        x.arc(0, 0, m * 0.32, 0, 0.5);
        x.fill();
        x.beginPath();
        x.moveTo(0, 0);
        x.arc(0, 0, m * 0.32, Math.PI, Math.PI + 0.5);
        x.fill();
        x.restore();
      }
      x.globalAlpha = 1;
    };
    const copertina = (k, a, b, w, h, r, giro, op, tq) => {
      if (op <= 0.01 || w <= 0.01) return;
      const l = w * S,
        z = h * S;
      x.save();
      x.globalAlpha = op;
      x.translate(X(a), Y(b));
      x.rotate(giro);
      x.shadowColor = "rgba(0,0,0,.55)";
      x.shadowBlur = 0.05 * S * dpr;
      x.shadowOffsetY = 0.02 * S * dpr;
      tondo(-l / 2, -z / 2, l, z, r * S);
      x.fillStyle = "#111";
      x.fill();
      x.shadowColor = "transparent";
      x.clip();
      quadro(k, -l / 2, -z / 2, l, z, tq);
      x.restore();
    };
    /* la carta: niente volti, dentro c'è la goccia */
    const carta = (a, b, w, giro, retro) => {
      const l = w * S,
        z = l * 1.42,
        c = Math.cos(giro),
        davanti = retro ? c < 0 : c >= 0;
      x.save();
      x.translate(X(a), Y(b));
      x.scale(Math.max(0.02, Math.abs(c)), 1);
      x.shadowColor = davanti ? "rgba(255,190,60,.55)" : "rgba(45,240,138,.35)";
      x.shadowBlur = 0.12 * S * dpr;
      const forma = m => {
        const L = l / 2 - m,
          T_ = z / 2 - m;
        x.beginPath();
        x.moveTo(0, -T_);
        x.quadraticCurveTo(L * 0.5, -T_ * 0.99, L * 0.72, -T_ * 0.92);
        x.quadraticCurveTo(L * 0.9, -T_ * 0.96, L, -T_ * 0.86);
        x.lineTo(L, T_ * 0.62);
        x.quadraticCurveTo(L * 0.96, T_ * 0.8, L * 0.5, T_ * 0.88);
        x.quadraticCurveTo(L * 0.14, T_ * 0.93, 0, T_);
        x.quadraticCurveTo(-L * 0.14, T_ * 0.93, -L * 0.5, T_ * 0.88);
        x.quadraticCurveTo(-L * 0.96, T_ * 0.8, -L, T_ * 0.62);
        x.lineTo(-L, -T_ * 0.86);
        x.quadraticCurveTo(-L * 0.9, -T_ * 0.96, -L * 0.72, -T_ * 0.92);
        x.quadraticCurveTo(-L * 0.5, -T_ * 0.99, 0, -T_);
        x.closePath();
      };
      const g = x.createLinearGradient(-l / 2, -z / 2, l / 2, z / 2),
        O = davanti ? ["#fff3c4", "#e9b43a", "#8a5a0c", "#ffd977", "#a87418"] : ["#8df7bd", "#1fae66", "#0b4a2b", "#2df08a", "#0b4a2b"];
      O.forEach((k, i) => g.addColorStop(i / 4, k));
      x.fillStyle = g;
      forma(0);
      x.fill();
      x.shadowColor = "transparent";
      forma(l * 0.035);
      x.fillStyle = davanti ? "#1c1304" : "#06140d";
      x.fill();
      x.save();
      x.clip();
      const v = x.createRadialGradient(0, -z * 0.08, 0, 0, -z * 0.08, l * 0.8);
      v.addColorStop(0, davanti ? "rgba(255,205,90,.75)" : "rgba(45,240,138,.4)");
      v.addColorStop(1, "transparent");
      x.fillStyle = v;
      x.fillRect(-l, -z, l * 2, z * 2);
      /* la lama di luce */
      x.rotate(-0.5);
      x.fillStyle = "rgba(255,255,255,.16)";
      const s = (((t * 0.55) % 1.6) - 0.5) * l * 1.6;
      x.fillRect(s, -z * 1.2, l * 0.14, z * 2.4);
      x.fillRect(s + l * 0.2, -z * 1.2, l * 0.04, z * 2.4);
      x.restore();
      sagoma(0, z * 0.02, l * 0.235);
      const w2 = x.createLinearGradient(0, -l * 0.4, 0, l * 0.3);
      w2.addColorStop(0, davanti ? "#fff1b8" : "#8df7bd");
      w2.addColorStop(1, davanti ? "#c98a17" : "#14834a");
      x.fillStyle = w2;
      x.fill();
      x.fillStyle = davanti ? "#1c1304" : "#06140d";
      if (davanti) {
        x.beginPath();
        x.moveTo(-l * 0.07, z * 0.02 - l * 0.11);
        x.lineTo(l * 0.13, z * 0.02);
        x.lineTo(-l * 0.07, z * 0.02 + l * 0.11);
        x.fill();
        x.fillStyle = "#ffe7a1";
        for (let i = 0; i < 5; i++) {
          const a_ = -Math.PI / 2 + (i - 2) * 0,
            sx = (i - 2) * l * 0.12;
          x.beginPath();
          for (let j = 0; j < 10; j++) {
            const r_ = (j % 2 ? 0.022 : 0.05) * l,
              q_ = a_ + (j / 10) * TAU;
            x.lineTo(sx + Math.cos(q_) * r_, z * 0.3 + Math.sin(q_) * r_);
          }
          x.fill();
        }
      }
      x.restore();
    };
    const ICONE = {
      home: "M4 11l8-7 8 7v9h-5v-6H9v6H4z",
      cerca: "M10.500 4a6.500 6.500 0 1 0 0 13 6.500 6.500 0 0 0 0-13zM15.500 15.500L20.500 20.500",
      diary: "M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4.500 20.500c0-4 3.500-6 7.500-6s7.500 2 7.500 6"
    };
    const icona = (d, cx, cy, l, c) => {
      x.save();
      x.translate(cx - l / 2, cy - l / 2);
      x.scale(l / 24, l / 24);
      x.strokeStyle = c;
      x.lineWidth = 2;
      x.lineJoin = x.lineCap = "round";
      x.stroke(path(d));
      x.restore();
    };
    /* Skizzo: la figura 3D è senza faccia, occhi e denti si muovono qui. e.b = bocca aperta da 0 a 1, e.sx = dove guarda */
    const skizzo = (a, b, w, e) => {
      const i = A.sk;
      if (!i || w < 0.01) return;
      x.save();
      x.translate(X(a), Y(b));
      x.rotate(e.r || 0);
      x.scale(1 + (e.k || 0) * 0.6, 1 - (e.k || 0));
      const l = w * S,
        h = l * 1.2;
      x.drawImage(i, -l / 2, -h, l, h);
      x.translate(-l / 2 + l * 0.275, -h + h * 0.303);
      x.scale((l * 0.45) / 200, (l * 0.45) / 200);
      /* gli occhioni verdi (Luca; niente guance rosse): ogni tanto li chiude, e ride quando e.o = "felice" */
      const batte = Math.abs(((t * 1000) % 2900) - 1500) < 70 ? 0.1 : 1,
        sx = (e.sx || 0) * 3.5,
        sy = (e.sy || 0) * 4,
        ovale = (cx, cy, rx, ry, c) => {
          x.fillStyle = c;
          x.beginPath();
          x.ellipse(cx, cy, rx, ry, 0, 0, TAU);
          x.fill();
        };
      x.lineCap = "round";
      x.shadowColor = "rgba(255,255,255,.5)";
      for (const ox of [56, 144]) {
        x.shadowBlur = 0.014 * l * dpr;
        if (e.o === "felice") {
          x.strokeStyle = "#fff";
          x.lineWidth = 8;
          x.beginPath();
          x.arc(ox, 104, 22, Math.PI * 1.12, Math.PI * 1.88);
          x.stroke();
          continue;
        }
        x.save();
        x.translate(ox, 92);
        x.scale(1, batte);
        ovale(0, 0, 25, 29, "#fff");
        x.shadowBlur = 0;
        const ir = x.createRadialGradient(2 + sx, 12 + sy, 0, 2 + sx, 12 + sy, 34);
        ir.addColorStop(0, "#7dffa0");
        ir.addColorStop(0.45, "#1fc65a");
        ir.addColorStop(1, "#06602a");
        ovale(2 + sx, 1 + sy, 20.5, 24.5, ir);
        ovale(2 + sx * 1.3, 1 + sy * 1.3, 11.5, 14.5, "#07100a");
        ovale(9 + sx, -9 + sy, 7.4, 7.4, "#fff");
        ovale(-5 + sx, 12 + sy, 3.6, 3.6, "#fff");
        x.restore();
      }
      /* arrabbiato come un bimbo che fa i capricci: palpebre, sopracciglia e broncio (gli stessi di schizzo.js) */
      if (e.a > 0.02) {
        x.shadowBlur = 0;
        x.save();
        x.translate(0, -34 * (1 - e.a));
        x.globalAlpha = e.a;
        x.fillStyle = "#141516";
        x.save();
        x.beginPath();
        for (const ox of [56, 144]) (x.moveTo(ox + 27.5, 92), x.ellipse(ox, 92, 27.5, 31.5, 0, 0, TAU));
        x.clip();
        x.fill(path("M20 50H92V84Q60 80 24 66ZM180 50H108V84Q140 80 176 66Z"));
        x.restore();
        x.strokeStyle = "#fff";
        x.lineWidth = 9;
        x.stroke(path("M33 64Q58 68 80 79M167 64Q142 68 120 79"));
        x.restore();
        if (e.a > 0.5) {
          x.strokeStyle = "#fff";
          x.lineWidth = 5.5;
          x.lineJoin = "round";
          x.stroke(path("M80 147Q86 136 93 141T108 140Q115 134 122 146"));
          x.restore();
          return;
        }
      }
      /* la bocca: sorriso col dentino; quando parla si apre */
      const b_ = e.b || 0;
      x.shadowBlur = 0;
      if (b_ > 0.05) {
        x.fillStyle = "#fff";
        x.beginPath();
        x.moveTo(82, 134);
        x.quadraticCurveTo(100, 144, 121, 131);
        x.quadraticCurveTo(122, 134 + 30 * b_, 102, 138 + 30 * b_);
        x.quadraticCurveTo(82, 134 + 28 * b_, 82, 134);
        x.fill();
        ovale(102, 139 + 21 * b_, 9, 6 * b_, "#ff7d8e");
      }
      x.strokeStyle = x.fillStyle = "#fff";
      x.lineWidth = 5.5;
      x.stroke(path("M82 134Q100 150 121 131"));
      x.fill(path("M103.500 143L112 140L112.500 146Q109.500 150 105 148Z"));
      x.restore();
    };

    /* la casellina di Skizzo: ci scrivi un commento prima di pubblicarlo e lui ti dice se va. Prima uno buono, poi uno cattivo, che resta uno scarabocchio */
    const legge = t => (t > 51.3 && t < 52.1) || (t > 53.4 && t < 53.95),
      SCARABOCCHIO =
        "M4 30q10-26 20 0t20 0 20 0 20 0M106 14l24 24M130 14l-24 24M152 30q9-24 18 0t18 0 18 0M226 8v22M226 42v.5M244 8v22M244 42v.5";
    const CARATTERE = getComputedStyle(D.body).fontFamily;
    const casella = (da, a, y, ira) => {
      const k = molla((t - da) * 1.3) * (1 - dol(lin(t, a - 0.2, a)));
      if (t < da || k <= 0.01) return;
      const w = 0.8 * S,
        h = 0.17 * S,
        due = t > 53.35,
        si = molla((t - 52.1) * 1.6) * (due ? 0 : 1),
        no_ = t > 54 ? molla((t - 54) * 1.6) : 0,
        bordo = no_ > 0 ? "#ff5a4d" : si > 0 ? "#2df08a" : "rgba(255,255,255,.4)";
      x.save();
      x.translate(X(0) + 0.012 * S * ira * Math.sin(t * 60), Y(y));
      x.scale(k, k);
      x.shadowColor = "rgba(0,0,0,.45)";
      x.shadowBlur = 0.06 * S * dpr;
      tondo(-w / 2, -h / 2, w, h, h / 2);
      x.fillStyle = "#101512";
      x.fill();
      x.shadowBlur = 0;
      x.lineWidth = 0.008 * S;
      x.strokeStyle = bordo;
      x.stroke();
      const sx = -w / 2 + 0.07 * S;
      let fine = sx;
      if (due) {
        const l = 0.5 * S * lin(t, 53.4, 53.95);
        x.save();
        x.beginPath();
        x.rect(sx - 0.01 * S, -h / 2, l + 0.01 * S, h);
        x.clip();
        x.translate(sx, -0.049 * S);
        x.scale((0.49 * S) / 250, (0.49 * S) / 250);
        x.strokeStyle = "#fff";
        x.lineWidth = 7;
        x.lineCap = x.lineJoin = "round";
        x.stroke(path(SCARABOCCHIO));
        x.restore();
        fine += l;
      } else {
        const frase = "Che pezzo!".slice(0, Math.round(10 * lin(t, 50.8, 51.6)));
        x.font = `700 ${0.075 * S}px ${CARATTERE}`;
        x.textAlign = "left";
        x.textBaseline = "middle";
        x.fillStyle = "#fff";
        x.fillText(frase, sx, 0.004 * S);
        fine += x.measureText(frase).width;
      }
      if (!si && !no_ && (t * 2.5) % 1 < 0.6) {
        x.fillStyle = "#2df08a";
        x.fillRect(fine + 0.012 * S, -0.045 * S, 0.008 * S, 0.09 * S);
      }
      const v = si || no_;
      if (v > 0.01) {
        x.translate(w / 2 - h / 2, 0);
        x.scale(v, v);
        x.beginPath();
        x.arc(0, 0, 0.058 * S, 0, TAU);
        x.fillStyle = bordo;
        x.fill();
        icona(no_ ? "M7 7l10 10M17 7l-10 10" : "M5 12.5l4.5 4.5L19 7.5", 0, 0, 0.075 * S, no_ ? "#fff" : "#06240f");
      }
      x.restore();
    };

    /* ---------- le scene ---------- */
    const DIS = [
      /* 0. la goccia cade e diventa il logo; poi cosa c'è dentro */
      () => {
        fondo("#0d3a24", "#060908");
        const botto = 0.85,
          e = t - botto,
          sale = dol(lin(t, 2.85, 3.3));
        cade(0, alto + 0.3, 0.02, lin(t, 0.15, botto), 0.07, VERDE);
        scoppio(e, 0, 0, 14, 1.9, 0.055, VERDE, 4);
        if (e > 0 && e < 0.4) goccia(0, 0, 0.24 * Math.sin(lin(e, 0, 0.4) * Math.PI), VERDE);
        if (e > 0 && t < 3.4) {
          const l = 0.78 * S;
          x.save();
          x.translate(W / 2, Y(0.0) - sale * alto * S * 1.3);
          x.scale(l / 443, l / 443);
          x.translate(-221.5, -54);
          LOGO.forEach((d, i) => {
            const k = molla((e - 0.02 - i * 0.07) * 1.25);
            if (k <= 0.01) return;
            const cx = [70, 203, 330, 421, 421][i];
            x.save();
            x.translate(cx, 100);
            x.scale(0.6 + 0.4 * k, k);
            x.translate(-cx, -100);
            if (i === 3) (x.translate(400, 0), x.scale(2.65, 2.65));
            if (i === 4) (x.translate(396.4, 59.1), x.scale(2.067, 2.067));
            x.fillStyle = i < 3 ? "#fff" : "#2df08a";
            x.fill(path(d), i === 4 ? "evenodd" : "nonzero");
            x.restore();
          });
          x.restore();
        }
        /* cinque copertine saltano su; una invecchia, si scioglie e ne arriva una nuova */
        const C = [
            [0, 0, 0.5, 0],
            [-0.29, 0.25, 0.33, -0.13],
            [0.3, 0.2, 0.31, 0.11],
            [-0.27, -0.33, 0.32, 0.1],
            [0.28, -0.32, 0.34, -0.09]
          ],
          cy = -0.24;
        [1, 2, 3, 4, 0].forEach((k, j) => {
          const [a, b, w, r] = C[k],
            z = molla((t - 3.35 - j * 0.11) * 1.1);
          let op = lin(z, 0, 0.2),
            y = b * 1.05 + cy + 0.012 * Math.sin(t * 1.7 + k * 2),
            qk = k,
            zz = z;
          if (k === 0 && t > 6.4) {
            const m = lin(t, 7.0, 8.0);
            op *= 1 - lin(m, 0.55, 1);
            y -= 0.5 * m * m;
            if (m > 0 && m < 1)
              for (let i = 0; i < 6; i++) {
                const g = (i - 2.5) * 0.08,
                  l = (0.15 + 1.1 * m * m) * m * (0.35 + 1.3 * sorte(i * 4 + 2)),
                  r_ = 0.034 * (0.6 + 0.7 * sorte(i + 9)) * lin(m, 0, 0.15) * (1 - lin(m, 0.6, 1));
                goccia(g, y - 0.15, r_ * 1.1, BIANCO);
                goccia(g, y - 0.16 - l * 0.5, r_ * 0.75, BIANCO);
                goccia(g, y - 0.17 - l, r_, BIANCO);
              }
            if (t > 8.0) {
              qk = 5;
              zz = molla((t - 8.0) * 1.2);
              op = 1;
              y = cy;
            } else qk = 4;
          } else if (k === 0) qk = 4;
          copertina(
            qk === 4 && k ? 0 : qk,
            a * Math.max(1, Math.min(1.5, largo)),
            y,
            w * zz,
            w * zz * 0.72,
            0.03,
            r * (2 - Math.min(1, z)),
            op,
            t
          );
          /* il grigio del tempo che passa e la barra che si svuota */
          if (k === 0 && t > 6.4 && t < 7.9) {
            const g = lin(t, 6.5, 7.2),
              l = w * 0.8 * S;
            x.globalAlpha = op;
            x.fillStyle = "rgba(255,255,255,.3)";
            tondo(X(0) - l / 2, Y(y - 0.14), l, S * 0.014, S * 0.007);
            x.fill();
            x.fillStyle = g > 0.7 ? "#ff5a4d" : "#fff";
            tondo(X(0) - l / 2, Y(y - 0.14), Math.max(S * 0.014, l * (1 - g)), S * 0.014, S * 0.007);
            x.fill();
            x.globalAlpha = 1;
          }
        });
      },
      /* 1. lui esce dal liquido */
      () => {
        fondo("#12633a", "#060b08", 0);
        raggi(0, -0.2, "rgba(45,240,138,.5)", 0.35);
        const s = t - SCENE[1],
          su = molla((s - 0.45) * 0.85),
          parla = Math.sin(t * 7) * 0.012,
          y = -alto - 0.02 + (su - 1) * 1.1;
        pozza = [-alto + 0.075 * lin(s, 0.1, 0.5), VERDE];
        scoppio(s - 0.6, 0, -alto + 0.1, 9, 2, 0.045, VERDE, 12);
        chi("lui", 0, y, 0.84, {
          o: s > 0.9 && s < 2.2 ? "felice" : t > 12.7 && t < 14.3 ? "occhiolino" : t > 14.6 ? "felice" : "",
          r: 0.035 * Math.sin(t * 1.9) + (t > 12.7 && t < 14.3 ? 0.07 : 0),
          k: parla + 0.1 * Math.exp(-(((s - 0.95) / 0.12) ** 2)),
          sx: Math.sin(t * 0.9) * 0.8
        });
      },
      /* 2. il DROP: si scorre, si droppa, cade nel Diary */
      () => {
        fondo("#0f4a2c", "#060908", -0.1);
        const s = t - SCENE[2],
          k = molla((s - 0.25) * 0.9),
          h = Math.min(1.24, alto * 1.34) * S,
          w = Math.min(h * 0.54, W * 0.7),
          cx = W / 2,
          cy = Y(-alto * 0.27) + (1 - k) * H * 0.8,
          giro = 0.05 * (1 - k) + 0.012 * Math.sin(t * 1.3);
        x.save();
        x.translate(cx, cy);
        x.rotate(giro);
        x.shadowColor = "rgba(45,240,138,.4)";
        x.shadowBlur = 0.14 * S * dpr;
        tondo(-w / 2, -h / 2, w, h, w * 0.12);
        x.fillStyle = "#0a0c0b";
        x.fill();
        x.shadowColor = "transparent";
        x.lineWidth = w * 0.014;
        x.strokeStyle = "rgba(255,255,255,.28)";
        x.stroke();
        const m = w * 0.035,
          iw = w - m * 2,
          ih = h - m * 2,
          barra = ih * 0.12;
        tondo(-iw / 2, -ih / 2, iw, ih, w * 0.09);
        x.clip();
        /* quanti video sono già passati: tre strisciate */
        const pos = dol(lin(t, 20.5, 20.95)) + dol(lin(t, 21.25, 21.65)) + dol(lin(t, 21.9, 22.3)),
          vh = ih - barra;
        for (let i = Math.floor(pos); i <= Math.ceil(pos); i++) {
          const y = -ih / 2 + (i - pos) * vh;
          x.save();
          x.beginPath();
          x.rect(-iw / 2, y, iw, vh);
          x.clip();
          quadro([3, 1, 4, 0][i % 4], -iw / 2, y, iw, vh, t);
          const g = x.createLinearGradient(0, y + vh * 0.6, 0, y + vh);
          g.addColorStop(0, "transparent");
          g.addColorStop(1, "rgba(0,0,0,.75)");
          x.fillStyle = g;
          x.fillRect(-iw / 2, y, iw, vh);
          x.fillStyle = "#fff";
          tondo(-iw / 2 + iw * 0.07, y + vh * 0.86, iw * (0.34 + 0.12 * sorte(i)), iw * 0.05, iw * 0.025);
          x.fill();
          x.fillStyle = "rgba(255,255,255,.5)";
          tondo(-iw / 2 + iw * 0.07, y + vh * 0.86 + iw * 0.085, iw * 0.24, iw * 0.035, iw * 0.018);
          x.fill();
          x.restore();
        }
        /* la barra in basso */
        x.fillStyle = "#101312";
        x.fillRect(-iw / 2, ih / 2 - barra, iw, barra);
        const by = ih / 2 - barra / 2,
          dx = iw * 0.2,
          preso = molla((t - 25.05) * 1.3);
        icona(ICONE.home, -iw * 0.3, by, barra * 0.42, "#9aa5a0");
        icona(ICONE.cerca, -iw * 0.05, by, barra * 0.42, "#9aa5a0");
        x.save();
        x.translate(dx + iw * 0.03, by);
        x.scale(1 + 0.45 * Math.sin(Math.min(1, preso) * Math.PI), 1 + 0.45 * Math.sin(Math.min(1, preso) * Math.PI));
        icona(ICONE.diary, 0, 0, barra * 0.46, t > 25.05 ? "#2df08a" : "#9aa5a0");
        x.restore();
        /* il tasto Droppa */
        const premi = Math.exp(-(((t - 24.0) / 0.1) ** 2)),
          tx = iw * 0.32,
          ty = ih / 2 - barra - iw * 0.23,
          r = iw * 0.125 * (1 - 0.18 * premi) * (1 + 0.07 * Math.max(0, Math.sin(t * 6)) * lin(t, 22.4, 22.7) * (t < 24 ? 1 : 0));
        const g = x.createRadialGradient(tx - r * 0.3, ty - r * 0.4, r * 0.1, tx, ty, r);
        g.addColorStop(0, "#b6ffd6");
        g.addColorStop(0.4, "#2df08a");
        g.addColorStop(1, "#0f8f55");
        x.fillStyle = g;
        x.beginPath();
        x.arc(tx, ty, r, 0, TAU);
        x.fill();
        x.fillStyle = "#07120c";
        if (t < 24.05) {
          sagoma(tx, ty + r * 0.16, r * 0.38);
          x.fill();
        } else {
          x.strokeStyle = "#07120c";
          x.lineWidth = r * 0.17;
          x.lineCap = x.lineJoin = "round";
          x.beginPath();
          x.moveTo(tx - r * 0.34, ty);
          x.lineTo(tx - r * 0.08, ty + r * 0.26);
          x.lineTo(tx + r * 0.38, ty - r * 0.26);
          x.stroke();
        }
        x.restore();
        /* il dito: una goccia bianca che scorre e poi tocca */
        const co = Math.cos(giro),
          si = Math.sin(giro),
          fuoriDi = (a, b) => [(cx + a * co - b * si - W / 2) / S, (H / 2 - (cy + a * si + b * co)) / S],
          dito = (a, b, op, r_) => {
            if (op <= 0) return;
            const [p, z] = fuoriDi(a, b);
            x.fillStyle = `rgba(255,255,255,${(0.78 * op).toFixed(3)})`;
            x.shadowColor = "rgba(0,0,0,.5)";
            x.shadowBlur = 10 * dpr;
            x.beginPath();
            x.arc(X(p), Y(z), r_ * S, 0, TAU);
            x.fill();
            x.shadowColor = "transparent";
          };
        for (const [a, b] of [
          [20.35, 20.95],
          [21.1, 21.65],
          [21.75, 22.3]
        ])
          if (t > a && t < b) {
            const v = lin(t, a, b);
            dito(iw * 0.02, mix(ih * 0.2, -ih * 0.22, dol(v)), Math.sin(v * Math.PI) ** 0.6, 0.036);
          }
        dito(
          tx + iw * 0.03 * (1 - lin(t, 23.4, 23.9)),
          ty + ih * 0.2 * (1 - dol(lin(t, 23.3, 23.9))),
          lin(t, 23.3, 23.5) * (1 - lin(t, 24.1, 24.3)),
          0.036 * (1 - 0.25 * premi)
        );
        /* droppato: scoppio, salto e giù nel Diary */
        const [ax, ay] = fuoriDi(tx, ty),
          [ex, ey] = fuoriDi(dx + iw * 0.03, by),
          v = lin(t, 24.05, 25.05);
        scoppio(t - 24.02, ax, ay, 9, 1.1, 0.026, VERDE, 7);
        if (v > 0 && v < 1) goccia(mix(ax, ex, v), mix(ay, ey, v) + 0.34 * Math.sin(v * Math.PI), 0.036, VERDE);
        scoppio(t - 25.05, ex, ey, 10, 1.3, 0.03, VERDE, 21);
        /* i droppati escono dal Diary e si mettono in fila */
        for (let i = 0; i < 3; i++) {
          const z = molla((t - 25.5 - i * 0.16) * 1.1);
          copertina(
            [0, 3, 1][i],
            mix(ex, (i - 1) * 0.31, Math.min(1.1, z)),
            mix(ey, -alto * 0.18 + (i === 1 ? 0.05 : 0), Math.min(1.1, z)),
            0.3 * z,
            0.3 * z,
            0.03,
            (i - 1) * 0.1,
            lin(z, 0, 0.3),
            t
          );
        }
      },
      /* 3. le carte */
      () => {
        fondo("#3b2a08", "#080705", -0.1);
        const s = t - SCENE[3],
          gira = 31.75,
          cy = -alto * 0.2;
        raggi(0, cy, "rgba(255,200,80,.6)", 0.18 + 0.5 * lin(t, gira, gira + 0.5));
        const scelta = dol(lin(t, 30.7, 31.2)),
          LAT = Math.min(0.31, largo * 0.31);
        for (const i of [0, 2, 1]) {
          const z = molla((s - 0.3 - i * 0.13) * 0.95),
            v = i - 1,
            c = i === 1;
          const y = cy + (z - 1) * 1.2 + 0.014 * Math.sin(t * 1.8 + i * 2) - (c ? 0 : scelta * scelta * 1.5),
            g = c ? Math.PI * (1 + fuori(lin(t, gira, gira + 0.95)) * 3) : Math.PI;
          carta(
            v * LAT,
            y,
            (c ? 0.4 : 0.33) * (1 + (c ? 0.42 * scelta : 0)),
            g + (c ? 0.16 * Math.sin(t * 1.4) * lin(t, gira + 1, gira + 1.6) : 0)
          );
        }
        /* la goccia che punta sulla carta */
        cade(0, alto + 0.2, cy + 0.05, lin(t, 30.1, 30.7), 0.045, VERDE);
        scoppio(t - 30.7, 0, cy + 0.05, 9, 1.3, 0.035, VERDE, 31);
        scoppio(t - gira - 0.7, 0, cy, 14, 2.4, 0.042, GIALLO, 41);
        /* i coriandoli d'oro */
        if (t > gira + 0.6) {
          const e = t - gira - 0.6;
          for (let i = 0; i < 34; i++) {
            const a = sorte(i) * TAU,
              q_ = 1 - Math.exp(-2.6 * e),
              r = 0.25 + 0.75 * sorte(i * 3 + 1),
              px = Math.cos(a) * r * q_,
              py = cy + Math.sin(a) * r * q_ + 0.2 * q_ - 0.16 * e * e * (0.6 + sorte(i * 9));
            x.globalAlpha = Math.max(0, 1 - e / 3);
            x.fillStyle = ["#ffd977", "#fff3c4", "#e9b43a"][i % 3];
            x.save();
            x.translate(X(px), Y(py));
            x.rotate(e * 5 + i);
            x.scale(1, Math.cos(e * 7 + i));
            x.fillRect(-0.012 * S, -0.007 * S, 0.024 * S, 0.014 * S);
            x.restore();
          }
          x.globalAlpha = 1;
        }
      },
      /* 4. lei: lui le fa posto e resta lì accanto a guardarla. Si vogliono bene: mai farli litigare o maltrattare */
      () => {
        fondo("#7a4e05", "#0b0803", 0);
        raggi(0.06, -0.2, "rgba(255,200,60,.55)", 0.4);
        const s = t - SCENE[4],
          su = molla((s - 0.6) * 0.95),
          posto = dol(lin(s, 0.6, 1.15)),
          cuore = Math.exp(-(((s - 1.35) / 0.22) ** 2)),
          casa = t > 42.4;
        pozza = [-alto + 0.075 * lin(s, 0.1, 0.5), GIALLO];
        chi(
          "lui",
          mix(0, -Math.min(0.31, largo * 0.31), posto) + 0.03 * cuore,
          -alto - 0.03 + (molla((s - 0.1) * 1.3) - 1) * 0.9 + 0.015 * Math.abs(Math.sin(t * 2.2)),
          0.56,
          {
            o: "felice",
            r: 0.05 * posto + 0.06 * cuore + 0.02 * Math.sin(t * 2),
            sx: posto
          }
        );
        chi("lei", mix(1, 0.11, su) - 0.02 * cuore, -alto - 0.02 + 0.03 * Math.abs(Math.sin(t * 4.4)) * (casa ? 1 : 0), 0.8, {
          o: casa || cuore > 0.3 ? "felice" : t > 38.6 && t < 39.6 ? "occhiolino" : "",
          r: (1 - su) * 0.3 - 0.07 * cuore + 0.04 * Math.sin(t * 2.4),
          k: 0.018 * Math.sin(t * 8),
          sx: s < 1.7 ? -1 : t > 40.6 && t < 42.2 ? Math.sin(t * 4.5) : Math.sin(t * 1.6) * 0.7
        });
        scoppio(s - 1.3, -0.1, -0.12, 7, 0.8, 0.026, GIALLO, 51);
      },
      /* 5. una goccia di lui e una di lei si incontrano, e nasce Skizzo: piccolo, tenero, birbante. Mai spaventoso (Luca, 31 dic: "deve essere qualcosa di carino"). Col pennello ti mette a posto */
      () => {
        const nasce = 46.7,
          e = t - nasce,
          s = t - SCENE[5];
        fondo("#2c5a35", "#0a0d08", -0.2);
        /* verde dalla parte di lui, oro dalla parte di lei */
        for (const [v, c] of [
          [-1, "rgba(45,240,138,.34)"],
          [1, "rgba(255,194,51,.36)"]
        ]) {
          const gx = X(v * largo * 0.5),
            g = x.createRadialGradient(gx, Y(-alto * 0.5), 0, gx, Y(-alto * 0.5), S * 0.95);
          g.addColorStop(0, c);
          g.addColorStop(1, "transparent");
          x.fillStyle = g;
          x.fillRect(0, 0, W, H);
        }
        if (e > 0) raggi(0, -alto + 0.4, "rgba(255,255,240,.5)", 0.3 * lin(e, 0, 0.5));
        pozza = [-alto + 0.05 * lin(s, 0.1, 0.5), BIANCO];
        /* i genitori: si fanno da parte per fargli posto, poi lo guardano */
        const largoLoro = Math.min(0.27, largo * 0.27),
          parla = t > 57.2 && t < 58.7,
          dice = parla || (t > 50.3 && t < 51.3) || (t > 55.4 && t < 56.5),
          ira = dol(lin(t, 53.95, 54.15)) * (1 - dol(lin(t, 55.2, 55.45)));
        for (const [nome, v] of [
          ["lui", -1],
          ["lei", 1]
        ]) {
          const m = molla((s - 0.35 - (v > 0 ? 0.1 : 0)) * 1.1);
          chi(nome, v * (largoLoro + (1 - m) * 0.9), -alto - 0.02 + 0.02 * Math.abs(Math.sin(t * 3 + v)), 0.66, {
            o: parla ? (v < 0 ? "" : "occhiolino") : t > 45.5 ? "felice" : "",
            r: v * (0.04 + (1 - m) * 0.3) + 0.025 * Math.sin(t * 2 + v),
            k: 0.08 * Math.exp(-(((t - 45.55) / 0.1) ** 2)),
            sx: -v * 0.9,
            sy: 0.5
          });
        }
        /* le due gocce saltano, si girano intorno e diventano una */
        const vola = lin(t, 45.55, 46.35);
        if (vola > 0 && e < 0) {
          const su_ = fuori(vola),
            gira = lin(t, 45.9, 46.4),
            giu_ = lin(t, 46.4, nasce) ** 2,
            d = mix(largoLoro, 0.16, su_) * (1 - dol(lin(t, 46.1, 46.42))),
            a = Math.PI * 1.6 * dol(gira),
            cy = mix(mix(-alto + 0.45, 0.05, su_), -alto + 0.05, giu_);
          goccia(-d * Math.cos(a), cy + d * Math.sin(a), 0.05, VERDE);
          goccia(d * Math.cos(a), cy - d * Math.sin(a), 0.05, GIALLO);
        }
        scoppio(e, 0, -alto + 0.1, 8, 1.5, 0.036, VERDE, 61);
        scoppio(e, 0, -alto + 0.1, 8, 1.5, 0.036, GIALLO, 67);
        if (e > 0) {
          /* sbuca, si guarda intorno, saltella */
          const su_ = molla(e * 1.05),
            hop = Math.abs(Math.sin(e * 5)) * (t < 48.5 ? 1 : 0.25) * lin(e, 0.5, 0.8),
            avanti = dol(lin(t, 50.15, 50.45));
          skizzo(-0.03, -alto - 0.03 + (su_ - 1) * 0.55 + 0.045 * hop, 0.56 + 0.12 * avanti, {
            r: 0.05 * Math.sin(t * 2.6) * (1 - ira) + 0.035 * ira * Math.sin(t * 46),
            k: 0.05 * Math.exp(-((Math.sin(e * 5) / 0.25) ** 2)) * lin(e, 0.5, 0.8) * (t < 48.5 ? 1 : 0.3),
            b: dice ? 0.5 + 0.5 * Math.sin(t * 17) : 0,
            a: ira,
            o: (t > 52.15 && t < 53.2) || (t > 56.3 && t < 57.1) ? "felice" : "",
            sx: t < 48.5 ? Math.sin(t * 3.4) : t < 50.1 ? (t < 49.5 ? -0.9 : 0.9) : legge(t) ? Math.sin(t * 7) : 0,
            sy: (t > 48.5 && t < 50.1) || legge(t) ? -0.9 : 0
          });
        }
        casella(50.45, 57.05, -alto + 1, ira);
        /* ti mette a posto lui: una bella pennellata verde sullo schermo, e il mare arriva da lì */
        const tiro = lin(t, 58.15, 58.95);
        if (tiro > 0) {
          const N_ = 17;
          for (let i = 0; i < N_; i++) {
            const p = i / (N_ - 1),
              z = lin(tiro * 1.25 - p, 0, 0.2);
            if (z <= 0) break;
            goccia(
              Math.min(0.42, largo * 0.42) * Math.cos(p * Math.PI * 3) * (0.55 + 0.45 * p),
              mix(-alto + 0.42, 0.3, p),
              0.1 * fuori(z) * (0.75 + 0.5 * sorte(i + 3)),
              VERDE
            );
          }
        }
      },
      /* 6. tutti e tre */
      () => {
        fondo("#12633a", "#060b08", -0.2);
        raggi(0, -0.3, "rgba(45,240,138,.5)", 0.35);
        const s = t - SCENE[6],
          giu = -alto + 0.16,
          y = i => giu + (molla((s - 0.35 - i * 0.16) * 0.95) - 1) * 1.2 + 0.035 * Math.abs(Math.sin(t * 3.4 + i * 1.05)),
          l = Math.min(0.29, largo * 0.29);
        pozza = [-alto + 0.27 * dol(lin(s, 0.1, 0.8)), VERDE];
        chi("lui", -l, y(0), 0.56, { o: t > 63.4 ? "felice" : "", r: -0.05 + 0.03 * Math.sin(t * 1.9), sx: 0.7 });
        chi("lei", l, y(1), 0.56, { o: t > 63.4 ? "felice" : "", r: 0.05 + 0.04 * Math.sin(t * 2.6), sx: -0.7 });
        skizzo(-0.03, Math.min(giu + 0.05, y(2)) + 0.03 + 0.02 * Math.abs(Math.sin(t * 6)), 0.47, {
          r: 0.05 * Math.sin(t * 5),
          o: t > 63.4 && t < 65 ? "felice" : "",
          sx: Math.sin(t * 2.2)
        });
        for (const i of [0, 1, 2]) scoppio(s - 0.5 - i * 0.16, (i - 1) * l, giu, 6, 1.4, 0.034, [VERDE, BIANCO, GIALLO][i], 71 + i);
      }
    ];
    const COLORI = [, VERDE, VERDE, GIALLO, GIALLO, BIANCO, VERDE];

    const scenaDi = s => {
      let i = SCENE.length - 1;
      while (i && s < SCENE[i]) i--;
      return i;
    };
    const liquido2d = () => {
      /* senza scheda grafica: la stessa cosa, piatta */
      const C = ["#25d97c", "#ffc233", "#eef0ef"];
      if (mare[1] > mare[0]) {
        x.fillStyle = C[mare[3]];
        x.fillRect(0, Y(mare[1]), W, (mare[1] - mare[0]) * S);
      }
      if (pozza[0] > -8) {
        x.fillStyle = C[pozza[1]];
        x.fillRect(0, Y(pozza[0]), W, H);
      }
      for (const [a, b, r, c] of G) {
        x.fillStyle = C[c];
        x.beginPath();
        x.arc(X(a), Y(b), r * S, 0, TAU);
        x.fill();
      }
    };
    /* tutto quello che si vede al tempo ts */
    const buf = new Float32Array(96);
    const disegna = ts => {
      t = ts;
      const i = scenaDi(t);
      G = [];
      mare = [0, 0, 0, 0];
      pozza = [-9, 0];
      x.setTransform(dpr, 0, 0, dpr, 0, 0);
      DIS[i]();
      for (let k = 1; k < SCENE.length; k++) if (COLORI[k] != null && !calmo) allaga(t - SCENE[k], COLORI[k]);
      if (gl) {
        gl.uniform2f(u.R, gl.canvas.width, gl.canvas.height);
        gl.uniform1f(u.S, (S * gl.canvas.width) / W);
        gl.uniform1f(u.T, t);
        buf.fill(0);
        G.forEach((g, k) => buf.set(g, k * 4));
        gl.uniform4fv(u.B, buf);
        gl.uniform1i(u.N, G.length);
        gl.uniform4fv(u.F, mare);
        gl.uniform2fv(u.L, pozza);
        if (G.length || mare[1] > mare[0] || pozza[0] > -8) gl.drawArrays(gl.TRIANGLES, 0, 3);
        else gl.clear(gl.COLOR_BUFFER_BIT);
      } else liquido2d();
      for (const f of F) {
        const su = t >= f.a && t < f.b;
        if (su !== f.su) f.p.style.visibility = (f.su = su) ? "visible" : "hidden";
        if (!su) continue;
        const via_ = lin(t, f.b - 0.2, f.b),
          urlo = f.k === "x";
        f.w.forEach((w, j) => {
          const e = t - f.a - j * 0.06,
            z = calmo ? 1 : urlo ? 1 + 1.6 * (1 - lin(e, 0, 0.12)) ** 2 : 0.55 + 0.45 * molla(e * 1.7);
          w.style.opacity = calmo ? 1 : (lin(e, 0, 0.1) * (1 - via_)).toFixed(3);
          w.style.transform = calmo
            ? ""
            : `translateY(${((1 - molla(e * 1.5)) * 0.55 * (urlo ? 0 : 1) + via_ * via_ * 0.5).toFixed(3)}em) scale(${z.toFixed(3)}) rotate(${urlo ? (-5 + 2.2 * Math.sin(t * 40) * Math.exp(-e * 2)).toFixed(2) : 0}deg)`;
        });
      }
      barre.forEach((b, k) => b.style.setProperty("--p", lin(t, SCENE[k], SCENE[k + 1] || DURA).toFixed(3)));
      const k = F.findIndex(f => f.su);
      if (k >= 0 && k !== detta) voce.textContent = F[(detta = k)].testo;
      const pronto = t > 64.3;
      if ((bottone.style.visibility === "visible") !== pronto) bottone.style.visibility = pronto ? "visible" : "hidden";
      if (pronto && !calmo) bottone.style.transform = `translateY(${((1 - molla((t - 64.3) * 1.4)) * 90).toFixed(1)}px)`;
    };

    /* ---------- misure ---------- */
    const misure = () => {
      W = innerWidth;
      H = innerHeight;
      S = Math.min(W, H * 0.56);
      alto = H / S / 2;
      largo = W / S;
      dpr = Math.min(2, devicePixelRatio || 1);
      tela.width = Math.round(W * dpr);
      tela.height = Math.round(H * dpr);
      o.style.setProperty("--s", S + "px");
      if (gl) {
        gl.canvas.width = Math.round(W * nit);
        gl.canvas.height = Math.round(H * nit);
        gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
      }
      /* le frasi stanno centrate alla loro altezza, mai sopra alla barra in cima */
      for (const f of F) {
        f.p.style.fontSize = "";
        const z = Math.min(1, (W * 0.9) / Math.max(...f.r.map(e => e.offsetWidth)));
        if (z < 1) f.p.style.fontSize = parseFloat(getComputedStyle(f.p).fontSize) * z + "px";
        const h = f.p.offsetHeight;
        f.p.style.top = Math.max(66, H / 2 - f.y * alto * S - h / 2) + "px";
      }
      disegna(t);
    };
    const avviaGL = () => {
      const c = q(".pv-g");
      try {
        const g = c.getContext("webgl2", { alpha: true, antialias: false, powerPreference: "high-performance" });
        if (!g) throw "senza webgl2";
        const pr = g.createProgram();
        for (const [k, s] of [
          [g.VERTEX_SHADER, "#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0,1);}"],
          [g.FRAGMENT_SHADER, FS]
        ]) {
          const z = g.createShader(k);
          g.shaderSource(z, s);
          g.compileShader(z);
          g.attachShader(pr, z);
        }
        g.linkProgram(pr);
        if (!g.getProgramParameter(pr, g.LINK_STATUS))
          throw [...g.getAttachedShaders(pr)].map(z => g.getShaderInfoLog(z)).join() + g.getProgramInfoLog(pr);
        g.useProgram(pr);
        g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
        g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
        g.enableVertexAttribArray(g.getAttribLocation(pr, "a"));
        g.vertexAttribPointer(g.getAttribLocation(pr, "a"), 2, g.FLOAT, false, 0, 0);
        g.clearColor(0, 0, 0, 0);
        u = Object.fromEntries([..."RSTBNFL"].map(k => [k, g.getUniformLocation(pr, k)]));
        nit = Math.min(1.5, devicePixelRatio || 1);
        c.addEventListener("webglcontextlost", () => ((gl = null), c.remove()));
        gl = g;
      } catch (e) {
        console.warn("presenta", e);
        c.remove();
      }
    };

    /* ---------- il tempo ---------- */
    /* "riduci movimento": un quadro fermo per frase */
    const QUADRI = FRASI.map(([a, b]) => Math.min(DURA, (a + Math.min(b, DURA)) / 2));
    let passo = 0,
      attesa = 0;
    const quadroFermo = k => {
      clearTimeout(attesa);
      passo = Math.max(0, Math.min(QUADRI.length - 1, k));
      disegna(QUADRI[passo]);
      if (passo < QUADRI.length - 1) attesa = setTimeout(() => quadroFermo(passo + 1), 3600);
    };
    const giro = ora => {
      if (!via) return;
      n = requestAnimationFrame(giro);
      const dt = ultimo ? ora - ultimo : 16;
      ultimo = ora;
      if (fermo || D.hidden) return;
      /* se il telefono fatica scende la nitidezza del liquido, poi quella del resto */
      if (dt > 30 && dt < 400 && ++lenti > 6) {
        lenti = 0;
        if (gl && nit > 0.7) {
          nit *= 0.75;
          misure();
        }
      }
      /* alla fine i tre continuano a ballare finché non si tocca */
      disegna(t + Math.min(dt, 60) / 1000);
      finito = t > DURA;
    };
    const vai = v => {
      if (calmo) return quadroFermo(passo + v);
      const i = scenaDi(t) + (v < 0 && t - SCENE[scenaDi(t)] > 1.5 ? 0 : v);
      if (i >= SCENE.length) return;
      ultimo = 0;
      disegna(SCENE[Math.max(0, i)] + (i > 0 ? 0.03 : 0));
    };
    const chiudi = () => {
      if (!via) return;
      via = null;
      cancelAnimationFrame(n);
      clearTimeout(attesa);
      removeEventListener("resize", misure);
      removeEventListener("keydown", tasti, true);
      D.documentElement.classList.remove("pv-su");
      dopo && dopo();
      o.classList.add("va");
      setTimeout(
        () => {
          const e = gl && gl.getExtension("WEBGL_lose_context");
          e && e.loseContext();
          o.remove();
        },
        calmo ? 0 : 320
      );
      !dopo && prima && prima.isConnected && prima.focus({ preventScroll: true });
    };
    const tasti = e => {
      if (e.key === "Escape") (e.stopPropagation(), chiudi());
      else if (e.key === "ArrowRight") vai(1);
      else if (e.key === "ArrowLeft") vai(-1);
      else if (e.key === "Tab") {
        e.preventDefault();
        const B = [q(".pv-s"), ...(bottone.style.visibility === "visible" ? [bottone.firstChild] : [])];
        B[(B.indexOf(D.activeElement) + 1) % B.length].focus();
      }
    };
    let giuA = 0;
    o.addEventListener("pointerdown", e => {
      if (e.target.closest("button")) return;
      giuA = performance.now();
      fermo = true;
    });
    const su = e => {
      if (!giuA) return;
      const breve = performance.now() - giuA < 260;
      giuA = 0;
      fermo = false;
      ultimo = 0;
      if (breve && e.type === "pointerup") vai(e.clientX < innerWidth * 0.3 ? -1 : 1);
    };
    o.addEventListener("pointerup", su);
    o.addEventListener("pointercancel", su);
    o.addEventListener("contextmenu", e => e.preventDefault());
    q(".pv-s").addEventListener("click", chiudi);
    bottone.firstChild.addEventListener("click", chiudi);
    addEventListener("resize", misure);
    addEventListener("keydown", tasti, true);

    via = chiudi;
    D.body.append(o);
    D.documentElement.classList.add("pv-su");
    avviaGL();
    misure();
    o.focus({ preventScroll: true });
    const carica = Object.entries(IMG).map(
      ([k, s]) =>
        new Promise(ok => {
          const i = new Image();
          i.onload = () => ((A[k] = i), ok());
          i.onerror = ok;
          i.src = s;
        })
    );
    const pronte = Promise.all([D.fonts && D.fonts.ready, ...carica]);
    window.DRPPV.quadro = s => disegna(s); /* per le prove e per il filmato */
    window.DRPPV.pronta = pronte;
    /* con la rete lenta si parte lo stesso: i personaggi arrivano al secondo 10 */
    Promise.race([pronte, new Promise(f => setTimeout(f, 1500))]).then(() => {
      if (!via) return;
      misure();
      if (window.DRPPV.film) return;
      calmo ? quadroFermo(0) : (n = requestAnimationFrame(giro));
    });
    pronte.then(() => via && calmo && disegna(t));
  };
  window.DRPPV.via = () => via && via();
})();
