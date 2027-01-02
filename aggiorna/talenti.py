# TALENT SCOUT (idea di Luca, 31 dic 2026): "se ci sta un artista nuovo viene girato o prodotto da questi che stanno in top".
# Ogni mattina cerca su tutto YouTube i pezzi nuovi di chi sta in registi.json e in produttori.json e mette su DRP quelli sicuri.
# La lancia GitHub (.github/workflows/aggiorna.yml): lavora solo il primo giro dopo le ORA. Prova senza scrivere: python3 -B aggiorna/talenti.py --prova
# ENTRA DA SOLO solo se: il credito è scritto nella descrizione, il canale è di chi canta o della sua etichetta, c'è un videoclip girato, è roba italiana,
#   niente esclusi, niente AI, niente Short, e DRP conosce già chi canta. Gli artisti nuovi e tutto il resto finisce nell'elenco "da guardare" in cima alla pagina del lancio e in talenti.json: nel backoffice Luca lo approva o lo scarta.
# talenti.json: data = ultimo giro; prossimo = da chi ripartire domani; trovati = chi è entrato e grazie a chi; dubbi = da guardare, qui ci scrive anche aggiorna.py.
# Nello stesso giro rilegge i crediti dei pezzi già su DRP e li aggiunge ai "video" dei due elenchi, che così restano aggiornati.
import collections, concurrent.futures, datetime, itertools, json, re, sys, unicodedata

from aggiorna import giudica
from comune import ROMA, alza_versione, attacca, citati, esclusi, esito, leggi, riepilogo, scrivi, scrivi_contenuti
from crediti import COMUNI, GIRATO, PRODOTTO, cerca_nomi
from titoli import FERMO, OSPITI, UFFICIALE, chiacchiere, chiave, nomi_belli
from youtube import si_muove
import ufficiale

ORA = "09:05"      # le 100 ricerche al giorno di YouTube tornano alle 9
GIORNI = 8         # come aggiorna.py
RICERCHE = 30      # al massimo in un giorno, una a nome (più nomi insieme YouTube non trova niente, provato il 31 dic 2026): tutti in tre o quattro giorni. Le altre servono ai silenti (Drop News) e a chi cerca a mano
MEMORIA = 60       # giorni che restano scritti in talenti.json
ELENCHI = {"registi.json": (GIRATO, "regia"), "produttori.json": (PRODOTTO, "prod.")}
# Le sezioni di nicchia le decide Luca: un artista nuovo parte dal genere più largo
LARGO = {"Pop-Punk": "Rock", "Indietano": "Indie"}
ITALIANO = re.compile(r"\b(?:il|gli|che|con|della|delle|degli|nel|nella|sono|non|una|regia|testo|musica|prodott[oa]|dirett[oa]|girat[oa]|scritt[oa]|montaggio|fotografia|ufficiale|brano|singolo|canzone|"
                      r"etichetta|distribuzione|produzione|ringraziamenti|aiuto|trucco|riprese|perch[eé]|anche|questo|questa|più|senza|amore|notte)\b", re.I)


def elenchi():
    """{file: [persone]} degli elenchi che ci sono."""
    o = {}
    for f in ELENCHI:
        try:
            o[f] = leggi(f)
        except FileNotFoundError:
            print("Manca", f)
    return o


def crediti(t, E):
    """-> [(nome, ruolo, riga)] di chi sta negli elenchi ed è scritto nel video."""
    return [(n, ELENCHI[f][1], riga) for f, L in E.items() for n, riga in cerca_nomi(t["titolo"] + "\n" + t["desc"], [g["nome"] for g in L], ELENCHI[f][0]).items()]


def italiano(t):
    """True, False, o None se non si capisce."""
    if t["lingua"]:
        return t["lingua"].startswith("it")
    n = len({m[0].lower() for m in ITALIANO.finditer(t["titolo"] + "\n" + t["desc"])})
    return True if n >= 3 else None


def di_casa(chi, canale, t, etichette):
    """Il video può stare anche sul canale di altri, se è chiaro che non è un ricaricamento: un nome dentro l'altro (Chadia, Chadia Rodriguez),
    un'etichetta che DRP conosce già, o un canale che la descrizione stessa nomina ("Label: ..."). Chi ricarica copia la descrizione e il suo nome non c'è."""
    a, c = attacca(chi), attacca(canale)
    return len(a) >= 4 and a in c or len(c) >= 4 and c in a or t["canale"] in etichette or len(c) >= 5 and c in attacca(t["desc"])


