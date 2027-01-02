# Il backoffice di DRP (backoffice/): esegue i comandi che Luca dà dal telefono e scrive com'è andata.
# La lancia GitHub, primo passo di .github/workflows/aggiorna.yml, così chi viene seguito entra nello stesso giro. Prova senza scrivere: --prova
# I comandi stanno in Firestore, raccolta "comandi", una riga a comando, id = l'ora in millesimi. Li scrive solo l'account di DRP (firestore.rules) e li
# legge chiunque, come "accettati": qui non servono chiavi. Dentro non c'è mai niente di chi usa DRP.
#   togli      v video                     via da contenuti.json, e in salta.json così non rientra
#   correggi   v video, a artista, b titolo, g genere
#   segui      a artista, g genere, v canale UC..., @nome, oppure un suo video: il canale si trova da lì
#   escludi    a artista                   nell'elenco MAI di app.js
#   scarta     v video                     un dubbio dei talenti: no, e non torna più
#   banner     a nome, l link, i immagine, p posto, d dal, e al     si aggiunge a banner.json
#   sbanner    a nome, l link              si toglie
#   annulla    r id del comando da disfare
# ufficio.json = [{id, c, testo, quando, ok, prima, annullato}]: prima = quello che serve per tornare indietro. Lo legge la pagina del backoffice.
import contextlib, datetime, io, json, re, sys

from amano import escludi, segui, togli
from comune import CODICE, ROMA, alza_versione, esclusi, esito, leggi, norm, scrivi, scrivi_contenuti, testo
import ufficiale

COMANDI = "https://firestore.googleapis.com/v1/projects/jerks-app/databases/(default)/documents/comandi?pageSize=100&orderBy=t%20desc"
GENERI = {"Pop", "Rap", "Indie", "Rock", "Pop-Punk", "Cantautori", "Dance", "Indietano"}
SCADE, TIENE = 14, 90   # giorni: un comando più vecchio non parte più; di quelli fatti si ricorda per più tempo, così nessuno parte due volte
VIDEO, CANALE = r"[\w-]{11}", r"UC[\w-]{22}"
GIORNO = r"20\d\d-(?:0[1-9]|1[0-2])-(?:0[1-9]|[12]\d|3[01])"


class No(Exception):
    """Il motivo per cui un comando non si può fare: lo legge Luca."""


def intero(rx, s):
    return bool(re.fullmatch(rx, s or "", re.A))


def comandi():
    """I comandi scritti dal backoffice, dal più vecchio. None se le regole di Firestore non ci sono ancora."""
    try:
        r = ufficiale.chiedi(COMANDI)
    except ufficiale.SenzaDati as e:
        if " 403" in str(e):
            return None
        raise
    o = []
    for x in r.get("documents", []):
        f = {k: re.sub(r"\s+", " ", v["stringValue"]).strip() for k, v in x.get("fields", {}).items() if "stringValue" in v}
        o.append({**f, "id": x["name"].rsplit("/", 1)[1], "t": x["fields"]["t"]["timestampValue"]})
    return sorted(o, key=lambda c: c["id"])


def salta(metti=(), via=()):
    L = [x for x in leggi("aggiorna/salta.json") if x not in via]
    scrivi("aggiorna/salta.json", json.dumps(L + [x for x in metti if x not in L], indent=0) + "\n")


def il_video(v):
    x = next((x for x in leggi("contenuti.json") if x["link"][-11:] == v), None)
    if not x:
        raise No("questo video non è su DRP")
    return x


def trova_canale(v):
    """-> (UC..., nome del canale). Chi sta al telefono ha in mano un link qualsiasi: il canale, il suo @nome, o un suo video."""
    if not ufficiale.attivo():
        raise ufficiale.SenzaDati("senza l'accesso ufficiale il canale non si trova")
    if intero(VIDEO, v):
        n = ufficiale.video([v]).get(v)
        if not n:
            raise No("il video non si trova")
        return n["canale"], n["nome"]
    chi = {"id": v} if intero(CANALE, v) else {"forHandle": v} if v.startswith("@") else None
    L = ufficiale.api("channels", part="snippet", **chi).get("items", []) if chi else []
    if not L:
        raise No("il canale non si trova")
    return L[0]["id"], L[0]["snippet"]["title"]


