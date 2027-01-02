# Le tre carte della Stagione di ogni mese (Luca, 1 gen 2027: "in base ai release degli album", "chi sta rilasciando un album ufficiale attualmente in Italia degli ultimi 365 giorni").
# Lo lancia GitHub una volta al giorno (aggiorna.yml). Scrive stagioni.json = {"2027-01": [tre artisti], ...}, che il gioco legge, e aggiorna/album-uscite.json = gli album trovati.
# Chi può uscire: gli artisti del gioco (giococarte.json, tranne le Leggendarie, che una carta speciale ce l'hanno già) con un album ufficiale uscito da meno di 365 giorni il primo del mese.
# Album ufficiale = disco suo, di inediti, da almeno 6 brani: niente singoli, EP, live, raccolte, remix. Una riedizione (deluxe, "Atto II") conta con la data del disco originale.
# Chi vince il posto: voto = 60% quanto è fresco l'album, 40% le gocce della sua carta (gocce.json, dischi FIMI). I primi tre, in ordine: note, scudo, Colata (CRESCE in giocoregole.js).
# Il mese cominciato non cambia più, e nemmeno quello che comincia entro 3 giorni: chi gioca deve vincere la carta che ha visto. I mesi passati restano per sempre, servono alle carte vinte. Il mese dopo si ricalcola ogni giorno.
# Le date vengono dal catalogo italiano di Apple Music (itunes.apple.com, senza chiavi). Se non risponde restano le carte di prima.
# Prova senza aspettare domani: python3 -B aggiorna/stagioni.py --forza     Tutti gli artisti nuovi in un colpo (circa 10 minuti): --tutti
import datetime, json, os, re, sys, time, urllib.error, urllib.parse, urllib.request

from comune import REPO, ROMA, alza_versione, attacca, esclusi, esito, leggi, norm, riepilogo, scrivi

ARCHIVIO, CARTE = "aggiorna/album-uscite.json", "stagioni.json"
GIORNI, BRANI, FERMO = 365, 6, 3
NUOVI = 15   # quanti artisti cercare in un giorno: le ricerche di Apple sono poche al minuto
ETA = 48   # Luca, 25 dic 2026: chi compie 48 anni esce dall'app
NO = re.compile(r"\b(live\d*|dal vivo|top tracks|unplugged|mtv|remaster\w*|anniversar\w*|anniversario|greatest hits|best of|the best|il meglio|raccolta|collection|essentials?|instrumentals?|strumentali|karaoke|remix\w*|sped up|slowed|commentary|\d+ (years|anni) (later|dopo)|soundtrack|colonna sonora)\b", re.I)
RIEDIZIONE = re.compile(r"\s+(deluxe|gold|platinum|special|extended|expanded|bonus|complete|new|repack|edition|edizione|speciale|version|versione|atto|reloaded)\b.*$", re.I)

SEGUITO = re.compile(r"(\d|(ii|iii|iv|v|vi|vol|volume|parte|part|capitolo)\b)")


def apple(dove, **q):
    u = f"https://itunes.apple.com/{dove}?" + urllib.parse.urlencode({**q, "country": "IT"})
    return json.loads(urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "Mozilla/5.0"}), timeout=30).read())["results"]


PRIMO = re.compile(r"\s*(?:,|&|\bfeat\b\.?|\bx\b)\s*", re.I)


def riconosci(nome, righe, titoli, altri=()):
    """Il numero dell'artista su Apple Music, o 0. Gli omonimi sono tanti (Shiva, Alfa, Blanco). Le prove, dalla più forte: un brano che su DRP è suo; almeno 2 brani con altri artisti di DRP; l'unico con quel nome, con almeno 5 brani."""
    suoi, noti = {}, {attacca(re.sub(r"\s*[(\[,].*", "", t))[:16] for t in titoli} - {""}
    for x in righe:
        if attacca(nome) in (attacca(x["artistName"]), attacca(PRIMO.split(x["artistName"])[0])):
            suoi.setdefault(x["artistId"], []).append((attacca(x["trackName"]), {norm(n) for n in re.split(r"[()\[\]]|" + PRIMO.pattern, x["trackName"] + "(" + x["artistName"], flags=re.I) if n}))
    amici = {norm(n) for n in altri} - {norm(nome)}
    for prova, minimo in ((lambda b: any(len(t) > 2 and b[0].startswith(t) for t in noti), 1), (lambda b: bool(b[1] & amici), 2)):
        conta = {n: sum(map(prova, B)) for n, B in suoi.items()}
        if conta and max(conta.values()) >= minimo:
            return max(conta, key=conta.get)
    return next((n for n, B in suoi.items() if len(suoi) == 1 and len(B) >= 5), 0)


