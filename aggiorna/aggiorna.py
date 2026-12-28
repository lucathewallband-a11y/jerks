# DRP si aggiorna da sola: legge i feed ufficiali dei canali in canali.json e aggiunge a contenuti.json la musica appena uscita.
# La lancia GitHub ogni mezz'ora (.github/workflows/aggiorna.yml). Uso a mano: python3 aggiorna/aggiorna.py [--prova]
# Nel dubbio NON aggiunge: scrive "a mano" nel registro e ci pensa il giro quotidiano.
# Canale nuovo in canali.json: entrano subito i videoclip dell'ultimo anno che stanno nel suo feed (gli ultimi 15 caricamenti).
# Ogni 6 ore rilegge dai feed i mi piace dei brani recenti.
# Con l'accesso ufficiale (YT_KEY nell'ambiente: lo usa il giro quotidiano, su GitHub non serve) fa anche:
#   - canale nuovo: tutti i videoclip degli ultimi 365 giorni, una volta sola (poi il canale va in fatti.json);
#   - una volta al giorno: mi piace e views di tutti i video, durate mancanti, e toglie i video che non esistono più o non si vedono in Italia.
# DROP NEWS: silenti.json = {artista: data dell'ultima uscita} di chi è fermo da più di un anno. Quando uno di loro torna, il suo primo pezzo
#   prende "ritorno": quella data, l'app lo mette in cima alla Home per 7 giorni e il nome esce dall'elenco. Chi sta già su DRP e si ferma ci entra da solo.
# salta.json = id da non far rientrare mai: metterci ogni video tolto o scartato di proposito negli ultimi giorni.
import collections, concurrent.futures, datetime, io, json, os, re, sys, time, unicodedata, urllib.error, urllib.parse, urllib.request
import xml.etree.ElementTree as X
from zoneinfo import ZoneInfo

QUI = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(QUI)
ROMA = ZoneInfo("Europe/Rome")
GIORNI = 5
CHIAVE = os.environ.get("YT_KEY", "").strip()
NS = {"a": "http://www.w3.org/2005/Atom", "m": "http://search.yahoo.com/mrss/", "y": "http://www.youtube.com/xml/schemas/2015"}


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


# ---------- Esclusi: l'unico elenco è quello dentro index.html ----------
def esclusi(html):
    mai = re.search(r'const MAI=new Set\("([^"]+)"', html)
    via = re.search(r"const VIA=/(.+?)/i;", html)
    parla = re.search(r"SOLOPARLA=/(.+?)/i", html)
    if not (mai and via and parla) or len(mai[1].split("|")) < 50:
        sys.exit("Non trovo gli artisti esclusi in index.html: non aggiungo niente")
    nomi = mai[1].split("|")
    rx = [re.compile(via[1], re.I), re.compile(parla[1], re.I)]

    def controlla(s):
        t = " " + re.sub(r"emma nolde|mina vagante", "", norm(s)) + " "
        return any(r.search(s) for r in rx) or any(f" {n} " in t for n in nomi)
    return controlla


# ---------- Titoli ----------
CHIACCHIERE = re.compile(
    r"\b(vlog|ep\.? ?\d+|episodio|puntata|trailer|teaser|anteprima|spoiler|preview|snippet|spot|promo|tour|backstage|behind|"
    r"making|dietro le quinte|intervista|interview|podcast|reaction|reagisce|q&a|nuovo album|nuovo disco|nuovo singolo|out now|fuori ora|"
    r"disponibile|unboxing|karaoke|strumentale|instrumental|sped up|slowed|8d|cover|medley|il film|documentario|docufilm|track by track|"
    r"racconta|commento|livestream|diretta|full album|album completo|playlist|mix|dj set|type beat|tutorial|challenge|concerto|"
    r"versioni?|annuncio|presenta|auguri|recap|aftermovie|extended|loop|radio edit|coming soon|data zero|instore)\b", re.I)
