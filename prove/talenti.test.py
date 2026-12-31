# python3 -B prove/talenti.test.py  ->  la lettura dei crediti e il giudizio sui pezzi del talent scout, senza rete
import datetime, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "aggiorna"))
from comune import ROMA, esclusi
from crediti import GIRATO, PRODOTTO, cerca_nomi
import talenti

for ruolo, testo, atteso in [
    (GIRATO, "Regia: Peter Marvu", {"Peter Marvu"}), (GIRATO, "directed by @petermarvu", {"Peter Marvu"}), (GIRATO, "Regia e montaggio: Peter Marvu", {"Peter Marvu"}),
    (GIRATO, "REGIA\nPeter Marvu", {"Peter Marvu"}), (GIRATO, "Aiuto regia: Peter Marvu", set()), (GIRATO, "Regia: Tizio, DOP: Peter Marvu", set()),
    (GIRATO, "Grazie a Peter Marvu", set()), (GIRATO, "Art director: Peter Marvu", set()),
    (PRODOTTO, "Brano (prod. Night Skinny)", {"Night Skinny"}), (PRODOTTO, "Prod. JVLI", {"Juli"}), (PRODOTTO, "Produzione: Michelangelo Vittucci", set()),
    (PRODOTTO, "Produzione esecutiva: Juli", set()), (PRODOTTO, "feat. Juli", set())]:
    trovati = set(cerca_nomi(testo, ["Peter Marvu", "Night Skinny", "Skinny", "Juli", "Michelangelo"], ruolo))
    assert trovati == atteso, (testo, trovati)

E = {"registi.json": [{"nome": "Peter Marvu", "video": []}], "produttori.json": [{"nome": "Bias", "video": []}]}
base = dict(titolo="Pinco Nuovo - Prima (Official Video)", nome="Pinco Nuovo", canale="UC1", desc="Regia: Peter Marvu\nTesto e musica della canzone", lingua="it", ok=True, attesa=False, sec=180,
            durata="3:00", quando=datetime.datetime.now(ROMA))
def prova(**k):
    t = {**base, **k}
    return talenti.giudizio("x" * 11, t, talenti.crediti(t, E), E, {}, {("top", "Peter Marvu"): "Rap", ("top", "Bias"): "Rap"}, esclusi())
p, no = prova()
assert p and (p["artista"], p["titolo"], p["genere"]) == ("Pinco Nuovo", "Prima", "Rap"), (p, no)
assert prova(titolo="PRIMA (Official Video)")[0]["artista"] == "Pinco Nuovo"
assert prova(nome="Etichetta Nuova", desc=base["desc"] + "\nLabel: Etichetta Nuova")[0]["artista"] == "Pinco Nuovo"
for k in (dict(nome="Canale A Caso"), dict(lingua="en"), dict(sec=40), dict(titolo="Pinco Nuovo - Prima (Lyric Video)"), dict(titolo="Annalisa - Prima (Official Video)", nome="Annalisa"),
          dict(desc="Prod. Bias\nTesto della canzone"), dict(desc=base["desc"] + "\nMade with Suno AI"), dict(titolo="Pinco Nuovo - Prima (live)")):
    assert prova(**k)[0] is None, k
print("OK")
