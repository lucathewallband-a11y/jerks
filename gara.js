/* LA FORZA DI CHI STA IN GOLD TOP (Luca, 1 gen 2027: "quelli che hanno vinto più partite sui due giochi... più quelli che hanno collezionato più carte... uno skill gap... sono quelli più forti che stanno in classifica").
   Ogni partita prende un voto da 0 a 100. Ogni gioco ha un livello, che parte da 0 e a ogni partita si sposta verso il voto preso: un decimo in Drop the silence, un ventesimo in Skate Drop. Chi gioca tanto e male resta giù, chi perde scende.
   Forza = metà Drop the silence, un quarto Skate Drop, un quarto le carte (le prime valgono più delle ultime). Da 0 a 100.
   Online sta in "forza/{utente}" = {s, k livelli in centesimi, sn, kn partite, v vinte, c carte vinte ai giochi ["artista|materiale"], f = 2s + k, per l'ordine, ts, tk ultima partita}. Le regole lasciano salire di una partita alla volta: gli stessi numeri sono in firestore.rules.
   Qui i voti, i conti e la fila delle partite da mandare ("jerks-fz"). Chi la manda e chi disegna: account.js e zapOro.top in app.js */
(() => {
  "use strict";
  const PASSO = { s: 10, k: 20 },
    ATTESA = { s: 61e3, k: 26e3 }, // tra una partita mandata e l'altra, un secondo più delle regole
    FILA = "jerks-fz",
    lim = (x, a, b) => Math.max(a, Math.min(b, x)),
    /* quante volte ha ricominciato una battaglia: ogni volta costa 5 */
    rifatte = B => B.reduce((t, r) => t + (+String(r).split(",")[8] || 0), 0);
  /* Salita. La riga è quella del registro: chi;esito;piano;mazzo;gadget;battaglie;voto. Vinta 85-100 con la vita rimasta; persa contro il Silenzio 22, 30 o 50; persa prima, 2 a piano */
  const salita = riga => {
    const [, e, f, , , b = "", o] = String(riga).split(";"),
      B = b.split("/"),
      vita = +B[B.length - 1].split(",")[4] || 0,
      q = e === "v" ? 85 + 15 * lim(vita / 60, 0, 1) : +f > 10 ? { 6: 30, 8: 50 }[+o] || 22 : 2 * (+f || 0);
    return Math.round(lim(q - 5 * rifatte(B), 0, 100));
  };
  /* Stagione. Le date avanti sono più dure e valgono di più; quelle già perse hanno i nemici più deboli e valgono meno */
  const data = (g, vinta, k, B) => Math.round(lim((vinta ? 60 + 4 * g - 2 * Math.min(5, k || 0) : 3 * (g - 1)) - 5 * rifatte(B || []), 0, 100));
  /* Skate Drop: appena piena 40, tutte le gocce 100 */
  const pista = (prese, serve, tutte, vinta) => Math.round(lim(vinta ? 40 + (60 * (prese - serve)) / Math.max(1, tutte - serve) : (20 * prese) / serve, 0, 100));
  /* coi livelli (s.liv, dieci per città; senza, vale il voto di sopra): conta fin dove si arriva. Il primo vale 12, il quinto 46, il decimo 71. Pavia (s.p.luogo) è molto più dura: il suo primo vale 17, il decimo 92. Le gocce in più aggiungono fino a 8.
     Chi perde prende da metà al tutto del livello prima: riprovare quello che non riesce non butta giù. DURE = a quale livello delle altre città somiglia ognuno dei suoi, contando quante volte si vince */
  const DURE = { pavia: [1.5, 3, 5, 6, 7, 8.5, 10.5, 13, 16, 20], milano: [2, 3.5, 5.5, 7, 8, 9.5, 11.5, 14, 17, 22] },
    scala = (l, c) => (l < 1 ? 0 : 100 * (1 - Math.exp(-0.125 * (DURE[c] ? DURE[c][Math.min(l, 10) - 1] : l)))),
    livello = (l, prese, serve, tutte, vinta, c) => Math.round(lim(vinta ? scala(l, c) + 8 * lim((prese - serve) / Math.max(1, tutte - serve), 0, 1) : scala(l - 1, c) * (0.5 + 0.5 * lim(prese / serve, 0, 1)), 0, 100));
  const fila = () => {
      try {
        return JSON.parse(localStorage.getItem(FILA)) || [];
      } catch (_) {
        return [];
      }
    },
    scrivi = L => {
      try {
        L.length ? localStorage.setItem(FILA, JSON.stringify(L.slice(-60))) : localStorage.removeItem(FILA);
      } catch (_) {}
    },
    /* [gioco, voto, vinta, 1 = sta anche nel registro della Salita] */
    metti = (t, q, v, r) => {
      scrivi([...fila(), [t, q, v ? 1 : 0, r ? 1 : 0]]);
      dispatchEvent(new Event("drpgara"));
    };
  const nuova = () => ({ s: 0, k: 0, sn: 0, kn: 0, v: 0, c: [], f: 0 }),
    dopo = (r, [t, q, v], C) => {
      const o = { ...nuova(), ...r };
      /* in Skate Drop vincere non abbassa mai: chi comincia una città nuova riparte dal livello 1 */
      if (t !== "k" || !v || q * 100 > o[t]) o[t] = Math.round(o[t] + (q * 100 - o[t]) / PASSO[t]);
      o[t + "n"]++;
      o.v += v ? 1 : 0;
      o.c = [...new Set([...o.c, ...(C || [])])].slice(0, Math.min(400, o.sn + o.kn));
      o.f = 2 * o.s + o.k;
      return o;
    },
    carte = n => (100 * n) / (n + 15),
    forza = (r, n) => ((r && r.f) || 0) / 400 + carte(n) / 4;
  const API = {
    salita,
    data,
    pista,
    livello,
    dopo,
    carte,
    forza,
    nuova,
    ATTESA,
    fila,
    metti,
    /* mandata la prima della fila con quel voto */ via: x => {
      const L = fila(),
        i = L.findIndex(y => y.join() === x.join());
      i >= 0 && L.splice(i, 1);
      scrivi(L);
    },
    /* la prima volta entrano anche le partite già fatte, dal registro della Salita. Quelle in fila che stanno anche lì non si contano due volte */
    prima: di => scrivi([...(di || []).map(x => ["s", salita(x[1]), String(x[1]).split(";")[1] === "v" ? 1 : 0, 1]), ...fila().filter(x => !x[3])]),
    /* da gioco.js, a partita finita o lasciata */
    silenzio: (p, esito, riga) => {
      if (p.gara || !(p.di || []).length) return;
      p.gara = 1;
      p.st ? metti("s", data(p.st.g, esito === "v", p.st.k, p.di), esito === "v") : metti("s", salita(riga), esito === "v", 1);
    },
    /* da skate.js. Chi molla a metà ha perso; chi esce subito non ha giocato */
    skate: s => {
      if (s.gara || (!s.fine && s.t < 4)) return;
      s.gara = 1;
      const v = s.fine === "vinta",
        D = [s.prese, s.p.serve, s.p.gocce.length, v];
      metti("k", s.liv >= 1 ? livello(s.liv, ...D, s.p.luogo) : pista(...D), v);
    }
  };
  if (typeof module !== "undefined") module.exports = API;
  else window.DRPGARA = API;
})();
