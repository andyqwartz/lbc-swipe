import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

function charger({ reseau }) {
  const ecouteurs = {}, magasins = new Map();
  const ouvrir = (n) => { if (!magasins.has(n)) magasins.set(n, new Map()); const m = magasins.get(n);
    return { addAll: async (l) => l.forEach((u) => m.set(new URL(u, 'https://x.test/').href, 'coque')),
             put: async (r, v) => m.set(r.url, v), keys: async () => [...m.keys()] }; };
  const caches = { open: async (n) => ouvrir(n), keys: async () => [...magasins.keys()], delete: async (n) => magasins.delete(n),
    match: async (r) => { for (const m of magasins.values()) { const k = r.url.split('?')[0]; if (m.has(k)) return m.get(k); } } };
  const self = { addEventListener: (t, f) => (ecouteurs[t] = f), location: { origin: 'https://x.test' }, skipWaiting: async () => {}, clients: { claim: async () => {} } };
  const rep = (ok = true) => ({ ok, clone() { return this; } });
  vm.runInNewContext(readFileSync('site/sw.js', 'utf8'), { self, caches, URL, Response: { error: () => 'erreur' }, fetch: async (r) => { if (!reseau()) throw new Error('hors ligne'); return rep(); } });
  const demander = async (url, methode = 'GET') => { let p; ecouteurs.fetch({ request: { url, method: methode }, respondWith: (x) => (p = x) }); return p === undefined ? 'ignoré' : p; };
  return { ecouteurs, magasins, demander };
}

test('images d\'un autre domaine : jamais interceptées', async () => {
  const { demander } = charger({ reseau: () => true });
  assert.equal(await demander('https://img.leboncoin.fr/a.jpg'), 'ignoré');
});
test('annonces : réseau d\'abord, dernier exemplaire sinon', async () => {
  let en_ligne = true; const { demander, ecouteurs } = charger({ reseau: () => en_ligne });
  await ecouteurs.install({ waitUntil: (p) => p });
  await demander('https://x.test/annonces.enc.json'); await new Promise((r) => setTimeout(r, 10));
  en_ligne = false;
  assert.equal((await demander('https://x.test/annonces.enc.json')).ok, true);
});
test('annonces jamais vues et hors ligne : erreur nette', async () => {
  const { demander } = charger({ reseau: () => false });
  assert.equal(await demander('https://x.test/annonces.enc.json'), 'erreur');
});
test('activation : supprime les anciens caches', async () => {
  const { ecouteurs, magasins } = charger({ reseau: () => true });
  magasins.set('lbc-swipe-v0', new Map());
  await ecouteurs.activate({ waitUntil: (p) => p });
  assert.deepEqual([...magasins.keys()].filter((n) => n.startsWith('lbc-swipe-')), []);
});

test('coque : réseau d\'abord pour recevoir les mises à jour, cache hors ligne', async () => {
  let en_ligne = true; const { demander, ecouteurs } = charger({ reseau: () => en_ligne });
  await ecouteurs.install({ waitUntil: (p) => p });
  const rep = await demander('https://x.test/css/app.css');
  assert.equal(rep.ok, true, 'servi par le réseau, pas par la copie d\'installation');
  await new Promise((r) => setTimeout(r, 10));
  en_ligne = false;
  assert.equal((await demander('https://x.test/css/app.css')).ok, true, 'servi depuis la copie hors ligne');
});
