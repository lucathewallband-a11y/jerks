# DRP

La musica italiana nuova. Ogni pezzo ha il suo tempo, poi scade.
App web (si installa dalla schermata Home), online su https://lucathewallband-a11y.github.io/jerks/

HTML, CSS e JavaScript senza framework e senza build: quello che c'è su `main` è quello che va online, con GitHub Pages. Non c'è un server nostro da tenere acceso.

```
telefono (sw.js tiene la copia) ── GitHub Pages: pagina, codice, .json
   ├── Firebase: accesso con Google e Firestore, difeso da firestore.rules
   ├── Cloudflare Worker drp-subito: avvisi in tempo reale
   └── YouTube: solo il player ufficiale
GitHub Actions (aggiorna/) ── legge YouTube, scrive i .json su main, manda gli altri avvisi
```

## Cosa va online da solo e cosa no

| Pezzo | Come va online |
| --- | --- |
| App e dati | Da soli, appena il commit arriva su `main` |
| `firestore.rules` | **A mano**, dalla console di Firebase, sempre il file intero di `main` |
| `subito/subito.js` | **A mano**, da Cloudflare |
| `prove/` | Non le lancia nessun workflow: vanno fatte a mano prima di unire |

## Dove stanno i dati degli utenti

Su **Firebase** (progetto `jerks-app`), mai su GitHub. Accesso con Google, dati su Firestore.

| Chi | Dove sono i suoi dati | Se cancella e reinstalla l'app |
| --- | --- | --- |
| Entra con Google | Firestore, con una copia sul telefono | Rientra con lo stesso account e ritrova tutto. Gli avvisi vanno riaccesi |
| Non entra | Solo sul telefono (`localStorage`, chiavi `jerks-...`) | Li perde |

| Raccolta | Cosa contiene |
| --- | --- |
| `users/{uid}` | Preferiti e brani droppati (privati) |
| `memoria/{uid}` | Gusti del DROP, video visti, video a metà, preferenze di Droppino, carte già scoperte, "I miei concerti" con racconti e voti, la città (privati) |
| `profiles/{uid}` | Diary: nickname, foto, artisti preferiti |
| `nomi/{nickname}` | Nickname unici: di chi è ogni nome, senza badare a maiuscole, accenti, spazi, punti e trattini. Si scrive insieme al profilo, lo controllano le regole. Da togliere quando si cancella un account |
| `vostri/{uid_giorno_artista}` | "I vostri concerti": solo quello che uno sceglie di mostrare. Senza voti è anonimo a schermo, coi voti è una recensione col nickname. Da togliere quando si cancella un account |
| `commenti/{id}` | Commenti sotto a video (`v:`), articoli (`m:`) e recensioni (`c:`). L'id comincia col tempo al contrario, così i primi letti sono i più nuovi. Da togliere quando si cancella un account |
| `cuori/{commento}_{uid}` | I cuori ai commenti, uno a testa. Il totale è `h` dentro al commento e si scrive insieme. Da togliere quando si cancella un account |
| `ritmo/{uid}` | Freno contro lo spam dei commenti (uno ogni 5 secondi, 100 al giorno) e quando uno ha letto le risposte |
| `follow`, `blocchi` | Chi segue chi, chi ha bloccato chi |
| `gold` | Puntate settimanali di Gold Drop |
| `curio` | Non più usata (dal 31 dic 2026): le vecchie puntate Curiosity. Le carte base si prendono droppando una clip, stanno in `users.dr` e, per gli altri, in una riga di `profiles.dr` |
| `board` | Chi droppa di più |
| `avvisi/{uid}` | Avvisi accesi, città, telefoni |
| `proposte`, `reports` | Cassetta dei suggerimenti, segnalazioni |
| `candidati` | "Proponiti a DRP": video mandati dagli artisti, in attesa, accettati o no |
| `accettati` | I video accettati, senza dati di chi li ha mandati. Pubblica: la legge `proposti.py` |
| `articoli` | Articoli mandati a Drop Magazine e racconti dei contest: in attesa finché l'account di DRP non li mette online |
| `doni` | Carte regalate dall'account di DRP |
| `carte` | Registro delle carte di ognuno, per gli scambi. Le Gold nuove le scrive solo GitHub (`aggiorna/carte.py`), dall'app si possono solo spostare. Carte base e Fusioni, che non hanno limite, ce le mette l'app (`scBasi` in `account.js`), solo tra quelle elencate in `pubblico/basi` |
| `scambi` | Scambi tra due amici, in pari per somma delle gocce: Gold contro Gold, base contro base, Fusione contro Fusione. Fuori solo Leggendarie e Platinum. Il controllo è tutto in `firestore.rules` |
| `comandi` | I comandi del backoffice. Li scrive solo l'account di DRP, li legge chiunque (GitHub, senza chiavi): solo video, artisti e banner, mai dati di chi usa DRP |
| `schizzo/{uid}` | Chi è stato fermato dal guardiano: 1 = fermo 24 ore, 2 = account eliminato. Lo leggono il proprietario e l'account di DRP |
| `addii/{uid}` | Chi ha toccato "Cancella l'account" nel Diary: l'app toglie subito profilo, commenti, recensioni, articoli e accesso, il resto lo toglie `schizzo.py` al primo giro, e poi anche questa riga |
| `stato`, `pubblico` | Servizio: chiave degli avvisi (segreta) e chiave pubblica |

