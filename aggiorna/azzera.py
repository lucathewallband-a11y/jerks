# Un account torna come appena iscritto, per le prove di Luca (1 gen 2027). Restano l'accesso e il nickname prenotato, sparisce tutto il resto.
# A mano: Actions > "DRP manda gli avvisi" con "azzera" = "guarda:IMPRONTA" (conta e fa la copia, non tocca niente) oppure "svuota:IMPRONTA".
# IMPRONTA = i primi 16 caratteri di sha256("zero:" + id in "nomi"). Il registro è pubblico: si stampano SOLO numeri e la copia cifrata,
# che apre solo chi ha la chiave del progetto (la stessa di partita.py).
# Il telefono si pulisce da solo alla prima apertura: RIPARTE in account.js.
import hashlib, json, re, sys, urllib.error, urllib.parse

from avvisi import BASE, CAPO, RADICE, Dati, chiedi
from partita import cifra
from schizzo import DI, SUE, righe

impronta = lambda t: hashlib.sha256(("zero:" + t).encode()).hexdigest()[:16]


def sue(db, uid):
    """tutte le righe dell'account, intere: [documento di Firestore]. Il nickname resta prenotato"""
    vie = [f"{c}/{uid}" for c in SUE + ["regali", "schizzo"]]
    for c, campo in DI:
        if c not in ("nomi", "reports"):   # le segnalazioni sono di chi modera
            L = righe(db, c, campo, uid)
            if len(L) >= 300:
                raise SystemExit("Troppe righe: la copia non sarebbe intera")
            vie += L
    o = []
    for v in dict.fromkeys(vie):
        try:
            o.append(chiedi(f"{BASE}/{urllib.parse.quote(v)}", testata=db.t))
        except urllib.error.HTTPError as e:
            if e.code != 404:
                raise
    return o


def main(cosa):
    m = re.fullmatch(r"(guarda|svuota):([0-9a-f]{16})", cosa)
    if not m:
        raise SystemExit("Scrivi guarda:IMPRONTA o svuota:IMPRONTA")
    db = Dati()
    chi = [x["u"] for i, x in db.tutti("nomi") if impronta(i) == m[2]]
    if len(chi) != 1 or chi[0] == CAPO:
        raise SystemExit(f"Account trovati: {len(chi)}. Non tocco niente")
    uid, L = chi[0], None
    L = sue(db, uid)
    via = lambda d: d["name"][len(RADICE) + 1:]
    n = {}
    for d in L:
        c = via(d).split("/")[0]
        n[c] = n.get(c, 0) + 1
    print("Account trovato, impronta", impronta(uid))
    print("Righe:", json.dumps(n))
    print("Settimane con puntate:", sorted(via(d)[5:15] for d in L if via(d).startswith("gold/")))
    t = cifra(json.dumps(L, ensure_ascii=False))
    for k in range(0, len(t), 4000):
        print(f"COPIA{k // 4000:04d}:{t[k:k + 4000]}")
    if m[1] == "guarda":
        return
    for d in L:
        v = via(d)
        db.togli(urllib.parse.quote(v))
        if v.startswith("cuori/"):   # un cuore in meno sotto a quel commento
            c = d["fields"]["c"]["stringValue"]
            try:
                chiedi(BASE + ":commit", {"writes": [{"transform": {"document": f"{RADICE}/commenti/{c}", "fieldTransforms": [{"fieldPath": "h", "increment": {"integerValue": "-1"}}]},
                    "currentDocument": {"exists": True}}]}, testata=db.t)
            except urllib.error.HTTPError as e:
                if e.code not in (400, 404, 409):
                    raise
    print("Tolte:", len(L), "Rimaste:", len(sue(db, uid)))


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "")