FERMO = re.compile(r"\b(audio|visual|visualizer|visualiser|lyrics?|testo|pseudo ?video)\b", re.I)
DALVIVO = re.compile(r"[(\[][^)\]]*\b(live|dal vivo|acoustic|acustic[ao]|unplugged)\b|\blive (at|from|in|session|@)|\bdal vivo\b|[-–|,]\s*live\b", re.I)
ETICHETTA = re.compile(
    r"\s*[(\[][^)\]]*\b(official|ufficiale|video|videoclip|audio|visual\w*|lyrics?|prod|testo|live|dal vivo|acoustic|acustic[ao]|unplugged|sanremo|4k|hd)\b[^)\]]*[)\]]"
    r"|\s*[-–|]?\s*\b(official|video ufficiale|videoclip ufficiale)\b.*$|\s+[|]\s.*$|\s+prod\.? .*$", re.I)
OSPITI = re.compile(r"\s*[(\[]?\s*\b(?:feat|ft|featuring)\b\.?\s*([^()\[\]]+)[)\]]?\s*", re.I)
COMPARE = re.compile(r"\b(?:feat|ft|featuring|con|with|insieme a|starring)\b\.?:?\s+([^\n]{2,80})", re.I)
# Musica o personaggi fatti con l'AI: fuori (Luca, 28 dic 2026). Non conta chi ha solo usato l'AI per gli effetti del video ("AI Artist: ...", "VFX & AI").
# Vale solo se chi carica lo dichiara: il resto lo guarda il giro quotidiano.
AI = r"(?:\bA\.?I\.?(?!\w)|\bIA\b|(?i:intelligenza artificiale|artificial intelligence))"
FATTO_AI = re.compile(
    r"(?i:\bsuno(?:[ .]?(?:ai|v\d|com)\b)|\budio(?:[ .]?(?:ai|com)\b)|#(?:suno|udio|aimusic|aisong|aicover|musicaai|musicaia)\b|\bai[- ](?:music|song|cover|singer|generated (?:music|song))\b)"
    r"|(?i:\b(?:musica|canzone|brano|voce|voci|cantante|personaggio|artista virtuale)\b)[^.\n]{0,40}(?i:\b(?:generat|creat|fatt|realizzat)[aoie]\b)[^.\n]{0,25}" + AI +
    r"|(?i:\bwhen )" + AI + r"(?i: meets\b)|(?i:\bcantante )" + AI)

DIVIDI = re.compile(r"\s*(?:,|&|\+|\bfeat\b\.?|\bft\b\.?|\s[xX]\s|\s[eE]\s)\s*", re.I)


def frase(s):
    """TUTTO MAIUSCOLO diventa Tutto maiuscolo; il resto resta com'è scritto dall'artista."""
    l = [c for c in s if c.isalpha()]
    if len(l) < 4 or any(c.islower() for c in l):
        return s
    s = s.lower()
    i = next(k for k, c in enumerate(s) if c.isalpha())
    return s[:i] + s[i].upper() + s[i + 1:]


def nomi_belli(s, noti):
    intero = noti.get(attacca(s))
    if intero:
        return [intero]
    o = []
    for n in DIVIDI.split(s):
        n = n.strip(" -–|\"'")
        if n:
            o.append(noti.get(attacca(n)) or (n.title() if n.isupper() and len(n) > 4 else n))
    return o


