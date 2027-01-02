# python3 -B prove/dubbi.test.py : cosa entra da solo, cosa aspetta Luca nel backoffice e cosa si butta. Senza rete.
import datetime, json, os, sys

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "aggiorna"))
import aggiorna, comune, proposti, ufficiale

ora = datetime.datetime.now(comune.ROMA)
A = [{"nome": "Pinco Nuovo", "genere": "Rap", "canali": ["UC1"]}]
noti = {comune.attacca(n): n for n in ("Pinco Nuovo", "Pallino")}
voce = lambda t, **k: {"id": "aaaaaaaaaaa", "canale": "UC1", "nome": "Pinco Nuovo", "titolo": t, "quando": ora, "corto": False, "desc": "", "v": 9, "mi": 1, **k}
dice = lambda t, **k: aggiorna.giudica(voce(t, **k), A, noti, lambda s: "vietato" in s.lower())
for t in ("PINCO NUOVO - Bella (Official Video)", "Pinco Nuovo - Auguri amore (Video Ufficiale)", "Pinco Nuovo, Pallino - Bella"):
    assert dice(t)[0], t
for t in ("Pinco Nuovo ❌ Altro ❌ Terzo - DISCOTECA (Official Video)", "BELLA", "Pinco Nuovo - Bella (Remastered)", "Pinco Nuovo - Cover (Official Video)", "Pinco Nuovo - Auguri"):
    p, no = dice(t)
    assert not p and no.startswith("a mano: "), (t, no)
for t in ("Pinco Nuovo - Bella (Trailer)", "Pinco Nuovo - TOUR 2027", "#12 Pinco Nuovo live @ Bar (Tourdiary)", "Podcast con Pinco Nuovo", "Vietato - Bella"):
    p, no = dice(t)
    assert not p and not no.startswith("a mano"), (t, no)
assert aggiorna.proposta(voce("PINCO NUOVO ❌ PALLINO - DISCOTECA (Official Video)"), A, noti) == {"a": "Pinco Nuovo, Pallino", "b": "Discoteca", "g": "Rap"}
assert aggiorna.proposta(voce("BELLA"), A, noti) == {"g": "Rap"}

# in talenti.json finisce una volta sola, e solo se si può mettere
scritto = {"aggiorna/talenti.json": {"data": "", "dubbi": [{"giorno": "2027-01-01", "link": "https://youtu.be/giaccccccce", "titolo": "x", "grazie": "", "perche": "y"}]}}
aggiorna.leggi = lambda f: json.loads(json.dumps(scritto[f]))
aggiorna.scrivi = lambda f, s: scritto.update({f: json.loads(s)})
ufficiale.attivo = lambda: True
T = dict(ok=True, attesa=False, sec=67, durata="1:07", nome="Pinco Nuovo", titolo="BELLA")
ufficiale.video = lambda ids: {i: {**T, **{"b" * 11: {"ok": False}, "c" * 11: {"sec": 40}, "d" * 11: {"attesa": True}}.get(i, {})} for i in ids}
L = [(voce("BELLA", id=i), A, "dura 1:07") for i in ("a" * 11, "b" * 11, "c" * 11, "d" * 11, "giaccccccce")]
assert aggiorna.manda_dubbi(L, noti, ora) == 1 and aggiorna.manda_dubbi(L, noti, ora) == 0
d = scritto["aggiorna/talenti.json"]["dubbi"]
assert len(d) == 2 and d[1]["link"].endswith("a" * 11) and d[1]["durata"] == "1:07" and d[1]["g"] == "Rap" and "a" not in d[1]

# approvato da Luca: la durata l'ha già vista lui, il resto vale sempre
n = dict(ok=True, quando=ora, titolo="x", nome="y", desc="", sec=2557)
no = lambda n, dubbi=(): proposti.perche_no("a" * 11, "Uno", "Bella", n, set(), set(), set(), lambda s: False, ora, dubbi)
assert "20 minuti" in no(n) and no(n, {"a" * 11}) == "" and "non si vede" in no({**n, "ok": False}, {"a" * 11}) and "365" in no({**n, "quando": ora - datetime.timedelta(days=400)}, {"a" * 11})
print("ok")
