# Avvisi personali: due volte al giorno dice a chi li ha accesi cosa c'è di nuovo. Al massimo un avviso per giro, tutto insieme.
# Lo lancia GitHub (.github/workflows/avvisi.yml). A mano: python3 aggiorna/avvisi.py [--prova = un avviso di prova al solo account di DRP]
#   --segui = giro veloce, il più spesso possibile: "vuole seguirti", "ti ha accettato" e le risposte ai commenti, a chi ha acceso gli avvisi sugli amici (a)
#   --nomi = solo nickname unici: prenota in "nomi" quelli che ci sono già e conta i doppioni. Non manda niente, si può rifare quando si vuole
#   u = uscito un pezzo di un suo artista preferito, c = data nuova di un suo artista nella sua città, a = un amico che segue ha droppato
# Nessuna chiave nel repo: GitHub si fa riconoscere da Google (Workload Identity Federation) e la chiave degli avvisi,
# creata da sola al primo giro, sta in Firestore in "stato/avvisi", che dall'app non si può leggere.
# Il registro su GitHub è pubblico: qui si stampano SOLO numeri, mai nomi, codici utente o indirizzi.
import base64, datetime, hashlib, http.client, json, os, re, struct, sys, time, unicodedata, urllib.error, urllib.parse, urllib.request
from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import ec, utils
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.kdf.hkdf import HKDF

from comune import ROMA, attacca, esclusi, leggi, norm

PROGETTO = os.environ.get("AVVISI_PROGETTO", "jerks-app")
EMULATORE = os.environ.get("FIRESTORE_EMULATOR_HOST", "")
BASE = (f"http://{EMULATORE}" if EMULATORE else "https://firestore.googleapis.com") + f"/v1/projects/{PROGETTO}/databases/(default)/documents"
RADICE = f"projects/{PROGETTO}/databases/(default)/documents"
CONTATTO = "mailto:drp.italia.app@gmail.com"
CAPO = "sOysWpSYUITi2WzErwbY1SjX8lC3"
# Solo i veri servizi di avvisi dei browser: l'indirizzo lo scrive il telefono dell'utente, qui non ci si fida.
SERVIZI = re.compile(r"^https://(fcm\.googleapis\.com|jmt\d+\.google\.com|[\w.-]+\.push\.apple\.com|updates\.push\.services\.mozilla\.com|[\w.-]+\.notify\.windows\.com)/[^\s]+$")
DALLE, ALLE = 9, 21
RITARDO = 0 if EMULATORE else 120   # le richieste freschissime si lasciano al servizio immediato
ATTESE = 2000   # richieste ancora senza risposta tenute d'occhio
SEGUITI = 100
LETTURE = 20000   # il piano gratuito ne dà 50.000 al giorno a tutta l'app


b64 = lambda b: base64.urlsafe_b64encode(b).rstrip(b"=").decode()
deb64 = lambda s: base64.urlsafe_b64decode(s + "=" * (-len(s) % 4))


# ---------- Google ----------
def chiedi(u, corpo=None, metodo=None, testata=None, prove=3):
    """Se Google o la rete inciampano si riprova: chiedere o scrivere due volte la stessa cosa non cambia niente."""
    r = urllib.request.Request(u, data=None if corpo is None else json.dumps(corpo).encode(), method=metodo,
                               headers={"Content-Type": "application/json", **(testata or {})})
    for k in range(1, prove + 1):
        try:
            with urllib.request.urlopen(r, timeout=30) as x:
                return json.loads(x.read() or b"{}")
        except urllib.error.HTTPError as e:
            if e.code < 500 or k == prove:
                raise
        except (OSError, http.client.HTTPException) as e:
            if k == prove:
                raise OSError(type(e).__name__) from None
        time.sleep(4 * k)


def entra():
    """Il gettone di GitHub si scambia con uno di Google che dura poco: niente chiavi da custodire."""
    if EMULATORE:
        return "owner"
    chi = os.environ["AVVISI_FORNITORE"]
    u = os.environ["ACTIONS_ID_TOKEN_REQUEST_URL"] + "&audience=" + urllib.parse.quote("https://iam.googleapis.com/" + chi, safe="")
    g = chiedi(u, testata={"Authorization": "Bearer " + os.environ["ACTIONS_ID_TOKEN_REQUEST_TOKEN"]})["value"]
    return chiedi("https://sts.googleapis.com/v1/token", dict(
        audience="//iam.googleapis.com/" + chi, grantType="urn:ietf:params:oauth:grant-type:token-exchange",
        requestedTokenType="urn:ietf:params:oauth:token-type:access_token", scope="https://www.googleapis.com/auth/datastore",
        subjectTokenType="urn:ietf:params:oauth:token-type:jwt", subjectToken=g))["access_token"]


