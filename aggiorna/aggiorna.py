# DRP si aggiorna da sola: legge i feed ufficiali dei canali in canali.json e aggiunge a contenuti.json la musica appena uscita.
# La lancia GitHub due volte l'ora (.github/workflows/aggiorna.yml). Uso a mano: python3 aggiorna/aggiorna.py [--prova]
# REGOLA DI LUCA (2 gen 2027): entra da solo quello che è sicuro al 99%, il resto lo decide lui. Nel dubbio NON aggiunge: il video va tra i "dubbi" di talenti.json
#   col motivo, e nel backoffice Luca preme Approva (entra con proposti.py) o Scarta (va in salta.json). Sicuro = canale ufficiale che seguiamo, artista e titolo
#   chiari, tra 75 secondi e 20 minuti, si vede in Italia, niente esclusi, niente AI, non una ristampa. Quello che di sicuro non è un brano si butta e basta.
# IL GIRO TOTALE, una volta al giorno dalle 15:14: con l'accesso ufficiale (ufficiale.py) rilegge mi piace e views di TUTTI i brani, mette le durate
#   che mancano e toglie i video che non esistono più o non si vedono in Italia. Se YouTube non risponde ci riprova il lancio dopo.
# Canale nuovo in canali.json: entrano i videoclip di tutto l'ultimo anno, una volta sola (poi il canale va in fatti.json).
# Se YouTube non dà i feed (coi computer di GitHub succede, di solito di notte) i canali si leggono dall'accesso ufficiale, al massimo ogni RISERVA ore.
# Senza l'accesso ufficiale va avanti con i feed, che danno 15 video per canale: i mi piace dei pezzi più vecchi restano fermi.
# DROP NEWS: silenti.json = {artista: data dell'ultima uscita} di chi è fermo da più di un anno. Quando uno di loro torna,
#   con un brano suo o come ospite di un altro (feat.), quel pezzo prende "ritorno": la data di prima, e "torna": il nome se non è chiaro dall'artista.
#   L'app lo mette in cima alla Home per 7 giorni e il nome esce dall'elenco. Chi sta già su DRP e si ferma ci entra da solo.
# CHI SI SEGUE si allunga da solo, nel giro totale: se un artista che sta su DRP ha un canale suo che non seguiamo, entra in canali.json;
#   i canali di altri (etichette, produzioni) da cui viene un brano di DRP vanno in etichette.json: da lì entrano solo videoclip di artisti che DRP conosce già.
# salta.json = id da non far rientrare mai: metterci ogni video tolto o scartato di proposito negli ultimi giorni.
#   Ci vanno anche gli id dei canali (UC...) da non seguire mai: radio, tv, chi carica in continuazione.
import collections, concurrent.futures, datetime, json, os, re, sys

from comune import ROMA, alza_versione, attacca, catalogo, citati, esclusi, esito, leggi, numeri as leggi_numeri, riepilogo, scrivi, scrivi_contenuti, scrivi_numeri, testo
from titoli import COMPARE, DALVIVO, ETICHETTA, FATTO_AI, FERMO, OSPITI, UFFICIALE, chiacchiere, chiave, di_sicuro_no, frase, nomi_belli, spezza
from youtube import feed, incorporabile, si_muove
import ufficiale

GIORNI = 8   # più dei 7 della fila "Usciti questa settimana": chi arriva tardi ci entra lo stesso
GIRO_TOTALE = "15:14"
ORA_SILENTI = "09:05"   # le 100 ricerche al giorno di YouTube tornano alle 9: più tardi le ha spesso finite chi cerca a mano
RISERVA = 4   # ore: ogni lettura di riserva costa quasi 900 unità delle 10.000 al giorno


# ---------- Drop News ----------
VECCHIO = re.compile(r"\b(remaster\w*|rimasterizzat\w*|anniversar\w*|ristampa|reissue)\b", re.I)   # può essere un brano di anni fa ricaricato: non è musica nuova
RISTAMPA = re.compile(r"\b(remaster\w*|rimasterizzat\w*|anniversar\w*|anni di|ristampa|reissue|deluxe|remix|rmx|live|demo|acoustic|acustic[ao])\b", re.I)


