import test from 'node:test'; import assert from 'node:assert/strict'; import { site, open } from './aide.mjs';

test('chaque monde s’ouvre et chaque astre se visite', async () => {
  const s = await site(); const { page, errors, go, see } = await open(s);
  try {
    for (const w of ['proxima', 'trappist-1', '55-cancri', 'hr-8799', 'kepler-16', 'kepler-90', 'sagittarius-a', 'voie-lactee', 'groupe-local', 'superamas', 'univers', 'comparer', '']) {
      await page.evaluate(w => { location.hash = w; }, w); await page.waitForTimeout(100); await go(4);
      assert.equal((await see()).hash, w);
      const n = await page.evaluate(() => [...document.querySelectorAll('#picks button')].filter(b => b.ariaPressed !== null).length);
      for (let i = 0; i < n; i++) { await page.keyboard.press('ArrowRight'); await go(1.2); }
      assert.deepEqual(errors, [], w || 'système solaire');
    }
  } finally { await s.close(); }
});

test('on recule de la Terre à l’Univers, et les lunes apparaissent', async () => {
  const s = await site(); const { page, errors, go, see, pick } = await open(s, { width: 740, height: 360 });
  const back = () => page.evaluate(() => { for (let i = 0; i < 40; i++) document.querySelector('#scene').dispatchEvent(new WheelEvent('wheel', { deltaY: 120, cancelable: true })); });
  try {
    await pick('Jupiter'); await go(3); await pick('Europe'); await go(3); assert.equal((await see()).card, 'Europe');
    await page.keyboard.press('Escape'); await go(4);
    for (const w of ['voie-lactee', 'groupe-local', 'superamas', 'univers']) { await back(); await go(7); const v = await see(); assert.equal(v.hash, w); assert.ok(v.overflow <= 0); }
    assert.deepEqual(errors, []);
  } finally { await s.close(); }
});
