import { charger } from './chargement.js';
import { ErreurChargement } from './crypto.js';
import { lireEtat, ecrireEtat, lirePhrase, ecrirePhrase, oublierPhrase } from './stockage.js';
import { construirePile, purger, compterNouvelles } from './pile.js';
import { montrerEcranPhrase } from './ecran-phrase.js';
import { montrerPile, arreterPile } from './pile-ui.js';
import { montrerGardees } from './gardees-ui.js';

const racine = document.getElementById('app');
// `?demo` ou `?demo=nom` : lit un fichier d'essai fictif du dépôt (la phrase se saisit normalement).
const demo = new URLSearchParams(location.search).get('demo');
const URL_ANNONCES = demo === null ? 'annonces.enc.json'
  : `../tests-js/fixtures/annonces${/^[a-z]+$/.test(demo) ? '-' + demo : ''}.enc.json`;
const PAUSE_ACTUALISATION_MS = 30_000;

let annonces = [], etat = null, onglet = 'tri', zones = null, erreur = null, derniereActualisation = 0;

const el = (nom, classe, texte) => { const e = document.createElement(nom); if (classe) e.className = classe; if (texte != null) e.textContent = texte; return e; };
const pluriel = (n, mot) => `${n} ${mot}${n > 1 ? 's' : ''}`;

function demanderPhrase(message = '') {
  zones = null;
  montrerEcranPhrase(racine, async (phrase) => { ecrirePhrase(phrase.trim()); await demarrer(); }, message);
}

function creerCoque() {
  racine.replaceChildren();
  const haut = el('header', 'haut'); const compte = el('span', 'compte');
  haut.append(el('h1', null, 'À trier'), compte);
  const contenu = el('main', 'contenu');
  const nav = el('div', 'onglets'); nav.setAttribute('role', 'tablist');
  const boutons = {};
  for (const id of ['tri', 'gar']) {
    const b = el('button'); b.type = 'button'; b.setAttribute('role', 'tab');
    b.addEventListener('click', () => { onglet = id; rafraichir(); });
    boutons[id] = b; nav.append(b);
  }
  const annonce = el('div', 'annonce'); annonce.setAttribute('role', 'status');   // « n nouvelles annonces »
  racine.append(haut, annonce, contenu, nav);
  return { compte, contenu, boutons, annonce };
}

async function surChangement(nouvelEtat) {
  etat = nouvelEtat;
  await ecrireEtat(etat);
  rafraichir();
}

function montrerErreur(contenu) {
  arreterPile();
  contenu.replaceChildren();
  const bloc = el('div', 'message');
  bloc.append(el('b', null, erreur === 'format' ? 'Le fichier des annonces est illisible.' : 'Impossible de charger les annonces.'));
  const bouton = el('button', 'btn garder', 'Réessayer'); bouton.type = 'button';
  bouton.addEventListener('click', demarrer);
  bloc.append(bouton);
  contenu.append(bloc);
}

function rafraichir() {
  const gardees = Object.keys(etat.gardees).length;
  const restantes = erreur ? 0 : construirePile(annonces, etat).length;
  zones.compte.textContent = erreur ? `${pluriel(gardees, 'gardée')}` : `${pluriel(restantes, 'restante')} · ${pluriel(gardees, 'gardée')}`;
  zones.boutons.tri.textContent = 'À trier'; zones.boutons.gar.textContent = `Gardées (${gardees})`;
  for (const [id, b] of Object.entries(zones.boutons)) b.setAttribute('aria-selected', String(id === onglet));
  if (onglet === 'gar') { arreterPile(); montrerGardees(zones.contenu, etat, surChangement); }
  else if (erreur) montrerErreur(zones.contenu);
  else montrerPile(zones.contenu, annonces, etat, surChangement);
}

let minuteur = null;
function annoncerNouvelles(n) {
  if (!zones || n < 1) return;
  zones.annonce.textContent = pluriel(n, 'nouvelle annonce');
  clearTimeout(minuteur);
  minuteur = setTimeout(() => { if (zones) zones.annonce.textContent = ''; }, 4000);
}

async function demarrer() {
  const phrase = lirePhrase();
  if (!phrase) return demanderPhrase();
  etat = purger(await lireEtat(), Date.now());
  try {
    annonces = await charger(URL_ANNONCES, phrase);
    erreur = null;
    onglet = 'tri';
  } catch (e) {
    if (!(e instanceof ErreurChargement)) throw e;
    if (e.type === 'phrase') { oublierPhrase(); return demanderPhrase('Phrase incorrecte. Vérifiez-la et réessayez.'); }
    erreur = e.type;                 // hors ligne ou fichier illisible : les gardées restent lisibles
    annonces = [];
    onglet = Object.keys(etat.gardees).length ? 'gar' : 'tri';
  }
  derniereActualisation = Date.now();
  zones = creerCoque();
  rafraichir();
  ecrireEtat(etat);
}

/** Au retour sur l'app : recharge le fichier, sans toucher à l'écran si rien n'a changé. */
async function actualiser() {
  const phrase = lirePhrase();
  if (!zones || !phrase || document.hidden || Date.now() - derniereActualisation < PAUSE_ACTUALISATION_MS) return;
  derniereActualisation = Date.now();
  try {
    const connues = new Set(annonces.map(a => a.id));
    const nouvelles = await charger(URL_ANNONCES, phrase);
    const apparues = compterNouvelles(connues, construirePile(nouvelles, etat));
    const changement = erreur !== null || apparues > 0 || nouvelles.length !== annonces.length;
    annonces = nouvelles; erreur = null;
    if (changement) { rafraichir(); annoncerNouvelles(apparues); }
  } catch { /* on garde ce qui est affiché ; le prochain retour réessaiera */ }
}
document.addEventListener('visibilitychange', actualiser);

demarrer();
