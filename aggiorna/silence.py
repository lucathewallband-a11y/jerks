# Le statistiche di Drop the silence: somma le partite nuove (righe anonime "silence/{ora}-{posto}", scritte da giococonta.js) e riscrive
#   stato/silence     le somme, da cui riparte il giro dopo (dall'app non si legge)
#   pubblico/silence  quello che mostra la pagina (giocostat.js): solo percentuali
#   silence/tot       quante partite sono, lo legge solo l'account di DRP
# Le righe si leggono una volta sola. Chi gioca le scrive senza account, quindi qui non ci si fida: si tiene solo quello che esiste davvero nel gioco.
# Lo lancia .github/workflows/avvisi.yml. Il registro è pubblico: si stampano SOLO numeri. --rifai = riparte da zero rileggendo tutto.
import json, os, sys

from avvisi import BASE, RADICE, Dati, a, chiedi, da

CASA = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
CHI = ("droppino", "droppina", "skizzo")
GADGET = ("microfono", "cappello", "felpa", "adesivo", "calzini", "maglietta", "peluche", "borsa", "sporta")
NEMICI = ("ronzio", "skip", "muto", "buffering", "fischio", "tacche", "pausa", "tormentone", "playback", "silenzio")
FINE = 11   # il piano del Silenzio
MINIME = 3  # sotto queste partite una percentuale di vittorie non vuol dire niente: la pagina mette un trattino
COPPIE = 6000   # oltre si buttano quelle viste una volta sola


def vuoto():
    return {"fino": "1970-01-01T00:00:00Z", "n": 0, "fin": 0, "v": 0, "chi": {}, "k": {}, "w": {}, "ne": {}, "g": {}, "t": [], "voti": {}, "gg": {}}


def num(x, alto):
    return x if type(x) is int and 0 <= x <= alto else 0


def pulita(testo, carte):
    """La partita come la scrive il gioco, oppure None."""
    try:
        x = json.loads(testo)
        if x["v"] != 1 or x["c"] not in CHI or x["e"] not in ("v", "p", "a") or type(x["f"]) is not int or not 1 <= x["f"] <= FINE or x["e"] == "v" and x["f"] != FINE:
            return None
        K = [(r[0], *[num(q, 999) for q in r[1:7]]) if r[0] in carte and len(r) >= 7 else None for r in x["k"][:120]]
        posto = lambda i: K[i][0] if type(i) is int and 0 <= i < len(K) and K[i] else None
        W = {tuple(sorted((posto(i), posto(j)))): num(q, 200) for i, j, q in x["w"][:150] if posto(i) and posto(j) and i != j}
        B = []
        for r in str(x["b"]).split("/")[:16]:
            p = r.split(",")
            ne = [next((n for n in NEMICI if n[:3] == c), None) for c in p[1].split("+")]
            if all(ne) and len(p) >= 8:
                B.append((set(ne), *[min(999, max(0, int(q))) for q in (p[2], p[3], p[4])]))
        d, L = x["t"]
        return {"c": x["c"], "e": x["e"], "f": x["f"], "o": x.get("o") if x.get("o") in (0, 6, 8, 10) and x["f"] == FINE else None, "g": {g for g in x["g"] if g in GADGET}, "k": {r[0]: r[1:] for r in K if r}, "w": W, "b": B,
                "t": [num(d, 400), [posto(i) for i in L if posto(i)][:12]]} if B and any(r and r[3] for r in K) else None
    except (ValueError, KeyError, TypeError, IndexError, AttributeError):
        return None


def somma(S, x, giorno):
    fin, v = int(x["e"] != "a"), int(x["e"] == "v")
    S["n"] += 1; S["fin"] += fin; S["v"] += v
    S["gg"][giorno] = S["gg"].get(giorno, 0) + 1
    c = S["chi"].setdefault(x["c"], [0, 0, 0, 0])   # partite, finite, vinte, piani
    for i, q in enumerate((1, fin, v, x["f"])):
        c[i] += q
    if x["o"] is not None and fin:
        S["voti"][str(x["o"])] = S["voti"].get(str(x["o"]), 0) + 1
    for id, (of, pr, gi, *_) in x["k"].items():
        k = S["k"].setdefault(id, [0, 0, 0, 0, 0, 0, 0, 0, 0])   # usata in, finite, vinte, offerta, presa, giocate, poi le partite con Droppino, Droppina, Skizzo
        k[3] += of; k[4] += min(pr, of)
        if gi:
            k[0] += 1; k[1] += fin; k[2] += v; k[5] += gi; k[6 + CHI.index(x["c"])] += 1
    for (i, j), q in x["w"].items():
        if q:
            w = S["w"].setdefault(i + "\n" + j, [0, 0, 0, 0])   # partite, finite, vinte, turni
            for n, z in enumerate((1, fin, v, q)):
                w[n] += z
    for g in x["g"]:
        r = S["g"].setdefault(g, [0, 0, 0])
        r[0] += 1; r[1] += fin; r[2] += v
    for i, (ne, turni, persa, resta) in enumerate(x["b"]):
        ko = int(x["e"] == "p" and i == len(x["b"]) - 1)
        for n in ne:
            r = S["ne"].setdefault(n, [0, 0, 0, 0])   # battaglie, ti ha fermato, vita persa, turni
            for m, z in enumerate((1, ko, persa, turni)):
                r[m] += z
    if x["t"][0] and x["t"][1]:
        S["t"] = sorted([*S["t"], [*x["t"], x["c"]]], key=lambda r: -r[0])[:10]


