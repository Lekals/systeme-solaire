import test from 'node:test'; import assert from 'node:assert/strict'; import { site, open } from './aide.mjs';

test('aurores, éruptions et comète s’admirent depuis le menu', async () => {
  const s = await site(); const { page, errors, go, see, start } = await open(s, { width: 740, height: 360 });
  const alive = () => page.evaluate(() => window.vivant());
  try {
    await start('aurores'); await go(3); assert.equal((await see()).card, 'Aurores'); assert.ok((await alive()).aurores.includes('terre'));
    await start('eruption'); await go(5); let a = await alive(); assert.equal((await see()).card, 'Éruptions'); assert.ok(a.eruption && a.boucles);
    await go(4); assert.ok((await alive()).orage > .5, 'une éruption renforce les aurores');
    await start('comete'); await go(3); const v = await see(); assert.ok(['encke', 'halley', 'tchouri'].includes(v.hash)); assert.ok(v.overflow <= 0);
    assert.equal(await page.evaluate(() => document.querySelector('#picks [aria-pressed=true]').hidden), false);
    /* Trop petite pour l'échelle réelle : on revient à la vue d'ensemble */
    await start('reelle'); await go(8); assert.equal((await see()).hash, ''); assert.deepEqual((await alive()).cometes, []);
    await start('comete'); await go(8); assert.equal((await see()).hash, v.hash); assert.equal((await alive()).cometes.length, 3);
    /* Rien de tout cela pendant un scénario, puis tout revient */
    await start('geante'); await go(6); a = await alive(); assert.ok(!a.eruption && !a.boucles); assert.deepEqual([a.aurores, a.cometes], [[], []]);
    await page.tap('#tquit'); await go(4); assert.equal((await alive()).cometes.length, 3);
    assert.deepEqual(errors, []);
  } finally { await s.close(); }
});

test('Halley dort loin du Soleil', async () => {
  const s = await site(); const { page, errors, go, see } = await open(s, { hash: '#halley' });
  try {
    await go(4); assert.equal((await see()).card, 'Halley'); assert.match(await page.textContent('#note'), /elle dort/);
    assert.match(await page.textContent('#info dl'), /juillet 2061/); assert.deepEqual(errors, []);
  } finally { await s.close(); }
});
