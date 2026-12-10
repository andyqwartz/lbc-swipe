import os
from pathlib import Path

URL_RECHERCHE = "https://www.leboncoin.fr/recherche?donation=1&locations=Toulouse__43.6045_1.4442_20000&sort=time&order=desc"
DOSSIER_CDP = Path(os.environ.get("LBC_CDP_DIR", "~/.local/share/lbc-swipe/leboncoin-cdp")).expanduser()
PAGES = int(os.environ.get("LBC_PAGES", "3"))  # 35 annonces par page ; LBC_PAGES=6 pour un passage plus long
PAUSE_MS = 3000
DELAI_MAX_S = 1200  # trois pages + environ 105 descriptions au premier passage
