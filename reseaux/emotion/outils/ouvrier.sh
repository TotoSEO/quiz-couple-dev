#!/bin/bash
# Rend les vidéos de la liste .travail/file.txt, une par une (son, image, contrôle, planches de relecture) :
#   echo e13 >> .travail/file.txt ; bash outils/ouvrier.sh &   (deux ouvriers au plus)
cd "$(dirname "$0")/.." || exit 1
touch .travail/file.txt
while true; do
  i=$(flock .travail/file.lock bash -c 'head -1 .travail/file.txt; sed -i 1d .travail/file.txt')
  [ -z "$i" ] && { [ -f .travail/stop ] && exit 0; sleep 20; continue; }
  bash outils/file.sh "$i"
done
