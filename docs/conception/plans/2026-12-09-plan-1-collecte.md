# LBC-SWIPE — Plan 1 : collecte, fichier chiffré, publication

> **Pour les agents :** sous-compétence obligatoire : `superpowers:subagent-driven-development` (recommandé) ou `superpowers:executing-plans`. Les étapes utilisent des cases `- [ ]`.

**Objectif :** un script sur le Mac récupère les dons de Toulouse via `leboncoin-cdp` (vrai Chrome), produit `annonces.json`, le chiffre et le publie sur GitHub Pages.

**Architecture :** paquet Python `collecte/` en petites fonctions pures (normaliser, fusionner, chiffrer) autour d'une fonction qui pilote `leboncoin-cdp` (recherche page 1, puis détails des seules nouvelles annonces). Le fichier chiffré `site/annonces.enc.json` est poussé ; une Action le publie. L'app (PWA) est un autre plan : elle ne dépend que du format du fichier.

**Stack :** Python 3.13 (uv), `leboncoin-cdp` (Node, cloné hors du dépôt), `cryptography`, pytest ; Node (déjà présent) pour le test d'interopérabilité WebCrypto ; launchd ; GitHub Actions + Pages.

**Spec :** `docs/conception/2026-12-09-conception.md`

## Contraintes globales
- Dons (filtre `donation=1`), Toulouse et rayon 20 km ; remise en main propre.
- Rythme : deux exécutions par jour, une seule page de recherche, détails des nouvelles annonces seulement, pause entre annonces, sans proxy. Aucune couche d'évasion ajoutée (anti-but). Face à un captcha, personne ne le contourne : le passage échoue et rien n'est écrasé.
- `annonces.json` : id, titre, description, photos, ville, date, lien. Ni nom ni coordonnées du donneur.
- Les photos restent sur Leboncoin (liens, pas de copie).
- Dépôt public : le fichier publié est chiffré (AES-GCM, phrase secrète), jamais en clair.
- Jamais sur GitHub : journaux, captures, comptes, jetons, chemins personnels, dumps non filtrés (voir `.gitignore`).
- Français pour textes et messages de commit ; `main` propre, travail sur `mac/collecte`.

