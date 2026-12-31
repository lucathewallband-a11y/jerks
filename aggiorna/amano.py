# I comandi del modulo "DRP: comandi a mano" (.github/workflows/amano.yml). Legge COSA, NOME, LINK e GENERE dall'ambiente.
#   Togli un video      via da contenuti.json, e in salta.json così non rientra
#   Segui un artista    in canali.json: al giro subito dopo entra la sua musica
#   Escludi un artista  nell'elenco MAI: sparisce da tutta l'app, duetti compresi
#   Artista che chiede di uscire   come sopra, e in più via foto, sagome e nome da tutte le carte: vedi ritira.py
import json, os, re, sys

from comune import CODICE, alza_versione, attacca, citati, esclusi, esito, leggi, norm, scrivi, scrivi_contenuti, testo
from ritira import ritira

ALTROVE = ("registi.json", "produttori.json", "oro.json", "indietano.json", "under25.json", "magazine.json")


def togli(link):
    m = re.search(r"(?:v=|youtu\.be/|shorts/|embed/|live/|/v/|#v-)([\w-]{11})(?![\w-])", link)
    if not m:
        sys.exit("::error::Non trovo il video in questo link")
    i, D = m[1], leggi("contenuti.json")
    via = [x for x in D if x["link"][-11:] == i]
    if not via:
        sys.exit("::error::Questo video non è su DRP")
    dove = [f for f in ALTROVE if i in citati(f)]
    if dove:
        sys.exit(f"::error::Questo video è usato anche in {', '.join(dove)}: prima va cambiato lì")
    scrivi_contenuti([x for x in D if x["link"][-11:] != i])
    scrivi("aggiorna/salta.json", json.dumps(leggi("aggiorna/salta.json") + [i], indent=0) + "\n")
    return f"Tolto: {via[0]['artista']} - {via[0]['titolo']}"


def segui(nome, link, genere):
    m = re.search(r"channel/(UC[\w-]{22})(?![\w-])", link)
    if not m or not nome:
        sys.exit("::error::Servono il nome e il link del canale nella forma youtube.com/channel/UC...")
    if esclusi()(nome):
        sys.exit("::error::Questo artista è tra gli esclusi")
    L = leggi("aggiorna/canali.json")
    suo = next((a for a in L if attacca(a["nome"]) == attacca(nome)), None)
    if suo and m[1] in suo["canali"]:
        sys.exit("::error::Questo canale è già seguito")
    if suo:
        suo["canali"].append(m[1])
    else:
        L.append({"nome": nome, "genere": genere, "canali": [m[1]]})
    scrivi("aggiorna/canali.json", "[\n" + ",\n".join(json.dumps(a, ensure_ascii=False) for a in L) + "\n]\n")
    return f"Ora DRP segue {nome}"


def escludi(nome):
    n, codice = norm(nome), testo(CODICE)
    if len(n) < 2:
        sys.exit("::error::Manca il nome")
    if esclusi()(nome):
        sys.exit("::error::Questo artista è già escluso")
    scrivi(CODICE, re.sub(r'(const MAI\s*=\s*new Set\(\s*"[^"]+)"', lambda m: f'{m[1]}|{n}"', codice, count=1))
    return f"Escluso: {nome}"


def main():
    cosa, nome, link = (os.environ.get(k, "").strip() for k in ("COSA", "NOME", "LINK"))
    fatto = {"Togli un video": lambda: togli(link), "Segui un artista": lambda: segui(nome, link, os.environ.get("GENERE", "Pop")),
             "Escludi un artista": lambda: escludi(nome), "Artista che chiede di uscire": lambda: ritira(nome)}[cosa]()
    if cosa != "Segui un artista":   # lì la versione sale quando entra la musica
        fatto += f" (v{alza_versione()})"
    esito(fatto)


if __name__ == "__main__":
    main()
