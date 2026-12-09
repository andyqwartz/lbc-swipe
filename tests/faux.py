import json
from pathlib import Path


def brut(i):
    return {"list_id": i, "subject": f"Objet {i}", "url": f"https://www.leboncoin.fr/ad/x/{i}",
            "images": {"urls_large": [f"https://img/{i}.jpg"]},
            "location": {"city": "Toulouse", "zipcode": "31000"},
            "first_publication_date": "2026-12-09 10:00:00"}


class Faux:
    """Faux `lancer` : dépose les fichiers que leboncoin-cdp déposerait."""

    def __init__(self, ids, code1=0, code2=0, reussis=None, echecs=False, sans_brut=False):
        self.ids, self.code1, self.code2 = ids, code1, code2
        self.reussis, self.echecs, self.sans_brut = reussis, echecs, sans_brut
        self.appels, self.urls_detail = [], None

    def __call__(self, args):
        self.appels.append(args)
        dossier = Path(args[args.index("--output-dir") + 1])
        if "--details-only" not in args:
            if self.code1 == 0 and not self.sans_brut:
                (dossier / "raw_search_x.json").write_text(json.dumps({"ads": [brut(i) for i in self.ids]}))
            return self.code1
        self.urls_detail = [d["url"] for d in json.loads((dossier / "nouvelles.json").read_text())]
        if self.code2 == 0:
            ok = self.urls_detail if self.reussis is None else [u for u in self.urls_detail if u in self.reussis]
            (dossier / "details_nouvelles.json").write_text(
                json.dumps([{"url": u, "description": f"desc {u[-1]}"} for u in ok]))
            if self.echecs:
                (dossier / "failed_nouvelles.json").write_text(json.dumps([{"url": "x", "error": "NO_AD_DATA"}]))
        return self.code2