## Revue ciblée (cas non couverts par la spec)
1. **Blocage ou captcha en cours de collecte** (personne devant l'écran) : délai dépassé, données existantes gardées, sortie en erreur, rien d'écrasé. → Tasks 4 et 6.
2. **Recherche qui renvoie 0 annonce** (panne, pas fin des dons) : ne jamais remplacer le fichier par une liste vide. → Task 6.
3. **Annonce sans photo ou sans description** : normalisée quand même, sans plantage. → Task 2.
4. **Numéro ou e-mail écrit dans la description** : masqué. → Task 2.
5. **Mauvaise phrase secrète ou fichier altéré, emoji et accents dans les titres** : déchiffrement refusé / aller-retour exact. → Task 5.

---

### Task 1 : Essai jetable (FAIT le 09/12/2026)

Résultats dans `docs/conception/resultats-plan-1.md` : `lbc` bloqué par DataDome ; `leboncoin-cdp` OK (35 annonces avec photos, descriptions par page de détail). Source retenue : `leboncoin-cdp`. Reste à régler : environnement Python (`uv venv --python 3.13`, `uv pip install cryptography pytest`, déjà fait) et le test d'affichage des photos depuis une autre page, repris dans la Task 7.

### Task 2 : Normaliser une annonce

**Files :**
- Create : `pyproject.toml`, `collecte/__init__.py`, `collecte/modele.py`
- Test : `tests/test_modele.py`

**Interfaces :**
- Produces : `normaliser(brut: dict, description: str, aujourdhui: str) -> dict`. `brut` est une annonce du JSON brut de `leboncoin-cdp` (`list_id`, `subject`, `url`, `images.urls_large` sinon `images.urls`, `location.city`, `location.zipcode`, `first_publication_date` sinon `index_date`). Résultat : exactement les clés `id: str`, `titre: str`, `texte: str` (la description passée, contacts masqués), `photos: list[str]`, `ville: str` (`"Toulouse 31100"`), `date: str`, `lien: str`, `vu: str` (= `aujourdhui`, ISO `YYYY-MM-DD`).
- Produces : `masquer_contacts(texte: str) -> str` remplace tout numéro de téléphone français et toute adresse e-mail par `[contact masqué]`.

- [ ] **Étape 1 : tests** : `test_normaliser_garde_les_champs` (annonce brute minimale en dict : `list_id=123` → `"123"`, ville `"Toulouse 31100"`), `test_normaliser_sans_photo_ni_texte` (pas de `images`, description vide → `photos == []`, `texte == ""`, pas d'exception), `test_pas_de_donnees_du_donneur` (le dict n'a que les 8 clés ; `owner` et `has_phone` du brut n'y passent pas), `test_masquer_contacts` (`"appelez le 06 12 34 56 78 ou a@b.fr"` → les deux remplacés ; `"2 chaises, 40 cm"` inchangé).
- [ ] **Étape 2 : lancer, constater l'échec** : `.venv/bin/pytest tests/test_modele.py -v` → échec « normaliser non défini ».
- [ ] **Étape 3 : implémenter** `normaliser` et `masquer_contacts` dans `collecte/modele.py` (expressions régulières ; `pyproject.toml` déclare `cryptography` et `pytest`).
- [ ] **Étape 4 : lancer, constater la réussite** : 4 tests verts.
- [ ] **Étape 5 : commit** : `feat: normalisation des annonces`.

### Task 3 : Fusionner les nouveautés

**Files :**
- Create : `collecte/etat.py`
- Test : `tests/test_etat.py`

**Interfaces :**
- Consumes : dicts de la Task 2.
- Produces : `ids_connus(existantes: list[dict]) -> set[str]` (les `id` déjà gardés).
- Produces : `fusionner(existantes: list[dict], recentes: list[dict], aujourdhui: str, jours_max: int = 14) -> list[dict]` : une annonce par `id` ; une annonce revue met à jour `vu` et ses champs ; une annonce non revue depuis plus de `jours_max` jours disparaît (choix de ma part : 14 jours) ; tri par `date` décroissante.

- [ ] **Étape 1 : tests** : `test_ajoute_les_nouvelles`, `test_pas_de_doublon` (même id deux fois → une entrée), `test_retire_les_trop_anciennes` (`vu` = 15 jours avant → retirée ; 13 jours → gardée), `test_tri_par_date_decroissante`, `test_ids_connus`.
- [ ] **Étape 2 : lancer, constater l'échec** : `.venv/bin/pytest tests/test_etat.py -v`.
- [ ] **Étape 3 : implémenter** `fusionner` dans `collecte/etat.py` (dictionnaire par id, `datetime.date.fromisoformat`).
- [ ] **Étape 4 : lancer, constater la réussite.**
- [ ] **Étape 5 : commit** : `feat: fusion des annonces`.

### Task 4 : Piloter `leboncoin-cdp`

**Files :**
- Create : `collecte/recherche.py`, `collecte/config.py`
- Test : `tests/test_recherche.py`

**Interfaces :**
- Consumes : `normaliser`, `ids_connus` (Tasks 2 et 3).
- Produces : `config.py` : `URL_RECHERCHE = "https://www.leboncoin.fr/recherche?donation=1&locations=Toulouse__43.6045_1.4442_20000&sort=time&order=desc"` (rayon 20 km, ma proposition), `DOSSIER_CDP` (variable `LBC_CDP_DIR`, défaut `~/.local/share/lbc-swipe/leboncoin-cdp`), `PAUSE_MS = 3000`, `DELAI_MAX_S = 600`.
- Produces : `collecter(lancer, connus: set[str], aujourdhui: str, travail: Path) -> tuple[list[dict], bool]`. `lancer(args: list[str]) -> int` est injecté (le vrai appelle `node <DOSSIER_CDP>/scripts/leboncoin.mjs` avec `DELAI_MAX_S`). Déroulé : (1) `scrape --query URL_RECHERCHE --max-pages 1 --search-only --save-raw --output-dir travail` ; lit `travail/raw_*.json` ; (2) pour les annonces dont l'`id` n'est pas dans `connus`, écrit `travail/nouvelles.json` (liste de `{"url": …}`) puis `scrape … --details-only --output nouvelles --rate-limit PAUSE_MS` ; lit `travail/details_nouvelles.json` ; (3) renvoie les annonces nouvelles normalisées (description comprise) et `complet`. `complet = False` si un `lancer` rend un code non nul (dont délai dépassé, captcha non résolu), si le fichier brut manque, ou si `failed_nouvelles.json` existe.
- Les annonces déjà connues ne sont pas renvoyées ; la fusion (Task 3) les met à jour avec `vu`.

- [ ] **Étape 1 : tests** avec un `lancer` factice qui dépose des fichiers préparés dans `travail` : `test_ne_detaille_que_les_nouvelles` (2 annonces dont 1 connue → le deuxième appel ne reçoit que l'autre), `test_photos_viennent_du_brut` (photos du brut, description des détails), `test_code_non_nul_donne_incomplet` (échec de la recherche → `([], False)` sans second appel), `test_detail_en_echec_donne_incomplet`, `test_aucune_nouvelle` (pas de second appel, `complet is True`).
- [ ] **Étape 2 : lancer, constater l'échec.**
- [ ] **Étape 3 : implémenter** `collecter` ; le vrai `lancer` (`subprocess.run` avec `timeout=DELAI_MAX_S`, `timeout` = code 1) est fourni par `__main__` (Task 6), jamais ici.
- [ ] **Étape 4 : lancer, constater la réussite.**
- [ ] **Étape 5 : commit** : `feat: pilotage de leboncoin-cdp`.

### Task 5 : Chiffrer le fichier (compatible navigateur)

**Files :**
- Create : `collecte/chiffrer.py`, `tests/interop/dechiffrer.mjs`
- Test : `tests/test_chiffrer.py`

**Interfaces :**
- Produces : `chiffrer(annonces: list[dict], phrase: str) -> dict` renvoie `{"v": 1, "iter": 600000, "salt": b64, "iv": b64, "data": b64}` ; PBKDF2-HMAC-SHA256 (600 000 tours, sel 16 octets) → clé AES-256-GCM, IV 12 octets ; `data` = texte chiffré suivi de l'étiquette GCM (disposition de WebCrypto) ; clair = `json.dumps(annonces, ensure_ascii=False)` en UTF-8.
- Produces : `dechiffrer(fichier: dict, phrase: str) -> list[dict]` (pour les tests et les contrôles).
- Produces : `tests/interop/dechiffrer.mjs` : script Node (`globalThis.crypto.subtle`) qui lit `argv[2]` (fichier) et la phrase dans `LBC_PHRASE`, affiche le JSON clair. C'est la référence de ce que fera l'app.

- [ ] **Étape 1 : tests** : `test_aller_retour` (titre avec accents, « œ » et emoji → identique), `test_mauvaise_phrase` (lève `cryptography.exceptions.InvalidTag`), `test_fichier_altere` (un octet de `data` modifié → `InvalidTag`), `test_deux_chiffrements_differents` (sel et IV neufs à chaque appel), `test_lisible_par_webcrypto` (appelle `node tests/interop/dechiffrer.mjs` sur un fichier temporaire, compare la sortie ; ignoré avec `pytest.skip` si `node` absent).
- [ ] **Étape 2 : lancer, constater l'échec.**
- [ ] **Étape 3 : implémenter** `chiffrer` et `dechiffrer` avec `cryptography` (`PBKDF2HMAC`, `AESGCM`) ; écrire `dechiffrer.mjs`.
- [ ] **Étape 4 : lancer, constater la réussite** : `.venv/bin/pytest tests/test_chiffrer.py -v`, 5 verts (ou 4 + 1 ignoré).
- [ ] **Étape 5 : commit** : `feat: chiffrement compatible WebCrypto`.

### Task 6 : Commande de collecte (assemblage)

**Files :**
- Create : `collecte/__main__.py`, `collecte/stockage.py`
- Test : `tests/test_principal.py`

**Interfaces :**
- Consumes : `collecter`, `ids_connus`, `fusionner`, `chiffrer`/`dechiffrer`, `config`.
- Produces : `stockage.lire(chemin: Path, phrase: str) -> list[dict]` (liste vide si le fichier n'existe pas) et `stockage.ecrire(chemin: Path, annonces: list[dict], phrase: str) -> None`.
- Produces : `principal(lancer, phrase: str, chemin: Path, aujourdhui: str, travail: Path) -> int` : code de sortie `0` = fichier mis à jour, `1` = collecte incomplète ou vide, fichier **non** modifié. `python -m collecte` lit la phrase dans la variable `LBC_PHRASE`, sinon dans le Trousseau macOS (`security find-generic-password -s lbc-swipe -w`), et écrit `site/annonces.enc.json`.

- [ ] **Étape 1 : tests** : `test_met_a_jour_le_fichier`, `test_ne_remplace_pas_par_du_vide` (0 annonce → code 1, fichier identique octet pour octet), `test_blocage_garde_l_existant` (`complet=False`, par exemple captcha → code 1, fichier identique), `test_garde_les_anciennes_annonces_si_succes`.
- [ ] **Étape 2 : lancer, constater l'échec.**
- [ ] **Étape 3 : implémenter** `stockage` et `principal` ; journal dans `logs/collecte.log` (ignoré), sans aucune annonce dedans, seulement nombre d'annonces et code de sortie.
- [ ] **Étape 4 : lancer toute la suite** : `.venv/bin/pytest -q` → tout vert.
- [ ] **Étape 5 : commit** : `feat: commande de collecte`.

### Task 7 : Publication sur Pages et planification

**Files :**
- Create : `.github/workflows/pages.yml`, `site/index.html` (page provisoire d'une ligne), `scripts/publier.sh`, `scripts/fr.serendippo.lbc-swipe.plist`, `docs/conception/mise-en-route.md`
- Modify : `.gitignore` (garder `site/annonces.enc.json` suivi ; rien d'autre sous `site/` à part le futur code de l'app)

**Interfaces :**
- Consumes : `python -m collecte` (Task 6).
- Produces : `scripts/publier.sh` : lance la collecte ; si code `0` et fichier modifié, `git add site/annonces.enc.json && git commit -m "data: mise à jour" && git push` ; sinon n'envoie rien. L'Action déploie `site/` sur GitHub Pages à chaque push sur `main`.
- Produces : modèle launchd lancé deux fois par jour (8 h 30 et 18 h 30), sans chemin personnel dans le dépôt (le chemin réel est mis dans `~/Library/LaunchAgents` à la main, voir `mise-en-route.md`).

- [ ] **Étape 1 : écrire le workflow** `pages.yml` (actions officielles `configure-pages`, `upload-pages-artifact` de `site/`, `deploy-pages`).
- [ ] **Étape 2 : écrire `publier.sh`** avec `set -e` ; vérifier à vide : `bash scripts/publier.sh` sur un faux dépôt local (variable `LBC_DRY=1` : tout sauf `git push`). Attendu : aucun push si le code de sortie est 1.
- [ ] **Étape 3 : écrire le modèle launchd** et `mise-en-route.md` (créer le dépôt public, activer Pages « GitHub Actions », mettre la phrase secrète dans le Trousseau, copier le plist, `launchctl load`).
- [ ] **Étape 4 : tester l'affichage d'une photo depuis une page d'un autre site (hotlink), puis première publication réelle** (après accord de l'utilisateur : dépôt public et premier envoi) ; vérifier que l'URL Pages sert `annonces.enc.json` et que `node tests/interop/dechiffrer.mjs` le lit avec la bonne phrase.
- [ ] **Étape 5 : commit** : `ci: publication Pages et planification`.

---

## Après ce plan
Plan 2 : l'app PWA (variantes d'interface, glisser, favoris, déchiffrement dans le navigateur), conçu à part.

## Auto-relecture
- Couverture de la spec : collecte (T1 faite, T4), format pivot sans coordonnées (T2), nouveautés (T3), chiffrement WebCrypto (T5), publication Pages et deux passages par jour (T7), photos non copiées (T2, T1 étape 4), rayon (T4 `config`). L'app est hors plan, annoncé.
- Choix de ma part, à corriger si besoin : rayon 20 km, une seule page de recherche, pause de 3 s entre détails, délai maximal 10 min par passage, annonces gardées 14 jours, masquage des numéros et e-mails, 8 h 30 et 18 h 30.
