"""Fasce nere delle copertine (nere.json): molti videoclip hanno le bande nere già dentro l'immagine di YouTube, e in una scheda si vedono.
Qui si misura quanto sono larghe; app.js ingrandisce la copertina di quel tanto e spariscono. nere.json = {id: ingrandimento}, solo per chi serve.
Si guardano solo i video nuovi: aggiorna/nere-visti.txt tiene quelli già misurati. Una copertina che non arriva si riprova al giro dopo."""
import io, json, os, re, urllib.request
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
from comune import REPO, alza_versione, esito, leggi, scrivi, testo

BUIO, MASSIMO = 26, 1.5   # oltre 1,5 volte si taglierebbe troppa scena: meglio le bande


def ingrandimento(im):
    im = im.convert("L")
    w, h = im.size
    def fascia(n, riga):
        k = 0
        while k < n // 3 and sorted(riga(k))[-4] <= BUIO:   # tre puntini chiari di sporco non contano
            k += 1
        return k
    px = im.load()
    su = fascia(h, lambda k: [px[x, k] for x in range(w)])
    giu = fascia(h, lambda k: [px[x, h - 1 - k] for x in range(w)])
    sx = fascia(w, lambda k: [px[k, y] for y in range(h)])
    dx = fascia(w, lambda k: [px[w - 1 - k, y] for y in range(h)])
    # bande vere = uguali dalle due parti; se è diverso è una scena buia
    v = min(su, giu) if abs(su - giu) <= 4 else 0
    o = min(sx, dx) if abs(sx - dx) <= 4 else 0
    z = max(h / (h - 2 * v - 2) if v > 2 else 1, w / (w - 2 * o - 2) if o > 2 else 1)
    return round(z, 3) if 1.02 < z <= MASSIMO else 0


def misura(i):
    try:
        with urllib.request.urlopen(f"https://i.ytimg.com/vi/{i}/mqdefault.jpg", timeout=15) as r:
            return i, ingrandimento(Image.open(io.BytesIO(r.read())))
    except Exception:
        return i, None


def main():
    c_e = lambda f: os.path.exists(os.path.join(REPO, f))
    nere = leggi("nere.json") if c_e("nere.json") else {}
    visti = set(testo("aggiorna/nere-visti.txt").split()) if c_e("aggiorna/nere-visti.txt") else set()
    ora = {m[1] for x in leggi("contenuti.json") if (m := re.search(r"(?:v=|youtu\.be/|shorts/|embed/)([\w-]{11})", x["link"]))}
    prima = dict(nere)
    with ThreadPoolExecutor(16) as p:
        for i, z in p.map(misura, sorted(ora - visti)):
            if z is not None:
                visti.add(i)
                if z:
                    nere[i] = z
    nere = {i: z for i, z in sorted(nere.items()) if i in ora}
    if nere != prima:
        scrivi("nere.json", json.dumps(nere, separators=(",", ":")) + "\n")
        alza_versione()
        esito("Copertine senza bande nere")
    scrivi("aggiorna/nere-visti.txt", "\n".join(sorted(visti & ora)) + "\n")


if __name__ == "__main__":
    main()
