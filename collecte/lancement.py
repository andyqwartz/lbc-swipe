"""Lancement réel de leboncoin-cdp (Node), avec un délai maximal."""
import subprocess

from .config import DELAI_MAX_S, DOSSIER_CDP


def lancer_reel(args: list[str], commande: list[str] | None = None, delai_s: float = DELAI_MAX_S) -> int:
    commande = commande or ["node", str(DOSSIER_CDP / "scripts" / "leboncoin.mjs")]
    try:
        return subprocess.run(commande + args, timeout=delai_s).returncode
    except subprocess.TimeoutExpired:  # par exemple un captcha sans personne pour le résoudre
        return 1
