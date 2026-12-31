# python3 -B prove/ritira.test.py : chi chiede di uscire sparisce, chi ha un nome che gli somiglia no. Non scrive niente.
import os, sys

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "aggiorna"))
from comune import nominato, ritirati
from ritira import ritira

N = {"anna", "olly"}
for s in ("Olly", "OLLY", "Juli, feat. Olly, Titolo", "Olly e Juli", "ANNA & Guè", "Sfera Ebbasta, Titolo (feat. ANNA)", "Titolo con Olly"):
    assert nominato(s, N), s
for s in ("Anna Carol", "Anna Tatangelo", "Molly", "Juli", "Hollywood", "Joan Thiele"):
    assert not nominato(s, N), s
assert isinstance(ritirati(), set)
assert ritira("Geolier", prova=True)
try:
    ritira("Nome Che Non Esiste", prova=True)
    raise AssertionError("un nome sbagliato deve fermarsi")
except SystemExit:
    pass
print("ok")
