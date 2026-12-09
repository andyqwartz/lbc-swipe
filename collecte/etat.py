"""Fusion des annonces déjà gardées avec celles du dernier passage."""
from datetime import date


def ids_connus(existantes: list[dict]) -> set[str]:
    return {a["id"] for a in existantes}


def fusionner(existantes: list[dict], recentes: list[dict], aujourdhui: str, jours_max: int = 14,
              revues: set[str] = frozenset()) -> list[dict]:
    par_id = {a["id"]: ({**a, "vu": aujourdhui} if a["id"] in revues else a) for a in existantes}
    for a in recentes:
        par_id[a["id"]] = a
    aujourdhui_d = date.fromisoformat(aujourdhui)
    gardees = [a for a in par_id.values() if (aujourdhui_d - date.fromisoformat(a["vu"])).days <= jours_max]
    return sorted(gardees, key=lambda a: a["date"], reverse=True)
