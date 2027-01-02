# Clip nuove per Curiosity (curiosity.json): artisti che DRP conosce, quando parlano di sé e non dei brani. Solo dai canali di chi ha fatto il video.
# La lancia GitHub a ogni giro (.github/workflows/aggiorna.yml). Prova senza scrivere: python3 -B aggiorna/curiosity.py --prova
# Nel dubbio NON aggiunge. Per togliere una clip e non farla rientrare: via la riga da curiosity.json e il suo id in aggiorna/salta.json.
import concurrent.futures, copy, datetime, io, json, re, sys

from argomenti import scrivi_clip, segna
from comune import ROMA, alza_versione, attacca, esclusi, esito, leggi, norm
from titoli import FATTO_AI
from youtube import apri, feed, incorporabile
import ufficiale

# Radio 105, Kiss Kiss e Radio Italia restano fuori: mettono troppe esibizioni
CANALI = {"UCDtv34ku6ohEd1g8y4TVMJA": "Rosso Live", "UC0Ku9Mx_Q6MYrnrLpv5R-KA": "BSMT", "UCY99TnBJ8xyat2lpeN_hcEA": "Pulp Podcast",
          "UCR34kAAMqN7wVdJ4hoo2qWg": "Poretcast", "UCv-fbonq0Rm1DDJsqUjNMaw": "Non lo faccio x moda", "UCXuc_HVyuWFoWQa1zyyuqJw": "One More Time",
          "UCuNnpwvG5E-hGKM2F-U5YRg": "Radio Deejay", "UC0TFalPRyuOWuOgVgm0Lg9Q": "esse", "UCjV4KvCCX8eFpNroQrSjZyA": "GQ Italia",
          "UCZuwUdM1Xb8v79woZNHIP3g": "Billboard Italia", "UCpz0Ap0AGy95eIdCCbXBx_g": "Basement Café",
          "UCSAqfESzuGQuQIE-AFwLOpw": "Vanity Fair Italia", "UCfmCGVXfpAMSi4PP8kqWlbA": "Cronache di Spogliatoio"}
GIORNI = 14      # quanto indietro guarda
PER_ARTISTA = 2  # un podcast fa anche dieci clip dello stesso ospite: non più di queste al mese
MASSIMO = 3000   # le più vecchie escono dal fondo
PESANTE = re.compile(r"\bmort[oaei]\b|\bmorire|lutto|funeral|scompars|addio|suicid|malat|malor|tumor|cancro|ospedal|ricover|operazion|intervento|sta male|dolore|depress|ansia|panico|disturb|"
                     r"aliment|\bdieta|anoress|bulimi|bulliz|bullism|\bpeso\b|corpo|forma fisica|dipenden|drog|cocain|eroina|canna|\bfum[oai]|overdose|terapi|psic[oh]|abort|incint|gravid|"
                     r"figli[oae]?\b|bambin|\bbimb|neonat|minorenn|\bmadre|\bpadre|\bmamm|\bpapà|genitor|nonn[oa]|stupr|violen|abus|molest|denunci|accus|indagat|inchiest|arrest|giustizia|"
                     r"process|condann|tribunal|carcer|galera|querel|criminal|aggress|\brissa|incident|spar[ao]|pistol|coltell|omicid|mafi|mostro|tradi(to|men|re|sce)|divorzi|\bguerra|israel|"
                     r"russia|insult|razzis|omofob|\bgay\b|coming out|\bsess|scop[ao]\b|porn|onlyfans|polizia|carabinier|politic|trump|trattamento sanitario", re.I)
MUSICA = re.compile(r"fuori ora|out now|\bprod\b|official|video ?clip|lyric|cover|karaoke|\blive\b(?!.*rosso)|\bcant\w+|freestyle|\brapp?a\b|\brappano\b|type beat|reac\w+|recension|\btest[oi]\b|\bbran[oi]\b|"
                    r"canzon|singolo|\balbum\b|\bdisc[oh]|\bfeat\b|\bft\b|remix|unplugged|dj ?set|concerto|classifica|\bbarr[ae]\b|strof|ascolt|spoiler|teaser|trailer|promo|puntata|ospit|session|"
                    r"compleanno|come (è nata|nasce)|\bhit\b|sanremo", re.I)
