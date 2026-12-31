# Le settimane chiuse di Gold Drop, in una riga sola: "gold/chiusa_{settimana}" = {r: [{u, v}]}, le puntate di tutti.
# Senza, ogni telefono che entra leggeva una riga per ogni utente e per ogni settimana passata: con cento persone finivano in un giorno le letture gratuite di Firestore.
# Il verdetto lo fa sempre l'app, con le stesse puntate. Queste righe le può scrivere solo GitHub: le regole Firestore accettano dagli utenti solo "{settimana}_{utente}".
# Lo lancia .github/workflows/avvisi.yml. Il registro è pubblico: si stampano SOLO numeri.
import datetime

from avvisi import BASE, RADICE, Dati, a, chiedi, da

PRIMA = datetime.date(2026, 12, 25)
TANTI = 8000   # oltre non ci sta in una riga di Firestore (1 MB)


def settimane(adesso):
    """Come chiuse() in app.js: si chiude il venerdì dopo, all'una di Greenwich."""
    o, g = [], PRIMA
    while datetime.datetime.combine(g + datetime.timedelta(days=7), datetime.time(1), datetime.timezone.utc) <= adesso:
        o.append(g.isoformat())
        g += datetime.timedelta(days=7)
    return o


def puntate(db, raccolta, s):
    r = chiedi(BASE + ":runQuery", {"structuredQuery": {"from": [{"collectionId": raccolta}], "where": {
        "fieldFilter": {"field": {"fieldPath": "w"}, "op": "EQUAL", "value": a(s)}}}}, testata=db.t)
    L = [da({"mapValue": x["document"]}) for x in r if "document" in x]
    db.letture += max(1, len(L))
    return [{"u": x["u"], "v": x["v"]} for x in L if isinstance(x.get("v"), list) and isinstance(x.get("u"), str)]


def main():
    db, S, n = Dati(), settimane(datetime.datetime.now(datetime.timezone.utc)), 0
    for c in ("gold",):   # "curio" non serve più: le carte base si prendono droppando
        if not S or db.uno(f"{c}/chiusa_{S[-1]}") is not None:
            continue
        for s in S:   # una settimana nuova: si rifanno anche le altre, così chi ha cancellato l'account sparisce. L'ultima si scrive per ultima
            r = puntate(db, c, s)
            if len(r) > TANTI:
                print("::warning::Troppe puntate per una riga sola:", len(r))
                continue
            db.scrivi(f"{c}/chiusa_{s}", {"r": r})
            n += 1
    print(f"Settimane chiuse: {len(S)}, righe scritte {n}, {db.letture} letture")


if __name__ == "__main__":
    main()
