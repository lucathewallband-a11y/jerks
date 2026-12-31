# Chi ha prodotto e chi ha girato un pezzo, letto dalla descrizione ufficiale. Conta solo se il ruolo è SCRITTO accanto al nome: mai dedurlo.
import re

PRODOTTO = r"(?:prod(?:otto|otta|uced|uzione(?: musicale| artistica)?|ucers?|uttore)?|music(?:al)? prod(?:ucer|uction)?s?|beat)\b(?! ?(?:esecutiv|executiv|coord|assist|manager|company|design|house|video))"
GIRATO = (r"(?:regia(?: video)?|regist[ai]|dire(?:cted(?:by)?|ction|ttore|tto)|director|dir|video(?:clip)?(?: (?:diretto|girato|realizzato))? (?:by|di|da)|(?:shot|filmed|film|movie) by|girato da|un (?:video|film) di)\b"
          r"(?! ?(?:of|della|artistic|creativ|assist|generale))")
# "Regia e montaggio: X", "Regia / DOP / Color X": più mestieri in fila, tutti suoi.
INSIEME = re.compile(r"^(?:\s*(?:&|,|/|\+|\be\b|\band\b)\s*(?:montaggio|edit\w*|vfx|dop|color\w*|fotografia|riprese|cinematograph\w+|mix\w*|master\w*|rec|registrat\w+|arrangia\w+|scritt\w+|interpretat\w+)\b)+", re.I)
# Nomi con altre grafie nei crediti, e nomi troppo comuni: c'è chi si chiama uguale, un credito da solo non basta.
GRAFIE = {"Juli": ["JVLI"], "Young Miles": ["Miles"], "Depha Beat": ["Depha"], "M. Nasti": ["Mario Nasti"], "MARRAMVSIC": ["MVRRAMVSIC"], "Night Skinny": ["The Night Skinny"]}
COMUNI = {"Bias", "Celo", "Finesse", "Skinny", "Kermit", "Zef", "AVA", "Zazu", "Noya", "Gasta", "Murad", "Fragg", "Succo", "Guaro", "NRY", "Nardi"}


# Un altro mestiere, prima del ruolo (assistente alla regia, art director) o fra il ruolo e il nome: il credito non è suo.
ALTRO = re.compile(r"\b(?:assist\w*|aiuto|ass|asst|1st|2nd|ad|art|creative|creativ\w+|executive|esecutiv\w+|exec|dop|d\.o\.p|photo\w*|fotografi\w+|edit\w*|montaggi\w+|mix\w*|master\w*|color\w*|"
                   r"grad\w+|vfx|grafic\w+|artwork|cover|styl\w+|trucco|make ?up|mua|scenograf\w+|coord\w*|manag\w*|label|etichetta|distribu\w+|operat\w+|camera|gaffer|drone|"
                   r"testo|lyrics?|voc\w+|post|line|casting|runner|backstage|costum\w+|coreograf\w+|location|light\w*|luci|sound|audio|ufficio|press|booking|casa|unit|ai)\b", re.I)


def _nome(n):
    """Il nome comunque sia scritto: Peter Marvu, @petermarvu, PETER_MARVU. Se è una parola sola, dopo non deve esserci un cognome."""
    p = "|".join(r"[\W_]*".join(re.escape(x) for x in re.findall(r"\w+", g)) for g in [n, *GRAFIE.get(n, [])])
    return re.compile(rf"(?<!\w)(?i:{p})(?!\w)" + ("" if " " in n else r"(?! (?!X |E |Regia|Video|Mix|Prod)[A-Z][a-zà-ù]+)"))


def cerca_nomi(testo, nomi, ruolo):
    """-> {nome: la riga dove c'è scritto}. ruolo = PRODOTTO o GIRATO."""
    o, prima = {}, ""
    rx, nomi = re.compile(r"(?<!\w)" + ruolo, re.I), [(n, _nome(n)) for n in sorted(nomi, key=len, reverse=True)]   # "Night Skinny" prima di Skinny
    for riga in testo.replace("_", " ").replace("\xa0", " ").split("\n"):
        riga = riga.strip()
        if not riga:
            continue
        solo = rx.search(prima) and len(re.sub(r"\W", "", rx.sub("", prima))) < 8 and not ALTRO.search(prima)   # "Regia:" da solo, il nome sta sotto
        pezzo = riga
        for n, come in nomi:
            m = come.search(pezzo)
            if not m:
                continue
            capo = pezzo[:m.start()]
            ruoli = list(rx.finditer(capo))
            if ruoli:
                r = ruoli[-1]
                prefisso, mezzo = re.split(r"[|,;/()\[\]•·]", capo[max(0, r.start() - 14):r.start()])[-1], INSIEME.sub("", capo[r.end():])
            else:
                prefisso, mezzo = "", capo
            if (ruoli or solo) and len(mezzo) < 90 and not ALTRO.search(prefisso) and not ALTRO.search(mezzo):
                o.setdefault(n, riga[:120])
                pezzo = capo + "\1" * (m.end() - m.start()) + pezzo[m.end():]
        prima = riga
    return o