def spezza(grezzo, suoi, noti, topic):
    """Titolo di YouTube -> (artisti, titolo, ospiti), oppure None se non si capisce di chi è."""
    # via emoji e simboli decorativi, restano le lettere latine e la punteggiatura
    t = "".join(c for c in unicodedata.normalize("NFC", re.sub(r"\s", " ", grezzo)) if c.isascii() or "LATIN" in unicodedata.name(c, "") or c in "’‘“”–—€…¿¡«»°")
    t = re.sub(r"\s+", " ", t).strip()
    if topic:
        if len(suoi) != 1:
            return None
        chi, brano = suoi[0], t
    else:
        p = re.split(r"\s+[-–—]\s*|(?<=\w)[-–—]\s+", t, maxsplit=1)
        if len(p) != 2:
            # "BRANO (feat. Ospite)" sul canale di un solo artista
            if len(suoi) != 1 or not OSPITI.search(t) or "|" in t:
                return None
            p = suoi[0], t
        chi, brano = p
        sn = {attacca(x) for x in suoi}
        di = lambda s: bool(sn & ({attacca(x) for x in DIVIDI.split(s)} | {attacca(s)}))
        if not di(chi):
            capo = ETICHETTA.sub("", re.sub(r"\([^)]*\)", "", brano)).strip()
            if attacca(capo) not in sn:
                return None
            chi, brano = capo, chi
    osp = []
    for m in OSPITI.finditer(brano):
        osp += nomi_belli(ETICHETTA.sub("", m[1]).strip(), noti)
    m = OSPITI.search(chi)
    if m:
        osp += nomi_belli(m[1], noti)
        chi = OSPITI.sub("", chi)
    brano = ETICHETTA.sub("", OSPITI.sub(" ", brano))
    brano = re.sub(r"\s+", " ", brano).strip(" -–—|\"“”")
    m = re.search(r"^(.+?)\s+con\s+(.+)$", brano, re.I)
    if m and any(attacca(n) in noti for n in DIVIDI.split(m[2])):
        brano, osp = m[1], osp + nomi_belli(m[2], noti)
    if not re.search(r"\w|\?", brano) or re.search(r"\s[-–—]\s", brano) or re.match(r"live\b", brano, re.I):
        return None
    return nomi_belli(chi, noti), frase(brano), list(dict.fromkeys(osp))


def chiave(artista, titolo):
    """Stesso brano, anche se caricato due volte (audio e poi videoclip)."""
    t = re.sub(r", feat\. .*$|\([^)]*\)", "", titolo)
    return norm(re.split(r", | & | feat\. ", artista)[0]), norm(t) or t.strip()


# ---------- Drop News ----------
RISTAMPA = re.compile(r"\b(remaster\w*|rimasterizzat\w*|anniversar\w*|anni di|ristampa|reissue|deluxe|remix|rmx|live|demo|acoustic|acustic[ao])\b", re.I)


def giorno(s):
    """AAAA, AAAA-MM o AAAA-MM-GG -> data. Nel dubbio l'ultimo giorno possibile, così nessuno risulta fermo prima del tempo."""
    a = [int(x) for x in s.split("-")]
    if len(a) == 3:
        return datetime.date(*a)
    m = a[1] if len(a) == 2 else 12
    return datetime.date(a[0] + m // 12, m % 12 + 1, 1) - datetime.timedelta(days=1)


def ultime_uscite(D, silenti):
    """{nome attaccato: data dell'ultima uscita conosciuta}. Contano solo i brani suoi: chi è ospite di un altro (feat.) resta silente."""
    o = {attacca(n): d for n, d in silenti.items()}
    for x in D:
        if x["sezione"] in ("mv", "sanremo"):
            for n in re.split(r", | & ", x["artista"].split(" feat. ")[0]):
                k = attacca(n)
                if k not in o or giorno(o[k]) < giorno(x["uscita"]):
                    o[k] = x["uscita"]
    return o


def ritorno(p, e, ultime, suoi):
    """Data dell'ultima uscita se il pezzo riporta fuori un artista fermo da più di 365 giorni, sennò None.
    suoi(nome attaccato) = quando sono usciti i suoi brani, dai feed: se lì c'è altra musica nell'ultimo anno, non è un ritorno."""
    if p["sezione"] != "mv" or RISTAMPA.search(e["titolo"]):
        return None
    quando, prime = datetime.date.fromisoformat(p["uscita"]), []
    for n in p["artista"].split(", "):
        k = attacca(n)
        if k in ultime and (quando - giorno(ultime[k])).days > 365 and not any(30 < (e["quando"] - q).days <= 365 for q in suoi(k)):
            prime.append(ultime[k])
    return min(prime, key=giorno) if prime else None


# ---------- Rete ----------
def apri(u, prove=3):
    for k in range(prove):
        try:
            with urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "Mozilla/5.0"}), timeout=20) as r:
                return r.read()
        except urllib.error.HTTPError as e:
            if e.code in (400, 401, 403, 404) or k == prove - 1:
                raise
        except OSError:
            if k == prove - 1:
                raise


