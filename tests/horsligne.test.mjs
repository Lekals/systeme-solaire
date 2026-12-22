import test from 'node:test'; import assert from 'node:assert/strict'; import { site, open } from './aide.mjs';

test('l’app s’installe et s’ouvre serveur éteint', async () => {
  const s = await site(), context = await s.browser.newContext();
  try {
    const one = await open(s, { context }); await one.page.evaluate(() => navigator.serviceWorker.ready);
    const m = await one.page.evaluate(async () => { const m = await (await fetch('manifest.webmanifest')).json(); return Promise.all(m.icons.map(async i => (await fetch(i.src)).ok)); });
    assert.ok(m.every(Boolean)); assert.deepEqual(one.errors, []); await one.page.close();
    await s.stopServer();
    const two = await open(s, { context }); await two.pick('Terre'); await two.go(3);
    assert.equal((await two.see()).card, 'Terre'); assert.deepEqual(two.errors, []);
  } finally { await s.close(); }
});
