# Quali pagine di tour sono nuove o cambiate negli ultimi 8 giorni, per gli artisti di DRP. La lancia GitHub una volta al giorno (.github/workflows/tour.yml).
# Legge solo la mappa pubblica del sito (sitemap, dal robots.txt di allmusicitalia.it): niente testi, niente chiavi, niente AI.
# Scrive aggiorna/tour.json = {indirizzo: data di modifica}. Le date dei concerti le scrive poi il giro quotidiano, che apre solo queste pagine.
import datetime, json, os, re, sys, time, unicodedata, urllib.request
import xml.etree.ElementTree as X

QUI = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(QUI)
MAPPA = "https://www.allmusicitalia.it/sitemap_index.xml"
GIORNI = 8
NS = {"s": "http://www.sitemaps.org/schemas/sitemap/0.9"}


def mappa(url):
    r = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (compatible; sitemap-reader/1.0)"})
    with urllib.request.urlopen(r, timeout=40) as f:
        x = X.fromstring(f.read())
    return [(n.findtext("s:loc", "", NS).strip(), n.findtext("s:lastmod", "", NS).strip()) for n in x]


def slug(s):
    s = "".join(c for c in unicodedata.normalize("NFKD", s.lower()) if not unicodedata.combining(c))
    return re.sub(r"[^a-z0-9]+", "-", s.replace("'", "-")).strip("-")


def leggi(nome):
    with open(os.path.join(REPO, nome), encoding="utf8") as f:
        return json.load(f)


def nostra(pagina, nomi):
    """I nomi corti di una parola (Alfa, Mille, Clara) contano solo in testa all'indirizzo, sennò passa di tutto."""
    p = "-" + pagina + "-"
    return any(p.startswith("-" + n + "-") or (("-" in n or len(n) > 6) and "-" + n + "-" in p) for n in nomi)


def main():
    da = (datetime.date.today() - datetime.timedelta(days=GIORNI)).isoformat()
    nomi = {slug(n) for v in leggi("contenuti.json") for n in re.split(r", | & ", v["artista"])} - {""}
    note = {a["info"] for a in leggi("concerti.json")}
    parti = [u for u, m in mappa(MAPPA) if "post-sitemap" in u and (not m or m[:10] >= da)]
    if not parti:
        sys.exit("Nessuna mappa recente: il sito ha cambiato forma?")
    out, viste = {}, 0
    for u in parti:
        time.sleep(2)
        for loc, m in mappa(u):
            t = re.search(r"/tour/([^/]+)\.html$", loc)
            if not t:
                continue
            viste += 1
            if m[:10] >= da and (loc in note or nostra(t[1], nomi)):
                out[loc] = m[:16]
    if not viste:
        sys.exit("Nessuna pagina di tour nella mappa: il sito ha cambiato forma?")
    with open(os.path.join(QUI, "tour.json"), "w", encoding="utf8") as f:
        json.dump(dict(sorted(out.items())), f, indent=0)
        f.write("\n")
    print(viste, "pagine di tour,", len(out), "da guardare")
    print("\n".join(out))


if __name__ == "__main__":
    main()
