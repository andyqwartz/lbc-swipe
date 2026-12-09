/** Écran de saisie de la phrase secrète. `onValider` reçoit la phrase ; une erreur affichée plus tard passe par `message`. */
export function montrerEcranPhrase(racine, onValider, message = '') {
  racine.replaceChildren();
  const form = document.createElement('form');
  form.className = 'phrase';
  const titre = document.createElement('h1'); titre.textContent = 'LBC-SWIPE';
  const etiquette = document.createElement('label'); etiquette.htmlFor = 'phrase'; etiquette.textContent = 'Phrase secrète';
  const champ = document.createElement('input');
  Object.assign(champ, { id: 'phrase', type: 'password', autocomplete: 'off', required: true });
  const erreur = document.createElement('p'); erreur.className = 'erreur'; erreur.setAttribute('role', 'alert'); erreur.textContent = message;
  const bouton = document.createElement('button'); bouton.className = 'btn garder'; bouton.type = 'submit'; bouton.textContent = 'Ouvrir';
  form.append(titre, etiquette, champ, erreur, bouton);
  form.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    bouton.disabled = true;
    try { await onValider(champ.value); } finally { bouton.disabled = false; }
  });
  racine.append(form);
  champ.focus();
}
