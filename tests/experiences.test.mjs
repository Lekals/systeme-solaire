import test from 'node:test'; import assert from 'node:assert/strict'; import { site, open } from './aide.mjs';

test('chaque scénario va au bout, se rejoue et se quitte', async () => {
  const s = await site(); const { page, errors, go, see, start } = await open(s, { width: 740, height: 360 });
  try {
    for (const id of ['asteroide', 'lune-brisee', 'geante', 'nuit', 'trou', 'supernova', 'tempete', 'andromede']) {
      await start(id); await go(2.2); let v = await see(); assert.equal(v.hash, id); assert.match(v.mode, /acting/);
      for (let i = 0; i < 6; i++) await go(10); v = await see(); assert.match(v.say, /^Risque réel/, id); assert.equal(v.play, 'Rejouer');
      assert.ok(v.overflow <= 0); assert.deepEqual(errors, [], id);
    }
    await page.tap('#tplay'); await go(3); assert.equal((await see()).play, 'Mettre en pause');
    await page.tap('#tquit'); await go(4); const v = await see(); assert.equal(v.mode, ''); assert.equal(v.hash, 'groupe-local');
  } finally { await s.close(); }
});

test('voyage à la lumière, échelle réelle et comparateur', async () => {
  const s = await site(); const { page, errors, go, see, start } = await open(s, { width: 390, height: 700 });
  const seconds = async () => { const m = (await see()).clock.match(/(\d+) min (\d+) s/); return m[1] * 60 + +m[2]; };
  try {
    await page.tap('#explore'); assert.ok(await page.evaluate(() => document.querySelector('#menu').open)); await page.keyboard.press('Escape');
    await start('lumiere'); await go(11); const a = await seconds(); await page.tap('#slow'); await go(20); const b = await seconds();
    assert.ok(Math.abs(b - a - 20) <= 1, `vitesse réelle : ${b - a} s en 20 s`); assert.match((await see()).note, /^Vitesse réelle : Vénus/);
    await page.keyboard.press('Escape'); await go(4); assert.equal((await see()).mode, '');
    await start('reelle'); await go(4); assert.equal(await page.getAttribute('#real', 'aria-pressed'), 'true');
    await start('comparer'); await go(4); assert.equal(await page.textContent('#ratio'), 'Jupiter est 11 fois plus large.');
    await page.keyboard.press('ArrowRight'); await go(1); assert.equal(await page.textContent('#ratio'), 'Le Soleil est 109 fois plus large.');
    assert.deepEqual(errors, []);
  } finally { await s.close(); }
});
