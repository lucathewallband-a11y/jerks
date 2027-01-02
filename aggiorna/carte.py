# Il registro delle carte, per gli scambi: "carte/{utente}" = {c: {carta: video} quelle che ha adesso, h: {carta: quando} l'ultima vinta o donata, x, t}.
# Le regole Firestore lasciano agli utenti solo spostarle da uno all'altro con uno scambio in pari: qui, e solo qui, entrano le carte nuove.
# - vinte: a settimana chiusa (chiuse.py) il verdetto lo fa l'app vera, aperta in un Chrome senza finestra: un conto solo, uguale a quello dei telefoni
# - donate: le righe nuove di "doni"
# Le Carte base e le Fusioni si prendono senza limite: nel registro ce le mette l'app di ognuno. Qui si scrive solo quali esistono, in "pubblico/basi" = {n: [carte]}.
# Una carta già contata (h) non rientra: chi l'ha ceduta non se la ritrova. Se ne vince un'altra dopo, quella sì.
# "pubblico/gocce" = {g: {artista: gocce}}, copia di gocce.json per le regole. "stato/carte" = fin dove si è arrivati. Senza novità costa due letture.
# Lo lancia .github/workflows/avvisi.yml. Il registro di GitHub è pubblico: si stampano SOLO numeri.
import datetime, functools, hashlib, http.server, json, os, shutil, subprocess, tempfile, threading, urllib.error

from avvisi import BASE, CAPO, RADICE, Dati, a, chiedi, da
from chiuse import settimane
from comune import REPO, leggi, numeri as leggi_numeri
from numeri import riga

ATTESA = 90   # secondi per il verdetto
PAGINA = """<script type="module">
try {
  const { D, doni } = await (await fetch("/lavoro")).json(), o = {};
  const G = await window.zapOro.voti();
  for (const [s, r] of D) window.zapOro.chiudi(s, r);
  await window.zapOro.vinti();
  for (const [s] of D) for (const [u, I] of Object.entries(G[s].u)) for (const i of I) {
    const c = window.zapOro.carta(s, i);
    if (c) ((o[s] ||= {})[u] ||= {})[window.zapOro.chiave(c)] ??= c.id;
  }
  await fetch("/esito", { method: "POST", body: JSON.stringify({ o, b: await window.zapOro.scTutte(), d: doni.map(x => window.zapOro.chiave(window.zapOro.dono(x))) }) });
} catch (e) { await fetch("/esito", { method: "POST", body: JSON.stringify({ e: String(e) }) }) }
</script>"""


