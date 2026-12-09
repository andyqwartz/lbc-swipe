// Déchiffrement du fichier annonces.enc.json (format v1 du plan 1) avec WebCrypto.
export class ErreurChargement extends Error {
  /** @param {'reseau'|'phrase'|'format'} type */
  constructor(type, message) { super(message ?? type); this.name = 'ErreurChargement'; this.type = type; }
}

const octets = (b64) => {
  try { return Uint8Array.from(atob(b64), c => c.charCodeAt(0)); }
  catch { throw new ErreurChargement('format', 'base64 invalide'); }
};

/** @returns {Promise<import('./pile.js').Annonce[]>} */
export async function dechiffrer(fichier, phrase) {
  if (!fichier || fichier.v !== 1 || !Number.isInteger(fichier.iter) || fichier.iter < 1
      || ['salt', 'iv', 'data'].some(k => typeof fichier[k] !== 'string')) {
    throw new ErreurChargement('format', 'fichier de version inconnue ou incomplet');
  }
  const [salt, iv, data] = ['salt', 'iv', 'data'].map(k => octets(fichier[k]));
  let clair;
  try {
    const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(phrase), 'PBKDF2', false, ['deriveKey']);
    const cle = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: fichier.iter, hash: 'SHA-256' },
      base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
    clair = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, cle, data);
  } catch {
    throw new ErreurChargement('phrase', 'phrase incorrecte ou fichier altéré');
  }
  let annonces;
  try { annonces = JSON.parse(new TextDecoder().decode(clair)); }
  catch { throw new ErreurChargement('format', 'contenu illisible'); }
  if (!Array.isArray(annonces)) throw new ErreurChargement('format', 'liste attendue');
  return annonces;
}
