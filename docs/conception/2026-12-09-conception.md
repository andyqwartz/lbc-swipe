# LBC-SWIPE — conception (à valider)

## But
Une personne qui prend beaucoup de dons veut trier vite les annonces « Dons » de Toulouse et environs, en main propre. Il doit voir la photo et la description tout de suite, garder ce qui l'intéresse, écarter le reste, puis ouvrir l'annonce d'origine pour écrire au donneur.

## Décision (09/12/2026)
Pas d'émulateur Android : l'appli Leboncoin le refuse dès l'ouverture. On utilise des briques GitHub existantes pour récupérer les annonces, après une recherche approfondie.

## Objectifs
- Trier des annonces en glissant : droite = favori, gauche = écarté.
- Photo en grand et description lisible tout de suite.
- Lien vers l'annonce d'origine pour contacter le donneur.
- Gratuit, sans serveur : GitHub Pages et Actions.
- Utilisable sur iPhone, Android et ordinateur.

## Hors périmètre
- Envoyer des messages depuis l'app (on passe par Leboncoin).
- Autre catégorie que Dons, autre zone que Toulouse et environs.
- Plusieurs utilisateurs avec comptes.

## Anti-buts
- Ajouter notre propre couche d'évasion de la protection anti-robot (proxys, rotation d'identités, empreintes truquées). On n'utilise que ce que les briques font déjà, à faible volume.
- Republier publiquement des annonces, photos ou coordonnées de donneurs.
- Une app lourde ou payante.

## Approches étudiées
1. **Émulateur Android** : refusé par l'appli. Abandonné.
2. **Client `etienne-hd/lbc`** : essayé le 09/12, **bloqué par DataDome (403)**. Abandonné (voir `resultats-plan-1.md`).
3. **`maxgfr/leboncoin-cdp` (retenu)** : Node, MIT, poussé le 02/12/2026, code relu. Pilote un vrai Chrome sur le Mac, profil séparé ; face à un captcha il attend l'humain. Essayé le 09/12 : 35 annonces avec photos, descriptions lues page par page. Peu de recul (2 étoiles) : à surveiller.
4. **Alertes e-mail officielles de Leboncoin + lecture IMAP (plan de repli)** : service proposé par Leboncoin. Moins fragile, mais extrait court et pas de description complète.
5. **Lien collé à la main** : complément éventuel, une annonce à la fois.
6. Services payants (Apify, Piloterr, ScrapeBadger…) : écartés, payants. Anciens dépôts (`tdurieux/leboncoin-api`, `pylbc`) : morts.

## Conception retenue
- **Collecte** : `leboncoin-cdp` (cloné hors du dépôt) sur le Mac. Recherche `donation=1`, Toulouse, rayon 20 km, tri récent, **trois pages** (une recherche par page, car les photos ne sont que dans le JSON brut de la page lue ; environ 105 dons). Puis lecture de la **description** sur la page des seules annonces nouvelles (elle manque dans la liste), avec pause entre annonces. Deux passages par jour (environ 38 dons par jour, 35 annonces par page), lancés par `launchd`. Si un captcha apparaît sans personne devant l'écran : le passage échoue au bout de 10 minutes, rien n'est écrasé. Si le vrai Chrome est lui aussi bloqué durablement : plan de repli (alertes e-mail).
- **Format pivot** : `annonces.json` (id, titre, description, photos, ville, date, lien). L'app ne connaît que ce fichier : la source peut changer sans toucher à l'interface. On ne garde ni nom ni coordonnées du donneur.
- **Publication** : le Mac envoie le JSON vers GitHub, Actions le publie sur Pages. Pages gratuit exige un dépôt public, donc le JSON est chiffré avec une phrase secrète (WebCrypto), lisible seulement dans l'app.
- **Photos** : l'app charge les images depuis Leboncoin, sans les copier ni les republier.
- **App** : PWA (iPhone, Android, desktop), HTML/CSS/JS sans serveur. Cartes plein écran, description dépliable, page Favoris, bouton « Ouvrir l'annonce ». Favoris et écartés mémorisés dans l'appareil (IndexedDB). Violet Serendippo ; deux ou trois variantes d'interface à comparer (cartes, grille à tri rapide, liste à photo dominante).
- **Rayon** : Toulouse et environs, réglé dans la recherche de la brique.

## À vérifier
- Fait le 09/12 : photos, descriptions, rayon et rythme (voir `resultats-plan-1.md`).
- Reste : les URL d'images se chargent-elles depuis un autre site (hotlink) ? Que se passe-t-il face à un captcha en passage automatique ?

## À régler
- Phrase secrète de chiffrement et sa transmission à l'ami.
- Compte GitHub qui porte le dépôt public.