def subito(**corpo):
    """Parla col servizio degli avvisi immediati (subito/subito.js). None se non c'è o non risponde: si va avanti da soli."""
    casa = os.environ.get("AVVISI_SUBITO", "")
    if not casa:
        return None
    try:
        g = os.environ.get("AVVISI_GETTONE") or chiedi(os.environ["ACTIONS_ID_TOKEN_REQUEST_URL"] + "&audience=drp-subito", testata={
            "Authorization": "Bearer " + os.environ["ACTIONS_ID_TOKEN_REQUEST_TOKEN"]})["value"]
        return chiedi(casa + "/bot", corpo, testata={"Authorization": "Bearer " + g, "User-Agent": "drp-avvisi"}, prove=1)
    except (OSError, ValueError) as e:
        print("::warning::Il servizio immediato non risponde:", getattr(e, "code", type(e).__name__))


def da(v):
    k, x = next(iter(v.items()))
    if k == "mapValue":
        return {a: da(b) for a, b in x.get("fields", {}).items()}
    if k == "arrayValue":
        return [da(b) for b in x.get("values", [])]
    return int(x) if k == "integerValue" else None if k == "nullValue" else x


def a(x):
    if isinstance(x, bool):
        return {"booleanValue": x}
    if isinstance(x, int):
        return {"integerValue": str(x)}
    if isinstance(x, dict):
        return {"mapValue": {"fields": {k: a(v) for k, v in x.items()}}}
    if isinstance(x, list):
        return {"arrayValue": {"values": [a(v) for v in x]}}
    return {"stringValue": x}


