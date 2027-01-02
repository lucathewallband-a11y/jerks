# python3 -B prove/ufficio.test.py : i comandi del backoffice, uno per uno e all'indietro, su una copia del repo. Senza rete.
import datetime, json, os, shutil, sys, tempfile

CASA = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
sys.path.insert(0, os.path.join(CASA, "aggiorna"))
import comune

T = tempfile.mkdtemp()
comune.REPO = T
for f in os.listdir(CASA):
    if f.endswith((".json", ".js", ".html", ".css")):
        shutil.copy(os.path.join(CASA, f), T)
for d in ("aggiorna", "backoffice"):
    shutil.copytree(os.path.join(CASA, d), os.path.join(T, d))
import ufficiale, ufficio

ETI = next(iter(comune.leggi("aggiorna/etichette.json")))
ufficiale.attivo = lambda: True
ufficiale.video = lambda L: {"vvvvvvvvvvv": {"canale": "UC" + "x" * 22, "nome": "Pinco Nuovo"}, "eeeeeeeeeee": {"canale": ETI, "nome": "Etichetta"}}
ufficiale.api = lambda r, **p: {"items": [{"id": "UC" + "y" * 22, "snippet": {"title": "Pallino"}}] if p.get("forHandle") == "@pallino" else []}
FILE = ("contenuti.json", "aggiorna/salta.json", "aggiorna/canali.json", "aggiorna/talenti.json", "banner.json", "app.js")
foto = lambda: {f: comune.testo(f) for f in FILE}
adesso, fatti, n = datetime.datetime.now(comune.ROMA), [], 0


def dai(**c):
    global n
    n += 1
    ufficio.esegui([{"id": f"{n:013}", **c}], fatti, adesso)
    return fatti[-1]


def avanti_e_indietro(**c):
    prima = foto()
    r = dai(**c)
    assert r["ok"], r
    dopo = foto()
    assert dopo != prima, c
    json.dumps(r)
    assert dai(c="annulla", r=r["id"])["ok"] and r["annullato"]
    assert not dai(c="annulla", r=r["id"])["ok"], "due volte no"
    for f in FILE:
        a, b = prima[f], foto()[f]
        if f.endswith(".json"):   # l'ordine può cambiare, quello che c'è no
            a, b = (sorted(json.dumps(x, sort_keys=True) for x in (L if isinstance(L, list) else L["dubbi"])) for L in (json.loads(a), json.loads(b)))
        assert a == b, (c, f)
    return dopo, r


# un video che non sta in altre sezioni
altrove = comune.citati("registi.json", "produttori.json", "oro.json", "indietano.json", "under25.json", "magazine.json")
x = next(x for x in comune.leggi("contenuti.json") if "youtube" in x["link"] and x["link"][-11:] not in altrove)
v = x["link"][-11:]
dopo, _ = avanti_e_indietro(c="togli", v=v)
assert v not in dopo["contenuti.json"] and v in dopo["aggiorna/salta.json"]
dopo, _ = avanti_e_indietro(c="correggi", v=v, a="Artista Nuovo", b='Titolo "nuovo"', g="Rock")
assert "Artista Nuovo" in dopo["contenuti.json"]
dopo, r = avanti_e_indietro(c="segui", a="Pinco Nuovo", v="vvvvvvvvvvv", g="Rap")
assert "UC" + "x" * 22 in dopo["aggiorna/canali.json"] and "Pinco Nuovo" in r["testo"]
avanti_e_indietro(c="segui", a="Pallino", v="@pallino", g="Pop")
dopo, _ = avanti_e_indietro(c="escludi", a="Pinco Nuovo")
assert "|pinco nuovo\"" in dopo["app.js"]
avanti_e_indietro(c="banner", a="Sponsor", l="https://esempio.it/a?b=c", i="https://esempio.it/i.png", p="top", d="2027-01-02", e="2027-01-09")
S = comune.leggi("aggiorna/talenti.json")
S["dubbi"] = [{"giorno": "2027-01-01", "link": "https://youtu.be/ddddddddddd", "titolo": "A | B", "grazie": "prod. C", "perche": "boh"}]
comune.scrivi("aggiorna/talenti.json", json.dumps(S))
dopo, _ = avanti_e_indietro(c="scarta", v="ddddddddddd")
assert "ddddddddddd" not in dopo["aggiorna/talenti.json"] and "ddddddddddd" in dopo["aggiorna/salta.json"]
assert dai(c="banner", a="Resta", l="https://esempio.it", p="home")["ok"]
avanti_e_indietro(c="sbanner", a="Resta", l="https://esempio.it")

# quello che non si può fare non tocca niente e dice perché
prima = foto()
for c in (dict(c="togli", v="nonesiste00"), dict(c="togli"), dict(c="correggi", v=v, a="A", b="B", g="Rock"), dict(c="correggi", v=v, a="Annalisa", b="B", g="Rock"),
          dict(c="correggi", v=v, a="Uno", b="B", g="Jazz"), dict(c="segui", a="Uno", v="eeeeeeeeeee", g="Pop"), dict(c="segui", a="Uno", v="@nessuno", g="Pop"), dict(c="segui", a="Uno", v="zzz", g="Pop"),
          dict(c="segui", a="Annalisa", v="vvvvvvvvvvv", g="Pop"), dict(c="escludi", a='"'), dict(c="escludi"), dict(c="scarta", v="../x"), dict(c="sbanner", a="Nessuno", l="https://x.it"),
          dict(c="banner", a="X", l="javascript:alert(1)", p="top"), dict(c="banner", a="X", l="https://x.it", p="altro"), dict(c="banner", a="X", l="https://x.it", p="top", d="2027-02-02", e="2027-01-01"),
          dict(c="annulla", r="boh"), dict(c="rm"), dict()):
    r = dai(**c)
    assert not r["ok"] and r["perche"], c
assert foto() == prima

comune.scrivi("aggiorna/ufficio.json", "[]\n")   # nel repo ci sono le mosse vere
# dal comando al file: una volta sola, i vecchi mai, la versione sale solo se cambia l'app
ora = lambda g=0: (adesso - datetime.timedelta(days=g)).astimezone(datetime.timezone.utc).isoformat()
ufficio.comandi = lambda: [{"id": "1" * 13, "t": ora(20), "c": "escludi", "a": "Troppo Vecchio"}, {"id": "2" * 13, "t": ora(), "c": "escludi", "a": "Pinco Nuovo"}]
V = lambda: int(comune.leggi("version.json")["v"])
v0 = V()
ufficio.main()
assert V() == v0 + 1 and "|pinco nuovo\"" in comune.testo("app.js") and "troppo vecchio" not in comune.testo("app.js")
ufficio.main()
assert V() == v0 + 1 and len(comune.leggi("aggiorna/ufficio.json")) == 1
ufficio.comandi = lambda: None
ufficio.main()
shutil.rmtree(T)
print("ok")
