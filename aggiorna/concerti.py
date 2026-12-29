# aggiorna/concerti.txt -> concerti.json. Lo lancia GitHub (.github/workflows/aggiorna.yml) a ogni giro e ogni volta che concerti.txt cambia.
# Per aggiungere o correggere una data basta modificare concerti.txt, anche dal sito di GitHub: il formato è scritto in cima al file.
# Se una riga è sbagliata non cambia niente e il giro diventa rosso con il motivo. Le date passate spariscono da sole.
import collections, datetime, json, re, sys

from comune import ROMA, alza_versione, esclusi, esito, leggi, scrivi, testo

CAPODANNO = "https://www.allmusicitalia.it/news/concerti-di-capodanno-2027-piazze-tv-biglietti.html"
SIGLE = {"A": "https://www.allmusicitalia.it/tour/{}.html", "T": "https://www.ticketone.it/event/{}/", "V": "https://www.vivaticket.com/it/ticket/{}"}
# Paese -> città grande sotto cui si sfoglia; il paese vero si legge sempre sulla riga
VICINO = {paese: citta for citta, paesi in {
    "Milano": ["Assago", "Rho", "Segrate", "Legnano"], "Bologna": ["Casalecchio di Reno"], "Torino": ["Venaria Reale", "Collegno"],
    "Napoli": ["Pozzuoli"], "Venezia": ["Mestre", "Jesolo"], "Verona": ["Villafranca di Verona"], "Bari": ["Molfetta", "Terlizzi", "Altamura"],
    "Estero": ["Lugano", "Berlino", "Lipsia", "Bruxelles", "Mendrisio", "Essen", "Francoforte", "Ludwigsburg", "Zurigo", "Londra", "Amburgo",
               "Monaco di Baviera", "Wiesbaden", "Vienna", "Colonia", "Madrid", "Santiago de Compostela", "Bilbao", "Saragozza", "Barcellona",
               "Villava", "Lussemburgo", "Norimberga"]}.items() for paese in paesi}


def link(s):
    if s == "C":
        return CAPODANNO
    if s[:2] in ("A:", "T:", "V:"):
        return SIGLE[s[0]].format(s[2:])
    if s and not re.fullmatch(r"https://[^\s?]+", s):
        raise ValueError("link non valido: " + s)
    return s


def giorni(s):
    """"2027-07-06", oppure "*2027-07-06 07-08" per più giorni nello stesso posto."""
    if s[0] != "*":
        return [s]
    primo, *altri = s[1:].split()
    return [primo] + [primo[:5] + x for x in altri]


def generi():
    """{nome minuscolo: quanti video ha per genere}"""
    o = collections.defaultdict(collections.Counter)
    for v in leggi("contenuti.json"):
        for n in re.split(r", | & ", v["artista"]):
            o[n.lower()][v.get("genere", "")] += 1
    return o


def componi(righe, oggi):
    vietato, di, artisti, suo = esclusi(), generi(), [], None
    for n, r in enumerate(righe, 1):
        r = r.strip()
        if not r or r[0] == "#":
            continue
        try:
            if r[0] == "@":
                nome, info = (x.strip() for x in r[1:].split("|"))
                if vietato(nome):
                    raise ValueError("artista escluso: " + nome)
                g = [k for k, _ in sum((di[x.lower()] for x in nome.split(" & ")), collections.Counter()).most_common() if k]
                suo = {"artista": nome, "genere": g[0] if g else "", "info": link(info), "date": []}
                artisti.append(suo)
                if not g:
                    print("SALTATO, non ha più video su DRP:", nome)
                continue
            quando, citta, locale, esaurito, biglietti = (x.strip() for x in r.split("|"))
            for g in giorni(quando):
                datetime.date.fromisoformat(g)
                d = {"g": g, "c": citta, "l": locale}
                if citta in VICINO:
                    d["z"] = VICINO[citta]
                if esaurito:
                    d["x"] = 1
                elif biglietti:
                    d["b"] = link(biglietti)
                if any((x["g"], x["c"]) == (g, citta) for x in suo["date"]):
                    raise ValueError(f"data doppia per {suo['artista']}: {g} {citta}")
                suo["date"].append(d)
        except (ValueError, TypeError) as e:
            sys.exit(f"::error file=aggiorna/concerti.txt,line={n}::Riga {n}: {e}")
    for a in artisti:
        a["date"] = sorted((d for d in a["date"] if d["g"] >= oggi), key=lambda d: d["g"])
    return sorted((a for a in artisti if a["genere"] and a["date"]), key=lambda a: a["date"][0]["g"])


def main():
    L = componi(testo("aggiorna/concerti.txt").splitlines(), datetime.datetime.now(ROMA).date().isoformat())
    nuovo = "[\n" + ",\n".join(json.dumps(a, ensure_ascii=False) for a in L) + "\n]\n"
    print(len(L), "artisti,", sum(len(a["date"]) for a in L), "date")
    if nuovo != testo("concerti.json"):
        scrivi("concerti.json", nuovo)
        esito(f"Concerti aggiornati (v{alza_versione()})")


if __name__ == "__main__":
    main()
