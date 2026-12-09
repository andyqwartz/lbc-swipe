"""python -m collecte : un passage. La phrase vient de LBC_PHRASE, sinon du Trousseau macOS."""
import os
import subprocess
import sys
import tempfile
from datetime import date
from pathlib import Path

from .lancement import lancer_reel
from .principal import principal

RACINE = Path(__file__).resolve().parent.parent
FICHIER = RACINE / "site" / "annonces.enc.json"
JOURNAL = RACINE / "logs" / "collecte.log"


def _phrase() -> str:
    if os.environ.get("LBC_PHRASE"):
        return os.environ["LBC_PHRASE"]
    r = subprocess.run(["security", "find-generic-password", "-s", "lbc-swipe", "-w"],
                       capture_output=True, text=True)
    if r.returncode != 0:
        sys.exit("Phrase secrète introuvable (LBC_PHRASE ou Trousseau, service lbc-swipe).")
    return r.stdout.strip()


def main() -> int:
    aujourdhui = date.today().isoformat()
    with tempfile.TemporaryDirectory() as travail:
        code = principal(lancer_reel, _phrase(), FICHIER, aujourdhui, Path(travail))
    JOURNAL.parent.mkdir(exist_ok=True)
    with JOURNAL.open("a") as f:  # jamais de contenu d'annonce dans le journal
        f.write(f"{aujourdhui} code={code}\n")
    return code


if __name__ == "__main__":
    sys.exit(main())
