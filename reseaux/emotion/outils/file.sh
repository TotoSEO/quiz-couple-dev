#!/bin/bash
# Rend plusieurs vidéos à la suite (son, image, contrôle) : bash outils/file.sh e01 e02 … — à lancer en arrière-plan.
# Une étape qui échoue s'écrit ECHEC au journal : une vidéo jamais fabriquée n'a aucune ligne ERREUR à compter.
cd "$(dirname "$0")/.." || exit 1
for i in "$@"; do
  j=".travail/rendu-$i.log" etape=''
  : > "$j"
  for e in son rendu controle revue; do
    node scripts/v.mjs "$e" "$i" >> "$j" 2>&1 || { etape=$e; [ "$e" = controle ] || break; }
  done
  n=$(grep -cE '^ERREUR' "$j")
  if [ -n "$etape" ] && [ "$n" = 0 ]; then echo "$(date +%H:%M) $i ECHEC ($etape)" >> .travail/file.log
  else echo "$(date +%H:%M) $i $n erreur(s)" >> .travail/file.log; fi
done