def giorno(s):
    """AAAA, AAAA-MM o AAAA-MM-GG -> data. Nel dubbio l'ultimo giorno possibile, così nessuno risulta fermo prima del tempo."""
    a = [int(x) for x in s.split("-")]
    if len(a) == 3:
        return datetime.date(*a)
    m = a[1] if len(a) == 2 else 12
    return datetime.date(a[0] + m // 12, m % 12 + 1, 1) - datetime.timedelta(days=1)


def nomi(p):
    """Tutti quelli che cantano nel pezzo: prima gli artisti, poi gli ospiti."""
    return re.split(r", | & ", p["artista"].replace(" feat. ", ", ")) + (p["titolo"].split(", feat. ", 1)[1].split(", ") if ", feat. " in p["titolo"] else [])


def segna(p, ultime):
    """Il pezzo diventa l'ultima uscita di chi ci canta, ospiti compresi."""
    for n in nomi(p):
        k = attacca(n)
        if k not in ultime or giorno(ultime[k]) < giorno(p["uscita"]):
            ultime[k] = p["uscita"]


def ultime_uscite(D, silenti):
    """{nome attaccato: data dell'ultima uscita conosciuta}. Per chi sta in silenti.json vale la data scritta lì, anche se su DRP c'è già un suo feat."""
    o = {}
    for x in D:
        if x["sezione"] in ("mv", "sanremo"):
            segna(x, o)
    return {**o, **{attacca(n): d for n, d in silenti.items()}}


def ritorno(p, e, ultime, suoi):
    """(data dell'ultima uscita, nome) se il pezzo riporta fuori un artista fermo da più di 365 giorni, sennò None.
    suoi(nome attaccato) = quando sono usciti i suoi brani, dai feed: se lì c'è altra musica nell'ultimo anno, non è un ritorno."""
    if p["sezione"] != "mv" or RISTAMPA.search(e["titolo"]):
        return None
    quando, prime = datetime.date.fromisoformat(p["uscita"]), []
    for n in nomi(p):
        k = attacca(n)
        if k in ultime and (quando - giorno(ultime[k])).days > 365 and not any(30 < (e["quando"] - q).days <= 365 for q in suoi(k)):
            prime.append((ultime[k], n))
    return min(prime, key=lambda x: giorno(x[0])) if prime else None


# ---------- Giudizio su un caricamento ----------
def giudica(e, artisti, noti, vietato):
    """-> (pezzo, None) oppure (None, motivo). Non usa la rete."""
    if e["corto"]:
        return None, "short"
    if vietato(e["titolo"] + " " + e["nome"]):
        return None, "escluso da Luca"
    if FATTO_AI.search(e["titolo"] + "\n" + e["nome"] + "\n" + e["desc"]):
        return None, "fatto con l'AI"
    if chiacchiere(e["titolo"]):
        return None, "non è un brano" if di_sicuro_no(e["titolo"]) else "a mano: forse non è un brano"
    r = spezza(e["titolo"], [a["nome"] for a in artisti], noti, e["nome"].endswith(" - Topic"))
    if not r:
        return None, "a mano: non si capisce artista o titolo"
    chi, brano, osp = r
    if vietato(", ".join(chi + osp) + ", " + brano):
        return None, "escluso da Luca"
    if any(vietato(m[1]) for m in COMPARE.finditer(e["desc"])):
        return None, "a mano: forse nel video c'è un escluso, dice la descrizione"
    if VECCHIO.search(e["titolo"]):
        return None, "a mano: forse è un brano vecchio ricaricato"
    if re.search(r"[\[\]{}|#@]|\b(official|video|audio)\b", brano, re.I):
        return None, "a mano: il titolo non è chiaro"
    a = next((x for x in artisti if attacca(x["nome"]) in {attacca(c) for c in chi}), artisti[0])
    if not a["genere"]:
        return None, "a mano: genere da scegliere"
    p = {"link": "https://www.youtube.com/watch?v=" + e["id"], "titolo": brano + (", feat. " + ", ".join(osp) if osp else ""),
         "artista": ", ".join(chi), "uscita": e["quando"].date().isoformat(), "ora": e["quando"].isoformat(), "durata": "",
         "sezione": "live" if DALVIVO.search(e["titolo"]) else "mv", "descrizione": "", "genere": a["genere"]}
    return p, None


# ---------- I dubbi, che decide Luca nel backoffice ----------
def proposta(e, artisti, noti):
    """Come entrerebbe se Luca lo approva: {a artista, b titolo, g genere}, solo quello che si capisce. Il resto glielo chiede la pagina."""
    r = spezza(e["titolo"], [a["nome"] for a in artisti], noti, e["nome"].endswith(" - Topic"))
    if r:
        chi, b = r[0], r[1] + (", feat. " + ", ".join(r[2]) if r[2] else "")
    else:   # "UNO ❌ DUE - BRANO": i simboli tra i nomi dividono
        p = re.split(r"\s+[-–—]\s+", e["titolo"], maxsplit=1)
        chi = nomi_belli(re.sub(r"\s*[^\w\s.,&'’!?$()/+-]+\s*", ", ", p[0]), noti) if len(p) == 2 else []
        b = frase(ETICHETTA.sub("", p[1]).strip()) if len(p) == 2 else ""
    o = {"a": ", ".join(chi), "b": b, "g": next((a["genere"] for a in artisti if attacca(a["nome"]) in {attacca(c) for c in chi}), artisti[0]["genere"] if len(artisti) == 1 else "")}
    return {k: v for k, v in o.items() if v and len(v) <= {"a": 60, "b": 80, "g": 20}[k]}   # le misure delle regole di Firestore


def manda_dubbi(incerti, noti, adesso):
    """incerti = [(voce, artisti del canale, perché)]. Aggiunge a talenti.json quelli nuovi che Luca può davvero mettere. -> quanti"""
    S = leggi("aggiorna/talenti.json")
    noto = {x["link"][-11:] for x in S["dubbi"]}
    nuovi = {e["id"]: (e, artisti, perche) for e, artisti, perche in incerti if e["id"] not in noto}
    if not nuovi or not ufficiale.attivo():   # senza numeri ufficiali non si sa se si vede: al prossimo lancio
        return 0
    try:
        T = ufficiale.video(nuovi)
    except ufficiale.SenzaDati as e:
        print("::warning::Dubbi rimandati al prossimo lancio:", e)
        return 0
    righe = []
    for i, (e, artisti, perche) in nuovi.items():
        t = T.get(i)
        if t and t["ok"] and not t["attesa"] and t["sec"] >= 60:
            righe.append({"giorno": adesso.date().isoformat(), "link": "https://youtu.be/" + i, "titolo": f"{t['nome']} | {t['titolo']}", "grazie": "", "perche": perche,
                          "durata": t["durata"], **proposta(e, artisti, noti)})
            print("DUBBIO", i, t["nome"], "|", t["titolo"], "->", perche)
    if righe and "--prova" not in sys.argv:
        scrivi("aggiorna/talenti.json", json.dumps({**S, "dubbi": S["dubbi"] + righe}, ensure_ascii=False, indent=1) + "\n")
    return len(righe)


# ---------- I silenti su tutto YouTube, una volta al giorno: i feat che escono su canali che non seguiamo ----------
def giudica_altrove(e, silente, genere, noti, vietato):
    """-> (pezzo, None) oppure (None, motivo). Il canale può essere di chiunque: passa solo se è dell'artista che firma il pezzo
    e se nel pezzo, oltre al silente, c'è qualcuno che DRP conosce. Così non entrano omonimi e ricaricamenti."""
    di_chi = re.sub(r"\s*(- Topic|VEVO|\bofficial\b|\bufficiale\b)\s*$", "", e["nome"], flags=re.I).strip()
    if e["nome"].endswith(" - Topic"):   # canale automatico dei distributori: chi canta sta nella descrizione, "Titolo · Uno · Due"
        m = re.search(re.escape(e["titolo"]) + r" · (.+?)(?:\s*℗|\s*\.\.\.|\n|$)", e["desc"])
        altri = [n for n in (m[1].split(" · ") if m else []) if attacca(n) != attacca(di_chi)]
        e = {**e, "nome": di_chi, "titolo": f"{di_chi} - {OSPITI.sub(' ', e['titolo']).strip()}" + (f" (feat. {', '.join(altri)})" if altri else "")}
    p, no = giudica(e, [{"nome": di_chi, "genere": genere}], noti, vietato)
    if not p:
        return None, no
    chi = {attacca(n) for n in nomi(p)}
    if attacca(silente) not in chi:
        return None, "il silente non c'entra"
    if not (chi - {attacca(silente)}) & set(noti):
        return None, "a mano: forse è un omonimo"
    return p, None


def cerca_silenti(silenti, canali, noti, vietato, dal):
    """-> [(voce, pezzo)] pronti, [dubbi per manda_dubbi]. Una ricerca per silente."""
    seguiti, generi = {c for a in canali for c in a["canali"]}, {attacca(a["nome"]): a["genere"] for a in canali}
    trovati, a_mano = {}, []
    for n in silenti:
        for e in ufficiale.cerca(f'"{n}"', dal):
            if e["canale"] in seguiti or e["id"] in trovati or attacca(n) not in attacca(e["titolo"] + e["desc"] + e["nome"]):
                continue
            p, no = giudica_altrove(e, n, generi.get(attacca(n), "Rap"), noti, vietato)
            if p:
                trovati[e["id"]] = e, p
            elif no == "a mano: forse è un omonimo":
                a_mano.append((e, [{"nome": n, "genere": generi.get(attacca(n), "")}], f"forse è un omonimo di {n}"))
    T, pronti = ufficiale.video(trovati), []
    for i, (e, p) in trovati.items():
        t = T.get(i)
        if t and t["ok"] and not t["attesa"] and t["sec"] >= 90:   # sotto è uno Short o un assaggio
            pronti.append(({**e, "v": t["v"], "mi": t["mi"]}, {**p, "durata": t["durata"]}))
    print(f"SILENTI: {len(silenti)} cercati su tutto YouTube, {len(pronti)} pezzi trovati")
    return pronti, a_mano


# ---------- Canali da seguire, trovati guardando di chi sono i video che stanno già su DRP ----------
def nuovi_canali(D, T, canali, etichette, salta, vietato):
    """-> righe da scrivere nel registro. Aggiunge a canali (l'artista ha un canale suo) e a etichette (il canale è di altri)."""
    seguiti, per_nome = {c for a in canali for c in a["canali"]}, {attacca(a["nome"]): a for a in canali}
    di, suoi, righe = collections.defaultdict(list), {}, []
    for x in D:
        t = T.get(x["link"][-11:])
        if t and x["sezione"] in ("mv", "sanremo", "live") and t["canale"] not in seguiti | salta and not vietato(t["nome"]):
            di[t["canale"]].append((x, t["nome"]))
            nudo = attacca(re.sub(r"\s*(- Topic|VEVO|\bofficial\b.*|\bufficiale\b.*|\bchannel)\s*$", "", t["nome"], flags=re.I))
            chi = next((n for n in re.split(r", | & | feat\. ", x["artista"]) if attacca(n) == nudo or attacca(n) + "official" == nudo), None)
            if chi and not vietato(chi):
                suoi.setdefault(t["canale"], (chi, x["genere"]))
    for c, L in di.items():
        if c in suoi:
            chi, genere = suoi[c]
            if attacca(chi) not in per_nome:
                per_nome[attacca(chi)] = {"nome": chi, "genere": genere, "canali": []}
                canali.append(per_nome[attacca(chi)])
            per_nome[attacca(chi)]["canali"].append(c)
            righe.append(f"{chi}: {L[0][1]}")
        elif c not in etichette:
            etichette[c] = L[0][1]
            righe.append(f"etichetta {L[0][1]}")
    return righe


def allunga_canali(D, T):
    """-> id dei canali aggiunti a canali.json: da lì entra solo quello che esce da adesso in poi, non l'arretrato."""
    canali, etichette = leggi("aggiorna/canali.json"), leggi("aggiorna/etichette.json")
    prima = {c for a in canali for c in a["canali"]}
    righe = nuovi_canali(D, T, canali, etichette, set(leggi("aggiorna/salta.json")), esclusi())
    if righe:
        print(f"CANALI NUOVI DA SEGUIRE ({len(righe)}):", "; ".join(righe))
        if "--prova" not in sys.argv:
            scrivi("aggiorna/canali.json", "[\n" + ",\n".join(json.dumps(a, ensure_ascii=False) for a in canali) + "\n]\n")
            scrivi("aggiorna/etichette.json", json.dumps(etichette, ensure_ascii=False, indent=0) + "\n")
    return {c for a in canali for c in a["canali"]} - prima


# ---------- Mi piace, durate e video spariti: -> (numeri, da salvare?, video che non si vedono più) ----------
def giro_totale(D, M, oggi, ora, senza_arretrato):
    yt = {x["link"][-11:]: x for x in D if "youtu" in x["link"]}
    T = ufficiale.video(yt)
    persi = [i for i in yt if not T.get(i, {}).get("ok")]
    if len(persi) > 20:
        print("::warning::Troppi video mancanti tutti insieme, non tocco niente:", len(persi))
        return M, False, []
    for i, n in T.items():
        if not yt[i]["durata"] and yt[i]["sezione"] != "short" and n["sec"]:
            yt[i]["durata"] = n["durata"]
    print(f"GIRO TOTALE: {len(T)} video riletti, {len(persi)} non si vedono più")
    senza_arretrato |= allunga_canali(D, T)
    return {"data": oggi, "totale": ora, "visti": oggi, "silenti": M.get("silenti", ""), "riserva": M.get("riserva", ""), "feed": ora, "mi": {i: n["mi"] for i, n in T.items() if n["mi"]},
            "v": {i: n["v"] for i, n in T.items() if n["v"]}}, True, [yt[i] for i in persi]


def aggiorna_numeri(D, M, adesso, letti, subito, senza_arretrato):
    """Ogni 6 ore i mi piace dei brani recenti, dai feed. Una volta al giorno il giro totale."""
    oggi, ora = adesso.date().isoformat(), adesso.replace(tzinfo=None).isoformat(timespec="minutes")
    tocca = M.get("totale", "") < f"{oggi}T{GIRO_TOTALE}" <= ora   # un lancio a mano la mattina non salta quello delle 15:14
    if ufficiale.attivo() and (tocca or os.environ.get("TOTALE_ADESSO")):
        try:
            return giro_totale(D, M, oggi, ora, senza_arretrato)
        except ufficiale.SenzaDati as e:
            print("::warning::Giro totale non riuscito, ci riprova il prossimo lancio:", e)
    if not letti:   # canali letti di riserva: lì i numeri non ci sono
        return M, False, []
    if not subito and M.get("feed", "") >= (adesso - datetime.timedelta(hours=6)).replace(tzinfo=None).isoformat(timespec="minutes"):
        return M, False, []
    ci_sono = {x["link"][-11:]: x for x in D if "youtu" in x["link"]}
    for e in (e for _, L in letti for e in L or [] if e["id"] in ci_sono):
        if e["mi"]:
            M["mi"][e["id"]] = e["mi"]
        if e["v"]:
            M["v"][e["id"]] = e["v"]
    if ufficiale.attivo():   # quelli della fila "Usciti questa settimana" tutti, anche se stanno su canali che non seguiamo: costa 1 unità
        recenti = [i for i, x in ci_sono.items() if x["uscita"] >= (adesso.date() - datetime.timedelta(days=GIORNI)).isoformat()]
        try:
            for i, n in ufficiale.video(recenti).items():
                M["mi"][i], M["v"][i] = n["mi"], n["v"]
        except ufficiale.SenzaDati as e:
            print("::warning::Mi piace della settimana non riletti:", e)
    M["feed"], spariti = ora, []
    if M.get("visti") != oggi and adesso.hour >= 6 and not ufficiale.attivo():
        with concurrent.futures.ThreadPoolExecutor(8) as ex:
            persi = [i for i, ok in zip(ci_sono, ex.map(incorporabile, ci_sono)) if ok is False]
        if len(persi) > 20:
            print("::warning::Troppi video mancanti tutti insieme, non tocco niente:", len(persi))
        else:   # si toglie solo chi manca da due controlli di fila: YouTube ogni tanto sbaglia
            spariti = [ci_sono[i] for i in persi if i in M.get("persi", [])]
            M["visti"], M["persi"] = oggi, persi
    return M, True, spariti


def main():
    prova = "--prova" in sys.argv
    adesso = datetime.datetime.now(ROMA)
    D, canali = leggi("contenuti.json"), leggi("aggiorna/canali.json")
    vietato, salta = esclusi(), set(leggi("aggiorna/salta.json"))
    nascite = {k.lower(): v if len(v) > 4 else v + "-12-31" for k, v in leggi("nascite.json").items()}
    anziano = lambda s: any(n.strip() in nascite and f"{int(nascite[n.strip()][:4]) + 48}{nascite[n.strip()][4:]}" <= adesso.date().isoformat()
                            for n in re.split(r", feat\. |, | & | feat\. ", s.lower()))
    noti = {}
    for x in D:
        for n in re.split(r", | & | feat\. ", x["artista"]):
            noti.setdefault(attacca(n), n)
    di = collections.defaultdict(list)
    for a in canali:
        noti[attacca(a["nome"])] = a["nome"]
        for c in a["canali"]:
            di[c].append(a)

    with concurrent.futures.ThreadPoolExecutor(8) as ex:
        letti = list(ex.map(feed, di))
    ko = [c for c, L in letti if L is None]
    print(f"{len(di)} canali, non letti: {len(ko)}", ko[:10])
    M, riserva = leggi_numeri(), len(ko) > len(di) / 2
    if riserva:
        ore_fa = lambda h: (adesso - datetime.timedelta(hours=h)).replace(tzinfo=None).isoformat(timespec="minutes")
        if not ufficiale.attivo() or M.get("riserva", "") > ore_fa(RISERVA):
            return print("::warning::YouTube non dà i feed dei canali: ci riprova il prossimo lancio")
        def di_riserva(c):
            try:
                return c, ufficiale.caricamenti(c, adesso - datetime.timedelta(days=400), 1)
            except ufficiale.SenzaDati as e:
                return c, e
        with concurrent.futures.ThreadPoolExecutor(8) as ex:
            dati = dict(ex.map(di_riserva, ko))
        errori = [e for e in dati.values() if isinstance(e, Exception)]
        if len(errori) > len(ko) / 2:
            return print("::warning::Nemmeno l'accesso ufficiale risponde, ci riprova il prossimo lancio:", errori[0])
        letti = [(c, L if L is not None else dati[c] if isinstance(dati[c], list) else None) for c, L in letti]
        M["riserva"] = adesso.replace(tzinfo=None).isoformat(timespec="minutes")
        print("Feed fermi:", len(ko) - len(errori), "canali letti dall'accesso ufficiale")

    silenti = leggi("aggiorna/silenti.json")
    ultime, memoria = ultime_uscite(D, silenti), {}

    def suoi(k):
        """Quando sono usciti i brani che si leggono nei feed di un artista."""
        if k not in memoria:
            memoria[k] = [e["quando"] for c, L in letti if any(attacca(a["nome"]) == k for a in di[c]) for e in L or [] if (giudica(e, di[c], noti, vietato)[0] or {}).get("sezione") == "mv"]
        return memoria[k]

    gia = {x["link"][-11:] for x in D}
    chiavi = {chiave(x["artista"], x["titolo"]) + (x["sezione"] == "live",): x for x in D}
    altrove = citati("registi.json", "produttori.json", "oro.json", "indietano.json", "under25.json")
    dal = adesso - datetime.timedelta(days=GIORNI)
    candidati = [e for _, L in letti for e in L or [] if dal <= e["quando"] <= adesso]

    # Etichette e produzioni: solo i videoclip di chi sta già su DRP (i nomi corti no, sono troppo comuni)
    if not riserva:
        generi = collections.defaultdict(collections.Counter)
        for x in D:
            for n in re.split(r", | & | feat\. ", x["artista"]) if x["sezione"] in ("mv", "sanremo") else []:
                generi[noti[attacca(n)]][x["genere"]] += 1
        conosciuti = [{"nome": n, "genere": g.most_common(1)[0][0]} for n, g in generi.items() if len(attacca(n)) >= 4]
        etichette = [c for c in leggi("aggiorna/etichette.json") if c not in di and c not in salta]
        with concurrent.futures.ThreadPoolExecutor(8) as ex:
            for c, L in ex.map(feed, etichette):
                candidati += [{**e, "etichetta": True} for e in L or [] if dal <= e["quando"] <= adesso]

    # Canali aggiunti da poco: una volta sola, tutto l'ultimo anno (senza accesso ufficiale, quello che si legge nei feed)
    fatti = leggi("aggiorna/fatti.json")
    mancano = [c for c in di if c not in set(fatti)]
    anno, appena_fatti = adesso - datetime.timedelta(days=364), []
    def ultimo_anno(c):
        """Elenchi di caricamenti; il primo è None se non si è riusciti a leggere: si riprova al prossimo giro."""
        if ufficiale.attivo():
            try:
                return [ufficiale.caricamenti(c, anno)]
            except ufficiale.SenzaDati as e:
                print("::warning::Arretrato rimandato:", e)
                return [None]
        return [dict(letti)[c], feed(c, "UULF")[1], feed(c, "UULP")[1]]

    with concurrent.futures.ThreadPoolExecutor(8) as ex:
        altri = list(ex.map(ultimo_anno, mancano))
    for c, elenchi in zip(mancano, altri):
        vecchi = {e["id"]: {**e, "vecchio": True} for L in elenchi for e in L or [] if anno <= e["quando"] < dal}
        print("CANALE NUOVO", ", ".join(a["nome"] for a in di[c]), c, len(vecchi), "caricamenti")
        candidati += vecchi.values()
        if elenchi[0] is not None:
            appena_fatti.append(c)

    da_vedere, incerti = [], []
    for e in sorted(candidati, key=lambda e: (e["quando"], e.get("vecchio", False))):
        i = e["id"]
        if i in {x["id"] for x, _ in da_vedere} or i in gia or i in salta:
            continue
        p, no = giudica(e, conosciuti if e.get("etichetta") else di[e["canale"]], noti, vietato)
        if e.get("etichetta") and not (p and p["sezione"] == "mv"):
            continue
        if p and p["sezione"] == "live" and anziano(p["artista"] + ", " + p["titolo"]):
            p, no = None, "oltre i 48 anni solo videoclip"
        if p and e["v"] < 1:
            p, no = None, "aspetto: ancora nessuna visualizzazione, può essere una première"
        if p:
            da_vedere.append((e, p))
        elif no != "short":
            if no.startswith("a mano") and (not e.get("vecchio") or UFFICIALE.search(e["titolo"])):
                incerti.append((e, di[e["canale"]], no[8:]))
            print("NO ", i, e["nome"], "|", e["titolo"], "->", no)

    oggi, cercati = adesso.date().isoformat(), False
    if ufficiale.attivo() and M.get("silenti", "") < oggi and f"{adesso:%H:%M}" >= ORA_SILENTI:
        try:
            pronti, dubbi = cerca_silenti(silenti, canali, {**noti, **{attacca(n): n for n in silenti}}, vietato, dal)
            visti = gia | salta | {x["id"] for x, _ in da_vedere}
            da_vedere += [(e, p) for e, p in pronti if e["id"] not in visti and not (p["sezione"] == "live" and anziano(p["artista"] + ", " + p["titolo"]))]
            incerti += [x for x in dubbi if x[0]["id"] not in visti]
            cercati = True
        except ufficiale.SenzaDati as e:
            print("::warning::Ricerca dei silenti non riuscita, ci riprova il prossimo lancio:", e)

    N = None   # durata, numeri e visibilità in Italia, se c'è l'accesso ufficiale
    if ufficiale.attivo() and da_vedere:
        try:
            N = ufficiale.video([e["id"] for e, _ in da_vedere])
        except ufficiale.SenzaDati as e:
            print("::warning::Vado avanti senza dati ufficiali:", e)
            da_vedere, appena_fatti = [x for x in da_vedere if not x[0].get("vecchio")], []

    nuovi, tolti, numeri = [], [], {}
    with concurrent.futures.ThreadPoolExecutor(8) as ex:
        mossi = dict(zip((e["id"] for e, _ in da_vedere), ex.map(lambda x: si_muove(x[0]["id"]), da_vedere)))
    for e, p in da_vedere:
        i, no = e["id"], None
        if N is not None:
            n = N.get(i)
            if not n or not n["ok"]:
                no = "non si vede in Italia o non si può incorporare"
            elif n["attesa"]:
                no = "aspetto: première o diretta non ancora finita"
            elif not 75 <= n["sec"] <= 1200:
                no = f"a mano: dura {n['durata']}"
            else:
                p["durata"], e["mi"], e["v"] = n["durata"], n["mi"], n["v"]
        elif not (ok := incorporabile(i)):
            no = "non si può incorporare" if ok is False else "aspetto: YouTube non risponde"
            if ok is None and e.get("vecchio"):   # il canale resta da fare: si riprova al prossimo giro
                appena_fatti = [c for c in appena_fatti if c != e["canale"]]
        if not no:
            if mossi[i] is None and adesso - e["quando"] < datetime.timedelta(hours=6):
                no = "aspetto: fotogrammi non ancora pronti"
            elif not mossi[i] or FERMO.search(e["titolo"]):
                p["girato"] = False
        if not no and e["quando"] < adesso - datetime.timedelta(days=30) and (p.get("girato") is False or p["sezione"] != "mv"):
            no = "arretrato: più vecchi di un mese entrano solo i videoclip girati"
        if not no:
            k = chiave(p["artista"], p["titolo"]) + (p["sezione"] == "live",)
            v = chiavi.get(k)
            if v and (v.get("girato") is not False or p.get("girato") is False or v["link"][-11:] in altrove):
                no = "stesso brano già su DRP"
            else:
                fermo = ritorno(p, e, ultime, suoi)
                if v:   # c'era solo l'audio: arriva il videoclip e prende il suo posto
                    tolti.append(v)
                    fermo = fermo or v.get("ritorno") and (v["ritorno"], v.get("torna", v["artista"]))
                if fermo:
                    p["ritorno"] = fermo[0]
                    if fermo[1] != p["artista"]:
                        p["torna"] = fermo[1]
                chiavi[k] = p
        if no:
            print("NO ", i, e["nome"], "|", e["titolo"], "->", no)
            if no.startswith("a mano") and not e.get("vecchio"):
                incerti.append((e, [{"nome": n, "genere": p["genere"]} for n in p["artista"].split(", ")], no[8:]))
            continue
        nuovi.append(p)
        numeri[i] = e
        if p["sezione"] == "mv" and not e.get("vecchio") and not RISTAMPA.search(e["titolo"]):
            segna(p, ultime)
        if p.get("ritorno"):
            print("DROP NEWS", p.get("torna", p["artista"]), "ultima uscita", p["ritorno"])
        print("SI ", i, p["uscita"], p["artista"], "-", p["titolo"], "|", p["genere"], p["sezione"], "senza riprese" if p.get("girato") is False else "")

    via = {x["link"][-11:] for x in tolti}
    for x in tolti:
        print("SOSTITUITO", x["link"][-11:], x["artista"], "-", x["titolo"])
    nuovi = [x for x in nuovi if x["link"][-11:] not in via]
    D = [x for x in D if x["link"][-11:] not in via] + nuovi

    # Chi seguiamo e non esce da più di un anno diventa silente, chi è tornato non lo è più
    fine = adesso.date() - datetime.timedelta(days=365)
    seguiti = {attacca(a["nome"]): a["nome"] for a in canali}
    fermi = {n: ultime[k] for k, n in sorted({**{attacca(n): n for n in silenti}, **seguiti}.items(), key=lambda x: x[1].lower())
             if k in ultime and giorno(ultime[k]) < fine and not any(q.date() >= fine for q in suoi(k))}

    for x in nuovi:
        e = numeri[x["link"][-11:]]
        if e["mi"]:
            M["mi"][e["id"]] = e["mi"]
        M["v"][e["id"]] = e["v"]

    senza_arretrato = set()
    M, ripasso, spariti = aggiorna_numeri(D, M, adesso, [] if riserva else letti, bool(nuovi), senza_arretrato)
    if cercati:
        M["silenti"], ripasso = oggi, True
    in_altre = [x for x in spariti if x["link"][-11:] in altrove]
    spariti = [x for x in spariti if x not in in_altre]
    for x in spariti + in_altre:
        print("NON SI VEDE PIÙ", x["link"][-11:], x["artista"], "-", x["titolo"], "(citato in altre sezioni, va tolto a mano)" if x in in_altre else "")
    riepilogo("Video spariti ma citati in altre sezioni", [f"{x['artista']} - {x['titolo']} {x['link']}" for x in in_altre])
    via |= {x["link"][-11:] for x in spariti}
    D = [x for x in D if x["link"][-11:] not in via]
    for i in via:
        M["mi"].pop(i, None)
        M["v"].pop(i, None)

    dubbi = manda_dubbi(incerti, {**noti, **{attacca(n): n for n in silenti}}, adesso)
    if dubbi and not prova:
        riepilogo("Da approvare nel backoffice", [f"{e['nome']} | {e['titolo']} https://youtu.be/{e['id']} ({perche})" for e, _, perche in incerti])
    if not nuovi and not ripasso and not appena_fatti:
        if riserva and not prova:   # si segna l'ora, così la prossima riserva aspetta; la versione non cambia
            scrivi_numeri(M)
            esito("Canali letti dall'accesso ufficiale")
        if testo("catalogo.json") != catalogo() and not prova:   # contenuti.json cambiato a mano senza versione.py: l'app non lo vedrebbe
            return esito(f"Catalogo rifatto (v{alza_versione()})")
        return esito(f"Da approvare nel backoffice: {dubbi}") if dubbi and not prova else print("Niente di nuovo")
    if prova:
        return print(f"PROVA: {len(nuovi)} pezzi, {len(spariti)} spariti, numeri {'riletti' if ripasso else 'fermi'}, niente scritto")
    if appena_fatti or senza_arretrato:
        scrivi("aggiorna/fatti.json", json.dumps(sorted(set(fatti + appena_fatti) & {c for a in canali for c in a["canali"]} | senza_arretrato), indent=0) + "\n")
    if fermi != silenti:
        scrivi("aggiorna/silenti.json", json.dumps(fermi, ensure_ascii=False, indent=0) + "\n")
    versione = ""
    if nuovi or ripasso:
        scrivi_contenuti(D)
        scrivi_numeri(M)
        if nuovi or testo("catalogo.json") != catalogo():   # coi soli numeri riletti nel repo non cambia niente, e l'app non va riscaricata
            versione = f" (v{alza_versione()})"
    titoli = ", ".join(x["artista"] + " - " + x["titolo"] for x in nuovi)
    esito((f"Appena usciti: {titoli[:150]}{'…' if len(titoli) > 150 else ''}" if nuovi else
           "Mi piace aggiornati" if ripasso else "Arretrato controllato") + versione)


if __name__ == "__main__":
    main()
