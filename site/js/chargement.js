import { dechiffrer, ErreurChargement } from './crypto.js';

/** Télécharge puis déchiffre le fichier des annonces. Lève ErreurChargement (reseau | phrase | format). */
export async function charger(url, phrase, recuperer = (...a) => fetch(...a)) {
  let reponse;
  try { reponse = await recuperer(url, { cache: 'no-cache' }); }
  catch { throw new ErreurChargement('reseau', 'réseau indisponible'); }
  if (!reponse.ok) throw new ErreurChargement('reseau', `statut ${reponse.status}`);
  let fichier;
  try { fichier = await reponse.json(); }
  catch { throw new ErreurChargement('format', 'réponse non JSON'); }
  return dechiffrer(fichier, phrase);
}
