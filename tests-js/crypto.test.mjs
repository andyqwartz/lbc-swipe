import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dechiffrer, ErreurChargement } from '../site/js/crypto.js';

const fixture = () => JSON.parse(readFileSync(new URL('./fixtures/annonces.enc.json', import.meta.url)));
const PHRASE = 'phrase de test';
const b64 = u8 => Buffer.from(u8).toString('base64');

/** Chiffre un texte quelconque avec le même schéma que collecte/chiffrer.py. */
async function chiffrerTexte(texte, phrase) {
  const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(phrase), 'PBKDF2', false, ['deriveKey']);
  const cle = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: 600000, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
  const data = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, cle, new TextEncoder().encode(texte)));
  return { v: 1, iter: 600000, salt: b64(salt), iv: b64(iv), data: b64(data) };
}

const type = async promesse => { try { await promesse; } catch (e) { assert.ok(e instanceof ErreurChargement, String(e)); return e.type; } return null; };

test('déchiffre la fixture produite par le plan 1', async () => {
  const annonces = await dechiffrer(fixture(), PHRASE);
  assert.equal(annonces.length, 3);
  assert.equal(annonces[1].titre, '<img src=x onerror=alert(1)>');
  assert.equal(annonces[0].photos.length, 2);
});

test('mauvaise phrase : type phrase', async () => {
  assert.equal(await type(dechiffrer(fixture(), 'autre')), 'phrase');
});

test('données altérées : type phrase', async () => {
  const f = fixture(); const d = Buffer.from(f.data, 'base64'); d[0] ^= 1; f.data = d.toString('base64');
  assert.equal(await type(dechiffrer(f, PHRASE)), 'phrase');
});

test('version inconnue : type format', async () => {
  assert.equal(await type(dechiffrer({ ...fixture(), v: 2 }, PHRASE)), 'format');
});

test('champs manquants ou n\'importe quoi : type format', async () => {
  assert.equal(await type(dechiffrer({ v: 1 }, PHRASE)), 'format');
  assert.equal(await type(dechiffrer(null, PHRASE)), 'format');
  assert.equal(await type(dechiffrer({ ...fixture(), salt: '***' }, PHRASE)), 'format');
});

test('clair qui n\'est pas du JSON : type format', async () => {
  assert.equal(await type(dechiffrer(await chiffrerTexte('pas du json', PHRASE), PHRASE)), 'format');
});

test('clair qui n\'est pas une liste : type format', async () => {
  assert.equal(await type(dechiffrer(await chiffrerTexte('{"a":1}', PHRASE), PHRASE)), 'format');
});
