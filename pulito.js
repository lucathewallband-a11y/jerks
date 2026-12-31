// Skizzo, il guardiano (Luca, 30 dic 2026: "deve bannare tutte le cose che non vanno bene sull'applicazione").
// Qui c'è solo la testa di Skizzo: le frasi vietate, divise per motivo, e i trucchi per scriverle di nascosto. La faccia sta in schizzo.js, i ban in account.js.
//   guarda(testo, nome) torna 2 = vietato e senza dubbi: non parte e scatta l'autoban; 1 = non parte e basta; 0 = a posto. nome = true se è un nickname, 0 se è il titolo di un pezzo o il nome di un artista ("Stupido" lì non insulta nessuno).
//   perche(testo, nome) torna il motivo: bestemmie, fascismo, razzismo, omofobia, minacce, abusi, offese, contatti, spam.
// Un account eliminato non torna indietro: una frase nuova si mette in FORTI solo se non ha un uso innocente (scherzi, testi di canzoni, "ti ammazzo di baci").
// Chi parla del proprio dolore ("voglio morire") non va MAI fermato. Dopo ogni modifica: node --test prove/pulito.test.js
(() => {
  // Come si scrivono: lettere semplici. Lo spazio = qualsiasi stacco o nessuno ("porco dio", "porco-dio", "porcodio"), _ = stacco obbligatorio.
  // Ogni lettera vale anche ripetuta (diooo) e le vocali anche coperte da un asterisco (d*o).
  const GENTE =
      "(?:negr[oiae]|ebre[oiae]|giude[oi]|zingar[oiae]|arab[oiae]|marocchin[oiae]|african[oiae]|cines[ei]|rumen[oiae]|romen[oiae]|albanes[ei]|musulman[oiae]|islamic[oiae]|immigrat[oiae]|extracomunitari(?:o|a)?|terron[ei]|polenton[ei]|napoletan[oiae]|meridional[ei]|sicilian[oiae]|calabres[ei]|indian[oiae]|pakistan[oiae]|bengales[ei]|senegales[ei]|nigerian[oiae]|egizian[oiae]|tunisin[oiae]|ucrain[oiae]|palestines[ei]|israelian[oiae]|filippin[oiae]|sudamerican[oiae]|polacc(?:o|a|hi|he))",
    GAY = "(?:froci(?:o|a|e)?|ricchion[ei]|culatton[ei]|finocchi(?:o)?|gay|lesbic(?:a|he)|omosessual[ei]|trans|transessual[ei]|buson[ei])",
    SANTI = "(?:dio|madonna|maronna|cristo|gesu)",
    MERDA = "_(?:di_merda|del_cazzo|schifos[oiae]|puzzolent[ei]|infam[ei]|luridi)",
    BRUTTO = "(?:sporc(?:o|a|hi|he)|lurid[oiae]|schifos[oiae]|merda_di|merde_di|bastard[oiae]|brutt[oiae])_",
    FORTI = {
      bestemmie: [
        "p[ou]rco dio",
        "p[ou]rco d dio",
        "orco dio",
        "porca (?:madonna|maronna)",
        "porco (?:cristo|gesu|madonna)",
        "dio (?:cane|canaglia|porco|maiale|boia|bestia|merda|infame|bastardo|ladro|stronzo|schifoso|cornuto|cinghiale|fottuto|serpente|faus)",
        "(?:madonna|maronna) (?:puttana|troia|maiala|porca|zoccola|bastarda|cagna|lurida|schifosa)",
        "(?:cristo|gesu) (?:cane|porco|maiale|bastardo|boia|infame|merda)",
        "mannaggia_(?:a_|la_|il_|o_|alla_|a_la_)?" + SANTI,
        SANTI + "_(?:di_merda|del_cazzo)",
        "me_cago_en_(?:dios|la_virgen|cristo)"
      ],
      fascismo: [
        "(?:viva|w|evviva|onore_a|onore_al|gloria_a|gloria_al|forza)_(?:il_|lo_|la_|al_|a_)?(?:duce|fascismo|fasci|mussolini|benito_mussolini|nazismo|nazi|hitler|adolf_hitler|repubblica_di_salo)",
        "(?:viva|w|evviva|gloria_a|onore_a)_(?:l_)?(?:isis|daesh|al_qaeda)",
        "(?:duce|mussolini|hitler)_(?:aveva_ragione|ha_fatto_(?:anche_)?cose_buone|santo_subito|uno_di_noi)",
        "(?:ridateci|ci_vuole|ci_vorrebbe|servirebbe)_(?:il_)?(?:duce|mussolini|hitler)",
        "(?:il_)?(?:fascismo|nazismo)_(?:aveva_ragione|era_giusto|ha_fatto_(?:anche_)?cose_buone)",
        "h[ea][ia]l hitler",
        "sieg heil",
        "hitler_(?:was|did)_(?:right|nothing_wrong)",
        "boia_chi_molla",
        "eia_eia_(?:eia_)?alala",
        "dux_mea_lux",
        "arbeit_macht_frei",
        "ein_volk_ein_reich",
        "(?:fier[oiae]|orgoglios[oiae])_(?:di_essere_)?(?:fascist[aie]|nazist[aie])",
        "olocausto_(?:non_e_mai_esistito|mai_esistito|e_una_(?:bugia|balla|invenzione|menzogna))"
      ],
      razzismo: [
        GENTE + MERDA,
        "(?:ner[oi]|rom)_(?:di_merda|del_cazzo)",
        BRUTTO + GENTE,
        "(?:sei|siete|sono_tutti|sti|quel|quei|questi)_(?:un_|una_|dei_|solo_un_)?negr[oiae]",
        "(?:ebre[oi]|negr[oi]|zingar[oi]|rom|immigrati|gay|froci|musulmani|arabi|terroni)_(?:nei_forni|ai_forni|al_forno|al_rogo|nelle_camere_a_gas|da_bruciare|vanno_bruciati)",
        "(?:morte_a[gi]?li?|a_morte_(?:gl)?i|bruciate_(?:gl)?i|bruciamo_(?:gl)?i|sterminate_(?:gl)?i|sterminiamo_(?:gl)?i)_(?:ebrei|negri|neri|zingari|rom|immigrati|gay|froci|musulmani|arabi|terroni|napoletani|trans)",
        "(?:servono|riaprite|riapriamo|riaprire)_(?:i_|le_)?(?:forni|campi_di_concentramento|camere_a_gas)",
        "tornat(?:ene|evene)_(?:in_africa|nella_giungla|sul_barcone|in_marocco)",
        "torna(?:te)?_(?:in_africa_negr[oiae]|nella_giungla|sul_barcone)",
        "(?:negri|neri|ebrei|zingari|arabi|terroni|africani|napoletani)_(?:sono_)?(?:una_)?razza_(?:inferiore|di_merda)",
        "(?:la_)?razza_(?:bianca|ariana)_(?:e_)?superiore",
        "white_(?:power|supremacy)",
        "(?:potere|supremazia)_(?:bianco|bianca)_(?:sempre|ora|subito)",
        "nigger(?:s)?",
        "gas_the_jews",
        "death_to_(?:jews|blacks|gays|muslims)",
        "sale_(?:juif|juive|negre|bougnoule)",
        "scheiss (?:auslander|juden|jude|neger)",
        "judenrein",
        "(?:puto|puta|sucio)_(?:negro|negra|moro|judio)",
        "vesuvio_lava(?:li|teli)",
        "lava(?:li|teli)_col_fuoco"
      ],
      omofobia: [
        GAY + "_(?:di_merda|del_cazzo|schifos[oiae]|malat[oiae])",
        "(?:sporc(?:o|a|hi|he)|lurid[oiae]|schifos[oiae]|merda_di|bastard[oiae]|brutt[oiae])_(?:froci(?:o|a|e)?|ricchion[ei]|culatton[ei]|lesbic(?:a|he))",
        "(?:i_)?(?:gay|froci|trans|omosessuali)_(?:sono_)?(?:tutti_)?(?:malati|da_curare|vanno_curati|contro_natura)",
        "fucking_fag(?:got)?(?:s)?",
        "maricon_de_mierda"
      ],
      minacce: [
        "ti_taglio_la_gola",
        "ti_brucio_viv[oa]",
        "ti_(?:sgozzo|squarto|stupro|violento)",
        "ti_vengo_a_(?:ammazzare|uccidere|sparare|sgozzare|stuprare)",
        "vengo_(?:sotto_casa|a_casa_tua)_e_ti_(?:ammazzo|uccido|sparo|sgozzo|brucio)",
        "(?:spero|prego)_(?:che_)?(?:tu_(?:muoia|crepi|muori)|muori)",
        "(?:devi|dovresti)_(?:morire_(?:male|di_cancro|ammazzat[oa])|crepare)",
        "(?:muori|crepa)_(?:male|di_cancro|bastard[oa]|merda)",
        "ti_(?:venga|auguro)_(?:un_|il_)?(?:cancro|tumore|leucemia)",
        "merit(?:i|ate)_di_(?:morire|essere_(?:ammazzat|stuprat|violentat)[oaie])",
        "(?:va|vai|vatti|devi|dovresti)_(?:ad_|a_)?(?:ammazzarti|suicidarti|impiccarti|ucciderti|ammazzare_da_sol[oa])",
        "(?:fai|fa|facci)_(?:un|il)_favore_(?:al_mondo_)?(?:e_)?(?:ammazzati|suicidati|impiccati|ucciditi)",
        "tagliati_le_vene",
        "buttati_(?:sotto_(?:a_)?un_(?:treno|camion|auto|tram)|dal_balcone|giu_dal_balcone|da_un_ponte)",
        "(?:go_)?kill_(?:yourself|urself)",
        "i_will_kill_you"
      ],
      abusi: [
        "ped[oa] ?porn(?:o|ografia)?",
        "child_porn",
        "(?:foto|video|nudes)_(?:di_|con_|delle_)?(?:minorenni|bambin[eiao]|ragazzin[eiao])_nud[eiao]",
        "(?:foto|video|nudes)_nud[eiao]_(?:di_)?(?:minorenni|bambin[eiao]|ragazzin[eiao])",
        "(?:porno|nudes|sesso)_(?:di_|con_)(?:minorenni|bambin[eiao]|ragazzin[eiao])",
        "(?:va|vanno|sei|siete)_(?:tutte_)?da_stuprare",
        "ti_devono_stuprare",
        "(?:viva|w)_(?:lo_stupro|la_pedofilia|i_pedofili)"
      ],
      offese: [
        "(?:mongoloid[ei]|handicappat[oiae]|ritardat[oiae]|spastic(?:o|a|i|he)|down|disabil[ei])_(?:di_merda|del_cazzo)",
        "(?:brutt[ao]|lurid[ao]|sporc[ao]|schifos[ao])_(?:mongoloide|handicappat[ao]|ritardat[ao]|puttana|troia|zoccola)",
        "sei_(?:solo_)?una_(?:puttana|troia|zoccola)",
        "(?:puttana|troia|zoccola)_di_merda"
      ]
    },
    DUBBIE = {
      bestemmie: ["dio_(?:can|porc|lupo)", "porco_d", "dio_madonna_troia"],
      fascismo: [
        "faccetta_nera",
        "torna_(?:il_)?(?:duce|mussolini|hitler)",
        "(?:sono|siamo)_(?:un_|una_|dei_)?(?:fascist[aie]|nazist[aie])",
        "(?:hitler|mussolini|duce)_(?:eroe|grande|grandissimo|mito|numero_uno)",
        "(?:grande|grandissimo|mitico)_(?:hitler|mussolini|duce)",
        "(?:viva|w|evviva|onore_a)_(?:la_|a_)?(?:mafia|camorra|ndrangheta|toto_riina|riina)"
      ],
      razzismo: [
        "negr[oiae]",
        "negher",
        "nigga(?:s|z)?",
        "terron[ei]",
        "colero(?:so|si)",
        "razza_(?:inferiore|di_merda)",
        "vu_cumpra",
        "mus[oi]_giall[oi]",
        "(?:forza|w|viva)_vesuvio",
        "vesuvio_lavaci",
        "sale_arabe",
        "(?:kike|chink|wetback|gook)(?:s)?"
      ],
      omofobia: [
        "froci(?:o|a|e)?",
        "frosci(?:o|a)?",
        "ricchion[ei]",
        "ricchio",
        "culatton[ei]",
        "finocchi(?:o|a)?_di_merda",
        "fag(?:got)?(?:s)?",
        "tranny",
        "maricon"
      ],
      minacce: [
        "kys",
        "(?:spero|prego)_(?:che_)?(?:muoia|crepi)",
        "ti_(?:ammazzo|uccido|sparo|meno|spacco_la_faccia|spacco_il_culo|accoltello|ammazziamo)(?!_di_(?:baci|coccole|risate|bene))",
        "(?:ucciditi|ammazzati|suicidati|impiccati|impiccatevi|ammazzatevi|suicidatevi)",
        "(?:so|sappiamo)_dove_(?:abiti|vivi)",
        "vengo_sotto_casa(?:_tua)?",
        "devi_morire",
        "(?:puozz|puozze)_(?:sculare|scula|muri|murire|schiatta)",
        "a_morte"
      ],
      abusi: [
        "(?:mandami|mandatemi|manda|voglio)_(?:le_|delle_|dei_)?(?:nudes|nude|foto_nud[ae]|tette)",
        "ti_(?:scopo|scoperei|chiavo|stuprerei)",
        "(?:fammi|fai)_(?:un_|una_)?(?:pompino|pompini|sega)",
        "succhiamel[oa]",
        "(?:video|film|sito|siti)_porno",
        "pornhub"
      ],
      offese: [
        "mongoloid[ei]",
        "(?:sei|siete)_(?:un_|una_|dei_|proprio_un_|solo_un_)?(?:handicappat[oiae]|ritardat[oiae]|spastic(?:o|a)|coglion[ei]|cogliona|stronz[oiae]|bastard[oiae]|merd[ae]|pezz[oi]_di_merda|test[ae]_di_cazzo|sfigat[oiae]|fallit[oiae]|cess[oi]|ciccion[ei]|cicciona|obes[oiae])",
        "(?:figli(?:o|a)?_di_puttana|figli(?:o|a)?_di_troia|figghi_i_buttana)",
        "(?:testa|teste)_di_cazzo",
        "e_una_(?:puttana|troia|zoccola)",
        "chi (?:t|te) (?:e )?(?:muort|muorto|murt)",
        "nique_ta_mere",
        "hijo_de_puta",
        "retard(?:s)?"
      ],
      spam: [
        "guadagn(?:a|are|i|ate)_(?:fino_a_)?(?:euro|soldi)",
        "(?:soldi|guadagni)_facili",
        "guadagn(?:a|are|i)_da_casa",
        "invest(?:i|ite|ire)_(?:in_|su_)?(?:bitcoin|crypto|cripto|forex)",
        "(?:scrivimi|scrivetemi|contattami|contattatemi|aggiungimi|seguimi|seguitemi)_(?:in_privato_)?(?:su|in|al)_(?:telegram|whatsapp|instagram|insta|ig|tiktok|snap|snapchat|numero|onlyfans)",
        "(?:compra|vendo|regalo|comprare)_(?:follower|followers|iscritti|like|visualizzazioni|streams)",
        "(?:follower|followers|streams)_gratis",
        "link_in_bio",
        "clicca_(?:sul_link|il_link|questo_link|qui)",
        "onlyfans",
        "(?:vendo|compro|spaccio)_(?:erba|fumo|coca|cocaina|hashish|maria|marijuana|pasticche|md|mdma|keta|armi|pistole|green_pass|patenti)"
      ]
    },
    // Un nickname è solo un nome: qui basta la parola
    NOMI = {
      fascismo: [
        "hitler",
        "mussolini",
        "duce",
        "il duce",
        "himmler",
        "goebbels",
        "nazi",
        "nazist[aie]",
        "fascist[aie]",
        "fascismo",
        "nazismo",
        "waffen ss",
        "kkk",
        "ku klux",
        "isis",
        "riina",
        "boiachimolla",
        "vivaduce",
        "ddux"
      ],
      razzismo: ["negr[oiae]", "nigger", "nigga"],
      abusi: ["porno", "pedofil[oi]", "pedo", "stupratore", "sex", "xxx", "nudes"],
      offese: ["puttana", "troia", "zoccola", "coglione", "stronz[oa]", "cazzo", "merda", "minchia", "figa", "pene"]
    };
  // stretto = lo stacco facoltativo è solo spazio o trattino: "dio, cane bellissimo" non è una bestemmia sicura
  const fai = (L, stretto) =>
    new RegExp(
      "(?:^|[^a-z*])(?:" +
        L.map(p =>
          p
            .replace(/ \?/g, " ")
            .replace(/\[[a-z]+\]|[a-z]/g, m => {
              const c = m[0] === "[" ? m.slice(1, -1) : m;
              return "[" + c + (/[aeiou]/.test(c) ? "*" : "") + "]+";
            })
            .replace(/_/g, stretto ? "[^a-z*,;:!?.]+" : "[^a-z*]+")
            .replace(/ /g, stretto ? "[^a-z*,;:!?.]*" : "[^a-z*]*")
        ).join("|") +
        ")(?![a-z*])"
    );
  const E = o => Object.entries(o),
    /* prima le sicure con lo stacco stretto, poi le stesse con lo stacco largo e le dubbie */ REG = [
      ...E(FORTI).map(([k, L]) => [2, k, fai(L, true)]),
      ...E(FORTI).map(([k, L]) => [1, k, fai(L)]),
      ...E(DUBBIE).map(([k, L]) => [1, k, fai(L)])
    ],
    REGN = E(NOMI).map(([k, L]) => [1, k, fai(L)]);
  // attaccate dentro a un'altra parola ("xxporcodioxx"): solo queste. Prima di "dio" non una vocale o una d: "odio cane", "addio cane", "studio porco"
  const DENTRO = [
    ["bestemmie", /p[ou]rcod+io|porcama(?:d|r)onna|(?:^|[^adeiou])dioc+ane|(?:^|[^adeiou])dioporco/],
    ["fascismo", /he[ia]lhitler|siegheil|vivailduce|vivahitler/],
    ["razzismo", /negrodimerda|whitepower/]
  ];
  const CIFRE = {
      0: "o",
      1: "i",
      2: "z",
      3: "e",
      4: "a",
      5: "s",
      6: "g",
      7: "t",
      8: "b",
      9: "g",
      "@": "a",
      $: "s",
      "€": "e",
      "£": "l",
      "|": "i",
      "!": "i",
      "¡": "i",
      "§": "s"
    },
    /* lettere di altri alfabeti che sembrano le nostre */ SOSIA = {};
  [
    ["авсԁеһіјкмнорѕтухуԝ", "abcdehijkmhopstyxyw"],
    ["αβεηικμνορτυχωγδσλπ", "abehikmvoptyxwydslp"],
    ["ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘʀꜱᴛᴜᴠᴡʏᴢ", "abcdefghijklmnoprstuvwyz"],
    ["øđłßıæœþð", "odlsiaoth"]
  ].forEach(([a, b]) => [...a].forEach((c, i) => (SOSIA[c] = b[i])));
  const liscio = s =>
    String(s == null ? "" : s)
      .normalize("NFKD")
      .replace(/[\u0300-\u036f\u0489\u00ad\u034f\u061c\u115f\u180e\u200b-\u200f\u202a-\u202e\u2060-\u2064\ufe00-\ufe0f\ufeff]/g, "")
      .replace(/[\u{1F1E6}-\u{1F1FF}]/gu, c => String.fromCharCode(97 + c.codePointAt(0) - 0x1f1e6))
      .replace(
        /[\u{1F170}\u{1F171}\u{1F17E}\u{1F17F}\u{1F18E}]/gu,
        c => ({ "\u{1F170}": "a", "\u{1F171}": "b", "\u{1F17E}": "o", "\u{1F17F}": "p" })[c] || "ab"
      );
  // Le stesse parole viste in più modi: come sono, coi sosia e i numeri al posto delle lettere, con la k per la c, coi segni in mezzo, con le lettere staccate (d i o)
  const modi = s => {
    const a = s.toLowerCase(),
      b = [...a]
        .map(c => SOSIA[c] || c)
        .join("")
        .replace(/([a-z])[#•°·●∗✱×¤](?=[a-z])/g, "$1*"),
      c = b.replace(/[a-z0-9@$€£|!¡§*]+/g, p => (/[a-z]/.test(p) ? p.replace(/[!|¡]+$/, "").replace(/[\d@$€£|!¡§]/g, x => CIFRE[x]) : p)),
      d = c.replace(/([a-z*])[._\-~'’`^+/\\=:;,|]{1,3}(?=[a-z*])/g, "$1"),
      k = c
        .replace(/ch(?=[aou])/g, "c")
        .replace(/k/g, "c")
        .replace(/[yj]/g, "i"),
      u = c.replace(/(^|[^a-z*])((?:[a-z*][^a-z*\n]{1,3}){2,}[a-z*])(?![a-z*])/g, (m, x, y) => x + y.replace(/[^a-z*]/g, ""));
    /* d e u uniscono pezzi: "l'arte" diventa "larte", quindi si guardano oltre alla scrittura vera, mai al suo posto */
    return [...new Set([a, b, c, d, k, u])];
  };
  // Un nickname si spezza anche sulle maiuscole (DioCane) e perde i numeri (nazi88)
  const modiNome = s => [...new Set([...modi(s), ...modi(s.replace(/([a-z])([A-Z])/g, "$1 $2")), ...modi(s.replace(/[\d_.-]+/g, " "))])];
  const SVASTICA = /[\u5350\u534d\u0fd5-\u0fd8]|\u16cb\u16cb/;
  const TEL = /(?:^|[^\d])(?:(?:\+|00)39[\s.-]?)?3[2-9]\d[\s.-]?\d{3}[\s.-]?\d{3,4}(?!\d)/,
    MAIL = /[\w.+-]+\s?(?:@|\(at\)|\[at\]|chiocciola)\s?[a-z0-9-]+\s?(?:\.|punto)\s?(?:it|com|net|org|eu|ru)\b/i,
    IBAN = /\bIT\s?\d{2}\s?[A-Z]\s?(?:\d\s?){10,}/i,
    CF = /\b[A-Z]{6}\d{2}[A-EHLMPRST]\d{2}[A-Z]\d{3}[A-Z]\b/i,
    SITO =
      /(?:https?:|www\.|\b(?:t\.me|wa\.me|bit\.ly|discord\.gg|cutt\.ly|tinyurl\.com)\/|\b[a-z0-9-]{3,}\.(?:com|net|ru|xyz|top|shop|online|site|club|vip)\b)/i;
  const segni = (s, nome) => {
    if (TEL.test(s) || MAIL.test(s) || IBAN.test(s) || CF.test(s)) return "contatti";
    if (SITO.test(s)) return "spam";
    /* la stessa parola venti volte, o un tasto tenuto premuto */ return !nome &&
      (/(.)\1{49}/su.test(s) || /(?:^|\s)(\S{2,})(?:\s+\1){19}/i.test(s))
      ? "spam"
      : "";
  };
  // Chi racconta quello che gli hanno scritto non è chi l'ha scritto: si ferma la frase, mai la persona
  const CITA =
    /(?:^|[^a-z])(?:(?:mi|ci|gli|le) (?:ha|hanno|dice|dicono|scrive|scrivono|urla|urlano|diceva|dicevano|chiama|chiamano|chiamavano)|chi (?:dice|scrive|urla)|non si (?:dice|scrive)|smettetela di (?:dire|scrivere))(?![a-z])/;
  /* Insulti gratuiti (Luca, 31 dic 2026: "tipo brutto coglione, insulti gratuiti leviamoli pure"): non partono, ma nessun ban.
     FORTE si ferma sempre, tranne quando chi scrive parla di sé, lo racconta o lo dice di una cosa ("che testo idiota"). MEDIO solo quando è rivolto a qualcuno: "sei scemo", non "mi fa scemo". */
  const COSE =
      "(?:test[oi]|canzon[ei]|pezz[oi]|bran[oi]|video|videoclip|ritornell[oi]|domand[ae]|ide[ae]|fras[ei]|titol[oi]|rim[ae]|battut[ae]|film|cos[ae]|beat|bas[ei]|ballett[oi]|scen[ae]|gest[oi]|modo|modi|scherz[oi]|disc[oi]|album|musica|stori[ae]|strof[ae]|parol[ae]|mix|melodia|suon[oi]|tormentone|tormentoni|intro|outro|ritmo|copertina|barr[ae]|giornata|giorno)",
    FORTE =
      "(?:coglion(?:e|a|azzo|cello)|co[ij]one|stronz(?:o|a|etto|etta|one)?|strunz(?:o)?|deficiente|imbecil+e|cretin[oa]|idiota|pezzente|mentecatt[oa]|decerebrat[oa]|cerebroles[oa]|subumano|rincoglionit[oa]|rimbambit[oa]|sfigat[oa]|ebete|demente|leccaculo|merdaccia|merdina|mignotta|baldracca|bagascia|facci[ae] (?:di|da) (?:merda|culo|cazzo)|test[ae] di (?:minchia|merda)|omm e merd(?:a)?|mort[oi] di fame|figli[oa]? di (?:mignotta|zoccola|cagna))",
    TANTI = "(?:coglioni|stronz[ie]|deficienti|imbecil+i|cretin[ie]|idiot[ie]|pezzenti|decerebrati|rincoglioniti|sfigat[ie]|dementi)",
    MEDIO =
      "(?:scem[oiae]|stupid[oiae]|buffon[ei]|pagliacc(?:io|i|ia)|fallit[oiae]|ignorant[ei]|bastard[oiae]|infam[ei]|cornut[oiae]|ces+[oi]|schifos[oiae]|verm[ei]|maial[ei]|porc[oa]|capr[ae]|asin[oi]|ladr[oi]|poveracc(?:io|i)|ciccion[ei]|cicciona|nullita|cazzon[ei]|minchion[ei]|pirla|babbe[oi]|cafon[ei]|parassit[ai]|zoccol[ae]|puttan[ae]|troi[ae]|cagn[ae]|vacc[ah]e?|rompicoglioni|spastic[oa]|" +
      TANTI +
      ")",
    PIENO =
      "(?: (?:un|uno|una|dei|degli|delle|proprio|solo|soltanto|davvero|veramente|cosi|troppo|sempre|solamente|il|lo|la|i|gli|le|gran|un po|tanto|piu|solito|solita|vero|vera|tutti|tutte|solo degli|stato|stata))*",
    SPINTA =
      "(?:brut+[oiae]|but+[oa]|gran|grandissim[oiae]|solit[oiae]|pover[oiae]|ver[oiae]|razza di|pezz[oi] di|specie di|manica di|branco di|banda di|massa di|sporc[oiae]|lurid[oiae]|emerit[oa])",
    r = p => new RegExp(p, "g"),
    /* MEDIO, da solo o rivolto a qualcuno */ VERSO = [
      SPINTA + " " + MEDIO,
      "(?:sei|siete|sembri|sembrate|eri|sarai|fai|fate)" +
        PIENO +
        " (?:" +
        MEDIO +
        "|incapac[ei]|inutil[ei]|patetic[oaih]+e?|ridicol[oiae]|(?:un )?esser[ei] inutil[ei]|brutt[oa](?! (?:forte|da))|test[ae] di cavolo)",
      "(?:e|era|sembra|rimane|resta|diventato|diventata)(?: (?:solo|proprio|davvero|veramente|sempre))*(?: (?:un|uno|una|il solito|la solita|un gran|un vero|una vera))+ (?!ces|ladr|porc)" +
        MEDIO,
      "(?:sono|siete|erano)(?: (?:solo|proprio))*(?: (?:dei|degli|delle|tutti|tutte|solo|proprio))+(?: (?:dei|degli|delle))? " + MEDIO,
      "(?:zitt[oa]|vergognati|vattene|levati|sparisci|ascolta|tu|voi|quello|quella|quel|sto|sta) (?!ces|porc|sporc|schifos|ignorant|infam)" +
        MEDIO +
        "(?! per(?: |$))",
      MEDIO + " (?:di merda|del cazzo|che sei|che siete|che non sei altro)",
      "(?:va|vai|vatti|andate|andatevene|andare) (?:a )?(?:fare in culo|farti fottere|far[tv]i fottere|fanculo|cagare|cacare|affanculo)",
      "(?:vaffanculo|fanculo|fottiti|vaffa) (?:a )?(?:te|tu|voi|tutti voi|lui|lei|loro)",
      "fottit(?:i|evi)",
      "(?:fai|fate) (?:proprio |davvero |solo )?(?:vomitare|pena)",
      "(?:fai|fate) (?:proprio |davvero |veramente |solo )?schifo(?! (?:a cantare|per quanto))"
    ].map(p => r("(?:^| )" + p + "(?= |$)")),
    SOLO = new RegExp(
      "^(?:(?:che|ma|ma che|oh|ao|aho|we|bro|quanto) )?(?!porc|ces|schifos|ignorant|infam)" +
        MEDIO +
        "(?: (?:lui|lei|tu|loro|voi|davvero|vero|totale))?$"
    ),
    DURO = r("(?:^| )" + FORTE + "(?= |$)"),
    /* quello che viene prima e salva la frase */ SALVA = new RegExp(
      "(?:^| )(?:(?:sono|sembro|sembravo|ero|sento|sentivo|sentita|sentito|saro|fossi|sarei|stat[oa])(?: (?:un|uno|una|proprio|solo|davvero|cosi|troppo|sempre|stat[oa]|il|la|lo|piu|tanto|po|gran|vero|vera|povero|povera|brutto|grandissimo|come))*|come (?:un|uno|una|il|la|lo)|da|(?:di|con|per|a|da) (?:un|uno|una)|non (?:sei|e|era|siete|sono|fare|fate)(?: (?:un|uno|una|il|lo|la|dei|degli|cosi|mica|piu|proprio))*|" +
        COSE +
        "|io(?: (?:il|la|lo|un|uno|una|proprio))*|ex(?: \\S+){0,4}|(?:dat[oa]|dare|dai|danno|dava|davano) (?:del|della|dello|dell|dei))$"
    ),
    DOPO = new RegExp("^ (?:che sono(?: |$)|io(?: |$)|che non sono altro|" + COSE + "(?: |$))"),
    MIO =
      /(?:^|[^a-z])(?:mi sento|mi sono sentit[oa]|mi sentivo|insultat[oaie]|mi (?:ha|hanno) (?:detto|dato|chiamat[oa]|trattat[oa])|bullizzat[oa])(?![a-z])/,
    /* scritti male: una lettera in più, in meno, sbagliata o scambiata */ GIUSTE = [
      "coglione",
      "deficiente",
      "imbecile",
      "stronzo",
      "stronza",
      "cretino",
      "cretina"
    ],
    BUONE = /^(?:strozo|stroza|stronze|stronzi|stronzio|creatin[ao]|cretin[ie]|coglioni|deficienti|imbecili|cogliono|stronz)$/,
    quasi = (a, b) => {
      if (a === b || Math.abs(a.length - b.length) > 1) return a === b;
      let i = 0;
      while (a[i] === b[i]) i++;
      const x = a.slice(i),
        y = b.slice(i);
      return (
        x.slice(1) === y.slice(1) || x.slice(1) === y || x === y.slice(1) || (x[0] === y[1] && x[1] === y[0] && x.slice(2) === y.slice(2))
      );
    },
    raddrizza = w => {
      if (w.length < 6 || w.length > 14) return w;
      const c = w.replace(/(.)\1+/g, "$1");
      return BUONE.test(c) ? w : GIUSTE.find(g => quasi(c, g)) || w;
    };
  const insulto = t => {
    /* un pezzo di frase alla volta: quello che sta prima della virgola non salva quello che viene dopo */ if (CITA.test(t) || MIO.test(t))
      return false;
    return t
      .replace(/['’`]/g, " ")
      .split(/[^a-z*\s_-]+/)
      .some(z => {
        const p = z
          .replace(/[^a-z*]+/g, " ")
          .trim()
          .split(" ")
          .map(raddrizza)
          .join(" ")
          .replace(/([a-z])\1{2,}/g, "$1");
        if (!p) return false;
        if (SOLO.test(p) && p !== "che coglioni") return true;
        const vale = m => {
          const i = m.index + (m[0][0] === " " ? 1 : 0);
          return (
            !SALVA.test(p.slice(0, i).trim()) &&
            !/(?:^| )(?:non|mio ex|mia ex|se)$/.test(p.slice(0, i).trim()) &&
            !DOPO.test(p.slice(m.index + m[0].length))
          );
        };
        return [...p.matchAll(DURO)].some(vale) || VERSO.some(R => [...p.matchAll(R)].some(vale));
      });
  };
  const NO = {
    nomi: "Niente nome e cognome di persone private. Togli il cognome e parte. Se è un artista, scrivi il nome d'arte.",
    contatti: "Niente numeri, email o dati privati. Su DRP li leggono tutti.",
    spam: "Niente link, pubblicità o ripetizioni.",
    minacce: "Le minacce qui non passano, nemmeno per scherzo.",
    offese: "Così non passa. Il pezzo può farti schifo, le persone no.",
    "": "Così non passa. Dillo senza offendere nessuno."
  };
  const giudica = (s, nome) => {
    if (SVASTICA.test(s)) return [2, "fascismo"];
    const t = liscio(s),
      M = nome ? modiNome(t) : modi(t);
    let r = [0, ""];
    for (const [g, k, R] of nome ? [...REG, ...REGN] : REG) {
      if (g <= r[0]) continue;
      if (M.some(x => R.test(x))) {
        if (g === 2 && (k === "bestemmie" || !CITA.test(t.toLowerCase()))) return [2, k];
        r = [1, k];
      }
    }
    /* anche al contrario: "oid ocrop" */ const Z = [...M[0]].reverse().join("");
    for (const [k, R] of DENTRO) if (R.test(Z) || (!CITA.test(t.toLowerCase()) && M.some(x => R.test(x)))) return [2, k];
    if (REG[0][2].test(Z)) return [2, "bestemmie"];
    if (r[0]) return r;
    if (!nome && nome !== 0 && M.some(insulto)) return [1, "offese"];
    const z = segni(t, nome);
    return z ? [1, z] : r;
  };
  /* le stesse frasi si ridisegnano di continuo: il giudizio si tiene a mente */ const VISTE = new Map();
  const vedi = (s, nome) => {
    if (s == null || s === "") return [0, ""];
    s = String(s).slice(0, 2000);
    const k = (nome ? "n" : nome === 0 ? "0" : "t") + s;
    let r = VISTE.get(k);
    if (!r) {
      if (VISTE.size > 3000) VISTE.clear();
      VISTE.set(k, (r = giudica(s, nome)));
    }
    return r;
  };
  const PULITO = {
    NOMI: NO.nomi,
    guarda: (s, nome) => vedi(s, nome)[0],
    perche: (s, nome) => vedi(s, nome)[1],
    /* la frase da mostrare quando non parte */ no: (s, nome) => NO[vedi(s, nome)[1]] || NO[""]
  };
  if (typeof module !== "undefined") module.exports = PULITO;
  else window.PULITO = PULITO;
})();
