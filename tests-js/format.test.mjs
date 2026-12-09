import test from 'node:test';
import assert from 'node:assert/strict';
import { libelleAge } from '../site/js/format.js';

const T = (...a) => new Date(...a).getTime();
const maintenant = T(2026, 11, 9, 10, 12, 0); // 9 déc. 2026, 10 h 12 (heure locale)

test('à l\'instant, minutes, heures', () => {
  assert.equal(libelleAge('2026-12-09 10:11:40', maintenant), 'à l\'instant');
  assert.equal(libelleAge('2026-12-09 10:00:00', maintenant), 'il y a 12 min');
  assert.equal(libelleAge('2026-12-09 08:00:00', maintenant), 'il y a 2 h');
});

test('hier, puis la date', () => {
  assert.equal(libelleAge('2026-12-08 18:00:00', maintenant), 'hier');
  assert.equal(libelleAge('2026-12-05 18:00:00', maintenant), 'le 5 déc.');
  assert.equal(libelleAge('2026-07-01 09:00:00', maintenant), 'le 1 juil.');
});

test('format ISO accepté, date illisible ou future sans plantage', () => {
  assert.equal(libelleAge('2026-12-09T10:00:00', maintenant), 'il y a 12 min');
  assert.equal(libelleAge('n\'importe quoi', maintenant), '');
  assert.equal(libelleAge('2026-12-09 11:00:00', maintenant), 'à l\'instant');
});