class Dati:
    def __init__(self):
        self.t, self.letture = {"Authorization": "Bearer " + entra()}, 0

    def molti(self, vie, campi):
        """{via: dati, oppure None se non esiste}"""
        o, vie = {}, list(dict.fromkeys(vie))
        for k in range(0, len(vie), 100):
            for r in chiedi(BASE + ":batchGet", {"documents": [f"{RADICE}/{v}" for v in vie[k:k + 100]], "mask": {"fieldPaths": campi}}, testata=self.t):
                self.letture += 1
                if "found" in r:
                    o[r["found"]["name"][len(RADICE) + 1:]] = da({"mapValue": r["found"]})
                elif "missing" in r:
                    o[r["missing"][len(RADICE) + 1:]] = None
        return o

    def uno(self, via):
        try:
            self.letture += 1
            return da({"mapValue": chiedi(f"{BASE}/{via}", testata=self.t)})
        except urllib.error.HTTPError as e:
            if e.code == 404:
                return None
            raise

    def tutti(self, raccolta):
        pagina = ""
        while True:
            r = chiedi(f"{BASE}/{raccolta}?pageSize=300" + (f"&pageToken={urllib.parse.quote(pagina)}" if pagina else ""), testata=self.t)
            for d in r.get("documents", []):
                self.letture += 1
                yield d["name"].rsplit("/", 1)[1], da({"mapValue": d})
            pagina = r.get("nextPageToken")
            if not pagina:
                return

    def seguiti(self, uid):
        """Il legame vale nei due sensi: basta una riga accettata, o due richieste incrociate (come soAmico in account.js)."""
        righe = {}
        for mio, altro in ("f", "o"), ("o", "f"):
            r = chiedi(BASE + ":runQuery", {"structuredQuery": {"from": [{"collectionId": "follow"}], "limit": SEGUITI, "where": {
                "fieldFilter": {"field": {"fieldPath": mio}, "op": "EQUAL", "value": a(uid)}}}}, testata=self.t)
            L = [da({"mapValue": x["document"]}) for x in r if "document" in x]
            self.letture += max(1, len(L))
            for x in L:
                righe.setdefault(x[altro], []).append(x["s"])
        return [u for u, s in righe.items() if 1 in s or len(s) == 2]

    def richieste(self, dopo=None):
        """[(id, chi segue, chi è seguito, stato, quando)]: le nuove dopo quel momento, oppure tutte quelle in attesa."""
        filtro = lambda c, op, v: {"fieldFilter": {"field": {"fieldPath": c}, "op": op, "value": v}}
        prima = (datetime.datetime.now(datetime.timezone.utc) - datetime.timedelta(seconds=RITARDO)).strftime("%Y-%m-%dT%H:%M:%SZ")
        f = filtro("s", "EQUAL", a(0)) if not dopo else filtro("t", "GREATER_THAN", {"timestampValue": dopo}) if not RITARDO else {"compositeFilter": {"op": "AND", "filters": [
            filtro("t", "GREATER_THAN", {"timestampValue": dopo}), filtro("t", "LESS_THAN", {"timestampValue": prima})]}}
        q = {"from": [{"collectionId": "follow"}], "where": f, "limit": ATTESE}
        if dopo:
            q["orderBy"] = [{"field": {"fieldPath": "t"}}]
        r = chiedi(BASE + ":runQuery", {"structuredQuery": q}, testata=self.t)
        L = [(x["document"]["name"].rsplit("/", 1)[1], da({"mapValue": x["document"]})) for x in r if "document" in x]
        self.letture += max(1, len(L))
        return [(i, x["f"], x["o"], x["s"], x["t"]) for i, x in L]

    def risposte(self, dopo):
        """[(id, chi scrive, a chi o None, testo, a quale commento o None, sotto a cosa)] dei commenti nuovi che riguardano qualcuno, più il momento dell'ultimo letto. Le risposte freschissime si lasciano al servizio immediato."""
        prima = (datetime.datetime.now(datetime.timezone.utc) - datetime.timedelta(seconds=RITARDO)).strftime("%Y-%m-%dT%H:%M:%SZ")
        filtro = lambda op, v: {"fieldFilter": {"field": {"fieldPath": "t"}, "op": op, "value": {"timestampValue": v}}}
        r = chiedi(BASE + ":runQuery", {"structuredQuery": {
            "from": [{"collectionId": "commenti"}], "orderBy": [{"field": {"fieldPath": "t"}}], "limit": ATTESE,
            "where": {"compositeFilter": {"op": "AND", "filters": [filtro("GREATER_THAN", dopo), filtro("LESS_THAN_OR_EQUAL", prima)]}}}}, testata=self.t)
        L = [(x["document"]["name"].rsplit("/", 1)[1], da({"mapValue": x["document"]})) for x in r if "document" in x]
        self.letture += max(1, len(L))
        return [(i, x["u"], x.get("a"), x["x"], x.get("r"), x["k"]) for i, x in L if x.get("r") or x.get("a")], L[-1][1]["t"] if L else dopo

    def sopra(self, nuove):
        """{id: chi ha scritto più su nella stessa conversazione}, senza chi risponde, chi è già avvisato come diretto e chi l'ha bloccato. Al massimo 8 gradini e 5 persone, come subito.js."""
        noti, passo = {}, {x[0]: x[4] for x in nuove if x[4]}
        catena = {x[0]: [] for x in nuove}
        for _ in range(8):
            noti.update(self.molti(["commenti/" + r for r in passo.values() if "commenti/" + r not in noti], ["u", "r"]))
            dopo = {}
            for i, r in passo.items():
                p = noti.get("commenti/" + r)
                if p:
                    catena[i].append(p["u"])
                    if p.get("r"):
                        dopo[i] = p["r"]
            passo = dopo
            if not passo:
                break
        o = {i: [z for z in dict.fromkeys(catena[i]) if z not in (u, a)][:5] for i, u, a, *_ in nuove}
        blocchi = self.molti([f"blocchi/{z}_{u}" for i, u, *_ in nuove for z in o[i]], ["b"])
        return {i: [z for z in o[i] if not blocchi.get(f"blocchi/{z}_{u}")] for i, u, *_ in nuove}

    def in_attesa(self):
        """Quante richieste aspettano risposta. Contarle costa una lettura ogni mille."""
        r = chiedi(BASE + ":runAggregationQuery", {"structuredAggregationQuery": {"aggregations": [{"alias": "n", "count": {}}], "structuredQuery": {
            "from": [{"collectionId": "follow"}], "where": {"fieldFilter": {"field": {"fieldPath": "s"}, "op": "EQUAL", "value": a(0)}}}}}, testata=self.t)
        n = int(r[0]["result"]["aggregateFields"]["n"]["integerValue"])
        self.letture += 1 + n // 1000
        return n

    def scrivi(self, via, d):
        chiedi(f"{BASE}/{via}", {"fields": a(d)["mapValue"]["fields"]}, "PATCH", self.t)

    def togli(self, via):
        chiedi(f"{BASE}/{via}", None, "DELETE", self.t)

    def spegni(self, uid, telefono):
        """Toglie un solo telefono, senza toccare quello che l'utente ha cambiato intanto."""
        campo = urllib.parse.quote(f"d.`{telefono}`", safe="")
        chiedi(f"{BASE}/avvisi/{uid}?updateMask.fieldPaths={campo}&currentDocument.exists=true", {"fields": {"d": {"mapValue": {}}}}, "PATCH", self.t)


# ---------- Avvisi web (RFC 8291 per cifrare, RFC 8292 per firmare) ----------
def punto(k):
    return k.public_bytes(serialization.Encoding.X962, serialization.PublicFormat.UncompressedPoint)


