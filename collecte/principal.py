"""Un passage de collecte : 0 = fichier mis à jour, 1 = rien n'a été modifié."""
from pathlib import Path

from .etat import fusionner, ids_connus
from .recherche import Lancer, collecter
from .stockage import ecrire, lire


def principal(lancer: Lancer, phrase: str, chemin: Path, aujourdhui: str, travail: Path) -> int:
    existantes = lire(chemin, phrase)
    nouvelles, vus, complet = collecter(lancer, ids_connus(existantes), aujourdhui, travail)
    if not complet:
        return 1
    resultat = fusionner(existantes, nouvelles, aujourdhui, revues=vus)
    if resultat != existantes or not chemin.exists():
        ecrire(chemin, resultat, phrase)  # sinon le chiffrement aléatoire changerait le fichier pour rien
    return 0
