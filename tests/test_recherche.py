from collecte.recherche import collecter
from tests.faux import Faux


def test_ne_detaille_que_les_nouvelles(tmp_path):
    f = Faux([1, 2])
    nouvelles, vus, complet = collecter(f, {"1"}, "2026-12-10", tmp_path)
    assert f.urls_detail == ["https://www.leboncoin.fr/ad/x/2"]
    assert [a["id"] for a in nouvelles] == ["2"]
    assert vus == {"1", "2"} and complet is True


def test_photos_du_brut_description_des_details(tmp_path):
    nouvelles, _, _ = collecter(Faux([7]), set(), "2026-12-10", tmp_path)
    assert nouvelles[0]["photos"] == ["https://img/7.jpg"]
    assert nouvelles[0]["texte"] == "desc 7"


def test_code_non_nul_donne_incomplet(tmp_path):
    f = Faux([1], code1=1)
    assert collecter(f, set(), "2026-12-10", tmp_path) == ([], set(), False)
    assert len(f.appels) == 1


def test_brut_absent_donne_incomplet(tmp_path):
    assert collecter(Faux([1], sans_brut=True), set(), "2026-12-10", tmp_path) == ([], set(), False)


def test_un_detail_en_echec_est_laisse_de_cote(tmp_path):
    f = Faux([1, 2], reussis={"https://www.leboncoin.fr/ad/x/2"}, echecs=True)
    nouvelles, vus, complet = collecter(f, set(), "2026-12-10", tmp_path)
    assert [a["id"] for a in nouvelles] == ["2"]
    assert complet is True


def test_tous_les_details_en_echec_donne_incomplet(tmp_path):
    f = Faux([1, 2], reussis=set(), echecs=True)
    assert collecter(f, set(), "2026-12-10", tmp_path) == ([], set(), False)


def test_code_detail_non_nul_donne_incomplet(tmp_path):
    assert collecter(Faux([1], code2=1), set(), "2026-12-10", tmp_path) == ([], set(), False)


def test_aucune_nouvelle(tmp_path):
    f = Faux([1])
    assert collecter(f, {"1"}, "2026-12-10", tmp_path) == ([], {"1"}, True)
    assert len(f.appels) == 1


def test_page_vide_est_incomplete(tmp_path):
    assert collecter(Faux([]), set(), "2026-12-10", tmp_path) == ([], set(), False)
