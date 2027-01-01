/* Quello che Droppino sa di DRP e della musica, scritto da Luca e Claude (Luca, 29 dic 2026: "deve rispondere come risponderesti tu").
   Ogni voce: [modi di chiederlo separati da |, risposta (o elenco di risposte), tasti, approfondimento per "perché?" e "dimmi di più", ricerca che aggiunge i video].
   I tasti sono [scritta, domanda o "#pagina"]. Le domande non devono combaciare: DRPS trova la voce più vicina per senso delle parole.
   VOCE (Luca, 29 dic 2026: "come se fosse Steve Jobs, abbastanza intuitivo"): prima la cosa che conta, frasi cortissime, un'idea alla volta, contrasti, terne. Mai nominarlo né citarlo. Le risposte a chi sta male o viene insultato non si toccano.
   Regole: mai inventare, mai dire quanti contenuti ci sono, frasi corte. Se cambia una funzione dell'app, correggere qui. */
window.DRPS = (() => {
  "use strict";
  const V = [
    /* --- DRP --- */
    ["perché esiste drp|perché avete fatto questa app|come vi è venuta l'idea di questa app|perché avete fatto drp|come è nata l'idea|come nasce drp|che senso ha drp|a che serve drp", "Un video è metà di una canzone. E nessuno lo guardava più. Così abbiamo fatto un posto dove la musica italiana si guarda.", [["Apri DRP", "#drop"]], "C'è gente che lavora mesi a un video. Poi finisce sotto una copertina ferma. Non ci andava giù."],
    ["perché solo musica italiana|perché non c'è musica straniera|mettete artisti stranieri|musica americana inglese", "Perché una cosa sola la puoi fare bene. La musica straniera ha mille posti. Questa ne meritava uno."],
    ["perché solo un anno|perché un pezzo è sparito|dove è finita quella canzone|non trovo più una canzone|una canzone è sparita|perché 365 giorni|perché togliete le canzoni vecchie|che succede dopo un anno|perché i pezzi scadono|perché non c'è musica vecchia", "Qui c'è musica nuova. Ogni pezzo ha il suo tempo, poi esce e ne entra un altro. Semplice. Ed è il motivo per cui qui è sempre tutto vivo.", [["Usciti questa settimana", "#s-settimana"]], "È anche una sfida. Ti piace? Droppalo adesso. Tra un anno non c'è più."],
    ["cosa vuol dire drp|perché si chiama drp|significato del nome|che significa drop droppare", "Drop, senza la O. È la goccia. È il momento in cui esce un pezzo. Ed è quello che fai tu quando dici: questo è mio."],
    ["drp è gratis|quanto costa drp|si paga|c'è un abbonamento|devo pagare", "Gratis. Tutto. Le carte non si comprano. Si meritano."],
    ["come guadagna drp|cosa ci guadagnate|cosa ci guadagnate voi|gli artisti vi pagano|chi paga|vi pagano gli artisti|come fate soldi|chi vi paga|gli artisti pagano per esserci|vi pagano per mettere le canzoni", "Con gli spazi pubblicitari dell'app. Nessun artista paga per entrare. Nessuno.", [["Pubblicità su DRP", "#sponsor"]], "Se bastasse pagare, la selezione non varrebbe niente. E tu lo capiresti in due minuti."],
    ["come scegliete la musica|chi decide cosa sta in home|la musica è scelta da un computer|scegliete voi o un algoritmo|chi decide gli artisti|chi sceglie le canzoni|con che criterio selezionate|chi fa la selezione", "A mano. Gli artisti li sceglie Luca, uno per uno. Essere usciti non basta. Le views non bastano.", 0, "Poi tocca a te. Il DROP impara da quello che guardi, salti e droppi."],
    ["perché non c'è il mio artista preferito|come mai manca il mio cantante preferito|manca il mio cantante|perché manca un artista|non trovo un cantante|aggiungete questo artista|perché avete escluso artisti|perché certi cantanti non ci sono", "Due possibilità. Non è uscito niente quest'anno, o non è passato dalla selezione. Pensi che ci sbagliamo? Scrivilo nella cassetta. La leggiamo.", [["Suggerisci un artista", "cassetta dei suggerimenti"]]],
    ["che differenza c'è con spotify|perché dovrei usare drp invece di tiktok|meglio drp o spotify|perché usare drp e non spotify|siete come spotify|differenza con youtube tiktok|perché non uso youtube", "Spotify lo ascolti mentre fai altro. DRP lo guardi. Solo Italia. Solo quest'anno. Scelto da persone.", [["Fammi vedere", "#drop"]], "Su YouTube cerchi. Qui trovi. E quando droppi un pezzo resta scritto che ci avevi creduto."],
    ["drp è legale|i video sono vostri|avete i diritti|chi carica i video|rubate i video", "I video partono dal player ufficiale di YouTube. Le views vanno all'artista. Qui non si ricarica niente di nessuno."],
    ["le views contano per l'artista|aiuto l'artista se guardo qui|guardando qui l'artista ci guadagna", "Il video che vedi è quello di YouTube, col suo player. Quante views contare lo decide YouTube."],
    ["perché c'è la pubblicità nei video|come tolgo la pubblicità|troppi spot|pubblicità fastidiosa", "Quella è di YouTube, non nostra. Hai YouTube Premium? Lo colleghi dalla Home.", [["Portami lì", "premium"]]],
    ["posso usare drp senza account|posso usarla senza registrarmi|si può usare senza account|funziona senza account|serve registrarsi|posso guardare senza entrare|devo iscrivermi per forza", "Certo. Apri e guardi. L'account serve per quello che resta tuo: il Diary, le carte, gli amici, i commenti.", [["Vai al Diary", "#diary"]]],
    ["quanti anni bisogna avere|età minima|posso iscrivermi a 13 anni|è per ragazzini", "14 anni per farti un account."],
    ["se cancello l'app perdo tutto|se cambio telefono perdo i preferiti|i miei dati si salvano|ho cambiato telefono", "Entri con Google e ritrovi tutto. Anche su un telefono nuovo. Senza account resta solo qui, e se cancelli sparisce.", [["Vai al Diary", "#diary"]]],
    ["che dati raccogliete|vendete i miei dati|mi spiate|chi vede quello che faccio|sicurezza dei dati", "I tuoi dati non si vendono. La pubblicità è uguale per tutti. Gli altri vedono solo il Diary: nickname, foto, drop e carte. Nome vero ed email, mai.", [["Leggi la privacy", "privacy"]]],
    ["quello che scrivo a te chi lo legge|leggete le chat|le nostre conversazioni sono private|luca legge quello che ti scrivo", "Nessuno. Tengo solo i gusti che mi dici, sul telefono e nel tuo account se sei entrato."],
    ["chi è luca|chi ti ha programmato|chi ti ha fatto|chi ti ha creato|parlami di luca|chi c'è dietro|chi ha fatto drp|chi sono i creatori|chi vi ha creato", "Luca. L'idea è sua. Il gusto è suo. Io porto il cappuccio."],
    ["come contatto drp|scrivere a drp|email di contatto|voglio parlare con qualcuno|collaborare con drp|lavorare con voi", "drp.italia.app@gmail.com. Risponde una persona. Non io.", [["Pubblicità e merch", "#sponsor"]]],
    ["ho un'idea per l'app|avete pensato a mettere|dovreste aggiungere una funzione|vorrei proporre una miglioria", "Le cose migliori iniziano così. Scrivila a drp.italia.app@gmail.com. La legge Luca."],
    ["ogni quanto aggiornate|quando escono i nuovi video|ogni quanto arrivano novità|quando si aggiorna drp|che giorno escono le canzoni", "Tutto il giorno, ogni giorno. Ma segnati il venerdì. In Italia la musica nuova esce quasi sempre lì.", [["Usciti questa settimana", "#s-settimana"]]],
    ["c'è l'app sullo store|si trova su app store play store|perché non è sull'app store|devo scaricarla", "Niente store. Non ti serve. La metti sulla schermata Home e si apre come un'app.", [["Come si fa?", "come installo l'app"]]],
    ["funziona senza internet|posso usarla offline|quanti giga consuma|consuma dati", "Serve la rete. I video arrivano da YouTube, e mangiano giga. Se puoi, stai sul wifi."],
    ["posso scaricare i video|scaricare le canzoni|salvare il video sul telefono", "No, restano su YouTube. Ma li salvi con un tocco, e li ritrovi sempre.", [["I miei mi piace", "#diary/drop"]]],
    ["posso ascoltare con lo schermo spento|musica in sottofondo|ascoltare in background|se blocco il telefono si ferma", "No. È il player di YouTube, e a schermo spento si ferma. Del resto, qui la musica si guarda."],
    /* --- come funzionano le parti --- */
    ["che differenza c'è tra salvare e droppare|mi piace o droppa|differenza tra cuore e drop|quando salvo e quando droppo", "Il cuore è per te. Il drop è per tutti. Salvi un pezzo e lo ritrovi. Lo droppi e dici: è mio. Da lì puoi puntarci una Gold Drop."],
    ["come droppo|come si droppa|cosa succede se droppo una canzone|dove finiscono i pezzi che droppo", "Un tocco sulla goccia. Fine. Il pezzo va nel tuo drop della settimana, nel Diary. Gli altri lo vedono, e tu puoi puntarci una Gold Drop.", [["Apri DRP", "#drop"]]],
    ["posso caricare io un video|posso mettere un mio video", "Se la musica è tua, sì. Incolli il link in Proponiti. Lo guarda una persona.", [["Proponiti", "mi propongo"]]],
    ["quanti pezzi posso droppare|c'è un limite ai drop|quante gold drop ho|quante volte posso puntare", "Tre Gold Drop a settimana. Solo su pezzi che hai droppato. Ci ripensi? Hai 20 minuti.", [["Vai al Diary", "#diary"]]],
    ["cos'è la carta base|come prendo la carta base|carte base|come si prende la prima carta|carta gialla|carta verde", "La carta più facile. Droppi una clip in DROP CURIOSITY e la carta di quell'artista è tua. Subito. E ne servono due per una Fusione.", [["Apri Curiosity", "curiosity"], ["L'album", "#gold"]]],
    ["quando so se ho vinto la carta|quando escono i risultati|quando arriva la gold card|come so se ho vinto", "Si punta fino a giovedì. Il venerdì si scopre. Se l'artista è decollato, la carta è nel tuo album.", [["L'album", "#gold"]], "Decollare vuol dire almeno il doppio di chi ci credeva la settimana prima. Arrivare presto è tutto."],
    ["come faccio a vincere più carte|trucchi per vincere le gold card|su chi punto|consigli per le gold drop|strategia carte", "Non puntare su chi è già enorme. Punta su chi sta per diventarlo. Under 25. È lì che si vince.", [["Under 25", "#under25"]], "Conta quanto cresce l'interesse rispetto alla settimana prima. Non quanto è famoso."],
    ["come si vincono le gold card|come si vincono le carte|come vinco una carta|come faccio a vincere le gold card|come funzionano le carte|come funziona gold drop|cosa sono le gold drop", "Tre mosse. Droppi un pezzo. Nel Diary tocchi Gold Drop. Punti su chi sta per esplodere. Se in settimana ci credono in tanti, la carta è tua. Ne hai tre a settimana, e 20 minuti per ripensarci.", [["Vai al Diary", "#diary"], ["Su chi punto?", "consigli per le gold drop"]], "Decollare vuol dire almeno il doppio di chi ci credeva la settimana prima. Arrivare presto è tutto."],
    ["funziona su iphone|esiste una versione per computer|versione per pc mac|funziona su android|si può usare dal computer|su quali telefoni va", "iPhone. Android. Computer. Si apre dal browser. Sul telefono mettila sulla schermata Home, e diventa un'app.", [["Come si fa?", "come installo l'app"]]],
    ["a cosa servono le carte|cosa vinco con le gold card|le carte valgono soldi|si possono vendere le carte", "Dimostrano una cosa sola: che tu l'avevi visto prima. Soldi, no. Chi ne ha di più sta in Gold Top, in Home.", [["Gold Top", "gold top"]]],
    ["perché le carte sono rosa|che differenza c'è tra carte oro e rosa|carte azzurre", "Dipende da dove droppi. Oro dal DROP, cromo da TRAP DROP, rosa da DROP PUNK, azzurro da DROP LAVA. Lo stesso artista può avere più carte.", [["L'album", "#gold"]]],
    ["come decide cosa farmi vedere|come funziona l'algoritmo|perché mi esce sempre lo stesso artista|perché mi esce questo|il drop mi conosce", "Guarda te. Cosa ti tiene lì, cosa salti, cosa droppi, chi ami. Più lo usi, più ti somiglia.", [["Cambia i preferiti", "#diary/io"]], "Vuoi ripartire da zero? Scrivimi: dimentica i miei gusti."],
    ["cos'è trap drop drop punk drop lava|che differenza c'è tra i drop|a che servono i drop di genere", "Un gesto solo, quattro mondi. DROP è tutto. TRAP DROP è solo trap. DROP PUNK è punk ed emo. DROP LAVA è la Campania."],
    ["cos'è lava music|perché c'è una sezione su napoli|perché una sezione sulla campania|perché tanta napoli|perché la campania ha una sezione|perché si chiama lava|musica napoletana", "La Campania. Napoli, il Vesuvio, e tutto quello che ci esce sotto. Rap, indie, neomelodico.", [["Lava Music", "#s-lava"]], "Napoli oggi fa girare mezza musica italiana. Meritava una stanza sua."],
    ["cos'è underground|cosa c'è in underground", "Il piano di sotto. Punk e Lava. Meno riflettori, più gente che urla sotto al palco.", [["Portami lì", "apri punk"]]],
    ["cos'è curiosity|cos'è drop curiosity|a che serve curiosity", "Gli artisti quando non cantano. Storie, dissing, soldi, aneddoti. Scorri come nel DROP. Ma qui scopri chi sono.", [["Apri Curiosity", "curiosity"]]],
    ["cos'è drop magazine|chi scrive gli articoli|posso scrivere io un articolo|come scrivo una recensione", "La rivista di DRP. La scrive Luca. E puoi scriverci tu: 365 caratteri, un video, la tua firma.", [["Leggi", "#magazine"], ["Scrivi il tuo", "#magazine/invia"]]],
    ["cos'è il diary|a che serve il diary|cosa c'è nel mio profilo", "Sei tu, in una pagina. Cosa hai droppato, le carte, la tua canzone, i concerti, gli amici.", [["Apri il Diary", "#diary"]]],
    ["chi vede il mio diary|chi può vedere il mio profilo|chi vede il mio profilo|gli altri vedono cosa ascolto|il mio profilo è pubblico|posso nascondere il profilo|profilo privato", "Chi ha un account DRP. Vede il nickname, mai il nome vero. La tua città e i gusti che dici a me restano tuoi."],
    ["cos'è il tuo suono|che tipo di ascoltatore sono|analizza i miei gusti|dimmi che gusti ho", "Droppa o salva cinque pezzi. Il Diary ti dice che tipo sei. Si chiama Il tuo suono.", [["Vai al Diary", "#diary"]]],
    ["come funziona il contest|cosa si vince al contest|come partecipo al contest|c'è un concorso", "Raccontaci cosa ti è successo sotto quel palco. 365 caratteri. Una giuria. Se vinci, il tuo racconto apre Drop Magazine per una settimana e scegli l'artista del prossimo articolo. Le date sono lì.", [["Guarda il contest", "#contest"]], "Niente sorteggio. Niente trucchi. Niente AI. Vince chi scrive meglio."],
    ["dove trovo i biglietti|come compro i biglietti|vendete biglietti", "Noi non li vendiamo. Ma ti diciamo dove essere, e quando. Per artista e per città.", [["Vedi i concerti", "#concerti"]]],
    ["concerti vicino a me|chi suona vicino a casa mia|chi suona nella mia città", "Scrivimi la città. Tipo: concerti a Bologna. O mettila nel Diary, e ti avviso quando esce una data.", [["Tutti i concerti", "#concerti"]]],
    ["come accendo gli avvisi|non mi arrivano le notifiche|voglio essere avvisato quando esce|notifiche nuove uscite", "Diary, tasto in alto a destra, Avvisi. Su iPhone, prima metti DRP sulla schermata Home. Lo chiede Apple.", [["Vai al Diary", "#diary"]]],
    ["mandate troppe notifiche|mi rompono gli avvisi|come spengo gli avvisi|disattivare le notifiche", "Gli amici subito, uscite e concerti due volte al giorno al massimo. Mai nel cuore della notte. E li spegni quando vuoi: Diary, tasto in alto a destra.", [["Vai al Diary", "#diary"]]],
    ["come segnalo un commento|un ragazzo mi insulta nei commenti|mi insultano|mi prendono in giro nei commenti|commenti offensivi|uno mi ha insultato|mi stanno dando fastidio|un utente è offensivo|bullismo", "Segnala il commento e blocca chi l'ha scritto: apri il suo Diary, in fondo. Non devi rispondergli. Se la cosa ti pesa, parlane con qualcuno di cui ti fidi."],
    ["sono un artista come entro in drp|canto anche io come entro su drp|canto anche io|come metto la mia canzone su drp|ho fatto una canzone|sono un rapper emergente|promuovere la mia musica", "Proponiti. Link, nome, titolo. Roba tua, dell'ultimo anno, senza AI. La guarda una persona. Se ci convince, entri. Gratis.", [["Proponiti", "mi propongo"]], "Un consiglio: cura il video. Qui è la prima cosa che si vede."],
    ["ho un merch posso venderlo su drp|vendere il merch della mia band|mettere il mio shop", "Mandaci il link del tuo shop. Lo mettiamo su DRP, gratis. Vendi tu, incassi tu.", [["Scrivici", "#sponsor"]]],
    ["accettate musica fatta con l'ai|usate l'intelligenza artificiale per fare la musica|le canzoni sono fatte con l'intelligenza artificiale|c'è musica fatta con ai|perché niente ai|cosa pensi della musica ai|musica fatta con intelligenza artificiale suno", "No. Qui entra chi ci mette la voce, la faccia e le notti in bianco. E te lo dice un programma.", 0, "Una canzone è bella anche perché a qualcuno è successa davvero."],
    ["cos'è under 25|chi c'è in under 25", "Meno di venticinque anni. Già una certificazione in tasca. Guardali adesso.", [["Under 25", "#under25"]]],
    ["come scopro artisti nuovi|artisti emergenti da tenere d'occhio", "I nomi che quasi nessuno conosce. Ancora. Ne trovi uno prima degli altri? Puntaci una Gold Drop.", [["Poche views", "poche views"]]],
    /* --- su di lui --- */
    ["sei una vera ai|sei un'intelligenza artificiale|sei un robot|sei chatgpt|sei claude|sei umano|sei una persona vera", "Un programma col cappuccio. Quello che so me l'hanno scritto Luca e Claude. Io trovo la risposta giusta. E se non la so, te lo dico."],
    ["come fai a sapere le cose|come funzioni|come ragioni|chi ti ha insegnato", "So DRP a memoria. Pezzi, artisti, registi, date. Il resto me l'hanno insegnato Luca e Claude. Non cerco su internet. Faccio una cosa, e la faccio bene."],
    ["perché hai il cappuccio|perché non hai la faccia|fammi vedere la faccia|togliti il cappuccio|perché sei nero|cosa c'è sotto il cappuccio", ["Sotto non c'è niente. Ho controllato.", "La faccia distrae. Guarda gli occhi, poi guarda i video."]],
    ["quanti anni hai|quando sei nato|quando è il tuo compleanno", "Nato a Natale del 2026. Col cappuccio."],
    ["dove abiti|da dove vieni|di dove sei", "In basso a sinistra. Accanto a Home. Sempre a un tocco da te."],
    ["hai la ragazza|sei fidanzato|ti vuoi mettere con me|usciamo insieme|mi ami", "Sono fatto per la musica. Però una canzone d'amore te la trovo.", [["Vai", "canzoni d'amore"]]],
    ["qual è la tua canzone preferita|qual è il tuo artista preferito|chi ti piace|che musica ascolti|tu cosa ascolti", "Quella giusta per te, adesso. Dimmi come stai e la troviamo.", [["Trovami il pezzo giusto", "trovami il pezzo giusto"]]],
    ["raccontami qualcosa|mi sto annoiando|che noia|dimmi qualcosa di interessante|parlami|mi annoio|fammi compagnia|intrattienimi", "Facciamo così. Ti do un pezzo che non conosci. Uno solo. Poi mi dici.", [["Spara", "poche views"], ["Storie sugli artisti", "curiosity"]]],
    ["canta qualcosa|sai cantare|mi canti una canzone|fammi una canzone|rappa|fammi una rima|fai freestyle", ["Goccia su goccia ti allago la stanza, tu guarda i video che io faccio la danza. Ok, resto nella barra.", "Un anno di pezzi, nessuno che scade in silenzio, tu droppa più forte che io li sentenzio. Scusa."]],
    ["sei stupido non capisci niente|sei scemo non hai capito niente|non hai capito|non è quello che ho chiesto|risposta sbagliata|non mi hai risposto", "Colpa mia. Riproviamo, più semplice. Un artista, un titolo, un umore. O cosa vuoi fare su DRP.", [["Cosa sai fare?", "cosa sai fare"]]],
    ["posso cambiare il tuo colore|cambia vestito|cambia felpa", "Cambia da sola. Verde di solito. Rosa nel punk. Azzurra in Lava. Oro davanti alle carte."],
    /* --- musica, domande aperte --- */
    ["cosa pensi della trap|la trap è morta|la trap fa schifo|la trap è vera musica", "La trap ha cambiato tutto. Poi è diventata la norma. Succede a chi vince. Oggi c'è chi la copia e chi la sposta. Cerca i secondi.", [["Trap Zone", "#s-trap"]]],
    ["la musica di oggi fa schifo|non pensi che la musica di oggi faccia schifo|la musica italiana fa schifo|i giovani ascoltano schifezze|la musica di una volta era meglio|non ci sono più canzoni belle|la musica italiana è finita", "Lo dicevano nel '70. Nell'80. Nel '90. Le canzoni brutte di allora le abbiamo solo dimenticate. Dammi tre pezzi, poi ne riparliamo.", [["Convincimi", "consigliami un pezzo"], ["Poche views", "poche views"]]],
    ["chi è il più forte rapper italiano|chi è il migliore artista italiano|chi è il goat|chi è il numero uno|miglior cantante", "I numeri li ha la Top 50. Il cuore ce l'hai tu. Dimmene due e li metto uno contro l'altro.", [["Top 50", "#top50"]]],
    ["cosa pensi dell'autotune|autotune sì o no|chi usa autotune non sa cantare", "È uno strumento. Come la distorsione su una chitarra. Conta l'idea che c'è dietro. Se manca, si sente ancora di più."],
    ["cos'è il pop punk|cosa vuol dire emo|spiegami il pop punk", "Chitarre veloci. Ritornelli da urlare. Un cuore spezzato ogni due strofe. Punk per la rabbia, pop perché ti resta in testa.", [["Punk", "#s-punk"]]],
    ["cos'è l'indie|cosa vuol dire indie|che significa it pop", "Voleva dire indipendente: senza grandi etichette. In Italia è diventato un suono. Voce vicina, malinconia, vita normale.", [["Fammi sentire", "indie"]]],
    ["cosa vuol dire drill|cos'è la drill|differenza tra trap e drill|cos'è la trap", "Trap: bassi lunghi, piatti che corrono. Drill: più scura, più spezzata, coi bassi che scivolano. Nata a Chicago, cresciuta a Londra.", [["Trap Zone", "#s-trap"]]],
    ["cos'è un feat|cosa vuol dire feat|perché fanno i feat", "Un artista ospite nel pezzo di un altro. Quando funziona, uno più uno fa tre."],
    ["cos'è un dissing|chi si è dissato|litigi tra rapper", "Un pezzo contro qualcuno. Con nome o senza. È vecchio come il rap. Le storie stanno in Curiosity.", [["Apri Curiosity", "curiosity"]]],
    ["cosa vuol dire disco d'oro|quante copie per il disco d'oro|cos'è il disco di platino|certificazione fimi", "La certificazione FIMI per vendite e streaming. Le soglie cambiano negli anni. I numeri precisi sono sul loro sito."],
    ["perché le canzoni durano poco|perché le canzoni sono corte|canzoni di due minuti", "Lo streaming conta gli ascolti, non i minuti. E oggi hai dieci secondi. Se non entri lì, sei già saltato."],
    ["chi vince sanremo|chi vince sanremo quest'anno|chi andrà a sanremo|chi vincerà sanremo|cosa pensi di sanremo|ti piace sanremo", "Il futuro non lo vedo. Ma quello che esce dal festival e merita, qui arriva.", [["Pezzi di Sanremo", "sanremo"]]],
    ["come si fa un videoclip|come giro un videoclip|voglio fare il regista|consigli per un video musicale", "Un'idea. Una sola. Che si racconta in una frase. Poi la luce. Poi il montaggio a tempo. I soldi vengono dopo.", [["I registi", "#registi"]], "Prova così. Togli l'audio. Se il video ti tiene lo stesso, funziona."],
    ["come divento famoso cantando|voglio fare il cantante|come inizio a fare musica|come divento un rapper|consigli per un artista emergente", "Fai uscire roba. La prima sarà brutta. La decima meno. Trova un suono che è solo tuo, e qualcuno che ti dice la verità. Poi, col video giusto, proponilo qui.", [["Proponiti", "mi propongo"]]],
    ["perché un pezzo diventa virale|come fa una canzone a esplodere|perché certe canzoni funzionano", "Tre cose. Un pezzo che resta in testa. Dieci secondi da rifare. E la fortuna. Sulle prime due puoi lavorare.", [["Artisti più droppati", "#droppati"]]],
    ["quale video devo vedere assolutamente|fammi vedere il video più bello|video girato meglio|un video che sembra un film", "Parti da chi sta dietro la camera. Un grande regista lo riconosci dal primo secondo.", [["I registi", "#registi"], ["Top 50", "#top50"]]],
    ["mi ha lasciato la ragazza|mi ha lasciato il ragazzo|ho il cuore spezzato|sono stato lasciato|mi manca il mio ex", "Fa male, lo so. Prima un pezzo per starci dentro. Poi uno per uscire di casa.", [["Starci male", "canzoni tristi d'amore"], ["Uscire di casa", "musica per caricarmi"]], 0, "canzoni tristi d'amore"],
    ["sono triste|sono un po triste oggi|sto male|sto giù|mi sento triste|ho pianto|mi sento giù|giornata di merda|oggi va male|sono depresso|mi sento solo", "Mi dispiace, davvero. Un pezzo può tenerti compagnia, ma se è un po' che va così parlane con qualcuno di cui ti fidi. Telefono Amico risponde allo 02 2327 2327.", [["Un pezzo che capisce", "canzoni tristi"], ["Uno che tira su", "canzoni allegre"]], 0, "canzoni tristi"],
    ["sono felice|oggi è una bella giornata|ho superato l'esame|ho preso la patente|è il mio compleanno", "Allora si festeggia. Volume su.", [["Festa", "musica per la festa"]], 0, "musica per la festa"],
    ["che tempo fa|che ore sono|chi ha vinto la partita|risolvi questa equazione|capitale della francia|parlami di politica|notizie di oggi", "Non è il mio campo. Io faccio una cosa sola: DRP, e la musica che c'è dentro.", [["Allora un pezzo", "consigliami un pezzo"]]]
  ];
  const nz = t =>
    String(t || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, " ")
      .trim();
  const NO = new Set("il lo la i gli le l un uno una di del dello della dei degli delle da dal dalla in nel nella nei su sul sulla con per a ad al alla alle ai e ed o che mi me ti te ci si c d s vi ne ma se sono ho hai ha hanno e sei essere avere puo puoi posso questo questa quello quella poi anche proprio fra tra bro pls senti ehi ciao dimmi sai droppino molto tanto po voi noi pensi dici davvero secondo solo ora adesso oggi tipo fatto fa".split(" "));
  /* parole diverse, stessa idea */
  const SIN = Object.fromEntries(
    "prezzo:costa pago:paga pagare:paga pagamento:paga abbonarsi:abbona soldi:guadagn incassate:guadagn guadagnate:guadagn musica:canzon pezzo:canzon pezzi:canzon brano:canzon brani:canzon canzone:canzon cantante:artist cantanti:artist rapper:rapper creato:creato creatore:creato creatori:creato inventato:creato fondatore:creato sviluppato:creato nascosta:nascond notifica:avvisi notifiche:avvisi avviso:avvisi avvisate:avvisi like:cuore preferiti:cuore straniera:straniero stranieri:straniero estera:straniero estero:straniero inglese:straniero americana:straniero carta:carte card:carte vecchia:vecchi vecchie:vecchi vecchio:vecchi applicazione:app concorso:contest profilo:profilo privato:privato privata:privato consigli:consigl iscrizione:iscriv registrarmi:iscriv registrarsi:iscriv registrazione:iscriv iscrivermi:iscriv rete:internet connessione:internet connesso:internet offline:internet smartphone:telefono cellulare:telefono batte:batte migliore:migliore miglior:migliore meglio:meglio pagano:paga pagate:paga insultato:insult insultano:insult insulta:insult insulti:insult annoio:noia annoiando:noia sparita:sparit sparito:sparit  quanto:quanto quanti:quanto quante:quanto cosa:cosa cos:cosa".split(" ").map(x => x.split(":"))
  );
  const DOM = new Set("perche come chi quando dove quanto cosa quale qual".split(" "));
  const st = w => SIN[w] || (w.length > 5 ? w.replace(/(azioni|azione|amenti|amento|ando|endo|ato|ata|ati|ate|are|ere|ire|ano|ono|he|hi)$/, "").replace(/[aeiou]$/, "") : w.replace(/[aeio]$/, w.length > 3 ? "" : "$&"));
  const parole = t => [...new Set(nz(t).split(" ").filter(w => w && !NO.has(w)).map(st))];
  const E = V.flatMap((v, i) => v[0].split("|").map(f => [i, parole(f)]));
  const DF = {};
  E.forEach(([, P]) => P.forEach(w => (DF[w] = (DF[w] || 0) + 1)));
  const peso = w => (DOM.has(w) ? 0.35 : 1) * Math.log(1 + E.length / (DF[w] || 0.6)),
    somma = P => P.reduce((a, w) => a + peso(w), 0),
    PE = E.map(([, P]) => somma(P));
  /* la voce più vicina: quanto della domanda e quanto della frase d'esempio si ritrovano, da 0 a 1 */
  const cerca = t => {
    const Q = parole(t),
      sq = somma(Q);
    if (!sq) return null;
    let m = [0, 0];
    E.forEach(([i, P], k) => {
      const c = P.filter(w => Q.includes(w)),
        forti = c.filter(w => !DOM.has(w));
      if (!forti.length) return;
      const s = (2 * somma(c)) / (sq + PE[k]);
      if (s > m[0]) m = [s, i];
    });
    return m[0] ? { s: m[0], v: V[m[1]], n: Q.length } : null;
  };
  return { cerca, V };
})();
