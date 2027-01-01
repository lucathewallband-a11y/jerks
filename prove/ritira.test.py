# python3 -B prove/ritira.test.py : chi chiede di uscire sparisce, chi ha un nome che gli somiglia no. Non scrive niente.
import contextlib, io, os, sys

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "aggiorna"))
from comune import nominato, ritirati
from ritira import ritira

N = {"anna", "olly"}
for s in ("Olly", "OLLY", "Juli, feat. Olly, Titolo", "Olly e Juli", "ANNA & Guè", "Sfera Ebbasta, Titolo (feat. ANNA)", "Titolo con Olly"):
    assert nominato(s, N), s
for s in ("Anna Carol", "Anna Tatangelo", "Molly", "Juli", "Hollywood", "Joan Thiele"):
    assert not nominato(s, N), s
assert isinstance(ritirati(), set)


def via(nome):
    with contextlib.redirect_stdout(io.StringIO()) as f:
        ritira(nome, prova=True)
    return f.getvalue().split("Si cancellano: ")[1].split("\n")[0].split(", "), f.getvalue()


# i volti dipinti: la carta, la Stagione, la Fusione, la Leggendaria grande e piccola, Tor Vergata, Buon 2027
F, tutto = via("Geolier")
assert "oro/imm/due-bad.webp" in F and sum(f.startswith("oro/c/") for f in F) == 4 and "stagioni.json" in tutto, F
F, _ = via("Ultimo")
assert {"oro/record/ultimo.webp", "oro/leg/ultimo-dipinto.webp", "oro/leg/m/ultimo-dipinto.webp"} <= set(F), F
F, _ = via("ANNA")
assert {"oro/anno/anna.webp", "anno/m-anna.webp", "oro/imm/due-push.webp", "oro/via/notte/anna-polena.webp"} <= set(F), F
assert not [f for f in F if f.startswith(("oro/leg/olly", "oro/imm/due-canto", "oro/record"))], F
try:
    ritira("Nome Che Non Esiste", prova=True)
    raise AssertionError("un nome sbagliato deve fermarsi")
except SystemExit:
    pass
print("ok")
