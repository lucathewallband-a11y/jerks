# L'allarme. Un intoppo di YouTube passa da solo e lascia solo un avviso giallo; qui il lancio diventa rosso, e GitHub manda la mail, se dura troppo.
# Lo lancia GitHub alla fine di ogni giro (.github/workflows/aggiorna.yml). Suona solo tra le 10 e le 12, così la mail non arriva a ogni giro.
import datetime, sys

from comune import ROMA, leggi

M, adesso = leggi("mipiace.json"), datetime.datetime.now(ROMA).replace(tzinfo=None)
ferme = lambda chiavi: (adesso - datetime.datetime.fromisoformat(max(M.get(k, "") for k in chiavi) or "2026-01-01")).total_seconds() / 3600
canali, totale = ferme(("feed", "riserva")), ferme(("totale",))
print(f"Canali letti {canali:.0f} ore fa, giro totale {totale:.0f} ore fa")
talenti = leggi("aggiorna/talenti.json")["data"]
fermi = (adesso.date() - datetime.date.fromisoformat(talenti)).days if talenti else 0
guasti = [s for s, c in (("i canali YouTube non si leggono da più di un giorno", canali > 24), ("il giro totale non riesce da più di due giorni", totale > 48),
                         ("la ricerca dei talenti non riesce da più di due giorni", fermi > 2)) if c]
if guasti and 10 <= adesso.hour < 12:
    sys.exit("::error::Va guardato: " + ", ".join(guasti))
print("::warning::Va guardato: " + ", ".join(guasti) if guasti else "Tutto in regola")
