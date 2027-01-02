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


# I numeri di YouTube (mi piace e visualizzazioni) non si possono tenere più di 30 giorni, quindi non stanno MAI nel repo: lì la storia resta per sempre.
# mipiace.json è fuori da git (.gitignore): i workflow se lo passano con la cache di GitHub, che scade da sola, e numeri.py ne mette una copia sola,
# sempre riscritta, in Firestore ("pubblico/numeri"), da dove la legge l'app. Sul proprio computer di solito non c'è, e va bene così.
def numeri():
    try:
        return leggi("mipiace.json")
    except FileNotFoundError:
        return {"data": "", "totale": "", "visti": "", "silenti": "", "riserva": "", "feed": "", "mi": {}, "v": {}}


def scrivi_numeri(M):
    M["mi"] = dict(sorted(((i, n) for i, n in M["mi"].items() if n), key=lambda k: -k[1]))
    scrivi("mipiace.json", json.dumps(M))


def norm(s):
    s = unicodedata.normalize("NFKD", s.lower().replace("¥", "y"))
    return re.sub(r"[^a-z0-9]+", " ", "".join(c for c in s if not unicodedata.combining(c))).strip()


def attacca(s):
    """Per riconoscere i nomi: JLORD = J Lord, 22 Simba = 22simba."""
    return norm(s).replace(" ", "")


def ritirati():
    """I nomi (già passati da norm) di chi ha chiesto di uscire da DRP: l'elenco TOLTI di app.js, che scrive ritira.py."""
    m = re.search(TOLTI, testo(CODICE))
    if not m:
        sys.exit(f"Non trovo l'elenco TOLTI in {CODICE}: non tocco niente")
    return {n for n in m[2].split("|") if n}


TOLTI = r'(const MAI\b[\s\S]*?\bTOLTI = new Set\()"([^"]*)"'
DIVIDI = re.compile(r"\s*(?:,|&|/|\+|[()\[\]|]|\bfeat\b\.?|\bft\b\.?|\bcon\b|\bx\b|\se\s|\s-\s)\s*", re.I)


def nominato(s, nomi):
    """Uno di questi nomi compare intero tra gli artisti o i feat. di s? "ANNA" non è "Anna Carol"."""
    return norm(s) in nomi or any(norm(p) in nomi for p in DIVIDI.split(s))


# L'unico elenco degli esclusi è quello dentro app.js (MAI, VIA, e TOLTI per chi ha chiesto di uscire).
def esclusi():
    """-> funzione che dice se in un testo c'è un artista escluso da Luca."""
    codice = testo(CODICE)
    mai = re.search(r'const MAI\s*=\s*new Set\(\s*"([^"]+)"', codice)
    via = re.search(r"const VIA\s*=\s*/(.+?)/i;", codice)
    if not (mai and via) or len(mai[1].split("|")) < 50:
        sys.exit(f"Non trovo gli artisti esclusi in {CODICE}: non aggiungo niente")
    nomi = mai[1].split("|")
    rx, usciti = re.compile(via[1], re.I), ritirati()

    def controlla(s):
        t = " " + re.sub(r"emma nolde|mina vagante", "", norm(s)) + " "
        return bool(rx.search(s)) or any(f" {n} " in t for n in nomi) or bool(usciti) and nominato(s, usciti)
    return controlla


def citati(*file):
    """Gli id che l'app usa in altre sezioni: quei video non si tolgono da soli. Di registi e produttori conta solo la foto: un video sparito dal loro elenco non si vede e basta."""
    o = ""
    for f in file:
        if f in ("registi.json", "produttori.json"):
            o += " ".join(g["foto"] for g in leggi(f)) if os.path.exists(os.path.join(REPO, f)) else ""
        else:
            o += testo(f)
    return o


def scrivi_contenuti(D):
    scrivi("contenuti.json", "[\n" + ",\n".join(json.dumps(x, ensure_ascii=False) for x in D) + "\n]\n")


# Quanto dura un pezzo: un anno, due per videoclip e live di chi fa numeri piccoli nei generi di nicchia.
GENERI_DUE = {"Pop-Punk", "Indietano", "Indie", "Rock", "Cantautori"}
VIEWS_DUE = 500_000   # chi ha anche un solo video sopra questa soglia segue la regola dell'anno


