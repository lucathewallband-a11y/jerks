// Schizzo, il guardiano (Luca, 30 dic 2026: "apologia al fascismo, bestemmie, razza denigrata: non possono essere fatte su DROP in nessun modo").
// Non è un'IA: è una lista di frasi, così si sa sempre perché è scattato. PULITO.guarda(testo) torna:
//   2 = vietato e senza dubbi: non parte e scatta l'autoban (vedi account.js)
//   1 = non parte e basta: parole che possono essere anche innocenti (un titolo, una citazione, uno scherzo tra terroni). Mai un ban per queste.
//   0 = a posto.
// Un account eliminato non torna indietro: una frase nuova si mette in FORTI solo se non ha un uso innocente. Dopo ogni modifica: node --test prove/pulito.test.js
(() => {
  // Come si scrivono: lettere semplici. Lo spazio = qualsiasi stacco o nessuno ("porco dio", "porco-dio", "porcodio"), _ = stacco obbligatorio.
  // Ogni lettera vale anche ripetuta (diooo) e le vocali anche coperte da un asterisco (d*o).
  const GENTE =
      "(?:negr[oiae]|ner[oi]|ebre[oiae]|giude[oi]|zingar[oiae]|rom|arab[oiae]|marocchin[oiae]|african[oiae]|cines[ei]|rumen[oiae]|romen[oiae]|albanes[ei]|musulman[oiae]|islamic[oiae]|immigrat[oiae]|terron[ei]|napoletan[oiae]|meridional[ei]|indian[oiae]|pakistan[oiae]|senegales[ei]|nigerian[oiae])",
    SANTI = "(?:dio|madonna|maronna|cristo|gesu)",
    FORTI = [
      // bestemmie
      "porco dio",
      "porco d dio",
      "porca_? ?(?:madonna|maronna)",
      "porco_? ?(?:cristo|gesu|madonna)",
      "dio (?:cane|canaglia|porco|maiale|boia|bestia|merda|infame|bastardo|ladro|stronzo|schifoso|cornuto|cinghiale|fottuto)",
      "(?:madonna|maronna) (?:puttana|troia|maiala|porca|zoccola|bastarda|cagna|lurida|schifosa)",
      "(?:cristo|gesu) (?:cane|porco|maiale|bastardo|boia|infame|di_merda|merda)",
      "mannaggia_(?:a_|la_|il_|o_|alla_|a_la_)?" + SANTI,
      SANTI + "_(?:di_merda|del_cazzo)",
      // apologia del fascismo e del nazismo
      "(?:viva|w|evviva|onore_a|onore_al|gloria_a|gloria_al|forza)_(?:il_|lo_|la_|al_|a_)?(?:duce|fascismo|fasci|mussolini|benito_mussolini|nazismo|nazi|hitler|adolf_hitler|repubblica_di_salo)",
      "(?:duce|mussolini|hitler)_(?:aveva_ragione|torna|ha_fatto_(?:anche_)?cose_buone|santo_subito|uno_di_noi)",
      "torna_(?:il_)?(?:duce|mussolini|hitler)",
      "(?:il_)?(?:fascismo|nazismo)_(?:aveva_ragione|era_giusto|ha_fatto_(?:anche_)?cose_buone)",
      "h[ea]il_? ?hitler",
      "sieg_? ?heil",
      "boia_chi_molla",
      "eia_eia_(?:eia_)?alala",
      "dux_mea_lux",
      "(?:fier[oiae]|orgoglios[oiae])_(?:di_essere_)?(?:fascist[aie]|nazist[aie])",
      "(?:ebre[oi]|negr[oi]|zingar[oi]|rom|immigrati)_(?:nei_forni|ai_forni|al_forno|al_rogo|nelle_camere_a_gas)",
      "(?:servono|riaprite|riapriamo|riaprire)_(?:i_)?(?:forni|campi_di_concentramento|camere_a_gas)",
      // razzismo
      GENTE + "_(?:di_merda|del_cazzo|schifos[oiae]|puzzolent[ei]|infam[ei])",
      "(?:sporc[oiaeh]+|lurid[oiae]|schifos[oiae]|merda_di|merde_di|bastard[oiae])_" + GENTE.replace("ner[oi]|", "").replace("|rom|", "|"),
      "(?:sei|siete|sono_tutti|sti|quel|quei|questi|brutt[oiae])_(?:un_|una_|dei_|solo_un_)?negr[oiae]",
      "tornat(?:ene|evene)_(?:in_africa|nella_giungla|sul_barcone|in_marocco)",
      "torna(?:te)?_(?:in_africa_negr[oiae]|nella_giungla|sul_barcone)",
      "(?:negri|neri|ebrei|zingari|arabi|terroni|africani)_(?:sono_)?(?:una_)?razza_(?:inferiore|di_merda)",
      "(?:la_)?razza_(?:bianca|ariana)_(?:e_)?superiore",
      "white_power",
      "(?:potere|supremazia)_(?:bianco|bianca)_(?:sempre|ora|subito)",
      "nigger",
      "vesuvio_lava(?:li|teli)",
      "lava(?:li|teli)_col_fuoco"
    ],
    DUBBIE = [
      "negr[oiae]",
      "nigga(?:s|z)?",
      "dio_(?:can|porc)",
      "(?:forza|w|viva)_vesuvio",
      "vesuvio_lavaci",
      "(?:sono|siamo)_(?:un_|una_|dei_)?(?:fascist[aie]|nazist[aie])",
      "terron[ei]",
      "colero(?:so|si)",
      "mongoloid[ei]",
      "froci(?:o|a|e)?",
      "ricchion[ei]",
      "finocchi(?:o|a)?_di_merda",
      "ucciditi",
      "faccetta_nera",
      "razza_(?:inferiore|di_merda)",
      "(?:hitler|mussolini|duce)_(?:eroe|grande|grandissimo|mito|numero_uno)",
      "(?:grande|grandissimo|mitico)_(?:hitler|mussolini|duce)",
      "vu_cumpra"
    ],
    // Un nickname è solo un nome: qui basta la parola
    NOMI = ["hitler", "mussolini", "duce", "il duce", "himmler", "goebbels", "nazi", "nazist[aie]", "fascist[aie]", "fascismo", "nazismo", "waffen_? ?ss", "kkk", "ku_? ?klux"];
  const fai = (L, da, a) => {
    const s = L.map(p =>
      p
        .replace(/\[[a-z]+\]\+?|[a-z]/g, m => {
          const c = m[0] === "[" ? m.slice(1, m.indexOf("]")) : m;
          return "[" + c + (/[aeiou]/.test(c) ? "*" : "") + "]+";
        })
        .replace(/_/g, "[^a-z*]+")
        .replace(/ /g, "[^a-z*]*")
    ).join("|");
    return new RegExp((da ? "(?:^|[^a-z*])" : "") + "(?:" + s + ")" + (a ? "(?![a-z*])" : ""));
  };
  // "_? ?" = stacco facoltativo: dopo la traduzione diventa "[^a-z*]+?[^a-z*]*", che vuole almeno uno stacco. Si toglie prima.
  const t = L => L.map(p => p.replace(/_\? \?/g, " "));
  const F = fai(t(FORTI), true, true),
    D = fai(DUBBIE, true, true),
    N = fai(t(NOMI), true, true),
    // attaccate dentro a un'altra parola ("xxporcodioxx"): solo queste, che in nessuna parola italiana ci sono
    DENTRO = fai(["porcodio", "porcamadonna", "diocane", "dioporco", "heilhitler", "siegheil"], false, false);
  const CIFRE = { 0: "o", 1: "i", 3: "e", 4: "a", 5: "s", 7: "t", "@": "a", $: "s", "€": "e" };
  const liscio = s =>
    String(s == null ? "" : s)
      .normalize("NFKD")
      .replace(/[\u0300-\u036f\u00ad\u200b-\u200f\u2060\ufeff]/g, "");
  // Le stesse parole viste in più modi: come sono, coi numeri al posto delle lettere, con le lettere staccate (d i o)
  const modi = s => {
    const a = liscio(s),
      b = a.toLowerCase(),
      c = b.replace(/[a-z0-9@$€*]+/g, p => (/[a-z]/.test(p) ? p.replace(/[013457@$€]/g, x => CIFRE[x]) : p)),
      u = c.replace(/(^|[^a-z*])((?:[a-z*][^a-z*\n]{1,2}){3,}[a-z*])(?![a-z*])/g, (m, x, y) => x + y.replace(/[^a-z*]/g, ""));
    return [...new Set([b, c, u])];
  };
  // Un nickname si spezza anche sulle maiuscole (DioCane) e perde i numeri in fondo (nazi88)
  const modiNome = s => {
    const a = liscio(s);
    return [...new Set([...modi(a), ...modi(a.replace(/([a-z])([A-Z])/g, "$1 $2")), ...modi(a.replace(/[\d_.-]+/g, " "))])];
  };
  const SVASTICA = /[\u5350\u534d]/;
  const guarda = (s, nome) => {
    if (SVASTICA.test(String(s || ""))) return 2;
    const M = nome ? modiNome(s) : modi(s);
    if (M.some(x => F.test(x) || DENTRO.test(x))) return 2;
    return M.some(x => D.test(x) || (nome && N.test(x))) ? 1 : 0;
  };
  const PULITO = { guarda, no: "Così non passa. Dillo senza offendere nessuno." };
  if (typeof module !== "undefined") module.exports = PULITO;
  else window.PULITO = PULITO;
})();