# Ogni comando torna (testo per Luca, prima). Controlla tutto e solo dopo scrive, così uno sbaglio non lascia le cose a metà.
def fa_togli(c):
    x = il_video(c.get("v"))
    togli("https://youtu.be/" + c["v"])
    return f"Tolto: {x['artista']} - {x['titolo']}", x


def fa_correggi(c):
    x, a, b, g = il_video(c.get("v")), c.get("a", ""), c.get("b", ""), c.get("g")
    if len(a) < 2 or not b or g not in GENERI:
        raise No("servono artista, titolo e genere")
    if esclusi()(f"{a}, {b}"):
        raise No("questo artista è tra gli esclusi")
    cambia(x["link"], a, b, g)
    return f"Corretto: {a} - {b}", {k: x.get(k, "") for k in ("link", "artista", "titolo", "genere")}


def cambia(link, a, b, g):
    D = leggi("contenuti.json")
    for x in D:
        if x["link"] == link:
            x.update(artista=a, titolo=b, genere=g)
    scrivi_contenuti(D)


def fa_segui(c):
    a = c.get("a", "")
    if len(a) < 2 or c.get("g") not in GENERI:
        raise No("servono il nome e il genere")
    canale, nome = trova_canale(c.get("v", ""))
    if canale in leggi("aggiorna/etichette.json"):
        raise No(f"{nome} è il canale di un'etichetta, non dell'artista")
    segui(a, "youtube.com/channel/" + canale, c["g"])
    return f"DRP segue {a} (canale {nome})", {"canale": canale}


def fa_escludi(c):
    escludi(c.get("a", ""))
    return f"Escluso: {c['a']}", {"nome": norm(c["a"])}


def fa_scarta(c):
    if not intero(VIDEO, c.get("v")):
        raise No("manca il video")
    salta([c["v"]])
    S = leggi("aggiorna/talenti.json")
    d = next((x for x in S["dubbi"] if x["link"][-11:] == c["v"]), None)
    if d:
        S["dubbi"].remove(d)
        scrivi("aggiorna/talenti.json", json.dumps(S, ensure_ascii=False, indent=1) + "\n")
    return "Scartato: " + (d["titolo"] if d else c["v"]), {"v": c["v"], "dubbio": d}


def banner(B):
    scrivi("banner.json", "[" + ",\n".join(json.dumps(b, ensure_ascii=False) for b in B) + "]\n")


def fa_banner(c):
    b = {"nome": c.get("a", ""), "link": c.get("l", ""), "img": c.get("i", ""), "posto": c.get("p", ""), "dal": c.get("d", ""), "al": c.get("e", "")}
    if not b["nome"] or not intero(r"https://[^\s\"<>]+", b["link"]) or b["img"] and not intero(r"https://[^\s\"<>]+", b["img"]):
        raise No("servono il nome e un link che inizia con https")
    if not intero(r"top|home|s-[a-z]{2,12}", b["posto"]) or any(b[k] and not intero(GIORNO, b[k]) for k in ("dal", "al")) or b["dal"] and b["al"] and b["al"] < b["dal"]:
        raise No("il posto o le date non vanno")
    b = {k: v for k, v in b.items() if v}
    banner(leggi("banner.json") + [b])
    return f"Banner messo: {b['nome']}", {"metti": None, "via": b}


def fa_sbanner(c):
    b = next((b for b in leggi("banner.json") if b.get("nome") == c.get("a") and b.get("link") == c.get("l")), None)
    if not b:
        raise No("questo banner non c'è più")
    banner([x for x in leggi("banner.json") if x != b])
    return f"Banner tolto: {b['nome']}", {"metti": b, "via": None}


