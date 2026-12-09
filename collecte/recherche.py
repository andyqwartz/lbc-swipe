"""Pilotage de leboncoin-cdp : recherche (page 1) puis détails des seules nouvelles annonces."""
import json
from pathlib import Path
from typing import Callable

from .config import PAUSE_MS, URL_RECHERCHE
from .modele import normaliser

Lancer = Callable[[list[str]], int]
ECHEC = ([], set(), False)


def collecter(lancer: Lancer, connus: set[str], aujourdhui: str, travail: Path):
    travail.mkdir(parents=True, exist_ok=True)
    dossier = str(travail)

    if lancer(["scrape", "--query", URL_RECHERCHE, "--max-pages", "1", "--search-only",
               "--save-raw", "--output-dir", dossier]) != 0:
        return ECHEC
    bruts = sorted(travail.glob("raw_*.json"))
    if not bruts:
        return ECHEC
    annonces = json.loads(bruts[-1].read_text()).get("ads") or []
    if not annonces:  # une page vide est une panne, pas la fin des dons
        return ECHEC

    vus = {str(a["list_id"]) for a in annonces}
    nouvelles = [a for a in annonces if str(a["list_id"]) not in connus]
    if not nouvelles:
        return [], vus, True

    (travail / "details_nouvelles.json").unlink(missing_ok=True)
    (travail / "failed_nouvelles.json").unlink(missing_ok=True)
    (travail / "nouvelles.json").write_text(json.dumps([{"url": a["url"]} for a in nouvelles]))
    if lancer(["scrape", "--query", URL_RECHERCHE, "--details-only", "--output", "nouvelles",
               "--rate-limit", str(PAUSE_MS), "--output-dir", dossier]) != 0:
        return ECHEC
    fichier = travail / "details_nouvelles.json"
    if not fichier.exists():
        return ECHEC
    descriptions = {d["url"]: d.get("description") or "" for d in json.loads(fichier.read_text())}
    if not descriptions:
        return ECHEC

    # Une annonce dont la page n'a pas pu être lue est laissée de côté : reprise au prochain passage.
    resultat = [normaliser(a, descriptions[a["url"]], aujourdhui) for a in nouvelles if a["url"] in descriptions]
    return resultat, vus, True
