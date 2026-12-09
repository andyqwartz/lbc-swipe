import { charger } from './chargement.js';
import { ErreurChargement } from './crypto.js';
import { lireEtat, ecrireEtat, lirePhrase, ecrirePhrase, oublierPhrase } from './stockage.js';
import { construirePile } from './pile.js';
import { montrerEcranPhrase } from './ecran-phrase.js';
import { montrerPile, arreterPile } from './pile-ui.js';

const racine = document.getElementById('app');
// `?demo` : lit le fichier d'essai fictif du dépôt (la phrase se saisit normalement).
const demo = new URLSearchParams(location.search).get('demo');   // ?demo ou ?demo=limites
const URL_ANNONCES = demo === null ? 'annonces.enc.json'
  : `../tests-js/fixtures/${demo === 'limites' ? 'annonces-limites' : 'annonces'}.enc.json`;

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

let annonces = [], etat = null, onglet = 'tri', zones = null;

function creerCoque() {
  racine.replaceChildren();
  const haut = document.createElement('header'); haut.className = 'haut';
  const h1 = document.createElement('h1'); h1.textContent = 'À trier';
  const compte = document.createElement('span'); compte.className = 'compte';
  haut.append(h1, compte);
  const contenu = document.createElement('main'); contenu.className = 'contenu';
  const nav = document.createElement('div'); nav.className = 'onglets'; nav.setAttribute('role', 'tablist');
  const boutons = {};
  for (const id of ['tri', 'gar']) {
    const b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'tab');
    b.addEventListener('click', () => { onglet = id; rafraichir(); });
    boutons[id] = b; nav.append(b);
  }
  racine.append(haut, contenu, nav);
  return { compte, contenu, boutons };
}

async function surChangement(nouvelEtat) {
  etat = nouvelEtat;
  await ecrireEtat(etat);
  rafraichir();
}

function rafraichir() {
  const gardees = Object.keys(etat.gardees).length;
  const restantes = construirePile(annonces, etat).length;
  zones.compte.textContent = `${restantes} restante${restantes > 1 ? 's' : ''} · ${gardees} gardée${gardees > 1 ? 's' : ''}`;
  zones.boutons.tri.textContent = 'À trier'; zones.boutons.gar.textContent = `Gardées (${gardees})`;
  for (const [id, b] of Object.entries(zones.boutons)) b.setAttribute('aria-selected', String(id === onglet));
  if (onglet === 'tri') montrerPile(zones.contenu, annonces, etat, surChangement);
  else { arreterPile(); zones.contenu.replaceChildren(); }   // l'onglet Gardées arrive à la tâche 6
}

async function demarrer() {
  const phrase = lirePhrase();
  if (!phrase) return demanderPhrase();
  try {
    annonces = await charger(URL_ANNONCES, phrase);
    etat = await lireEtat();
    zones = creerCoque();
    rafraichir();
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
