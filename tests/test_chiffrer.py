import base64
import json
import os
import shutil
import subprocess
from pathlib import Path

import pytest
from cryptography.exceptions import InvalidTag

from collecte.chiffrer import chiffrer, dechiffrer

DONNEES = [{"id": "1", "titre": "Chaise œuvre à l'été 🪑", "texte": "Très belle — état neuf", "photos": []}]


def test_aller_retour():
    assert dechiffrer(chiffrer(DONNEES, "phrase secrète"), "phrase secrète") == DONNEES


def test_format_du_fichier():
    f = chiffrer(DONNEES, "p")
    assert set(f) == {"v", "iter", "salt", "iv", "data"}
    assert f["v"] == 1 and f["iter"] == 600_000
    assert len(base64.b64decode(f["salt"])) == 16 and len(base64.b64decode(f["iv"])) == 12


def test_mauvaise_phrase():
    with pytest.raises(InvalidTag):
        dechiffrer(chiffrer(DONNEES, "bonne"), "mauvaise")


def test_fichier_altere():
    f = chiffrer(DONNEES, "p")
    brut = bytearray(base64.b64decode(f["data"]))
    brut[0] ^= 1
    f["data"] = base64.b64encode(bytes(brut)).decode()
    with pytest.raises(InvalidTag):
        dechiffrer(f, "p")


def test_deux_chiffrements_differents():
    a, b = chiffrer(DONNEES, "p"), chiffrer(DONNEES, "p")
    assert a["salt"] != b["salt"] and a["iv"] != b["iv"] and a["data"] != b["data"]


@pytest.mark.skipif(shutil.which("node") is None, reason="node absent")
def test_lisible_par_webcrypto(tmp_path: Path):
    fichier = tmp_path / "annonces.enc.json"
    fichier.write_text(json.dumps(chiffrer(DONNEES, "phrase secrète")))
    sortie = subprocess.run(
        ["node", "tests/interop/dechiffrer.mjs", str(fichier)],
        env={**os.environ, "LBC_PHRASE": "phrase secrète"},
        capture_output=True, text=True, check=True,
    )
    assert json.loads(sortie.stdout) == DONNEES