def feed(canale):
    try:
        r = X.fromstring(apri("https://www.youtube.com/feeds/videos.xml?channel_id=" + canale))
    except (OSError, X.ParseError):
        return canale, None
    nome = r.findtext("a:title", "", NS)
    o = []
    for e in r.findall("a:entry", NS):
        st, vo = e.find(".//m:statistics", NS), e.find(".//m:starRating", NS)
        o.append(dict(id=e.findtext("y:videoId", "", NS), canale=canale, nome=nome, titolo=e.findtext("a:title", "", NS),
                      quando=datetime.datetime.fromisoformat(e.findtext("a:published", "", NS)).astimezone(ROMA),
                      corto="/shorts/" in e.find("a:link", NS).get("href", ""), desc=e.findtext(".//m:description", "", NS) or "",
                      v=int(st.get("views", 0)) if st is not None else 0, mi=int(vo.get("count", 0)) if vo is not None else 0))
    return canale, o


class SenzaDati(Exception):
    pass


def api(risorsa, **p):
    """YouTube Data API v3. Ogni chiamata costa 1 unità su 10.000 al giorno. La chiave sta solo nell'intestazione, mai stampata."""
    u = f"https://youtube.googleapis.com/youtube/v3/{risorsa}?" + urllib.parse.urlencode({k: v for k, v in p.items() if v})
    for k in range(3):
        try:
            with urllib.request.urlopen(urllib.request.Request(u, headers={"X-Goog-Api-Key": CHIAVE}), timeout=25) as r:
                return json.load(r)
        except urllib.error.HTTPError as e:
            if e.code == 404:
                return {}
            if e.code < 500:
                m = re.search(r'"message": "([^"]+)', e.read().decode("utf8", "ignore"))
                raise SenzaDati(f"YouTube risponde {e.code}: {m[1] if m else ''}")
        except OSError:
            pass
        time.sleep(2 + 4 * k)
    raise SenzaDati("l'accesso ufficiale di YouTube non risponde")


def dati(ids):
    """{id: durata, numeri, se si vede} dei soli video che esistono ancora."""
    ids, o = list(dict.fromkeys(ids)), {}
    for k in range(0, len(ids), 50):
        for x in api("videos", part="snippet,statistics,status,contentDetails", id=",".join(ids[k:k + 50])).get("items", []):
            n, c, st = x.get("statistics", {}), x.get("contentDetails", {}), x.get("status", {})
            m = re.fullmatch(r"P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?", c.get("duration", ""))
            sec = sum(int(a or 0) * b for a, b in zip(m.groups(), (86400, 3600, 60, 1))) if m else 0
            z = c.get("regionRestriction", {})
            o[x["id"]] = dict(sec=sec, durata=f"{sec // 3600}:{sec % 3600 // 60:02d}:{sec % 60:02d}" if sec >= 3600 else f"{sec // 60}:{sec % 60:02d}",
                              mi=int(n.get("likeCount", 0)), v=int(n.get("viewCount", 0)),
                              attesa=x["snippet"].get("liveBroadcastContent", "none") != "none",
                              ok=st.get("embeddable", False) and st.get("privacyStatus") != "private"
                              and ("IT" in z["allowed"] if "allowed" in z else "IT" not in z.get("blocked", [])))
    return o