def pagina(S):
    p = lambda q, t, minimo=1: round(1000 * q / t) / 10 if t >= minimo else None
    V = lambda r, i=1: p(r[i + 1], r[i], MINIME)
    return {
        "quando": S["fino"][:16],
        "chi": sorted(([c, p(r[0], S["n"]), V(r), round(r[3] / r[0], 1)] for c, r in S["chi"].items()), key=lambda r: -r[1]),
        "k": sorted(([id, p(r[0], S["n"]), V(r), p(r[4], r[3], MINIME), [p(q, r[0]) or 0 for q in r[6:9]]] for id, r in S["k"].items() if r[0]), key=lambda r: -r[1]),
        # una combo è tale se torna: in almeno due partite, finché sono poche basta che le due carte siano uscite insieme in due turni
        "w": sorted(([*k.split("\n"), p(r[0], S["n"]), V(r), r[3] / r[0]] for k, r in S["w"].items() if r[0] > 1 or S["n"] < 20 and r[3] > 1), key=lambda r: (-r[2], -r[4]))[:300],
        "ne": sorted(([n, p(r[1], max(1, S["fin"] - S["v"])), round(r[2] / r[0], 1), round(r[3] / r[0], 1)] for n, r in S["ne"].items()), key=lambda r: (-r[1], -r[2])),
        "g": sorted(([g, p(r[0], S["n"]), V(r)] for g, r in S["g"].items()), key=lambda r: -r[1]),
        "t": S["t"],
        "voti": [p(S["voti"].get(q, 0), sum(S["voti"].values())) for q in ("6", "8", "10", "0")] if S["voti"] else None,
    }


def nuove(db, fino):
    while True:
        r = chiedi(BASE + ":runQuery", {"structuredQuery": {"from": [{"collectionId": "silence"}], "orderBy": [{"field": {"fieldPath": "t"}}], "limit": 300, "where": {
            "fieldFilter": {"field": {"fieldPath": "t"}, "op": "GREATER_THAN", "value": {"timestampValue": fino}}}}}, testata=db.t)
        L = [da({"mapValue": x["document"]}) for x in r if "document" in x]
        db.letture += max(1, len(L))
        for d in L:
            fino = d["t"]
            yield d
        if len(L) < 300:
            return


def main():
    db = Dati()
    carte = set(json.load(open(os.path.join(CASA, "giococarte.json"), encoding="utf-8")))
    prima = None if "--rifai" in sys.argv else db.uno("stato/silence")
    S, n, no = {**vuoto(), **json.loads(prima["x"])} if prima else vuoto(), 0, 0
    for d in nuove(db, S["fino"]):
        S["fino"] = d["t"]
        x = pulita(d.get("x"), carte)
        if x:
            somma(S, x, d["t"][:10])
            n += 1
        else:
            no += 1
    if n or no:
        if len(S["w"]) > COPPIE:
            S["w"] = {k: r for k, r in S["w"].items() if r[0] > 1}
        J = lambda x: json.dumps(x, ensure_ascii=False, separators=(",", ":"))
        oggi = sorted(S["gg"].items())[-1:] if S["gg"] else []
        scritti = {"stato/silence": {"x": J(S)}, "pubblico/silence": {"x": J(pagina(S))},
                   "silence/tot": {"n": S["n"], "fin": S["fin"], "v": S["v"], "oggi": oggi[0][1] if oggi else 0, "giorno": oggi[0][0] if oggi else ""}}
        # tutte insieme o nessuna, così una partita non si conta due volte
        chiedi(BASE + ":commit", {"writes": [{"update": {"name": f"{RADICE}/{v}", "fields": a(d)["mapValue"]["fields"]}} for v, d in scritti.items()]}, testata=db.t)
    print(f"Partite nuove {n}, scartate {no}, {db.letture} letture")


if __name__ == "__main__":
    try:
        main()
    except OSError as e:   # un intoppo di Google o della rete: le partite aspettano il prossimo giro
        if getattr(e, "code", 500) in (400, 401, 403, 404):
            raise
        print("::warning::Statistiche del gioco rimandate:", getattr(e, "code", type(e).__name__))