Chi può leggere e scrivere cosa lo decide [`firestore.rules`](firestore.rules). Il file nel repo è una copia: dopo una modifica va pubblicato dalla console di Firebase. La configurazione Firebase che si legge nella pagina è pubblica per natura, non è una chiave.

## A cosa servono i workflow

Sono il nostro back-end: lavori a orario su GitHub Actions, gratis, senza chiavi e senza intelligenza artificiale.

| Workflow | Quando | Cosa fa |
| --- | --- | --- |
| [`aggiorna.yml`](.github/workflows/aggiorna.yml) | Due volte l'ora | Musica nuova dai feed ufficiali, link da condividere, concerti. Il primo lancio dalle 15:14 fa anche il giro totale (a mano: **Run workflow** con la spunta): mi piace di tutti i brani, durate, video spariti |
| [`avvisi.yml`](.github/workflows/avvisi.yml) | Due volte al giorno; ogni 5 minuti per le richieste di seguirsi e le risposte ai commenti | Notifiche push. Entra in Firestore con un permesso temporaneo di Google (Workload Identity Federation). Nei due giri grandi cancella anche i dati degli account eliminati da 7 giorni (`schizzo.py`). **Non rinominare il file:** il permesso vale solo per lui |
| [`tour.yml`](.github/workflows/tour.yml) | Una volta al giorno | Segna in `tour.json` quali pagine di concerti sono cambiate |
| [`amano.yml`](.github/workflows/amano.yml) | Quando serve | I comandi per chi gestisce DRP |

GitHub può ritardare o saltare un giro: il successivo recupera. Se un giro fallisce diventa rosso nella scheda Actions.

`subito/` è un piccolo servizio su Cloudflare Workers. Fa leggere a un'AI gratuita (Workers AI) i testi che la lista di Skizzo lascia passare (`POST /schizzo`): può fermarli, mai bannare, e se tace il testo parte. E manda subito gli avvisi dei drop degli amici, delle richieste di seguirsi e delle risposte ai commenti. Di notte, dall'1 alle 9, li tiene in fila e li manda dopo; la fila la svuota un timer ogni 5 minuti. Non ha chiavi per Firestore: usa il gettone di chi chiama, quindi vede solo quello che le regole permettono a lui. Non si aggiorna da solo: se `subito.js` cambia va ripubblicato. Se non risponde ci pensa `avvisi.yml`.

## Gestire DRP dal telefono