def arretrato(canale, dal):
    """Tutti i caricamenti del canale da quella data. UU = tutti, UUSH = i suoi Short."""
    def elenco(lista):
        o, pagina = [], None
        while True:
            r = api("playlistItems", part="snippet,contentDetails", maxResults=50, playlistId=lista + canale[2:], pageToken=pagina)
            q = [(datetime.datetime.fromisoformat(x["contentDetails"]["videoPublishedAt"]).astimezone(ROMA), x) for x in r.get("items", [])
                 if "videoPublishedAt" in x["contentDetails"]]
            o += [(d, x) for d, x in q if d >= dal]
            pagina = r.get("nextPageToken")
            if not pagina or (q and q[-1][0] < dal):
                return o
    corti = {x["contentDetails"]["videoId"] for _, x in elenco("UUSH")}
    return [dict(id=x["contentDetails"]["videoId"], canale=canale, nome=x["snippet"].get("channelTitle", ""), titolo=x["snippet"]["title"], quando=d,
                 corto=x["contentDetails"]["videoId"] in corti, desc=x["snippet"].get("description", ""), v=1, mi=0, vecchio=True) for d, x in elenco("UU")]


def incorporabile(i):
    """True, False se il proprietario lo vieta, None se non si sa ancora."""
    try:
        apri("https://www.youtube.com/oembed?format=json&url=https://www.youtube.com/watch?v=" + i)
        return True
    except urllib.error.HTTPError as e:
        return False if e.code in (400, 401, 403, 404) else None
    except OSError:
        return None


def si_muove(i):
    """Confronta i tre fotogrammi che fa YouTube: uguali = immagine ferma. None = non ancora pronti."""
    from PIL import Image, ImageChops, ImageStat
    try:
        f = [Image.open(io.BytesIO(apri(f"https://i.ytimg.com/vi/{i}/hq{k}.jpg", 2))).convert("L").resize((64, 48)) for k in (1, 2, 3)]
    except (OSError, ValueError):
        return None
    d = [ImageStat.Stat(ImageChops.difference(f[a], f[b])).mean[0] for a, b in ((0, 1), (1, 2), (0, 2))]
    return min(d) >= 9.5   # tarato il 28 dic 2026 su 180 video già divisi a mano


# ---------- Giudizio su un caricamento ----------
def giudica(e, artisti, noti, vietato):
    """-> (pezzo, None) oppure (None, motivo). Non usa la rete."""
    if e["corto"]:
        return None, "short"
    if vietato(e["titolo"] + " " + e["nome"]):
        return None, "escluso da Luca"
    if FATTO_AI.search(e["titolo"] + "\n" + e["nome"] + "\n" + e["desc"]):
        return None, "fatto con l'AI"
    if CHIACCHIERE.search(e["titolo"]):
        return None, "a mano: forse non è un brano"
    r = spezza(e["titolo"], [a["nome"] for a in artisti], noti, e["nome"].endswith(" - Topic"))
    if not r:
        return None, "a mano: non si capisce artista o titolo"
    chi, brano, osp = r
    if vietato(", ".join(chi + osp) + ", " + brano):
        return None, "escluso da Luca"
    if any(vietato(m[1]) for m in COMPARE.finditer(e["desc"])):
        return None, "a mano: forse nel video c'è un escluso, dice la descrizione"
    a = next((x for x in artisti if attacca(x["nome"]) in {attacca(c) for c in chi}), artisti[0])
    if not a["genere"]:
        return None, "a mano: genere da scegliere"
    p = {"link": "https://www.youtube.com/watch?v=" + e["id"], "titolo": brano + (", feat. " + ", ".join(osp) if osp else ""),
         "artista": ", ".join(chi), "uscita": e["quando"].date().isoformat(), "ora": e["quando"].isoformat(), "durata": "",
         "sezione": "live" if DALVIVO.search(e["titolo"]) else "mv", "descrizione": "", "genere": a["genere"]}
    return p, None


