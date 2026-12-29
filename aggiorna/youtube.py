# Tutto quello che si chiede a YouTube, senza chiavi e senza leggere le pagine: feed pubblici, incorporamento (oembed) e fotogrammi.
import datetime, http.client, io, urllib.error, urllib.request
import xml.etree.ElementTree as X

from comune import ROMA

NS = {"a": "http://www.w3.org/2005/Atom", "m": "http://search.yahoo.com/mrss/", "y": "http://www.youtube.com/xml/schemas/2015"}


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
        except http.client.HTTPException as e:   # risposta arrivata a metà
            if k == prove - 1:
                raise OSError(repr(e)) from None


def feed(canale, elenco=""):
    """-> (canale, gli ultimi 15 caricamenti; None se non risponde). elenco: "UULF" = solo i video lunghi, "UULP" = i più visti."""
    try:
        r = X.fromstring(apri("https://www.youtube.com/feeds/videos.xml?" + (f"playlist_id={elenco}{canale[2:]}" if elenco else "channel_id=" + canale)))
    except (OSError, X.ParseError):
        return canale, None
    o = []
    for e in r.findall("a:entry", NS):
        st, vo = e.find(".//m:statistics", NS), e.find(".//m:starRating", NS)
        o.append(dict(id=e.findtext("y:videoId", "", NS), canale=canale, nome=e.findtext("a:author/a:name", "", NS), titolo=e.findtext("a:title", "", NS),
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
