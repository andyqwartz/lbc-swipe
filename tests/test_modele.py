from collecte.modele import masquer_contacts, normaliser


def brut(**surcharges):
    base = {
        "list_id": 123,
        "subject": "Table en bois",
        "url": "https://www.leboncoin.fr/ad/ameublement/123",
        "images": {
            "urls": ["https://img.example/p1.jpg", "https://img.example/p2.jpg"],
            "urls_large": ["https://img.example/g1.jpg", "https://img.example/g2.jpg"],
        },
        "location": {"city": "Toulouse", "zipcode": "31100"},
        "first_publication_date": "2026-12-09 16:59:46",
        "index_date": "2026-12-09 17:10:00",
        "owner": {"user_id": "abc", "name": "Jean D."},
        "has_phone": True,
    }
    base.update(surcharges)
    return base


CLES = {"id", "titre", "texte", "photos", "ville", "date", "lien", "vu"}


def test_normaliser_garde_les_champs():
    a = normaliser(brut(), "Belle table", "2026-12-10")
    assert a["id"] == "123"
    assert a["titre"] == "Table en bois"
    assert a["texte"] == "Belle table"
    assert a["photos"] == ["https://img.example/g1.jpg", "https://img.example/g2.jpg"]
    assert a["ville"] == "Toulouse 31100"
    assert a["date"] == "2026-12-09 16:59:46"
    assert a["lien"] == "https://www.leboncoin.fr/ad/ameublement/123"
    assert a["vu"] == "2026-12-10"


def test_normaliser_sans_photo_ni_texte():
    a = normaliser(brut(images=None), "", "2026-12-10")
    assert a["photos"] == []
    assert a["texte"] == ""
    b = normaliser(brut(images={}), "", "2026-12-10")
    assert b["photos"] == []


def test_pas_de_donnees_du_donneur():
    a = normaliser(brut(), "x", "2026-12-10")
    assert set(a) == CLES
    assert "Jean" not in str(a) and "abc" not in str(a)


def test_masquer_contacts():
    t = masquer_contacts("appelez le 06 12 34 56 78 ou a@b.fr")
    assert "06 12" not in t and "a@b.fr" not in t
    assert t.count("[contact masqué]") == 2
    assert masquer_contacts("2 chaises, 40 cm") == "2 chaises, 40 cm"