def main():
    prova = "--prova" in sys.argv
    adesso = datetime.datetime.now(ROMA)
    html, D, canali = testo("index.html"), leggi("contenuti.json"), leggi("aggiorna/canali.json")
    vietato, salta = esclusi(html), set(leggi("aggiorna/salta.json"))
    nascite = {k.lower(): v if len(v) > 4 else v + "-12-31" for k, v in leggi("nascite.json").items()}
    anziano = lambda s: any(n.strip() in nascite and f"{int(nascite[n.strip()][:4]) + 48}{nascite[n.strip()][4:]}" <= adesso.date().isoformat()
                            for n in re.split(r", feat\. |, | & | feat\. ", s.lower()))
    noti = {}
    for x in D:
        for n in re.split(r", | & | feat\. ", x["artista"]):
            noti.setdefault(attacca(n), n)
    di = collections.defaultdict(list)
    for a in canali:
        noti[attacca(a["nome"])] = a["nome"]
        for c in a["canali"]:
            di[c].append(a)

    with concurrent.futures.ThreadPoolExecutor(8) as ex:
        letti = list(ex.map(feed, di))
    ko = [c for c, L in letti if L is None]
    print(f"{len(di)} canali, non letti: {len(ko)}", ko[:10])
    if len(ko) > len(di) / 2:
        sys.exit("YouTube non risponde per più di metà dei canali: riprovo al prossimo giro")

    silenti = leggi("aggiorna/silenti.json")
    ultime, memoria = ultime_uscite(D, silenti), {}

    def suoi(k):
        """Quando sono usciti i brani che si leggono nei feed di un artista."""
        if k not in memoria:
            memoria[k] = [e["quando"] for c, L in letti if any(attacca(a["nome"]) == k for a in di[c]) for e in L or [] if (giudica(e, di[c], noti, vietato)[0] or {}).get("sezione") == "mv"]
        return memoria[k]

    gia = {x["link"][-11:] for x in D}
    chiavi = {chiave(x["artista"], x["titolo"]) + (x["sezione"] == "live",): x for x in D}
    altrove = "".join(testo(f) for f in ("registi.json", "nuove.json", "oro.json", "indietano.json", "under30.json"))
    dal = adesso - datetime.timedelta(days=GIORNI)
    candidati = [e for _, L in letti for e in L or [] if dal <= e["quando"] <= adesso]

    # Canali aggiunti da poco: l'ultimo anno intero, una volta sola
    fatti = leggi("aggiorna/fatti.json")
    mancano, appena_fatti = [c for c in di if c not in set(fatti)], []
    if mancano and not CHIAVE:
        print("CANALI NUOVI, per ora solo dal feed:", ", ".join(sorted({a["nome"] for c in mancano for a in di[c]})))
        anno = adesso - datetime.timedelta(days=364)
        candidati += [{**e, "vecchio": True} for c, L in letti if c in mancano for e in L or [] if anno <= e["quando"] < dal]
    elif mancano:
        try:
            for c in mancano:
                L = arretrato(c, adesso - datetime.timedelta(days=364))
                print("ARRETRATO", ", ".join(a["nome"] for a in di[c]), c, len(L), "caricamenti")
                candidati += L
                appena_fatti.append(c)
        except SenzaDati as e:
            print("::warning::Arretrato interrotto, riprendo al prossimo giro:", e)

    da_vedere = []
    for e in sorted(candidati, key=lambda e: (e["quando"], e.get("vecchio", False))):
        i = e["id"]
        if i in {x["id"] for x, _ in da_vedere} or i in gia or i in salta:
            continue
        p, no = giudica(e, di[e["canale"]], noti, vietato)
        if p and p["sezione"] == "live" and anziano(p["artista"] + ", " + p["titolo"]):
            p, no = None, "oltre i 48 anni solo videoclip"
        if p and e["v"] < 1:
            p, no = None, "aspetto: ancora nessuna visualizzazione, può essere una première"
        if p:
            da_vedere.append((e, p))
        elif no != "short":
            print("NO ", i, e["nome"], "|", e["titolo"], "->", no)

    N = None
    if CHIAVE and da_vedere:
        try:
            N = dati([e["id"] for e, _ in da_vedere])
        except SenzaDati as e:
            print("::warning::Vado avanti senza dati ufficiali:", e)
            da_vedere, appena_fatti = [x for x in da_vedere if not x[0].get("vecchio")], []

    nuovi, tolti, numeri = [], [], {}
    with concurrent.futures.ThreadPoolExecutor(8) as ex:
        mossi = dict(zip((e["id"] for e, _ in da_vedere), ex.map(lambda x: si_muove(x[0]["id"]), da_vedere)))
    for e, p in da_vedere:
        i, no = e["id"], None
        if N is not None:
            n = N.get(i)
            if not n or not n["ok"]:
                no = "non si vede in Italia o non si può incorporare"
            elif n["attesa"]:
                no = "aspetto: première o diretta non ancora finita"
            elif n["sec"] < 75 or n["sec"] > 1200:
                no = f"a mano: dura {n['durata']}"
            else:
                p["durata"], e["mi"], e["v"] = n["durata"], n["mi"], n["v"]
        else:
            ok = incorporabile(i)
            if not ok:
                no = "non si può incorporare" if ok is False else "aspetto: YouTube non risponde"
        if not no:
            if mossi[i] is None and adesso - e["quando"] < datetime.timedelta(hours=6):
                no = "aspetto: fotogrammi non ancora pronti"
            elif not mossi[i] or FERMO.search(e["titolo"]):
                p["girato"] = False
        if not no and e["quando"] < adesso - datetime.timedelta(days=30) and (p.get("girato") is False or p["sezione"] != "mv"):
            no = "arretrato: più vecchi di un mese entrano solo i videoclip girati"
        if not no:
            k = chiave(p["artista"], p["titolo"]) + (p["sezione"] == "live",)
            v = chiavi.get(k)
            if v and (v.get("girato") is not False or p.get("girato") is False or v["link"][-11:] in altrove):
                no = "stesso brano già su DRP"
            else:
                fermo = ritorno(p, e, ultime, suoi)
                if v:   # c'era solo l'audio: arriva il videoclip e prende il suo posto
                    tolti.append(v)
                    fermo = fermo or v.get("ritorno")
                if fermo:
                    p["ritorno"] = fermo
                chiavi[k] = p
        if no:
            print("NO ", i, e["nome"], "|", e["titolo"], "->", no)
            continue
        nuovi.append(p)
        numeri[i] = e
        ultime = ultime_uscite([p], ultime)
        if p.get("ritorno"):
            print("DROP NEWS", p["artista"], "ultima uscita", p["ritorno"])
        print("SI ", i, p["uscita"], p["artista"], "-", p["titolo"], "|", p["genere"], p["sezione"], "senza riprese" if p.get("girato") is False else "")

    via = {x["link"][-11:] for x in tolti}
    for x in tolti:
        print("SOSTITUITO", x["link"][-11:], x["artista"], "-", x["titolo"])
    nuovi = [x for x in nuovi if x["link"][-11:] not in via]
    D = [x for x in D if x["link"][-11:] not in via] + nuovi

    # Chi seguiamo e non esce da più di un anno diventa silente, chi è tornato non lo è più
    fine = adesso.date() - datetime.timedelta(days=365)
    ultime = ultime_uscite(D, silenti)
    seguiti = {attacca(a["nome"]): a["nome"] for a in canali}
    fermi = {n: ultime[k] for k, n in sorted({**{attacca(n): n for n in silenti}, **seguiti}.items(), key=lambda x: x[1].lower())
             if k in ultime and giorno(ultime[k]) < fine and not any(q.date() >= fine for q in suoi(k))}

    M = leggi("mipiace.json")
    for x in nuovi:
        e = numeri[x["link"][-11:]]
        if e["mi"]:
            M["mi"][e["id"]] = e["mi"]
        M["v"][e["id"]] = e["v"]

    # Una volta al giorno, dalle 6: numeri di tutti, durate mancanti, video spariti
    ripasso, spariti = False, []
    ora = adesso.replace(tzinfo=None).isoformat(timespec="minutes")
    if not CHIAVE and (nuovi or M.get("feed", "") < (adesso - datetime.timedelta(hours=6)).replace(tzinfo=None).isoformat(timespec="minutes")):
        ci_sono = {x["link"][-11:] for x in D}
        for e in (e for _, L in letti for e in L or [] if e["id"] in ci_sono):
            if e["mi"]:
                M["mi"][e["id"]] = e["mi"]
            if e["v"]:
                M["v"][e["id"]] = e["v"]
        M["feed"], ripasso = ora, True
    if CHIAVE and M.get("data") != adesso.date().isoformat() and adesso.hour >= 6:
        yt = [x for x in D if "youtu" in x["link"]]
        try:
            T = dati([x["link"][-11:] for x in yt])
        except SenzaDati as e:
            print("::warning::Numeri non aggiornati oggi:", e)
        else:
            persi = [x for x in yt if not T.get(x["link"][-11:], {}).get("ok")]
            for x in persi:
                print("NON SI VEDE PIÙ", x["link"][-11:], x["artista"], "-", x["titolo"], "(citato in altre sezioni, va tolto a mano)" if x["link"][-11:] in altrove else "")
            if len(T) < len(yt) * .8 or len(persi) > 20:
                print("::warning::Troppi video mancanti tutti insieme, non tocco niente:", len(persi))
            else:
                ripasso, spariti = True, [x for x in persi if x["link"][-11:] not in altrove]
                for x in yt:
                    n = T.get(x["link"][-11:])
                    if n and not x["durata"] and x["sezione"] != "short":
                        x["durata"] = n["durata"]
                M = {"data": adesso.date().isoformat(), "feed": ora, "mi": {i: n["mi"] for i, n in T.items() if n["mi"]}, "v": {i: n["v"] for i, n in T.items() if n["v"]}}
    via |= {x["link"][-11:] for x in spariti}
    D = [x for x in D if x["link"][-11:] not in via]
    for i in via:
        M["mi"].pop(i, None)
        M["v"].pop(i, None)
    M["mi"] = dict(sorted(M["mi"].items(), key=lambda k: -k[1]))

    if not nuovi and not ripasso and not appena_fatti:
        return print("Niente di nuovo")
    if prova:
        return print(f"PROVA: {len(nuovi)} pezzi, {len(spariti)} spariti, numeri {'riletti' if ripasso else 'fermi'}, niente scritto")
    if appena_fatti:
        scrivi("aggiorna/fatti.json", json.dumps(sorted(set(fatti + appena_fatti) & set(di)), indent=0) + "\n")
    if fermi != silenti:
        scrivi("aggiorna/silenti.json", json.dumps(fermi, ensure_ascii=False, indent=0) + "\n")
    versione = ""
    if nuovi or ripasso:
        scrivi("contenuti.json", "[\n" + ",\n".join(json.dumps(x, ensure_ascii=False) for x in D) + "\n]\n")
        scrivi("mipiace.json", json.dumps(M))
        v = int(re.search(r'const VER="(\d+)"', html)[1]) + 1
        scrivi("index.html", re.sub(r'const VER="\d+"', f'const VER="{v}"', html, count=1))
        scrivi("version.json", json.dumps({"v": str(v)}) + "\n")
        versione = f" (v{v})"
    titoli = ", ".join(x["artista"] + " - " + x["titolo"] for x in nuovi)
    messaggio = (f"Appena usciti: {titoli[:150]}{'…' if len(titoli) > 150 else ''}" if nuovi else
                 "Mi piace aggiornati" if ripasso else "Arretrato controllato") + versione
    if os.environ.get("GITHUB_OUTPUT"):
        with open(os.environ["GITHUB_OUTPUT"], "a", encoding="utf8") as f:
            f.write("nuovi=" + re.sub(r"[\r\n]", " ", messaggio) + "\n")
    print(messaggio)


if __name__ == "__main__":
    main()
