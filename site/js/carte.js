// Une carte d'annonce et son glissement. Tout texte passe par textContent : les annonces viennent d'un tiers.
import { libelleAge } from './format.js';

const SEUIL = 110;      // px de glissement qui valident un tri
const SEUIL_TAP = 6;    // en dessous : c'est un toucher, pas un glissement
const reduit = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const el = (nom, classe, texte) => { const e = document.createElement(nom); if (classe) e.className = classe; if (texte != null) e.textContent = texte; return e; };
const urlSure = (u) => typeof u === 'string' && /^(https:\/\/|data:image\/)/.test(u);
const lienSur = (u) => typeof u === 'string' && /^https:\/\//.test(u);

export function creerCarte(annonce) {
  const carte = el('article', 'carte'); carte.dataset.id = annonce.id;
  const photos = (annonce.photos ?? []).filter(urlSure);
  let courante = 0;

  const zonePhoto = el('div', 'photo');
  const suivante = photos.length > 1 ? el('button', 'suivante') : null;
  const montrerPhoto = () => {
    zonePhoto.replaceChildren();
    if (!photos.length) { zonePhoto.append(el('p', 'indispo', 'Photo indisponible')); return; }
    const im = document.createElement('img');
    Object.assign(im, { alt: annonce.titre ?? '', referrerPolicy: 'no-referrer', decoding: 'async', draggable: false, src: photos[courante] });
    im.addEventListener('error', () => zonePhoto.replaceChildren(el('p', 'indispo', 'Photo indisponible')));
    zonePhoto.append(im);
    if (suivante) {
      suivante.replaceChildren(...photos.map((_, i) => el('span', i === courante ? 'point on' : 'point')));
      suivante.setAttribute('aria-label', `Photo ${courante + 1} sur ${photos.length}, voir la suivante`);
    }
  };
  carte.photoSuivante = () => { if (photos.length > 1) { courante = (courante + 1) % photos.length; montrerPhoto(); } };
  if (suivante) { suivante.type = 'button'; suivante.addEventListener('click', carte.photoSuivante); }
  montrerPhoto();

  const image = el('div', 'img');
  image.append(zonePhoto, ...(suivante ? [suivante] : []), el('div', 'tampon g', 'Gardé'), el('div', 'tampon e', 'Écarté'));

  const bas = el('div', 'bas');
  const meta = [annonce.ville, libelleAge(annonce.date)].filter(Boolean).join(' · ');
  const desc = el('div', 'desc');
  desc.id = `desc-${annonce.id}`;
  if (annonce.texte) desc.append(el('p', null, annonce.texte));
  if (lienSur(annonce.lien)) {
    const lien = el('a', 'lien', 'Ouvrir l\'annonce');
    Object.assign(lien, { href: annonce.lien, target: '_blank', rel: 'noopener noreferrer' });
    desc.append(lien);
  }
  const plus = el('button', 'plus', 'Lire la description');
  plus.type = 'button'; plus.setAttribute('aria-expanded', 'false'); plus.setAttribute('aria-controls', desc.id);
  plus.addEventListener('click', () => {
    const ouverte = carte.classList.toggle('ouverte');
    plus.setAttribute('aria-expanded', String(ouverte));
    plus.textContent = ouverte ? 'Masquer la description' : 'Lire la description';
  });
  bas.append(el('h2', 'titre', annonce.titre ?? ''), el('p', 'meta', meta), plus, desc);

  carte.append(image, bas);
  return carte;
}

/** Rend la carte déplaçable. `surChoix('g'|'e')` est appelé une seule fois, après l'animation de sortie. */
export function brancherCarte(carte, surChoix) {
  const gardé = carte.querySelector('.tampon.g'), écarté = carte.querySelector('.tampon.e');
  let x0 = null, dx = 0, sorti = false;

  const sortir = (sens) => {
    if (sorti) return; sorti = true;
    carte.classList.remove('drag');
    carte.style.transform = `translateX(${sens * 520}px) rotate(${sens * 18}deg)`;
    carte.style.opacity = '0';
    setTimeout(() => surChoix(sens > 0 ? 'g' : 'e'), reduit() ? 0 : 220);
  };
  carte.addEventListener('pointerdown', (ev) => {
    if (sorti || ev.target.closest('button, a')) return;
    x0 = ev.clientX; dx = 0; carte.classList.add('drag');
    try { carte.setPointerCapture(ev.pointerId); } catch { /* pointeur synthétique ou déjà relâché */ }
  });
  carte.addEventListener('pointermove', (ev) => {
    if (x0 === null) return;
    dx = ev.clientX - x0;
    carte.style.transform = `translateX(${dx}px) rotate(${dx / 22}deg)`;
    gardé.style.opacity = String(Math.max(0, Math.min(1, dx / SEUIL)));
    écarté.style.opacity = String(Math.max(0, Math.min(1, -dx / SEUIL)));
  });
  const fin = (ev) => {
    if (x0 === null) return;
    const deplacement = dx; x0 = null; dx = 0;
    if (Math.abs(deplacement) > SEUIL) return sortir(Math.sign(deplacement));
    carte.classList.remove('drag'); carte.style.transform = ''; gardé.style.opacity = écarté.style.opacity = '';
    if (ev.type === 'pointerup' && Math.abs(deplacement) < SEUIL_TAP && ev.target.closest('.photo')) carte.photoSuivante();
  };
  carte.addEventListener('pointerup', fin);
  carte.addEventListener('pointercancel', fin);
  return { sortir };
}
