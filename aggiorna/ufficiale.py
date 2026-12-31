# L'accesso ufficiale a YouTube (YouTube Data API v3), gratis fino a 10.000 unità al giorno, che si azzerano alle 9 italiane.
# Non c'è nessuna chiave: GitHub si fa riconoscere da Google (Workload Identity Federation) e riceve un permesso di sola lettura che dura un'ora.
# Il permesso vale solo per .github/workflows/aggiorna.yml sul ramo main: rinominarlo lo spegne.
# Se il permesso manca, attivo() dice False e il giro va avanti con i feed pubblici (youtube.py).
# Prove sul proprio computer: YT_KEY=una-chiave python3 -B aggiorna/aggiorna.py --prova
import datetime, functools, http.client, json, os, re, time, urllib.error, urllib.parse, urllib.request

from comune import ROMA


class SenzaDati(Exception):
    pass


def attivo():
    return bool(os.environ.get("YT_KEY") or os.environ.get("YT_ACCOUNT") and os.environ.get("ACTIONS_ID_TOKEN_REQUEST_URL"))


def chiedi(u, corpo=None, testata=None):
    """Una richiesta, con tre tentativi se la rete o Google inciampano. Negli errori mai il gettone."""
    for k in range(3):
        try:
            with urllib.request.urlopen(urllib.request.Request(u, data=None if corpo is None else json.dumps(corpo).encode(),
                                                               headers={"Content-Type": "application/json", **(testata or {})}), timeout=25) as r:
                return json.load(r)
        except urllib.error.HTTPError as e:
            if e.code < 500:
                m = re.search(r'"(?:message|error_description)":\s*"([^"]+)', e.read().decode("utf8", "ignore"))
                raise SenzaDati(f"{urllib.parse.urlsplit(u).hostname} risponde {e.code}: {m[1] if m else ''}") from None
        except (OSError, http.client.HTTPException, ValueError):   # rete caduta, o risposta arrivata a metà
            pass
        time.sleep(2 + 4 * k)
    raise SenzaDati(f"{urllib.parse.urlsplit(u).hostname} non risponde")


@functools.cache
def testata():
    if os.environ.get("YT_KEY"):
        return {"X-Goog-Api-Key": os.environ["YT_KEY"].strip()}
    chi, conto = os.environ["YT_FORNITORE"], os.environ["YT_ACCOUNT"]
    g = chiedi(os.environ["ACTIONS_ID_TOKEN_REQUEST_URL"] + "&audience=" + urllib.parse.quote("https://iam.googleapis.com/" + chi, safe=""),
               testata={"Authorization": "Bearer " + os.environ["ACTIONS_ID_TOKEN_REQUEST_TOKEN"]})["value"]
    s = chiedi("https://sts.googleapis.com/v1/token", dict(
        audience="//iam.googleapis.com/" + chi, grantType="urn:ietf:params:oauth:grant-type:token-exchange",
        requestedTokenType="urn:ietf:params:oauth:token-type:access_token", scope="https://www.googleapis.com/auth/cloud-platform",
        subjectTokenType="urn:ietf:params:oauth:token-type:jwt", subjectToken=g))["access_token"]
    t = chiedi(f"https://iamcredentials.googleapis.com/v1/projects/-/serviceAccounts/{conto}:generateAccessToken",
               {"scope": ["https://www.googleapis.com/auth/youtube.readonly"]}, {"Authorization": "Bearer " + s})["accessToken"]
    return {"Authorization": "Bearer " + t}


def api(risorsa, **p):
    return chiedi(f"https://youtube.googleapis.com/youtube/v3/{risorsa}?" + urllib.parse.urlencode({k: v for k, v in p.items() if v}), testata=testata())


