"""Lecture et écriture du fichier chiffré."""
import json
import os
from pathlib import Path

from .chiffrer import chiffrer, dechiffrer


def lire(chemin: Path, phrase: str) -> list[dict]:
    if not chemin.exists():
        return []
    return dechiffrer(json.loads(chemin.read_text()), phrase)


def ecrire(chemin: Path, annonces: list[dict], phrase: str) -> None:
    chemin.parent.mkdir(parents=True, exist_ok=True)
    tmp = chemin.with_suffix(chemin.suffix + ".tmp")
    tmp.write_text(json.dumps(chiffrer(annonces, phrase)))
    os.replace(tmp, chemin)  # jamais de fichier à moitié écrit
