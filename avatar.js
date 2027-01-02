/* LO SKATER COME FACCIA DEL PROFILO (Luca, 2 gen 2027: "puoi scegliere uno dei 4 personaggi di metterti nell'avatar e può darti un aiuto", "ognuno ha il suo tasto drop", "una skill in più quando utilizzi i drop").
   Quelli di Skate Drop si scelgono da "Cambia faccia". Chi ne ha uno trova nel SUO DROP un tasto in più, con la sua mossa: decide solo quale video viene dopo. Carte, drop, classifiche e gusti imparati non passano di qui.
   Nel profilo si salva come un artista, per nome: "fig:~napoli" (account.js). Le facce le fa /mnt/project-files/jerks/avatar/volti.js coi disegni del gioco.
   scegli() è solo calcoli: node --test prove/avatar.test.js */
(radice => {
  /* z = il suo DROP (pkMode in app.js), h e drop = dove sta e come si chiama, k = colore */
  const CHI = {
    napoli: { n: "Riky", z: "Indietano", h: "#indietano", drop: "DROP LAVA", k: "#2aa9f5", mossa: "Spacca", fa: "via quell'artista, avanti un altro" },
    modena: { n: "Gaia", z: "Pop-Punk", h: "#punk", drop: "DROP PUNK", k: "#ff4f9a", mossa: "Doppio salto", fa: "dritti al più nuovo che non hai visto" },
    roma: { n: "Gab", z: "Mundi", h: "#mundi", drop: "DROP MUNDI", k: "#ffb01f", mossa: "Plana", fa: "resti sullo stesso artista" },
    bologna: { n: "Emilio", z: "Bolo", h: "#bolo", drop: "BOLO DROP", k: "#9a6cff", mossa: "Tunnel", fa: "sbuchi da uno che non conosci" },
    genova: { n: "Max", z: "Liguria", h: "#liguria", drop: "DROP LIGURIA", k: "#ff7a2e", mossa: "Combo", fa: "dritti a un pezzo fatto insieme" }
  };
  /* chi = lo skater, fila = i posti che possono uscire, già in ordine di gusto; larga = tutti i pezzi di quel DROP, anche audio e live; passati = quelli usciti, l'ultimo è quello di adesso. nomi(i), uscita(i), visto(i) leggono il video; noti = gli artisti già incontrati; insieme(i) = è un pezzo con più di un artista, ospiti del titolo compresi.
     Torna {i: il prossimo, via: gli artisti da togliere}, o null se non c'è niente di buono */
  const scegli = (chi, { fila, larga = [], passati, nomi, uscita, visto, noti, insieme = i => nomi(i).length > 1 }) => {
    const ora = passati[passati.length - 1],
      miei = ora === undefined ? [] : nomi(ora),
      suo = i => nomi(i).some(a => miei.includes(a)),
      L = fila.filter(i => i !== ora),
      esce = i => (i === undefined ? null : { i });
    if (chi === "napoli") {
      const R = L.filter(i => !nomi(i).includes(miei[0]));
      return miei[0] && R.length > 3 ? { i: R[0], via: [miei[0]] } : null;
    }
    if (chi === "modena") return esce(L.filter(i => !visto(i) && !passati.includes(i)).sort((a, b) => (uscita(a) < uscita(b) ? 1 : uscita(a) > uscita(b) ? -1 : 0))[0]);
    if (chi === "roma") return esce([...L, ...larga].filter(i => suo(i) && !passati.includes(i)).sort((a, b) => visto(a) - visto(b))[0]);
    if (chi === "bologna") return esce(L.find(i => !suo(i) && !visto(i) && !nomi(i).some(a => noti.has(a))));
    /* prima un feat di chi si sta ascoltando, poi uno qualunque; mai già uscito, e i non visti davanti */
    if (chi === "genova") return esce(L.filter(i => insieme(i) && !passati.includes(i)).sort((a, b) => suo(b) - suo(a) || visto(a) - visto(b))[0]);
    return null;
  };
  if (typeof module === "object" && module.exports) return void (module.exports = { CHI, scegli });

  const QUI = "jerks-av",
    foto = c => `skate/avatar-${c}.webp?v=1`,
    mio = () => {
      try {
        const c = localStorage.getItem(QUI);
        return CHI[c] ? c : "";
      } catch (_) {
        return "";
      }
    };
  let b = null,
    t = 0;
  const scrivi = (x, no) => {
      b.querySelector("b").textContent = x;
      b.classList.toggle("no", !!no);
    },
    /* il tasto c'è solo nel suo DROP. tema = quello aperto adesso */
    mostra = tema => {
      const c = mio(),
        si = !!c && CHI[c].z === tema;
      if (!b) {
        if (!si) return;
        b = document.createElement("button");
        b.type = "button";
        b.id = "zsk";
        b.className = "zbtn";
        b.innerHTML = '<img alt="" width="54" height="54" draggable="false"><b></b>';
        b.addEventListener("click", usa);
        document.getElementById("zfav").before(b);
      }
      b.hidden = !si;
      if (!si || b.dataset.c === c) return;
      b.dataset.c = c;
      b.querySelector("img").src = foto(c);
      b.style.setProperty("--k", CHI[c].k);
      b.setAttribute("aria-label", `${CHI[c].n}, ${CHI[c].mossa}: ${CHI[c].fa}`);
      clearTimeout(t);
      scrivi(CHI[c].mossa);
    },
    usa = () => {
      const c = mio(),
        x = c && radice.zapCalma.mossa(o => scegli(c, o));
      clearTimeout(t);
      b.classList.remove("va", "no");
      void b.offsetWidth;
      navigator.vibrate && navigator.vibrate(x ? 12 : [8, 50, 8]);
      if (x) return scrivi(CHI[c].mossa), b.classList.add("va");
      scrivi("Finiti", 1);
      t = setTimeout(() => scrivi(CHI[c].mossa), 1600);
    };
  radice.DRPAV = {
    CHI,
    mostra,
    /* per face() e per l'elenco: il nome nel profilo è "~napoli" */
    volto: a => (CHI[a.slice(1)] ? `<img src="${foto(a.slice(1))}" alt="${CHI[a.slice(1)].n}" width="256" height="256">` : ""),
    scelte: on =>
      `<div class="avsk">${Object.entries(CHI)
        .map(
          ([c, o]) =>
            `<button type="button" data-face="~${c}" class="${on === "~" + c ? "own" : ""}" aria-pressed="${on === "~" + c}" style="--k:${o.k}"><img src="${foto(c)}" alt="" width="64" height="64"><span><b>${o.n}</b><i>${o.drop}</i><small><strong>${o.mossa}</strong>: ${o.fa}</small></span></button>`
        )
        .join("")}</div>`,
    /* l'account dice chi è: il telefono se lo ricorda, così il tasto c'è anche prima che l'account risponda */
    sono: a => {
      const c = a && a[0] === "~" && CHI[a.slice(1)] ? a.slice(1) : "";
      try {
        c ? localStorage.setItem(QUI, c) : localStorage.removeItem(QUI);
      } catch (_) {}
      mostra(radice.zapCalma && radice.zapCalma.tema());
    }
  };
})(globalThis);