def video(ids):
    """{id: durata, numeri, se si vede} dei soli video che esistono ancora. Costa 1 unità ogni 50 video."""
    ids, o = list(dict.fromkeys(ids)), {}
    for k in range(0, len(ids), 50):
        for x in api("videos", part="snippet,statistics,status,contentDetails", id=",".join(ids[k:k + 50])).get("items", []):
            n, c, st = x.get("statistics", {}), x.get("contentDetails", {}), x.get("status", {})
            m = re.fullmatch(r"P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?", c.get("duration", ""))
            sec = sum(int(a or 0) * b for a, b in zip(m.groups(), (86400, 3600, 60, 1))) if m else 0
            z = c.get("regionRestriction", {})
            s = x["snippet"]
            o[x["id"]] = dict(titolo=s["title"], canale=s["channelId"], nome=s.get("channelTitle", ""), desc=s.get("description", ""), lingua=s.get("defaultAudioLanguage", ""),
                              quando=datetime.datetime.fromisoformat(s["publishedAt"]).astimezone(ROMA), sec=sec, durata=f"{sec // 3600}:{sec % 3600 // 60:02d}:{sec % 60:02d}" if sec >= 3600 else f"{sec // 60}:{sec % 60:02d}",
                              mi=int(n.get("likeCount", 0)), v=int(n.get("viewCount", 0)),
                              attesa=x["snippet"].get("liveBroadcastContent", "none") != "none",   # première o diretta non ancora finita
                              ok=st.get("embeddable", False) and st.get("privacyStatus") != "private"
                              and ("IT" in z["allowed"] if "allowed" in z else "IT" not in z.get("blocked", [])))
    return o


def _voce(i, s, canale, quando, corto=False):
    """Stessa forma delle voci di youtube.feed."""
    return dict(id=i, canale=canale, nome=s.get("channelTitle", ""), titolo=s["title"], quando=quando, corto=corto, desc=s.get("description", ""), v=1, mi=0)


def caricamenti(canale, dal, pagine=99):
    """Tutti i caricamenti del canale da quella data (con pagine=1, al massimo gli ultimi 50). UU = tutti, UUSH = i suoi Short. Costa 1 unità ogni 50."""
    def elenco(lista):
        o, pagina = [], None
        for _ in range(pagine):
            try:
                r = api("playlistItems", part="snippet,contentDetails", maxResults=50, playlistId=lista + canale[2:], pageToken=pagina)
            except SenzaDati as e:
                if " 404" in str(e):   # il canale non ha Short, o non ha niente
                    return o
                raise
            q = [(datetime.datetime.fromisoformat(x["contentDetails"]["videoPublishedAt"]).astimezone(ROMA), x) for x in r.get("items", [])
                 if "videoPublishedAt" in x["contentDetails"]]
            o += [(d, x) for d, x in q if d >= dal]
            pagina = r.get("nextPageToken")
            if not pagina or (q and q[-1][0] < dal):
                break
        return o
    tutti = elenco("UU")
    corti = {x["contentDetails"]["videoId"] for _, x in elenco("UUSH")} if tutti else set()
    return [_voce(x["contentDetails"]["videoId"], x["snippet"], canale, d, x["contentDetails"]["videoId"] in corti) for d, x in tutti]


def cerca(testo, dal, ordine="date", categoria="10"):
    """Musica nuova su tutto YouTube, sui canali di chiunque: controllare sempre di chi è il canale. Al massimo 100 ricerche al giorno.
    categoria "10" = Musica; "" = tutte, perché chi comincia spesso carica in "Persone e blog"."""
    import html
    r = api("search", part="snippet", type="video", q=testo, maxResults=50, order=ordine, regionCode="IT", relevanceLanguage="it", videoCategoryId=categoria,
            publishedAfter=dal.astimezone(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"))
    return [_voce(x["id"]["videoId"], {**x["snippet"], "title": html.unescape(x["snippet"]["title"])}, x["snippet"]["channelId"],
                  datetime.datetime.fromisoformat(x["snippet"]["publishedAt"]).astimezone(ROMA)) for x in r.get("items", []) if "videoId" in x["id"]]
