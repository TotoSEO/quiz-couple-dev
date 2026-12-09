#!/bin/bash
# Écrit puis contrôle un article japonais : bash verif.sh <slug interne>
# (textes/<slug interne>.py → data/blog/ja/<slug interne>.ts, puis les contrôles du site)
ICI=$(dirname "$(readlink -f "$0")")
DEPOT=$(git -C "$ICI" rev-parse --show-toplevel 2>/dev/null || echo /home/user/quiz-couple-dev)
id="$1"
(cd "$ICI" && python3 -I precheck.py "$id") | grep -v "^fin$"
python3 -I "$ICI/ecrire.py" "$DEPOT" "$id" || exit 1
cd "$DEPOT/static-site" || exit 1
node build/tics-redaction.mjs "../data/blog/ja/$id.ts" --detail 2>&1 | grep -E "^ok|^À REVOIR|ANNONCE|LONGUEURS|REPRISE|JUGEMENT|TIC|ROBOT|CREUX|EXCLAMATIONS|COURTE"
python3 -I "$ICI/gras.py" "../data/blog/ja/$id.ts"
node build/liens-supports.mjs "../data/blog/ja/$id.ts" | tail -n 3
