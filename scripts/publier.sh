#!/bin/bash
# Un passage : collecte, puis envoi du fichier chiffré seulement s'il a changé.
# LBC_DRY=1 : tout sauf `git push`. LBC_PYTHON : interpréteur (tests).
set -euo pipefail
cd "$(dirname "$0")/.."
PY="${LBC_PYTHON:-.venv/bin/python}"

"$PY" -m collecte   # code 1 (blocage, captcha, page vide) : on s'arrête ici, rien n'est envoyé

if git diff --quiet -- site/annonces.enc.json && [ -n "$(git ls-files site/annonces.enc.json)" ]; then
  exit 0
fi
git add site/annonces.enc.json
git commit -q -m "data: mise à jour"
[ "${LBC_DRY:-0}" = 1 ] || git push -q
