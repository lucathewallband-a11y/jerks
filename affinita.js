// Quanto si somigliano i gusti di due persone, da 0 a 100.
//
// Conta solo quello che ognuno ha scelto e mostra già nel suo Diary: artisti preferiti, i loro generi, i pezzi droppati
// questa settimana. Mai i video guardati. Solo calcoli: niente pagina e niente rete.
//
// Prove: node --test prove/affinita.test.js
(() => {
  // Tutti i numeri da regolare stanno qui.
  const PESI = {
    artisti: 0.75,
    generi: 0.1, // poco: il rap piace a mezza DRP, da solo non vuol dire somigliarsi
    drop: 0.15, // vale solo se tutti e due hanno droppato, se no si spartisce fra gli altri due
    minimo: { artisti: 5, drop: 3 } // con meno scelte a testa non si arriva al massimo: un artista in comune su uno non è il 100%
  };
  const PAROLE = [
    [75, "Vi capite al volo"],
    [45, "Parecchio in comune"],
    [20, "Qualcosa in comune"],
    [0, "Gusti diversi"]
  ];

  const comuni = (a, b) => {
    const B = new Set(b);
    return [...new Set(a)].filter(x => B.has(x));
  };
  const quota = (a, b, minimo) => comuni(a, b).length / Math.max(minimo, Math.min(new Set(a).size, new Set(b).size));

  /** Quanto si somigliano due elenchi di generi, da 0 a 1 (coseno): contano le proporzioni, non quanti sono. */
  const generi = (a, b) => {
    const conta = L => L.reduce((m, g) => m.set(g, (m.get(g) || 0) + 1), new Map()),
      A = conta(a),
      B = conta(b),
      lungo = m => Math.sqrt([...m.values()].reduce((s, n) => s + n * n, 0));
    if (!A.size || !B.size) return 0;
    return [...A].reduce((s, [g, n]) => s + n * (B.get(g) || 0), 0) / (lungo(A) * lungo(B));
  };

  /**
   * @param {{artisti: string[], drop: string[]}} io
   * @param {{artisti: string[], drop: string[]}} tu
   * @param {(artista: string) => string} genereDi genere di un artista, "" se non si sa
   */
  const confronta = (io, tu, genereDi) => {
    const G = L => L.map(genereDi).filter(Boolean),
      conDrop = io.drop.length > 0 && tu.drop.length > 0,
      punti =
        PESI.artisti * quota(io.artisti, tu.artisti, PESI.minimo.artisti) +
        PESI.generi * generi(G(io.artisti), G(tu.artisti)) +
        (conDrop ? PESI.drop * quota(io.drop, tu.drop, PESI.minimo.drop) : 0),
      tot = PESI.artisti + PESI.generi + (conDrop ? PESI.drop : 0),
      perc = Math.round((punti / tot) * 100),
      miei = new Set(io.artisti);
    return {
      perc,
      parole: PAROLE.find(p => perc >= p[0])[1],
      artisti: comuni(io.artisti, tu.artisti),
      drop: comuni(io.drop, tu.drop),
      nuovi: [...new Set(tu.artisti)].filter(a => !miei.has(a))
    };
  };

  const AFFINITA = { PESI, confronta, generi };
  if (typeof module !== "undefined") module.exports = AFFINITA;
  else window.AFFINITA = AFFINITA;
})();
