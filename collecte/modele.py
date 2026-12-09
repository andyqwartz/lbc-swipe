"""Mise en forme d'une annonce brute de leboncoin-cdp pour annonces.json."""
import re

MASQUE = "[contact masqué]"

_TEL = re.compile(r"(?<!\d)(?:(?:\+|00)33[\s.]?|0)[1-9](?:[\s.-]?\d{2}){4}(?!\d)")
_MAIL = re.compile(r"[\w.+-]+@[\w-]+(?:\.[\w-]+)+")


def masquer_contacts(texte: str) -> str:
    return _MAIL.sub(MASQUE, _TEL.sub(MASQUE, texte))


def normaliser(brut: dict, description: str, aujourdhui: str) -> dict:
    images = brut.get("images") or {}
    lieu = brut.get("location") or {}
    ville = " ".join(p for p in (lieu.get("city"), lieu.get("zipcode")) if p)
    return {
        "id": str(brut["list_id"]),
        "titre": brut.get("subject") or "",
        "texte": masquer_contacts(description or ""),
        "photos": list(images.get("urls_large") or images.get("urls") or []),
        "ville": ville,
        "date": brut.get("first_publication_date") or brut.get("index_date") or "",
        "lien": brut.get("url") or "",
        "vu": aujourdhui,
    }
