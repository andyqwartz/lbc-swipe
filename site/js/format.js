// Les dates de Leboncoin sont des heures françaises sans fuseau : on les lit comme heure locale de l'appareil.
const MOIS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];

export function libelleAge(date, maintenant = Date.now()) {
  const m = /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})(?::(\d{2}))?/.exec(date ?? '');
  if (!m) return '';
  const d = new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +(m[6] ?? 0));
  const minuit = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const jours = Math.round((minuit(new Date(maintenant)) - minuit(d)) / 86_400_000);
  if (jours <= 0) {  // même jour (ou date future) : minutes puis heures
    const minutes = Math.floor((maintenant - d.getTime()) / 60_000);
    if (minutes < 1) return 'à l\'instant';
    return minutes < 60 ? `il y a ${minutes} min` : `il y a ${Math.floor(minutes / 60)} h`;
  }
  return jours === 1 ? 'hier' : `le ${d.getDate()} ${MOIS[d.getMonth()]}`;
}
