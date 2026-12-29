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


def catalogo():
    """Il testo di catalogo.json: contenuti.json e mipiace.json insieme, per colonne, come li scarica l'app (pesa la metà). Si rifà a ogni versione: mai toccarlo a mano."""
    D, M = leggi("contenuti.json"), leggi("mipiace.json")
    fissi = {"link", "titolo", "artista", "uscita", "ora", "durata", "sezione", "genere"}
    sezioni, generi = (sorted({x.get(k, "") for x in D}) for k in ("sezione", "genere"))
    C = dict(sezioni=sezioni, generi=generi, id=[], quando=[], titolo=[], artista=[], durata=[], sezione=[], genere=[], mi=[], v=[], altro={})
    for n, x in enumerate(D):
        m = re.search(r"(?:v=|youtu\.be/|shorts/|embed/)([\w-]{11})", x["link"])
        i = m[1] if m else x["link"]
        resto = {k: v for k, v in x.items() if k not in fissi and v != ""}
        if not m:   # TikTok e Dailymotion: serve il link intero
            resto["link"] = x["link"]
        if x.get("ora") and x["ora"][:10] != x["uscita"]:
            resto["uscita"] = x["uscita"]
        for k, v in dict(id=i, quando=x.get("ora") or x["uscita"], titolo=x["titolo"], artista=x["artista"], durata=x["durata"],
                         sezione=sezioni.index(x["sezione"]), genere=generi.index(x.get("genere", "")), mi=M["mi"].get(i, 0), v=M["v"].get(i, 0)).items():
            C[k].append(v)
        if resto:
            C["altro"][n] = resto
    return "{\n" + ",\n".join(json.dumps(k) + ":" + json.dumps(v, ensure_ascii=False, separators=(",", ":")) for k, v in C.items()) + "\n}\n"


def alza_versione():
    """Da chiamare quando cambia qualcosa nell'app: chi ha già DRP sul telefono scarica il nuovo solo se la versione sale.
    Rifà catalogo.json e le impronte (?v=...) dei file, così dal telefono si riscarica solo quello che è cambiato davvero:
    quelle dei .js e .css scritti nella pagina, e in IMP quelle dei .json e dei file che app.js carica dopo."""
    scrivi("catalogo.json", catalogo())
    impronta = lambda f: hashlib.sha256(testo(f).encode()).hexdigest()[:8]
    pagina = testo("index.html")
    if not re.search(r"\bIMP=\{", pagina):
        sys.exit("In index.html manca IMP con le impronte: è finita la riga vecchia unendo due rami. Rimettere quella di main.")
    pagina = re.sub(r'((?:src|href)="([\w-]+\.(?:js|css))\?v=)\w+"', lambda m: f'{m[1]}{impronta(m[2])}"', pagina)
    dopo = sorted(set(re.findall(r'\bdati\("(\w+)"\)', testo(CODICE))) | set(re.search(r'"([\w ]+)"\.split\(" "\)\.forEach\(dati\)', pagina)[1].split()))
    file = [f + ".json" for f in dopo] + re.findall(r'\bcon\("([\w.]+)"\)', testo(CODICE))
    pagina = re.sub(r"\bIMP=\{.*?\}", "IMP=" + json.dumps({f: impronta(f) for f in file}, separators=(",", ":")), pagina, count=1)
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
