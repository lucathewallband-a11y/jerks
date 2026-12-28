# DRP si aggiorna da sola: legge i feed ufficiali dei canali in canali.json e aggiunge a contenuti.json la musica appena uscita.
# La lancia GitHub ogni mezz'ora (.github/workflows/aggiorna.yml), senza chiavi. Uso a mano: python3 aggiorna/aggiorna.py [--prova]
# Nel dubbio NON aggiunge: scrive "a mano" nel registro e ci pensa il giro quotidiano.
# salta.json = id da non far rientrare mai: metterci ogni video tolto o scartato di proposito negli ultimi giorni.
import collections, concurrent.futures, datetime, io, json, os, re, sys, unicodedata, urllib.error, urllib.parse, urllib.request
import xml.etree.ElementTree as X
from zoneinfo import ZoneInfo

QUI = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(QUI)
ROMA = ZoneInfo("Europe/Rome")
GIORNI = 5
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

    gia = {x["link"][-11:] for x in D}
    chiavi = {chiave(x["artista"], x["titolo"]) + (x["sezione"] == "live",): x for x in D}
    altrove = "".join(testo(f) for f in ("registi.json", "nuove.json", "oro.json", "indietano.json", "under30.json", "top10.json"))
    dal = adesso - datetime.timedelta(days=GIORNI)
    nuovi, tolti, visti, numeri = [], [], set(), {}
    for e in sorted((e for _, L in letti for e in L or []), key=lambda e: e["quando"]):
        i = e["id"]
        if i in visti or i in gia or i in salta or not dal <= e["quando"] <= adesso:
            continue
        visti.add(i)
        p, no = giudica(e, di[e["canale"]], noti, vietato)
        if p and p["sezione"] == "live" and anziano(p["artista"] + ", " + p["titolo"]):
            p, no = None, "oltre i 48 anni solo videoclip"
        if p and e["v"] < 1:
            p, no = None, "aspetto: ancora nessuna visualizzazione, può essere una première"
        if p:
            ok = incorporabile(i)
            if not ok:
                p, no = None, "non si può incorporare" if ok is False else "aspetto: YouTube non risponde"
        if p:
            muove = si_muove(i)
            if muove is None and adesso - e["quando"] < datetime.timedelta(hours=6):
                p, no = None, "aspetto: fotogrammi non ancora pronti"
            elif not muove or FERMO.search(e["titolo"]):
                p["girato"] = False
        if p:
            k = chiave(p["artista"], p["titolo"]) + (p["sezione"] == "live",)
            v = chiavi.get(k)
            if v and (v.get("girato") is not False or p.get("girato") is False or v["link"][-11:] in altrove):
                p, no = None, "stesso brano già su DRP"
            else:
                if v:   # c'era solo l'audio: arriva il videoclip e prende il suo posto
                    tolti.append(v)
                chiavi[k] = p
        if not p:
            if no != "short":
                print("NO ", i, e["nome"], "|", e["titolo"], "->", no)
            continue
        nuovi.append(p)
        numeri[i] = e
        print("SI ", i, p["artista"], "-", p["titolo"], "|", p["genere"], p["sezione"], "senza riprese" if p.get("girato") is False else "")

    via = {x["link"][-11:] for x in tolti}
    for x in tolti:
        print("SOSTITUITO", x["link"][-11:], x["artista"], "-", x["titolo"])
    nuovi = [x for x in nuovi if x["link"][-11:] not in via]
    if not nuovi:
        return print("Niente di nuovo")
    if prova:
        return print(f"PROVA: {len(nuovi)} pezzi, niente scritto")

    D = [x for x in D if x["link"][-11:] not in via] + nuovi
    scrivi("contenuti.json", "[\n" + ",\n".join(json.dumps(x, ensure_ascii=False) for x in D) + "\n]\n")
    M = leggi("mipiace.json")
    for x in nuovi:
        e = numeri[x["link"][-11:]]
        if e["mi"]:
            M["mi"][e["id"]] = e["mi"]
        M["v"][e["id"]] = e["v"]
    for i in via:
        M["mi"].pop(i, None)
        M["v"].pop(i, None)
    M["mi"] = dict(sorted(M["mi"].items(), key=lambda k: -k[1]))
    scrivi("mipiace.json", json.dumps(M))
    v = int(re.search(r'const VER="(\d+)"', html)[1]) + 1
    scrivi("index.html", re.sub(r'const VER="\d+"', f'const VER="{v}"', html, count=1))
    scrivi("version.json", json.dumps({"v": str(v)}) + "\n")
    titoli = ", ".join(x["artista"] + " - " + x["titolo"] for x in nuovi)
    messaggio = f"Appena usciti: {titoli[:150]}{'…' if len(titoli) > 150 else ''} (v{v})"
    if os.environ.get("GITHUB_OUTPUT"):
        with open(os.environ["GITHUB_OUTPUT"], "a", encoding="utf8") as f:
            f.write("nuovi=" + re.sub(r"[\r\n]", " ", messaggio) + "\n")
    print(messaggio)


if __name__ == "__main__":
    main()
