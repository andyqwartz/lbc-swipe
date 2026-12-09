import json

from collecte.chiffrer import dechiffrer
from collecte.lancement import lancer_reel
from collecte.principal import principal
from collecte.stockage import ecrire, lire
from tests.faux import Faux

PHRASE = "phrase"


def ancienne(i="9", vu="2026-12-08"):
    return {"id": i, "titre": "ancienne", "texte": "", "photos": [], "ville": "Toulouse 31000",
            "date": "2026-12-08 10:00:00", "lien": "https://x/9", "vu": vu}


def test_stockage_fichier_absent(tmp_path):
    assert lire(tmp_path / "absent.json", PHRASE) == []


def test_met_a_jour_le_fichier(tmp_path):
    chemin = tmp_path / "a.enc.json"
    assert principal(Faux([1, 2]), PHRASE, chemin, "2026-12-10", tmp_path / "t") == 0
    assert {a["id"] for a in lire(chemin, PHRASE)} == {"1", "2"}
    assert "Objet" not in chemin.read_text()  # rien en clair


def test_garde_les_anciennes_annonces_si_succes(tmp_path):
    chemin = tmp_path / "a.enc.json"
    ecrire(chemin, [ancienne()], PHRASE)
    assert principal(Faux([1]), PHRASE, chemin, "2026-12-10", tmp_path / "t") == 0
    assert {a["id"] for a in lire(chemin, PHRASE)} == {"1", "9"}


def test_annonce_revue_est_prolongee(tmp_path):
    chemin = tmp_path / "a.enc.json"
    ecrire(chemin, [ancienne("1", vu="2026-11-01")], PHRASE)
    assert principal(Faux([1]), PHRASE, chemin, "2026-12-10", tmp_path / "t") == 0
    assert [a["vu"] for a in lire(chemin, PHRASE)] == ["2026-12-10"]


def _intact(tmp_path, faux):
    chemin = tmp_path / "a.enc.json"
    ecrire(chemin, [ancienne()], PHRASE)
    avant = chemin.read_bytes()
    assert principal(faux, PHRASE, chemin, "2026-12-10", tmp_path / "t") == 1
    assert chemin.read_bytes() == avant


def test_ne_remplace_pas_par_du_vide(tmp_path):
    _intact(tmp_path, Faux([]))


def test_blocage_garde_l_existant(tmp_path):
    _intact(tmp_path, Faux([1], code1=1))


def test_lancer_reel_code_et_delai():
    assert lancer_reel([], commande=["true"], delai_s=5) == 0
    assert lancer_reel([], commande=["false"], delai_s=5) != 0
    assert lancer_reel([], commande=["sleep", "5"], delai_s=0.3) == 1  # délai dépassé (captcha sans humain)


def test_sans_changement_le_fichier_n_est_pas_reecrit(tmp_path):
    chemin = tmp_path / "a.enc.json"
    faux = Faux([1])
    assert principal(faux, PHRASE, chemin, "2026-12-10", tmp_path / "t1") == 0
    avant = chemin.read_bytes()
    assert principal(Faux([1]), PHRASE, chemin, "2026-12-10", tmp_path / "t2") == 0
    assert chemin.read_bytes() == avant  # sel et IV aléatoires : une réécriture changerait tout
