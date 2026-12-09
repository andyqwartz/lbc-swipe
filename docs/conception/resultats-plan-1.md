# Résultats — plan 1, tâche 1 (essais de collecte)

Date : 2026-12-09, depuis le Mac de l'utilisateur (IP résidentielle). Aucun texte d'annonce n'est conservé ici.

## Essai A — `lbc` 1.2.1 (client sans navigateur) : échec
- Blocage DataDome (HTTP 403) dès la recherche, après les 5 nouvelles tentatives internes. Aucune annonce reçue.
- Cohérent avec l'issue publique `etienne-hd/lbc#28` (blocage généralisé depuis le 03/12/2026).
- Pas de nouvel essai.

## Essai B — `maxgfr/leboncoin-cdp` 1.7.2 (vrai Chrome, profil séparé) : réussi
Code relu avant usage : zéro dépendance, ne contacte que `www.leboncoin.fr` et `127.0.0.1`, attend l'humain face à un captcha (ne le contourne pas). Cloné hors du dépôt, dans `~/.local/share/lbc-swipe/leboncoin-cdp`.

- URL de recherche valable : `https://www.leboncoin.fr/recherche?donation=1&locations=Toulouse__43.6045_1.4442_20000&sort=time&order=desc`. (`category=1000` et `/c/dons` donnent une 404 : ce n'est pas un blocage.)
- 35 annonces en une page, toutes à Toulouse (31000, 31100, 31200, 31300, 31400, 31500…), prix vide (= don), 35/35 avec photos. Pas de captcha.
- Les 35 annonces couvrent environ 22 h (08/12 18 h → 09/12 17 h UTC), soit environ 38 dons par jour : deux passages par jour tiennent dans une page.
- La **description est vide dans la liste**. Elle se lit sur la page de chaque annonce (`--details-only`), environ 1,3 s par annonce, testé sur 2 annonces (descriptions de 532 et 56 caractères).
- Les **photos** n'existent que dans le JSON brut de la première page (`--save-raw` : `images.urls`, `urls_large`) ; le lecteur de détail les écarte. D'où : page 1 seulement, détails seulement pour les nouvelles annonces.
- Au total pour tout l'essai : 5 chargements de recherche (dont 3 en 404 à cause de mes URL) et 2 pages de détail.

## Décision
Source retenue : `leboncoin-cdp` (plan B). Le plan 1 est adapté en conséquence (tâches 2 et 4).
Restent à vérifier : l'affichage des photos depuis une autre page (hotlink) ; le comportement quand un captcha apparaît pendant un passage automatique (personne devant l'écran).

Les fichiers de test (`~/.local/share/lbc-swipe/out/` et `out-dons/`) contiennent de vrais textes d'annonces : à supprimer à la main.

## Mise à jour — trois pages
Essai : une recherche par page (`&page=2`, `&page=3`) renvoie 35 annonces chacune, toutes avec photos, 105 ids distincts. `--max-pages 3` en une fois ne garde les photos que pour la page 1 : à éviter.