def app(D, doni):
    """D = [(settimana, puntate)] in ordine, doni = [{a, i}] -> ({settimana: {utente: {carta: video}}}, [carta di ogni dono]), col codice dell'app: solo lei
    sa chi vince e di che materiale è una carta ("artista|materiale", oroK in app.js). None se Chrome non risponde."""
    esito, fatto = {}, threading.Event()
    pagina = open(os.path.join(REPO, "index.html"), encoding="utf-8").read()
    numeri = riga(leggi_numeri())   # l'ordine dei pezzi: qui la rete è chiusa, glieli diamo noi
    pagina = pagina.replace("<head>", '<head><script>window.DRPNUMURL="/numeri"</script>', 1)
    taglio = pagina.index('<script type="module" src="account.js')
    pagina = pagina[:taglio] + PAGINA + pagina[pagina.index("</script>", taglio) + 9:]

    class Casa(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *x):
            pass

        def manda(self, tipo, corpo):
            self.send_response(200)
            self.send_header("Content-Type", tipo)
            self.end_headers()
            self.wfile.write(corpo.encode())

        def do_GET(self):
            if self.path == "/lavoro":
                return self.manda("application/json", json.dumps({"D": D, "doni": doni}))
            if self.path == "/numeri":
                return self.manda("application/json", json.dumps({"fields": numeri and {k: a(v) for k, v in numeri.items()} or {}}))
            if self.path == "/":
                return self.manda("text/html; charset=utf-8", pagina)
            super().do_GET()

        def do_POST(self):
            esito.update(json.loads(self.rfile.read(int(self.headers["Content-Length"]))))
            self.manda("text/plain", "")
            fatto.set()

    chrome = os.environ.get("CHROME") or shutil.which("google-chrome") or shutil.which("chromium")
    if not chrome:
        return None
    casa = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Casa, directory=REPO))
    threading.Thread(target=casa.serve_forever, daemon=True).start()
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as d:
        p = subprocess.Popen([chrome, "--headless=new", "--no-sandbox", "--disable-gpu", "--no-first-run", "--user-data-dir=" + d,
                              "--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1", f"http://127.0.0.1:{casa.server_port}/"],
                             stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        fatto.wait(ATTESA)
        p.terminate()
        try:
            p.wait(10)
        except subprocess.TimeoutExpired:
            p.kill()
    casa.shutdown()
    if "e" in esito:
        raise RuntimeError(esito["e"])   # un guasto dell'app: qui il rosso serve
    return (esito["o"], esito["d"], esito["b"]) if esito else None


def impronta():
    """cambia quando cambiano le clip, i pezzi o le gocce: solo allora si rifanno gli elenchi"""
    h = hashlib.sha256()
    for f in ("curiosity.json", "catalogo.json", "napoli.json", "gocce.json", "app.js"):
        with open(os.path.join(REPO, f), "rb") as x:
            h.update(x.read())
    return h.hexdigest()[:16]


def millesimi(t):
    return int(datetime.datetime.fromisoformat(t.replace("Z", "+00:00")[:19] + "+00:00").timestamp() * 1000)


def metti(db, uid, L):
    """L = [(quando, carta, video)]. Si scrive solo se nel frattempo nessuno ha scambiato: sennò si rilegge."""
    for prova in range(3):
        db.letture += 1
        try:
            r = chiedi(f"{BASE}/carte/{uid}", testata=db.t)
        except urllib.error.HTTPError as e:
            if e.code != 404:
                raise
            r = {}
        x = da({"mapValue": r}) if r else {}
        c, h, n = dict(x.get("c", {})), dict(x.get("h", {})), 0
        for t, carta, video in sorted(L):
            if t <= h.get(carta, 0):
                continue
            h[carta] = t
            if carta not in c:
                c[carta] = video
                n += 1
        if h == x.get("h", {}):
            return 0
        ora = datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
        try:
            chiedi(BASE + ":commit", {"writes": [{
                "update": {"name": f"{RADICE}/carte/{uid}", "fields": {"c": a(c), "h": a(h), "t": {"timestampValue": ora}}},
                "updateMask": {"fieldPaths": ["c", "h", "t"]},
                "currentDocument": {"updateTime": r["updateTime"]} if r else {"exists": False}}]}, testata=db.t)
            return n
        except urllib.error.HTTPError as e:
            if e.code not in (400, 409) or prova == 2:
                raise


def main():
    db, adesso = Dati(), datetime.datetime.now(datetime.timezone.utc)
    prima = db.uno("stato/carte") or {}
    stato = {"d": prima.get("d", "2026-01-01T00:00:00Z"), "w": list(prima.get("w", [])), "g": prima.get("g", {})}
    dati = impronta()
    if "i" in prima:
        stato["i"] = prima["i"]
    per, S, D = {}, settimane(adesso), []
    if set(S) - set(stato["w"]):
        for s in S:   # tutte: il verdetto di una settimana guarda anche quella prima
            r = db.uno(f"gold/chiusa_{s}")
            if r is None:
                break
            D.append((s, r["r"]))
    r = chiedi(BASE + ":runQuery", {"structuredQuery": {"from": [{"collectionId": "doni"}], "orderBy": [{"field": {"fieldPath": "t"}}], "limit": 2000,
        "where": {"fieldFilter": {"field": {"fieldPath": "t"}, "op": "GREATER_THAN", "value": {"timestampValue": stato["d"]}}}}}, testata=db.t)
    doni = [da({"mapValue": x["document"]}) for x in r if "document" in x]
    db.letture += max(1, len(doni))
    # la carta di Tor Vergata (tre copie, non si scambia) non entra mai nel registro
    speciali, doni = [x for x in doni if x["i"].endswith("__record")], [x for x in doni if not x["i"].endswith("__record")]
    if speciali and not doni:
        stato["d"] = speciali[-1]["t"]
    if doni or any(s not in stato["w"] for s, _ in D) or stato.get("i") != dati:
        e = app(D, [{"a": x["a"], "i": x["i"]} for x in doni])
        if e is None:
            print("::warning::Chrome non ha risposto: le carte nuove si contano al prossimo giro")
        else:
            for s, _ in D:
                if s in stato["w"]:
                    continue
                t = millesimi(s + "T00:00:00") + 7 * 864 * 10 ** 5
                for uid, C in e[0].get(s, {}).items():
                    per.setdefault(uid, []).extend((t, carta, video) for carta, video in C.items())
                stato["w"].append(s)
            for x, carta in zip(doni, e[1]):
                per.setdefault(x["u"], []).append((millesimi(x["t"]), carta, x["i"].split("__")[0]))
                stato["d"] = x["t"]
            if stato.get("i") != dati:
                # mai toglierne: una carta non scade, anche se il video è uscito dall'app
                vecchie = (db.uno("pubblico/basi") or {}).get("n", [])
                basi = sorted(set(vecchie) | set(e[2]))
                if basi != vecchie:
                    db.scrivi("pubblico/basi", {"n": basi})
                tutte = leggi("gocce.json")
                gocce = {k: v for k, v in tutte.items() if v > 1}
                for k in basi:   # la Fusione vale la media dei due, arrotondata in su: gocceF in app.js
                    if k.endswith("|fus"):
                        x, y = k[:-4].split(" × ")
                        v = (tutte.get(x, 1) + tutte.get(y, 1) + 1) // 2
                        if v > 1:
                            gocce[k[:-4]] = v
                if gocce != stato["g"]:
                    db.scrivi("pubblico/gocce", {"g": gocce})
                    stato["g"] = gocce
                stato["i"] = dati
    n = sum(metti(db, uid, L) for uid, L in per.items() if uid != CAPO)   # chi fa DRP le ha tutte: non scambia
    if stato != prima:
        db.scrivi("stato/carte", stato)
    print(f"Carte: {n} nuove a {len(per)} persone, {len(stato['w'])} settimane contate, {db.letture} letture")


if __name__ == "__main__":
    main()
