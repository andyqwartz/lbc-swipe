import { construirePile, trier, annuler } from './pile.js';
import { creerCarte, brancherCarte } from './carte.js';

const el = (nom, classe, texte) => { const e = document.createElement(nom); if (classe) e.className = classe; if (texte != null) e.textContent = texte; return e; };
let clavier = null;   // un seul écouteur de touches à la fois

/** Affiche la pile des annonces à trier. `surChangement(nouvelEtat)` est appelé à chaque tri ou annulation. */
export function montrerPile(racine, annonces, etat, surChangement) {
  clavier?.abort(); clavier = new AbortController();
  racine.replaceChildren();
  const pile = construirePile(annonces, etat);
  const zone = el('div', 'pile');
  let commande = null;

  if (!pile.length) {
    const vide = el('div', 'message');
    vide.append(el('b', null, 'Tout est trié.'), 'Revenez après la prochaine mise à jour.');
    zone.append(vide);
  } else {
    if (pile[1]) zone.append(creerCarte(pile[1]));
    const haut = creerCarte(pile[0]);
    commande = brancherCarte(haut, (choix) => surChangement(trier(etat, pile[0], choix, Date.now())));
    zone.append(haut);
  }

  const ecarter = el('button', 'btn ecarter', 'Écarter');
  const garder = el('button', 'btn garder', 'Garder');
  const defaire = el('button', 'btn defaire', 'Annuler');
  for (const b of [ecarter, defaire, garder]) b.type = 'button';
  ecarter.disabled = garder.disabled = !commande;
  defaire.disabled = etat.historique.length === 0;
  ecarter.addEventListener('click', () => commande?.sortir(-1));
  garder.addEventListener('click', () => commande?.sortir(1));
  defaire.addEventListener('click', () => surChangement(annuler(etat)));
  const actions = el('div', 'actions'); actions.append(ecarter, defaire, garder);

  document.addEventListener('keydown', (ev) => {
    if (ev.target.closest?.('input, textarea') || ev.altKey || ev.ctrlKey || ev.metaKey) return;
    if (ev.key === 'ArrowRight') commande?.sortir(1);
    else if (ev.key === 'ArrowLeft') commande?.sortir(-1);
  }, { signal: clavier.signal });

  racine.append(zone, actions);
}

export const arreterPile = () => clavier?.abort();
