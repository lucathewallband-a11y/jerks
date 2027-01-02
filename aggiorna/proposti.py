# Proponiti a DRP: prende i video che Luca ha accettato nell'app (raccolta "accettati" di Firestore, pubblica) e li mette in contenuti.json.
# La lancia GitHub due volte l'ora (.github/workflows/aggiorna.yml). Uso a mano: YT_KEY=una-chiave python3 -B aggiorna/proposti.py [--prova]
# Ha deciso Luca, quindi qui si controlla solo quello che da un telefono non si vede: data, durata, Italia, esclusi, musica fatta con l'AI.
# proposti.json = {id: [quando è stato accettato, motivo]}, motivo vuoto = è entrato. Lo legge anche l'app. Se Luca lo accetta di nuovo si riprova.
import concurrent.futures, datetime, json, re, sys

from comune import ROMA, alza_versione, attacca, esclusi, esito, leggi, scrivi, scrivi_contenuti
from titoli import DALVIVO, FATTO_AI, FERMO, chiave
from youtube import si_muove
import ufficiale

ACCETTATI = "https://firestore.googleapis.com/v1/projects/jerks-app/databases/(default)/documents/accettati?pageSize=100&orderBy=t%20desc"
GENERI = {"Pop", "Rap", "Indie", "Rock", "Pop-Punk", "Cantautori", "Dance", "Indietano"}


def accettati():
    """{id: (quando, artista, titolo, genere)}, gli ultimi 100."""
    o = {}
    for x in ufficiale.chiedi(ACCETTATI).get("documents", []):
        i, f = x["name"].rsplit("/", 1)[1], x.get("fields", {})
        a, b, g = (re.sub(r"\s+", " ", f.get(k, {}).get("stringValue", "")).strip() for k in "abg")
        if re.fullmatch(r"[\w-]{11}", i, re.A) and a and b and g in GENERI:
            o[i] = f["t"]["timestampValue"], a, b, g
    return o


def perche_no(i, a, b, n, ci_sono, chiavi, salta, vietato, adesso, dubbi=()):
    """Il motivo per cui un video accettato non può entrare, sennò "". Lo legge anche chi l'ha mandato. dubbi = quelli che Luca ha visto nel backoffice, durata compresa."""
    if i in ci_sono:
        return ""
    if vietato(f"{a}, {b}, {n['titolo'] if n else ''}, {n['nome'] if n else ''}"):
        return "questo artista su DRP non c'è"
    if i in salta:
        return "è un video tolto da DRP"
    if not n or not n["ok"]:
        return "il video non si vede in Italia o non si può mostrare fuori da YouTube"
    if n["quando"] <= adesso - datetime.timedelta(days=365):
        return "è uscito da più di 365 giorni"
    if FATTO_AI.search("\n".join((n["titolo"], n["nome"], n["desc"]))):
        return "è fatto con l'AI"
    if i not in dubbi and n["sec"] < 60:
        return "dura meno di un minuto"
    if i not in dubbi and n["sec"] > 1200:
        return "dura più di 20 minuti"
    if chiave(a, b) + (bool(DALVIVO.search(n["titolo"])),) in chiavi:
        return "questo brano su DRP c'è già"
    return ""


def main():
    prova, adesso = "--prova" in sys.argv, datetime.datetime.now(ROMA)
    fatti = leggi("aggiorna/proposti.json")
    try:
        nuovi = {i: x for i, x in accettati().items() if fatti.get(i, [""])[0] != x[0]}
        if not nuovi:
            return print("Nessun video da mettere")
        if not ufficiale.attivo():
            return print("::warning::Senza l'accesso ufficiale non si sa quando è uscito un video: ci riprova il prossimo lancio")
        N = ufficiale.video(nuovi)
    except ufficiale.SenzaDati as e:
        return print("::warning::Proposte non lette, ci riprova il prossimo lancio:", e)
    D, M, vietato, salta = leggi("contenuti.json"), leggi("mipiace.json"), esclusi(), set(leggi("aggiorna/salta.json"))
    ci_sono = {x["link"][-11:] for x in D}
    S = leggi("aggiorna/talenti.json")
    dubbi = {x["link"][-11:] for x in S["dubbi"]}
    chiavi = {chiave(x["artista"], x["titolo"]) + (x["sezione"] == "live",) for x in D}
    noti = {attacca(x["artista"]): x["artista"] for x in D}
    with concurrent.futures.ThreadPoolExecutor(8) as ex:
        mossi = dict(zip(nuovi, ex.map(si_muove, nuovi)))
    entrati = []
    for i, (t, a, b, g) in reversed(nuovi.items()):   # prima chi è stato accettato prima
        n = N.get(i)
        if n and n["attesa"]:
            print("ASPETTO", i, "première o diretta non ancora finita")
            continue
        no = perche_no(i, a, b, n, ci_sono, chiavi, salta, vietato, adesso, dubbi)
        fatti[i] = [t, no]
        print("NO " if no else "SI ", i, a, "-", b, no)
        if no or i in ci_sono:
            continue
        p = {"link": "https://www.youtube.com/watch?v=" + i, "titolo": b, "artista": noti.get(attacca(a), a), "uscita": n["quando"].date().isoformat(),
             "ora": n["quando"].isoformat(), "durata": n["durata"], "sezione": "live" if DALVIVO.search(n["titolo"]) else "mv", "descrizione": "", "genere": g}
        if not mossi[i] or FERMO.search(n["titolo"]):
            p["girato"] = False
        D.append(p)
        ci_sono.add(i)
        chiavi.add(chiave(a, b) + (p["sezione"] == "live",))
        M["mi"][i], M["v"][i] = n["mi"], n["v"]
        entrati.append(p)
    if prova:
        return print(f"PROVA: {len(entrati)} entrerebbero, niente scritto")
    if dubbi & ci_sono:   # deciso: non è più un dubbio
        scrivi("aggiorna/talenti.json", json.dumps({**S, "dubbi": [x for x in S["dubbi"] if x["link"][-11:] not in ci_sono]}, ensure_ascii=False, indent=1) + "\n")
    scrivi("aggiorna/proposti.json", json.dumps(fatti, ensure_ascii=False, indent=0) + "\n")
    if not entrati:
        return esito("Proposte controllate, nessuna entrata")
    scrivi_contenuti(D)
    M["mi"] = dict(sorted(((k, v) for k, v in M["mi"].items() if v), key=lambda k: -k[1]))
    scrivi("mipiace.json", json.dumps(M))
    esito("Dalle proposte: " + ", ".join(f"{x['artista']} - {x['titolo']}" for x in entrati)[:150] + f" (v{alza_versione()})")


if __name__ == "__main__":
    main()