def giudizio(i, t, cr, E, noti, generi, vietato, etichette=()):
    """-> (pezzo, None), oppure (None, motivo). I motivi che iniziano con "a mano" vanno guardati. Non usa la rete."""
    if not t["ok"]:
        return None, "non si vede in Italia o non si può incorporare"
    if t["attesa"]:
        return None, "première o diretta non ancora finita"
    if not 75 <= t["sec"] <= 1200:
        return None, "durata " + t["durata"]
    if chiacchiere(unicodedata.normalize("NFKC", t["titolo"])):
        return None, "non è un brano"
    di_chi = re.sub(r"\s*(- Topic|VEVO|\bofficial\b.*|\bufficiale\b.*|\bchannel|\bmusic)\s*$", "", t["nome"], flags=re.I).strip()
    di_chi = noti.get(attacca(di_chi), di_chi)
    top = {attacca(g["nome"]) for L in E.values() for g in L}
    titolo = t["titolo"]
    capo = re.split(r"\s+[-–—]\s*|(?<=\w)[-–—]\s+", titolo, maxsplit=1)
    primo = noti.get(attacca(capo[0]), nomi_belli(capo[0], noti)[0] if nomi_belli(capo[0], noti) else "") if len(capo) == 2 else ""
    if primo and attacca(di_chi) not in attacca(capo[0]) and attacca(di_chi) != attacca(re.sub(r"\(.*", "", capo[1])):
        if attacca(di_chi) not in top and not di_casa(primo, di_chi, t, etichette):
            return None, "a mano: il canale non è di chi canta"
        di_chi = primo
    elif attacca(di_chi) in top and not generi.get(attacca(di_chi)):
        return None, "a mano: sta sul canale di " + di_chi
    if (UFFICIALE.search(titolo) or re.search(r"\(prod", titolo, re.I)) and not re.search(r"[-–—|“”\"«»]", titolo) and not OSPITI.search(titolo):   # "BRANO (Official Video)" sul proprio canale
        titolo = f"{di_chi} - {titolo}"
    genere = generi.get(attacca(di_chi)) or next((g for n, _, _ in cr if (g := generi.get(("top", n)))), "")
    p, no = giudica(dict(id=i, titolo=titolo, nome=t["nome"], canale=t["canale"], desc=t["desc"], quando=t["quando"], corto=t["sec"] < 75), [dict(nome=di_chi, genere=genere)], noti, vietato)
    if not p:
        return None, no
    p["durata"] = t["durata"]
    if p["sezione"] != "mv":
        return None, "dal vivo"
    if t["nome"].endswith(" - Topic") or FERMO.search(t["titolo"]):
        return None, "senza videoclip"
    if all(n in COMUNI for n, _, _ in cr):
        return None, "a mano: il nome è comune, può essere un omonimo"
    if not (it := italiano(t)):
        return None, "non è italiano" if it is False else "a mano: non si capisce se è italiano"
    return p, None


def aggiorna_elenchi(D, T, E):
    """Aggiunge ai "video" degli elenchi i videoclip di DRP col credito scritto. -> righe da scrivere nel registro."""
    righe, C = [], {x["link"][-11:]: x for x in D}
    for f, L in E.items():
        per_nome = {g["nome"]: g for g in L}
        for i, x in C.items():
            if i not in T or x["sezione"] not in ("mv", "sanremo") or f == "registi.json" and x.get("girato") is False:
                continue
            for n, _, _ in crediti(T[i], {f: L}):
                g = per_nome[n]
                if n not in COMUNI and i not in g["video"] and chiave(x["artista"], x["titolo"]) not in {chiave(C[v]["artista"], C[v]["titolo"]) for v in g["video"] if v in C}:
                    g["video"].append(i)
                    righe.append(f"{n}: {x['artista']} - {x['titolo']}")
    return righe


