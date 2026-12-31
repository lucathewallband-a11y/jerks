# Argomento e genere delle clip di Curiosity: da qui nascono le file della pagina #curiosity-tutte.
# "arg" = sigle prese dalle parole del titolo e, per alcuni canali, dal programma; la prima conta di più. "gen" = genere dell'artista.
# Una riga corretta a mano si blocca con "fisso": 1. Per rifare le altre: python3 -B aggiorna/argomenti.py
import collections, json, re

ARG = [   # (sigla, parole che bastano, parole che la escludono)
    ("dissing", r"dissing|\bdiss[ao]\b|\bcontro (?!uno)|polemic|hater|litig|critic|attacco|macumb|vendetta|boicott|collana (?!d)|collana$|collana-|negat[oa]\b|danneggiat|fischi|sfogo|\bcaso\b|industry plant|confronto|sopravvalutat|scomod|rivalsa|saltato", r"ariete a confronto|collana di|mode della|generatore"),
    ("amore", r"\bamor[ei]|\bama\b|\bamo\b|\bamat[oa]|innamorat|fidanzat|relazion|\bex\b|\bdonn[ae]\b|ragazz[ae]\b|gelos|monogam|romantic|flirt|sposat|marito|moglie|matrimon|\bamante|bacio|san valentino|appuntamento|rimorchi|friendzone|speed date|bella thorne|gaia clerici|con giulia|de lellis|ceretti|taylor mega|leotta|kylie|valentina|due di picche|ci prova|cena dopo|smash or pass|di coppia|storia con|posizione|red flag|viene lasciato|roberryc", r"amore per (?:il|gli|napoli)|m'ama|ragazze di sanremo|migliore amic|ps5|fotografarsi"),
    ("soldi", r"\bsoldi|\beuro\b|milion|\b100K\b|guadagn|ricchezza|denaro|diamant|collana d'oro|gioiell|budget|yacht|scommess|bella vita|10 milioni|\bfeat\?", r"$^"),
    ("famiglia", r"mamm|\bmadre|\bpadre|\bpap[àa]\b|genitor|nonn[ao]|famigli|fratell|sorell|figli|cugin|serpente|animali\b|priscilla", r"il papa\b|animali sportivi"),
    ("inizi", r"\binizi|\bprimo |prima di bando|\bprim[ae] volt[ae]|gavetta|da piccolo|come (?:è|ha) (?:nat|inizi|decis)|com'è (?:nat|part)|come nasce|da dove (?:arriva|vien)|perché si chiama|\bsogn|scuola|maturit|diploma|laurea|università|provino|call center|gelatai|lavor[oi]\b|pubblicitario|bibliotecario|archivi|origini|com'è stato amici|conservatorio|adolescente|infanzia|svolta|scalata|di farcela|vent'anni|ricordi|calciatore a|carriera|piano bar", r"minecraft|primo appuntamento|primo più secondo|primo e secondo|primo live della|primo incontro|squadra"),
    ("amici", r"\bamic|insieme|complimenti|\bstima\b|incontr[oa]|conosciuto|coinquilino|mentore|cosa (?:dice|pensa) di|sintonia|reunion|\bidolo|\bfan di\b|grazie a[l ]|abbraccio|cuginetti|ritorno dei|messaggi[oa]? d|stravede", r"provino ad|com'è stato amici|concorrenti"),
    ("sanremo", r"sanremo|ariston|festival|finale\b|(?:prima|seconda|terza) sera\b|carlo conti|amadeus|televoto|vincitore|dopo la vittoria|(?:secondo|terzo) posto|eurovision|malm|jalisse|rubato la vittoria|sincerità", r"squadra"),
    ("giochi", r"quiz|obbligo o verit|preferiresti|questo o quello|d'accordo o|indovina|hai mai|prendere o lasciare|\bgioc[ao]\b|\bsfid|domande|minecraft|videogioc|bugie|macchina\?|interrogat|\btest\b|top 5\b|alfabeto|backgammon|fantacalc|barratrash|pok[eé]mon|ps5|alla prova|chi scegli|m'ama non|multiverso|emoji|sai chi|escape room|piccant|smash|uno contro uno", r"autorità"),
    ("backstage", r"backstage|dietro (?:le quinte|il palco)|\bpalco|forum|san siro|maradona$|\btour\b|\bconcert[oi]|arena|coachella|sul set|prime prove|si prepara|sold out|raduno|\bun giorno a|a casa s|casa sua|house tour|in studio|in suite|festa|firmare", r"emily|poteva giocarci|per napoli"),
    ("stile", r"\bstile|\blook|outfit|sfilata|\bmoda\b|vogue|chanel|gucci|borsa|trucco|smalto|tatu[ai]|maglietta|occhiali|red carpet|oggetti|non fa a meno|cappottino|vestiti|foto\b|fotograf|capelli|collana di", r"conservatorio"),
    ("sport", r"calciator|calcio|\bgol\b|giocarci|maradona per|sampdoria|squadra|\btifa|wrestl|roman reigns|motogp|alonso|rugby|coppa davis|messi$|donnarumma|lewandowski|champions|berrettini|allenament|\bsport\b|sportivi|\bring\b|mcgregor|cassano|araújo|adani|totti|\bibra\b|\bboxe|curva rivale|superclassico|autogol", r"ballando|shaolin"),
    ("tv", r"x factor|nuova scena|netflix|serie tv|\bfilm\b|gomorra|sorrentino|\bbelv[ea]\b|ballando|domenica in|cattelan|cucciari|fiorello|pechino|mare fuori|emily|zerocalcare|giudice|talent\b|\btv\b|peter griffin|harry potter|topo gigio|one piece|miss italia|cinema|venezia|senna$|tommy shelby|fagnani|\bmaria\b|concorrent|eliminazione|cuccarini|parodia", r"boicott"),
    ("ridere", r"\brid[eo]\b|risate|assurd|scherz|barzellett|imita|parodia|buff[oa]|amarcord|piccione|steward|tony\b|\w+tony\b|ditony|schimicate|pronto soccorso|\bpeti\b|limoni|chef|impazzit|parodi|carbonara|autogrill|ammanettat|crossover|mutande|autostrada|cachi|bici-anguria|tequila|spaccarsi", r"tony effe|tony boy|taylor|polemic|sintonia"),
]
RE = [(k, re.compile(a, re.I), re.compile(b, re.I)) for k, a, b in ARG]
CON = re.compile(r"\b[Cc]on (?:i |gli )?[A-Z]|\b(?:[Ll]ui|[Ll]ei),? e? ?(?:il |la )?[A-Z]|[Rr]apporto con [A-Z]|^[A-Z]\w+ (?:sul|incontra) ")   # c'è un'altra persona: conta la maiuscola
NONCON = re.compile(r"[Cc]on (?:Le Distanze|Minecraft)|Twitch")
LIVE = re.compile(r"\btwitch\b|\b(?:dal|col|al|il) rosso\b|\blollo\b|minecraft", re.I)
PROGRAMMA = {"X Factor Italia": "tv", "Netflix Italia": "tv", "Prime Video Italia": "tv", "Vogue Italia": "stile", "Rosso Live": "live", "LolloLacustre": "live"}
# chi non ha canzoni in DRP adesso, o ne ha solo come ospite in un genere non suo
GENERE = {"Diodato": "Cantautori", "Colapesce": "Cantautori", "Olly e Juli": "Pop", "Viscardi": "Pop", "Alessandra Amoroso": "Pop", "Benji & Fede": "Pop", "Benji e Fede": "Pop", "Drillionaire": "Rap", "bnkr44": "Indie",
          "Boro Boro": "Rap", "Boro": "Rap", "La Rappresentante di Lista": "Indie", "Izi": "Rap", "Gazzelle": "Indie", "Icy Subzero": "Rap", "Side Baby": "Rap", "Wayne Santana": "Rap", "Medy": "Rap", "Vale Pain": "Rap",
          "Villabanks": "Rap", "Vegas Jones": "Rap", "Finesse": "Rap", "Melons": "Rap", "Le One": "Rap", "Lil Cr": "Rap", "Nabi": "Rap", "Sacky": "Rap", "Fasma": "Rap", "Coma_Cose": "Indie", "Il Tre": "Rap"}


