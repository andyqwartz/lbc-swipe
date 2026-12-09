from collecte.etat import fusionner, ids_connus


def ann(i, date="2026-12-09 10:00:00", vu="2026-12-09", titre="t"):
    return {"id": i, "titre": titre, "texte": "", "photos": [], "ville": "Toulouse 31000",
            "date": date, "lien": f"https://x/{i}", "vu": vu}


def test_ajoute_les_nouvelles():
    r = fusionner([ann("1")], [ann("2")], "2026-12-09")
    assert {a["id"] for a in r} == {"1", "2"}


def test_pas_de_doublon_et_mise_a_jour_de_vu():
    r = fusionner([ann("1", vu="2026-12-01")], [ann("1", vu="2026-12-09", titre="neuf")], "2026-12-09")
    assert len(r) == 1
    assert r[0]["vu"] == "2026-12-09" and r[0]["titre"] == "neuf"


def test_retire_les_trop_anciennes():
    r = fusionner([ann("vieille", vu="2026-11-24"), ann("recente", vu="2026-11-26")], [], "2026-12-09")
    assert [a["id"] for a in r] == ["recente"]  # 15 jours retirée, 13 jours gardée


def test_tri_par_date_decroissante():
    r = fusionner([ann("a", date="2026-12-01 10:00:00")], [ann("b", date="2026-12-08 10:00:00")], "2026-12-09")
    assert [a["id"] for a in r] == ["b", "a"]


def test_ids_connus():
    assert ids_connus([ann("1"), ann("2")]) == {"1", "2"}


def test_les_annonces_revues_restent():
    r = fusionner([ann("ancienne", vu="2026-11-01")], [], "2026-12-09", revues={"ancienne"})
    assert [a["id"] for a in r] == ["ancienne"]
    assert r[0]["vu"] == "2026-12-09"