def cercalo(nome, titoli, altri):
    """Prima col nome, poi col nome e un suo brano: certi nomi da soli non li trova (Simba La Rue)."""
    for t in [""] + titoli[:2]:
        t = re.sub(r"\s*[(\[,].*", "", t)
        n = riconosci(nome, apple("search", term=f"{nome} {t}".strip(), entity="song", limit=200), titoli, altri)
        time.sleep(3.3)
        if n:
            return n
    return 0


def dagli_ospiti(mancano, numeri):
    """Chi non si trova cercandolo (Glocky, Paky) si riconosce dai brani fatti con gli altri artisti di DRP: nell'elenco dei loro ci sono anche quelli dove sono ospiti."""
    chi, conta = [str(v[0]) for v in numeri.values() if v[0]], {a: {} for a in mancano}
    for i in range(0, len(chi), 5):
        for x in apple("lookup", id=",".join(chi[i:i + 5]), entity="song", limit=200, sort="recent"):
            for a in mancano:
                if x.get("trackName") and attacca(PRIMO.split(x["artistName"])[0]) == attacca(a):
                    conta[a][x["artistId"]] = conta[a].get(x["artistId"], 0) + 1
        time.sleep(1)
    return {a: max(C, key=C.get) for a, C in conta.items() if C}


def radice(titolo):
    """ "TUTTO È POSSIBILE - ATTO II" e "TUTTO È POSSIBILE (Deluxe)" sono lo stesso disco."""
    s = norm(re.split(r"\s*[(\[]|\s+-\s+", titolo)[0]) or norm(titolo)
    return RIEDIZIONE.sub("", s) or s


def ufficiali(righe, numero, oggi):
    """-> [[titolo, uscita, brani]] dal più nuovo: i dischi suoi, ognuno con la data della prima edizione"""
    D = {}
    for x in righe:
        t = x.get("collectionName", "")
        if x.get("wrapperType") != "collection" or x.get("artistId") != numero or not x.get("releaseDate"):
            continue
        if x.get("collectionType") != "Album" or re.search(r"(\s-\ssingle|\bep)$", t, re.I) or x.get("trackCount", 0) < BRANI or NO.search(t):
            continue
        # il fuso di Apple è quello della California: la mezzanotte italiana di venerdì può essere scritta giovedì sera
        d = str((datetime.datetime.fromisoformat(x["releaseDate"].replace("Z", "+00:00")) + datetime.timedelta(hours=2)).date())
        k = radice(t)
        if d <= str(oggi) and (k not in D or d < D[k][1]):
            D[k] = [t, d, x["trackCount"]]
    # "Anche gli eroi muoiono Post Mortem" è "Anche gli eroi muoiono" con qualcosa in più; "Tal Dei Tali 2" invece è un altro disco
    for k in sorted(D, key=len):
        if k not in D:
            continue
        for l in [l for l in D if l.startswith(k + " ") and " " in k and not SEGUITO.match(l[len(k) + 1:])]:
            if D[k][1] <= D[l][1]:
                del D[l]
    return sorted(D.values(), key=lambda v: v[1], reverse=True)


def mese_dopo(m, n=1):
    a, b = map(int, m.split("-"))
    b += n - 1
    return f"{a + b // 12}-{b % 12 + 1:02d}"


def voto(uscita, gocce, primo):
    eta = (primo - datetime.date.fromisoformat(uscita)).days
    return 0.6 * (1 - max(eta, 0) / GIORNI) + 0.4 * (gocce - 1) / 6 if eta < GIORNI else 0


def classifica(mese, album, gocce, puo, usati):
    """Chi può uscire quel mese, dal voto più alto. Nessuno esce due volte: la carta porta scritto il suo mese."""
    primo = datetime.date.fromisoformat(mese + "-01")
    V = [(round(voto(A[0][1], gocce.get(a, 1), primo), 4), a) for a, A in album.items() if A and a not in usati and puo(a, mese)]
    return [a for v, a in sorted(V, key=lambda x: (-x[0], x[1])) if v > 0]


def scegli(S, oggi, album, gocce, puo):
    """-> le carte di tutti i mesi, aggiornate. S non si tocca."""
    N, ora = {m: list(L) for m, L in S.items()}, str(oggi)[:7]
    dopo = mese_dopo(ora)
    chiuso = lambda m: m <= ora or (datetime.date.fromisoformat(m + "-01") - oggi).days <= FERMO
    for m in (ora, dopo):
        # chi è stato escluso o ha chiesto di uscire lascia il posto anche a mese cominciato; gli altri due non si muovono
        L = [a if puo(a, m) else "" for a in N.get(m, [])] if chiuso(m) else []
        usati = {a for k, A in N.items() if k != m for a in A} | set(L)
        C = iter(classifica(m, album, gocce, puo, usati))
        L = [a or next(C, "") for a in L + [""] * (3 - len(L))]
        if all(L):
            N[m] = L
        elif m in N and not chiuso(m):
            del N[m]
    return N


