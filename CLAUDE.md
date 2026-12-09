# Consignes pour Claude — LBC-SWIPE

Web app « swipe » (iPhone, Android, desktop) pour trier les annonces de dons d'une catégorie de petites annonces, autour de Toulouse uniquement, remise en main propre.
Droite = favori, gauche = écarté, lien vers l'annonce d'origine pour contacter le vendeur.

## Décisions de départ (à confirmer au brainstorm)
- Hébergement : GitHub Pages + Actions (gratuit), pas de serveur.
- Collecte : émulateur Android sur le Mac, envoi ponctuel des données vers GitHub. Rythme lent pour ne pas être signalé.
- Les images et la description des annonces sont essentielles.
- Identité visuelle : violet Serendippo. L'interface n'est pas forcément un tinder strict : proposer des variantes.
- Conventions : celles des autres projets Serendippo (memory-bank local, plans, petites étapes testées).

## Conventions
- Explique en français simple. Décide les choix techniques, une ligne d'explication, avance. Pas de surconstruction.
- Méthode : conception validée → plan dans `docs/conception/plans/` → petites étapes testées → court bilan.
- `main` reste propre ; une copie de travail par sujet (`mac/<sujet>`).
- Dépôt privé tant que rien n'est décidé. Jamais sur GitHub : journaux, captures, comptes, mots de passe, jetons, chemins personnels, dumps d'annonces non filtrés.
- Les notes locales vont dans `memory-bank/` (ignoré) : projectbrief, productContext, activeContext, systemPatterns, techContext, progress, projectIntelligence.
