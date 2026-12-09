# LBC-SWIPE — conception de l'application (plan 2, à valider)

Suite de `2026-12-09-conception.md` (collecte et publication, plan 1). Ici : l'app que la personne ouvre sur son téléphone ou son ordinateur.

## But
Trier vite les dons de Toulouse : voir la photo en grand, lire la description si besoin, garder ou écarter, puis ouvrir l'annonce d'origine pour écrire au donneur.

## Décision
Interface **A, « Cartes »** (maquette : `docs/conception/maquettes/interface.html`). Une annonce à la fois, glisser à droite pour garder, à gauche pour écarter. Onglet « Gardées » avec le lien « Ouvrir l'annonce ». La planche (B) pourra venir plus tard comme mode de tri rapide, pas dans ce plan.

## Objectifs
- Fonctionne sur iPhone, Android et ordinateur, installable sur l'écran d'accueil (PWA), sans serveur.
- Lit `site/annonces.enc.json` (format du plan 1), le déchiffre dans l'appareil.
- Mémorise gardées et écartées sur l'appareil ; le tri survit aux mises à jour des annonces.
- Violet Serendippo (lavande `#B8A9D4`, violet `#4C1D95`, papier `#F5F0EB`, nuit `#1E1033`, mauve `#8A7F99`), Young Serif pour les titres, Hanken Grotesk pour le reste.

## Hors périmètre
- Comptes, synchronisation entre appareils (les gardées restent sur l'appareil où on les a gardées).
- Envoyer un message (on ouvre Leboncoin).
- Mode planche, mode fil.

## Anti-buts
- Copier ou republier photos et textes en clair. L'app ne contient que le fichier chiffré ; les photos se chargent depuis Leboncoin.
- Un geste qu'on ne peut pas défaire : écarter par erreur ne doit pas perdre une annonce.
- Des dépendances lourdes ou une étape de compilation.

## Comportement
- **Premier lancement** : demande la phrase secrète (« Phrase secrète », bouton « Ouvrir »). Mauvaise phrase : « Phrase incorrecte. Vérifiez-la et réessayez. » La phrase est gardée sur l'appareil (stockage local) pour ne pas la retaper.
- **Pile** : annonces ni gardées ni écartées, de la plus récente à la plus ancienne. Carte : photo, titre, ville · âge, « Lire la description » (déplie le texte et « Ouvrir l'annonce »). Plusieurs photos : un toucher sur la photo passe à la suivante, avec des points.
- **Glisser** : seuil de 110 px, tampon « Gardé » / « Écarté ». Boutons Écarter / Garder pour qui ne glisse pas. Clavier : flèches gauche et droite.
- **Annuler** : un bouton « Annuler » remet la dernière carte triée sur la pile (plusieurs fois de suite).
- **Gardées** : liste (miniature, titre, ville · date), « Ouvrir l'annonce » (nouvel onglet), « Retirer » (la carte repart dans la pile). Les gardées gardent une copie de l'annonce : elles restent là même quand l'annonce sort du fichier au bout de 14 jours.
- **Écartées** : seul l'identifiant est gardé (60 jours).
- **Mise à jour** : à l'ouverture et au retour sur l'app, rechargement du fichier chiffré ; les nouvelles annonces s'ajoutent à la pile, un message discret dit combien.
- **États** : pile vide « Tout est trié. Revenez après la prochaine mise à jour. » ; fichier introuvable ou réseau coupé « Impossible de charger les annonces. Réessayer » (les gardées restent lisibles hors ligne) ; photo en échec : fond lavande « Photo indisponible » (le lien reste utilisable).
- **Accessibilité** : cibles de 48 px, focus visible, mouvement réduit respecté, contrastes AA.

## Approches
1. **HTML/CSS/JS sans compilation, modules ES (retenue)** : correspond à la maquette, déploiement trivial sur Pages, rien à maintenir. Compromis : pas de composants, discipline sur les fichiers.
2. **Framework léger (Preact + Vite)** : plus confortable pour grossir, mais ajoute une étape de compilation et des dépendances pour une app de trois écrans.
3. **Application native** : écartée (lourde, payante pour iPhone).

## Mes choix (à corriger)
- Phrase gardée en stockage local de l'appareil, en clair : qui a l'appareil ouvert a la phrase. Risque jugé acceptable (les annonces sont déjà publiques sur Leboncoin) ; sinon il faudrait la retaper à chaque ouverture.
- Stockage des gardées et écartées dans IndexedDB.
- Hors ligne : service worker qui garde l'app et le dernier fichier chiffré.
- Polices installées dans le dépôt (Young Serif et Hanken Grotesk, licence OFL) pour fonctionner hors ligne : deux fichiers à télécharger, accord nécessaire.
- Icônes de l'app : à produire (violet, lettre ou objet simple).
- Tests : `node --test` pour la logique pure (pile, fusion des états, annuler, déchiffrement avec le même fichier que le plan 1) ; l'interface se vérifie dans un navigateur.

## Reste au constructeur
Découpage des modules, détails de style non montrés (page de la phrase secrète, message de mise à jour), nom et icône de l'app installée.
