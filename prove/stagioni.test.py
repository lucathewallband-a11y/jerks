# python3 -B prove/stagioni.test.py  ->  quali dischi valgono e come si scelgono le tre carte del mese, senza rete
import datetime, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "aggiorna"))
from stagioni import mese_dopo, radice, riconosci, scegli, ufficiali

g = lambda s: datetime.date.fromisoformat(s)
def disco(t, d, n=12, chi=1, tipo="Album"):
    return dict(wrapperType="collection", collectionType=tipo, artistId=chi, collectionName=t, trackCount=n, releaseDate=d + "T12:00:00Z")
R = [disco("Uno", "2026-01-16"), disco("Uno - Atto II", "2026-10-15", 26), disco("Due (Deluxe)", "2026-05-08"), disco("Due", "2024-05-08"), disco("Singolo - Single", "2026-12-01", 1),
     disco("Corto - EP", "2026-12-01", 7), disco("Live a Milano", "2026-12-01"), disco("PARK LIVE26", "2026-12-01"), disco("Di un altro", "2026-12-01", chi=2), disco("Domani", "2027-01-02"), disco("Poco", "2026-12-01", 4)]
assert ufficiali(R, 1, g("2027-01-01")) == [["Uno", "2026-01-16", 12], ["Due", "2024-05-08", 12]]
assert ufficiali([dict(disco("Notte", "2026-05-07"), releaseDate="2026-05-07T22:00:00Z")], 1, g("2027-01-01"))[0][1] == "2026-05-08"
assert [x[0] for x in ufficiali([disco("Gli Eroi Muoiono", "2026-01-30"), disco("Gli Eroi Muoiono Post Mortem", "2026-10-30"), disco("Gli Eroi Muoiono 2", "2026-11-30"), disco("4U EP", "2026-12-01", 7)], 1, g("2027-01-01"))] == ["Gli Eroi Muoiono 2", "Gli Eroi Muoiono"]
assert radice("TUTTO È POSSIBILE - ATTO II") == radice("TUTTO È POSSIBILE (Deluxe)") == radice("Tutto è possibile Deluxe") == "tutto e possibile"
assert radice("2") == "2" and (mese_dopo("2026-12"), mese_dopo("2027-01")) == ("2027-01", "2027-02")

b = lambda a, t, n: dict(artistName=a, trackName=t, artistId=n)
assert riconosci("Alfa", [b("Alfa", "Other", 1)] * 9 + [b("Alfa & Ospite", "Bello (feat. Tizio)", 2)], ["Bello (Official Video)"]) == 2
assert riconosci("Alfa", [b("Alfa", "Other", 1)] * 9 + [b("Alfa", "Altra", 2)], ["Bello"]) == 0   # due omonimi e nessuna prova: meglio niente
assert riconosci("Alfa", [b("Alfa", "Other", 1)] * 5 + [b("Tizio & Alfa", "Duetto", 3)], []) == 1
assert riconosci("Alfa", [b("Alfa", "Other", 1)] * 30 + [b("Alfa", "Suo (feat. Kid Yugi)", 2), b("Alfa & ANNA", "Nostro", 2)], [], ["Alfa", "Kid Yugi", "ANNA"]) == 2

A = {x: [["Disco", f"2026-{m:02d}-10", 12]] for m, x in enumerate("LKJIHGFEDCBA", 1)}   # A dicembre, B novembre... L gennaio
tutti = lambda a, m: True
S = scegli({}, g("2027-01-01"), A, {}, tutti)
assert S == {"2027-01": ["A", "B", "C"], "2027-02": ["D", "E", "F"]}, S
assert scegli({}, g("2027-01-01"), A, {"K": 7}, tutti)["2027-01"][0] == "A" and "K" in scegli({}, g("2027-01-01"), A, {"K": 7}, tutti)["2027-01"]   # contano anche i dischi FIMI
# esce un album nuovo a gennaio: gennaio non cambia, febbraio sì
B = {**A, "N": [["Nuovo", "2027-01-15", 10]]}
T = scegli(S, g("2027-01-16"), B, {}, tutti)
assert T == {"2027-01": ["A", "B", "C"], "2027-02": ["N", "D", "E"]}, T
# a tre giorni dal mese nuovo anche quello è chiuso, e il giorno dopo pure
B["M"] = [["Ultimo", "2027-01-29", 10]]
for d in ("2027-01-29", "2027-01-31", "2027-02-01", "2027-02-28"):
    T = scegli(T, g(d), B, {}, tutti)
    assert T["2027-02"] == ["N", "D", "E"] and T["2027-01"] == ["A", "B", "C"], (d, T)
assert T["2027-03"][0] == "M"
# chi esce da DRP lascia il posto, gli altri due restano dove sono
U = scegli(T, g("2027-02-10"), B, {}, lambda a, m: a != "D")
assert U["2027-02"][0] == "N" and U["2027-02"][2] == "E" and U["2027-02"][1] not in ("D", "A", "B", "C", "N", "E"), U
# un album di un anno fa non vale più, e con meno di tre artisti il mese dopo resta vuoto senza rovinare niente
assert scegli({}, g("2027-01-01"), {"V": [["Vecchio", "2026-01-01", 12]]}, {}, tutti) == {}
# un anno intero con un album nuovo a settimana: sempre tre, mai lo stesso due volte
S, P, d = {}, dict(A), g("2027-01-01")
for n in range(365):
    if n % 7 == 0:
        P[f"x{n}"] = [["Disco", str(d), 12]]
    S = scegli(S, d, P, {}, tutti)
    d += datetime.timedelta(1)
L = [a for x in S.values() for a in x]
assert len(S) == 13 and len(L) == len(set(L)) == 39, S
print("OK")
