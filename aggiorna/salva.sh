#!/bin/bash
# Lo usano i workflow: lancia i comandi e, se è cambiato qualcosa, fa il commit su main come bot.
# Se intanto main è andato avanti ricomincia da lì, senza sovrascrivere il lavoro di nessuno.
# Uso: aggiorna/salva.sh "messaggio di riserva" "comando" ["comando" ...]   (PUBBLICA=si: poi chiede anche la pubblicazione del sito)
set -e
BOT="github-actions[bot]"
COPIA=/tmp/numeri-di-prima.json   # mipiace.json sta fuori da git (aggiorna/numeri.py): se il lavoro si rifà o va male, tornano anche i numeri di prima
export ESITO=/tmp/esito   # qui gli script scrivono il messaggio del commit (esito in comune.py)

numeri() { if [ -f $COPIA ]; then cp $COPIA mipiace.json; else rm -f mipiace.json; fi; }
rm -f $COPIA; if [ -f mipiace.json ]; then cp mipiace.json $COPIA; fi
trap '[ $? = 0 ] || numeri' EXIT

giro() {
  local riserva=$1; shift
  for n in 1 2 3 4 5; do
    git fetch -q origin main && git reset -q --hard origin/main
    numeri
    : > $ESITO
    for comando in "$@"; do $comando; done
    git add -A
    if git diff --cached --quiet; then echo "Niente da salvare"; return; fi
    [ -s $ESITO ] || echo "$riserva" > $ESITO
    git -c user.name="$BOT" -c user.email="41898282+$BOT@users.noreply.github.com" commit -qF $ESITO
    if git push -q origin HEAD:main; then pubblica; return; fi
    sleep $((n * 10))
  done
  return 1
}

# I commit fatti da un workflow non fanno ripartire GitHub Pages da soli: la pubblicazione va chiesta.
pubblica() {
  [ "$PUBBLICA" = si ] || return 0
  for n in 1 2 3 4 5; do gh api -X POST "repos/$GITHUB_REPOSITORY/pages/builds" && return; sleep $((n * 15)); done
  return 1
}

giro "$@"; exit