def cifra(corpo, p256dh, auth, mia=None, sale=None):
    mia, sale = mia or ec.generate_private_key(ec.SECP256R1()), sale or os.urandom(16)
    sua = ec.EllipticCurvePublicKey.from_encoded_point(ec.SECP256R1(), p256dh)
    deriva = lambda s, segreto, info, n: HKDF(hashes.SHA256(), n, s, info).derive(segreto)
    io = punto(mia.public_key())
    ikm = deriva(auth, mia.exchange(ec.ECDH(), sua), b"WebPush: info\0" + p256dh + io, 32)
    chiave, nonce = deriva(sale, ikm, b"Content-Encoding: aes128gcm\0", 16), deriva(sale, ikm, b"Content-Encoding: nonce\0", 12)
    return sale + struct.pack("!IB", 4096, len(io)) + io + AESGCM(chiave).encrypt(nonce, corpo + b"\2", None)


def firma(privata, origine, adesso):
    t = b64(b'{"typ":"JWT","alg":"ES256"}') + "." + b64(json.dumps({"aud": origine, "exp": int(adesso) + 6 * 3600, "sub": CONTATTO}).encode())
    r, s = utils.decode_dss_signature(privata.sign(t.encode(), ec.ECDSA(hashes.SHA256())))
    return t + "." + b64(r.to_bytes(32, "big") + s.to_bytes(32, "big"))


class SenzaGiri(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *x):
        return None


apri = urllib.request.build_opener(SenzaGiri).open


class Postino:
    def __init__(self, privata, ttl):
        self.k = serialization.load_der_private_key(deb64(privata), None)
        self.pub, self.ttl, self.gettoni, self.guai = b64(punto(self.k.public_key())), ttl, {}, []

    def manda(self, d, messaggio):
        """'ok', 'via' se quel telefono non c'è più, 'ko' se si può riprovare."""
        try:
            if not SERVIZI.match(d["e"]):   # sconosciuto: non si manda, ma il telefono resta e il nome del servizio va nel registro
                self.guai.append("sconosciuto " + str(urllib.parse.urlsplit(d["e"]).hostname))
                return "ko"
            corpo = cifra(json.dumps(messaggio, ensure_ascii=False).encode(), deb64(d["p"]), deb64(d["a"]))
        except (KeyError, TypeError, ValueError):
            return "via"
        o = "https://" + urllib.parse.urlsplit(d["e"]).netloc
        t = self.gettoni.setdefault(o, firma(self.k, o, time.time()))
        r = urllib.request.Request(d["e"], data=corpo, method="POST", headers={
            "TTL": str(self.ttl), "Urgency": "normal", "Content-Encoding": "aes128gcm", "Content-Type": "application/octet-stream",
            "Authorization": f"vapid t={t}, k={self.pub}"})
        try:
            with apri(r, timeout=20):
                return "ok"
        except urllib.error.HTTPError as e:
            self.guai.append(f"{e.code} {urllib.parse.urlsplit(o).hostname}")
            return "via" if e.code in (404, 410) else "ko"
        except OSError:
            return "ko"


# ---------- Cosa c'è di nuovo ----------
def persone(x):
    """(chi firma il brano, tutti compresi gli ospiti), coi nomi ridotti all'osso per confrontarli."""
    dividi = lambda s: {attacca(n) for n in re.split(r"\s*(?:,|&|\+)\s*", s)} | {attacca(s)}
    m = re.search(r", feat\. (.+)$", x["titolo"])
    primi = dividi(x["artista"])
    return primi, primi | (dividi(m[1]) if m else set())


def elenco(nomi, n=3):
    nomi = list(dict.fromkeys(nomi))
    if len(nomi) > n:
        return ", ".join(nomi[:n]) + " e altri"
    return " e ".join([", ".join(nomi[:-1]), nomi[-1]]) if len(nomi) > 1 else nomi[0]


def giorno(g):
    return f"{int(g[8:])} {'gennaio febbraio marzo aprile maggio giugno luglio agosto settembre ottobre novembre dicembre'.split()[int(g[5:7]) - 1]}"


def componi(uscite, date, amici):
    """uscite = [(artista preferito, è suo, pezzo)], date = [(artista, data)], amici = [(nickname, [pezzi])] -> avviso, o None"""
    parti = []
    if uscite:
        if len(uscite) == 1:
            n, suo, x = uscite[0]
            parti.append((f"È uscito il nuovo di {n}" if suo else f"Nuovo pezzo con {n}", f"{x['artista']} - {x['titolo']}", "#v-" + x["link"][-11:]))
        else:
            parti.append((f"{len(uscite)} uscite dei tuoi artisti", elenco([n for n, _, _ in uscite]), "#s-settimana"))
    if date:
        n, d = date[0]
        if len(date) == 1:
            parti.append((f"{n} suona {'ad' if d['c'][:1] == 'A' else 'a'} {d['c']}", giorno(d["g"]) + (", " + d["l"] if d.get("l") else ""), "#concerti/artisti/" + norm(n).replace(" ", "-")))
        else:
            parti.append((f"{len(date)} concerti dei tuoi artisti", elenco([x for x, _ in date]), "#concerti"))
    if amici:
        n, L = amici[0]
        if len(amici) == 1:
            parti.append((f"{n} ha droppato", f"{L[0]['artista']} - {L[0]['titolo']}" + (f" e altri {len(L) - 1}" if len(L) > 2 else " e un altro" if len(L) == 2 else ""), "#diary"))
        else:
            parti.append((f"{len(amici)} amici hanno droppato", elenco([x for x, _ in amici]), "#diary"))
    if not parti:
        return None
    # Un avviso solo: la prima notizia fa da titolo, delle altre resta una riga.
    return {"t": parti[0][0][:80], "b": "\n".join([parti[0][1], *(p[0] for p in parti[1:])])[:240], "u": parti[0][2]}


