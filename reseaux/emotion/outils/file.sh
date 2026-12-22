#!/bin/bash
# Rend plusieurs vidéos à la suite (son, image, contrôle) : bash outils/file.sh e01 e02 … — à lancer en arrière-plan.
cd "$(dirname "$0")/.." || exit 1
for i in "$@"; do
  { node scripts/v.mjs son "$i" && node scripts/v.mjs rendu "$i" && node scripts/v.mjs controle "$i"; node scripts/v.mjs revue "$i"; } > ".travail/rendu-$i.log" 2>&1
  echo "$(date +%H:%M) $i $(grep -cE '^ERREUR' ".travail/rendu-$i.log") erreur(s)" >> .travail/file.log
done
