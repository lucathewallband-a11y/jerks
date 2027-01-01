# UN ARTISTA CHIEDE DI USCIRE. Lo toglie da tutta DRP in un colpo solo: musica, clip, foto, sagome e tutte le carte (Gold, Trap, Punk, Lava,
# Curiosity, Fusioni, Leggendarie, album, "Collezionale tutte"). Chi aveva già vinto una sua carta la tiene, ma diventa "Carta ritirata":
# niente volto, niente nome, niente numeri (Luca, 31 dic 2026: "lasciamolo senza volto e basta").
# Dal telefono: Actions > "DRP: comandi a mano" > "Artista che chiede di uscire". Prova senza scrivere: python3 -B aggiorna/ritira.py --prova "Nome, Altro nome"
# In fondo dice dove il nome compare ancora, perché lì decide una persona: un articolo del magazine, un prodotto, il segreto della sua Leggendaria.
# Le righe di contenuti.json restano, nascoste: servono a riconoscere le carte già vinte. Le versioni vecchie dei file restano nella storia di GitHub.
import json, os, re, sys

from comune import CODICE, REPO, TOLTI, leggi, nominato, norm, riepilogo, ritirati, scrivi, testo

RIGHE = lambda L: "[\n" + ",\n".join(json.dumps(a, ensure_ascii=False) for a in L) + "\n]\n"
# file scritti a mano dove un nome può restare in un testo
A_MANO = ["magazine.json", "shop.json", "merch.json", "contest.json", "registi.json", "produttori.json", "indietano.json", "regole.html", "index.html",
          "goccia.js", "sapere.js", "droppina.js", "segreti.js", "leggenda.js", "viaggi.js"]


def ritira(nome, prova=False):
    nomi = {norm(n) for n in nome.split(",")} - {""}
    if not nomi:
        sys.exit("::error::Manca il nome")
    if nomi <= ritirati():
        sys.exit("::error::Questo artista è già stato ritirato")
    codice, oro = testo(CODICE), leggi("oro.json")
    noti = {norm(n) for n in [*oro, *leggi("album.json")]} | {norm(p) for x in leggi("contenuti.json") + leggi("curiosity.json") for p in re.split(r",|&|\bfeat\.", x["artista"])}
    ignoti = nomi - noti
    if ignoti:   # un nome scritto male non deve sembrare fatto
        sys.exit("::error::Su DRP non c'è nessuno che si chiama così: " + ", ".join(sorted(ignoti)))
    via, note, scritti = [], [], {}

    # l'elenco che legge l'app
    codice, n = re.subn(TOLTI, lambda m: m[1] + json.dumps("|".join(sorted(ritirati() | nomi))), codice, count=1)
    if n != 1:
        sys.exit("::error::Non trovo l'elenco TOLTI in app.js")

    # la Leggendaria: resta il posto, vanno via foto, sagoma e carta disegnata
    def leg(m):
        if norm(json.loads(m[2])) not in nomi:
            return m[0]
        f = re.search(r'"f": "([\w-]+)"', m[3])
        if f:
            via.extend("oro/leg/" + x for x in os.listdir(os.path.join(REPO, "oro/leg")) if x.startswith(f[1] + "-"))
            via.extend("oro/via/" + x for x in os.listdir(os.path.join(REPO, "oro/via")) if x.startswith(f[1] + "-"))
            note.append(f"**{json.loads(m[2])}** era una Leggendaria: il suo segreto nell'app c'è ancora e va dato a un altro artista (LEG e UOCARTE in app.js)")
        return m[1] + m[2] + ": {}" + m[4]
    codice = re.sub(r'(?m)^(      )("[^"\n]+"): (\{"f": .*\})(,?)$', leg, codice)
    scritti[CODICE] = codice

    # foto e sagoma di tutte le altre carte
    suoi = [a for a in oro if norm(a) in nomi]
    resta = {a: v for a, v in oro.items() if a not in suoi}
    usate = {v[2] for v in resta.values() if len(v) > 3}
    via += [f"oro/{v[2]:03d}.webp" for v in (oro[a] for a in suoi) if len(v) > 3 and v[2] not in usate]
    if suoi:
        scritti["oro.json"] = json.dumps(resta, ensure_ascii=False, separators=(",", ":"))

    # i disegni delle sue carte, anche quelli della Stagione ("sta|Nome")
    D = leggi("disegni.json")
    if len(M := {a: v for a, v in D.items() if norm(a.split("|")[-1]) not in nomi}) < len(D):
        scritti["disegni.json"] = json.dumps(M, ensure_ascii=False)
        ancora = {v[0] for v in M.values()}
        via += [f"oro/{c}/{v[0]}.webp" for a, v in D.items() if a not in M and v[0] not in ancora for c in ("c", "c/p")]

    # non si segue più, e niente concerti
    for f, k in (("aggiorna/canali.json", "nome"), ("under25.json", "artista")):
        L = leggi(f)
        if len(M := [x for x in L if norm(x[k]) not in nomi]) < len(L):
            scritti[f] = RIGHE(M)
    S = leggi("aggiorna/silenti.json")
    if len(M := {a: v for a, v in S.items() if norm(a) not in nomi}) < len(S):
        scritti["aggiorna/silenti.json"] = json.dumps(M, ensure_ascii=False, indent=0) + "\n"
    salta, T = False, []
    for r in testo("aggiorna/concerti.txt").splitlines(True):
        if r.startswith("@"):
            salta = nominato(r[1:].split("|")[0].strip(), nomi)
        if not salta or r.startswith("#"):
            T.append(r)
    if (T := "".join(T)) != testo("aggiorna/concerti.txt"):
        scritti["aggiorna/concerti.txt"] = T

    for f in A_MANO:
        t = scritti.get(f) or testo(f)
        n = sum(bool(re.search(r"(?<![\w])" + r"\W+".join(map(re.escape, x.split())) + r"(?![\w])", norm_righe)) for x in nomi for norm_righe in map(norm, t.splitlines()))
        if n:
            note.append(f"{f}: il nome compare in {n} righe, da guardare a mano")
    via = [f for f in via if os.path.exists(os.path.join(REPO, f))]
    print("Cambiano:", ", ".join(scritti), "| Si cancellano:", ", ".join(via) or "nessuna immagine")
    for x in note:
        print("DA GUARDARE:", x)
    if not prova:
        for f, t in scritti.items():
            scrivi(f, t)
        for f in via:
            os.remove(os.path.join(REPO, f))
        riepilogo("Da guardare a mano", note)
    return "Artista ritirato su richiesta"   # il nome non va nel titolo del commit, che è pubblico


if __name__ == "__main__":
    A = [a for a in sys.argv[1:] if a != "--prova"]
    print(ritira(" ".join(A), "--prova" in sys.argv))