def saluta(chiedono, accettano):
    """Nickname di chi chiede di seguirti e di chi ti ha accettato -> un avviso solo"""
    parti = []
    if chiedono:
        parti.append((f"{chiedono[0]} vuole seguirti", "Apri il Diary per rispondere.") if len(chiedono) == 1 else (f"{len(chiedono)} persone vogliono seguirti", elenco(chiedono)))
    if accettano:
        parti.append((f"{accettano[0]} ti ha accettato", "Ora vi seguite a vicenda.") if len(accettano) == 1 else (f"{len(accettano)} persone ti hanno accettato", elenco(accettano)))
    return {"t": parti[0][0][:80], "b": (parti[1][0] if len(parti) > 1 else parti[0][1])[:240], "u": "#diary"}


def segui(db, posta, adesso):
    """Richieste di seguirsi appena arrivate o appena accettate. Senza novità costa tre letture."""
    vecchio = db.uno("stato/segui")
    if not vecchio:   # la prima volta si prende solo nota
        attesa = db.richieste()
        db.scrivi("stato/segui", {"t": adesso.astimezone(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"), "p": [i for i, *_ in attesa], "g": {}})
        return print("Richieste: primo giro,", len(attesa), "in attesa")
    nuove, prima = db.richieste(vecchio["t"]), vecchio.get("p", [])
    ids = {i for i, *_ in nuove}
    prima = [i for i in prima if i not in ids]
    eventi = [("a" if s else "r", f, o) for _, f, o, s, _ in nuove]
    attesa = [i for i, _, _, s, _ in nuove if not s]
    if db.in_attesa() != len(prima) + len(attesa):   # qualcuno ha risposto o ha annullato
        for via, x in db.molti(["follow/" + i for i in prima], ["f", "o", "s"]).items():
            if x and x["s"]:
                eventi.append(("a", x["f"], x["o"]))
            elif x:
                attesa.append(via[7:])
    else:
        attesa += prima
    # La stessa cosa fra le stesse persone si dice una volta al giorno: chiedere e annullare di continuo non deve disturbare.
    ora = int(adesso.timestamp())
    detti = {k: v for k, v in vecchio.get("g", {}).items() if v > ora - 86400}
    per, sigla = {}, lambda e: "k" + hashlib.sha256("|".join(e).encode()).hexdigest()[:16]
    eventi = list(dict.fromkeys(eventi))
    gia = set()
    for i in range(0, len(eventi), 40):   # già detti dal servizio immediato
        gia |= set((subito(detti=[sigla(e) for e in eventi[i:i + 40]]) or {}).get("detti", []))
    for tipo, f, o in eventi:
        k = sigla((tipo, f, o))
        if k in gia:
            detti[k] = ora
        if k not in detti:
            detti[k] = ora
            chi, altro = (o, f) if tipo == "r" else (f, o)
            per.setdefault(chi, {"r": [], "a": []})[tipo].append(altro)
    if not eventi and attesa == vecchio.get("p", []):
        return print(f"Richieste: niente di nuovo, {db.letture} letture")
    db.scrivi("stato/segui", {"t": nuove[-1][4] if nuove else vecchio["t"], "p": attesa[-ATTESE:], "g": detti})
    iscritti = db.molti(["avvisi/" + u for u in per], ["k", "d"])
    per = {u: x for u, x in per.items() if "a" in (iscritti.get("avvisi/" + u) or {}).get("k", [])}
    nomi = db.molti(["profiles/" + o for x in per.values() for o in x["r"] + x["a"]], ["n"])
    esiti = []
    for u, x in per.items():
        n = {t: [(nomi.get("profiles/" + o) or {}).get("n") or "Qualcuno" for o in x[t]] for t in x}
        for t, d in list(iscritti["avvisi/" + u].get("d", {}).items())[:5]:
            e = posta.manda(d, saluta(n["r"], n["a"]))
            esiti.append(e)
            if e == "via" and re.fullmatch(r"[0-9a-f]{16}", t):
                db.spegni(u, t)
    print(f"Richieste: {len(eventi)} novità, {len(per)} avvisati, {esiti.count('ok')} consegnati, {esiti.count('ko')} falliti, {esiti.count('via')} telefoni tolti, {db.letture} letture")


def replica(L, nome):
    """L = [(chi scrive, testo, cosa ha fatto, id del commento)] per una persona, dal più vecchio -> un avviso solo. Toccandolo si apre il commento, o il Diary se sono più d'uno."""
    if len(L) == 1:
        u, testo, fatto, i = L[0]
        return {"t": f"{nome(u)[:40]} {fatto}", "b": " ".join(testo.split())[:200], "u": "#c-" + i}
    return {"t": f"{len(L)} commenti per te", "b": elenco([nome(x[0]) for x in L])[:240], "u": "#diary/commenti"}


def rispondi(db, posta, adesso):
    """Risposte ai commenti che il servizio immediato non ha già detto (notte, o servizio fermo). Senza novità costa due letture."""
    vecchio = db.uno("stato/commenti")
    if not vecchio:   # la prima volta si prende solo nota
        db.scrivi("stato/commenti", {"t": adesso.astimezone(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")})
        return print("Risposte: primo giro")
    prima = db.letture
    nuove, fin = db.risposte(vecchio["t"])
    if fin == vecchio["t"]:
        return print("Risposte: niente di nuovo")
    sigla = lambda i: "k" + hashlib.sha256(f"m|{i}".encode()).hexdigest()[:16]
    sopra = db.sopra(nuove) if nuove else {}
    fatto = lambda r, k: "ti ha risposto" if r else "ha commentato la tua recensione" if k[0] == "c" else "ha commentato il tuo articolo"
    # (sigla, a chi, (chi scrive, testo, cosa ha fatto, id)): una riga per ogni persona da avvisare
    righe = [y for i, u, chi, testo, r, k in nuove for y in
             ([(sigla(i), chi, (u, testo, fatto(r, k), i))] if chi and chi != u else []) + [(sigla(f"{i}|{z}"), z, (u, testo, "ha risposto sotto a un tuo commento", i)) for z in sopra[i]]]
    gia = set()
    for i in range(0, len(righe), 40):
        gia |= set((subito(detti=[x[0] for x in righe[i:i + 40]]) or {}).get("detti", []))
    db.scrivi("stato/commenti", {"t": fin})   # prima si segna, poi si manda: meglio un avviso perso che due uguali
    per = {}
    for k, chi, cosa in righe:
        if k not in gia:
            per.setdefault(chi, []).append(cosa)
    iscritti = db.molti(["avvisi/" + u for u in per], ["k", "d"])
    per = {u: L for u, L in per.items() if "a" in (iscritti.get("avvisi/" + u) or {}).get("k", [])}
    nomi = db.molti(["profiles/" + o for L in per.values() for o, *_ in L], ["n"])
    esiti = []
    for u, L in per.items():
        msg = replica(L, lambda o: (nomi.get("profiles/" + o) or {}).get("n") or "Qualcuno")
        for t, d in list(iscritti["avvisi/" + u].get("d", {}).items())[:5]:
            e = posta.manda(d, msg)
            esiti.append(e)
            if e == "via" and re.fullmatch(r"[0-9a-f]{16}", t):
                db.spegni(u, t)
    print(f"Risposte: {len(nuove)} nuove, {len(gia)} già dette, {len(per)} avvisati, {esiti.count('ok')} consegnati, {esiti.count('ko')} falliti, {esiti.count('via')} telefoni tolti, {db.letture - prima} letture" + ("; " + ", ".join(sorted(set(posta.guai))) if posta.guai else ""))


# ---------- Nickname unici ----------
PIEGA = {ord(c): k for k, v in {"a": "àáâãäåăąāÀÁÂÃÄÅĂĄĀ", "c": "çćčÇĆČ", "d": "đďĐĎ", "e": "èéêëęěēėÈÉÊËĘĚĒĖ", "g": "ğĞ", "i": "ìíîïīıÌÍÎÏĪİ", "l": "łŁ", "n": "ñńňÑŃŇ", "o": "òóôõöøőōÒÓÔÕÖØŐŌ", "r": "řŘ", "s": "šśşșŠŚŞȘ", "t": "ťțţŤȚŢ", "u": "ùúûüůűūÙÚÛÜŮŰŪ", "y": "ýÿÝŸ", "z": "žźżŽŹŻ"}.items() for c in v}


def nome_k(n):
    """L'id in "nomi": la stessa regola di nomeK in account.js e chiaveNome in firestore.rules."""
    return "n:" + "".join(c for c in re.sub("[A-Z]", lambda m: m[0].lower(), n) if not (c in "._/-" or c.isspace() or unicodedata.category(c)[0] in "ZM" or unicodedata.category(c) in ("Cc", "Cf"))).translate(PIEGA)


def nomi(db):
    """Prenota i nickname già in uso: se due si chiamano uguale il nome resta a chi si è iscritto prima. Dei profili non cambia niente."""
    righe, pagina = [], ""
    while True:
        r = chiedi(f"{BASE}/profiles?pageSize=300&mask.fieldPaths=n" + (f"&pageToken={urllib.parse.quote(pagina)}" if pagina else ""), testata=db.t)
        righe += [(d["createTime"], d["name"].rsplit("/", 1)[1], da({"mapValue": d}).get("n")) for d in r.get("documents", []) if "createTime" in d]
        pagina = r.get("nextPageToken")
        if not pagina:
            break
    gruppi = {}
    for _, u, n in sorted(righe, key=lambda x: x[0]):
        if isinstance(n, str) and n:
            gruppi.setdefault(nome_k(n), []).append(u)
    gia, nuovi = {i: x.get("u") for i, x in db.tutti("nomi")}, 0
    for k, L in gruppi.items():
        if gia.get(k) in L:
            continue
        ora = datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
        chiedi(f"{BASE}/nomi/{urllib.parse.quote(k, safe='')}", {"fields": {"u": a(L[0]), "t": {"timestampValue": ora}}}, "PATCH", db.t)
        nuovi += 1
    doppi = [L for L in gruppi.values() if len(L) > 1]
    print(f"{len(righe)} profili, {len(gruppi)} nickname diversi, {nuovi} prenotati ora, {len(doppi)} nomi usati da più persone ({sum(len(L) - 1 for L in doppi)} da cambiare)")


def main():
    if "--nomi" in sys.argv:
        return nomi(Dati())
    adesso, prova, veloce = datetime.datetime.now(ROMA), "--prova" in sys.argv, "--segui" in sys.argv
    if not EMULATORE and not prova and not DALLE <= adesso.hour < ALLE + veloce:
        return print("È tardi: niente avvisi fino al prossimo giro")
    db = Dati()
    stato = db.uno("stato/avvisi")
    if not stato:
        k = ec.generate_private_key(ec.SECP256R1())
        stato = {"priv": b64(k.private_bytes(serialization.Encoding.DER, serialization.PrivateFormat.PKCS8, serialization.NoEncryption()))}
        db.scrivi("stato/avvisi", stato)
        print("Primo giro: creata la chiave degli avvisi")
    fine = adesso.replace(hour=ALLE + 1, minute=0, second=0)
    posta = Postino(stato["priv"], max(600, int((fine - adesso).total_seconds())))   # dopo le 22 l'avviso non consegnato si butta
    # L'app trova qui la chiave pubblica e l'indirizzo del servizio immediato (w), che riceve la chiave segreta solo da questo giro.
    pubblico = {"k": posta.pub}
    if not prova and subito(chiave=stato["priv"]) is not None:
        pubblico["w"] = os.environ["AVVISI_SUBITO"]
    c_era = db.uno("pubblico/avvisi") or {}
    if (veloce or prova) and "w" in c_era:
        pubblico["w"] = c_era["w"]
    if c_era != pubblico:
        db.scrivi("pubblico/avvisi", pubblico)

    if prova:
        x = db.uno("avvisi/" + CAPO) or {}
        esiti = [posta.manda(d, {"t": "Prova", "b": "Gli avvisi di DRP funzionano.", "u": "#diary"}) for d in x.get("d", {}).values()]
        return print("Prova:", len(esiti), "telefoni,", esiti.count("ok"), "consegnati")

    if veloce:
        segui(db, posta, adesso)
        return rispondi(db, posta, adesso)

    vietato, oggi = esclusi(), adesso.date()
    brani = [x for x in leggi("contenuti.json") if not vietato(x["artista"] + ", " + x["titolo"])]
    di = {x["link"][-11:]: x for x in brani}
    recenti = {i: x for i, x in di.items() if x["uscita"] >= (oggi - datetime.timedelta(days=10)).isoformat()}
    freschi = (oggi - datetime.timedelta(days=3)).isoformat()   # un pezzo vecchio entrato oggi nell'archivio non è una novità
    nuovi = [(x, *persone(x)) for i, x in recenti.items() if "usc" in stato and i not in stato["usc"] and x["uscita"] >= freschi and x["sezione"] in ("mv", "live")]
    concerti = {}
    for c in leggi("concerti.json"):
        for d in c["date"]:
            if d["g"] >= oggi.isoformat() and not vietato(c["artista"]):
                k = hashlib.sha256(f"{attacca(c['artista'])}|{d['g']}|{attacca(d['c'])}".encode()).hexdigest()[:12]
                concerti[k] = (c["artista"], d)
    date = [x for k, x in concerti.items() if "con" in stato and k not in stato["con"] and not x[1].get("x")]

    utenti = list(db.tutti("avvisi"))
    profili = db.molti(["profiles/" + u for u, _ in utenti], ["n", "al", "dr"])
    orfani = [u for u, _ in utenti if profili.get("profiles/" + u, 0) is None]
    for u in orfani:   # account cancellato: via anche i suoi avvisi
        db.togli("avvisi/" + u)
    if orfani:
        subito(via=orfani)
    utenti = [(u, x) for u, x in utenti if x.get("d") and profili.get("profiles/" + u)]
    segue, saltati = {}, 0
    for u, x in utenti:
        if "a" in x.get("k", []):
            if db.letture > LETTURE:
                saltati += 1
                continue
            segue[u] = db.seguiti(u)
    altri = {"profiles/" + o for L in segue.values() for o in L} - set(profili)
    profili.update(db.molti(sorted(altri), ["n", "dr"]))
    prima, ora, droppati = stato.get("ami", {}), {}, {}
    da_poco = (oggi - datetime.timedelta(days=15)).isoformat()   # le settimane vecchie non cambiano più: tenerle riempirebbe "stato/avvisi", che regge 1 MB
    for o in {o for L in segue.values() for o in L}:
        p = profili.get("profiles/" + o)
        if not p:
            continue
        ora[o] = list(dict.fromkeys(s for s in p.get("dr") or [] if isinstance(s, str) and re.fullmatch(r"\d{4}-\d\d-\d\d:.{1,40}", s) and s[:10] >= da_poco))[:100]
        if o in prima:   # la prima volta si prende solo nota
            droppati[o] = [di[s[11:]] for s in ora[o] if s not in prima[o] and s[11:] in di]
    # Gli amici sanno subito dal servizio immediato (/drop): qui restano solo quelli che lui non ha raggiunto.
    voci, saputi = [f"{o}:{x['link'][-11:]}" for o, L in droppati.items() for x in L], {}
    for i in range(0, len(voci), 40):
        saputi.update((subito(drop=voci[i:i + 40]) or {}).get("drop", {}))
    nuovi_per = lambda u, o: [x for x in droppati.get(o, []) if u not in saputi.get(f"{o}:{x['link'][-11:]}", [])]

    # Prima si segna cosa è stato detto, poi si manda: se qualcosa si rompe a metà si perde un avviso, non se ne mandano due uguali.
    db.scrivi("stato/avvisi", {"priv": stato["priv"], "usc": sorted(recenti), "con": sorted(concerti), "ami": ora})

    conti = {"ok": 0, "ko": 0, "via": 0}
    avvisati = 0
    for u, x in utenti:
        k, p = x.get("k", []), profili["profiles/" + u]
        miei = {attacca(n): n for n in p.get("al") or [] if isinstance(n, str)}
        usc = []
        if "u" in k:
            for b, primi, tutti in nuovi:
                m = next((n for n in miei if n in primi), None) or next((n for n in miei if n in tutti), None)
                if m:
                    usc.append((miei[m], m in primi, b))
        con = [(n, d) for n, d in date if "c" in k and x.get("c") and x["c"] == (d.get("z") or d["c"]) and persone({"artista": n, "titolo": ""})[0] & set(miei)]
        con.sort(key=lambda z: z[1]["g"])
        ami = [(profili["profiles/" + o].get("n") or "Un amico", nuovi_per(u, o)) for o in segue.get(u, []) if nuovi_per(u, o)]
        msg = componi(usc, con, ami)
        if not msg:
            continue
        avvisati += 1
        for t, d in list(x["d"].items())[:5]:
            e = posta.manda(d, msg)
            conti[e] += 1
            if e == "via" and re.fullmatch(r"[0-9a-f]{16}", t):
                db.spegni(u, t)
    print(f"{len(utenti)} iscritti, {len(nuovi)} uscite e {len(date)} date nuove, {avvisati} avvisati: {conti['ok']} consegnati, {conti['ko']} falliti, "
          f"{conti['via']} telefoni tolti, {len(orfani)} account spariti, {saltati} saltati per limite, {db.letture} letture")
    if conti["ko"] > 3 and conti["ko"] > conti["ok"]:
        sys.exit("Troppi avvisi non consegnati")


if __name__ == "__main__":
    try:
        main()
    except urllib.error.HTTPError as e:   # l'indirizzo può contenere un codice utente: non si stampa
        if e.code == 429 or e.code >= 500:   # passa da solo: niente lancio rosso
            print("::warning::Google non risponde, ci riprova il prossimo lancio:", e.code)
            sys.exit()
        sys.exit(f"Risposta {e.code} da {urllib.parse.urlsplit(e.url).netloc}: " + re.sub(r"/documents/\S+", "/documents/…", e.read().decode("utf8", "ignore"))[:400])
    except OSError as e:
        print("::warning::Rete caduta, ci riprova il prossimo lancio:", type(e).__name__)
