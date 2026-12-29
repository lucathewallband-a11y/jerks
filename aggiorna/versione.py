# Da lanciare dopo ogni modifica all'app, prima di pubblicare: python3 -B aggiorna/versione.py
# Alza VER in index.html e version.json, e rifà le impronte dei file .js e .css.
from comune import alza_versione

print("Versione", alza_versione())
