# Un account torna come appena iscritto, per le prove di Luca (1 gen 2027). Restano l'accesso e il nickname prenotato, sparisce tutto il resto.
# A mano: Actions > "DRP manda gli avvisi" con "azzera" = "guarda:IMPRONTA" (conta e fa la copia, non tocca niente) oppure "svuota:IMPRONTA".
# IMPRONTA = i primi 16 caratteri di sha256("zero:" + id in "nomi"). Il registro è pubblico: si stampano SOLO numeri e la copia cifrata,
# che apre solo chi ha la chiave del progetto (la stessa di partita.py).
# Il telefono si pulisce da solo alla prima apertura: RIPARTE in account.js.
# "riporta:IMPRONTA" rimette carte, doni, preferiti, gioco e profilo com'erano in una copia fatta con "guarda". La copia (JSON, gzip, base64) arriva nella voce
# "copia" e si legge dal file dell'evento: mai metterla in env, GitHub la scriverebbe nel registro. Commenti, amici, nickname e visite restano quelli di adesso.
import base64, datetime, gzip, hashlib, json, os, re, sys, urllib.error, urllib.parse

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


def riporta(db, uid, copia):
    """rimette solo le righe delle carte e del gioco. Prima controlla tutto, poi scrive in una volta sola: o passa intera o non cambia niente"""
    C = {d["name"][len(RADICE) + 1:]: d["fields"] for d in copia if d["name"].startswith(RADICE + "/")}
    if len(C) != len(copia) or not {f"{c}/{uid}" for c in ("profiles", "users", "memoria")} <= set(C):
        raise SystemExit("La copia non è di questo account. Non tocco niente")
    ora = {d["name"][len(RADICE) + 1:]: d["fields"] for d in sue(db, uid)}
    W = []
    for v, f in C.items():
        c = v.split("/")[0]
        if c in ("doni", "gold"):   # doni e puntate di allora che mancano; quelli arrivati dopo restano
            if v in ora or f.get("u", {}).get("stringValue") != uid:
                continue
        elif v not in (f"{c}/{uid}" for c in ("profiles", "users", "memoria", "carte", "regali")):
            continue
        if c == "profiles":
            f = {**f, **{k: ora.get(v, {})[k] for k in ("n", "v") if k in ora.get(v, {})}}
        W.append((v, f))
    segno = {"stringValue": datetime.datetime.now(datetime.timezone.utc).isoformat()}
    R = dict(W)
    R[f"regali/{uid}"] = {**R.get(f"regali/{uid}", ora.get(f"regali/{uid}", {})), "r": segno}   # il telefono che lo vede butta le sue copie (daCapo in account.js)
    chiedi(BASE + ":commit", {"writes": [{"update": {"name": f"{RADICE}/{v}", "fields": f}} for v, f in R.items()]}, testata=db.t)
    print("Rimesse:", len(R), "Scambi fatti, da guardare a mano:", sum(v.startswith("scambi/") and v not in C for v in ora))


def main(cosa):
    m = re.fullmatch(r"(guarda|svuota|riporta):([0-9a-f]{16})", cosa)
    if not m:
        raise SystemExit("Scrivi guarda:IMPRONTA, svuota:IMPRONTA o riporta:IMPRONTA")
    copia = None
    if m[1] == "riporta":
        with open(os.environ["GITHUB_EVENT_PATH"]) as f:
            copia = json.loads(gzip.decompress(base64.b64decode(json.load(f)["inputs"]["copia"])))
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
    if copia:
        return riporta(db, uid, copia)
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
