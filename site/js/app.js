import { charger } from './chargement.js';
import { ErreurChargement } from './crypto.js';
import { lireEtat, lirePhrase, ecrirePhrase, oublierPhrase } from './stockage.js';
import { construirePile } from './pile.js';
import { montrerEcranPhrase } from './ecran-phrase.js';

const racine = document.getElementById('app');
// `?demo` : lit le fichier d'essai fictif du dépôt (la phrase se saisit normalement).
const demo = new URLSearchParams(location.search).has('demo');
const URL_ANNONCES = demo ? '../tests-js/fixtures/annonces.enc.json' : 'annonces.enc.json';

const MESSAGES = {
  phrase: 'Phrase incorrecte. Vérifiez-la et réessayez.',
  format: 'Le fichier des annonces est illisible. Réessayez plus tard.',
};

function demanderPhrase(message = '') {
  montrerEcranPhrase(racine, async (phrase) => {
    ecrirePhrase(phrase.trim());
    await demarrer();
  }, message);
}

function montrerErreurReseau() {
  racine.replaceChildren();
  const bloc = document.createElement('div'); bloc.className = 'message';
  const titre = document.createElement('b'); titre.textContent = 'Impossible de charger les annonces.';
  const bouton = document.createElement('button'); bouton.className = 'btn garder'; bouton.textContent = 'Réessayer';
  bouton.addEventListener('click', demarrer);
  bloc.append(titre, bouton);
  racine.append(bloc);
}

function montrerCoque(annonces, etat) {
  const pile = construirePile(annonces, etat);
  racine.replaceChildren();
  const haut = document.createElement('header'); haut.className = 'haut';
  const h1 = document.createElement('h1'); h1.textContent = 'À trier';
  const compte = document.createElement('span'); compte.className = 'compte';
  compte.textContent = `${pile.length} restantes · ${Object.keys(etat.gardees).length} gardées`;
  haut.append(h1, compte);
  const contenu = document.createElement('main'); contenu.className = 'contenu';
  const nav = document.createElement('div'); nav.className = 'onglets'; nav.setAttribute('role', 'tablist');
  for (const [nom, actif] of [['À trier', true], [`Gardées (${Object.keys(etat.gardees).length})`, false]]) {
    const b = document.createElement('button'); b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', String(actif)); b.textContent = nom;
    nav.append(b);
  }
  racine.append(haut, contenu, nav);
  return contenu;
}

async function demarrer() {
  const phrase = lirePhrase();
  if (!phrase) return demanderPhrase();
  try {
    const annonces = await charger(URL_ANNONCES, phrase);
    montrerCoque(annonces, await lireEtat());
  } catch (e) {
    if (!(e instanceof ErreurChargement)) throw e;
    if (e.type === 'phrase') { oublierPhrase(); return demanderPhrase(MESSAGES.phrase); }
    if (e.type === 'reseau') return montrerErreurReseau();
    racine.replaceChildren();
    const bloc = document.createElement('div'); bloc.className = 'message';
    const t = document.createElement('b'); t.textContent = MESSAGES.format; bloc.append(t); racine.append(bloc);
  }
}

demarrer();
