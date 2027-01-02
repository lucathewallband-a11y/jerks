# Link da condividere: per ogni video di contenuti.json una paginetta v/ID.html con copertina e titolo, che porta al video dentro DRP.
# Serve perché WhatsApp, Instagram e gli altri leggono solo la pagina e non quello che c'è dopo il # del link.
# La lancia GitHub insieme ad aggiorna.py, e a ogni modifica di contenuti.json. Crea le pagine nuove, corregge quelle cambiate,
# toglie quelle scadute, vietate o senza più il video. Uso a mano: python3 -B aggiorna/link.py
# Un link senza pagina (tolta, o non ancora fatta) lo prende 404.html: apre il video se c'è, sennò la Home.
# La copertina resta su YouTube: qui c'è solo il suo indirizzo. Se cambia l'indirizzo dell'app, cambiare SITO e rilanciare.
import concurrent.futures, datetime, html, os, re, urllib.error, urllib.request

from comune import REPO, ROMA, esclusi, leggi, numeri, scelte

SITO = "https://lucathewallband-a11y.github.io/jerks/"
CARTELLA = os.path.join(REPO, "v")
GRANDE, PICCOLA = ("hq720", 1280, 720), ("mqdefault", 320, 180)   # la piccola c'è sempre, la grande quasi


def scaduto(uscita, oggi, anni):
    """Come daysLeft in app.js: un anno dopo l'uscita il pezzo sparisce, due per chi sta in due_anni (comune.py)."""
    return f"{int(uscita[:4]) + anni}{uscita[4:]}" <= oggi


def copertina(i):
    try:
        with urllib.request.urlopen(urllib.request.Request(f"https://i.ytimg.com/vi/{i}/{GRANDE[0]}.jpg", method="HEAD"), timeout=20):
            return GRANDE
    except (urllib.error.HTTPError, OSError):
        return PICCOLA


def pagina(x, i, cop):
    nome, w, h = cop
    t = html.escape(f"{x['artista']} – {x['titolo']}")
    d = html.escape(x["descrizione"] or "Guardalo su DRP. Drop the music.")
    return f"""<!DOCTYPE html>
<html lang="it"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{t} | DRP</title>
<meta name="description" content="{d}"><meta name="theme-color" content="#141414">
<meta property="og:site_name" content="DRP"><meta property="og:type" content="website"><meta property="og:locale" content="it_IT">
<meta property="og:url" content="{SITO}v/{i}"><meta property="og:title" content="{t}"><meta property="og:description" content="{d}">
<meta property="og:image" content="https://i.ytimg.com/vi/{i}/{nome}.jpg"><meta property="og:image:width" content="{w}"><meta property="og:image:height" content="{h}">
<meta name="twitter:card" content="summary_large_image">
<script>location.replace("../#v-{i}")</script>
<style>body{{margin:0;background:#141414}}a{{color:#f6f6f7;font:16px system-ui,sans-serif}}</style></head>
<body><noscript><a href="../#v-{i}">{t}</a></noscript></body></html>
"""


def main():
    oggi = datetime.datetime.now(ROMA).date()
    recente = (oggi - datetime.timedelta(days=7)).isoformat()
    vietato = esclusi()
    os.makedirs(CARTELLA, exist_ok=True)
    prima = {}
    for f in os.listdir(CARTELLA):
        with open(os.path.join(CARTELLA, f), encoding="utf8") as h:
            prima[f] = h.read()

    vivi, D = {}, leggi("contenuti.json")
    due = scelte(D, numeri(), leggi("catalogo.json"))[0]
    for x in D:
        m = re.search(r"(?:v=|youtu\.be/|shorts/|embed/)([\w-]{11})", x["link"])
        if m and not scaduto(x["uscita"], oggi.isoformat(), 2 if x["link"] in due else 1) and not vietato(x["artista"] + ", " + x["titolo"]):
            vivi[m[1]] = x

    # Si chiede a YouTube solo per le pagine nuove e, nei primi giorni, per chi non aveva ancora la copertina grande
    cop, da_chiedere = {}, []
    for i, x in vivi.items():
        p = prima.get(i + ".html", "")
        if f"/{GRANDE[0]}.jpg" in p:
            cop[i] = GRANDE
        elif p and x["uscita"] < recente:
            cop[i] = PICCOLA
        else:
            da_chiedere.append(i)
    with concurrent.futures.ThreadPoolExecutor(8) as ex:
        cop.update(zip(da_chiedere, ex.map(copertina, da_chiedere)))

    scritte = 0
    for i, x in vivi.items():
        s = pagina(x, i, cop[i])
        if prima.get(i + ".html") != s:
            scritte += 1
            with open(os.path.join(CARTELLA, i + ".html"), "w", encoding="utf8") as h:
                h.write(s)
    via = [f for f in prima if f[:-5] not in vivi]
    for f in via:
        os.remove(os.path.join(CARTELLA, f))
    print(f"Link da condividere: {len(vivi)} pagine, {scritte} scritte, {len(via)} tolte")


if __name__ == "__main__":
    main()
