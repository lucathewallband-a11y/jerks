# Da lanciare dopo ogni modifica all'app, prima di pubblicare: python3 -B aggiorna/versione.py
# Alza VER in index.html e version.json, e rifà le impronte dei file .js e .css.
# Fa anche le foto piccole per la Home (merch/m, oro/leg/m) quando ne manca una; se si rifà una foto con lo stesso nome, cancellare prima la piccola.
import glob
import os

from comune import alza_versione

os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
for cartella, largo in (("merch", 560), ("oro/leg", 520)):
    for f in glob.glob(cartella + "/*.webp"):
        o = f"{cartella}/m/{os.path.basename(f)}"
        if os.path.exists(o):
            continue
        try:
            from PIL import Image

            i = Image.open(f)
            i.resize((largo, round(i.height * largo / i.width)), Image.LANCZOS).save(o, quality=84, method=6)
            print("Foto piccola:", o)
        except Exception as e:  # senza Pillow non si blocca niente: l'app ripiega sulla grande
            print("Foto piccola non fatta:", o, e)

print("Versione", alza_versione())
