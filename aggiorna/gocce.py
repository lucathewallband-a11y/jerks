# Le gocce sotto le carte, da 1 a 7 (Luca, 31 dic 2026: "ovviamente da un minimo di 1 a un massimo di 7"). Lo lancia GitHub una volta al giorno: scrive gocce.json, chi non c'è ne ha 1.
# NON usa i numeri di YouTube: le sue regole vietano di farci un punteggio nostro (developers.google.com/youtube/terms/derived-metrics-policy).
# Conta i dischi d'oro e di platino ufficiali FIMI delle ultime 52 settimane (fimi.it, tenuti in aggiorna/fimi.json) e un po' quanta musica l'artista ha fatto uscire nell'anno:
#   oro 1 punto, ogni platino 2 (valgono solo i gradini saliti quest'anno); musica uscita prima degli ultimi 365 giorni: metà; feat: metà; ogni videoclip dell'anno 0,1 fino a 1 punto.
# Se FIMI non risponde restano le gocce di prima.
import collections, datetime, html, json, os, re, sys, time, urllib.parse, urllib.request

from comune import REPO, ROMA, alza_versione, esito, leggi, norm, scrivi

SOGLIE = (0.5, 1.5, 3, 5, 7, 10)   # da qui in su 2, 3, 4, 5, 6 e 7 gocce
INSIEME = re.compile(r"\s*(?:,|&|/|\bfeat\b\.?|\bft\b\.?|\bx\b)\s*", re.I)


def chiedi(anno, settimana, formato):
    """-> [[formato, titolo, artista, livello, uscita]]  formato: 1 album, 2 singoli"""
    q = urllib.parse.urlencode({"formato": formato, "year": anno, "numweek": f"{settimana:02d}"}).encode()
    r = urllib.request.Request("https://www.fimi.it/ajax/filter-certificazioni.php", q, {"User-Agent": "Mozilla/5.0"})
    pagina = urllib.request.urlopen(r, timeout=30).read().decode()
    o = []
    for b in re.findall(r'<div id="box\d+">(.*?)</table>', json.loads(pagina)["html"] if pagina.strip() else "", re.S):
        c = {k: html.unescape(v).strip() for k, v in re.findall(r'<div class="title">(.*?)</div></td>\s*<td><span[^>]*>(.*?)</span>', b, re.S)}
        m = re.fullmatch(r"(?:(\d+) )?(oro|platino|diamante)", c.get("Certificato", ""))
        d = re.fullmatch(r"(\d\d)\.(\d\d)\.(\d{4})", c.get("Data di rilascio", ""))
        riga = m and [formato, c["Titolo"], c["Artista"], {"oro": 1, "diamante": 20}.get(m[2], 2 * int(m[1] or 1)), f"{d[3]}-{d[2]}-{d[1]}" if d else ""]
        if riga and riga not in o:
            o.append(riga)
    return o


def settimane(oggi):
    """Le ultime 52 settimane FIMI: finiscono di giovedì."""
    g = oggi - datetime.timedelta((oggi.weekday() - 3) % 7)
    return [(g - datetime.timedelta(7 * i)).isocalendar()[:2] for i in range(52)]


def punti(righe, contenuti, limite):
    titoli = {}
    for f, t, a, l, d in righe:
        e = titoli.setdefault((f, norm(t), norm(a)), [a, l, l, d >= limite])
        e[1], e[2] = min(e[1], l), max(e[2], l)
    P = collections.Counter()
    for a, basso, alto, nuovo in titoli.values():
        p = alto if nuovo else (alto - (0 if basso == 1 else basso - 1 if basso == 2 else basso - 2)) / 2
        nomi = [norm(x) for x in INSIEME.split(a)]
        for i, n in enumerate(nomi):
            P[n] += p if i == 0 else p / 2
        if len(nomi) > 1:   # un duo che si chiama "A & B"
            P[norm(a)] += p
    video, scritti = collections.Counter(), collections.defaultdict(set)
    for v in contenuti:
        nomi = INSIEME.split(v["artista"])
        for x in nomi + [v["artista"]]:
            scritti[norm(x)].add(x)
        if v["sezione"] in ("mv", "sanremo") and v["uscita"] >= limite:
            video[norm(nomi[0])] += 1
    return {x: P[n] + min(1, video[n] / 10) for n, s in scritti.items() if n for x in s}


def main():
    oggi = datetime.datetime.now(ROMA).date()
    tenute = leggi("aggiorna/fimi.json") if os.path.exists(os.path.join(REPO, "aggiorna/fimi.json")) else {"data": "", "settimane": {}}
    if tenute["data"] == str(oggi) and "--forza" not in sys.argv:
        return print("Gocce già contate oggi")
    prima, S = tenute["settimane"], {}
    for i, (a, w) in enumerate(settimane(oggi)):
        k = f"{a}-{w:02d}"
        S[k] = prima.get(k, [])
        if i < 4 or k not in prima:   # le ultime possono ancora cambiare
            try:
                S[k] = chiedi(a, w, 1) + chiedi(a, w, 2) or S[k]
                time.sleep(0.2)
            except Exception as e:
                if k not in prima:
                    del S[k]
                print("::warning::FIMI non risponde per la settimana", k, e)
    if len(S) < 45:
        return print("::warning::Mancano troppe settimane FIMI: le gocce restano quelle di prima")
    P = punti([r for s in S.values() for r in s], leggi("contenuti.json"), str(oggi - datetime.timedelta(365)))
    G = {a: 1 + sum(p >= s for s in SOGLIE) for a, p in sorted(P.items())}
    nuovo = json.dumps({a: g for a, g in G.items() if g > 1}, ensure_ascii=False, separators=(",", ":")) + "\n"
    scrivi("aggiorna/fimi.json", json.dumps({"data": str(oggi), "settimane": S}, ensure_ascii=False, separators=(",", ":")).replace('],"20', '],\n"20') + "\n")
    print("Prime:", [(a, round(p, 1), G[a]) for a, p in sorted(P.items(), key=lambda x: -x[1])[:26]])
    if not os.path.exists(os.path.join(REPO, "gocce.json")) or leggi("gocce.json") != json.loads(nuovo):
        scrivi("gocce.json", nuovo)
        alza_versione()
        esito("Gocce sotto le carte aggiornate")
    else:
        esito("Dischi FIMI riletti")


if __name__ == "__main__":
    main()