# Nomi d'arte che sono anche parole o nomi di tutti: da soli in un titolo non provano niente
OMONIMI = set("the flo piccolo sano occhi settembre ottobre marte quest sala ultimo anthony alessio primogenito napoleone dada fabiana alice gaia clara elisa fede patrizio principe christian "
              "california danilo side mare luna nina sole venere bianca giorgia emma irene marco laura jack benji random mostro motta mille moreno gioia promessa lens tokyo mary antonia".split())


def pulito(t, artista):
    """Il titolo come lo legge l'utente: via etichette, nome del podcast e maiuscole urlate."""
    t = re.sub(r"[#@][\w.]+|[^\w\s.,:;!?'’\"“”«»&%€$()/+-]", " ", t.split(" | ")[0] if not re.match(r"\w+cast \|", t, re.I) else t.split(" | ")[1])
    t = re.sub(r"[^.!?]*\bpassa dal bsmt\b.*", "", t, flags=re.I)
    t = re.sub(r"\s+", " ", t).strip(" .,-:|\"“”")
    lettere = [c for c in t if c.isalpha()]
    if lettere and sum(c.isupper() for c in lettere) / len(lettere) > 0.6:
        t = t.capitalize()
        t = re.sub(re.escape(artista), artista, t, flags=re.I)
    return t[:1].upper() + t[1:]


def giudica(e, nomi, vietato):
    """-> (artista, titolo) oppure (None, motivo). Non usa la rete."""
    t = f" {norm(e['titolo'])} "
    chi = sorted((n for k, n in nomi.items() if f" {k} " in t), key=len, reverse=True)
    if not chi:
        return None, "nessun artista di DRP nel titolo"
    if vietato(e["titolo"] + " " + e["desc"][:300]):
        return None, "escluso da Luca"
    if FATTO_AI.search(e["titolo"] + "\n" + e["desc"]):
        return None, "fatto con l'AI"
    if PESANTE.search(e["titolo"]):
        return None, "vita privata pesante"
    if MUSICA.search(e["titolo"]):
        return None, "parla di brani, o è promo"
    titolo = pulito(e["titolo"], chi[0])
    if len(titolo) < 12 or norm(titolo) == norm(chi[0]):
        return None, "titolo che non dice niente"
    return chi[0], titolo


def verticale(i):
    from PIL import Image
    try:
        w, h = Image.open(io.BytesIO(apri(f"https://i.ytimg.com/vi/{i}/oardefault.jpg", 1))).size
        return h > w
    except OSError:
        return False


def leggera(i):
    """La copertina hq720 pesa un quarto di quella verticale: si usa nelle schede piccole solo se, tagliata in mezzo, è la stessa immagine."""
    from PIL import Image, ImageChops, ImageOps, ImageStat
    try:
        a, b = (ImageOps.fit(Image.open(io.BytesIO(apri(f"https://i.ytimg.com/{u}", 1))).convert("RGB"), (45, 80), Image.BOX)
                for u in (f"vi/{i}/oardefault.jpg", f"vi_webp/{i}/hq720.webp"))
        return sum(ImageStat.Stat(ImageChops.difference(a, b)).mean) / 3 < 9
    except OSError:
        return False


