# Dal titolo di un video YouTube ad artista, titolo e ospiti; e riconoscere cosa non è un brano (interviste, trailer, musica fatta con l'AI).
import re, unicodedata

from comune import attacca, norm

CHIACCHIERE = re.compile(
    r"\b(vlog|ep\.? ?\d+|episodio|puntata|trailer|teaser|anteprima|spoiler|preview|snippet|spot|promo|tour|backstage|behind|"
    r"making|dietro le quinte|intervista|interview|podcast|reaction|reagisce|q&a|nuovo album|nuovo disco|nuovo singolo|out now|fuori ora|"
    r"disponibile|unboxing|karaoke|strumentale|instrumental|sped up|slowed|8d|cover|medley|il film|documentario|docufilm|track by track|"
    r"racconta|commento|livestream|diretta|full album|album completo|playlist|mix|dj set|type beat|tutorial|challenge|concerto|"
    r"versioni?|annuncio|tour ?diary|plug-?ins?|compressor|analyzer|enhancer|maximizer|clipper|oscilloscope|daw|presenta|auguri|recap|aftermovie|extended|loop|radio edit|coming soon|data zero|instore)\b", re.I)
# Parole che possono stare anche nel titolo di una canzone ("Auguri amore"): se c'è scritto "video ufficiale" è una canzone.
AMBIGUE = {"auguri", "version", "versione", "versioni", "loop", "mix", "spot", "promo", "diretta", "challenge", "commento", "annuncio", "racconta", "puntata", "tour"}
UFFICIALE = re.compile(r"\b(official (music )?video|video ?clip ufficiale|video ufficiale)\b", re.I)


def chiacchiere(titolo):
    """Vero se il titolo sembra di un'intervista, un trailer, un annuncio o una cover, non di un brano."""
    trovate = {m[0].lower() for m in CHIACCHIERE.finditer(titolo)}
    return bool(trovate - AMBIGUE if UFFICIALE.search(titolo) else trovate)


def di_sicuro_no(titolo):
    """Dei titoli fermati da chiacchiere(), quelli su cui non c'è dubbio: trailer, podcast, vlog, annunci di tour. Gli altri li guarda Luca nel backoffice."""
    trovate = {m[0].lower() for m in CHIACCHIERE.finditer(titolo)}
    return not UFFICIALE.search(titolo) and bool(trovate - AMBIGUE or trovate & {"tour", "promo", "spot", "annuncio", "diretta", "puntata"})


FERMO = re.compile(r"\b(audio|visual|visualizer|visualiser|lyrics?|testo|pseudo ?video)\b", re.I)
DALVIVO = re.compile(r"[(\[][^)\]]*\b(live|dal vivo|acoustic|acustic[ao]|unplugged)\b|\blive (at|from|in|session|@)|\bdal vivo\b|[-–|,]\s*live\b", re.I)
ETICHETTA = re.compile(
    r"\s*[(\[][^)\]]*\b(official|ufficiale|video|videoclip|audio|visual\w*|lyrics?|prod|testo|live|dal vivo|acoustic|acustic[ao]|unplugged|sanremo|4k|hd)\b[^)\]]*[)\]]"
    r"|\s*[-–|]?\s*\b(official|video ufficiale|videoclip ufficiale)\b.*$|\s+[|]\s.*$|\s+prod\.? .*$", re.I)
OSPITI = re.compile(r"\s*[(\[]?\s*\b(?:feat|ft|featuring)\b\.?\s*([^()\[\]]+)[)\]]?\s*", re.I)
COMPARE = re.compile(r"\b(?:feat|ft|featuring|con|with|insieme a|starring)\b\.?:?\s+([^\n]{2,80})", re.I)
# Musica o personaggi fatti con l'AI: fuori (Luca, 28 dic 2026). Non conta chi ha solo usato l'AI per gli effetti del video ("AI Artist: ...", "VFX & AI").
# Vale solo se chi carica lo dichiara: il resto si toglie a mano.
AI = r"(?:\bA\.?I\.?(?!\w)|\bIA\b|(?i:intelligenza artificiale|artificial intelligence))"
FATTO_AI = re.compile(
    r"(?i:\bsuno(?:[ .]?(?:ai|v\d|com)\b)|\budio(?:[ .]?(?:ai|com)\b)|#(?:suno|udio|aimusic|aisong|aicover|musicaai|musicaia)\b|\bai[- ](?:music|song|cover|singer|generated (?:music|song))\b)"
    r"|(?i:\b(?:musica|canzone|brano|voce|voci|cantante|personaggio|artista virtuale)\b)[^.\n]{0,40}(?i:\b(?:generat|creat|fatt|realizzat)[aoie]\b)[^.\n]{0,25}" + AI +
    r"|(?i:\bwhen )" + AI + r"(?i: meets\b)|(?i:\bcantante )" + AI)

VIRGOLETTE = re.compile(r"""([^“”"«»|]+?)\s*[“"«]([^“”"«»]+)[”"»]\s*([^“”"«»]*)""")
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
        m = VIRGOLETTE.fullmatch(t)
        if m and len(p) != 2:   # Artista "Brano" (Official Video), senza trattino
            p = m[1], f'"{m[2]}" {m[3]}'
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
    m = re.match(r"""[“"«]([^“”"«»]+)[”"»]\s*(.*)$""", brano)
    if m:   # "Brano" (Official Video) - Dedica: il titolo è quello tra virgolette, del resto contano solo gli ospiti
        brano = m[1] + "".join(" " + o[0].strip() for o in OSPITI.finditer(m[2]))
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
