// Stockage sur l'appareil : le tri dans IndexedDB, la phrase dans le stockage local.
import { etatVide } from './pile.js';

const BASE = 'lbc-swipe', MAGASIN = 'etat', CLE = 'courant', CLE_PHRASE = 'lbc-phrase';

const ouvrir = () => new Promise((resolve, reject) => {
  const requete = indexedDB.open(BASE, 1);
  requete.onupgradeneeded = () => requete.result.createObjectStore(MAGASIN);
  requete.onsuccess = () => resolve(requete.result);
  requete.onerror = () => reject(requete.error);
});

const transaction = async (mode, action) => {
  const base = await ouvrir();
  try {
    return await new Promise((resolve, reject) => {
      const t = base.transaction(MAGASIN, mode);
      const requete = action(t.objectStore(MAGASIN));
      t.oncomplete = () => resolve(requete.result);
      t.onerror = t.onabort = () => reject(t.error);
    });
  } finally { base.close(); }
};

export async function lireEtat() {
  return (await transaction('readonly', m => m.get(CLE))) ?? etatVide();
}
export async function ecrireEtat(etat) {
  await transaction('readwrite', m => m.put(etat, CLE));
}

export const lirePhrase = () => localStorage.getItem(CLE_PHRASE);
export const ecrirePhrase = (phrase) => localStorage.setItem(CLE_PHRASE, phrase);
export const oublierPhrase = () => localStorage.removeItem(CLE_PHRASE);
