# La carta in regalo per il 2027 (Luca, 31 dic 2026): un biglietto a testa, "regali/{utente}" = {i: ""}, per chi si è iscritto prima della mezzanotte di Capodanno.
# Quando uno si è iscritto lo dice Firestore (createTime del profilo), non il telefono. I biglietti già usati non si toccano mai.
# "pubblico/regalo" = {n: i nomi che hanno un posto nell'album}: lo leggono le regole, così nessuno si inventa una carta.
# Lo lancia .github/workflows/avvisi.yml. Il registro è pubblico: si stampano SOLO numeri.
import datetime
import json
import os
import urllib.error

from avvisi import BASE, Dati, a, chiedi

MEZZANOTTE = datetime.datetime(2026, 12, 31, 23, tzinfo=datetime.timezone.utc)
FINE = datetime.datetime(2027, 1, 6, 23, tzinfo=datetime.timezone.utc)
DRP = "sOysWpSYUITi2WzErwbY1SjX8lC3"   # Luca ha già tutte le carte


def elenco(db, raccolta):
    """(id, quando è nata la riga) di tutta la raccolta, senza leggerne il contenuto."""
    pagina = ""
    while True:
        r = chiedi(f"{BASE}/{raccolta}?pageSize=300&mask.fieldPaths=t" + (f"&pageToken={pagina}" if pagina else ""), testata=db.t)
        for d in r.get("documents", []):
            db.letture += 1
            yield d["name"].rsplit("/", 1)[1], datetime.datetime.fromisoformat(d["createTime"][:19] + "+00:00")
        pagina = r.get("nextPageToken")
        if not pagina:
            return


def main(adesso=None):
    if (adesso or datetime.datetime.now(datetime.timezone.utc)) >= FINE:
        return print("Regalo di Capodanno: finito")
    db, n = Dati(), 0
    with open(os.path.join(os.path.dirname(__file__), "..", "album.json"), encoding="utf-8") as f:
        db.scrivi("pubblico/regalo", {"n": list(dict.fromkeys(x.split("|")[0] for x in json.load(f)))})   # "Geolier|lava" è un posto in più, non un altro artista
    hanno = {u for u, _ in elenco(db, "regali")}
    for u, nato in list(elenco(db, "profiles")):
        if u in hanno or u == DRP or nato >= MEZZANOTTE:
            continue
        try:   # crea e basta: se nel frattempo c'è già, resta quello
            chiedi(f"{BASE}/regali?documentId={u}", {"fields": {"i": a("")}}, testata=db.t)
            n += 1
        except urllib.error.HTTPError as e:
            if e.code != 409:
                raise
    print(f"Regalo di Capodanno: {n} biglietti nuovi, {len(hanno)} c'erano già, {db.letture} letture")


if __name__ == "__main__":
    main()