def due_anni(D, M):
    """-> i link che durano due anni: i generi qui sopra, più gli artisti di Trap Zone, Lava Music, Bolo, Liguria e Punk, se nessuno di chi firma il pezzo ha un video oltre VIEWS_DUE."""
    T, N, P, I, B, L = (leggi(f + ".json") for f in ("trap", "napoli", "punk", "indietano", "bolo", "liguria"))
    zone = {attacca(n) for n in T["artisti"] + N["artisti"] + N["neomelodici"] + B["artisti"] + L["artisti"] + P["emo"] + P["emotrap"] + [g["nome"] for g in I["giro"]]}
    firme = lambda x: [attacca(n) for n in re.split(r"\s*(?:,|&|\+|\bfeat\b\.?)\s*", x["artista"]) if n]
    views, massimo = lambda x: M["v"].get(x["link"][-11:], 0), {}
    for x in D:
        if x["sezione"] in ("mv", "live", "sanremo"):
            n = firme(x)[0]   # conta il primo nome: un ospite non si prende i numeri di un altro
            massimo[n] = max(massimo.get(n, 0), views(x))
    return {x["link"] for x in D if x["sezione"] in ("mv", "live") and (x.get("genere") in GENERI_DUE or zone & set(firme(x)))
            and max([views(x)] + [massimo.get(n, 0) for n in firme(x)]) < VIEWS_DUE}


def scelte(D, M, P):
    """Le due decisioni che dipendono dai numeri, senza i numeri: -> (link che durano due anni, id sopra la soglia di Drop Lava).
    P = il catalogo di prima. Se i numeri qui non ci sono (M vuoto) chi c'era già resta com'era: lo ricontrolla GitHub al primo giro."""
    lunghi, soglia = due_anni(D, M), leggi("napoli.json").get("soglia", 0)
    grandi = {i for i, n in M["mi"].items() if n >= soglia}
    if not M["v"] and P.get("id"):
        prima = dict(zip(P["id"], P["due"]))
        lunghi = {x["link"] for x in D if prima.get(x["link"][-11:], x["link"] in lunghi)}
        grandi = {i for i, g in zip(P["id"], P.get("gr", [])) if g}
    return lunghi, grandi


def catalogo():
    """Il testo di catalogo.json: contenuti.json per colonne, come lo scarica l'app (pesa la metà). Si rifà a ogni versione: mai toccarlo a mano.
    Niente numeri di YouTube: "mi" e "v" restano vuoti solo per chi ha ancora aperta una versione vecchia dell'app."""
    D = leggi("contenuti.json")
    try:
        P = leggi("catalogo.json")
    except (OSError, ValueError):
        P = {}
    lunghi, grandi = scelte(D, numeri(), P)
    fissi = {"link", "titolo", "artista", "uscita", "ora", "durata", "sezione", "genere"}
    sezioni, generi = (sorted({x.get(k, "") for x in D}) for k in ("sezione", "genere"))
    C = dict(sezioni=sezioni, generi=generi, id=[], quando=[], titolo=[], artista=[], durata=[], sezione=[], genere=[], mi=[], v=[], due=[], gr=[], altro={})
    for n, x in enumerate(D):
        m = re.search(r"(?:v=|youtu\.be/|shorts/|embed/)([\w-]{11})", x["link"])
        i = m[1] if m else x["link"]
        resto = {k: v for k, v in x.items() if k not in fissi and v != ""}
        if not m:   # TikTok e Dailymotion: serve il link intero
            resto["link"] = x["link"]
        if x.get("ora") and x["ora"][:10] != x["uscita"]:
            resto["uscita"] = x["uscita"]
        for k, v in dict(id=i, quando=x.get("ora") or x["uscita"], titolo=x["titolo"], artista=x["artista"], durata=x["durata"],
                         sezione=sezioni.index(x["sezione"]), genere=generi.index(x.get("genere", "")), due=int(x["link"] in lunghi), gr=int(i in grandi)).items():
            C[k].append(v)
        if resto:
            C["altro"][n] = resto
    # I pezzi usciti da DRP (Luca, 31 dic 2026: "l'unica cosa che non scade mai è la tua collezione di carte"): il conto delle carte deve
    # riconoscerli per sempre, sennò chi ci ha vinto una carta la perde. Quelli che spariscono da contenuti.json restano qui da soli.
    C["usciti"] = usciti = {}
    ora = set(C["id"])
    for i, r in (P.get("usciti") or {}).items():
        if i not in ora:
            usciti[i] = r
    for n, i in enumerate(P.get("id") or []):
        if i not in ora and i not in usciti:
            usciti[i] = [P["titolo"][n], P["artista"][n], P["sezioni"][P["sezione"][n]], P["generi"][P["genere"][n]], P["quando"][n][:10]]
    # chi è stato ritirato non resta scritto nei titoli, nemmeno da ospite: il suo nome serve solo come artista, per riconoscere la sua carta
    fuori = ritirati()
    for r in usciti.values() if fuori else ():
        if nominato(r[1], fuori):
            r[0] = ""
        elif nominato(r[0], fuori):
            r[0] = re.sub(r"[\s,(\[]*\b(?:feat|ft|con)\b.*$", "", r[0], flags=re.I)
    return "{\n" + ",\n".join(json.dumps(k) + ":" + json.dumps(v, ensure_ascii=False, separators=(",", ":")) for k, v in C.items()) + "\n}\n"


