import test from 'node:test'; import assert from 'node:assert/strict'; import { site, open } from './aide.mjs';

/* Un faux appareil : la durée d'une image dépend du nombre de pixels, comme sur un téléphone limité par sa puce graphique */
test('la qualité baisse si l’appareil peine, puis remonte', async () => {
  const s = await site(); const { page, errors, go } = await open(s, { width: 390, height: 300 });
  const level = () => page.evaluate(() => +document.documentElement.dataset.quality), width = () => page.evaluate(() => document.querySelector('#scene').width);
  const device = f => page.evaluate(f => { window.cadence = new Function('w', `return ${f}`).bind(null); const g = window.cadence; window.cadence = () => g(document.querySelector('#scene').width); }, f);
  try {
    await go(20); assert.equal(await level(), 0, 'appareil à l’aise : qualité maximale'); const full = await width();
    await device('w > 330 ? 33 : 16.7'); await go(5); assert.ok(await level() >= 1); assert.ok(await width() < full); assert.ok(await width() <= 330, 'redevenu fluide');
    await device('16.7'); await go(60); assert.equal(await level(), 0, 'la finesse revient'); assert.equal(await width(), full);
    /* Écran bridé à 30 images par seconde : baisser ne sert à rien, on garde la belle image */
    await device('33.3'); await go(30); assert.equal(await level(), 0); assert.equal(await width(), full);
    /* Très lent : on descend vite */
    await device('w > 300 ? 120 : 40'); await go(4); assert.ok(await level() >= 4); assert.deepEqual(errors, []);
  } finally { await s.close(); }
});

test('chaque scène retient sa qualité', async () => {
  const s = await site(); const { page, go, start } = await open(s, { width: 390, height: 300 });
  const level = () => page.evaluate(() => +document.documentElement.dataset.quality);
  try {
    await go(20); const calm = await level();
    await start('trou'); await go(2.2); await page.evaluate(() => { window.cadence = () => document.querySelector('#scene').width > 300 ? 50 : 16; }); await go(4); assert.ok(await level() >= 2);
    await page.evaluate(() => { window.cadence = () => 16; }); await page.tap('#tquit'); await go(4); assert.equal(await level(), calm);
  } finally { await s.close(); }
});
