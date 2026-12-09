import test from 'node:test';
import assert from 'node:assert/strict';
import { etatVide, construirePile, trier, annuler, retirer, purger, compterNouvelles } from '../site/js/pile.js';

const J = 86_400_000;
const ann = (id, date = '2026-12-09 10:00:00') => ({ id, titre: `t${id}`, texte: '', photos: [], ville: 'Toulouse 31000', date, lien: `https://x/${id}`, vu: '2026-12-09' });

test('la pile exclut les triées et trie par date décroissante', () => {
  let e = trier(etatVide(), ann('2'), 'g', 0);
  e = trier(e, ann('3'), 'e', 0);
  const pile = construirePile([ann('1', '2026-12-01 10:00:00'), ann('2'), ann('3'), ann('4', '2026-12-08 10:00:00')], e);
  assert.deepEqual(pile.map(a => a.id), ['4', '1']);
});

test('trier à droite garde une copie de l\'annonce', () => {
  const e = trier(etatVide(), ann('1'), 'g', 123);
  assert.equal(e.gardees['1'].annonce.titre, 't1');
  assert.equal(e.gardees['1'].le, 123);
  assert.deepEqual(e.historique, [{ id: '1', choix: 'g' }]);
});

test('un double tri ne crée pas de doublon', () => {
  const e1 = trier(etatVide(), ann('1'), 'g', 1);
  const e2 = trier(e1, ann('1'), 'g', 2);
  assert.deepEqual(e2, e1);
  assert.equal(e2.historique.length, 1);
  assert.deepEqual(trier(e1, ann('1'), 'e', 3), e1); // déjà triée : l'autre choix n'écrase pas
});

test('annuler défait plusieurs tris de suite', () => {
  let e = etatVide();
  for (const [i, c] of [['1', 'g'], ['2', 'e'], ['3', 'g']]) e = trier(e, ann(i), c, 0);
  e = annuler(annuler(annuler(e)));
  assert.deepEqual(e, etatVide());
  assert.deepEqual(annuler(e), etatVide());
});

test('retirer remet la gardée dans la pile', () => {
  const e = retirer(trier(etatVide(), ann('1'), 'g', 0), '1');
  assert.deepEqual(construirePile([ann('1')], e).map(a => a.id), ['1']);
  assert.deepEqual(e.historique, []);
});

test('une gardée reste même si elle n\'est plus dans le fichier', () => {
  const e = trier(etatVide(), ann('9'), 'g', 0);
  assert.deepEqual(construirePile([ann('1')], e).map(a => a.id), ['1']);
  assert.ok(e.gardees['9']);
});

test('purger retire les écartées de plus de 60 jours, jamais les gardées', () => {
  const maintenant = 100 * J;
  let e = etatVide();
  e = trier(e, ann('recente'), 'e', maintenant - 59 * J);
  e = trier(e, ann('vieille'), 'e', maintenant - 61 * J);
  e = trier(e, ann('gardee'), 'g', maintenant - 400 * J);
  e = purger(e, maintenant);
  assert.deepEqual(Object.keys(e.ecartees), ['recente']);
  assert.ok(e.gardees['gardee']);
});

test('compter les nouvelles annonces', () => {
  assert.equal(compterNouvelles(new Set(['1']), [ann('1'), ann('2'), ann('3')]), 2);
  assert.equal(compterNouvelles(new Set(), []), 0);
});