def main():
    prova = "--prova" in sys.argv
    adesso = datetime.datetime.now(ROMA)
    oggi, S, E = adesso.date().isoformat(), leggi("aggiorna/talenti.json"), elenchi()
    if not prova and (not ufficiale.attivo() or S["data"] >= oggi or f"{adesso:%H:%M}" < ORA):
        return print("Il giro dei talenti di oggi è fatto" if S["data"] >= oggi else "Non è ora, o manca l'accesso ufficiale")
    D, M, vietato, salta = leggi("contenuti.json"), leggi("mipiace.json"), esclusi(), set(leggi("aggiorna/salta.json"))
    canali, etichette = leggi("aggiorna/canali.json"), set(leggi("aggiorna/etichette.json"))
    seguiti = collections.defaultdict(set)   # canale -> gli artisti di cui aggiorna.py prende già tutto
    for a in canali:
        for c in a["canali"]:
            seguiti[c].add(attacca(a["nome"]))
    etichette |= set(seguiti)
    noti, conta, C = {attacca(a["nome"]): a["nome"] for a in canali}, collections.defaultdict(collections.Counter), {x["link"][-11:]: x for x in D}
    for x in D:
        for n in re.split(r", | & | feat\. ", x["artista"]):
            noti.setdefault(attacca(n), n)
            if x["sezione"] in ("mv", "sanremo"):
                conta[attacca(n)][x["genere"]] += 1
    for g in (g for L in E.values() for g in L):
        for i in g["video"]:
            if C.get(i, {}).get("genere"):
                conta["top", g["nome"]][LARGO.get(C[i]["genere"], C[i]["genere"])] += 1
    generi = {k: c.most_common(1)[0][0] for k, c in conta.items()}

    # 1. Le ricerche, una a nome, un regista e un produttore a turno. Domani si riparte da dove si è arrivati.
    file = [[(f, g["nome"]) for g in L if g["nome"] not in COMUNI] for f, L in E.items()]
    fila = [x for giro in itertools.zip_longest(*file) for x in giro if x]
    da = next((k for k, (_, n) in enumerate(fila) if n == S["prossimo"]), 0)   # il nome, non il posto: gli elenchi cambiano
    giro = (fila[da:] + fila[:da])[:RICERCHE]
    if prova and "--ricerche" in sys.argv:
        giro = giro[:int(sys.argv[sys.argv.index("--ricerche") + 1])]
    dal, visti, fatte = adesso - datetime.timedelta(days=GIORNI), {}, 0
    for f, n in giro:
        q, categoria = (f"{n} official video", "10") if f == "registi.json" else (f"prod {n}", "")
        try:
            trovati = ufficiale.cerca(q, dal, ordine="relevance", categoria=categoria)
        except ufficiale.SenzaDati as e:
            print("::warning::Ricerche dei talenti finite prima:", e)
            break
        fatte += 1
        for e in trovati:
            visti[e["id"]] = e
    if not fatte:
        return   # nessuna ricerca riuscita: ci riprova il prossimo lancio

    # 2. Le descrizioni intere: di quello che si è trovato e, per i crediti, di quello che sta già su DRP
    miei = [i for i, x in C.items() if "youtu" in x["link"] and x["sezione"] in ("mv", "sanremo")]
    nuovi_id = [i for i, e in visti.items() if i not in C and i not in salta and e["canale"] not in salta]
    try:
        T = ufficiale.video(nuovi_id + miei)
    except ufficiale.SenzaDati as e:
        return print("::warning::Descrizioni non lette, il giro dei talenti si riprova:", e)

    # 3. Chi passa
    chiavi = {chiave(x["artista"], x["titolo"]) for x in D}
    pronti, dubbi, motivi = [], [], collections.Counter()
    for i in nuovi_id:
        t = T.get(i)
        cr = crediti(t, E) if t else []
        if not cr:
            motivi["senza credito scritto"] += 1
            continue
        p, no = giudizio(i, t, cr, E, noti, generi, vietato, etichette)
        if p and chiave(p["artista"], p["titolo"]) in chiavi:
            p, no = None, "stesso brano già su DRP"
        if p and any(attacca(n) in seguiti.get(t["canale"], ()) for n in p["artista"].split(", ")):
            p, no = None, "canale già seguito: ci pensa aggiorna.py"
        dati = {}
        if p and not any(attacca(n) in noti for n in p["artista"].split(", ")):   # regola di Luca (2 gen 2027): da solo entra solo chi è sicuro al 99%
            dati = {"a": p["artista"], "b": p["titolo"], "g": p["genere"]}
            p, no = None, "a mano: artista nuovo per DRP"
        motivi[no or "sì"] += 1
        chi = ", ".join(f"{r} {n}" for n, r, _ in cr)
        print("SI " if p else "NO ", i, t["nome"], "|", t["titolo"], "|", chi, "|", cr[0][2][:80], "->", no or p["genere"])
        if p:
            chiavi.add(chiave(p["artista"], p["titolo"]))
            pronti.append((p, t, chi))
        elif no.startswith("a mano") and no != "a mano: non si capisce artista o titolo":   # quelli sono ricaricamenti, reaction, tutorial
            dubbi.append(dict(giorno=oggi, link="https://youtu.be/" + i, titolo=f"{t['nome']} | {t['titolo']}", grazie=chi, perche=no[8:], durata=t["durata"],
                              **(dati or {k: v for k, v in [("g", next((generi["top", n] for n, _, _ in cr if generi.get(("top", n))), ""))] if v})))
    with concurrent.futures.ThreadPoolExecutor(8) as ex:
        mossi = list(ex.map(lambda x: si_muove(x[0]["link"][-11:]), pronti))
        dubbi = [x for x, m in zip(dubbi, list(ex.map(lambda x: si_muove(x["link"][-11:]), dubbi))) if m is not False]   # a Luca solo i videoclip veri
    entrati = []
    for (p, t, chi), mosso in zip(pronti, mossi):
        if mosso:
            entrati.append((p, t, chi))
        else:
            print("NO ", p["link"][-11:], "immagine ferma o fotogrammi non pronti")
    print(f"TALENTI: {fatte} ricerche, {len(visti)} video visti, {len(entrati)} entrati, {len(dubbi)} da guardare", dict(motivi))

    # 4. Si scrive
    D += [p for p, _, _ in entrati]
    for p, t, _ in entrati:
        i = p["link"][-11:]
        M["v"][i] = t["v"]
        if t["mi"]:
            M["mi"][i] = t["mi"]
    aggiunti = aggiorna_elenchi(D, T, E)
    print(f"CREDITI NUOVI ({len(aggiunti)}):", "; ".join(aggiunti))
    noto = {x["link"] for x in S["dubbi"]}
    righe = [f"{x['titolo']} {x['link']} ({x['grazie']}: {x['perche']})" for x in dubbi if x["link"] not in noto]
    riepilogo("Talenti: nuovi su DRP", [f"{p['artista']} - {p['titolo']} {p['link']} ({chi})" for p, _, chi in entrati])
    riepilogo("Talenti: da guardare, non sono entrati da soli", righe)
    if prova:
        return print("PROVA: niente scritto")
    limite = (adesso.date() - datetime.timedelta(days=MEMORIA)).isoformat()
    S = dict(data=oggi, prossimo=fila[(da + fatte) % len(fila)][1],
             trovati=[x for x in S["trovati"] if x["giorno"] >= limite] + [dict(giorno=oggi, link=p["link"], artista=p["artista"], titolo=p["titolo"], grazie=chi) for p, _, chi in entrati],
             dubbi=[x for x in S["dubbi"] if x["giorno"] >= limite] + [x for x in dubbi if x["link"] not in noto])
    scrivi("aggiorna/talenti.json", json.dumps(S, ensure_ascii=False, indent=1) + "\n")
    if aggiunti:
        for f, L in E.items():
            scrivi(f, json.dumps(L, ensure_ascii=False, indent=1) + "\n")
    versione = ""
    if entrati or aggiunti:
        if entrati:
            scrivi_contenuti(D)
            M["mi"] = dict(sorted(M["mi"].items(), key=lambda k: -k[1]))
            scrivi("mipiace.json", json.dumps(M))
        versione = f" (v{alza_versione()})"
    esito(("Talenti: " + ", ".join(p["artista"] + " - " + p["titolo"] for p, _, _ in entrati)[:150] if entrati else "Giro dei talenti: niente di nuovo") + versione)


if __name__ == "__main__":
    main()
