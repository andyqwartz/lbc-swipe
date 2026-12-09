"""Chiffrement de annonces.json, lisible par WebCrypto (PBKDF2-SHA256 + AES-256-GCM)."""
import base64
import json
import os

from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC

TOURS = 600_000


def _cle(phrase: str, sel: bytes, tours: int) -> bytes:
    kdf = PBKDF2HMAC(algorithm=hashes.SHA256(), length=32, salt=sel, iterations=tours)
    return kdf.derive(phrase.encode("utf-8"))


def chiffrer(annonces: list[dict], phrase: str) -> dict:
    sel, iv = os.urandom(16), os.urandom(12)
    clair = json.dumps(annonces, ensure_ascii=False).encode("utf-8")
    data = AESGCM(_cle(phrase, sel, TOURS)).encrypt(iv, clair, None)  # texte chiffré + étiquette GCM
    b64 = lambda b: base64.b64encode(b).decode("ascii")
    return {"v": 1, "iter": TOURS, "salt": b64(sel), "iv": b64(iv), "data": b64(data)}


def dechiffrer(fichier: dict, phrase: str) -> list[dict]:
    sel, iv, data = (base64.b64decode(fichier[k]) for k in ("salt", "iv", "data"))
    clair = AESGCM(_cle(phrase, sel, fichier["iter"])).decrypt(iv, data, None)
    return json.loads(clair.decode("utf-8"))
