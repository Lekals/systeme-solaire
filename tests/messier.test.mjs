import test, { describe } from 'node:test'; import assert from 'node:assert/strict'; import { site, open } from './aide.mjs';

test('la liste des 110 mène à chaque genre d’objet, dans le bon monde', async () => {
  const s = await site(); const { page, errors, go, see, start } = await open(s, { width: 390, height: 700 });
  try {
    await start('messier'); await go(4); assert.equal((await see()).hash, 'messier');
    await page.click('#picks .atlas'); const ids = await page.evaluate(() => [...document.querySelectorAll('#atlas [data-go]')].map(b => b.dataset.go));
    assert.equal(new Set(ids).size, 110); assert.ok(ids.every(id => /^m\d+$/.test(id)));
    assert.deepEqual(await page.evaluate(ids => ids.filter(id => { const [w, i] = MESSIER.where(id); return i < 0 || !VOIE.worlds.some(x => x.id === w); }), ids), []);
    assert.ok(await page.evaluate(() => document.querySelector('#menu').scrollWidth <= document.querySelector('#menu').clientWidth));
    await page.keyboard.press('Escape');
    for (const [id, world, card] of [['m42', 'm42', 'Nébuleuse d’Orion'], ['m87', 'm87', 'M87'], ['m31', 'groupe-local', 'Andromède'], ['m110', 'groupe-local', 'M110'], ['m13', 'm13', 'Grand amas d’Hercule']]) {
      await page.click('#picks .atlas'); await page.click(`#atlas [data-go=${id}]`); await go(6); const v = await see(); assert.equal(v.card, card); assert.equal(v.hash, world); assert.ok(v.overflow <= 0);
    }
    await page.evaluate(() => { location.hash = 'm57'; }); await page.waitForTimeout(100); await go(6); assert.equal((await see()).card, 'Nébuleuse de la Lyre');
    assert.deepEqual(errors, []);
  } finally { await s.close(); }
});

describe('objets de Messier', { concurrency: 2 }, () => { for (const world of ['messier', 'superamas']) test(`chaque objet se dessine (${world})`, async () => {
  const s = await site(); const { page, errors, go, see } = await open(s, { width: 740, height: 360 });
  try {
    await page.evaluate(w => { location.hash = w; }, world); await page.waitForTimeout(100); await go(4);
    const n = await page.evaluate(w => VOIE.worlds.find(x => x.id === w).bodies.length, world), seen = new Set();
    for (let i = 0; i < n; i++) { await page.keyboard.press('ArrowRight'); await go(2.2); seen.add((await see()).card); }
    assert.equal(seen.size, n); assert.deepEqual(errors, []);
  } finally { await s.close(); }
}); });
