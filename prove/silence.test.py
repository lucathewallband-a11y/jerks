# python3 -B prove/silence.test.py : le somme delle partite di Drop the silence, e cosa succede con righe inventate
import json, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "aggiorna"))
from silence import antiche, pagina, pulita, somma, vuoto

C = {"gold|A", "trap|B", "punk|C"}
def riga(**o):
    return json.dumps({"v": 1, "c": "skizzo", "e": "v", "f": 11, "o": 10, "i": 0, "g": ["felpa"], "b": "1,ron+ski,3,5,68,9,0,40,0/11,sil,8,20,10,30,2,200,0",
        "k": [["gold|A", 1, 1, 6, 0, 1, 1], ["trap|B", 2, 0, 4, 1, 1, 0], ["punk|C", 3, 0, 0, 0, 0, 0]], "w": [[0, 1, 4]], "t": [40, [0, 1]], **o})

S = vuoto()
for r in (riga(), riga(e="p", f=1, o=None, b="1,ron,3,68,0,9,0,40,0"), riga(e="a", f=5, o=None), riga(c="droppino")):
    somma(S, pulita(r, C), "2027-01-01")
P = pagina(S)
assert S["n"] == 4 and S["fin"] == 3 and S["v"] == 2
assert P["chi"] == [["skizzo", 75.0, None, 5.7], ["droppino", 25.0, None, 11.0]], P["chi"]
k = {r[0]: r for r in P["k"]}
assert k["gold|A"][1:4] == [100.0, 66.7, 100.0] and k["trap|B"][3] == 0.0 and "punk|C" not in k, P["k"]
assert P["w"] == [["gold|A", "trap|B", 100.0, 66.7, 4.0]], P["w"]
assert P["ne"][0][:2] == ["ronzio", 100.0] and P["g"] == [["felpa", 100.0, 66.7]] and P["voti"] == [0.0, 0.0, 100.0, 0.0], (P["ne"], P["voti"])
# roba inventata: o non entra, o entra solo quello che esiste
for x in ("", "[]", "null", "{}", riga(v=2), riga(c="pippo"), riga(f=99), riga(f=3), riga(k=[["<b>x", 1, 1, 9, 0, 0, 0]]), riga(b=""), riga(k=7), riga(t=3), riga(w=[[1]])):
    assert pulita(x, C) is None, x
x = pulita(riga(k=[["gold|A", -5, 10**9, 3, 0, 1, 0], ["finta|Z", 1, 1, 9, 0, 0, 0]], w=[[0, 1, 4], [0, 77, 1], [0, 0, 3]], g=["oro"], t=[10**9, [1, 0]]), C)
assert x["k"] == {"gold|A": (0, 0, 3, 0, 1, 0)} and not x["w"] and not x["g"] and x["t"] == [0, ["gold|A"]], x
# le partite di prima del conteggio: personaggio ed esito sì, e non abbassano le percentuali delle carte
v = pulita(riga(r=1, k=[], w=[], t=[0, []], g=[]), C)
somma(S, v, "2027-01-01")
P = pagina(S)
assert S["n"] == 5 and S["nk"] == 4 and P["chi"][0][1] == 80.0 and {r[0]: r for r in P["k"]}["gold|A"][1] == 100.0
assert v["chiave"] == pulita(riga(), C)["chiave"] != pulita(riga(e="a", f=5), C)["chiave"]
assert antiche('{"v":1,"r":2,"n":12,"w":3}') == [12, 3] and antiche('{"v":1,"r":2,"n":1e9,"w":-3}') == [0, 0] and antiche(riga()) is None and antiche("x") is None
# la partita letta dal video: si legge tutta, e la sua riga recuperata dal registro (stessi piani e nemici, numeri diversi) si riconosce
casa = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
carte = set(json.load(open(os.path.join(casa, "giococarte.json"), encoding="utf-8")))
for _, v in json.load(open(os.path.join(casa, "aggiorna", "silence-video.json"), encoding="utf-8")):
    x = pulita(json.dumps(v), carte)
    assert x and sum(r[2] for r in x["k"].values()) == sum(r[3] for r in v["k"]) and len(x["b"]) == len(v["b"].split("/")) and len(x["g"]) == len(v["g"])
    y = pulita(json.dumps({**v, "r": 1, "k": [], "w": [], "b": v["b"].replace(",0,", ",1,")}), carte)
    assert y["vecchia"] and y["orma"] == x["orma"] and y["chiave"] != x["chiave"]
S = vuoto()
somma(S, x, "2027-01-01")
P = pagina(S)
assert P["pochi"] == 1 and {r[0]: r[5] for r in P["k"]}["lava|Nancy Coppola"] == 9, P["k"]
# quanto vince una carta con ogni personaggio: solo da tre partite finite in su
S = vuoto()
for e in "vvp":
    somma(S, pulita(riga(e=e), C), "2027-01-01")
somma(S, pulita(riga(c="droppino"), C), "2027-01-01")
assert {r[0]: r[6] for r in pagina(S)["k"]}["gold|A"] == [None, None, 66.7], pagina(S)["k"]
print("ok")
