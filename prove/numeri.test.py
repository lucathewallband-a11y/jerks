# I numeri di YouTube fuori dal repo: python3 -B prove/numeri.test.py (non tocca i file veri)
import json, os, shutil, subprocess, sys, tempfile
QUI = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
sys.path.insert(0, os.path.join(QUI, "aggiorna"))
import comune, numeri

assert not subprocess.run(["git", "ls-files", "mipiace.json"], cwd=QUI, capture_output=True, text=True).stdout, "mipiace.json è tornato nel repo"
C = comune.leggi("catalogo.json")
assert C["mi"] == C["v"] == [], "ci sono numeri in catalogo.json"
assert len(C["id"]) == len(C["due"]) == len(C["gr"])

with tempfile.TemporaryDirectory() as d:
    for f in ("contenuti", "catalogo", "trap", "napoli", "punk", "indietano", "bolo", "liguria"):
        f += ".json"
        shutil.copy(os.path.join(QUI, f), d)
    shutil.copy(os.path.join(QUI, "app.js"), d)
    comune.REPO = numeri.REPO = d
    # senza numeri (sul computer di chi modifica) le scelte restano quelle di prima
    N = json.loads(comune.catalogo())
    assert N["due"] == C["due"] and N["gr"] == C["gr"]
    # coi numeri si rifanno
    i = C["id"][0]
    M = {**comune.numeri(), "totale": "2027-01-02T15:19", "feed": "2027-01-02T15:44", "mi": {i: 999999, "_-_-_-_-_-_": 0}, "v": {i: 12345678}}
    comune.scrivi_numeri(M)
    assert sum(json.loads(comune.catalogo())["gr"]) == 1
    r = numeri.riga(comune.numeri())
    a, b, c = r["x"].split(":")
    assert (a, int(b, 36), int(c, 36)) == (i, 999999, 12345678) and r["t"] == 1798899540000, r
    # numeri riletti, pezzi uguali: il catalogo non cambia, quindi niente versione nuova
    prima = comune.catalogo()
    comune.scrivi_numeri({**M, "mi": {i: 1000005}})
    assert comune.catalogo() == prima
assert numeri.riga({"totale": ""}) is None
print("ok")
