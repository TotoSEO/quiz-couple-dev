#!/bin/bash
# Contrôle puis planche de plusieurs vidéos à la fois : bash outils/lot.sh e06 e07 [e08]
cd "$(dirname "$0")/.." || exit 1
npx tsc --noEmit 2>&1 | head -8
node outils/vite.mjs "$@" | grep -v "se lisent"
node outils/ordre.mjs "$@" | grep -v "dans l.ordre" || true
for i in "$@"; do (node scripts/v.mjs verif "$i" > ".travail/verif-$i.txt" 2>&1; grep -vE "^\s+at |^file:|^Node|^\s*\^|^$|Rien à signaler" ".travail/verif-$i.txt" | head -8; node scripts/v.mjs planche "$i" 24 > /dev/null 2> ".travail/planche-$i.err" || head -5 ".travail/planche-$i.err") & done; wait