def album():
    """Il posto fisso di ogni artista nell'album delle carte (album.json). I nomi nuovi si aggiungono in fondo e nessuno si sposta mai:
    così la carta che manca a pagina 3 domani è ancora a pagina 3. Mai riordinarlo né togliere nomi.
    "Geolier|lava" = il posto di una versione in più (un artista ha una carta per ogni DROP dove esce): le ha messe in fondo la v590."""
    L = leggi("album.json")
    c_e = {attacca(n) for n in L}
    for x in leggi("contenuti.json") + leggi("curiosity.json"):
        n = re.split(r"\s*(?:,|&|\bfeat\b\.?)\s*", x["artista"])[0].strip()
        if n and attacca(n) not in c_e:
            c_e.add(attacca(n))
            L.append(n)
    return json.dumps(L, ensure_ascii=False, indent=0) + "\n"


def alza_versione():
    """Da chiamare quando cambia qualcosa nell'app: chi ha già DRP sul telefono scarica il nuovo solo se la versione sale.
    Rifà catalogo.json e le impronte (?v=...) dei file, così dal telefono si riscarica solo quello che è cambiato davvero:
    quelle dei .js e .css scritti nella pagina, e in IMP quelle dei .json e dei file che app.js carica dopo."""
    scrivi("catalogo.json", catalogo())
    scrivi("album.json", album())
    impronta = lambda f: hashlib.sha256(testo(f).encode()).hexdigest()[:8]
    pagina = testo("index.html")
    if not re.search(r"\bIMP=\{", pagina):
        sys.exit("In index.html manca IMP con le impronte: è finita la riga vecchia unendo due rami. Rimettere quella di main.")
    pagina = re.sub(r'((?:src|href)="([\w-]+\.(?:js|css))\?v=)\w+"', lambda m: f'{m[1]}{impronta(m[2])}"', pagina)
    dopo = sorted(set(re.findall(r'\bdati\("(\w+)"\)', testo(CODICE))) | set(re.search(r'"([\w ]+)"\.split\(" "\)\.forEach\(dati\)', pagina)[1].split()))
    file = [f + ".json" for f in dopo] + re.findall(r'\bcon\("([\w.]+)"\)', testo(CODICE))
    pagina = re.sub(r"\bIMP=\{.*?\}", "IMP=" + json.dumps({f: impronta(f) for f in file}, separators=(",", ":")), pagina, count=1)
    ufficio = "backoffice/index.html"   # la pagina di Luca ha le sue impronte
    scrivi(ufficio, re.sub(r'((?:src|href)="(ufficio\.(?:js|css))\?v=)\w+"', lambda m: f'{m[1]}{impronta("backoffice/" + m[2])}"', testo(ufficio)))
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
