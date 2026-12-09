// Logique pure du tri : aucune dépendance au navigateur.
/**
 * @typedef {{id:string,titre:string,texte:string,photos:string[],ville:string,date:string,lien:string,vu:string}} Annonce
 * @typedef {{gardees:Record<string,{annonce:Annonce,le:number}>,ecartees:Record<string,number>,historique:{id:string,choix:'g'|'e'}[]}} Etat
 */
const JOUR = 86_400_000;
const RETENTION_ECARTEES_JOURS = 60;

/** @returns {Etat} */
export const etatVide = () => ({ gardees: {}, ecartees: {}, historique: [] });

/** Annonces ni gardées ni écartées, de la plus récente à la plus ancienne. */
export function construirePile(annonces, etat) {
  return annonces
    .filter(a => !(a.id in etat.gardees) && !(a.id in etat.ecartees))
    .sort((a, b) => b.date.localeCompare(a.date));
}

/** Immuable. Sans effet si l'annonce est déjà triée (double appui, deux onglets). */
export function trier(etat, annonce, choix, maintenant) {
  if (annonce.id in etat.gardees || annonce.id in etat.ecartees) return etat;
  const historique = [...etat.historique, { id: annonce.id, choix }];
  return choix === 'g'
    ? { ...etat, gardees: { ...etat.gardees, [annonce.id]: { annonce, le: maintenant } }, historique }
    : { ...etat, ecartees: { ...etat.ecartees, [annonce.id]: maintenant }, historique };
}

/** Défait le dernier tri ; sans effet s'il n'y en a pas. */
export function annuler(etat) {
  const dernier = etat.historique.at(-1);
  if (!dernier) return etat;
  const { [dernier.id]: _g, ...gardees } = etat.gardees;
  const { [dernier.id]: _e, ...ecartees } = etat.ecartees;
  return { gardees, ecartees, historique: etat.historique.slice(0, -1) };
}

/** Renvoie une gardée dans la pile. */
export function retirer(etat, id) {
  const { [id]: _, ...gardees } = etat.gardees;
  return { ...etat, gardees, historique: etat.historique.filter(h => h.id !== id) };
}

/** Oublie les écartées de plus de 60 jours ; les gardées ne sont jamais touchées. */
export function purger(etat, maintenant) {
  const ecartees = Object.fromEntries(
    Object.entries(etat.ecartees).filter(([, le]) => maintenant - le <= RETENTION_ECARTEES_JOURS * JOUR));
  return { ...etat, ecartees };
}

export const compterNouvelles = (connues, pile) => pile.filter(a => !connues.has(a.id)).length;