def disfa(r):
    """Riporta com'era prima del comando r."""
    c, p = r["c"], r["prima"]
    if c == "togli":
        D, v = leggi("contenuti.json"), p["link"][-11:]
        salta(via=[v])
        if all(x["link"] != p["link"] for x in D):
            scrivi_contenuti(D + [p])
    elif c == "correggi":
        il_video(p["link"][-11:])
        cambia(p["link"], p["artista"], p["titolo"], p["genere"])
    elif c == "segui":   # la musica già entrata resta: si toglie un video alla volta
        L = leggi("aggiorna/canali.json")
        for a in L:
            a["canali"] = [x for x in a["canali"] if x != p["canale"]]
        scrivi("aggiorna/canali.json", "[\n" + ",\n".join(json.dumps(a, ensure_ascii=False) for a in L if a["canali"]) + "\n]\n")
    elif c == "escludi":
        scrivi(CODICE, re.sub(r'(const MAI\s*=\s*new Set\(\s*")([^"]+)"', lambda m: m[1] + "|".join(n for n in m[2].split("|") if n != p["nome"]) + '"', testo(CODICE), count=1))
    elif c == "scarta":
        salta(via=[p["v"]])
        if p["dubbio"]:
            S = leggi("aggiorna/talenti.json")
            S["dubbi"].append(p["dubbio"])
            scrivi("aggiorna/talenti.json", json.dumps(S, ensure_ascii=False, indent=1) + "\n")
    else:
        banner([x for x in leggi("banner.json") if x != p["via"]] + ([p["metti"]] if p["metti"] else []))


FA = {"togli": fa_togli, "correggi": fa_correggi, "segui": fa_segui, "escludi": fa_escludi, "scarta": fa_scarta, "banner": fa_banner, "sbanner": fa_sbanner}
ZITTI = {"segui", "scarta"}   # questi non cambiano niente nell'app: la versione non sale


def esegui(nuovi, fatti, adesso):
    """Fa i comandi nuovi e li aggiunge a fatti. -> (righe per il commit, se è cambiata l'app)"""
    righe, app = [], False
    for c in nuovi:
        r = {"id": c["id"], "c": c.get("c", ""), "testo": " - ".join(c[k] for k in "abv" if c.get(k)), "quando": adesso.isoformat(timespec="minutes"), "ok": True}
        try:
            if r["c"] == "annulla":
                suo = next((x for x in fatti if x["id"] == c.get("r")), None)
                if not suo or not suo["ok"] or not suo.get("prima") or suo.get("annullato"):
                    raise No("non c'è niente da annullare")
                disfa(suo)
                suo["annullato"] = True
                r["testo"], cosa = "Annullato: " + suo["testo"], suo["c"]
            elif r["c"] in FA:
                with contextlib.redirect_stdout(io.StringIO()):
                    r["testo"], r["prima"] = FA[r["c"]](c)
                cosa = r["c"]
            else:
                raise No("comando sconosciuto")
            app |= cosa not in ZITTI
        except (No, SystemExit) as e:   # amano.py si ferma così
            r["ok"], r["perche"] = False, str(e).replace("::error::", "")
        fatti.append(r)
        righe.append(r["testo"] if r["ok"] else f"Non fatto: {r['testo']} ({r['perche']})")
    return righe, app


def main():
    adesso = datetime.datetime.now(ROMA)
    fatti, limite = leggi("aggiorna/ufficio.json"), (adesso - datetime.timedelta(days=SCADE)).astimezone(datetime.timezone.utc).isoformat()
    try:
        L = comandi()
        if L is None:
            return print("Il backoffice non è ancora acceso: mancano le regole di Firestore")
        gia = {r["id"] for r in fatti}
        nuovi = [c for c in L if c["id"] not in gia and c["t"] > limite]
        if not nuovi:
            return print("Nessun comando")
        if "--prova" in sys.argv:
            return print("PROVA:", *nuovi, sep="\n")
        righe, app = [], False
        for c in nuovi:   # uno alla volta: se YouTube inciampa a metà, quelli già fatti restano fatti
            try:
                q, a = esegui([c], fatti, adesso)
                righe, app = righe + q, app or a
            except ufficiale.SenzaDati as e:
                print("::warning::Un comando resta in fila, ci riprova il prossimo lancio:", e)
    except ufficiale.SenzaDati as e:
        return print("::warning::Comandi non letti, ci riprova il prossimo lancio:", e)
    if not righe:
        return
    vecchio = (adesso - datetime.timedelta(days=TIENE)).isoformat()
    scrivi("aggiorna/ufficio.json", "[\n" + ",\n".join(json.dumps(r, ensure_ascii=False) for r in fatti if r["quando"] > vecchio) + "\n]\n")
    esito("Backoffice: " + "; ".join(righe)[:150] + (f" (v{alza_versione()})" if app else ""))


if __name__ == "__main__":
    main()
