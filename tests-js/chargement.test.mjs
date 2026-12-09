import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { charger } from '../site/js/chargement.js';
import { ErreurChargement } from '../site/js/crypto.js';

const fichier = JSON.parse(readFileSync(new URL('./fixtures/annonces.enc.json', import.meta.url)));
const PHRASE = 'phrase de test';
const reponse = (corps, statut = 200) => ({ ok: statut >= 200 && statut < 300, status: statut, json: async () => { if (corps === undefined) throw new SyntaxError('pas du JSON'); return corps; } });
const type = async p => { try { await p; } catch (e) { assert.ok(e instanceof ErreurChargement, String(e)); return e.type; } return null; };

test('charger : succès', async () => {
  let appel;
  const a = await charger('annonces.enc.json', PHRASE, async (url, opts) => { appel = [url, opts]; return reponse(fichier); });
  assert.equal(a.length, 3);
  assert.deepEqual(appel, ['annonces.enc.json', { cache: 'no-cache' }]);
});

test('charger : réseau coupé donne reseau', async () => {
  assert.equal(await type(charger('x', PHRASE, async () => { throw new TypeError('Failed to fetch'); })), 'reseau');
});

test('charger : statut 404 donne reseau', async () => {
  assert.equal(await type(charger('x', PHRASE, async () => reponse(fichier, 404))), 'reseau');
});

test('charger : réponse non JSON donne format', async () => {
  assert.equal(await type(charger('x', PHRASE, async () => reponse(undefined))), 'format');
});

test('charger : mauvaise phrase donne phrase', async () => {
  assert.equal(await type(charger('x', 'autre', async () => reponse(fichier))), 'phrase');
});