def main():
    adesso, vietato = datetime.datetime.now(ROMA), esclusi()
    C, salta, D = leggi("curiosity.json"), set(leggi("aggiorna/salta.json")), leggi("contenuti.json")
    nascite = {k.lower(): v if len(v) > 4 else v + "-12-31" for k, v in leggi("nascite.json").items()}
    oggi = adesso.date().isoformat()
    anziano = lambda n: n.lower() in nascite and f"{int(nascite[n.lower()][:4]) + 48}{nascite[n.lower()][4:]}" <= oggi
    tutti = {a["nome"] for a in leggi("aggiorna/canali.json")} | {n for x in D if x["sezione"] in ("mv", "sanremo") for n in re.split(r", | & | feat\. ", x["artista"])}
    nomi = {norm(n): n for n in tutti if len(norm(n)) >= 3 and norm(n) not in OMONIMI and not vietato(n) and not anziano(n)}

    with concurrent.futures.ThreadPoolExecutor(6) as ex:
        letti = list(ex.map(lambda x: feed(*x), [(c, l) for c in CANALI for l in ("", "UUSH")]))
    if all(L is None for _, L in letti):
        print("YouTube non dà i feed: ci riprova il prossimo lancio")
    visti, nuove = {x["id"] for x in C} | salta, []
    mese = (adesso - datetime.timedelta(days=30)).date().isoformat()
    quante = lambda n: sum(attacca(x["artista"]) == attacca(n) and x["data"] >= mese for x in nuove + C)
    corti = {e["id"] for _, L in letti for e in L or [] if e["corto"]}
    for e in sorted((e for _, L in letti for e in L or []), key=lambda e: -e["v"]):
        if e["id"] in visti or not adesso - datetime.timedelta(days=GIORNI) <= e["quando"] <= adesso:
            continue
        visti.add(e["id"])
        chi, titolo = giudica(e, nomi, vietato)
        if chi and quante(chi) >= PER_ARTISTA:
            chi, titolo = None, "già abbastanza clip sue questo mese"
        if chi and not incorporabile(e["id"]):
            chi, titolo = None, "non si può incorporare"
        if not chi:
            if not titolo.startswith("nessun"):
                print("NO ", e["id"], CANALI[e["canale"]], "|", e["titolo"], "->", titolo)
            continue
        x = dict(id=e["id"], artista=chi, titolo=titolo, canale=CANALI[e["canale"]], data=e["quando"].date().isoformat())
        if verticale(e["id"]):
            x["v"] = 1
            if leggera(e["id"]):
                x["q"] = 1
        if e["id"] not in corti:
            x["largo"] = 1
        nuove.append(x)
        print("SI ", e["id"], chi, "|", titolo)

    if ufficiale.attivo() and nuove:   # con l'accesso ufficiale si sa anche quanto durano e se si vedono in Italia
        try:
            N = ufficiale.video([x["id"] for x in nuove])
            for x in nuove:
                if x["id"] in N:
                    x["sec"] = N[x["id"]]["sec"]
            nuove = [x for x in nuove if (n := N.get(x["id"])) and n["ok"] and not n["attesa"] and 12 <= n["sec"] <= 600]
        except ufficiale.SenzaDati as e:
            print("::warning::Curiosity: durate non lette, rimando al prossimo lancio:", e)
            nuove = []
    elif nuove:   # senza durata passano solo gli Short: gli altri potrebbero essere puntate intere
        nuove = [x for x in nuove if "largo" not in x]
    nuove.sort(key=lambda x: x["data"], reverse=True)

    prima = copy.deepcopy(C)
    limite = f"{adesso.year - 4}{oggi[4:]}"
    resta = [x for x in C if x["data"] >= limite]
    if ufficiale.attivo() and adesso.hour in (4, 16):   # due volte al giorno, via i video che non ci sono più
        try:
            N = ufficiale.video([x["id"] for x in resta])
            persi = {x["id"] for x in resta if not N.get(x["id"], {}).get("ok")}
            if len(persi) <= 5:
                resta = [x for x in resta if x["id"] not in persi]
                print("Non si vedono più:", sorted(persi))
            for x in resta:   # la durata si rilegge ogni volta: i dati di YouTube non si tengono oltre 30 giorni
                if N.get(x["id"], {}).get("sec"):
                    x["sec"] = N[x["id"]]["sec"]
        except ufficiale.SenzaDati as e:
            print("::warning::Curiosity: controllo rimandato:", e)
    segna(nuove)
    dopo = (nuove + resta)[:MASSIMO]
    if dopo == prima:
        return print("Curiosity: niente di nuovo")
    if "--prova" in sys.argv:
        return print(f"PROVA: {len(nuove)} nuove, {len(dopo)} in tutto, niente scritto")
    scrivi_clip(dopo)
    esito(f"Curiosity: {', '.join(x['artista'] for x in nuove)[:120] or 'tolte clip vecchie'} (v{alza_versione()})")


if __name__ == "__main__":
    main()