def main():
    oggi = datetime.datetime.now(ROMA).date()
    c_e = lambda f: os.path.exists(os.path.join(REPO, f))
    T = leggi(ARCHIVIO) if c_e(ARCHIVIO) else {"data": "", "apple": {}, "album": {}}
    S = leggi(CARTE) if c_e(CARTE) else {}
    if T["data"] == str(oggi) and not {"--forza", "--tutti"} & set(sys.argv):
        return print("Album già letti oggi")
    gioco = [x.split("|")[1] for x in leggi("giococarte.json") if not x.startswith("leg|")]
    numeri, album = T["apple"], T["album"]   # nome: [numero su Apple, quando l'ho cercato]

    # 1. artisti nuovi, e una volta al mese chi non si trovava
    titoli = {}
    for x in leggi("contenuti.json"):
        if x["sezione"] in ("mv", "sanremo", "live"):
            for n in {attacca(n) for n in PRIMO.split(x["artista"]) + [x["artista"]]}:
                titoli.setdefault(n, []).append(x["titolo"])
    vecchio = str(oggi - datetime.timedelta(30))
    cerca = [a for a in gioco if a not in numeri or not numeri[a][0] and (numeri[a][1] < vecchio or "--tutti" in sys.argv)]
    no = 0
    for a in cerca if "--tutti" in sys.argv else cerca[:NUOVI]:
        try:
            numeri[a] = [cercalo(a, titoli.get(attacca(a), []), gioco), str(oggi)]
            no = 0
        except (urllib.error.URLError, OSError, ValueError, KeyError) as e:
            print("::warning::Apple Music non risponde per", a, e)
            no += 1
            if no > 2:
                break
            time.sleep(20)

    persi = [a for a in cerca if numeri.get(a) == [0, str(oggi)]]
    if persi:
        try:
            for a, n in dagli_ospiti(persi, numeri).items():
                numeri[a][0] = n
        except (urllib.error.URLError, OSError, ValueError, KeyError) as e:
            print("::warning::Apple Music non risponde per gli ospiti", e)

    # 2. gli album di tutti
    chi = [a for a in gioco if numeri.get(a, [0])[0]]
    for i in range(0, len(chi), 10):
        gruppo = chi[i:i + 10]
        try:
            R = apple("lookup", id=",".join(str(numeri[a][0]) for a in gruppo), entity="album", limit=100, sort="recent")
        except (urllib.error.URLError, OSError, ValueError, KeyError) as e:
            print("::warning::Apple Music non risponde per gli album di", ", ".join(gruppo), e)
            continue   # restano quelli letti ieri
        for a in gruppo:
            album[a] = ufficiali(R, numeri[a][0], oggi)[:4]
        time.sleep(1)
    album = {a: album[a] for a in gioco if album.get(a)}

    # 3. le carte
    fuori, nati = esclusi(), {norm(k): v for k, v in leggi("nascite.json").items() if isinstance(v, str)}
    foto = leggi("oro.json")
    # le carte della season di Trap Ten (PREMI in traptenregole.js) sono sue: una carta della season non esce due volte
    with open(os.path.join(REPO, "traptenregole.js"), encoding="utf-8") as f:
        ten = {norm(a) for a in re.findall(r'"([^"]+)"', re.search(r"PREMI = \{(.*?)\n    \}", f.read(), re.S).group(1)) if not a.isdigit()}

    def puo(a, mese):
        n = nati.get(norm(a), "")
        return a in gioco and bool(foto.get(a)) and norm(a) not in ten and not fuori(a) and not (n and f"{int(n[:4]) + ETA}{n[4:]}"[:7] <= mese)
    N = scegli(S, oggi, album, leggi("gocce.json"), puo)
    dal = str(oggi - datetime.timedelta(GIORNI))
    print(len(chi), "artisti seguiti,", sum(A[0][1] > dal for A in album.values()), "con un album dell'ultimo anno")
    for m in N:
        if m >= str(oggi)[:7]:
            print(m, [(a, *album.get(a, [["?", "?", 0]])[0]) for a in N[m]])
    for m in (str(oggi)[:7], mese_dopo(str(oggi)[:7])):
        if m not in N:
            riepilogo("Carte della Stagione", [f"{m}: meno di tre artisti con un album nuovo. Allargare giococarte.json"])
            print("::warning::Mancano le carte della Stagione di", m)
    scrivi(ARCHIVIO, json.dumps({"data": str(oggi), "apple": numeri, "album": album}, ensure_ascii=False, separators=(",", ":")).replace(']],"', ']],\n"') + "\n")
    if N != S:
        scrivi(CARTE, json.dumps(dict(sorted(N.items())), ensure_ascii=False, indent=1) + "\n")
        alza_versione()
        esito("Carte della Stagione scelte dagli album")
    else:
        esito("Album riletti")


if __name__ == "__main__":
    main()
