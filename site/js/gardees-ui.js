import { retirer } from './pile.js';
import { libelleAge } from './format.js';

const el = (nom, classe, texte) => { const e = document.createElement(nom); if (classe) e.className = classe; if (texte != null) e.textContent = texte; return e; };
const lienSur = (u) => typeof u === 'string' && /^https:\/\//.test(u);
const urlSure = (u) => typeof u === 'string' && /^(https:\/\/|data:image\/)/.test(u);

/** Liste des annonces gardées, de la dernière gardée à la première. */
export function montrerGardees(racine, etat, surChangement) {
  racine.replaceChildren();
  const gardees = Object.values(etat.gardees).sort((a, b) => b.le - a.le);
  if (!gardees.length) {
    const vide = el('div', 'message');
    vide.append(el('b', null, 'Rien de gardé pour l\'instant.'), 'Glissez une carte vers la droite pour la retrouver ici.');
    racine.append(vide);
    return;
  }
  const liste = el('ul', 'liste');
  for (const { annonce } of gardees) {
    const ligne = el('li', 'ligne');
    const mini = el('div', 'mini');
    const photo = (annonce.photos ?? []).find(urlSure);
    if (photo) {
      const im = document.createElement('img');
      Object.assign(im, { alt: '', referrerPolicy: 'no-referrer', loading: 'lazy', decoding: 'async', src: photo });
      im.addEventListener('error', () => im.remove());
      mini.append(im);
    }
    const texte = el('div', 'texte');
    texte.append(el('p', 'titre-liste', annonce.titre ?? ''),
      el('p', 'meta', [annonce.ville, libelleAge(annonce.date)].filter(Boolean).join(' · ')));
    const actions = el('div', 'actions-ligne');
    if (lienSur(annonce.lien)) {
      const lien = el('a', 'lien', 'Ouvrir l\'annonce');
      Object.assign(lien, { href: annonce.lien, target: '_blank', rel: 'noopener noreferrer' });
      actions.append(lien);
    }
    const retrait = el('button', 'retirer', 'Retirer'); retrait.type = 'button';
    retrait.setAttribute('aria-label', `Retirer ${annonce.titre ?? 'l\'annonce'}`);
    retrait.addEventListener('click', () => surChangement(retirer(etat, annonce.id)));
    actions.append(retrait);
    texte.append(actions);
    ligne.append(mini, texte);
    liste.append(ligne);
  }
  racine.append(liste);
}
