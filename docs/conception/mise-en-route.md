# Mise en route (une seule fois)

Rien de tout cela n'est fait : chaque point demande l'accord de l'utilisateur.

1. **Brique de collecte** : `git clone --depth 1 https://github.com/maxgfr/leboncoin-cdp.git ~/.local/share/lbc-swipe/leboncoin-cdp` (déjà fait sur le Mac de l'utilisateur, version 1.7.2, code relu).
2. **Phrase secrète** : dans le Trousseau macOS, service `lbc-swipe` (`security add-generic-password -s lbc-swipe -a lbc -w`). Jamais dans un fichier, jamais dans le dépôt. La personne qui utilise l'app la reçoit à part (pas par le dépôt).
3. **Dépôt GitHub public** (Pages gratuit l'exige) : le fichier publié est chiffré. Pas de nom personnel dans le nom du dépôt.
4. **Pages** : Réglages du dépôt → Pages → Source « GitHub Actions ».
5. **Copie de travail dédiée sur `main`** pour les passages automatiques (le script pousse depuis la branche courante) ; y créer `.venv` (`uv venv --python 3.13 && uv pip install cryptography`).
6. **Passages automatiques** : copier `scripts/fr.serendippo.lbc-swipe.plist` dans `~/Library/LaunchAgents/`, remplacer `__DOSSIER__` (copie de travail) et `__HOME__`, puis `launchctl load ~/Library/LaunchAgents/fr.serendippo.lbc-swipe.plist`. Deux passages : 8 h 30 et 18 h 30. Une fenêtre Chrome s'ouvre pendant le passage.
7. **Premier passage à la main** : `bash scripts/publier.sh` ; vérifier que l'URL Pages sert `annonces.enc.json` et que `LBC_PHRASE=… node tests/interop/dechiffrer.mjs <fichier>` le lit.

## Si un passage échoue
- Journal : `logs/collecte.log` (une ligne par passage, `code=0` ou `code=1`, aucun texte d'annonce).
- `code=1` : blocage, captcha non résolu, ou page vide. Le fichier publié n'est pas touché. Ouvrir la fenêtre Chrome du scraper (profil `~/.lbc-scraper`) et résoudre le captcha à la main, puis relancer.
- Plusieurs jours de suite en échec : plan de repli (alertes e-mail), voir la conception.

## Installer l'application sur le téléphone
- **iPhone (Safari)** : ouvrir l'adresse de l'app, toucher Partager, puis « Sur l'écran d'accueil ».
- **Android (Chrome)** : ouvrir l'adresse de l'app, menu ⋮, puis « Installer l'application ».
- **Ordinateur** : ouvrir l'adresse dans le navigateur ; flèches ← → pour écarter ou garder.
- À la première ouverture, saisir la phrase secrète ; elle reste sur l'appareil.
- Hors ligne, les annonces gardées restent lisibles ; les photos viennent de Leboncoin et ne s'affichent qu'en ligne.
