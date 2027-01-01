# Schizzo, il guardiano: chi viene fermato due volte in 48 ore perde l'account. L'app toglie subito quello che vedono gli altri (profilo, commenti,
# recensioni, articoli); qui, 7 giorni dopo, si cancella tutto il resto. Prima di allora chi fa DRP può rimediare a uno sbaglio col tasto "Riammetti" nel Diary.
# Resta solo la riga "schizzo/{utente}" = {n: 2, t, v: vuotato}, senza la frase scritta: serve a non far rientrare lo stesso account.
# Lo lancia GitHub (.github/workflows/avvisi.yml) nei due giri al giorno. Il registro è pubblico: si stampano SOLO numeri.
import datetime, urllib.parse

from avvisi import BASE, CAPO, RADICE, Dati, a, chiedi

GIORNI = 7
SUE = ["profiles", "board/all/z", "users", "memoria", "ritmo", "avvisi", "carte", "regali", "forza"]   # id = codice utente
DI = [("commenti", "u"), ("vostri", "u"), ("articoli", "u"), ("proposte", "u"), ("candidati", "u"), ("cuori", "u"), ("follow", "f"), ("follow", "o"),
      ("blocchi", "u"), ("blocchi", "b"), ("doni", "u"), ("scambi", "a"), ("scambi", "b"), ("gold", "u"), ("curio", "u"), ("nomi", "u"), ("reports", "by"), ("reports", "u")]


def righe(db, raccolta, campo, uid):
    r = chiedi(BASE + ":runQuery", {"structuredQuery": {"from": [{"collectionId": raccolta}], "limit": 300, "select": {"fields": [{"fieldPath": "__name__"}]},
        "where": {"fieldFilter": {"field": {"fieldPath": campo}, "op": "EQUAL", "value": a(uid)}}}}, testata=db.t)
    return [x["document"]["name"][len(RADICE) + 1:] for x in r if "document" in x]


def svuota(db, uid):
    n = 0
    for c in SUE:
        db.togli(f"{c}/{uid}")   # se non c'è già più, non succede niente
    for c, campo in DI:
        while L := righe(db, c, campo, uid):
            for via in L:
                db.togli(urllib.parse.quote(via))
            n += len(L)
    return n


def segna(db, uid):
    chiedi(f"{BASE}/schizzo/{uid}?updateMask.fieldPaths=v&updateMask.fieldPaths=x&currentDocument.exists=true", {"fields": {"v": a(True)}}, "PATCH", db.t)


def main():
    db, adesso, fermi, vuoti = Dati(), datetime.datetime.now(datetime.timezone.utc), 0, 0
    for uid, d in list(db.tutti("schizzo")):
        t = datetime.datetime.fromisoformat(d["t"][:19] + "+00:00")
        if d["n"] == 2 and not d.get("v") and uid != CAPO and adesso - t > datetime.timedelta(days=GIORNI):
            svuota(db, uid)
            segna(db, uid)
            vuoti += 1
        elif d["n"] == 1 and adesso - t > datetime.timedelta(days=GIORNI):
            db.togli(f"schizzo/{uid}")   # passate le 48 ore non conta più: non si tiene
        else:
            fermi += 1
    addii = 0
    for uid, d in list(db.tutti("addii")):   # chi ha cancellato l'account dal Diary: l'accesso l'ha già tolto l'app
        if uid != CAPO:
            svuota(db, uid)
            db.togli(f"schizzo/{uid}")
            db.togli(f"addii/{uid}")
            addii += 1
    print(f"Addii: {addii} account cancellati da chi li aveva")
    print(f"Schizzo: {fermi} righe tenute, {vuoti} account svuotati")


if __name__ == "__main__":
    main()