Dal **backoffice** (tasto nel Diary dell'account di DRP). Se non va: **Actions > DRP: comandi a mano > Run workflow**, con gli stessi comandi.

**Concerti:** modifica [`aggiorna/concerti.txt`](aggiorna/concerti.txt) (matita su GitHub). Il formato è in cima al file. L'app si aggiorna da sola; se una riga è sbagliata il giro diventa rosso, dice quale, e online resta la versione di prima.

**Brani in dubbio:** sono elencati in cima alla pagina di ogni lancio di "DRP si aggiorna da sola".

## Come il DROP sceglie i video

**Selezione di DRP più i gusti di chi guarda.** Non è un algoritmo neutro: cosa può uscire lo decide DRP, i gusti cambiano solo l'ordine.

1. **La selezione.** `app.js` toglie gli artisti esclusi (`MAI`, `VIA`) prima di chiamare l'algoritmo: nessun gusto li può far tornare. Gli artisti di riferimento (`CUORE`, `CUOREPK`) pesano 1,8 volte gli altri e aprono il DROP.
2. **I segnali.** Quanto resti su un video, se lo salti subito, se ci torni, se gli dai un cuore o lo droppi: ogni azione diventa un voto da -1 a 1.
3. **I gusti.** Ogni voto sposta il punteggio dell'artista e del genere, da -3 a 3. I segnali vecchi sbiadiscono man mano che ne arrivano di nuovi.
4. **La somiglianza.** Un video sale se piace il suo artista, chi canta con lui, il suo genere o il suo umore. È un sorteggio pesato, non una classifica.
5. **La sorpresa.** Un video ogni quattro è di un artista mai incontrato (ogni due, tre o sei, secondo le risposte d'ingresso).
6. **Mentre scorri.** A ogni video la fila si rifà dal secondo successivo in poi (il primo è già pronto nel player).
7. **Le cinque domande.** Chi si iscrive risponde a cinque scene (`benvenuto.js`), uguali per tutti e senza voti. Ogni risposta è una spinta leggera a generi e umori (`RISPOSTE` in `gusti.js`): poi conta quello che guarda.

I pesi sono tutti in cima a [`gusti.js`](gusti.js), in `PESI`. L'ispirazione è [come TikTok racconta il suo](https://newsroom.tiktok.com/en-us/how-tiktok-recommends-videos-for-you/). Manca "chi ti somiglia guarda anche questo": serve molta più gente, e si aggiungerebbe come un'altra voce in `punti()`.

**Dati.** Si salvano solo i punteggi di artisti e generi, mai quali video hai guardato o per quanto. I secondi li conta l'orologio dell'app, non il player: le regole di YouTube vietano di ricavare statistiche dai suoi dati. Niente premi per chi guarda di più.

## Cosa c'è nel repo

| File | Cosa |
| --- | --- |
| `index.html` | La pagina: struttura, versione, richiesta dei dati |
| `app.js`, `stile.css` | L'app: Home, DROP, ricerca, Diary, player. Qui stanno gli artisti esclusi (`MAI`, `VIA`) e chi ha chiesto di uscire (`TOLTI`, lo scrive `aggiorna/ritira.py`: Actions > "DRP: comandi a mano" > "Artista che chiede di uscire") |
| `sistema.css` | Il sistema grafico comune: misure, titoli, schede, tasti, finestra del video, barra laterale sul computer. Si carica dopo `stile.css` |
| `regalo.js`, `regalo.css` | La carta in regalo per il 2027: chi si è iscritto prima di mezzanotte ne sceglie una (Gold, Trap, Punk, Lava) fino al 6 gennaio. Il biglietto `regali/{utente}` lo prepara `aggiorna/regalo.py`, lo usa `rgEntra` in `account.js` insieme alla carta in `doni`; finestra e attesa in `zapOro.regalo` (`app.js`). Finita la festa si può togliere tutto |
| `segreti.js`, `segreti.css`, `segreti/` | I sette easter egg: pagina `#segreti`, guscio che si apre, quattro scene. Conto, salvataggio (`memoria`, voce `uo` di `p`) e inneschi stanno in app.js (`DRPUOVA`); si azzerano il 1° gennaio |
| `tasti.js` | I tasti DROP di vernice viva e lo scoppio che apre il DROP. Senza webgl2 restano quelli disegnati in sistema.css |
| `metallo.css`, `metallo.js` | La grafica di metallo (sfumature, cromo, fondo che cambia colore scorrendo). Per tutti: vale con la classe `metallo` su `<html>`. Si carica dopo `sistema.css` |
| `liquido.js`, `liquido.css` | La vernice dell'intro su fondo, carte di Drop Magazine, numeri dei più droppati e pannelli. Si carica dopo `tasti.js`, da cui prende la vernice. Disegna anche il contorno delle immagini (colore per sezione in `TINTE`, oro, cromo e bronzo per il podio di Gold Top; altrove si chiede con `data-lq="verde"` sull'elemento, `data-lqg="1"` per le gocce lunghe) e i numeri della Top 50 |
| `tasti/` | Le gocce lucide dei tasti DROP, una per colore. Stile comune in fondo a `sistema.css` |
| `grana.png` | Grana finissima sopra alle luci sfumate (sistema.css), evita le righe nelle sfumature scure |
| `nere.json` | Quanto ingrandire le copertine con le bande nere (lo fa `aggiorna/nere.py`) |
| `lancio.js`, `lancio.css` | Le prime schermate della Home, una cosa alla volta (`.lan`): la goccia grande coi pezzi veri dentro, verde la musica e gialla i fatti. Usa la vernice di `tasti.js` |
| `volti.json` | Dove sta il volto nelle copertine degli ultimi tre mesi (lo fa `aggiorna/volti.py`): nella goccia grande entrano solo quelle |
| `regole.html` | "La Bibbia di DRP": tutte le regole per chi la usa. Se cambia una regola nel codice (carte, livelli, limiti) va cambiata anche lì |
| `condizioni.html`, `privacy.html` | Condizioni d'uso e privacy. Ogni dato nuovo che si salva va scritto nella privacy prima di pubblicare |
| `backoffice/` | Il backoffice (pagina `backoffice/`, tasto nel Diary dell'account di DRP): cose da decidere, musica, persone, registro delle mosse, stato dei giri. Non contiene dati: li danno le regole di Firestore solo a quell'account. Proposte, commenti e articoli li cambia subito; quello che sta nei file del repo lo chiede con un comando in `comandi`, che `aggiorna/ufficio.py` esegue al giro dopo e sa disfare. Fuori apposta: "Artista che chiede di uscire", che cancella i volti e non si annulla |
| `avatar.js`, `skate/avatar-*.webp` | I cinque skater come immagine del profilo. Chi ne ha uno trova nel suo DROP un tasto con la sua mossa (`scegli`, provata da `prove/avatar.test.js`): decide solo il prossimo video, non tocca gusti, carte o classifiche |
| `gusti.js` | L'algoritmo del DROP: solo calcoli, senza pagina né rete |
| `benvenuto.js`, `benvenuto.css` | Le cinque domande a chi si è appena iscritto. Si caricano solo in quel momento |
| `giro.js`, `giro.css` | Il giro guidato del DROP (`window.DRPGIRO(passo)` in app.js): un tasto alla volta, una goccia e una frase corta, mai sopra al video. Mentre è aperto `body` ha la classe `dgiro` |
| `affinita.js` | Quanto si somigliano i gusti di due utenti, da 0 a 100: artisti preferiti, generi, drop della settimana. Solo calcoli, pesi in cima. La lista "Chi ti somiglia" la legge `account.js` |
| `pulito.js` | Skizzo, il guardiano: le frasi vietate divise per motivo, e i trucchi per scriverle di nascosto (numeri, spazi, altri alfabeti, al contrario). Livello 2 = autoban, 1 = non parte e basta. Una frase va al livello 2 solo se non ha usi innocenti. Gli autoban li scrive `account.js`, li fanno valere le regole Firestore (`libero`) |
| `prove/` | Prove automatiche: `node --test prove/*.test.js` |
| `NOTE` in `giocosuoni.js` e `skate.js` | Le note di ogni suono dei giochi (0 = Do): il codice sposta il suono sull'accordo della musica che gira sotto. Un suono nuovo va aggiunto lì; `prove/armonia.test.js` li prova tutti su tutti gli accordi e si ferma se uno esce di tonalità |
| `account.js` | Tutto quello che parla con Firebase: accesso, preferiti, profili, amici, avvisi |
| `commenti.js` | I commenti: sotto ai video, nel DROP, in Curiosity, nel Magazine, sulle recensioni, e l'attività nel Diary. I dati li prende da `account.js` (`zapCm`). Nel DROP il foglio sta sotto al video, mai sopra: lo vieta YouTube |
| `intro.js`, `intro.css`, `intro/` | L'animazione di apertura: un film muto girato in 3D (`tel.mp4` in piedi, `pc.mp4` sdraiato), il suo primo fotogramma, la scena ferma per chi blocca i video e l'anello di vernice che si apre sulla Home. Se il film non arriva in tempo parte il logo semplice. Rifatto un file, va cambiata la sua impronta in `IMPR` |
| `trailer.js`, `trailer.css`, `trailer/` | Il trailer della storia: parte al posto dell'intro la prima volta che si apre DRP (muto, "Audio" lo accende), poi resta in testa alla Home. `trailer/index.html` è la pagina del link da mandare, e vive da sola. Cambiato il film: alzare `?v=` in `trailer.js` e in `trailer/index.html` |
| `ciao.js`, `ciao.css` | La sigla di chiusura: "Chiudi app", le due goccine appese in Home tra Punk e Lava |
| `schizzo.js` | La scena di Skizzo che copre la frase con una pennellata, a tutto schermo (immagini in `skizzo/`). Contiene anche la casellina "Chiedi a Skizzo" (`zapCasella`), che legge un testo prima che parta. La carica `app.js` (`zapFuria`) solo quando serve; senza, resta il foglio semplice |
| `goccia.js`, `goccia.css`, `sapere.js` | Droppino, l'assistente. In `sapere.js` ci sono le domande che conosce e le risposte. Niente intelligenza artificiale: riconosce le parole |
| `giocostagione.js` | La stagione di "Drop the silence": la stessa partita della classica (stesso `giocoregole.js`, stesso `gioco.js`: una modifica là vale per tutte e due), col mazzo da 50 carte costruito dall'utente con le carte del suo album (più quelle prestate) e la mano che resta. Qui ci sono il mese, le dieci date, il viale d'ingresso, la schermata del mazzo e le carte in palio; le regole del mazzo e quanto si indurisce ogni data sono `STAG` in `giocoregole.js`. Chi vince la decima data sceglie una delle tre carte del mese (`stagioni.json`: le sceglie `aggiorna/stagioni.py` tra chi ha un album ufficiale dell'ultimo anno, e un mese cominciato non cambia più). |
| `gioco.js`, `giocoregole.js`, `gioco.css`, `gioco/` | "Drop the silence" (`#gioco`), il gioco di carte a turni sotto al banner in alto. `giocoregole.js` = solo regole (carte, nemici, mappa, battaglia), senza pagina, provate da `prove/gioco.test.js`, che gioca partite intere e dice quanto è difficile (`GIRI=300`). `gioco.js` = scena e tocchi. `giocogoccia.js` = la mappa a goccia, `giocoacqua.js` = l'acqua dei 25 minuti (`TEMPO`), `giocosuoni.js` = musica, note accordate e melodia delle mosse; il bonus Attiva DROP è `TURBO`. Si scaricano solo aprendo il gioco. Le carte sono quelle dell'app (`DRPGIO` in `app.js`), quindi un artista ritirato sparisce anche da qui. La partita sta in `memoria`, dentro a `p`, voce `gi`. Per ora lo vede solo l'account di Luca: `GIOTUTTI` in `app.js`. I nemici sono modelli nostri (Blender) Il link da dare a chi lo prova è `silence/` (porta a `#silence`): si gioca senza account e la porta in Home compare solo a chi lo ha aperto. |
| `skate.js`, `skategiro.js`, `skatetizi.js`, `skate.css`, `skate/` | "Skate Drop" (`#skate`), il gioco degli skater sotto ai tasti DROP. `skategiro.js` = solo regole, provate da `prove/skate.test.js`; `skatetizi.js` = i personaggi, pupazzi 3D tagliati a pezzi e animati sulla tela; `skate.js` = fuga, corsa verso casa, musica a strati e carta vinta (una a settimana per skater, salvata con quelle di "Drop the silence"). Si scaricano solo aprendo il gioco. |
| `trapten.js`, `traptenstagione.js` (la season: dieci date su una gradinata di casse, carta del mese), `traptenregole.js`, `trapten.css`, `ten/` | "Trap Ten" (`#trapten`), il gioco di Trap Zone: coppie di numeri uguali o che fanno 10. `traptenregole.js` = solo regole e i muri dei 200 livelli e le strade della mappa, provati da `prove/trapten.test.js`; i suoni sono quelli di `giocosuoni.js` |
| `aiutanti.js` | I due assistenti in Trap Ten e Skate Drop: guardano, lasciano cadere una goccia, saltano per primi. Solo immagine, nessuna regola; i giochi vanno anche senza. Non entrano in Drop the silence |
| `doppioni.js` | La vita extra di Skate Drop e Trap Ten: il tasto e la scelta del doppione da bruciare. Quali doppioni ci sono e dove si salvano: `app.js`, "I DOPPIONI" |
| `gara.js` | La forza in Gold Top: il voto di ogni partita, i livelli, la fila di quelle da mandare. La riga è `forza/{utente}` in Firestore, la scrive `fzManda` in `account.js`; gli stessi limiti stanno in `firestore.rules`. Prova: `node --test prove/gara.test.js` |
| `giococonta.js`, `schede.js`, `schede.css`, `aggiorna/silence.py` | Le statistiche del gioco: a partita finita parte una riga anonima (`silence` in Firestore, anche senza account), `silence.py` le somma da `avvisi.yml` e scrive solo percentuali in `pubblico/silence`. Alla prima apertura ogni dispositivo manda anche le partite che aveva già nel registro (`r` 1 e 2), senza carte; i doppioni li toglie `silence.py`. `aggiorna/silence-video.json` = partite di prima del conteggio lette da un video. `giocosim.json` = partite simulate dal computer, tenute a parte. `schede.js` è la sezione delle carte (`#carte`: cerca, filtri, scheda, confronto; "DRP CARD", nome in `NOMESEZ`, app.js, logo `oro/drpcard.webp`). `giocoforza.json` = quanto fa vincere davvero ogni carta (stessa battaglia con e senza, per personaggio e per mazzo): da lì vengono i voti di "Più forti" e "Quale prendo?". Se cambiano i numeri di una carta in `giocoregole.js` il suo voto sparisce finché non si rifà la misura (`prove/gioco.test.js` lo segnala). Prova: `prove/silence.test.py` |
| `album.js`, `album.css`, `album.json` | Il mio album (`#gold`): capitoli, pagine da nove tasche che si girano, posti vuoti di chi manca, la carta vinta che va al suo posto. Quali carte ci sono lo dice `app.js` (`albPosti`, `DRPALBD`). Una carta è artista + materiale (`oroK`, "Geolier|lava"): il materiale lo decide il DROP da cui si droppa (`kTutte`, `kDrop` in `app.js`). `album.json` dà a ogni artista un posto fisso: i nomi nuovi li aggiunge in fondo `aggiorna/comune.py`, mai riordinarlo. In `album.css` anche "Collezionale tutte" in Home (`#cadp`, `drawCat` in `app.js`): dieci carte per categoria, Leggendarie col conto alla rovescia legato ai segreti |
| `nastro.js`, `nastro.css` | DROP CURIOSITY chiuso per 15 minuti dopo tre KEEP CALM! in 5 minuti: il nastro sul tasto in Home, la pagina con lei che spiega e il conto. Il conto sta in app.js (`DRPNAS`, `jerks-kc`) |
| `auguri.js`, `auguri.css`, `anno/` | Banner di buon anno 2027 in cima alla Home: scena WebGL coi numeri in 3D (`anno/l-*` immagini, `anno/n-*` normali, `anno/m-*` sagome delle foto); toccare un artista apre il DROP con solo la sua roba (`soloDrop` in app.js): si spegne da solo il 2 gennaio, poi si può togliere |
| `droppina.js`, `droppina.css` | Droppina, l'assistente di DROP CURIOSITY. Risponde solo con le clip di `curiosity.json`: non afferma niente di suo sugli artisti. Dalla Home entra con la scena di liquido (`goccia-liquido.js`, `TUFFO`) che si apre su DROP CURIOSITY, poi le sue gocce spiegano audio, scorri e Droppa |
| `linguette.js` | I capitoli dell'album: gocce 3D e colata viva su quello scelto. La carica `app.js` alla prima apertura dell'album |
| `inviato.js` | La conferma dipinta di ogni invio (commento, recensione, carta donata...). La chiama `account.js` con `inviato("...")` solo dopo il sì di Firestore. Mai sopra a un player |
| `scambi.js`, `scambi.css` | Il tavolo degli scambi di carte: due vasche di vernice, il livello sono le gocce. Si carica quando lo apri; i dati li dà `account.js` (`DRPSCD`) |
| `inchiostro.js` | Le animazioni di Drop Magazine: l'entrata con la goccia e quelle di Ultimo, Olly e 22simba |
| `sw.js` | Copia sul telefono e notifiche |
| `contenuti.json` | Tutti i video (`uscita` decide quando scadono) |
| `mipiace.json` | NON è nel repo e non deve tornarci (`.gitignore`): mi piace e visualizzazioni di YouTube, che le sue regole vietano di tenere oltre 30 giorni. I workflow se lo passano con la cache di GitHub; `aggiorna/numeri.py` ne mette una copia sempre riscritta in Firestore (`pubblico/numeri`), da dove la legge l'app |
| `catalogo.json` | `contenuti.json` messo per colonne, con due scelte che dipendono dai numeri (`due` = dura due anni, `gr` = sopra la soglia di Drop Lava) ma senza i numeri: è quello che scarica l'app e pesa quasi la metà. Lo rifà `versione.py`, mai a mano |
| `contest.json` | Contest e giveaway (pagina `#contest`). `[]` = nessuno attivo. Senza `inizio` il contest è "In arrivo" e nessuno può partecipare: per dare il via si scrive la data (`"inizio": "AAAA-MM-GG"`) e basta, poi dura 20 giorni e si chiude da solo. Campi scritti in `app.js`, sopra a `ctNotte`. Il testo intero delle regole sta in `regolamento.html` |
| `curiosity.json` | DROP CURIOSITY, la parte Curiosity in Home e le pagine `#curiosity-tutte` e `#cu-...` (Shorts, Long, live su Twitch, argomento, artista, genere): clip sugli artisti, non sui brani, fino a 4 anni fa. Restano fuori da DROP normale, classifiche, gusti e ricerca. Le nuove le aggiunge `aggiorna/curiosity.py`; si può correggere a mano |
| `concerti.json`, `v/` | Generati dai workflow, non modificarli a mano |
| `privacy.html`, `regolamento.html`, `404.html` | Privacy, regolamento dei contest, pagina per i link sbagliati |
| `oro/`, `merch/`, `goccia/`, `contest/`, `sfondi/`, `font/` | Immagini e caratteri. In `oro/` le foto delle carte, elencate in `oro.json` |
| altri `.json` | Sezioni curate a mano: registi, magazine, Under 25, trap, shop... |
| `aggiorna/` | Gli script dei workflow |

| Script | Cosa |
| --- | --- |
| `aggiorna.py` | Il giro della musica. Prova senza scrivere: `python3 -B aggiorna/aggiorna.py --prova` |
| `argomenti.py` | Argomento e genere di ogni clip di Curiosity, dalle parole del titolo. Una riga corretta a mano si blocca con `"fisso": 1` |
| `curiosity.py` | Clip nuove per Curiosity dai canali di podcast, radio e streamer, e via quelle sparite o con più di 4 anni. Prova: `--prova` |
| `talenti.py`, `crediti.py` | Talent scout: ogni mattina dopo le 9:05 cerca su tutto YouTube i pezzi nuovi girati o prodotti da chi sta in `registi.json` e `produttori.json` (al massimo 30 ricerche al giorno, tutti i nomi in tre o quattro giorni). Entra da solo solo chi DRP conosce già, col credito scritto e un videoclip italiano sul canale suo o della sua etichetta; gli artisti nuovi li approva Luca nel backoffice; chi è entrato, grazie a chi, e i casi in dubbio stanno in `talenti.json`. Aggiunge anche i crediti nuovi ai due elenchi. Prova: `--prova` |
| `youtube.py`, `titoli.py`, `comune.py` | Feed di YouTube, lettura dei titoli, pezzi condivisi |
| `ufficiale.py` | YouTube Data API con un permesso temporaneo di Google, senza chiavi. Il permesso vale solo per `aggiorna.yml` su `main`: **non rinominare il file**. Fa anche da riserva quando YouTube non dà i feed ai computer di GitHub. Se manca si usano solo i feed |
| `schizzo.py` | Cancella i dati degli account eliminati da Skizzo, 7 giorni dopo |
| `concerti.py`, `link.py`, `tour.py`, `avvisi.py`, `amano.py` | Uno per lavoro |
| `ufficio.py`, `ufficio.json` | Esegue i comandi del backoffice (togli, correggi, segui, escludi, scarta, banner, annulla) e ricorda com'è andata e come tornare indietro. Prova: `prove/ufficio.test.py` |
| `proposti.py` | "Proponiti a DRP": mette nell'app i video accettati da Luca e scrive in `proposti.json` com'è andata |
| `controllo.py` | L'allarme: lancio rosso, una o due volte al giorno, se la musica è ferma da un giorno o il giro totale da due |
| `versione.py` | Alza la versione dell'app, rifà `catalogo.json` e le impronte dei file: dal telefono si riscarica solo quello che è cambiato |
| `salva.sh` | Commit su `main` e pubblicazione, usato dai workflow |
| `canali.json`, `etichette.json`, `salta.json` | Artisti seguiti e canali di etichette e produzioni (si allungano da soli nel giro totale), video e canali da non far entrare |

## Regole da sapere prima di modificare

- **Versione:** dopo ogni modifica all'app (codice o `.json`) lanciare `python3 -B aggiorna/versione.py`, altrimenti chi ha già l'app resta alla versione vecchia. I workflow lo fanno da soli.
- **Contest con un premio che vale soldi:** mai senza controllo. In Italia può farli solo chi è iscritto al Registro delle imprese (DPR 430/2001 e FAQ 3 del Ministero), con comunicazione, cauzione e notaio; i buoni TicketOne in un contest vogliono un accordo scritto con TicketOne. Mai premi per chi guarda, mette mi piace o si iscrive su YouTube.
- **Lanci rossi:** su Actions un lancio diventa rosso (e GitHub manda una mail) solo se c'è qualcosa da sistemare. Se YouTube, Google o la rete non rispondono, resta un avviso giallo e ci riprova il lancio dopo.
- **`main` si muove da solo:** ripartire sempre dall'ultima versione.
- **Provarla sul computer:** `python3 -m http.server` nella cartella, poi http://localhost:8000
- **YouTube:** solo player ufficiale, feed pubblici, oembed e Data API. Niente lettura automatica delle pagine.

## Diritti

© 2026 Luca Leombruno, tutti i diritti riservati. Il codice si può leggere, non riusare: vedi [`COPYRIGHT.md`](COPYRIGHT.md).
