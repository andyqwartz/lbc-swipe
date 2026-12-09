#!/bin/bash
# Prépare les passages automatiques (n'active rien) : copie de travail dédiée sur `main`, hors de ~/Documents
# (launchd n'a pas le droit d'y lire sans autorisation), environnement Python, plist prêt à copier.
set -euo pipefail
DEST="${LBC_COPIE:-$HOME/.local/share/lbc-swipe/copie-auto}"
DEPOT="$(git -C "$(dirname "$0")/.." remote get-url origin)"

[ -d "$DEST/.git" ] || git clone -q --branch main "$DEPOT" "$DEST"
git -C "$DEST" config user.name "andyqwartz"
git -C "$DEST" config user.email "141650489+andyqwartz@users.noreply.github.com"
git -C "$DEST" pull -q --ff-only
cd "$DEST"
[ -x .venv/bin/python ] || { uv venv -q --python 3.13 && uv pip install -q --python .venv/bin/python cryptography pytest; }
mkdir -p logs
sed -e "s|__DOSSIER__|$DEST|g" -e "s|__HOME__|$HOME|g" scripts/fr.serendippo.lbc-swipe.plist > logs/fr.serendippo.lbc-swipe.plist
plutil -lint logs/fr.serendippo.lbc-swipe.plist
.venv/bin/python -m pytest -q tests 2>&1 | tail -1
echo
echo "Prêt dans : $DEST"
echo "Pour activer (deux commandes) :"
echo "  cp \"$DEST/logs/fr.serendippo.lbc-swipe.plist\" ~/Library/LaunchAgents/"
echo "  launchctl load ~/Library/LaunchAgents/fr.serendippo.lbc-swipe.plist"
echo "Pour désactiver : launchctl unload ~/Library/LaunchAgents/fr.serendippo.lbc-swipe.plist"
