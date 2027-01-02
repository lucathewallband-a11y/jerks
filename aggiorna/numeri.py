# I numeri di YouTube fuori dal repo: le regole di YouTube vietano di tenerli più di 30 giorni, e nella storia di git resterebbero per sempre.
#   rileggi = da aggiorna.yml, solo se la copia dei workflow (mipiace.json, cache di GitHub) è andata persa: li richiede tutti a YouTube
#   manda   = da avvisi.yml, l'unico che può scrivere su Firestore: li mette in "pubblico/numeri", una riga sola sempre riscritta, che l'app legge senza account
# "pubblico/numeri" = {t: quando sono stati riletti tutti (millesimi), x: "id:mi piace:views ..." in base 36, feed, riserva, totale: le ore per il backoffice}.
# Oltre i 25 giorni la riga si cancella da sola; l'app butta comunque la sua copia dopo 30. Nel registro, che è pubblico, solo quanti sono.
import datetime, os, sys

from comune import REPO, ROMA, leggi, numeri, scrivi_numeri

VECCHI = 25   # giorni
VIA = "pubblico/numeri"


def b36(n):
    s = ""
    while n:
        n, r = divmod(n, 36)
        s = "0123456789abcdefghijklmnopqrstuvwxyz"[r] + s
    return s


def riga(M):
    """None se non si sa quando sono stati letti."""
    if not M["totale"]:
        return None
    t = datetime.datetime.fromisoformat(M["totale"]).replace(tzinfo=ROMA)
    x = " ".join(f"{i}:{b36(M['mi'].get(i, 0))}:{b36(M['v'].get(i, 0))}" for i in sorted({*M["mi"], *M["v"]}))
    return {"t": int(t.timestamp() * 1000), "x": x, "feed": M["feed"], "riserva": M["riserva"], "totale": M["totale"]}


def rileggi():
    import ufficiale
    if os.path.exists(os.path.join(REPO, "mipiace.json")):
        return print("I numeri ci sono già")
    if not ufficiale.attivo():
        return print("::warning::Mancano i numeri e manca l'accesso ufficiale")
    try:
        T = ufficiale.video(x["link"][-11:] for x in leggi("contenuti.json") if "youtu" in x["link"])
    except ufficiale.SenzaDati as e:
        return print("::warning::Numeri non riletti, ci riprova il prossimo lancio:", e)
    adesso = datetime.datetime.now(ROMA)
    ieri = f"{adesso.date() - datetime.timedelta(days=1)}T23:59"   # così il giro totale di oggi si fa lo stesso
    scrivi_numeri({**numeri(), "data": str(adesso.date()), "totale": ieri, "feed": adesso.replace(tzinfo=None).isoformat(timespec="minutes"),
                   "mi": {i: n["mi"] for i, n in T.items()}, "v": {i: n["v"] for i, n in T.items() if n["v"]}})
    print(f"Numeri riletti da capo: {len(T)} video")


def manda():
    from avvisi import Dati
    db, r = Dati(), riga(numeri())
    c_e = db.uno(VIA)
    limite = (datetime.datetime.now(ROMA) - datetime.timedelta(days=VECCHI)).timestamp() * 1000
    if r and r["t"] > limite:
        if r == c_e:
            return print("Numeri già aggiornati")
        if c_e and max(r["totale"], r["feed"]) < max(c_e["totale"], c_e["feed"]):
            return print("In Firestore ce ne sono di più nuovi")
        db.scrivi(VIA, r)
        return print(f"Numeri mandati all'app: {r['x'].count(':') // 2} video")
    if c_e and c_e["t"] <= limite:
        db.togli(VIA)
        return print("::warning::Numeri troppo vecchi, cancellati")
    print("Nessun numero da mandare")


if __name__ == "__main__":
    {"rileggi": rileggi, "manda": manda}[sys.argv[1]]()
