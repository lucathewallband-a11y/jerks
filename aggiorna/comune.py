# Pezzi usati da tutti gli script di questa cartella: file del repo, confronto dei nomi, artisti esclusi, versione dell'app.
import hashlib, json, os, re, sys, unicodedata
from zoneinfo import ZoneInfo

QUI = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(QUI)
ROMA = ZoneInfo("Europe/Rome")
CODICE = "app.js"   # dove stanno gli artisti esclusi


def leggi(nome):
    with open(os.path.join(REPO, nome), encoding="utf8") as f:
        return json.load(f)


def testo(nome):
    with open(os.path.join(REPO, nome), encoding="utf8") as f:
        return f.read()


def scrivi(nome, s):
    with open(os.path.join(REPO, nome), "w", encoding="utf8") as f:
        f.write(s)


def norm(s):
    s = unicodedata.normalize("NFKD", s.lower().replace("¥", "y"))
    return re.sub(r"[^a-z0-9]+", " ", "".join(c for c in s if not unicodedata.combining(c))).strip()


def attacca(s):
    """Per riconoscere i nomi: JLORD = J Lord, 22 Simba = 22simba."""
    return norm(s).replace(" ", "")


# L'unico elenco degli esclusi è quello dentro app.js (MAI, VIA, SOLOPARLA).
def esclusi():
    """-> funzione che dice se in un testo c'è un artista escluso da Luca."""
    codice = testo(CODICE)
    mai = re.search(r'const MAI\s*=\s*new Set\(\s*"([^"]+)"', codice)
    via = re.search(r"const VIA\s*=\s*/(.+?)/i;", codice)
    parla = re.search(r"SOLOPARLA\s*=\s*/(.+?)/i", codice)
    if not (mai and via and parla) or len(mai[1].split("|")) < 50:
        sys.exit(f"Non trovo gli artisti esclusi in {CODICE}: non aggiungo niente")
    nomi = mai[1].split("|")
    rx = [re.compile(via[1], re.I), re.compile(parla[1], re.I)]

    def controlla(s):
        t = " " + re.sub(r"emma nolde|mina vagante", "", norm(s)) + " "
        return any(r.search(s) for r in rx) or any(f" {n} " in t for n in nomi)
    return controlla


def scrivi_contenuti(D):
    scrivi("contenuti.json", "[\n" + ",\n".join(json.dumps(x, ensure_ascii=False) for x in D) + "\n]\n")


def alza_versione():
    """Da chiamare quando cambia qualcosa nell'app: chi ha già DRP sul telefono scarica il nuovo solo se la versione sale.
    I .json si chiedono con la versione. I file .js e .css con la loro impronta (?v=...), così si riscaricano solo se sono cambiati davvero."""
    pagina = testo("index.html")
    pagina = re.sub(r'((?:src|href)="([\w-]+\.(?:js|css))\?v=)\w+"', lambda m: f'{m[1]}{hashlib.sha256(testo(m[2]).encode()).hexdigest()[:8]}"', pagina)
    v = int(re.search(r'const VER="(\d+)"', pagina)[1]) + 1
    scrivi("index.html", re.sub(r'const VER="\d+"', f'const VER="{v}"', pagina, count=1))
    scrivi("version.json", json.dumps({"v": str(v)}) + "\n")
    return v


def esito(messaggio):
    """Il messaggio del commit: lo legge aggiorna/salva.sh. Se scrivono in due, il primo fa da titolo."""
    print(messaggio)
    if os.environ.get("ESITO"):
        with open(os.environ["ESITO"], "a", encoding="utf8") as f:
            f.write(re.sub(r"[\r\n]", " ", messaggio) + "\n\n")


def riepilogo(titolo, righe):
    """Quello che va guardato da una persona, in cima alla pagina del lancio su GitHub."""
    if righe and os.environ.get("GITHUB_STEP_SUMMARY"):
        with open(os.environ["GITHUB_STEP_SUMMARY"], "a", encoding="utf8") as f:
            f.write(f"### {titolo}\n\n" + "\n".join("- " + r for r in righe) + "\n")
