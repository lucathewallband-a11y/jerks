"""Dove sta il volto nella copertina dei videoclip appena usciti (volti.json): la goccia grande in cima alla Home (lancio.js) mostra solo copertine con qualcuno dentro, e lo mette in mezzo.
volti.json = {id: [x, y, lato]} in centesimi della copertina; [] = guardata, non c'è nessuno. Solo i videoclip degli ultimi tre mesi: gli altri escono da soli."""
import datetime, json, os, re, urllib.request
from concurrent.futures import ThreadPoolExecutor
import cv2
import numpy as np
from comune import REPO, alza_versione, esito, leggi, scrivi

R = cv2.data.haarcascades


def cerca(im):
    g = cv2.equalizeHist(cv2.cvtColor(im, cv2.COLOR_BGR2GRAY))
    h, w = g.shape
    ce = []
    for f, n in (("haarcascade_frontalface_alt2.xml", 5), ("haarcascade_frontalface_default.xml", 9)):
        q = cv2.CascadeClassifier(R + f).detectMultiScale(g, 1.08, n, minSize=(h // 9, h // 9))
        ce.append([tuple(map(int, a)) for a in q])
    # un volto vale solo se lo vedono tutti e due: un errore in cima alla Home si vede più di un volto mancato
    L = [a for a in ce[0] if any(abs(a[0] + a[2] / 2 - b[0] - b[2] / 2) < a[2] * .4 and abs(a[1] + a[3] / 2 - b[1] - b[3] / 2) < a[3] * .4 for b in ce[1])]
    if not L:
        return []
    x, y, l, k = max(L, key=lambda a: a[2])
    return [round(100 * (x + l / 2) / w), round(100 * (y + k / 2) / h), round(100 * l / w)]


def misura(i):
    for f in ("maxresdefault", "mqdefault"):
        try:
            with urllib.request.urlopen(f"https://i.ytimg.com/vi/{i}/{f}.jpg", timeout=15) as r:
                im = cv2.imdecode(np.frombuffer(r.read(), np.uint8), 1)
                return i, cerca(cv2.resize(im, (960, 540)))
        except Exception:
            continue
    return i, None


def main():
    vecchi = leggi("volti.json") if os.path.exists(os.path.join(REPO, "volti.json")) else {}
    dal = (datetime.date.today() - datetime.timedelta(95)).isoformat()
    c = leggi("catalogo.json")
    mv = c["sezioni"].index("mv")
    ora = {i for i, s, q in zip(c["id"], c["sezione"], c["quando"]) if s == mv and str(q)[:10] >= dal and re.fullmatch(r"[\w-]{11}", i)}
    nuovi = {i: v for i, v in vecchi.items() if i in ora}
    with ThreadPoolExecutor(8) as p:
        nuovi |= {i: v for i, v in p.map(misura, sorted(ora - set(nuovi))) if v is not None}
    nuovi = dict(sorted(nuovi.items()))
    if nuovi != vecchi:
        scrivi("volti.json", json.dumps(nuovi, separators=(",", ":")) + "\n")
        alza_versione()
        esito("Volti al centro della goccia")


if __name__ == "__main__":
    main()
