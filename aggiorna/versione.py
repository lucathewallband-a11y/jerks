# Da lanciare dopo ogni modifica all'app, prima di pubblicare: python3 -B aggiorna/versione.py
# Alza VER in index.html e version.json, e rifà le impronte dei file .js e .css.
# Fa anche le foto piccole per la Home (merch/m, oro/leg/m, oro/d/m, oro/s) quando ne manca una; se si rifà una foto con lo stesso nome, cancellare prima la piccola.
import glob
import os

from comune import alza_versione

os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
# oro/d = i pezzi di tutte le carte (cornici, fondi, sagome, gocce); oro = le sagome dei volti, piccole in oro/s perché oro/m sono le mosse
for cartella, largo, dove in (("merch", 560, "merch/m"), ("oro/leg", 520, "oro/leg/m"), ("oro/d", 440, "oro/d/m"), ("oro", 440, "oro/s")):
    os.makedirs(dove, exist_ok=True)
    for f in glob.glob(cartella + "/*.webp"):
        o = f"{dove}/{os.path.basename(f)}"
        if cartella == "oro/d" and not os.path.basename(f).startswith(("sagoma", "busto", "bordo.", "gocce-")) and not f.endswith(("-cornice.webp", "-fondo.webp")):
            continue
        if cartella == "oro" and not os.path.basename(f)[:3].isdigit():
            continue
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