def argomenti(x):
    t = x["titolo"]
    o = [k for k, si, no in RE if si.search(t) and not no.search(t)]
    if "amici" not in o and "amore" not in o and CON.search(t) and not NONCON.search(t):
        o.append("amici")
    p = "live" if LIVE.search(t) else PROGRAMMA.get(x["canale"])
    if p == "live":
        o.insert(0, p)
    elif p and p not in o:
        o.append(p)
    if x["artista"] == "TonyPitony" and "ridere" not in o:
        o.append("ridere")
    return o[:4] or ["libera"]   # libera = si racconta, senza un tema preciso


def generi(D, canali):
    """-> funzione artista -> genere: il più frequente fra le sue canzoni, poi il registro dei canali."""
    n = collections.defaultdict(collections.Counter)
    for x in D:
        for a in re.split(r", | & | feat\. ", x["artista"]):
            if x.get("genere"):
                n[a.lower()][x["genere"]] += 1
    reg = {c["nome"].lower(): c.get("genere") for c in canali}
    return lambda a: GENERE.get(a) or (n[a.lower()].most_common(1)[0][0] if a.lower() in n else reg.get(a.lower()))


def segna(C):
    from comune import leggi
    g = generi(leggi("contenuti.json"), leggi("aggiorna/canali.json"))
    for x in C:
        if not x.get("fisso"):
            x["arg"] = argomenti(x)
            if g(x["artista"]):
                x["gen"] = g(x["artista"])
    return C


def scrivi_clip(C):
    from comune import scrivi
    scrivi("curiosity.json", "[\n" + ",\n".join(json.dumps(x, ensure_ascii=False) for x in C) + "\n]\n")


if __name__ == "__main__":
    from comune import leggi
    scrivi_clip(segna(leggi("curiosity.json")))
